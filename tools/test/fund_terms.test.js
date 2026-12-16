// Regression test for TASK-093: fund terms, the records shown only in the performance tables, and their labels.
// Runs the page's scripts and the five siblings in a vm, with a small stand-in for React so the real Performance Sheet
// component is rendered, and drives the real Excel and deck exports. Rules are tested on synthetic records (added to MASTER
// for the test, then removed); the live data is only checked for things that must hold in every month:
//   - every name in LIQ_OVERRIDE and PMS_EXIT_LOAD_DESK is on the page; the desk exit load wins over the vendor text;
//   - a range mid-point is a dash in the three performance tables, a published figure is not;
//   - a `track` record shows there with its dated label and without "*", and enters no total and no weighted row;
//   - no starred figure differs from its range mid-point; GIFT City records agree in NEW_GIFT and MASTER;
//   - ELSS exit loads; the MF parser reads the exit load under "Remark" and prefers "[Exit Load]" (KNOWN_ISSUES C98);
//   - the index rows under PMS and AIF are the monthly figures, and every index they name exists there.
//   node tools/test/fund_terms.test.js [site folder]
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const XLSX = require('xlsx');
const B = require('../lib/blocklib');

let passed = 0, failed = 0;
const check = (name, ok, detail) => { if (ok) passed++; else { failed++; console.log(`  FAIL ${name}${detail ? ' - ' + detail : ''}`); } };
const DIR = process.argv[2] || path.join(__dirname, '..', '..', 'site');
const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');

// ---- load the page ----
const noop = () => {};
const el = () => new Proxy({ style: {}, classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
  appendChild: noop, setAttribute: noop, addEventListener: noop, getBoundingClientRect: () => ({ top: 0, height: 0 }),
  querySelector: () => null, querySelectorAll: () => [] }, { get: (t, k) => (k in t ? t[k] : noop) });
const React = { createElement: (type, props, ...kids) => ({ type, props: props || {}, kids }), Fragment: 'fragment', memo: f => f,
  useState: v => [typeof v === 'function' ? v() : v, noop], useMemo: f => f(), useCallback: f => f, useEffect: noop, useLayoutEffect: noop,
  useRef: v => ({ current: v }), useContext: () => ({}), createContext: () => ({}), Component: class {} };
const sb = { console: { log: noop, info: noop, warn: noop, error: noop }, setTimeout, clearTimeout, requestAnimationFrame: noop,
  document: { createElement: el, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
    addEventListener: noop, head: el(), body: el(), hidden: false, visibilityState: 'visible' },
  navigator: { userAgent: 'node' }, location: { href: 'http://localhost/' }, fetch: noop, alert: noop, React, XLSX };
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
const KEYS = ['r1m', 'r3m', 'r6m', 'r1y', 'r2y', 'r3y', 'r5y', 'r10y', 'si'], Y = ['r1y', 'r3y', 'r5y'];
const onPage = new Set(M.map(f => f.name));
if (!H || !H.perfValue || !H.exitLoadFor) { console.log('  FAIL this page has no H.perfValue / H.exitLoadFor'); process.exit(1); }

// ---- 1. names kept in code ----
const ov = (html.match(/const LIQ_OVERRIDE = (\{[\s\S]*?\n  \});/) || [])[1];
const liq = ov ? vm.runInNewContext('(' + ov + ')') : {};
check('LIQ_OVERRIDE read', Object.keys(liq).length > 2);
for (const n of Object.keys(liq)) check(`LIQ_OVERRIDE name is on the page: ${n}`, onPage.has(n), 'renamed or removed -> update the entry');
for (const n of Object.keys(liq)) if (onPage.has(n)) check(`LIQ_OVERRIDE is what the page shows: ${n}`, String(H.classifyLiquidity(M.find(f => f.name === n))) === String(liq[n]));
{ // a Select card that names the structure, the tenure or the horizon must not say the opposite of the liquidity word
  const said = c => (c.details || []).map(r => JSON.stringify(r)).filter(r => /structure|horizon|tenure|type/i.test(r)).join(' '), bad = []; let n = 0;
  for (const [name, c] of Object.entries(W.CENTRICITY_SELECT)) { const f = M.find(r => r.name === name), t = said(c), cl = /closed?[ -]ended/i.test(t), op = /open[ -]ended/i.test(t); if (!f || cl === op) continue; n++; if (H.classifyLiquidity(f)[0] !== (cl ? 'Close Ended' : 'Open Ended')) bad.push(name); }
  check('no Select card contradicts the liquidity word', n > 2 && bad.length === 0, n + ' cards; ' + bad.join(' | '));
}
const desk = W.PMS_EXIT_LOAD_DESK || {};
check('desk exit loads present', Object.keys(desk).length > 0);
for (const n of Object.keys(desk)) {
  const f = M.find(r => r.name === n);
  check(`desk exit load name is on the page: ${n}`, !!f, 'renamed or removed -> update the entry');
  check(`desk exit load shows: ${n}`, f && f.exit_load === desk[n]);
}

// ---- 2. synthetic records ----
const R = (name, o) => Object.assign({ name: 'ZZ TEST ' + name, asset_class: 'Equity', product_class: 'AIF', sub_category: 'ZZ SUB', irr_low: 0.16, irr_high: 0.18,
  aum: null, r1m: null, r3m: null, r6m: null, r1y: null, r2y: null, r3y: null, r5y: null, r10y: null, si: null, inception: null, exit_load: 'Nil' }, o);
const pub = R('Published', { r1m: 0.011, r3m: 0.021, r6m: 0.031, r1y: 0.081, r3y: 0.121, r5y: 0.131, si: 0.141 });
const mid = R('Mid-point', { r1y: 0.17, r3y: 0.17, r5y: 0.17 });
const trk = R('Track', { track: { r1m: -0.05, r3m: -0.07, r6m: -0.04, r1y: -0.045, r3y: 0.12, r5y: 0.17, si: 0.22, si_abs: false }, ret_note: 'another strategy\'s record; as on 31-Oct-2026' });
const trkOther = R('Track Other', { asset_class: 'Global Funds', product_class: 'GIFT City', irr_low: 0.1, irr_high: 0.12, track: { r3m: 0.0176, r6m: 0.0385, si: 0.0574, si_abs: true }, ret_note: 'US dollar; as on 31-Oct-2026' });
const other = R('Other', { asset_class: 'Global Funds', product_class: 'GIFT City', irr_low: 0.1, irr_high: 0.12, r3m: 0.02, r6m: 0.03, r1y: 0.09, r3y: 0.1, r5y: 0.11, si: 0.12 });
const SYN = [pub, mid, trk, trkOther, other];
SYN.forEach(r => M.push(r));

check('published figures pass through', KEYS.every(k => H.perfValue(pub, k) === pub[k]));
check('a range mid-point is no figure', Y.every(k => H.perfValue(mid, k) === null));
check('a track record gives its own figures', H.perfValue(trk, 'r1y') === -0.045 && H.perfValue(trk, 'si') === 0.22 && H.perfValue(trk, 'r2y') === null);
check('a track record never gives the record\'s own figure', H.perfValue(Object.assign({}, trk, { r2y: 0.5 }), 'r2y') === null);
check('the label follows the name', H.perfName(trk) === trk.name + ' (' + trk.ret_note + ')' && H.perfName(pub) === pub.name);
check('a track record leaves the expected figure and its star alone', Y.every(k => Math.abs(H.effectiveReturn(trk, k) - 0.17) < 1e-12 && H.isExpectedReturn(trk, k)));
const tot = H.weightedReturns([{ fund: trk, pct: 50 }, { fund: mid, pct: 50 }]);
check('a track record does not enter the totals', Math.abs(tot.r1y - 0.17) < 1e-12 && Math.abs(tot.r3y - 0.17) < 1e-12, JSON.stringify(tot));

// ---- 3. the Performance Sheet (screen) ----
const flat = (n, out) => { if (n == null || n === false || n === true) return out; if (Array.isArray(n)) { n.forEach(x => flat(x, out)); return out; }
  if (typeof n !== 'object') { out.push(String(n)); return out; } if (typeof n.type === 'function') return flat(n.type(Object.assign({}, n.props, { children: n.kids })), out); return flat(n.kids, out); };
const find = (n, type, out) => { if (n == null || typeof n !== 'object') return out; if (Array.isArray(n)) { n.forEach(x => find(x, type, out)); return out; }
  if (typeof n.type === 'function') return find(n.type(Object.assign({}, n.props, { children: n.kids })), type, out); if (n.type === type) out.push(n); find(n.kids, type, out); return out; };
const sel = fs0 => fs0.map(f => ({ fund: f, pct: 100 / fs0.length }));
const screen = fs0 => { const t = W.PerformanceTab({ selected: sel(fs0) }); return { rows: find(t, 'tr', []).map(tr => find(tr, 'td', []).map(td => flat(td.kids, []).join(''))), text: flat(t, []).join(' ') }; };
const rowOf = (rows, n) => rows.find(r => r[0] && String(r[0]).startsWith(n)) || [];
check('the screen component renders', typeof W.PerformanceTab === 'function');
if (typeof W.PerformanceTab === 'function') {
  const s = screen([pub, mid, trk]), p = rowOf(s.rows, pub.name), d = rowOf(s.rows, mid.name), t = rowOf(s.rows, trk.name), w = rowOf(s.rows, 'Portfolio Weighted');
  check('screen: published 1Y', p.includes('8.10%'), p.join(' | '));
  check('screen: the mid-point row has no figure', d.length > 3 && !d.some(x => /%/.test(x)), d.join(' | '));
  check('screen: the track row shows its figures, without a star', t.includes('-4.50%') && t.includes('22.00%') && !t.slice(1).some(x => /\*/.test(x)), t.join(' | '));
  check('screen: the track label', t[0] === H.perfName(trk));
  check('screen: the weighted row is the published fund alone', w.includes('8.10%') && w.includes('14.10%') && !w.includes('17.00%'), w.join(' | '));
  check('screen: the note about left-out records', s.text.includes(H.TRACK_NOTE) && !screen([pub, mid]).text.includes(H.TRACK_NOTE));
  const o = screen([trkOther, other]).rows; check('screen: a dollar record in the "Other" table', rowOf(o, trkOther.name).includes('3.85%') && rowOf(o, 'Portfolio Weighted').includes('3.00%'), rowOf(o, 'Portfolio Weighted').join(' | '));
}

// ---- 4. Excel ----
const xl = fs0 => { let wb = null; const k = XLSX.writeFile; XLSX.writeFile = b => { wb = b; }; try { EX.exportXlsx(sel(fs0), 100, M); } finally { XLSX.writeFile = k; } return wb; };
const grid = (wb, n) => wb && wb.Sheets[n] ? XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: null }) : [];
{
  const g = grid(xl([pub, mid, trk]), 'AIF'), h = g[0] || [], i = h.indexOf('1Y'), x = n => g.find(r => r[0] && String(r[0]).startsWith(n)) || [];
  check('Excel: published 1Y', x(pub.name)[i] === 0.081);
  check('Excel: the mid-point cells are empty', i > 0 && x(mid.name).length > i && (x(mid.name)[i] === '' || x(mid.name)[i] == null) && !x(mid.name).some(v => v === 0.17));
  check('Excel: the track record and its label', x(trk.name)[i] === -0.045 && x(trk.name)[0] === H.perfName(trk));
}

// ---- 5. exit load as shown ----
const E = t => H.exitLoadFor({ name: 'e', sub_category: 'ELSS', exit_load: t });
const LOCK = '3-year lock-in; Nil exit load thereafter';
check('ELSS: Nil, NIL, blank and a dash', ['Nil', 'NIL', '', null, undefined, '-', '\u2014'].every(t => E(t) === LOCK), JSON.stringify([E('Nil'), E(null), E('-')]));
check('ELSS: another load is kept behind the lock-in', E('1% on or before 1Y') === '3-year lock-in; 1% on or before 1Y');
check('ELSS: a text that names a lock-in is kept as it is', E('Lock-in of 3 years') === 'Lock-in of 3 years');
check('other funds: the stored text', H.exitLoadFor({ name: 'x', sub_category: 'Large Cap', exit_load: 'Nil' }) === 'Nil');
check('every ELSS fund shows a lock-in', M.filter(f => f.sub_category === 'ELSS').every(f => /lock-?\s?in/i.test(H.exitLoadFor(f))));
{
  const f = R('ELSS', { product_class: 'Mutual Fund', sub_category: 'ELSS', r1y: 0.1, r3y: 0.1, r5y: 0.12 }); M.push(f); SYN.push(f);
  const g = grid(xl([f]), 'Investment Proposal'); check('Excel: the ELSS lock-in on the proposal sheet', g.some(r => r.includes(LOCK)));
  if (typeof W.ProposalTab === 'function') check('screen: the ELSS lock-in on the proposal tab', flat(W.ProposalTab({ selected: sel([f]), corpus: 100 }), []).includes(LOCK)); else check('the proposal tab renders', false);
}

// ---- 6. the desk exit load against the vendor text ----
{
  const keep = { p: W.PMS_PERFORMANCE, a: W.PMS_PERF_ALIAS, d: W.PMS_EXIT_LOAD_DESK, M: W.MASTER };
  const a = { name: 'ZZ Desk Alpha Fund', product_class: 'PMS', exit_load: 'old' }, b = { name: 'ZZ Vendor Beta Fund', product_class: 'PMS', exit_load: 'old' };
  W.MASTER = [a, b]; W.PMS_PERF_ALIAS = { [a.name]: 'A', [b.name]: 'B' }; W.PMS_EXIT_LOAD_DESK = { [a.name]: 'desk text' };
  W.PMS_PERFORMANCE = { pms: { A: { exit_load: 'vendor A' }, B: { exit_load: 'vendor B' } } };
  W.applyPmsPerformance();
  check('the desk text wins, for the named fund only', a.exit_load === 'desk text' && b.exit_load === 'vendor B', a.exit_load + ' / ' + b.exit_load);
  W.PMS_PERFORMANCE = keep.p; W.PMS_PERF_ALIAS = keep.a; W.PMS_EXIT_LOAD_DESK = keep.d; W.MASTER = keep.M;
}

// ---- 7. live data: what must hold every month ----
const live = M.filter(f => !SYN.includes(f)), tracks = live.filter(f => f.track);
check('there are track records', tracks.length > 0);
for (const f of tracks) {
  check(`track record has no plain return: ${f.name}`, KEYS.every(k => f[k] == null));
  check(`track record has a dated label: ${f.name}`, /as on \d{1,2}-[A-Z][a-z]{2}-20\d\d/i.test(f.ret_note || ''), f.ret_note);
  check(`track record states its since-inception basis: ${f.name}`, f.track.si == null || f.track.si_abs === true || f.track.si_abs === false);
  check(`track figures are decimals: ${f.name}`, KEYS.every(k => f.track[k] == null || (typeof f.track[k] === 'number' && Math.abs(f.track[k]) < 3)));
}
const stale = live.filter(f => f.irr_low != null && f.irr_high != null && !['Bonds', 'Fixed Deposit'].includes(f.product_class) &&
  Y.some(k => f[k] != null && H.isExpectedReturn(f, k) && Math.abs(f[k] - (f.irr_low + f.irr_high) / 2) > 1e-9));
check('no starred figure differs from its range mid-point', stale.length === 0, stale.slice(0, 4).map(f => f.name).join(' | '));
{
  const gift = B.locate(fs.readFileSync(path.join(DIR, 'Centricity_June_Refresh.js'), 'utf8'), 'var NEW_GIFT = ').value, raw = new Map(B.locate(html, 'window.MASTER = ').value.map(r => [r.name, r]));
  const F = ['exit_load', 'tenure', 'track', 'ret_note', 'irr_low', 'irr_high', 'aum', 'inception'], diff = gift.filter(g => raw.has(g.name) && F.some(k => JSON.stringify(g[k]) !== JSON.stringify(raw.get(g.name)[k])));
  check('GIFT City records agree in NEW_GIFT and MASTER', gift.length > 10 && diff.length === 0, diff.slice(0, 3).map(g => g.name).join(' | '));
}

// ---- 8. index rows under PMS and AIF ----
const bm = (W.PMS_PERFORMANCE || {}).benchmarks || {}, P7 = ['r1m', 'r3m', 'r6m', 'r1y', 'r2y', 'r3y', 'r5y'];
for (const sub of Object.keys(W.PMS_BM_FOR_SUB || {})) for (const n of W.PMS_BM_FOR_SUB[sub]) check(`index of "${sub}" is in the monthly figures: ${n}`, !!bm[n], 'a missing index falls back to figures of May 2026');
for (const r of W.pmsBenchmarkPerfFor('Equity PMS')) check(`index row equals the monthly figures: ${r.name}`, !!bm[r.name] && P7.every(k => r[k] === bm[r.name][k]), JSON.stringify(r));

// ---- 9. the MF parser's exit-load column, and the deck ----
class Slide { constructor() { this.items = []; } addText(t, o) { this.items.push({ type: 'text', t, o }); } addTable(r, o) { this.items.push({ type: 'table', r, o }); }
  addShape() {} addImage() {} addChart() {} }
class Pptx { constructor() { this.slides = []; this.ChartType = { bar: 'bar', doughnut: 'doughnut', pie: 'pie', line: 'line' }; Pptx.last = this; }
  defineLayout() {} defineSlideMaster() {} addSlide() { const s = new Slide(); this.slides.push(s); return s; } writeFile() { return Promise.resolve('ok'); } write() { return Promise.resolve(''); } }
(async () => {
  try {
    const parse = async (heads, cells) => {
      const f = R('Parser Fund-Reg(G)', { product_class: 'Mutual Fund', sub_category: 'Arbitrage', exit_load: 'old text' }); const keep = W.MASTER; W.MASTER = [f];
      const dates = Object.assign({}, W.DATA_DATES), bmk = W.MF_BENCHMARK_PERF; W.MF_BENCHMARK_PERF = {};
      const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['x'], ['Scheme Name', 'AUM (Cr.)', '1 Month', ...heads], [f.name, 5, 0.5, ...cells]]), 'Arbitrage Fund');
      const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
      try { await W.REFRESH.parseMfMonitor({ name: 'm.xlsx', arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) }, { asOn: '30th November 2026' }); } finally { W.MASTER = keep; W.DATA_DATES = dates; W.MF_BENCHMARK_PERF = bmk; }
      return f.exit_load;
    };
    check('parser: exit load under "Remark"', await parse(['Remark'], ['0.25% on or before 15D']) === '0.25% on or before 15D');
    check('parser: "[Exit Load]" wins over "Remark"', await parse(['Remark', '[Exit Load]'], ['a note', '1% on or before 1Y']) === '1% on or before 1Y');
    check('parser: "Exit Load" wins over "Remark"', await parse(['Remark', 'Exit Load'], ['a note', '2%']) === '2%');
    check('parser: a blank cell keeps the stored text', await parse(['Remark'], [null]) === 'old text');

    W.PptxGenJS = Pptx; H.buildOverlapPng = () => null;
    const deck = async fs0 => { await EX.exportPpt(sel(fs0), 100, 'Cr'); const sl = Pptx.last.slides, title = s => { const t = s.items.find(i => i.type === 'text' && i.o && i.o.y === 0.15); return t ? String(t.t) : ''; };
      const perf = sl.filter(s => /^Fund Performance/i.test(title(s))), words = s => s.items.filter(i => i.type === 'text').map(i => Array.isArray(i.t) ? i.t.map(x => x.text).join(' ') : String(i.t)).join(' ');
      return { slides: perf.map(s => ({ text: words(s), tables: s.items.filter(i => i.type === 'table').length, names: s.items.filter(i => i.type === 'table').flatMap(i => i.r.map(r => String(r[0].text))) })), rows: perf.flatMap(s => s.items.filter(i => i.type === 'table').flatMap(i => i.r.map(r => r.map(c => String(c.text))))),
        text: perf.flatMap(s => s.items.filter(i => i.type === 'text').map(i => Array.isArray(i.t) ? i.t.map(x => x.text).join(' ') : String(i.t))).join(' '), all: JSON.stringify(sl.map(s => s.items.map(i => i.r || i.t))) }; };
    const e = SYN.find(f => f.sub_category === 'ELSS'), d = await deck([pub, mid, trk, e]), r = n => d.rows.find(x => x[0].startsWith(n)) || [];
    check('deck: performance slides found', d.rows.length > 3);
    check('deck: published 1Y', r(pub.name).includes('8.10%'), r(pub.name).join(' | '));
    check('deck: the mid-point row has no figure', r(mid.name).length > 3 && !r(mid.name).some(x => /%/.test(x)), r(mid.name).join(' | '));
    check('deck: the track row shows its figures, label and no star', r(trk.name).includes('-4.50%') && r(trk.name)[0] === H.perfName(trk) && !r(trk.name).slice(1).some(x => /\*/.test(x)), r(trk.name).join(' | '));
    check('deck: the weighted row is the published fund alone', d.rows.some(x => /^Portfolio Weighted/.test(x[0]) && x.includes('8.10%') && x.includes('14.10%')) && !d.rows.some(x => /^Portfolio Weighted/.test(x[0]) && x.includes('17.00%')), d.rows.filter(x => /^Portfolio/.test(x[0])).map(x => x.join(' ')).join(' || '));
    check('deck: the note about left-out records', d.text.includes(H.TRACK_NOTE) && !(await deck([pub, mid])).text.includes(H.TRACK_NOTE));
    { // the note stands only on the slides that hold such a record: one long table before it, then two short tables sharing a slide
      const mf = (ac, n) => M.filter(f => f.product_class === 'Mutual Fund' && f.asset_class === ac && f.r3y != null).slice(0, n), has = s => s.text.includes(H.TRACK_NOTE), own = s => s.names.some(n => n === H.perfName(trk));
      for (const [label, list, shape] of [['one long table', mf('Equity', 45), s => s.tables === 1], ['two tables on a slide', mf('Equity', 3).concat(mf('Debt', 3)), s => s.tables > 1]]) {
        const q = await deck(list.concat(trk));
        check(`deck, ${label}: the note only on a slide with such a record`, q.slides.some(s => !own(s) && shape(s)) && q.slides.filter(own).length === 1 && q.slides.every(s => has(s) === own(s)), q.slides.map(s => s.tables + (own(s) ? ' record' : ' -') + (has(s) ? '+note' : '')).join(', '));
        check(`deck, ${label}: no layout warning`, W.__PPTX_LAYOUT && W.__PPTX_LAYOUT.warnings.length === 0);
      }
    }
    { const bond = R('Bond', { asset_class: 'Debt', product_class: 'Bonds', sub_category: 'ZZ BOND', irr_low: 0.07, irr_high: 0.08, r1y: 0.08, r3y: 0.08, r5y: 0.08 }); M.push(bond); SYN.push(bond); const q = await deck([pub, bond]), all = q.all + q.text;
      check('deck: the star note does not say that no return is published', all.includes('* Not past performance: the expected return (mid-point of the indicative return range') && all.includes('Weighted rows include these figures.') && !/no return is published/i.test(all)); }
    check('page: no text says that no return is published', !/no return is published/i.test(html));
    { const { DS, TXT } = EX._ds, note = (html.match(/const STAR_NOTE = "([^"]+)"/) || [])[1] || '';   // a second line would push rows off a full Investment Option slide
      check('deck: the star note fits on one line', note.length > 100 && TXT.lines(note, DS.R - DS.PNUM_W - 0.15 - DS.X, DS.pt.note, false) === 1); }
    check('deck: the ELSS lock-in on the Investment Option slide', d.all.includes(LOCK));
    check('deck: no layout warning', W.__PPTX_LAYOUT && W.__PPTX_LAYOUT.warnings.length === 0, W.__PPTX_LAYOUT && W.__PPTX_LAYOUT.warnings.slice(0, 2).join(' | '));
  } catch (e) { check('parser and deck ran', false, e.message); }
  SYN.forEach(r => { const i = M.indexOf(r); if (i >= 0) M.splice(i, 1); });
  check('synthetic records removed from MASTER again', !M.some(r => String(r.name).startsWith('ZZ ')));
  console.log(`  ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})();
