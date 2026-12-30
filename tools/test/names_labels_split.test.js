// Regression test for TASK-100 and TASK-101 (December 2026): the names of the share records Hirect and HEG Ltd. (C145, C146), the 1Y pill words and the
// row label of a user's own 1Y (C118), the Hybrid SIF text (C117) and the combining of an analytics workbook sent in parts.
// Runs the page and its siblings in a vm with a small stand-in for React that keeps state, so the real share link, the real
// allocation upload, the picker and the switch list are driven. Synthetic workbooks only; no figure of a month is pinned.
//   node tools/test/names_labels_split.test.js [site folder]
const fs = require('fs'), os = require('os'), path = require('path'), vm = require('vm'), cp = require('child_process');
const XLSX = require('xlsx');

let passed = 0, failed = 0;
const check = (name, ok, detail) => { if (ok) passed++; else { failed++; console.log(`  FAIL ${name}${detail ? ' - ' + detail : ''}`); } };
const DIR = path.resolve(process.argv[2] || path.join(__dirname, '..', '..', 'site'));
const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');

// ---- load the page (as small_fixes.test.js) ----
const noop = () => {};
const ctx2d = () => new Proxy({ measureText: () => ({ width: 10 }) }, { get: (t, k) => (k in t ? t[k] : noop) });
const el = () => new Proxy({ style: {}, getContext: ctx2d, toDataURL: () => 'data:image/png;base64,AA==', classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
  appendChild: noop, setAttribute: noop, addEventListener: noop, getBoundingClientRect: () => ({ top: 0, height: 0 }),
  querySelector: () => null, querySelectorAll: () => [] }, { get: (t, k) => (k in t ? t[k] : noop) });
let store = null, at = 0;
const useState = v => {
  const first = () => typeof v === 'function' ? v() : v;
  if (!store) return [first(), noop];
  const s = store, i = at++;
  if (!(i in s)) s[i] = first();
  return [s[i], n => { s[i] = typeof n === 'function' ? n(s[i]) : n; }];
};
const React = { createElement: (type, props, ...kids) => ({ type, props: props || {}, kids }), Fragment: 'fragment', memo: f => f, useState,
  useMemo: f => f(), useCallback: f => f, useEffect: noop, useLayoutEffect: noop, useRef: v => ({ current: v }), useContext: () => ({}), createContext: () => ({}), Component: class {} };
const sb = { console: { log: noop, info: noop, warn: noop, error: noop }, setTimeout, clearTimeout, requestAnimationFrame: noop,
  document: { createElement: el, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
    addEventListener: noop, head: el(), body: el(), hidden: false, visibilityState: 'visible' },
  navigator: { userAgent: 'node' }, location: { href: 'http://localhost/', hash: '', search: '' }, fetch: noop, alert: noop, React, XLSX,
  atob: s => Buffer.from(s, 'base64').toString('binary'), btoa: s => Buffer.from(s, 'binary').toString('base64') };
sb.Image = class { set src(v) { setTimeout(() => this.onload && this.onload(), 0); } };
sb.window = sb; sb.globalThis = sb;
vm.createContext(sb);
const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
let m;
while ((m = re.exec(html))) {
  const src = ((m[1] || '').match(/\bsrc\s*=\s*["']([^"']+)["']/i) || [])[1];
  try {
    if (src) { if (!/^https?:/i.test(src)) vm.runInContext(fs.readFileSync(path.join(DIR, src), 'utf8'), sb, { filename: src }); }
    else vm.runInContext(m[2], sb);
  } catch (e) { /* ReactDOM, Chart and PptxGenJS are absent; verify_page reports script errors */ }
}
const W = sb, H = W.H, M = W.MASTER, EX = W.EXPORTS;
const get = n => M.find(f => f.name === n);
const flat = (n, out) => { if (n == null || n === false || n === true) return out; if (Array.isArray(n)) { n.forEach(x => flat(x, out)); return out; }
  if (typeof n !== 'object') { out.push(String(n)); return out; } if (typeof n.type === 'function') return flat(n.type(Object.assign({}, n.props, { children: n.kids })), out); return flat(n.kids, out); };
const find = (n, ok) => { if (n == null || typeof n !== 'object') return null; if (Array.isArray(n)) { for (const x of n) { const r = find(x, ok); if (r) return r; } return null; }
  return n.props && ok(n) ? n : find(n.kids, ok) || (n.props && find(n.props.children, ok)); };
const textOf = n => { const out = []; (function walk(x) { if (x == null || x === false || x === true) return; if (Array.isArray(x)) return x.forEach(walk);
  if (typeof x !== 'object') return out.push(String(x)); walk(x.kids); })(n); return out.join(''); };

// ---- 1. the names of the share records of D127 and C145/C146 ----
// "Hind Rectifiers Ltd." is the old name of Hirect Ltd. (prev_name). "HEG Ltd." is, by the owner's choice of 14-Dec-2026, the record of
// the demerged graphite company (ISIN INE0Y9J01020, the vendor's November name), no longer an alias of HEG Advanced Materials Ltd.
const PAIRS = [['Hind Rectifiers Ltd.', 'Hirect Ltd.'], ['HEG Ltd.', 'HEG Ltd.']];
const HEG = get('HEG Ltd.'), HAM = get('HEG Advanced Materials Ltd.');
check('Hirect Ltd. is on the page with prev_name "Hind Rectifiers Ltd.", which is no MASTER name', get('Hirect Ltd.') && get('Hirect Ltd.').prev_name === 'Hind Rectifiers Ltd.' && !get('Hind Rectifiers Ltd.'));
check('"HEG Ltd." is the Direct Equity record of ISIN INE0Y9J01020, once', !!HEG && HEG.product_class === 'Direct Equity' && HEG.isin === 'INE0Y9J01020' && M.filter(f => f.name === 'HEG Ltd.').length === 1, JSON.stringify(HEG));
check('... from the vendor row only: Capital Goods, class "Others", no market cap, no return', !!HEG && HEG.sub_category === 'Capital Goods' && HEG.sebi_mcap === 'Others' && HEG.mktcap === null && ['r3m', 'r6m', 'r1y', 'r2y', 'r3y', 'r5y'].every(k => !(k in HEG)), JSON.stringify(HEG));
check('... and HEG Advanced Materials Ltd. no longer carries "HEG Ltd." as an old name', !!HAM && HAM.prev_name !== 'HEG Ltd.' && !(HAM.prev_names || []).includes('HEG Ltd.'));
{
  const ix = H.buildFundIndex(M);
  for (const [o, n] of PAIRS) { const r = H.resolveFundName(o, ix); check(`"${o}" resolves exactly to "${n}"`, r.fund && r.fund.name === n && r.how === 'exact', r.fund ? r.fund.name + ' / ' + r.how : r.reason); }
  if (HEG) {
    const S = [, 'HEG Ltd.']; store = S; at = 0; let tree; try { tree = W.PickFundsPane({ master: M, selectedNames: new Set(), corpus: 100, onAdd: noop, onAddBond: noop }); } finally { store = null; }
    const pk = textOf(tree), row = pk.slice(pk.indexOf('HEG Ltd.'), pk.indexOf('HEG Ltd.') + 120);
    check('picker: "HEG Ltd." shows the class pill "Others", no M-Cap and no return pill', pk.includes('HEG Ltd.') && /Others/.test(row) && !/M-Cap|1Y|3Y|5Y/.test(row.split('+ Add')[0]), row);
    const agg = H.aggEquityScoped([{ fund: HEG, pct: 100 }], 10, new Set());
    check('look-through: a holding of "HEG Ltd." counts as "Others" in the market-cap split, Capital Goods in the sectors', Math.abs(agg.mcap.Others - 100) < 1e-9 && agg.sectors.length === 1 && agg.sectors[0][0] === 'Capital Goods' && agg.stocks[0][0] === 'HEG Ltd.', JSON.stringify(agg.mcap));
  }
}
{ // a share link (#p=...) made before the change
  const link = { c: 10, u: 'Cr', r: 'Balanced', s: PAIRS.map(([o], i) => ({ n: o, p: 50 + i * 0 })) };
  W.location.hash = '#p=' + Buffer.from(unescape(encodeURIComponent(JSON.stringify(link))), 'binary').toString('base64');
  const S = []; store = S; at = 0; let tree; try { tree = W.App({}); } finally { store = null; }
  const t = find(tree, x => x.props.setSelected && x.props.onExportMaster), words = textOf(tree);
  const names = t ? t.props.selected.map(s => s.fund.name) : [];
  check('share link with "Hind Rectifiers Ltd." and "HEG Ltd.": Hirect Ltd. and the graphite company load', names.slice().sort().join(' | ') === PAIRS.map(p => p[1]).sort().join(' | ') && t.props.selected.find(s => s.fund.name === PAIRS[1][1]).fund.isin === 'INE0Y9J01020', names.join(' | '));
  check('... with their own share of the corpus', t && t.props.selected.every(s => s.pct === 50), t && t.props.selected.map(s => s.pct).join());
  check('... and no "could not be found" or "similar name" banner', !/could not be found|matched to a similar name/.test(words), words.match(/[^.]*(could not be found|similar name)[^.]*/) + '');
  W.location.hash = '';
}
async function upload() { // an allocation sheet saved before the change
  const ws = XLSX.utils.aoa_to_sheet([['Asset Class', 'Product Class', 'Instrument Name', '% Total', 'Amount (Cr.)'], ...PAIRS.map(([o]) => ['Equity', 'Direct Equity', o, 50, 5])]);
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Allocation');
  const b = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  const file = { name: 'Centricity_Allocation.xlsx', arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) };
  let got = null; const S = []; store = S; at = 0;
  let tree; try { tree = W.SelectedTable({ selected: [], setSelected: v => { got = typeof v === 'function' ? v([]) : v; }, corpus: 10, corpusUnit: 'Cr', master: M, onExportXlsx: noop, onExportPpt: noop, onExportMaster: noop, onClear: noop }); } finally { store = null; }
  const input = find(tree, x => x.type === 'input' && x.props.type === 'file');
  if (!input) { check('allocation upload: the file field is there', false); return; }
  store = S; try { input.props.onChange({ target: { files: [file], value: '' } }); } finally { store = null; }
  for (let i = 0; i < 100 && !got; i++) await new Promise(r => setTimeout(r, 20));
  const msg = S.find(x => x && typeof x === 'object' && 'msg' in x);
  check('allocation sheet with "Hind Rectifiers Ltd." and "HEG Ltd.": Hirect Ltd. and the graphite company load', got && got.map(s => s.fund.name).join(' | ') === PAIRS.map(p => p[1]).join(' | ') && got[1].fund.isin === 'INE0Y9J01020', got ? got.map(s => s.fund.name).join(' | ') : JSON.stringify(msg));
  check('... as an exact match, not a substituted fund', msg && !/\u2192|could not|unmatched|ambiguous/i.test(msg.msg), msg && msg.msg);
}

// ---- 2. the Hybrid SIF text (C117) ----
{
  const NEW = 'previously restricted to AIFs. How often units can be redeemed depends on the scheme.';
  check('Hybrid SIF text on the page: the redemption sentence, no "daily-NAV"', (W.RATIONALE['Hybrid SIF'] || '').endsWith(NEW) && !/daily-NAV/.test(W.RATIONALE['Hybrid SIF']), W.RATIONALE['Hybrid SIF']);
  const sif = fs.readFileSync(path.join(DIR, 'Centricity_SIF_Refresh.js'), 'utf8');
  check('... and in the SIF file fallback', sif.includes(NEW) && !/daily-NAV operational comfort/.test(sif));
}

// ---- 3. the 1Y pill words (C118) ----
const FEES = { 'Neo Yield Enhancer': ' before fees', 'Sundaram F.I.R.S.T. Debt PMS': ' not confirmed as after fees', 'Inquant Debt Plus Fund': ' not confirmed as after fees' };
{
  check('the three funds are on the page with a 1Y figure and a fee label', Object.keys(FEES).every(n => get(n) && get(n).r1y != null && H.feeLabel(get(n))), Object.keys(FEES).filter(n => !get(n)).join());
  const pill = f => '1Y ' + H.fmtPct(f.r1y);
  for (const [n, w] of Object.entries(FEES)) {
    const f = get(n); if (!f) continue;
    const group = g => g !== f && g.product_class === f.product_class && g.sub_category === f.sub_category && g.asset_class === f.asset_class;
    const peer = M.find(group), other = M.find(g => group(g) && g !== peer && !H.feeLabel(g) && g.r1y != null);
    // the switch list of another fund in the same sub-category shows this fund
    const sw = textOf(W.SwitchPopover({ current: { fund: peer, pct: 10 }, master: M, onSwitch: noop, onClose: noop }));
    check(`switch list: "${pill(f)}${w}" for ${n}`, sw.includes(pill(f) + w), sw.slice(sw.indexOf(n), sw.indexOf(n) + 160));
    if (other) check(`... and the plain "1Y" for ${other.name}`, sw.includes(other.name + ' ') && sw.includes(pill(other) + ' \u00b7 3Y') && !new RegExp(pill(other).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' (before|not confirmed)').test(sw));
    // the picker, searched by name
    const S = [, n]; store = S; at = 0; let tree; try { tree = W.PickFundsPane({ master: M, selectedNames: new Set(), corpus: 100, onAdd: noop, onAddBond: noop }); } finally { store = null; }
    const pk = textOf(tree);
    check(`picker: "${pill(f)}${w}" for ${n}`, pk.includes(pill(f) + w), pk.slice(pk.indexOf(n), pk.indexOf(n) + 200) || '(not listed)');
  }
  const plain = M.find(f => f.product_class === 'Mutual Fund' && f.r1y != null);
  check('no pill words for a fund without a fee label, nor for a missing 1Y', typeof H.feeWords === 'function' && H.feeWords(plain) === '' && H.feeWords(Object.assign({}, get('Neo Yield Enhancer'), { r1y: null })) === '');
}

// ---- 4. a user's own 1Y: the row label and the note (C118) ----
class Slide { constructor() { this.items = []; } addText(t, o) { this.items.push({ t, o }); } addTable(r, o) { this.items.push({ r, o }); } addShape() {} addImage() {} addChart() {} }
class Pptx { constructor() { this.slides = []; this.ChartType = { bar: 'bar', doughnut: 'doughnut', pie: 'pie', line: 'line' }; Pptx.last = this; }
  defineLayout() {} defineSlideMaster() {} addSlide() { const s = new Slide(); this.slides.push(s); return s; } writeFile() { return Promise.resolve('ok'); } write() { return Promise.resolve(''); } }
W.PptxGenJS = Pptx;
async function ownFigures() {
  const neo = get('Neo Yield Enhancer'), sun = get('Sundaram F.I.R.S.T. Debt PMS'), mf = M.find(f => f.product_class === 'Mutual Fund' && f.sub_category === 'Large Cap');
  if (!neo || !sun) { check('own 1Y: Neo and Sundaram are on the page', false); return; }
  const base = [{ fund: neo, pct: 40, strategy: 'x' }, { fund: sun, pct: 30, strategy: 'x' }, { fund: mf, pct: 30, strategy: 'x' }];
  const ov = (o1, o2) => H.applyOverrides(base.map((s, i) => Object.assign({}, s, i === 0 ? o1 : i === 1 ? o2 : {})));
  const L = (f, x) => f.name + ' (' + f.ret_note + x + ')';
  // no override: as before
  let s = ov({}, {});
  check('no own figure: the labels and the note as before', H.perfName(s[0].fund) === L(neo, '') && H.perfName(s[1].fund) === L(sun, '') && /Neo Yield Enhancer are before fees/.test(H.returnFeesNote(s)) && /Sundaram F\.I\.R\.S\.T\. Debt PMS are not confirmed/.test(H.returnFeesNote(s)), H.returnFeesNote(s));
  // Neo's own 1Y
  s = ov({ r1yOv: 0.09 }, {});
  check('own 1Y: "(Before fees; as on ..., except 1Y)"', H.perfName(s[0].fund) === L(neo, ', except 1Y') && /^Before fees; as on .*, except 1Y$/.test(s[0].fund.ret_note), H.perfName(s[0].fund));
  check('... the note leaves Neo out and keeps Sundaram', !/Neo Yield Enhancer/.test(H.returnFeesNote(s) || '') && /Sundaram/.test(H.returnFeesNote(s) || ''), H.returnFeesNote(s));
  check('... the record in MASTER is untouched', neo.ret_note === base[0].fund.ret_note && !/except/.test(neo.ret_note) && !neo.__ownLong);
  check('... the fund keeps its fee label (1M to 6M and SI are still its own)', H.feeLabel(s[0].fund) === 'before');
  // own 1Y and 3Y; an own 3Y alone
  s = ov({ r1yOv: 0.09, r3yOv: 0.1 }, { r3yOv: 0.08 });
  check('own 1Y and 3Y: "..., except 1Y and 3Y"; own 3Y only: "..., except 3Y"', s[0].fund.ret_note.endsWith(', except 1Y and 3Y') && s[1].fund.ret_note.endsWith(', except 3Y'), s[0].fund.ret_note + ' | ' + s[1].fund.ret_note);
  check('... an own 3Y does not replace the printed 1Y: Sundaram stays in the note', /Sundaram/.test(H.returnFeesNote(s) || '') && !/Neo/.test(H.returnFeesNote(s) || ''), H.returnFeesNote(s));
  s = ov({ r1yOv: 0.09, r3yOv: 0.1, r5yOv: 0.11 }, {});
  check('own 1Y, 3Y and 5Y: "..., except 1Y, 3Y and 5Y"', s[0].fund.ret_note.endsWith(', except 1Y, 3Y and 5Y'), s[0].fund.ret_note);
  // a fund without a fee label keeps its label
  check('a fund without a fee label: no "except"', !/except/.test(H.perfName(ov({}, {}).map((x, i) => i === 2 ? H.applyOverrides([Object.assign({}, x, { r1yOv: 0.2 })])[0] : x)[2].fund)));

  // screen, Excel and deck with Neo's own 1Y
  s = ov({ r1yOv: 0.09 }, {});
  const want = L(neo, ', except 1Y');
  const screen = flat(W.PerformanceTab({ selected: s }), []).join('\n');
  check('screen: the performance table prints the longer label, and no Neo fees note', screen.includes(want) && !/Neo Yield Enhancer are before fees/.test(screen), screen.includes(neo.name) ? '' : '(Neo not on the tab)');
  let wb = null; const k = XLSX.writeFile; XLSX.writeFile = b => { wb = b; }; try { EX.exportXlsx(s, 100, M); } finally { XLSX.writeFile = k; }
  const cells = wb ? wb.SheetNames.flatMap(n => XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, defval: '' }).flat().map(String)) : [];
  check('Excel: the longer label, and no Neo fees note', cells.includes(want) && !cells.some(c => /Neo Yield Enhancer are before fees/.test(c)), cells.filter(c => c.startsWith(neo.name)).join(' | '));
  await EX.exportPpt(s, 100, 'Cr');
  const deck = JSON.stringify(Pptx.last.slides.map(x => x.items));
  check('deck: the longer label, and no Neo fees note', deck.includes(JSON.stringify(want).slice(1, -1)) && !/Neo Yield Enhancer are before fees/.test(deck));
  check('deck: no layout warning', W.__PPTX_LAYOUT && W.__PPTX_LAYOUT.warnings.length === 0, W.__PPTX_LAYOUT && W.__PPTX_LAYOUT.warnings[0]);
}

// ---- 5. an analytics workbook sent in parts (tools/combine_analytics_parts.js) ----
function combineTool() {
  const tool = path.join(__dirname, '..', 'combine_analytics_parts.js');
  if (!fs.existsSync(tool)) { check('combine_analytics_parts.js exists', false); return; }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'combine-'));
  const HEAD = ['Scheme Name', 'Company Name', 'In/Out', 'Holding(%)', 'Market Value(Rs.in Crores)', 'Shares', 'Price', 'Instrument YTM (%)', 'Sector', 'Asset', 'Asset Type', 'Rating', 'Rating Agency', 'Rate Basket', 'ISIN', 'Issuer Name', 'Coupon Rate', 'Maturity Date', 'SEBI MCAP Type', 'Holding(%)'];
  const row = (s, c, h, sec, cap) => [s, c, null, h, 1, 1, 1, null, sec, 'Equity', 'Equity', null, null, null, 'INE000000000', c, null, null, cap, h - 1];
  const part = (file, rows, extra) => {
    const aoa = [[' >>Portfolio'], [], [null, null, null, 46327], HEAD, ...rows, [], [null, null, null, null, 99], [], [], ['Accord Fintech Pvt Ltd has taken all the necessary steps ...'], [], ...(extra || [])];
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), 'Sheet1'); XLSX.writeFile(wb, path.join(tmp, file));
  };
  part('p1.xlsx', [row('ZZ Alpha Fund-Reg(G)', 'Co A', 60, 'Banks', 'Large Cap'), row('ZZ Alpha Fund-Reg(G)', 'Co B', 40, 'IT', 'Mid Cap'), row('ZZ Beta Fund-Reg(G)', 'Co A', 100, 'Banks', 'Large Cap')]);
  part('p2.xlsx', [row('ZZ Gamma Fund-Reg(G)', 'Co C', 70, 'Auto', 'Small Cap'), row('ZZ Gamma Fund-Reg(G)', 'Co D', 30.5, 'Auto', 'Small Cap')]);
  part('p3.xlsx', [row('ZZ Delta Fund-Reg(G)', 'Co E', 99.5, 'Power', 'Large Cap')]);
  part('dup.xlsx', [row('ZZ Beta Fund-Reg(G)', 'Co F', 100, 'Banks', 'Large Cap')]);
  part('low.xlsx', [row('ZZ Epsilon Fund-Reg(G)', 'Co G', 12, 'Banks', 'Large Cap')]);
  const run = (out, parts, apply) => cp.spawnSync(process.execPath, [tool, '--out', path.join(tmp, out), ...parts.map(p => path.join(tmp, p)), '--html', path.join(DIR, 'index.html')].concat(apply ? ['--apply'] : []), { encoding: 'utf8' });
  const OUT = 'Equity Analytics_31stDec31.xlsx';
  let r = run(OUT, ['p1.xlsx', 'p2.xlsx', 'p3.xlsx'], false);
  check('combine: the dry run passes every gate and writes nothing', r.status === 0 && /dry run/.test(r.stdout) && !/FAIL/.test(r.stdout) && !fs.existsSync(path.join(tmp, OUT)), (r.stdout + r.stderr).split('\n').filter(l => /FAIL|\*\*\*/.test(l)).join(' | '));
  r = run(OUT, ['p1.xlsx', 'p2.xlsx', 'p3.xlsx'], true);
  check('combine: --apply writes the workbook', r.status === 0 && fs.existsSync(path.join(tmp, OUT)), r.stdout.slice(-300) + r.stderr);
  if (fs.existsSync(path.join(tmp, OUT))) {
    const rows = XLSX.utils.sheet_to_json(XLSX.readFile(path.join(tmp, OUT)).Sheets.Sheet1, { header: 1, defval: null });
    check('combine: one header, the six data rows in order, no footer', rows.filter(x => x[0] === 'Scheme Name').length === 1 && rows.length === 10 && rows.slice(4).map(x => x[1]).join() === 'Co A,Co B,Co A,Co C,Co D,Co E' && !rows.some(x => /Accord/.test(x[0] || '')), rows.length);
    return (async () => {
      const parse = async file => { W.EQUITY_ANALYTICS = {}; const b = fs.readFileSync(path.join(tmp, file)); const z = await W.REFRESH.parseAnalytics({ name: file, arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }, 'equity'); return z.ok ? W.EQUITY_ANALYTICS : {}; };
      const keep = W.EQUITY_ANALYTICS, union = Object.assign({}, await parse('p1.xlsx'), await parse('p2.xlsx'), await parse('p3.xlsx')), comb = await parse(OUT);
      W.EQUITY_ANALYTICS = keep;
      check('combine: the page parser gives the union of the parts', Object.keys(comb).length === 4 && JSON.stringify(comb) === JSON.stringify(union), Object.keys(comb).join());
      r = run(OUT, ['p1.xlsx', 'p2.xlsx', 'p3.xlsx'], true);
      check('combine: an existing output is never overwritten', r.status === 2 && /exists already/.test(r.stderr));
      r = run('Equity Analytics_x.xlsx', ['p1.xlsx', 'dup.xlsx'], true);
      check('combine: refused when a scheme is in two parts', r.status === 1 && /no scheme is in two parts: \*\*\* FAIL/.test(r.stdout) && !fs.existsSync(path.join(tmp, 'Equity Analytics_x.xlsx')));
      r = run('Equity Analytics_y.xlsx', ['p1.xlsx', 'low.xlsx'], true);
      check('combine: refused when a scheme\'s holdings total is outside 30-130%', r.status === 1 && /30-130% for every scheme: \*\*\* FAIL/.test(r.stdout) && !fs.existsSync(path.join(tmp, 'Equity Analytics_y.xlsx')));
      r = run('equity_all.xlsx', ['p1.xlsx', 'p2.xlsx'], false);
      check('combine: refused when the output name is not a stem the tools pick', r.status === 2);
      fs.rmSync(tmp, { recursive: true, force: true });
    })();
  }
}

(async () => {
  try { await upload(); await ownFigures(); await combineTool(); } catch (e) { check('the page runs', false, e.stack); }
  console.log(`  ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})();
