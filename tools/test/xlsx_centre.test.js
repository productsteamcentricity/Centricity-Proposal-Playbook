// Regression test for TASK-104 (D131): the Excel proposal's Equity Analytics and Debt Analytics sheets are centred from
// column B onward by post-processing the written workbook with SheetJS's own zip engine (XLSX.CFB, no new library).
// Runs site/index.html's scripts in a vm (as tools/verify_page.js does) with the real xlsx 0.18.5 and a stubbed
// download (Blob, URL.createObjectURL and an <a> element that records its click), and checks:
//   - the whole main path: exportXlsx -> centreXlsx -> one download of the same file name, no XLSX.writeFile, the object
//     URL revoked after a delay;
//   - every value of every sheet equals a plain XLSX.writeFile export of the same selection, cell by cell;
//   - columns B onward of the two analytics sheets centred (cellXfs alignment), column A and every other sheet as written;
//   - centreXlsx on its own: an existing style is cloned with its number format, a sheet name with "&", a missing sheet;
//   - the fallbacks: no zip engine or no Blob -> XLSX.writeFile; a workbook it cannot read -> XLSX.writeFile and a warning.
// Funds are picked by rule, so the monthly data can change underneath. Nothing is written to disk.
//   node tools/test/xlsx_centre.test.js [site folder]
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const XLSX = require('xlsx');

let passed = 0, failed = 0;
const check = (name, ok, detail) => { if (ok) passed++; else { failed++; console.log(`  FAIL ${name}${detail ? ' - ' + detail : ''}`); } };

const DIR = process.argv[2] || path.join(__dirname, '..', '..', 'site');
const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
const noop = () => {};
const el = () => new Proxy({ style: {}, classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
  appendChild: noop, setAttribute: noop, addEventListener: noop, getBoundingClientRect: () => ({ top: 0, height: 0 }),
  querySelector: () => null, querySelectorAll: () => [] }, { get: (t, k) => (k in t ? t[k] : noop) });
const warned = [];
const sandbox = { console: { log: noop, info: noop, warn: (...a) => warned.push(a.join(' ')), error: noop }, setTimeout, clearTimeout, requestAnimationFrame: noop,
  document: { createElement: el, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
    addEventListener: noop, head: el(), body: el(), hidden: false, visibilityState: 'visible' },
  navigator: { userAgent: 'node' }, location: { href: 'http://localhost/' }, fetch: noop, alert: noop };
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
let m, n = 0;
while ((m = re.exec(html))) {
  const src = ((m[1] || '').match(/\bsrc\s*=\s*["']([^"']+)["']/i) || [])[1];
  n++;
  try {
    if (src) { if (!/^https?:/i.test(src)) vm.runInContext(fs.readFileSync(path.join(DIR, src), 'utf8'), sandbox, { filename: src }); }
    else vm.runInContext(m[2], sandbox, { filename: `inline #${n}` });
  } catch (e) { /* the CDN globals (React, Chart, XLSX) are absent; verify_page reports script errors */ }
}
const W = sandbox, H = W.H, EX = W.EXPORTS, M = W.MASTER;
check('EXPORTS._xl.centreXlsx is exposed', !!(EX && EX._xl && typeof EX._xl.centreXlsx === 'function'));
if (!(EX && EX._xl && typeof EX._xl.centreXlsx === 'function')) { console.log(`  ${passed} passed, ${failed} failed`); process.exit(1); }

// ---- the stubbed download ----
W.XLSX = XLSX;
const downloads = [], revoked = [], timers = [];
const codec = () => { W.TextDecoder = TextDecoder; W.TextEncoder = TextEncoder; };
const browser = () => {
  codec(); W.Blob = Blob;
  W.URL = { createObjectURL: b => { downloads.push({ blob: b }); return 'blob:test/' + downloads.length; }, revokeObjectURL: u => revoked.push(u) };
  W.setTimeout = (fn, ms) => { timers.push(ms); fn(); return 0; };
  W.document.createElement = t => t === 'a'
    ? { style: {}, click() { const d = downloads[downloads.length - 1]; d.name = this.download; d.href = this.href; d.clicks = (d.clicks || 0) + 1; } }
    : el();
  W.document.body = { appendChild: noop, removeChild: noop };
};
const noBrowser = () => { W.Blob = undefined; W.URL = undefined; W.setTimeout = setTimeout; };
const writeFileCalls = [];
const run = sel => {
  const keep = XLSX.writeFile; let wb = null;
  XLSX.writeFile = (b, name) => { wb = b; writeFileCalls.push(name); };
  try { EX.exportXlsx(sel, 100, M); } finally { XLSX.writeFile = keep; }
  return wb;
};
const zipOf = bytes => XLSX.CFB.read(new Uint8Array(bytes), { type: 'array' });
const part = (z, p) => { const e = XLSX.CFB.find(z, '/' + p); return e ? Buffer.from(e.content).toString('utf8') : null; };
const attrs = tag => { const o = {}; tag.replace(/([\w:]+)="([^"]*)"/g, (x, k, v) => { o[k] = v; return x; }); return o; };
const sheetFiles = z => {
  const rel = {}; (part(z, 'xl/_rels/workbook.xml.rels').match(/<Relationship\b[^>]*>/g) || []).forEach(t => { const a = attrs(t); rel[a.Id] = a.Target; });
  const out = {}; (part(z, 'xl/workbook.xml').match(/<sheet\b[^>]*>/g) || []).forEach(t => { const a = attrs(t);
    out[a.name.replace(/&amp;/g, '&')] = 'xl/' + rel[a['r:id']]; });
  return out;
};
const xfsOf = z => (/<cellXfs\b[^>]*>([\s\S]*?)<\/cellXfs>/.exec(part(z, 'xl/styles.xml'))[1].match(/<xf\b[^>]*\/>|<xf\b[^>]*>[\s\S]*?<\/xf>/g) || []);
const cellsOf = xml => (xml.match(/<c\b[^>]*>/g) || []).map(t => { const a = attrs(t); return { col: (/^[A-Z]+/.exec(a.r) || [''])[0], ref: a.r, s: a.s == null ? 0 : Number(a.s) }; });
const isCentred = x => /applyAlignment="1"/.test(x) && /<alignment\b[^>]*horizontal="center"/.test(x);
const valuesOf = wb => { const o = {}; wb.SheetNames.forEach(s => { o[s] = XLSX.utils.sheet_to_json(wb.Sheets[s], { header: 1, raw: true, defval: null }); }); return o; };

// ---- a selection with equity and debt look-through ----
const eqMF = M.filter(f => f.asset_class === 'Equity' && f.product_class === 'Mutual Fund').slice(0, 2);
const dtMF = M.filter(f => f.asset_class === 'Debt' && f.product_class === 'Mutual Fund' && /Corporate Bond|Banking and PSU|Short Duration/.test(f.sub_category || '')).slice(0, 2);
const sel = [...eqMF, ...dtMF].map((f, i, a) => ({ fund: f, pct: 100 / a.length }));
check('test selection: two equity and two debt mutual funds', eqMF.length === 2 && dtMF.length === 2);

// 1. the plain workbook, through the fallback (no Blob in the vm yet)
noBrowser(); codec();
const plainWb = run(sel);
check('without a Blob download: XLSX.writeFile as before, same file name', !!plainWb && writeFileCalls.join() === 'Centricity_Investment_Proposal.xlsx', writeFileCalls.join());
const plainBytes = XLSX.write(plainWb, { bookType: 'xlsx', type: 'array' });

// 2. the main path
browser(); writeFileCalls.length = 0;
const none = run(sel);
check('main path: no XLSX.writeFile', none === null && writeFileCalls.length === 0, writeFileCalls.join());
check('main path: one download, clicked once, same file name', downloads.length === 1 && downloads[0].clicks === 1 && downloads[0].name === 'Centricity_Investment_Proposal.xlsx', JSON.stringify(downloads.map(d => d.name)));
check('main path: the object URL revoked after a delay', revoked.length === 1 && revoked[0] === downloads[0].href && timers.some(t => t >= 1000), revoked.join() + ' ' + timers.join());
(async () => {
  const outBytes = new Uint8Array(await downloads[0].blob.arrayBuffer());
  check('main path: an xlsx (zip) of the right type', downloads[0].blob.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' && outBytes[0] === 0x50 && outBytes[1] === 0x4b);
  const outWb = XLSX.read(outBytes, { type: 'array' });
  const a = valuesOf(plainWb), b = valuesOf(outWb);
  check('same sheets in the same order', JSON.stringify(outWb.SheetNames) === JSON.stringify(plainWb.SheetNames), outWb.SheetNames.join());
  const diff = [];
  for (const s of plainWb.SheetNames) {
    const ra = a[s], rb = b[s] || [];
    for (let r = 0; r < Math.max(ra.length, rb.length); r++) for (let c = 0; c < Math.max((ra[r] || []).length, (rb[r] || []).length); c++) {
      const x = (ra[r] || [])[c], y = (rb[r] || [])[c];
      if (!(x === y || (x == null && y == null))) diff.push(`${s} r${r + 1} c${c + 1}: ${x} / ${y}`);
    }
  }
  check('every value of every sheet equals the plain export, cell by cell', diff.length === 0, diff.slice(0, 3).join(' | '));
  const zp = zipOf(plainBytes), zo = zipOf(outBytes), fo = sheetFiles(zo), fp = sheetFiles(zp), xfs = xfsOf(zo), xp = xfsOf(zp);
  check('the plain cell styles are kept, in place', xp.every((x, i) => xfs[i] === x), xp.length + ' / ' + xfs.length);
  const ANALYTICS = ['Equity Analytics', 'Debt Analytics'];
  for (const s of ANALYTICS) {
    const cells = cellsOf(part(zo, fo[s])), plain = cellsOf(part(zp, fp[s]));
    const bPlus = cells.filter(x => x.col !== 'A'), colA = cells.filter(x => x.col === 'A');
    check(`${s}: has figures in column B onward`, bPlus.length >= 4, String(bPlus.length));
    const off = bPlus.filter(x => !isCentred(xfs[x.s] || ''));
    check(`${s}: every cell from column B centred`, off.length === 0, off.slice(0, 3).map(x => x.ref).join());
    const keptA = colA.every(x => { const p = plain.find(y => y.ref === x.ref); return p && p.s === x.s && !isCentred(xfs[x.s] || ''); });
    check(`${s}: column A and the title as written`, colA.length > 3 && keptA);
    const sameStyle = bPlus.every(x => { const p = plain.find(y => y.ref === x.ref); const base = xp[p ? p.s : 0];
      return attrs(/^<xf\b[^>]*>/.exec(xfs[x.s])[0]).numFmtId === attrs(/^<xf\b[^>]*>/.exec(base)[0]).numFmtId; });
    check(`${s}: a centred cell keeps its number format`, sameStyle);
  }
  const others = outWb.SheetNames.filter(s => !ANALYTICS.includes(s));
  const changed = others.filter(s => part(zo, fo[s]) !== part(zp, fp[s]));
  check('every other sheet exactly as written', others.length >= 3 && changed.length === 0, changed.join());

  // 3. centreXlsx on its own
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet([['Title'], ['Name', '%'], ['x', 12.5], ['y', 7]]); ws.B4.z = '0.00';
  XLSX.utils.book_append_sheet(wb, ws, 'AMC & Liquidity');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['a', 1]]), 'Other');
  const raw = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const z1 = zipOf(EX._xl.centreXlsx(raw, ['AMC & Liquidity', 'Not There'])), f1 = sheetFiles(z1), x1 = xfsOf(z1), c1 = cellsOf(part(z1, f1['AMC & Liquidity']));
  const b4 = c1.find(x => x.ref === 'B4'), b3 = c1.find(x => x.ref === 'B3');
  check('unit: a sheet name with "&" is found; a missing sheet is ignored', b3 && isCentred(x1[b3.s]));
  check('unit: an existing style is cloned with its number format', b4 && isCentred(x1[b4.s]) && attrs(x1[b4.s]).numFmtId === '2', b4 && x1[b4.s]);
  check('unit: two cells of one style share one clone', c1.filter(x => x.col === 'B' && x.ref !== 'B4').every(x => x.s === b3.s));
  check('unit: cellXfs count follows the clones', new RegExp('<cellXfs count="' + x1.length + '"').test(part(z1, 'xl/styles.xml')));
  check('unit: an untouched sheet keeps its bytes', part(z1, f1.Other) === part(zipOf(raw), sheetFiles(zipOf(raw)).Other));
  const again = XLSX.read(EX._xl.centreXlsx(raw, ['AMC & Liquidity']), { type: 'array' });
  check('unit: SheetJS reads the result back with the same values', JSON.stringify(valuesOf(again)) === JSON.stringify(valuesOf(XLSX.read(raw, { type: 'array' }))));

  // 4. fallbacks
  const cfb = XLSX.CFB; downloads.length = 0; writeFileCalls.length = 0;
  XLSX.CFB = undefined;
  run(sel);
  XLSX.CFB = cfb;
  check('without the zip engine: XLSX.writeFile, no download', writeFileCalls.length === 1 && downloads.length === 0);
  const read = cfb.read; writeFileCalls.length = 0; warned.length = 0;
  cfb.read = () => { throw new Error('unreadable'); };
  try { run(sel); } finally { cfb.read = read; }
  check('a workbook it cannot read: XLSX.writeFile and a warning', writeFileCalls.length === 1 && downloads.length === 0 && warned.some(w => /unreadable/.test(w)), warned.join(' | '));
  console.log(`  ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.log('  FAIL ' + (e && e.stack || e)); process.exit(1); });
