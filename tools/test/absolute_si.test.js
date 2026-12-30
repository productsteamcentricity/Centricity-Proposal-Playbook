// Regression test for the basis of the since-inception return (D116 point 4, D123; TASK-091B): the conversion, the checks and
// the recorded answers of the tools; the "#" mark, the Regular / Direct switch, the uploads and the weighted row of the page;
// the yearly rate of SIFs one year old or more; the Excel file and the deck. It calls the functions the tools and the page use.
// Synthetic workbooks and funds only; no figure of a month is pinned.
//   node tools/test/absolute_si.test.js [site folder]
const fs = require('fs'), os = require('os'), path = require('path'), vm = require('vm'), cp = require('child_process');
const XLSX = require('xlsx');
const FL = require('../lib/fund_life'), SB = require('../lib/si_basis'), PG = require('../lib/page_guard');
const { buildDirectPerf } = require('../lib/direct_perf');

const ROOT = path.join(__dirname, '..', '..');
const DIR = path.resolve(process.argv[2] || path.join(ROOT, 'site'));
const SIB = path.join(DIR, 'Centricity_SIF_Refresh.js');
const noop = () => {};
const fileOf = (p, name) => { const b = Buffer.isBuffer(p) ? p : fs.readFileSync(p); return { name: name || 's.xlsx', arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }; };
// The SIF sibling alone, with the given SIF rows in MASTER.
const sifPage = rows => {
  const sb = { console: { log: noop, error: noop, warn: noop }, XLSX, window: { MASTER: [], DATA_DATES: {}, RATIONALE: {}, BENCHMARKS: {}, LIQUIDITY_MAP: {} } };
  sb.window.window = sb.window; vm.createContext(sb); vm.runInContext(fs.readFileSync(SIB, 'utf8'), sb); sb.window.MASTER = rows; return sb.window;
};
// Child process of the time zone check: parse one workbook, print what was stored.
if (process.argv[3] === '--tz-child') {
  const w = sifPage([{ name: 'ZZ Old Long-Short Fund', sif_raw: 'ZZ Old Long-Short Fund-Reg(G)', product_class: 'Hybrid SIF' }]);
  w.REFRESH.parseSif(fileOf(process.argv[4]), { asOn: '2026-11-30' }).then(() => process.stdout.write(JSON.stringify([w.MASTER[0].inception, w.MASTER[0].si, w.MASTER[0].si_abs])));
  return;
}

let passed = 0, failed = 0;
const check = (name, ok, detail) => { if (ok) passed++; else { failed++; console.log(`  FAIL ${name}${detail === undefined ? '' : ' - ' + detail}`); } };
const near = (a, b, e) => typeof a === 'number' && Math.abs(a - b) <= (e || 1e-9);
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'abs-si-'));
process.on('exit', () => fs.rmSync(TMP, { recursive: true, force: true }));

// ---- workbooks: dates as real date cells, returns in percent ----
const serial = iso => { const [y, m, d] = iso.split('-').map(Number); return (Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 86400000; };
const D = iso => ({ date: iso });
const sheetOf = aoa => { const ws = XLSX.utils.aoa_to_sheet(aoa.map(r => r.map(v => v && v.date ? null : v)));
  aoa.forEach((r, i) => r.forEach((v, j) => { if (v && v.date) ws[XLSX.utils.encode_cell({ r: i, c: j })] = { t: 'n', v: serial(v.date), z: 'dd-mmm-yyyy' }; }));
  ws['!ref'] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: aoa.length - 1, c: Math.max(...aoa.map(r => r.length)) - 1 } }); return ws; };
let nFile = 0;
const bookOf = (...sheets) => { const wb = XLSX.utils.book_new(); sheets.forEach(([n, aoa]) => XLSX.utils.book_append_sheet(wb, sheetOf(aoa), n)); const p = path.join(TMP, `b${++nFile}.xlsx`); XLSX.writeFile(wb, p); return p; };

// ---- 1. the formula ----
const NAV = '2026-11-30';
check('formula: calendar days / 365, the launch day not counted', near(SB.siAbsolute(0.12, '2026-06-01', NAV), Math.pow(1.12, 182 / 365) - 1) && near(SB.siAbsolute(0.12, '2025-11-30', NAV), 0.12) && SB.siAbsolute(0.5, NAV, NAV) === 0);
check('score: the move between launch and the longest period inside the life, per root day', near(SB.jumpScore({ r1m: 0.1, r6m: 9 }, 0.21, '2026-10-01', NAV), 100 * Math.log(1.1) / Math.sqrt(29)));
check('score: no published period -> launch to the NAV date, at least one day', near(SB.jumpScore({}, 0.1, '2026-11-10', NAV), 100 * Math.log(1.1) / Math.sqrt(20)) && near(SB.jumpScore({}, 0.01, NAV, NAV), 100 * Math.log(1.01)));

// ---- 2. one bake: refreshed, blank, recorded answers ----
const fund = o => Object.assign({ name: 'F', product_class: 'ETF', asset_class: 'Equity', inception: '2026-06-01', si: null }, o);
const bake = (rec, fresh, checks, nav) => { const m = [rec], st = SB.takeSi(m); check('takeSi takes the figure and the flag', rec.si === null && !('si_abs' in rec)); Object.assign(rec, fresh); return SB.settleMaster(m, st, { nav: nav || NAV, checks }); };
{
  let r = fund(), s = bake(r, { si: 0.12 }); check('young: converted and marked', s.converted.length === 1 && r.si_abs === true && near(r.si, Math.pow(1.12, 182 / 365) - 1));
  s = bake(r, { si: 0.12 }); check('a second run gives the same figure', near(r.si, Math.pow(1.12, 182 / 365) - 1) && r.si_abs === true);
  r = fund({ inception: '2025-11-30', si: 0.07, si_abs: true }); s = bake(r, { si: 0.08 }); check('exactly one year old: the yearly rate, the flag removed', s.annualised === 1 && r.si === 0.08 && !('si_abs' in r));
  r = fund({ inception: '2025-12-01' }); s = bake(r, { si: 0.08 }); check('one day younger: converted', s.converted.length === 1 && r.si_abs === true);
  r = fund({ si: 0.05, si_abs: true }); s = bake(r, {}); check('blank cell: figure and flag back, untouched', r.si === 0.05 && r.si_abs === true && s.kept === 1 && !s.keptAged.length && !s.keptUnmarked.length);
  r = fund({ si: 0.05, si_abs: true, inception: '2025-01-01' }); s = bake(r, {}); check('kept, marked, now over a year old: listed, still marked', s.keptAged.length === 1 && r.si_abs === true);
  r = fund({ si: 0.3 }); s = bake(r, {}); check('kept, unmarked, under a year old: listed, no conversion of a stored figure', s.keptUnmarked.length === 1 && r.si === 0.3 && !('si_abs' in r));
  r = fund({ product_class: 'PMS', si: 0.3 }); SB.takeSi([r]); check('other classes are not touched', r.si === 0.3);
  const C = (plan, action, nav) => ({ F: [{ fund: 'F', plan, action, nav, decision: 'D1' }] });
  r = fund({ si: 0.2 }); s = bake(r, { si: 5 }, C('both', 'blank')); check('answer "blank": empty whatever the monitor says', r.si === null && s.held.length === 1);
  r = fund({ si: 0.2 }); s = bake(r, {}, C('Regular', 'blank')); check('answer "blank": also without a figure in the file', r.si === null && s.held.length === 1);
  r = fund({ si: 0.2 }); s = bake(r, { si: 0.1 }, C('Direct', 'blank')); check('answer for Direct does not touch Regular', s.converted.length === 1);
  const odd = { inception: '2026-10-25', r1m: 0.05 };
  r = fund(odd); s = bake(r, { si: 30 }); check('implausible move: stop', s.stop.length === 1 && s.stop[0].score > 3.5 && !r.si_abs);
  r = fund(odd); s = bake(r, { si: 30 }, C('Regular', 'accept', NAV)); check('answer "accept" for this NAV date writes it', s.converted.length === 1 && r.si_abs === true);
  r = fund(odd); s = bake(r, { si: 30 }, C('Regular', 'accept', '2026-10-31')); check('answer "accept" for another NAV date does not', s.stop.length === 1);
  r = fund(odd); s = bake(r, { si: 30 }, C('Direct', 'accept', NAV)); check('answer "accept" for Direct does not release Regular', s.stop.length === 1);
  r = fund({ r1m: -2 }); s = bake(r, { si: 1 }); check('a score that is not a number stops', s.stop.length === 1);
  r = fund(); s = bake(r, { si: -1 }); check('a source at -100% is reported', s.bad.length === 1 && !r.si_abs);
  const gold = { asset_class: 'Commodity', inception: '2026-05-20', r6m: -0.2 };
  r = fund(gold); s = bake(r, { si: -0.02 }); const lines = [], okB = { ok: true, gaps: [], fails: [], nNav: 30, mNav: 0, nPeriod: 0, mPeriod: null, sheets: 1 };
  check('Commodity between 3.5 and 10: written, and listed by name', s.converted.length === 1 && s.converted[0].look === true && SB.report('Regular', okB, s, l => lines.push(l)) === false && lines.some(l => /LOOK .*: 1$/.test(l)) && lines.some(l => /- F: -?\d+\.\d\d% in 194 days since 2026-05-20/.test(l)), lines.join('\n'));
  r = fund(Object.assign({}, gold, { asset_class: 'Equity' })); s = bake(r, { si: -0.02 }); check('... the same figure stops for any other class', s.stop.length === 1 && SB.report('Regular', okB, s, noop) === true);
  check('report: a failed basis stops the run', SB.report('Regular', Object.assign({}, okB, { ok: false }), { converted: [], held: [], stop: [], bad: [], annualised: 0 }, noop) === true);
}

// ---- 3. recorded answers: the file and its names ----
{
  const E = { fund: 'Old ETF', plan: 'both', action: 'blank', decision: 'D1' }, R = SB.resolveChecks, live = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'data', 'si_checks.json'), 'utf8')).checks;
  check('answers: present name, renamed once, renamed twice', R([E], [{ name: 'Old ETF' }]).by['Old ETF'].length === 1 && R([E], [{ name: 'New', prev_name: 'Old ETF' }]).by.New.length === 1 && R([E], [{ name: 'Newer', prev_name: 'New', prev_names: ['Old ETF', 'New'] }]).by.Newer.length === 1);
  check('answers: no record, or two, is a problem', R([E], [{ name: 'Z' }]).problems.length === 1 && R([E], [{ name: 'A', prev_name: 'Old ETF' }, { name: 'B', prev_name: 'Old ETF' }]).problems.length === 1 && R(null, []).problems.length === 1);
  for (const [n, x] of [['action', { action: 'skip' }], ['decision', { decision: '' }], ['plan', { plan: 'Dir' }], ['accept without a date', { action: 'accept', plan: 'Regular' }], ['accept with an impossible date', { action: 'accept', plan: 'Regular', nav: '2026-02-30' }], ['accept for both plans', { action: 'accept', nav: NAV }]]) check('answers: malformed ' + n, R([Object.assign({}, E, x)], [{ name: 'Old ETF' }]).problems.length >= 1);
  const M0 = require('../lib/blocklib').locate(fs.readFileSync(path.join(DIR, 'index.html'), 'utf8'), 'window.MASTER = ').value;
  check('the recorded answers of today resolve', live.length > 0 && R(live, M0).problems.length === 0, R(live, M0).problems.join('; '));
}

// ---- 4. the basis and NAV-date check of an MF monitor ----
{
  const H = ['Scheme Name', 'AUM (Cr.)', 'Latest NAV', '1 Month', '3 Months', '6 Months', '1 Year', 'SINCE INCEPTION', 'Inception Date'], yearly = (abs, inc) => (Math.pow(1 + abs, 365 / (SB.dayNo(NAV) - SB.dayNo(inc))) - 1) * 100;
  const rows = n => Array.from({ length: n }, (_, i) => { const inc = `2026-0${5 + i % 4}-${String(10 + i % 15).padStart(2, '0')}`, abs = 0.01 + i / 500; return [`Y${i} Fund`, 5, 10 * (1 + abs), null, null, null, null, yearly(abs, inc), D(inc)]; });
  const per = Array.from({ length: 6 }, (_, i) => { const abs = 0.02 + i / 100; return [`P${i} Fund`, 5, null, null, abs * 100, null, null, yearly(abs, '2026-08-30'), D('2026-08-30')]; });
  const file = (r, head) => bookOf(['Eq', [[null, null, null, null, null, null, null, head], H, ...r]]), run = (p, nav) => SB.checkBasis(SB.readBasis(p), nav || NAV), good = run(file(rows(25).concat(per), 'CAGR'));
  check('basis: a yearly source on the right date passes', good.ok && good.nNav === 25 && good.nPeriod === 6 && good.mNav < 0.01, JSON.stringify(good));
  const dayOut = run(file(rows(25).concat(per), 'CAGR'), '2026-12-01'); check('basis: the NAV date one day out fails both tests, and the real date is named (B10)', dayOut.fails.length === 2 && /the NAVs of this file are of 2026-11-30, not 2026-12-01/.test(dayOut.fails[0]), dayOut.fails.join('; '));
  check('basis: an absolute source fails', !run(file(rows(25).map(r => { r[7] = (r[2] / 10 - 1) * 100; return r; }), 'CAGR')).ok);
  check('basis: the heading must be CAGR on every sheet', /group heading/.test(run(file(rows(25), 'Absolute')).fails[0]) && !run(file(rows(25), null)).ok);
  check('basis: fewer than 20 funds to test fails', /only 19/.test(run(file(rows(19), 'CAGR')).fails.join()));
  check('basis: with fewer than 5 period funds only the NAV test decides', run(file(rows(25).concat(per.slice(0, 4).map(r => { const c = r.slice(); c[4] = 50; return c; })), 'CAGR')).ok);
}

// ---- 5. the Direct store ----
{
  const H = ['Scheme Name', 'AUM (Cr.)', '1 Month', '1 Year', 'SINCE INCEPTION', 'Inception Date'], src = bookOf(['S', [[null, null, 'CAGR'], H,
    ['Both Fund(G)-Direct Plan', 1, 0.5, 5, 6, D('2024-01-10')], ['Mix Fund(G)-Direct Plan', 1, 0.5, 6.5, 6.4, D('2025-07-04')], ['Young Fund(G)-Direct Plan', 1, 0.5, null, 6.1, D('2025-12-16')], ['Same Fund(G)-Direct Plan', 1, 0.5, null, 6.1, D('2026-03-02')], ['Hold Fund(G)-Direct Plan', 1, null, null, 900, D('2026-10-01')]]]);
  const mas = [['Both', '2023-01-10'], ['Mix', '2026-08-17'], ['Young', '2026-08-17'], ['Same', '2026-03-02'], ['Hold', '2026-10-01']].map(([n, i]) => ({ name: n + ' Fund-Reg(G)', product_class: 'Mutual Fund', asset_class: 'Equity', inception: i }));
  const rd = buildDirectPerf(src, mas, { navDate: '2026-10-30', checks: { 'Hold Fund-Reg(G)': [{ plan: 'both', action: 'blank' }] } }), g = n => rd.store[n + ' Fund-Reg(G)'];
  check('Direct: a plan over a year keeps its yearly rate, no flag', g('Both').si === 0.06 && !('si_abs' in g('Both')) && g('Mix').si === 0.064 && !('si_abs' in g('Mix')));
  check('Direct: a young plan is converted with its own launch date', near(g('Young').si, SB.siAbsolute(0.061, '2025-12-16', '2026-10-30')) && g('Young').si_abs === true);
  check('Direct: its launch date is stored whenever it differs, at any age (C121)', g('Young').inception === '2025-12-16' && g('Mix').inception === '2025-07-04' && g('Both').inception === '2024-01-10' && !('inception' in g('Same')) && rd.si.ownInception.map(x => x.young).join() === 'false,true,true', JSON.stringify(rd.si.ownInception));
  check('Direct: a recorded blank leaves no figure and no flag', g('Hold').si === null && !('si_abs' in g('Hold')) && rd.si.held.length === 1);
  check('Direct: the builder reports the basis check', rd.basis.ok === false && rd.basis.sheets === 1);
}

// ---- the page ----
const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
const el = () => new Proxy({ style: {}, classList: { add: noop, remove: noop, toggle: noop, contains: () => false }, appendChild: noop, setAttribute: noop, addEventListener: noop, getBoundingClientRect: () => ({ top: 0, height: 0 }), querySelector: () => null, querySelectorAll: () => [] }, { get: (t, k) => (k in t ? t[k] : noop) });
const React = { createElement: (type, props, ...kids) => ({ type, props: props || {}, kids }), Fragment: 'fragment', memo: f => f, useState: v => [typeof v === 'function' ? v() : v, noop], useMemo: f => f(), useCallback: f => f, useEffect: noop, useLayoutEffect: noop, useRef: v => ({ current: v }), useContext: () => ({}), createContext: () => ({}), Component: class {} };
const loadPage = () => {
  const sb = { console: { log: noop, info: noop, warn: noop, error: noop }, setTimeout, clearTimeout, requestAnimationFrame: noop, document: { createElement: el, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener: noop, head: el(), body: el(), hidden: false, visibilityState: 'visible' }, navigator: { userAgent: 'node' }, location: { href: 'http://localhost/' }, fetch: noop, alert: noop, React, XLSX };
  sb.window = sb; sb.globalThis = sb; vm.createContext(sb); const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi; let m;
  while ((m = re.exec(html))) { const src = ((m[1] || '').match(/\bsrc\s*=\s*["']([^"']+)["']/i) || [])[1];
    try { if (src) { if (!/^https?:/i.test(src)) vm.runInContext(fs.readFileSync(path.join(DIR, src), 'utf8'), sb, { filename: src }); } else vm.runInContext(m[2], sb); } catch (e) { /* ReactDOM, Chart and PptxGenJS are absent */ } }
  return sb;
};
const W = loadPage(), H = W.H, M = W.MASTER, EX = W.EXPORTS;
for (const k of ['isAbsoluteSi', 'perfWeighted', 'ABS_SI_NOTE', 'ABS_SI_WEIGHT_NOTE']) if (!H[k]) { console.log('  FAIL this page has no H.' + k); process.exit(1); }

// ---- 6. which figure is absolute ----
const A = H.isAbsoluteSi, F = o => Object.assign({ name: 'ZZ', si: 0.1 }, o), keepPms = W.DATA_DATES.pms;
check('mark: a stored flag wins on any record, true or false', A(F({ product_class: 'Mutual Fund', si_abs: true })) && !A(F({ product_class: 'Hybrid SIF', si_abs: false })) && !A(F({ product_class: 'AIF', inception: '2030-01-01', si_abs: false })));
check('mark: none without a figure', !A(F({ si: null, si_abs: true })) && !A(F({ si: NaN, si_abs: true })) && !A(null));
check('mark: no flag -> a mutual fund is yearly, a SIF absolute', !A(F({ product_class: 'Mutual Fund', inception: '2030-01-01' })) && A(F({ product_class: 'Equity SIF' })) && A(F({ product_class: 'Hybrid SIF' })));
try {
  const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], suf = d => (d % 10 === 1 && d !== 11 ? 'st' : d % 10 === 2 && d !== 12 ? 'nd' : d % 10 === 3 && d !== 13 ? 'rd' : 'th'), bad = []; let n = 0;
  for (const nav of ['2026-10-31', '2026-11-30', '2028-02-29', '2029-02-28', '2027-01-01', '2028-12-31']) { const [y, m, d] = nav.split('-').map(Number); W.DATA_DATES.pms = `${d}${suf(d)} ${MN[m - 1]} ${y}`;
    for (let k = 362; k <= 369; k++) { const inc = new Date((SB.dayNo(nav) - k) * 86400000).toISOString().slice(0, 10); n++; if (A(F({ product_class: 'PMS', inception: inc, r1y: 0.2 })) !== FL.isYoung(inc, nav)) bad.push(nav + ' ' + inc); } }
  check('mark: a PMS or AIF under one year on DATA_DATES.pms, by the rule of the tools', n === 48 && !bad.length, bad.join(' | '));
  W.DATA_DATES.pms = '31st October 2026'; check('mark: a PMS without a full launch date is yearly', !A(F({ product_class: 'PMS', inception: 'January 2026' })) && !A(F({ product_class: 'AIF' })));
  W.DATA_DATES.pms = '—'; check('mark: unreadable date -> no published 1Y means under a year', A(F({ product_class: 'PMS', inception: '2026-03-01' })) && !A(F({ product_class: 'PMS', inception: '2026-03-01', r1y: 0.2 })));
} finally { W.DATA_DATES.pms = keepPms; }
{ // records kept beside the totals, and a fund's own printed returns
  const T = M.filter(f => f.track && f.track.si != null), row = f => A(H.perfRow(f));
  check('every record in `track` with a since-inception figure says which it is', T.length > 0 && T.every(f => typeof f.track.si_abs === 'boolean'), T.filter(f => typeof f.track.si_abs !== 'boolean').map(f => f.name).join(' | '));
  check('... its table row is marked by that flag, and Master Data has no mark beside an empty cell', T.every(f => row(f) === f.track.si_abs && !A(f)));
  const own = M.filter(f => f.ret_note && !f.track); check('a fund with its own printed returns and a 1Y is yearly', own.length > 0 && own.every(f => f.r1y == null || !row(f)), own.filter(row).map(f => f.name).join(' | '));
  const S = M.filter(f => H.isSIF(f) && f.si != null); check('every SIF figure is marked, or yearly by its stored flag', S.length > 10 && S.every(f => A(f) === (f.si_abs !== false)));
}
{ // the vendor rows
  const keep = { p: W.PMS_PERFORMANCE, a: W.PMS_PERF_ALIAS, M: W.MASTER }, a = { name: 'ZZ One', product_class: 'PMS', si_abs: true }, b = { name: 'ZZ Two', product_class: 'PMS' }, c = { name: 'ZZ Three', product_class: 'PMS', si: 0.4, si_abs: true };
  W.MASTER = [a, b, c]; W.PMS_PERF_ALIAS = { 'ZZ One': 'A', 'ZZ Two': 'B', 'ZZ Three': 'C' }; W.PMS_PERFORMANCE = { pms: { A: { si: 0.1 }, B: { si: 0.2, si_abs: true }, C: { r1y: 0.1 } } }; W.applyPmsPerformance();
  check('a vendor figure brings its flag, or removes an old one; no figure touches nothing', a.si === 0.1 && !('si_abs' in a) && b.si_abs === true && c.si === 0.4 && c.si_abs === true);
  W.PMS_PERFORMANCE = keep.p; W.PMS_PERF_ALIAS = keep.a; W.MASTER = keep.M;
}

// ---- 7. Regular / Direct ----
const keepDP = W.DIRECT_PERF;
{
  const reg = F({ product_class: 'Mutual Fund', inception: '2026-08-17', si: 0.02, si_abs: true }), dir = d => { W.DIRECT_PERF = { ZZ: d }; const o = H.toDirect(reg); return [o.si, A(o), o.inception].join(); };
  check('Direct: own figure, own mark, own launch date', dir({ si: 0.06, si_abs: true, inception: '2025-12-16' }) === '0.06,true,2025-12-16');
  check('Direct: a Regular mark never stays on a Direct figure', dir({ si: 0.064, inception: '2025-07-04' }) === '0.064,false,2025-07-04');
  check('Direct: an explicit "no figure" shows none, not the Regular one', dir({ si: null, inception: '2025-12-16' }) === ',false,2026-08-17');
  check('Direct: without a Direct figure all three are Regular', dir({ aum: 5, inception: '2025-12-16' }) === '0.02,true,2026-08-17');
  W.DIRECT_PERF = keepDP;
}
check('page guard: this page is ready, and the sandbox of rebuild_directperf.js agrees', PG.labelsAbsoluteSi(W).length === 0 && PG.labelsAbsoluteSi(PG.evalPage(html)).length === 0 && W.DIRECT_PERF === keepDP);
{ const g = h => PG.labelsAbsoluteSi({ H: Object.assign({}, H, h), DIRECT_PERF: {} }).length;
  check('page guard: an older page is refused', g({ isAbsoluteSi: undefined }) === 1 && g({ isAbsoluteSi: () => false }) > 0 && g({ toDirect: f => Object.assign({}, f) }) > 0 && g({ toDirect: f => Object.assign({}, f, { si: 0.2, si_abs: true, inception: '2026-01-19' }) }) > 0); }

// ---- 8. the weighted row ----
{
  const a = F({ name: 'a', product_class: 'Mutual Fund', si: 0.1, r1y: 0.1 }), b = F({ name: 'b', product_class: 'Mutual Fund', si: 0.5, si_abs: true, r1m: 0.02 }), c = F({ name: 'c', product_class: 'Mutual Fund', si: null, track: { si: 0.9, si_abs: false, r1y: 0.9 } }), s = F({ name: 's', product_class: 'Hybrid SIF', si: 0.2, si_abs: false }), w = { a: 30, b: 50, c: 10, s: 10 }, W1 = (l, k) => H.perfWeighted(l, w, [k])[0];
  check('weighted: "#" figures leave the since-inception column only', near(W1([a, b], 'si'), 0.1) && near(W1([b], 'r1m'), 0.02));
  check('weighted: records kept beside the totals leave every column', near(W1([a, c], 'si'), 0.1) && near(W1([a, c], 'r1y'), 0.1));
  check('weighted: a yearly SIF counts', near(W1([a, s], 'si'), (0.1 * 30 + 0.2 * 10) / 40)); check('weighted: only "#" funds -> no figure', W1([b], 'si') === null);
  const own = M.find(f => f.ret_note && !f.track && f.si != null); check('weighted: a fund with its own printed returns counts', !!own && near(H.perfWeighted([own], { [own.name]: 5 }, ['si'])[0], own.si));
  const acc = html.split('\n').filter(l => l.length < 2000 && /acc \+= v \* p/.test(l)).length; check('weighted: one piece of code for screen and deck', acc === 1, acc);
}

// ---- 9. debt funds excluded from the YTM rule keep it through a rename (C97) ----
{
  const E = n => Object.assign({ asset_class: 'Debt', product_class: 'Mutual Fund' }, n), X = 'UTI Credit Risk Fund (Segregated - 06032020)-Reg(G)', d = H.isDebtMutualFund;
  check('excluded by present name, previous name and any earlier name', !d(E({ name: X })) && !d(E({ name: 'New', prev_name: X })) && !d(E({ name: 'Newer', prev_name: 'New', prev_names: [X, 'New'] })));
  check('a fund that was never on the list is a debt fund, whatever its history', d(E({ name: 'Z' })) && d(E({ name: 'Z', prev_name: 'Y', prev_names: 'x' })));
}

// ---- 10. uploads and exports ----
class Slide { constructor() { this.items = []; } addText(t, o) { this.items.push({ t, o }); } addTable(r, o) { this.items.push({ r, o }); } addShape() {} addImage() {} addChart() {} }
class Pptx { constructor() { this.slides = []; this.ChartType = { bar: 'bar', doughnut: 'doughnut', pie: 'pie', line: 'line' }; Pptx.last = this; } defineLayout() {} defineSlideMaster() {} addSlide() { const s = new Slide(); this.slides.push(s); return s; } writeFile() { return Promise.resolve('ok'); } write() { return Promise.resolve(''); } }
const words = s => s.items.filter(i => i.t).map(i => Array.isArray(i.t) ? i.t.map(x => x.text).join('') : String(i.t)).join('\n');
const sel = list => list.map(f => ({ fund: f, pct: 100 / list.length, strategy: 'x' }));
const flat = (n, out) => { if (n == null || n === false || n === true) return out; if (Array.isArray(n)) { n.forEach(x => flat(x, out)); return out; } if (typeof n !== 'object') { out.push(String(n)); return out; } if (typeof n.type === 'function') return flat(n.type(Object.assign({}, n.props, { children: n.kids })), out); return flat(n.kids, out); };
const rowsOf = (n, out) => { if (n == null || typeof n !== 'object') return out; if (Array.isArray(n)) { n.forEach(x => rowsOf(x, out)); return out; } if (typeof n.type === 'function') return rowsOf(n.type(Object.assign({}, n.props, { children: n.kids })), out); if (n.type === 'tr') out.push(n.kids.flat(Infinity).filter(x => x && x.type === 'td').map(x => flat(x, []).join(''))); else rowsOf(n.kids, out); return out; };
const SIFH = ['Scheme Name', 'AUM (Cr.)', 'Inception Date', '1 Month', '3 Months', '6 Months', 'SINCE INCEPTION', 'Asset Type'];
const sifBook = (rows, o) => bookOf(['Sheet1', [['SIF Monitor'], (o && o.dates || []).map(D), [null, null, null, o && 'head' in o ? o.head : 'Absolute'], SIFH, ['Category :  Scheme'], ...rows]]);

(async () => {
  try {
    // --- MF Monitor upload ---
    const MH = ['Scheme Name', 'AUM (Cr.)', '1 Year', 'SINCE INCEPTION', 'Inception Date'], m1 = F({ name: 'ZZ Young Fund-Reg(G)', product_class: 'Mutual Fund', asset_class: 'Equity', si: 0.05, si_abs: true, inception: '2026-06-01' }), m2 = F({ name: 'ZZ Old Fund-Reg(G)', product_class: 'Mutual Fund', asset_class: 'Equity', si: 0.05, si_abs: true, inception: '2025-10-01' }), m3 = F({ name: 'ZZ Blank Fund-Reg(G)', product_class: 'Mutual Fund', asset_class: 'Equity', si: 0.05, si_abs: true, inception: '2026-06-01' });
    const keepM = W.MASTER, keepD = Object.assign({}, W.DATA_DATES); W.MASTER = [m1, m2, m3]; W.DIRECT_PERF = {};
    const reg = bookOf(['Large Cap Fund', [['x'], MH, [m1.name, 5, null, 12, D('2026-06-01')], [m2.name, 5, 7, 8, D('2025-10-01')], [m3.name, 5, null, null, D('2026-06-01')]]]);
    let r = await W.REFRESH.parseMfMonitor(fileOf(reg, 'Daily MF monitor.xlsx'), { asOn: '30th November 2026' });
    check('upload: a fund under one year shows no since-inception figure, and the message says how many', r.ok && m1.si === null && !('si_abs' in m1) && /1 funds under one year show "—"/.test(r.message), r.message || r.error);
    check('upload: a fund that passed one year gets the yearly rate without a mark', m2.si === 0.08 && !('si_abs' in m2)); check('upload: a blank cell keeps figure and mark', m3.si === 0.05 && m3.si_abs === true);
    r = await W.REFRESH.parseMfMonitor(fileOf(reg, 'Daily MF monitor.xlsx'), { asOn: '30th November 2026', rawSi: true }); check('the bake gets the raw yearly rate', m1.si === 0.12 && !/under one year/.test(r.message));
    const dir = bookOf(['Large Cap Fund', [['x'], MH, ['ZZ Young Fund(G)-Direct Plan', 5, null, 13, D('2026-06-01')], ['ZZ Old Fund(G)-Direct Plan', 5, 8, 9, D('2025-10-01')], ['ZZ Blank Fund(G)-Direct Plan', 5, null, null, D('2026-06-01')]]]);
    m1.si = 0.04; m1.si_abs = true; W.DIRECT_PERF = { [m3.name]: { si: 0.07, si_abs: true, inception: '2026-05-01' }, [m2.name]: { si: 0.07, si_abs: true } };
    r = await W.REFRESH.parseMfMonitorDirect(fileOf(dir, 'Daily MF Monitor_Direct.xlsx'), { asOn: '30th November 2026' });
    check('Direct upload: "no figure" in Direct mode, Regular untouched, and the message', r.ok && H.toDirect(m1).si === null && !A(H.toDirect(m1)) && m1.si === 0.04 && A(m1) && /1 funds under one year show "—"/.test(r.message), r.message || r.error);
    check('Direct upload: an older plan is yearly, a blank cell keeps figure, mark and date', H.toDirect(m2).si === 0.09 && !A(H.toDirect(m2)) && [H.toDirect(m3).si, A(H.toDirect(m3)), H.toDirect(m3).inception].join() === '0.07,true,2026-05-01');
    W.MASTER = keepM; W.DIRECT_PERF = keepDP; delete W.DATA_DATES.performanceDirect; delete W.MF_BENCHMARK_DATE; Object.assign(W.DATA_DATES, keepD);

    // --- SIF Monitor, through parseSif with real workbooks ---
    const old = o => Object.assign({ name: 'ZZ Old Long-Short Fund', sif_raw: 'ZZ Old Long-Short Fund-Reg(G)', product_class: 'Hybrid SIF', asset_class: 'Hybrid', inception: '2025-10-20', si: 0.05 }, o), RAW = 'ZZ Old Long-Short Fund-Reg(G)';
    const parse = async (recs, rows, opts, o) => { const w = sifPage(recs), res = await w.REFRESH.parseSif(fileOf(sifBook(rows, o)), opts || {}); return { w, res, m: w.MASTER }; }, ON = { asOn: '30th November 2026' }, rate = (a, i, n) => Math.pow(1 + a, 365 / (SB.dayNo(n || NAV) - SB.dayNo(i))) - 1;
    const line = (inc, si, name, at) => [name || RAW, 100, inc, 1, 2, 3, si, at || 'Hybrid'];
    let p = await parse([old()], [line(D('2025-10-20'), 10.645)], ON); check('SIF over one year: the yearly rate and si_abs false', p.res.ok && near(p.m[0].si, rate(0.10645, '2025-10-20')) && p.m[0].si_abs === false && /yearly rate for 1 scheme/.test(p.res.message), JSON.stringify([p.m[0].si, p.res.message]));
    check('... turned back with the formula of the tools it is the figure of the file', near(SB.siAbsolute(p.m[0].si, '2025-10-20', NAV), 0.10645));
    p = await parse([p.m[0]], [line(D('2025-10-20'), 10.645)], ON); check('SIF: a second run gives the same', near(p.m[0].si, rate(0.10645, '2025-10-20')));
    p = await parse([old()], [line(D('2025-12-01'), 4)], ON); check('SIF under one year: absolute, no flag', p.m[0].si === 0.04 && !('si_abs' in p.m[0]));
    p = await parse([old()], [line(D('2025-11-30'), 4)], ON); check('SIF exactly one year old: yearly, and equal to the absolute figure', near(p.m[0].si, 0.04) && p.m[0].si_abs === false);
    p = await parse([old()], [line(D('2025-10-20'), -100)], ON); check('SIF at -100%: left absolute', p.m[0].si === -1 && !('si_abs' in p.m[0]));
    p = await parse([old()], [line(D('2025-10-20'), 10)], { asOn: '31st October 2026', navDate: '2026-11-02' }); check('SIF: the rate uses the NAV date, the page keeps the label', near(p.m[0].si, rate(0.1, '2025-10-20', '2026-11-02')) && p.w.DATA_DATES.sif === '31st October 2026');
    for (const [n, cell] of [['blank', null], ['"."', '.'], ['a number', 12], ['an ambiguous text', '05/10/2025'], ['a year', '2025']]) {
      p = await parse([old()], [line(cell, 10.645), line(cell, 3, 'ZZ Brand New Long-Short Fund-Reg(G)')], ON); const nw = p.m.find(f => /Brand New/.test(f.name));
      check(`SIF launch date cell is ${n}: the stored date stays, a new fund has none and stays absolute`, p.m[0].inception === '2025-10-20' && near(p.m[0].si, rate(0.10645, '2025-10-20')) && !!nw && !nw.inception && nw.si === 0.03 && !('si_abs' in nw), JSON.stringify([p.m[0].inception, nw]));
    }
    p = await parse([old({ inception: null })], [line('20-Oct-2025', 10), ['ZZ Old Long-Short', null, null, null, null, null, null, null]], ON); check('SIF: a full date as text is read; a heading row that resembles a fund changes nothing', p.m[0].inception === '2025-10-20' && p.m[0].si_abs === false && /^SIF Monitor loaded — 1 scheme/.test(p.res.message), p.res.message);
    p = await parse([old({ si_abs: false })], [line(D('2025-10-20'), 10)]); check('SIF upload without a date: absolute again, the flag is gone, and the message says so', p.m[0].si === 0.1 && !('si_abs' in p.m[0]) && /no date given/.test(p.res.message), p.res.message);
    p = await parse([old({ si_abs: false })], [line(D('2026-02-04'), 10)], ON); check('SIF: launch date corrected to under a year: absolute, the flag is gone', p.m[0].si === 0.1 && !('si_abs' in p.m[0]) && p.m[0].inception === '2026-02-04');
    p = await parse([old({ si_abs: false })], [line(D('2025-10-20'), null)], ON); check('SIF: a blank figure keeps figure and flag', p.m[0].si === 0.05 && p.m[0].si_abs === false && p.m[0].r1m === 0.01);
    p = await parse([old({ si_abs: false })], [line(D('2025-10-20'), 10)], ON, { head: 'CAGR' }); check('SIF upload with the heading "CAGR": refused, nothing changed', !p.res.ok && /yearly rate/.test(p.res.error) && p.m[0].si === 0.05 && p.m[0].r1m === undefined, p.res.error);
    { const w = sifPage([old()]), f = sifBook([line(D('2025-10-20'), 10)]); await w.REFRESH.parseSif(fileOf(f, 'SIF Monitor_30th November 2026.xlsx'), {}); check('SIF: a date in the file name is used', w.MASTER[0].si_abs === false && near(w.MASTER[0].si, rate(0.1, '2025-10-20'))); }
    { const bad = []; let n = 0; for (const nav of ['2026-11-30', '2028-02-29', '2029-02-28', '2027-01-01']) for (let k = 363; k <= 368; k++) { const inc = new Date((SB.dayNo(nav) - k) * 86400000).toISOString().slice(0, 10), q = await parse([old({ inception: inc })], [line(null, 10)], { navDate: nav }); n++; if ((q.m[0].si_abs === false) === FL.isYoung(inc, nav)) bad.push(nav + ' ' + inc); }
      check('SIF: the one-year rule is the rule of the tools, 29-Feb included', n === 24 && !bad.length, bad.join(' | ')); }
    { const f = sifBook([line(D('2025-10-20'), 10)]), out = ['UTC', 'Asia/Kolkata', 'America/New_York'].map(tz => cp.spawnSync(process.execPath, [__filename, DIR, '--tz-child', f], { encoding: 'utf8', env: Object.assign({}, process.env, { TZ: tz }) }).stdout);
      check('SIF: the same result in every time zone', new Set(out).size === 1 && JSON.parse(out[0])[0] === '2025-10-20' && near(JSON.parse(out[0])[1], rate(0.1, '2025-10-20')), out.join(' | ')); }

    // --- merge_sif_monitor.js on a copy of the sibling ---
    const LIVE = require('../lib/blocklib').locate(fs.readFileSync(SIB, 'utf8'), 'var SIF = ').value, over = LIVE.find(x => x.inception && x.si != null && x.sif_raw), aged = '2025-10-20', tool = (rows, o, extra, asOn) => { const c = path.join(TMP, 'sib.js'); fs.copyFileSync(SIB, c); const x = cp.spawnSync(process.execPath, [path.join(ROOT, 'tools', 'merge_sif_monitor.js'), sifBook(rows, o), '--as-on', asOn || '30th November 2026', '--nav-date', NAV, '--sibling', c, '--apply'].concat(extra || []), { encoding: 'utf8' }); return { code: x.status, out: x.stdout + x.stderr, same: fs.readFileSync(c, 'utf8') === fs.readFileSync(SIB, 'utf8'), rows: require('../lib/blocklib').locate(fs.readFileSync(c, 'utf8'), 'var SIF = ').value }; };
    const good = [line(D(aged), 10, over.sif_raw, over.asset_class)], refused = (t, re) => t.code === 1 && t.same && re.test(t.out);
    let t = tool(good, { dates: [NAV, '2026-12-01'] }), z = t.rows.find(x => x.name === over.name); check('tool: writes the rate an upload on the same date gives', t.code === 0 && z.si_abs === false && near(z.si, rate(0.1, aged)) && /10\.00% in 406 days since 2025-10-20 -> /.test(t.out), t.out.slice(-600));
    const sat = '28th November 2026', accepted = tool(good, null, ['--accept-nav-date', NAV], sat); check('tool: NAVs of another day than the label stop it, --accept-nav-date accepts that one day (B10)', refused(tool(good, null, null, sat), /SIF: NAVs of 2026-11-30 under the label of 2026-11-28 \(expected 2026-11-27\)/) && accepted.code === 0 && /ACCEPTED/.test(accepted.out), accepted.out.slice(-600));
    check('tool: it stops on another date at the top of the workbook', refused(tool(good, { dates: ['2026-10-29'] }), /dated 2026-10-29/)); check('tool: it stops on the heading "CAGR"', refused(tool(good, { head: 'CAGR' }), /yearly rate/));
    check('tool: it stops on Direct plan rows', refused(tool(good.concat([line(D(aged), 10, 'ZZ Other Fund(G)-Direct Plan')])), /holds Direct plans/));   // parseSif refuses first; the tool's own gate stays behind it
    check('... and the gate of the tool itself names them', SB.checkSifMonitor(SB.readSifMonitor(sifBook(good.concat([line(D(aged), 10, 'ZZ Other Fund(G)-Direct Plan')]))), NAV).fails.some(x => /1 Direct plan row/.test(x)));
    check('tool: it stops on a cell that does not fit the launch date', refused(tool(good.concat([line(D('2026-08-27'), 10, 'ZZ Other Fund-Reg(G)')])), /6 Months is filled, launched 2026-08-27/) && refused(tool([[over.sif_raw, 100, D(aged), 1, 2, null, 10, over.asset_class]]), /6 Months is blank/));
    const vote = si => [[over.sif_raw, 100, D('2026-08-28'), 1, 6, null, si, over.asset_class]]; check('tool: without a heading the young funds vote', tool(vote(6.05), { head: null }).code === 0 && refused(tool(vote(26), { head: null }), /vote does not say absolute/) && refused(tool(good, { head: null }), /0 absolute, 0 yearly/));

    // --- Excel, deck and screen, in Regular and in Direct mode ---
    const eq = (n, o) => Object.assign({ name: n, asset_class: 'Equity', product_class: 'Mutual Fund', sub_category: 'Large Cap', irr_low: 0.1, irr_high: 0.12, aum: 100, r1m: 0.01, r3m: 0.02, inception: '2020-01-01' }, o), y = eq('ZZ Young Fund-Reg(G)', { si: 0.1277, si_abs: true, inception: '2026-08-17' }), o1 = eq('ZZ Old Fund-Reg(G)', { si: 0.11, r1y: 0.1 }), N = H.ABS_SI_NOTE + ' ' + H.ABS_SI_WEIGHT_NOTE;
    W.PptxGenJS = Pptx; H.buildOverlapPng = () => null; M.push(y, o1); W.DIRECT_PERF = Object.assign({}, keepDP, { [y.name]: { si: 0.0609, si_abs: true, inception: '2025-12-16' }, [o1.name]: { si: 0.12 } });
    const xl = list => { let wb = null; const k = XLSX.writeFile; XLSX.writeFile = b => { wb = b; }; try { EX.exportXlsx(sel(list), 100, M); } finally { XLSX.writeFile = k; } return wb; };
    const grid = (wb, s) => XLSX.utils.sheet_to_json(wb.Sheets[s], { header: 1, defval: null }), cellOf = (wb, s, n, j) => wb.Sheets[s][XLSX.utils.encode_cell({ r: grid(wb, s).findIndex(x => x[0] === n), c: j })];
    const deck = async list => { await EX.exportPpt(sel(list), 100, 'Cr'); return Pptx.last.slides.map(s => ({ text: words(s), rows: s.items.filter(i => i.r).flatMap(i => i.r.map(x => x.map(c => String(c.text)))) })); }, perf = d => d.filter(s => /^Fund Performance/mi.test(s.text));
    const screen = list => { const tree = W.PerformanceTab({ selected: sel(list) }); return { rows: rowsOf(tree, []), text: flat(tree, []).join('\n') }; };
    const at = (rows, n) => rows.find(x => x[0] && x[0].startsWith(n));
    for (const [mode, list, si, date, wsi] of [['Regular', [y, o1], 0.1277, '17-Aug-2026', '11.00%'], ['Direct', H.applyPlanSelected(sel([y, o1]), 'Direct').map(s => s.fund), 0.0609, '16-Dec-2025', '12.00%']]) {
      const mark = (si * 100).toFixed(2) + '%#', wb = xl(list), c = cellOf(wb, 'Equity MF', y.name, 9), c0 = cellOf(wb, 'Equity MF', o1.name, 9), d = perf(await deck(list)), s = screen(list);
      check(`${mode}, Excel: a number with "#", its launch date, and the note under the table`, c && c.t === 'n' && c.v === si && c.z === 'General"#"' && c0.t === 'n' && !/#/.test(c0.z || '') && grid(wb, 'Equity MF').some(x => x[0] === H.ABS_SI_NOTE) && at(grid(wb, 'Equity MF'), y.name)[1] === list[0].inception, JSON.stringify(c));
      check(`${mode}, deck: "#", launch date, weighted cell and note`, d.length === 1 && at(d[0].rows, y.name).includes(mark) && at(d[0].rows, y.name)[1] === date && at(d[0].rows, 'Portfolio Weighted').includes(wsi) && !at(d[0].rows, o1.name).some(x => /#/.test(x)) && d[0].text.includes(N), JSON.stringify(d.map(x => [at(x.rows, y.name), at(x.rows, 'Portfolio Weighted')])));
      check(`${mode}, screen: "#", launch date, weighted cell and note`, at(s.rows, y.name).includes(mark) && at(s.rows, y.name)[1] === date && at(s.rows, 'Portfolio Weighted').includes(wsi) && s.text.includes(N), JSON.stringify(at(s.rows, y.name)));
    }
    { const s = screen([y]); check('a table with "#" funds only: "—" in the weighted since-inception cell', at(s.rows, 'Portfolio Weighted')[9] === '—'); }
    { const s = screen([o1]), wb = xl([o1]), d = await deck([o1]); check('no "#" in the proposal: no mark and no note on screen, in Excel and in the deck', !/#/.test(s.text) && !wb.SheetNames.slice(2, 9).some(n => JSON.stringify(grid(wb, n)).includes('#')) && !d.some(x => x.text.includes('# Since-inception'))); }
    { // every kind of table, and the four notes
      const pick = f => M.find(f), bond = pick(f => f.product_class === 'Bonds' && f.r1y != null), sif = pick(f => f.product_class === 'Hybrid SIF' && A(f)), own = pick(f => H.feeLabel(f)), tr = pick(f => f.track && f.track.si_abs), aif = pick(f => f.product_class === 'AIF' && A(f)), pms = pick(f => f.product_class === 'PMS' && A(f)), debt = Object.assign({}, eq('ZZ Debt Fund-Reg(G)', { si: 0.03, si_abs: true }), { asset_class: 'Debt', sub_category: 'Corporate Bond' }), list = [o1, bond, sif, own, tr, aif, pms, debt].filter(Boolean);
      M.push(debt); const want = [sif, tr, aif, pms, debt].filter(Boolean), tag = f => (H.perfRow(f).si * 100).toFixed(2) + '%#', all = await deck(list), d = perf(all), s = screen(list), wb = xl(list);
      check('"#" in every kind of table: SIF, labelled record, AIF, PMS, debt fund', want.length >= 4 && want.every(f => d.some(x => (at(x.rows, f.name) || []).includes(tag(f))) && at(s.rows, f.name).includes(tag(f))), want.map(f => f.name + ' ' + tag(f)).join(' | '));
      check('... and in Excel', want.every(f => wb.SheetNames.some(n => grid(wb, n).some(x => String(x[0]).startsWith(f.name)) && Object.keys(wb.Sheets[n]).some(k => wb.Sheets[n][k].z === 'General"#"' && wb.Sheets[n][k].v === H.perfRow(f).si))));
      const tables = d.map(x => ({ has: x.rows.some(q => q.some(c => /%#$/.test(c))), note: x.text.includes(N) })); check('deck: the "#" note is under every slide with a "#"', tables.some(q => q.has) && tables.every(q => !q.has || q.note));
      const four = perf(await deck([bond, sif, own, tr])), star = four.map(x => x.text.split('\n').filter(l => /^\* |^# |^Past returns of|^Records in US dollars/.test(l))); check('deck: the four notes meet without a layout warning', W.__PPTX_LAYOUT.warnings.length === 0 && ['* ', '# ', 'Past returns of', 'Records in US dollars'].every(q => four.some(x => x.text.includes(q))), JSON.stringify(star) + W.__PPTX_LAYOUT.warnings.join(' | '));
      M.splice(M.indexOf(debt), 1);
      // the note belongs to the table: a long table keeps it on every page, another table has none
      const many = Array.from({ length: 70 }, (_, i) => eq(`ZZ Long Table Fund Number ${i}-Reg(G)`, { si: 0.1, r1y: 0.1 })); many[0].si_abs = true; many.forEach(f => M.push(f)); const dl = perf(await deck(many.concat(own))), eqp = dl.filter(x => x.rows.some(q => /^ZZ Long/.test(q[0]))), oth = dl.filter(x => !x.rows.some(q => /^ZZ Long/.test(q[0])) && x.rows.some(q => q[0].startsWith(own.name)));
      check('deck: the "#" note is on every page of its table and not under another table', eqp.length > 1 && eqp.every(x => x.text.includes(N)) && oth.length > 0 && oth.every(x => !x.text.includes(N)), eqp.length + ' ' + oth.length); many.forEach(f => M.splice(M.indexOf(f), 1));
    }
    { // Master Data
      let wb = null; const k = XLSX.writeFile; XLSX.writeFile = b => { wb = b; }; try { EX.exportMaster(M); } finally { XLSX.writeFile = k; } const g = grid(wb, 'Master Data'), i = g[0].indexOf('si_abs'), j = g[0].indexOf('si'), marks = g.slice(1).filter(x => x[i] === true);
      check('Master Data: si_abs beside si, TRUE exactly where the figure is absolute', i === j + 1 && g[0].length === 32 && marks.length === M.filter(A).length && marks.length > 0 && marks.every(x => typeof x[j] === 'number'), marks.length);
    }
    M.splice(M.indexOf(y), 1); M.splice(M.indexOf(o1), 1); W.DIRECT_PERF = keepDP;
  } catch (e) { check('uploads and exports run', false, e.stack); }
  console.log(`  ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})();
