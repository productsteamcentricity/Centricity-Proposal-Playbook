// Regression test for TASK-095, the small fixes of December 2026: the minimums in the category texts (C117), the label column of the
// Master Data download (C118), a fund at exactly its minimum (C116), the SIF upload (C127, C128) and APMI as the source (C120, D122).
// Runs the page and its siblings in a vm with a small stand-in for React that keeps state, so the real "+ Add" and the real % field are
// driven. Synthetic workbooks only; no figure of a month is pinned.
//   node tools/test/small_fixes.test.js [site folder]
const fs = require('fs'), path = require('path'), vm = require('vm');
const XLSX = require('xlsx');

let passed = 0, failed = 0;
const check = (name, ok, detail) => { if (ok) passed++; else { failed++; console.log(`  FAIL ${name}${detail ? ' - ' + detail : ''}`); } };
const DIR = process.argv[2] || path.join(__dirname, '..', '..', 'site');
const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');

// ---- load the page ----
const noop = () => {};
const ctx2d = () => new Proxy({ measureText: () => ({ width: 10 }) }, { get: (t, k) => (k in t ? t[k] : noop) });   // the overlap picture of the deck
const el = () => new Proxy({ style: {}, getContext: ctx2d, toDataURL: () => 'data:image/png;base64,AA==', classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
  appendChild: noop, setAttribute: noop, addEventListener: noop, getBoundingClientRect: () => ({ top: 0, height: 0 }),
  querySelector: () => null, querySelectorAll: () => [] }, { get: (t, k) => (k in t ? t[k] : noop) });
let store = null, at = 0;   // store: the state of the one component that is being driven, by the order of its useState calls
const useState = v => {
  const first = () => typeof v === 'function' ? v() : v;
  if (!store) return [first(), noop];
  const s = store, i = at++;
  if (!(i in s)) s[i] = first();
  return [s[i], n => { s[i] = typeof n === 'function' ? n(s[i]) : n; }];
};
const React = { createElement: (type, props, ...kids) => ({ type, props: props || {}, kids }), Fragment: 'fragment', memo: f => f, useState,
  useMemo: f => f(), useCallback: f => f, useEffect: noop, useLayoutEffect: noop, useRef: v => ({ current: v }), useContext: () => ({}), createContext: () => ({}), Component: class {} };
const alerts = [];
const sb = { console: { log: noop, info: noop, warn: noop, error: noop }, setTimeout, clearTimeout, requestAnimationFrame: noop,
  document: { createElement: el, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
    addEventListener: noop, head: el(), body: el(), hidden: false, visibilityState: 'visible' },
  navigator: { userAgent: 'node' }, location: { href: 'http://localhost/', hash: '', search: '' }, fetch: noop, alert: t => alerts.push(t), React, XLSX };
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
const get = n => M.find(f => f.name === n), sel = list => list.map(f => ({ fund: f, pct: 100 / list.length, strategy: 'x' }));
const flat = (n, out) => { if (n == null || n === false || n === true) return out; if (Array.isArray(n)) { n.forEach(x => flat(x, out)); return out; }
  if (typeof n !== 'object') { out.push(String(n)); return out; } if (typeof n.type === 'function') return flat(n.type(Object.assign({}, n.props, { children: n.kids })), out); return flat(n.kids, out); };
const find = (n, ok) => { if (n == null || typeof n !== 'object') return null; if (Array.isArray(n)) { for (const x of n) { const r = find(x, ok); if (r) return r; } return null; }
  return n.props && ok(n) ? n : find(n.kids, ok) || (n.props && find(n.props.children, ok)); };

// ---- 1. the minimums in the category texts (C117) ----
{
  const T = { 'Equity PMS': ['from Rs 50 lakh; some strategies need more.', 0.5], 'Debt PMS': ['from Rs 50 lakh; some strategies need more.', 0.5],
    'AIF CAT III - Listed Equity': ['minimum from Rs 1 crore (some funds need more), taxed', 1], 'AIF CAT II - Unlisted Equity': ['(from Rs 1 crore; some funds need more)', 1] };
  const least = sc => M.filter(f => f.sub_category === sc && /^(PMS|AIF)$/.test(f.product_class)).map(f => H.minInvestment(f));
  for (const [sc, [words, base]] of Object.entries(T)) {
    const t = W.RATIONALE[sc] || '', mins = least(sc);
    check(`${sc}: the text says "from", and that some need more`, t.includes(words) && !/Rs 1 crore minimum|investment of Rs 50 lakh|ticket Rs 50 lakh/.test(t), t.slice(-160));
    check(`${sc}: on the page the least is ${base} Cr and at least one needs more`, mins.length > 0 && Math.min(...mins) === base && mins.some(x => x > base), mins.join());
  }
  // a text that names one fixed minimum stays true only while no fund of its category needs more
  const debt = least('Debt AIF');
  check('Debt AIF: "the Rs 1 crore minimum investment" fits every debt AIF', /the Rs 1 crore minimum investment/.test(W.RATIONALE['Debt AIF']) && debt.length > 0 && debt.every(x => x === 1), debt.join());
}

// ---- 2. Master Data download (C118) ----
{
  let wb = null; const k = XLSX.writeFile; XLSX.writeFile = b => { wb = b; }; try { EX.exportMaster(M); } finally { XLSX.writeFile = k; }
  const g = XLSX.utils.sheet_to_json(wb.Sheets['Master Data'], { header: 1, defval: '' }), c = g[0].indexOf('ret_note'), r1y = g[0].indexOf('r1y');
  const want = M.filter(f => H.feeLabel(f)), got = g.slice(1).filter(r => c >= 0 && r[c] !== '');
  check('ret_note is the last column', c === g[0].length - 1 && g[0].filter(x => x === 'ret_note').length === 1, g[0].slice(-3).join());
  check('... filled for the funds with a fee label, with their own label, and for nobody else', want.length > 0 && got.length === want.length &&
    want.every(f => got.some(r => r[0] === f.name && r[c] === f.ret_note && r[r1y] === f.r1y)), got.map(r => r[0]).join(' | '));
  check('... "before fees" and "not confirmed as after fees" are both there', got.some(r => /before fees/i.test(r[c])) && got.some(r => /not confirmed as after fees/i.test(r[c])));
  check('... one row for every fund, in the order of the page', g.length === M.length + 1 && g.slice(1).every((r, i) => r[0] === M[i].name));
}

// ---- 3. a fund at exactly its minimum (C116) ----
{
  const num = v => Math.abs(v) < 1e-9;
  // the % field: typed text, then the two buttons
  const field = (value, min, text) => { let out = null; store = []; at = 0; let n = W.StepperInput({ value, min, onChange: v => { out = v; } });
    if (text != null) { find(n, x => x.type === 'input').props.onChange({ target: { value: text } }); at = 0; n = W.StepperInput({ value, min, onChange: v => { out = v; } }); find(n, x => x.type === 'input').props.onBlur(); }
    else n.kids[0].props.onClick();   // the minus button
    store = null; return out; };
  let blocked = [], n = 0;
  for (let corpus = 0.5; corpus <= 100; corpus += 0.5) for (const minCr of [0.1, 0.5, 1, 2, 5]) {
    if (minCr > corpus) continue;
    const min = minCr / corpus * 100;
    for (const p of [field(min, min, min.toFixed(2)), field(min, min), field(min + 0.2, min)]) { n++; if (corpus * p / 100 + 0.0001 < minCr) blocked.push(corpus + '/' + minCr); }
  }
  check('% field: leaving it, or stepping down, at the minimum never goes below the minimum', n > 2000 && blocked.length === 0, blocked.length + ' of ' + n + ', e.g. ' + blocked.slice(0, 3).join(' '));
  check('% field: above the minimum it rounds to 2 decimals as before', field(20, 10, '12.346') === 12.35 && field(20, 0, '7.004') === 7 && field(20, 0) === 19.5 && field(20, 0, '250') === 100 && field(20, 0, 'x') === 0);
  check('% field: a typed figure below the minimum becomes the minimum', num(field(50, 100 / 3, '20') - 100 / 3));

  // "+ Add" on the real page component
  const S = []; const render = () => { store = S; at = 0; const t = W.App({}); store = null; return t; };
  const table = t => find(t, x => x.props.setSelected && x.props.onExportMaster), picker = t => find(t, x => x.props.onAdd && x.props.selectedNames), corpusBox = t => find(t, x => x.props.setCorpus);
  const five = M.filter(f => H.minInvestment(f) === 5), sif = M.find(f => H.isSIF(f));
  const add = (corpus, list) => {
    S.length = 0; corpusBox(render()).props.setCorpus(corpus);
    for (const f of list) picker(render()).props.onAdd(f);
    return table(render()).props;
  };
  let p = add(15, five.slice(0, 1));
  check('"+ Add": 5 Cr of 15 Cr is 5 Cr', p.corpus === 15 && p.selected.length === 1 && num(p.corpus * p.selected[0].pct / 100 - 5) && H.minInvBreaches(p.selected, p.corpus).length === 0, JSON.stringify([p.corpus, p.selected.map(s => s.pct)]));
  p = add(15, five.slice(0, 3));
  const total = p.selected.reduce((a, s) => a + s.pct, 0);
  check('... three such funds fill the corpus, and the downloads open', five.length >= 3 && p.selected.length === 3 && Math.abs(total - 100) < 0.005 && H.minInvBreaches(p.selected, p.corpus).length === 0, total);
  p = add(0.3, [sif]);
  check('... a SIF at its minimum', p.selected.length === 1 && num(0.3 * p.selected[0].pct / 100 - 0.1) && H.minInvBreaches(p.selected, 0.3).length === 0, JSON.stringify(p.selected.map(s => s.pct)));
  p = add(100, [M.find(f => f.product_class === 'Mutual Fund'), five[0]]);
  check('... above the minimum nothing changed: 5% each', p.selected.map(s => s.pct).join() === '5,5', p.selected.map(s => s.pct).join());
  const before = alerts.length; p = add(4, five.slice(0, 1));
  check('... a corpus below the minimum is still refused', p.selected.length === 0 && alerts.length === before + 1);
}

// ---- 4. APMI as the source (C120, D122) ----
class Slide { constructor() { this.items = []; } addText(t, o) { this.items.push({ t, o }); } addTable(r, o) { this.items.push({ r, o }); } addShape() {} addImage() {} addChart() {} }
class Pptx { constructor() { this.slides = []; this.ChartType = { bar: 'bar', doughnut: 'doughnut', pie: 'pie', line: 'line' }; Pptx.last = this; }
  defineLayout() {} defineSlideMaster() {} addSlide() { const s = new Slide(); this.slides.push(s); return s; } writeFile() { return Promise.resolve('ok'); } write() { return Promise.resolve(''); } }
W.PptxGenJS = Pptx;
const words = s => s.items.filter(i => i.t).map(i => Array.isArray(i.t) ? i.t.map(x => x.text).join('') : String(i.t)).join('\n');
const A = [...(H.APMI_SOURCED || [])], AP = 'APMI';
async function apmi() {
  check('APMI: every name of the list is a PMS of the page with published returns', A.length > 0 && A.every(n => { const f = get(n); return f && f.product_class === 'PMS' && H.perfValue(f, 'r1m') != null; }),
    'renamed or removed -> read the source, then update H.APMI_SOURCED: ' + A.filter(n => !get(n)).join(' | '));
  const funds = A.map(get), other = M.find(f => f.product_class === 'PMS' && f.sub_category === 'Equity PMS' && !A.includes(f.name) && H.perfValue(f, 'r1m') != null), mf = M.find(f => f.product_class === 'Mutual Fund' && f.sub_category === 'Large Cap');
  const note = l => 'Source: APMI (www.apmiindia.org) for the returns of ' + (l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' : '') + l[l.length - 1] + '.';
  const screen = list => flat(W.PerformanceTab({ selected: sel(list) }), []);
  const excel = list => { let wb = null; const k = XLSX.writeFile; XLSX.writeFile = b => { wb = b; }; try { EX.exportXlsx(sel(list), 100, M); } finally { XLSX.writeFile = k; }
    const o = {}; wb.SheetNames.forEach(n => { o[n] = XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, defval: '' }).map(r => r[0]).filter(x => String(x).includes(AP)); }); return o; };
  const deck = async list => { await EX.exportPpt(sel(list), 100, 'Cr'); return Pptx.last.slides; };
  for (const list of [[0], [0, 2], [0, 1, 2, 3]].map(ix => ix.map(i => funds[i]).filter(Boolean))) {
    const all = list.concat([other, mf]), want = note(H.sortSelected(sel(all)).map(s => s.fund).filter(f => list.includes(f)).map(f => f.name)), x = excel(all), d = await deck(all);
    check(`APMI: ${list.length} held, screen: the note once, with the names held`, screen(H.sortSelected(sel(all)).map(s => s.fund)).filter(t => t.includes(AP)).join('|') === want, screen(all).filter(t => t.includes(AP)).join('|'));
    check(`APMI: ${list.length} held, Excel: on the sheet "PMS" and on no other`, Object.keys(x).every(n => x[n].join('|') === (n === 'PMS' ? want : '')), JSON.stringify(x.PMS));
    const holds = s => /^Fund Performance/mi.test(words(s)) && s.items.some(i => i.r && i.r.some(r => r[0] && list.some(f => String(r[0].text).startsWith(f.name))));
    check(`APMI: ${list.length} held, deck: on the performance slide with these funds, and only there`, d.some(holds) && d.every(s => words(s).includes(want) === holds(s) && (holds(s) || !words(s).includes(AP))), d.map((s, i) => words(s).includes(AP) ? i + 1 : '').join(' '));
    check(`APMI: ${list.length} held, deck: no layout warning`, W.__PPTX_LAYOUT && W.__PPTX_LAYOUT.warnings.length === 0, W.__PPTX_LAYOUT && W.__PPTX_LAYOUT.warnings[0]);
  }
  const none = [other, mf], x = excel(none), d = await deck(none);
  check('APMI: not named when none of these funds is held', !screen(none).some(t => t.includes(AP)) && Object.values(x).every(l => !l.length) && !d.some(s => words(s).includes(AP)));
}

// ---- 5. the SIF upload (C127, C128) ----
async function upload() {
  const D = s => new Date(s + 'T00:00:00'), HEAD = ['Scheme Name', 'AUM (Cr.)', 'Inception Date', '1 Month', '3 Months', '6 Months', 'SINCE INCEPTION', 'Asset Type'];
  const sheet = (rows, group) => [['SIF Monitor'], ['As on 31-Dec-2031'], [null, null, null, group || 'Absolute'], HEAD, ['Category :  Scheme'], ...rows];
  const fileOf = (name, ...sheets) => { const wb = XLSX.utils.book_new(); sheets.forEach((a, i) => XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(a), 'S' + (i + 1)));
    const b = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }); return { name, arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }; };
  const own = M.filter(f => H.isSIF(f) && f.sif_raw).slice(0, 2), line = (n, aum) => [n, aum, D('2031-06-02'), 1.25, 2.5, 3.75, 4.5, 'Hybrid'];
  const regular = aum => own.map(f => line(f.sif_raw, aum)), snap = () => JSON.stringify([W.MASTER.length, W.MASTER.filter(f => H.isSIF(f)), W.DATA_DATES]), NAME = 'SIF Monitor_31st December 2031.xlsx', ON = d => 'SIF Monitor_' + d + 'th December 2031.xlsx';
  const refused = async (name, file, why) => { const was = snap(), r = await W.REFRESH.parseSif(file, {}); check('SIF upload refused, nothing changed: ' + name, !r.ok && why.test(r.error) && snap() === was, (r.error || r.message) + (snap() === was ? '' : ' [the page changed]')); };
  const DIRECT = /^This file holds Direct plans \(".+"\)\. Choose Direct above the upload box and drop it again; nothing was changed\. The Regular SIF figures stay as on .+\.$/;
  await refused('Direct plans, written "(G)-Direct Plan"', fileOf(ON(11), sheet(own.map(f => line(f.sif_raw.replace(/-Reg\(G\)$/, '(G)-Direct Plan'), 1001)))), DIRECT);
  await refused('Direct plans, written "-Dir(G)"', fileOf(ON(12), sheet(own.map(f => line(f.sif_raw.replace(/-Reg\(G\)$/, '-Dir(G)'), 1002)))), DIRECT);
  await refused('one Direct plan on the second sheet', fileOf(ON(13), sheet(regular(1003)), sheet([line('ZZ New Long-Short Fund(G)-Direct Plan', 1003)])), DIRECT);
  await refused('the heading "CAGR" on the second sheet', fileOf(ON(14), sheet(regular(1004)), sheet([line('ZZ Other New Long-Short Fund-Reg(G)', 1004)], 'CAGR')), /yearly rate .*nothing was changed\.$/);
  await refused('no scheme of the page in the file', fileOf(ON(15), sheet([['ZZ Unknown Fund-Reg(G)', null, null, 1, 2, 3, 4, '']])), /^No SIF schemes matched/);
  const r = await W.REFRESH.parseSif(fileOf(NAME, sheet([regular(4321)[0]]), sheet([regular(4321)[1], line('ZZ Third New Long-Short Fund-Reg(G)', 4321)])), {});
  check('SIF upload: a Regular file with two sheets is taken whole', r.ok && /^SIF Monitor loaded . 3 scheme\(s\)/.test(r.message) && /\+1 new/.test(r.message) && own.every(f => f.aum === 4321 && f.r1m === 0.0125) && W.DATA_DATES.sif === '31st December 2031', r.error || r.message);
}

(async () => {
  try { await apmi(); await upload(); } catch (e) { check('exports and uploads run', false, e.stack); }
  console.log(`  ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})();
