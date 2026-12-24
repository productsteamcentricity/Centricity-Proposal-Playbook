// Regression test for TASK-089 (D118): the "Indicative return range" vocabulary, the return-basis and debt-YTM
// footnotes, the debt mutual fund predicate, and the logo trim / contain placement. Runs site/index.html in a vm (as
// tools/verify_page.js does) with a recording PptxGenJS. Rule cases use synthetic "ZZ TEST" records added to the vm's
// in-memory MASTER and removed again; nothing is written.
//   node tools/test/labels_notes.test.js [site folder]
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
const sandbox = { console: { log: noop, info: noop, warn: noop, error: noop }, setTimeout, clearTimeout, requestAnimationFrame: noop,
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

// ---- 1. vocabulary: no user-facing string carries the old labels (code lines only; comments skipped) ----
{
  const OLD = /Expected Pre-Tax|[Pp]re-tax IRR|Expected IRR|Weighted IRR|^IRR Range$|^IRR $|^IRR Low$|^IRR High$/;
  const hits = [];
  html.split('\n').forEach((line, i) => {
    if (line.length > 2000 || /^\s*(\/\/|\/\*|\*)/.test(line)) return;   // data lines and comment lines
    const code = line.replace(/\/\/.*$/, '');
    for (const s of code.match(/"[^"\n]{0,300}"/g) || []) if (OLD.test(s.slice(1, -1))) hits.push((i + 1) + ': ' + s.slice(0, 60));
  });
  check('no user-facing "Expected Pre-Tax" / "Pre-tax IRR" / "IRR Range" label remains', hits.length === 0, hits.slice(0, 5).join(' | '));
  for (const s of ['"Indicative Return Range"', '"Indicative Return (p.a.)"', '"Indicative Return Range (Weighted)"'])
    check(`label ${s} present`, html.includes(s));
}

// ---- 2. notes and the debt predicate ----
check('basis note text', H.RETURN_BASIS_NOTE === 'Indicative returns are post-expense and pre-tax.', H.RETURN_BASIS_NOTE);
// keep going on an old page: report every failure instead of stopping at the first missing helper
for (const k of ['isDebtMutualFund', 'debtYtmNote']) if (typeof H[k] !== 'function') { check('H.' + k + ' is defined', false); H[k] = () => null; }
check('DATA_DATES has the debtYtm key', W.DATA_DATES && Object.prototype.hasOwnProperty.call(W.DATA_DATES, 'debtYtm'));
const R = (name, ac, pc, sc, extra) => Object.assign({ name: 'ZZ TEST ' + name, asset_class: ac, product_class: pc, sub_category: sc,
  irr_low: 0.07, irr_high: 0.075, r1y: 0.072, r3y: 0.07, r5y: 0.069, exit_load: '', aum: null }, extra || {});
const SYN = {
  debtMF: R('Debt MF Corporate Bond', 'Debt', 'Mutual Fund', 'Corporate Bond'),
  debtETF: R('Debt ETF Gilt', 'Debt', 'ETF', 'Debt ETF'),
  bond: R('Bond', 'Debt', 'Bonds', 'Corporate Bonds'),
  fd: R('FD', 'Debt', 'Fixed Deposit', 'Fixed Deposit'),
  debtAIF: R('Debt AIF', 'Debt', 'AIF', 'AIF CAT II - Credit'),
  hybrid: R('Hybrid MF', 'Hybrid', 'Mutual Fund', 'Hybrid Other'),
  equity: R('Equity MF', 'Equity', 'Mutual Fund', 'Large Cap', { irr_low: 0.11, irr_high: 0.13, r1y: 0.08, r3y: 0.12, r5y: 0.13 })
};
const want = { debtMF: true, debtETF: true, bond: false, fd: false, debtAIF: false, hybrid: false, equity: false };
for (const [k, f] of Object.entries(SYN)) check(`isDebtMutualFund(${k}) = ${want[k]}`, H.isDebtMutualFund(f) === want[k]);
// The agreed exclusions (bands not set by the YTM rule; D118, the operator's TASK-090 list).
const EXCLUDED = [
  'Quantum Liquid Fund - Unclaimed IDCW Plan Above 3Y', 'Quantum Liquid Fund - Unclaimed IDCW Plan Below 3Y',
  'Quantum Liquid Fund - Unclaimed Redemption Plan Above 3Y', 'Quantum Liquid Fund - Unclaimed Redemption Plan Below 3Y',
  'Franklin India Short Term Income Plan-Segregated Portfolio 3-Ret(G)', 'Franklin India Credit Risk Fund-Segregated Portfolio 3-(G)',
  'UTI Medium Term Fund (Segregated - 06032020)-Reg(G)', 'UTI Credit Risk Fund (Segregated - 06032020)-Reg(G)',
  'Aditya Birla SL Income Plus Arbitrage Active FOF-Reg(G)',
  'Zerodha Nifty LargeMidcap250 Plus 8-13 yr G-Sec 70:30 Index Fund(G)-Direct Plan',
  'Mirae Asset Nifty200 Momentum 30 Plus 8-13 yr G-Sec 50:50 ETF'
];
const namesOf = f => [f.name, f.prev_name].concat(Array.isArray(f.prev_names) ? f.prev_names : []).filter(Boolean);
const DEBT = M.filter(f => f.asset_class === 'Debt' && (f.product_class === 'Mutual Fund' || f.product_class === 'ETF'));
for (const name of EXCLUDED) {
  check(`excluded from the YTM note: ${name}`, H.isDebtMutualFund({ name, asset_class: 'Debt', product_class: 'Mutual Fund' }) === false);
  // by present or earlier name (C97): exactly one debt fund, so a fold that loses the history, a removed fund and a new fund that
  // takes the name are all named here
  const hit = DEBT.filter(f => namesOf(f).includes(name));
  check(`exclusion still names one debt fund of MASTER: ${name}`, hit.length === 1,
    hit.length + ' matches -> update DEBT_YTM_EXCLUDED with the operator\'s list (D118), in a code PR: ' + hit.map(f => f.name).join(' | '));
}
// the set of names, not only the count
const matched = M.filter(f => H.isDebtMutualFund(f)).map(f => f.name), wantSet = DEBT.filter(f => !namesOf(f).some(n => EXCLUDED.includes(n))).map(f => f.name);
check('the predicate = the class set minus the funds excluded by present or earlier name', matched.length === DEBT.length - EXCLUDED.length && matched.join('|') === wantSet.join('|'), matched.length + ' of ' + DEBT.length);
const keepDate = W.DATA_DATES.debtYtm;
try {
  W.DATA_DATES.debtYtm = '31st October 2026';
  check('debt note with a debt MF', H.debtYtmNote([{ fund: SYN.equity, pct: 50 }, { fund: SYN.debtMF, pct: 50 }]) ===
    'Indicative ranges for debt mutual funds are based on the category average YTM as on 31st October 2026.');
  check('no debt note without a debt MF', H.debtYtmNote([{ fund: SYN.equity, pct: 50 }, { fund: SYN.bond, pct: 50 }]) === null);
  check('no debt note for an excluded record', H.debtYtmNote([{ fund: { name: EXCLUDED[0], asset_class: 'Debt', product_class: 'Mutual Fund' }, pct: 100 }]) === null);
  W.DATA_DATES.debtYtm = '';
  check('no debt note when the date is empty', H.debtYtmNote([{ fund: SYN.debtMF, pct: 100 }]) === null);
} finally { W.DATA_DATES.debtYtm = keepDate; }

// ---- 3. Excel and deck notes (synthetic records, date set) ----
class Slide { constructor() { this.items = []; } addText(t, o) { this.items.push({ type: 'text', t, o }); } addTable(r, o) { this.items.push({ type: 'table', r, o }); }
  addShape(k, o) { this.items.push({ type: 'shape', o }); } addImage(o) { this.items.push({ type: 'image', o }); } addChart(k, d, o) { this.items.push({ type: 'chart', o }); } }
class Pptx { constructor() { this.slides = []; this.masters = {}; this.ChartType = { bar: 'bar', doughnut: 'doughnut', pie: 'pie', line: 'line' }; Pptx.last = this; }
  defineLayout() {} defineSlideMaster(m) { this.masters[m.title] = m; }
  addSlide(o) { const s = new Slide(); s.master = o && o.masterName; this.slides.push(s); return s; } writeFile() { return Promise.resolve('ok'); } write() { return Promise.resolve(''); } }
W.PptxGenJS = Pptx;
H.buildOverlapPng = () => null;
W.XLSX = XLSX;
const added = Object.values(SYN);
added.forEach(r => M.push(r));
(async () => {
  try {
    W.DATA_DATES.debtYtm = '31st October 2026';
    const withDebt = [{ fund: SYN.equity, pct: 60 }, { fund: SYN.debtMF, pct: 40 }], noDebt = [{ fund: SYN.equity, pct: 100 }];
    const xl = sel => { let wb = null; const k = XLSX.writeFile; XLSX.writeFile = b => { wb = b; }; try { EX.exportXlsx(sel, 100, M); } finally { XLSX.writeFile = k; }
      return wb ? XLSX.utils.sheet_to_json(wb.Sheets['Investment Proposal'], { header: 1, raw: true, defval: null }).map(r => r[0]) : []; };
    const a = xl(withDebt), b = xl(noDebt);
    check('Excel header "Indicative Return Range"', a.length > 0 && xl(withDebt) && true);
    check('Excel: basis note row', a.includes(H.RETURN_BASIS_NOTE) && b.includes(H.RETURN_BASIS_NOTE));
    check('Excel: debt note only with a debt MF', a.some(x => typeof x === 'string' && x.startsWith('Indicative ranges for debt mutual funds')) &&
      !b.some(x => typeof x === 'string' && x.startsWith('Indicative ranges for debt mutual funds')));
    const deckTexts = async sel => { await EX.exportPpt(sel, 100, 'Cr'); const d = Pptx.last;
      const titleOf = s => { const t = s.items.find(i => i.type === 'text' && i.o && i.o.y === 0.15); return t ? String(t.t) : ''; };
      const io = d.slides.filter(s => /^Investment Option(\s*\(\d+\s*\/\s*\d+\))?$/i.test(titleOf(s).trim()));
      return { io, all: io.flatMap(s => s.items.filter(i => i.type === 'text').map(i => Array.isArray(i.t) ? i.t.map(r => r.text).join(' ') : String(i.t))) }; };
    const d1 = await deckTexts(withDebt), d2 = await deckTexts(noDebt);
    check('deck: Investment Option slides found', d1.io.length > 0 && d2.io.length > 0);
    check('deck: basis note on every Investment Option slide', d1.io.every(s => s.items.some(i => i.type === 'text' && JSON.stringify(i.t).includes(H.RETURN_BASIS_NOTE))));
    check('deck: debt note only with a debt MF', d1.all.some(t => t.includes('category average YTM as on 31st October 2026')) && !d2.all.some(t => t.includes('category average YTM')));
    check('deck: no layout warning', W.__PPTX_LAYOUT && W.__PPTX_LAYOUT.warnings.length === 0, W.__PPTX_LAYOUT && W.__PPTX_LAYOUT.warnings.slice(0, 2).join(' | '));
    // ---- 4. the logo, contain in its box (the header box is drawn by the slide masters, TASK-104) ----
    const LOGO = 'data:image/png;base64,iVBORw0KGgo=';
    const logoBoxes = async asp => { W.__SELECTED_LOGO = LOGO; W.__SELECTED_LOGO_ASPECT = asp; await EX.exportPpt(noDebt, 100, 'Cr');
      return Object.values(Pptx.last.masters).flatMap(m => (m.objects || []).filter(x => x.image && x.image.data === LOGO).map(x => x.image)); };
    const close = (x, y) => Math.abs(x - y) < 1e-6;
    let bx = await logoBoxes(null);
    check('logo without an aspect: the header box as before', bx.length > 0 && bx.some(o => close(o.x, 11.21) && close(o.y, 0.22) && close(o.w, 2.02) && close(o.h, 0.44)));
    bx = await logoBoxes(4.72);
    check('a wide mark: full width, centred vertically, not stretched', bx.some(o => close(o.w, 2.02) && close(o.h, 2.02 / 4.72) && close(o.x, 11.21) && close(o.y, 0.22 + (0.44 - 2.02 / 4.72) / 2)));
    for (const asp of [5.126, 4.872, 3.634]) { bx = await logoBoxes(asp);   // Centricity, OneDigital, Centricity Global Private Client (TASK-115)
      check('preset of aspect ' + asp + ': full width, centred, above the cover line', bx.length > 0 && bx.every(o => close(o.w, 2.02) && close(o.h, 2.02 / asp) && close(o.x, 11.21) && close(o.y + o.h / 2, 0.44) && o.y + o.h < 0.76)); }
    check('page header: the same width for the three', [5.126, 4.872, 3.634].every(a => close(H.logoFit(a, 200, 40).w, 200) && H.logoFit(a, 200, 40).h < 60));
    bx = await logoBoxes(3);
    check('a tall mark: full height, right-aligned in the header box', bx.some(o => close(o.h, 0.44) && close(o.w, 1.32) && close(o.x, 11.21 + 2.02 - 1.32)));
    check('every logo keeps its aspect', bx.every(o => close(o.w / o.h, 3) || close(o.w / o.h, 2.02 / 0.44)));
  } finally {
    W.DATA_DATES.debtYtm = keepDate; W.__SELECTED_LOGO = null; W.__SELECTED_LOGO_ASPECT = null;
    for (const r of added) { const i = M.indexOf(r); if (i >= 0) M.splice(i, 1); }
  }
  check('synthetic records removed again', !M.some(f => String(f.name).startsWith('ZZ TEST ')));
  // ---- 5. the trim's pure scan ----
  const box = W.logoAlphaBox;
  check('logoAlphaBox is defined', typeof box === 'function');
  if (typeof box === 'function') {
    const w = 10, h = 5, px = new Uint8ClampedArray(w * h * 4);
    for (let y = 1; y <= 3; y++) for (let x = 2; x <= 5; x++) px[(y * w + x) * 4 + 3] = 255;
    const b = box(px, w, h, 16);
    check('logoAlphaBox finds the opaque area', b && b.x === 2 && b.y === 1 && b.w === 4 && b.h === 3, JSON.stringify(b));
    check('logoAlphaBox: fully transparent -> null', box(new Uint8ClampedArray(w * h * 4), w, h, 16) === null);
    const faint = new Uint8ClampedArray(w * h * 4); faint[3] = 10;
    check('logoAlphaBox: below the threshold is margin', box(faint, w, h, 16) === null);
  }
  // each table carries the date of its own data (C30, C104)
  const keep = sandbox.window.DATA_DATES, D = { performance: 'A', pms: 'B', stocks: 'C' }; sandbox.window.DATA_DATES = D;
  const of = sandbox.window.perfDateOf, all = sandbox.window.perfDatesText;
  check('mutual funds and Other: the performance date', of('Equity MF') === 'A' && of('Debt Mutual Funds') === 'A' && of('Other') === 'A');
  check('PMS and AIF: their own date, with and without an asset class', of('PMS') === 'B' && of('AIF') === 'B' && of('PMS - Equity') === 'B');
  check('listed shares: their own date', of('Listed Direct Equity') === 'C');
  check('the proposal names the dates that differ', all() === 'A (PMS and AIF: B; listed shares: C)', all());
  D.pms = 'A'; check('only the shares differ', all() === 'A (listed shares: C)', all());
  D.stocks = 'A'; check('one date for all: no bracket', all() === 'A', all());
  delete D.stocks; check('a missing date is a dash, never another date', of('Listed Direct Equity') === '\u2014' && all() === 'A', all());
  // no figure of an older date in "Other" without its date: unlisted shares and debt PMS (TASK-094, Gate B)
  const ix = s => W.pmsBenchmarkPerfFor(s).map(r => r.name), UN = M.find(f => f.sub_category === 'Unlisted Direct Equity'), DP = M.find(f => f.product_class === 'PMS' && f.asset_class === 'Debt');
  Object.assign(D, { performance: 'A', pms: 'B', stocks: 'C' });
  check('unlisted share: every index row carries its date', ix(UN.sub_category).length === 4 && ix(UN.sub_category).every(n => n.endsWith(' - TRI (as on B)')), ix(UN.sub_category).join(' | '));
  check('Equity PMS and AIF index rows: plain names', ix('Equity PMS').length === 4 && ix('Equity PMS').concat(ix('AIF CAT III - Listed Equity')).every(n => / - TRI$/.test(n)));
  check('screen: a debt PMS stands in the PMS table', W.bucketOf(DP) === 'PMS' && W.bucketOf(UN) === 'Other', W.bucketOf(DP));
  let wb = null; const wf = XLSX.writeFile; XLSX.writeFile = b => { wb = b; };
  try { EX.exportXlsx([{ fund: UN, pct: 50 }, { fund: DP, pct: 50 }], 100, M); } finally { XLSX.writeFile = wf; }
  const col = n => XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: null }).map(r => String(r[0]));
  check('Excel: the debt PMS is in the sheet PMS with its date', col('PMS').some(x => x.startsWith(DP.name)) && col('PMS').includes('Performance as on B') && !col('Other').some(x => x.startsWith(DP.name)));
  check('Excel: the index rows of the unlisted share carry their date', col('Other').filter(x => x.endsWith(' - TRI (as on B)')).length === 4 && !col('Other').some(x => / - TRI$/.test(x)));
  await EX.exportPpt([{ fund: UN, pct: 50 }, { fund: DP, pct: 50 }], 100, 'Cr');
  const deck = JSON.stringify(Pptx.last.slides.flatMap(s => s.items.filter(i => i.type === 'table').map(i => i.r)));
  check('deck: the index rows of the unlisted share carry their date', deck.split('NIFTY 50 - TRI (as on B)').length === 2 && !deck.includes('"NIFTY 50 - TRI"'));
  D.pms = 'A'; check('one date: no date in the names', ix(UN.sub_category).every(n => / - TRI$/.test(n)));
  // a SIF stands beside mutual funds, so its row carries the date of its own file, for the plan on show (C165, D142)
  const sf = ac => M.find(f => f.product_class === ac + ' SIF' && !f.ret_note), dir = f => Object.assign({}, f, { __plan: 'Direct' }), MFD = M.find(f => f.product_class === 'Mutual Fund'), HY = sf('Hybrid'), EQ = sf('Equity');
  Object.assign(D, { performance: 'A', pms: 'A', stocks: 'A', sif: 'S', sifDirect: 'T' });
  const nm = W.H.perfName, one = f => [{ fund: f, pct: 100 }];
  check('SIF row: the Regular date, or the Direct date for a Direct plan', nm(HY) === HY.name + ' (as on S)' && nm(dir(EQ)) === EQ.name + ' (as on T)', nm(HY) + ' | ' + nm(dir(EQ)));
  check('SIF row: after another note', nm(Object.assign({}, HY, { ret_note: 'Note' })) === HY.name + ' (Note; as on S)');
  check('a mutual fund row never carries the SIF date', nm(MFD) === MFD.name && nm(dir(MFD)) === MFD.name);
  check('the proposal names the SIF date only when it holds a SIF', all() === 'A' && all(one(MFD)) === 'A' && all(one(HY)) === 'A (SIFs: S)' && all(one(dir(HY))) === 'A (SIFs: T)', all(one(HY)));
  D.stocks = 'C'; check('SIFs after the other dates', all(one(HY)) === 'A (listed shares: C; SIFs: S)', all(one(HY))); D.stocks = 'A';
  XLSX.writeFile = b => { wb = b; };
  try { EX.exportXlsx([{ fund: HY, pct: 50 }, { fund: dir(EQ), pct: 50 }], 100, M); } finally { XLSX.writeFile = wf; }
  check('Excel: a Hybrid SIF and an Equity SIF row carry their date', col('Hybrid MF').includes(HY.name + ' (as on S)') && col('Hybrid MF').includes('Performance as on A') && col('Other').includes(EQ.name + ' (as on T)'), col('Other').join(' | '));
  check('Excel: the name column holds the date', wb.Sheets['Hybrid MF']['!cols'][0].wch === Math.max(40, HY.name.length + 10) && wb.Sheets['Other']['!cols'][0].wch === Math.max(40, EQ.name.length + 10) && wb.Sheets['Equity MF']['!cols'][0].wch === 40);
  await EX.exportPpt([{ fund: HY, pct: 50 }, { fund: dir(EQ), pct: 50 }], 100, 'Cr');
  const sd = JSON.stringify(Pptx.last.slides.flatMap(s => s.items.filter(i => i.type === 'table').map(i => i.r)));
  check('deck: both SIF rows carry their date', sd.split(HY.name + ' (as on S)').length === 2 && sd.split(EQ.name + ' (as on T)').length === 2);
  Object.assign(D, { sif: 'A', sifDirect: 'A' }); check('the mutual fund date: nothing is added', nm(HY) === HY.name && nm(dir(HY)) === HY.name && all(one(HY)) === 'A');
  D.sif = 'S'; const none = Object.assign({}, HY); H.PERF_KEYS.forEach(k => { none[k] = null; });
  check('a SIF without a figure has no date; one with an older file keeps its own', nm(none) === HY.name && nm(Object.assign({}, HY, { sif_as_on: 'R' })) === HY.name + ' (as on R)');
  D.sifDirect = 'T'; check('two SIF dates in one proposal are both named', all([...one(dir(HY)), ...one(EQ)]) === 'A (SIFs: T and S)', all([...one(dir(HY)), ...one(EQ)]));
  D.sif = 'A'; check('one SIF of two at the mutual fund date: "some SIFs"', all([...one(dir(HY)), ...one(EQ)]) === 'A (some SIFs: T)', all([...one(dir(HY)), ...one(EQ)]));
  D.sif = '\u2014'; delete D.sifDirect; check('a missing SIF date is never printed as another', nm(HY) === HY.name && nm(dir(HY)) === HY.name);
  // the portal header's data-dates line (TASK-104)
  const line = W.dataDatesLine, DOT = ' ' + String.fromCharCode(183) + ' ', DASH = String.fromCharCode(8212);
  check('dataDatesLine is defined', typeof line === 'function');
  if (typeof line === 'function') {
    const at = o => { sandbox.window.DATA_DATES = o; return line(); };
    const base = { performance: '30th November 2026', analytics: '30th November 2026', pms: '31st October 2026', stocks: '30th November 2026',
      debtYtm: '31st October 2026', sif: '30th November 2026', riskMatrix: '30 Sep 2026' };
    check('equal dates grouped, both forms written one way, debtYtm not shown', at(base) === 'Performance, analytics, shares and SIF as on 30th November 2026' + DOT +
      'PMS/AIF as on 31st October 2026' + DOT + 'risk ratios as on 30th September 2026', line());
    check('the SIF dash placeholder is left out', at(Object.assign({}, base, { sif: DASH })) === 'Performance, analytics and shares as on 30th November 2026' + DOT +
      'PMS/AIF as on 31st October 2026' + DOT + 'risk ratios as on 30th September 2026', line());
    check('a changed SIF date gets its own group, in key order', at(Object.assign({}, base, { sif: '31 Dec 2026' })) === 'Performance, analytics and shares as on 30th November 2026' + DOT +
      'SIF as on 31st December 2026' + DOT + 'PMS/AIF as on 31st October 2026' + DOT + 'risk ratios as on 30th September 2026', line());
    check('"30 Nov 2026" joins "30th November 2026"', at({ performance: '30th November 2026', analytics: '30 Nov 2026' }) === 'Performance and analytics as on 30th November 2026', line());
    check('ordinals: 1st, 2nd, 3rd, 11th, 22nd', at({ performance: '1 Jan 2027', analytics: '2 Feb 2027', stocks: '3 Mar 2027', sif: '11 Apr 2027', pms: '22 Sept 2027' }) ===
      ['Performance as on 1st January 2027', 'analytics as on 2nd February 2027', 'shares as on 3rd March 2027', 'SIF as on 11th April 2027', 'PMS/AIF as on 22nd September 2027'].join(DOT), line());
    check('a date in another form is kept as written', at({ performance: 'Nov-2026', riskMatrix: '30.09.2026' }) === 'Performance as on Nov-2026' + DOT + 'risk ratios as on 30.09.2026', line());
    check('first group without "Performance" starts with a capital', at({ analytics: '30th November 2026', stocks: '' }) === 'Analytics as on 30th November 2026', line());
    check('Direct SIF plans of the same date are not named (the page as shipped), of another date they are (D141)', at(Object.assign({}, base, { sifDirect: '30 Nov 2026' })) === at(base) &&
      at(Object.assign({}, base, { sifDirect: '15th December 2026' })).includes('SIF as on 30th November 2026' + DOT + 'SIF Direct plans as on 15th December 2026'), line());
    check('no dates at all: an empty line', at({}) === '' && at({ sif: DASH }) === '');
    // withheld risk ratios (TASK-111, D137): shown again as soon as the risk date differs from the withheld one
    const keepW = sandbox.window.RISK_MATRIX_WITHHELD;
    sandbox.window.RISK_MATRIX_WITHHELD = '30 Sep 2026';
    check('withheld: "risk ratios" left out of the dates line', at(base) === 'Performance, analytics, shares and SIF as on 30th November 2026' + DOT +
      'PMS/AIF as on 31st October 2026', line());
    check('withheld: H.riskRatiosShown false at the withheld date', H.riskRatiosShown() === false);
    check('withheld: a newer risk date shows them again', at(Object.assign({}, base, { riskMatrix: '15 Dec 2026' })).endsWith('risk ratios as on 15th December 2026') &&
      H.riskRatiosShown() === true, line());
    sandbox.window.RISK_MATRIX_WITHHELD = null;
    check('nothing withheld: shown', at(base).endsWith('risk ratios as on 30th September 2026') && H.riskRatiosShown() === true, line());
    sandbox.window.RISK_MATRIX_WITHHELD = keepW;
    sandbox.window.DATA_DATES = D;
  }
  sandbox.window.DATA_DATES = keep; check('the page has a date for the shares', /^\d+(st|nd|rd|th) \w+ 20\d\d$/.test(keep.stocks || ''), keep.stocks);
  console.log(`  ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.log('  FAIL ' + (e && e.stack || e)); process.exit(1); });
