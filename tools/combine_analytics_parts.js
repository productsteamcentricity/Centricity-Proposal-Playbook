// Combine an analytics workbook that the vendor sent in parts (equity1/2/3_30nov26.xlsx, Nov-2026) into the ONE workbook the
// monthly tools expect ("Equity Analytics_<date>.xlsx"; merge_analytics.js, fill_variant_analytics.js and bake_month.js read
// exactly one file per class). Nothing is changed in a row: the header is written once, each part's footer (the blank-scheme
// totals row, the "Accord Fintech ..." disclaimer, blank rows) is dropped, the cells are written as raw values on one sheet.
//
//   node tools/combine_analytics_parts.js --out "<Analytics folder>/Equity Analytics_30thNov26.xlsx" <part1.xlsx> <part2.xlsx> [...] [--html site/index.html] [--apply]
//
// The class (equity / hybrid / debt) comes from the output name. Dry run by default; --apply writes the output, which must
// not exist yet. Gates (exit 1, nothing written):
//   - every part has one sheet, the same header row, the same rows above it, one disclaimer row, no blank scheme inside its data
//   - no scheme is in two parts (the page's parser adds a scheme's rows up: a scheme split over two files would change)
//   - the combined rows equal the parts' data rows, in order
//   - the page's own REFRESH.parseAnalytics on the combined workbook equals the union of its output on each part
//   - every scheme's holdings total (Holding(%) of the rows the parser counts) is within 30-130%, for every scheme
// The originals are not moved or deleted: that is the operator's step (docs/MONTHLY_UPDATE_PROCESS.md, split files).
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');
const XLSX = require('xlsx');

const USAGE = 'Usage: node tools/combine_analytics_parts.js --out "<dir>/Equity Analytics_<date>.xlsx" <part1.xlsx> <part2.xlsx> [...] [--html site/index.html] [--apply]';
const argv = process.argv.slice(2);
const unknown = argv.filter(a => a.startsWith('--') && !['--out', '--html', '--apply'].includes(a));
if (unknown.length) { console.error(`unknown option(s): ${unknown.join(' ')}\n${USAGE}`); process.exit(2); }
const VALUED = ['--out', '--html'];
for (const f of VALUED) { const i = argv.indexOf(f); if (i >= 0 && (argv[i + 1] == null || argv[i + 1].startsWith('--'))) { console.error(`${f} needs a value\n${USAGE}`); process.exit(2); } }
const flag = n => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
const APPLY = argv.includes('--apply');
const OUT = flag('--out');
const HTML = flag('--html') || path.join(__dirname, '..', 'site', 'index.html');
const PARTS = argv.filter((a, i) => !a.startsWith('--') && !VALUED.includes(argv[i - 1]));
if (!OUT || PARTS.length < 2) { console.error(USAGE); process.exit(2); }
const KIND = (/^(Equity|Hybrid|Debt) Analytics_.+\.xlsx$/i.exec(path.basename(OUT)) || [])[1];
if (!KIND) { console.error(`*** the output name must start "Equity Analytics_", "Hybrid Analytics_" or "Debt Analytics_" and end .xlsx (the stems the tools pick): ${path.basename(OUT)}` + '\n' + USAGE); process.exit(2); }
const kind = KIND.toLowerCase();
if (fs.existsSync(OUT)) { console.error(`*** the output exists already; nothing is overwritten: ${OUT}` + '\n' + USAGE); process.exit(2); }
if (!fs.existsSync(path.dirname(OUT))) { console.error(`*** no such folder for the output: ${path.dirname(OUT)}` + '\n' + USAGE); process.exit(2); }
for (const p of PARTS) if (!fs.existsSync(p)) { console.error(`*** missing part: ${p}` + '\n' + USAGE); process.exit(2); }
if (new Set(PARTS.map(p => path.resolve(p).toLowerCase())).size !== PARTS.length) { console.error('*** a part is named twice' + '\n' + USAGE); process.exit(2); }
if (!fs.existsSync(HTML)) { console.error(`*** page not found: ${HTML}` + '\n' + USAGE); process.exit(2); }

const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const blank = v => v == null || String(v).trim() === '';
const DISCLAIMER = /^\s*Accord Fintech\b/i;
let fail = false;
const gate = (name, ok, detail) => { console.log(`GATE ${name}: ${ok ? 'PASS' : '*** FAIL'}${detail ? '   ' + detail : ''}`); if (!ok) fail = true; };

// ---------- read the parts ----------
const parts = PARTS.map(p => {
  const buf = fs.readFileSync(p);
  const wb = XLSX.read(buf, { type: 'buffer', cellDates: false });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const rows = ws && ws['!ref'] ? XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: null, blankrows: true }) : [];
  let hdr = -1, col = 0;
  outer: for (let r = 0; r < Math.min(25, rows.length); r++) for (let c = 0; c < 4; c++) {
    if (rows[r][c] != null && String(rows[r][c]).trim().toLowerCase() === 'scheme name') { hdr = r; col = c; break outer; }
  }
  const disc = []; rows.forEach((r, i) => { if (i > hdr && r[col] != null && DISCLAIMER.test(String(r[col]))) disc.push(i); });
  const end = disc.length ? disc[0] : rows.length;           // the data stop at the disclaimer
  let last = hdr;
  for (let i = hdr + 1; i < end; i++) if (!blank(rows[i][col])) last = i;
  const data = rows.slice(hdr + 1, last + 1);
  const footer = rows.slice(last + 1);
  return { p, name: path.basename(p), sha: sha(buf), bytes: buf.length, sheets: wb.SheetNames, sheetName: wb.SheetNames[0], rows, hdr, col, disc, data, footer,
    blankInside: data.filter(r => blank(r[col])).length,
    schemeAfter: footer.filter(r => !blank(r[col]) && !DISCLAIMER.test(String(r[col]))).length,
    schemes: new Set(data.map(r => String(r[col]).trim())) };
});

console.log(`class: ${kind}   output: ${path.basename(OUT)}\n`);
for (const x of parts) {
  console.log(`part ${x.name}`);
  console.log(`  sha256 ${x.sha}   ${x.bytes} bytes   sheets ${JSON.stringify(x.sheets)}`);
  console.log(`  header row ${x.hdr + 1}, scheme column ${x.col + 1}; data rows ${x.data.length} (rows ${x.hdr + 2} to ${x.hdr + 1 + x.data.length}); schemes ${x.schemes.size}`);
  console.log(`  footer dropped: ${x.footer.length} rows (${x.footer.filter(r => r.some(v => !blank(v))).length} with content: totals and disclaimer; the rest blank)`);
}
console.log('');

// ---------- gates on the parts ----------
const p0 = parts[0], same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
gate('every part has exactly one sheet', parts.every(x => x.sheets.length === 1), parts.filter(x => x.sheets.length !== 1).map(x => x.name).join(' | '));
gate('every part has a "Scheme Name" header in the first 25 rows', parts.every(x => x.hdr >= 0));
if (fail) { console.error('\n*** refusing: not an analytics export'); process.exit(1); }
gate('the header row is the same in every part', parts.every(x => x.hdr === p0.hdr && x.col === p0.col && same(x.rows[x.hdr], p0.rows[p0.hdr])),
  parts.filter(x => !same(x.rows[x.hdr], p0.rows[p0.hdr])).map(x => x.name).join(' | '));
gate('the rows above the header are the same in every part (title and date row)', parts.every(x => same(x.rows.slice(0, x.hdr), p0.rows.slice(0, p0.hdr))),
  parts.filter(x => !same(x.rows.slice(0, x.hdr), p0.rows.slice(0, p0.hdr))).map(x => x.name).join(' | '));
gate('one "Accord Fintech" disclaimer row per part, below the data', parts.every(x => x.disc.length === 1), parts.map(x => x.name + ' ' + x.disc.length).join(' | '));
gate('no blank scheme name inside the data, no scheme row below the data', parts.every(x => !x.blankInside && !x.schemeAfter),
  parts.filter(x => x.blankInside || x.schemeAfter).map(x => `${x.name} inside ${x.blankInside} below ${x.schemeAfter}`).join(' | '));
const seen = new Map(), twice = [];
for (const x of parts) for (const s of x.schemes) { if (seen.has(s)) twice.push(`${s} (${seen.get(s)} and ${x.name})`); else seen.set(s, x.name); }
gate('no scheme is in two parts', !twice.length, twice.slice(0, 5).join(' | '));
if (fail) { console.error('\n*** gate failed: nothing written'); process.exit(1); }

// ---------- build ----------
const out = p0.rows.slice(0, p0.hdr + 1).concat(...parts.map(x => x.data));
const width = Math.max(...out.map(r => r.length));
const ws = XLSX.utils.aoa_to_sheet(out.map(r => { const a = r.slice(); while (a.length < width) a.push(null); return a; }));
const wbOut = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wbOut, ws, p0.sheetName || 'Sheet1');
const outBuf = XLSX.write(wbOut, { type: 'buffer', bookType: 'xlsx', compression: true });
const back = XLSX.utils.sheet_to_json(XLSX.read(outBuf, { type: 'buffer' }).Sheets[p0.sheetName || 'Sheet1'], { header: 1, raw: true, defval: null, blankrows: true });
const want = parts.flatMap(x => x.data);
const norm = r => JSON.stringify(r.slice(0, width).concat(Array(Math.max(0, width - r.length)).fill(null)));
const dataBack = back.slice(p0.hdr + 1);
let firstDiff = -1;
if (dataBack.length === want.length) for (let i = 0; i < want.length; i++) if (norm(dataBack[i]) !== norm(want[i])) { firstDiff = i; break; }
gate('combined rows = the parts\' data rows, in order, unchanged', dataBack.length === want.length && firstDiff < 0,
  `${dataBack.length} rows = ${parts.map(x => x.data.length).join(' + ')} = ${want.length}${firstDiff >= 0 ? '; first difference at data row ' + (firstDiff + 1) : ''}`);
gate('header written once', back.filter(r => r[p0.col] != null && String(r[p0.col]).trim().toLowerCase() === 'scheme name').length === 1);

// ---------- the page's own parser ----------
const html = fs.readFileSync(HTML, 'utf8');
const sandbox = { console: { log() {}, info() {}, warn() {}, error() {} }, JSON, Math, Object, Array, String, Number, Boolean, Date, RegExp, Map, Set, Promise,
  parseFloat, parseInt, isNaN, isFinite, XLSX, Error, TypeError, Symbol, ArrayBuffer, Uint8Array, setTimeout, clearTimeout,
  document: { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
    createElement: () => ({ style: {}, appendChild() {}, setAttribute() {} }), addEventListener() {}, head: { appendChild() {} }, body: { appendChild() {} } } };
sandbox.window = {}; sandbox.globalThis = sandbox; sandbox.window.document = sandbox.document;
vm.createContext(sandbox);
{
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi; let m;
  while ((m = re.exec(html))) {
    if (/\bsrc\s*=/.test(m[1]) || /ReactDOM\.createRoot/.test(m[2])) continue;
    try { vm.runInContext(m[2], sandbox, { timeout: 120000 }); } catch (e) { /* UI blocks stop at the CDN globals */ }
  }
}
const W = sandbox.window;
if (!W.REFRESH || typeof W.REFRESH.parseAnalytics !== 'function') { console.error('*** window.REFRESH.parseAnalytics not available in ' + HTML); process.exit(1); }
const STORE = { equity: 'EQUITY_ANALYTICS', hybrid: 'HYBRID_ANALYTICS', debt: 'DEBT_ANALYTICS' }[kind];
const canon = v => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.keys(x).sort().reduce((o, key) => { o[key] = x[key]; return o; }, {}) : x);
async function parse(buf, name) {
  W.EQUITY_ANALYTICS = {}; W.HYBRID_ANALYTICS = {}; W.DEBT_ANALYTICS = {};
  const r = await W.REFRESH.parseAnalytics({ name, arrayBuffer: async () => buf }, kind);
  if (!r.ok) throw new Error(`parseAnalytics(${name}): ${r.error}`);
  return W[STORE];
}

(async () => {
  const union = {};
  for (const x of parts) Object.assign(union, await parse(fs.readFileSync(x.p), x.name));
  const comb = await parse(outBuf, path.basename(OUT));
  const ku = Object.keys(union), kc = Object.keys(comb);
  const diff = kc.filter(k => canon(comb[k]) !== canon(union[k])).concat(ku.filter(k => !(k in comb)));
  gate('page parser: combined = union of the parts', ku.length === kc.length && !diff.length, `${kc.length} schemes (${parts.map(x => x.schemes.size).join(' + ')})${diff.length ? '; differ: ' + diff.slice(0, 4).join(' | ') : ''}`);

  // holdings total of every scheme, from the rows the parser counts (scheme, a holding, not "Out")
  const hdrRow = p0.rows[p0.hdr].map(v => (v == null ? '' : String(v).trim()));
  const HOLD = hdrRow.indexOf('Holding(%)'), INOUT = hdrRow.indexOf('In/Out');
  const tot = new Map();
  for (const r of want) { const sn = String(r[p0.col]).trim(); if (!r[HOLD] || r[INOUT] === 'Out') continue; tot.set(sn, (tot.get(sn) || 0) + Number(r[HOLD])); }
  const bad = [...tot].filter(([, t]) => !(t >= 30 && t <= 130)).map(([s, t]) => `${s} ${t.toFixed(1)}%`);
  const vals = [...tot.values()];
  gate('holdings total within 30-130% for every scheme', bad.length === 0, `${tot.size} schemes; lowest ${Math.min(...vals).toFixed(2)}%, highest ${Math.max(...vals).toFixed(2)}%${bad.length ? '; outside: ' + bad.slice(0, 5).join(' | ') : ''}`);

  console.log(`\noutput sha256 ${sha(outBuf)}   ${outBuf.length} bytes   ${out.length} rows (${p0.hdr + 1} header and title rows + ${want.length} data rows)`);
  if (!APPLY) { console.log('\n[dry run] pass --apply to write ' + OUT); process.exit(fail ? 1 : 0); }
  if (fail) { console.error('\n*** gate failed: nothing written'); process.exit(1); }
  fs.writeFileSync(OUT, outBuf, { flag: 'wx' });
  const disk = fs.readFileSync(OUT);
  const again = await parse(disk, path.basename(OUT));
  const ok = sha(disk) === sha(outBuf) && canon(again) === canon(comb);
  console.log(`\nWROTE ${OUT}\n  sha256 on disk ${sha(disk)}; re-read through the page parser: ${ok ? 'equal' : '*** DIFFERENT'}`);
  process.exit(ok ? 0 : 1);
})().catch(e => { console.error('*** ' + e.message); process.exit(1); });
