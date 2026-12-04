// tools/debt_ytm_bands.js (TASK-091A): every check stops and passes, every refusal gives its own reason, and a failed write is restored.
// Made-up funds, fund houses and monitors on the code of the real page; nothing in site/ is written.
//   node tools/test/debt_ytm_bands.test.js [another copy of the tool]
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const XLSX = require('xlsx');
const B = require('../lib/blocklib');

const ROOT = path.join(__dirname, '..', '..'), SITE = path.join(ROOT, 'site');
const T = require(process.argv[2] ? path.resolve(process.argv[2]) : '../debt_ytm_bands.js');
const MAP = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'data', 'debt_ytm_map.json'), 'utf8'));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'debt-ytm-')), IRR = 'Centricity_IRR_Offshore.js';
const SIX = ['index.html', 'Centricity_ExtraSlides.js', 'Centricity_PMS_AIF_Terms.js', 'Centricity_June_Refresh.js', IRR, 'Centricity_SIF_Refresh.js'];
let passed = 0, failed = 0, seq = 0;
const check = (name, ok, detail) => { if (ok) passed++; else { failed++; console.log(`  FAIL ${name}${detail ? ' - ' + String(detail).slice(0, 300) : ''}`); } };
const clone = x => JSON.parse(JSON.stringify(x)), sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const shaBoth = d => sha(path.join(d, 'index.html')) + sha(path.join(d, IRR));
const tmp = n => path.join(TMP, `${++seq}_${n}`);

// ---------- made-up funds ----------
const HOUSES = ['Aster', 'Birch', 'Cedar', 'Dahlia', 'Elm', 'Fern', 'Grove', 'Hazel', 'Iris', 'Juniper'];
const SHEETS = [   // sheet, sub-category, category, this month's average (in the middle of its range, but for Low Duration)
  ['Overnight Fund', 'Overnight', 'Overnight', 5.75], ['Liquid', 'Liquid', 'Liquid', 6.75], ['Ultra Short Duration', 'Ultra Short Duration', 'Ultra Short Term', 7.25],
  ['Low Duration', 'Low Duration', 'Low Duration', 7.545], ['Money Market', 'Money Market', 'Money Market', 7.5], ['Short Duration', 'Short Duration', 'Short Term', 7.75],
  ['Banking and PSU Fund', 'Banking & PSU', 'Banking and PSU', 7.75], ['Corporate Bond', 'Corporate Bond', 'Corporate Bond', 7.75], ['Dynamic Bond', 'Dynamic Bond', 'Dynamic Bond', 7.5],
  ['Floating Rate', 'Floating Rate', 'Floating Rate', 8], ['Credit Risk Fund', 'Credit Risk', 'Credit Risk', 8.75], ['Medium Duration', 'Medium Duration', 'Medium Term', 8.25],
  ['Long Duration', 'Long Duration', 'Long Term', 7.75], ['Short & Mid Term', 'Short & Mid Term', 'Government Securities', 7.25]];
const FUNDS = [];
SHEETS.forEach(([sheet, sub, cat, base]) => HOUSES.forEach((h, i) => FUNDS.push({ name: `${h} ${sub} Fund-Reg(G)`, sheet, sub, cat, ytm: +(base - 0.545 + i / 100).toFixed(4), mat: sheet === 'Overnight Fund' ? null : 1 + i / 10 })));
HOUSES.forEach((h, i) => [2029, 2030, 2031, 2032].forEach((y, k) => FUNDS.push({ name: `${h} Nifty SDL Jun ${y} Index Fund-Reg(G)`, sheet: 'Debt', sub: 'Gilt', cat: 'Index Funds - FI', ytm: 6.9 + (i + k) / 100, end: Date.UTC(y, 5, 30) / 86400000 })));
const EXCLUDED = T.readExcluded(fs.readFileSync(path.join(SITE, 'index.html'), 'utf8'));
const dayNo = iso => Date.parse(iso + 'T00:00:00Z') / 86400000;

// A monitor: figures `step` above those of two months ago, portfolios of `head`. edit(row) changes or drops (false) a row.
const HEAD = { p2: '2026-08-31', p1: '2026-09-30', now: '2026-10-31' }, STEP = { p2: 0, p1: 0.1, now: 0.5 };
const rowsOf = k => FUNDS.map(f => ({ name: f.name, sheet: f.sheet, ytm: +(f.ytm + STEP[k]).toFixed(4), mat: f.end ? (f.end - dayNo(HEAD[k])) / 365 : f.mat == null ? (k === 'now' ? 3 : 1) / 365 : f.mat + STEP[k], dur: 1 + STEP[k] }));
function monitor(rows, head, file) {
  const wb = XLSX.utils.book_new(), by = {};
  rows.forEach(r => (by[r.sheet] = by[r.sheet] || []).push(r));
  for (const s in by) {
    const a = Array.from({ length: 11 }, () => []).concat([['Scheme Name', dayNo(head) + 25569, '1 Month', 'YTM (%)', 'Average Maturity Years', 'Modified Duration Years']]);
    by[s].forEach(r => a.push([r.name, 100, 0.5, r.ytm, r.mat, r.dur]));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(a.concat([['BenchMark']])), s);
  }
  const p = path.join(TMP, file || `${++seq}_monitor.xlsx`);
  XLSX.writeFile(wb, p);
  return p;
}
const R0 = { p2: rowsOf('p2'), p1: rowsOf('p1'), now: rowsOf('now') };
const M = { p2: monitor(R0.p2, HEAD.p2, 'two months ago.xlsx'), p1: monitor(R0.p1, HEAD.p1, 'last month.xlsx'), now: monitor(R0.now, HEAD.now, 'this month.xlsx') };
const altered = (fn, k, head) => monitor(clone(R0[k || 'now']).filter(r => fn(r) !== false), head || HEAD[k || 'now']);

// A page: the real code, the made-up funds, and the YTMs that the bake of `rows` would have stored.
const bandOf = {};   // the ranges of last month: the rule on last month's figures
Object.keys(MAP.taxonomy.categories).forEach(c => { const q = Math.floor(FUNDS.filter(f => f.cat === c).reduce((a, f, i, L) => a + (f.ytm + STEP.p1) / L.length, 0) / 0.25 + 0.5); bandOf[c] = [(q - 1) / 400, (q + 1) / 400]; });
const HTML = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8'), IRRTEXT = fs.readFileSync(path.join(SITE, IRR), 'utf8');
const LEAN = B.spliceBlocks(HTML, ['EQUITY_ANALYTICS', 'HYBRID_ANALYTICS', 'DEBT_ANALYTICS', 'DIRECT_PERF'].map(n => ({ prefix: `window.${n} = `, value: {} })));
function page(rows, perf, ytmDate, fn) {
  const ytm = new Map(rows.map(r => [r.name, r.ytm])), irr = {};
  const master = FUNDS.map((f, i) => {
    const r = { name: f.name, asset_class: 'Debt', product_class: 'Mutual Fund', sub_category: f.sub, irr_low: 0.05, irr_high: 0.055, aum: 100, ytm: ytm.get(f.name) == null ? null : ytm.get(f.name) / 100 };
    if (i % 20) irr[f.name] = bandOf[f.cat].slice(); else [r.irr_low, r.irr_high] = bandOf[f.cat];   // one in 20 has no entry in var IRR
    return r;
  }).concat(EXCLUDED.map(n => ({ name: n, asset_class: 'Debt', product_class: 'Mutual Fund', sub_category: 'Gilt', irr_low: 0.09, irr_high: 0.11, aum: 1, ytm: null })));
  const P = { master, irr, html: LEAN };
  if (fn) fn(P);
  const d = tmp('site');
  fs.mkdirSync(d);
  SIX.forEach(f => fs.copyFileSync(path.join(SITE, f), path.join(d, f)));
  fs.writeFileSync(path.join(d, 'index.html'), B.setDataDate(B.setDataDate(B.spliceBlocks(P.html, [{ prefix: 'window.MASTER = ', value: P.master }]), 'performance', perf), 'debtYtm', ytmDate));
  fs.writeFileSync(path.join(d, IRR), B.spliceBlocks(IRRTEXT, [{ prefix: 'var IRR = ', value: P.irr }]));
  return d;
}
const PREV = page(R0.p1, '31st October 2026', '30th September 2026'), NOW = (rows, fn) => page(rows || R0.now, '30th November 2026', '30th September 2026', fn), GOOD = NOW();
const mapFile = fn => { const m = clone(MAP); m.oneMonth = null; Object.values(m.settings).forEach(s => { s.decision = 'D117'; }); if (fn) fn(m); const p = tmp('map.json'); fs.writeFileSync(p, JSON.stringify(m)); return p; };
const MAP0 = mapFile(), PENDING = clone(MAP);
Object.values(PENDING.settings).forEach(s => { s.decision = 'pending, D124'; });   // whatever the committed file says today

async function run(o, env) {
  const a = Object.assign({ site: GOOD, monitor: M.now, 'as-on': '30th November 2026', 'nav-date': '2026-11-30', 'ytm-as-on': '31st October 2026', 'prev-site': PREV, map: MAP0, out: tmp('out'), 'prev-monitor': [M.p1, M.p2] }, o), args = [];
  for (const k in a) { if (k === 'more' || a[k] == null) continue; for (const v of [].concat(a[k])) args.push('--' + k, v); }
  const out = [], keep = [console.log, console.error], s0 = fs.existsSync(path.join(a.site, 'index.html')) ? shaBoth(a.site) : '';
  console.log = console.error = (...x) => out.push(x.join(' '));
  let code; try { code = await T.main(args.concat(a.more || []), env); } catch (e) { code = e.exit || 'crash: ' + e.stack; } finally { [console.log, console.error] = keep; }
  const text = out.join('\n');
  return { code, text, dir: a.out, site: a.site, same: !s0 || shaBoth(a.site) === s0, stops: (text.match(/CHECK \w [^\n]*?: \*\*\* STOP/g) || []).map(s => s[6]).join('') };
}
const shows = r => `exit ${r.code}, stops ${r.stops || 'none'}: ` + (r.text.match(/[^\n]*\*\*\*[^\n]*/) || [r.text.slice(-200)])[0];
const stops = async (name, letters, re, o) => { const r = await run(Object.assign({ more: ['--apply'] }, o)); check(name, r.code === 1 && r.same && r.stops === letters && re.test(r.text), shows(r)); };
const table = r => (r.text.match(/^ {2}.* \| \d+ of \d+ \| .*$/gm) || []).join();
const passes = async (name, re, o) => { const r = await run(o); check(name, r.code === 0 && r.same && !r.stops && re.test(r.text), shows(r)); return r; };
const refuses = async (name, re, o, env) => { const r = await run(Object.assign({ more: ['--apply'] }, o), env); check(name, r.code === 2 && r.same && re.test(r.text) && !fs.existsSync(r.dir), shows(r)); };
const is = (sub, house) => r => r.name === `${house} ${sub} Fund-Reg(G)`, low = h => is('Low Duration', h);
// the same edit in the monitor and on the page baked from it
const both = (fn, pageFn) => { const rows = clone(R0.now).filter(r => fn(r) !== false); return { monitor: monitor(rows, HEAD.now), site: NOW(rows, pageFn) }; };

(async () => {
  // ---------- the calculation ----------
  const band = L => T.bandFor(L.map(v => ({ u: Math.round(v * 1e4), w: 1 })), 'simple-regular').band.map(q => q / 4).join('-');
  [[7.1249, '6.75-7.25'], [7.125, '7-7.5'], [7.375, '7.25-7.75'], [7.625, '7.5-8'], [7.875, '7.75-8.25'], [7.8749, '7.5-8']].forEach(([v, want]) => check(`${v} gives ${want}`, band([v]) === want, band([v])));
  { let x = 7, bad = 0; const rnd = () => (x = (x * 16807) % 2147483647) / 2147483647;   // whole units against plain arithmetic, away from the ties
    for (let i = 0; i < 2000; i++) { const L = Array.from({ length: 3 + i % 30 }, () => +(5 + 4 * rnd()).toFixed(4)), m = L.reduce((a, v) => a + v, 0) / L.length * 4, f = m - Math.floor(m); if (Math.abs(f - 0.5) > 1e-6 && band(L) !== [Math.floor(m + 0.5) - 1, Math.floor(m + 0.5) + 1].map(q => q / 4).join('-')) bad++; }
    check('2,000 random averages', !bad, bad); }
  check('weighted by AUM', T.bandFor([{ u: 70000, w: 300 }, { u: 80000, w: 100 }, { u: 90000, w: null }], 'aum-weighted').mean === 72500);
  { let bad = 0; for (let q = 32; q <= 240; q++) if (Math.round(q / 400 * 400) !== q || JSON.parse(JSON.stringify(q / 400)) !== q / 400) bad++; check('every range end from 8 to 60 quarters survives', !bad); }
  { const P = T.readMap(JSON.stringify(PENDING), new Set(['D121'])), at = (name, sub, base) => T.assign({ name, sub_category: sub }, P, base || '2026-11-30');
    check('3 months from the target: Overnight, not in an average', at('X Nifty SDL Feb 2027 Index Fund', 'Gilt').cat === 'Overnight' && at('X Nifty SDL Feb 2027 Index Fund', 'Gilt').feed === 0);
    check('4 months: Index Funds', at('X Nifty SDL Mar 2027 Index Fund', 'Gilt').cat === 'Index Funds - FI');
    check('a 1D Rate ETF is Overnight', at('X Nifty 1D Rate Liquid ETF', 'Debt ETF').cat === 'Overnight');
    check('secondary sub-categories take the range, not the average', at('X Fund', 'Gilt 10Y').cat === 'Government Securities' && at('X Fund', 'Gilt 10Y').feed === 2 && at('X Fund', 'Medium to Long Duration').cat === 'Long Term');
    check('pending settings are not decided, D121 is', P.undecided.length === 17 && !P.undecided.includes('oneMonth') && !P.bad.length, P.undecided.join()); }
  for (const k in T.ALLOWED) {
    const a = T.ALLOWED[k], text = typeof a[0] === 'string', rd = v => { const m = clone(MAP); if (v === undefined) delete m.settings[k]; else m.settings[k].value = v; return T.readMap(JSON.stringify(m), new Set()).bad.join(); };
    check(`setting ${k}: allowed, refused and missing values`, !rd(a[0]) && !rd(a[1]) && rd(text ? 'other' : a[1] + 100).includes(k) && rd(undefined).includes('missing setting ' + k));
  }

  // ---------- the real page: every sub-category has a category (no fund count is pinned) ----------
  { const W = T.loadPage(SITE).W, P = T.readMap(JSON.stringify(MAP), new Set()), subs = new Set(W.MASTER.filter(f => W.H.isDebtMutualFund(f)).map(f => f.sub_category));
    check('site/: every sub-category of a debt fund is in the settings file', [...subs].every(s => P.catOf[s]), [...subs].filter(s => !P.catOf[s]).join());
    check('site/: no unknown sub-category in the settings file', Object.keys(P.catOf).every(s => W.MASTER.some(f => f.asset_class === 'Debt' && f.sub_category === s)), Object.keys(P.catOf).filter(s => !subs.has(s)).join());
    check('site/: the exclusion list can be read', EXCLUDED && EXCLUDED.length > 0); }

  // ---------- a normal month ----------
  const dry = await passes('dry run: no stop, nothing written', /\[dry run\]/, {});
  const bookOf = d => XLSX.readFile(path.join(d, fs.readdirSync(d).find(f => /xlsx$/.test(f))));
  check('the workbook has the 15 categories and no folder name', (() => { const w = bookOf(dry.dir), t = w.SheetNames.map(s => XLSX.utils.sheet_to_csv(w.Sheets[s])).join(); return Object.keys(MAP.taxonomy.categories).every(c => t.includes(c)) && !t.includes(path.basename(TMP)); })());
  { const s = NOW(), out = tmp('out'), a = { site: s, out, more: ['--apply'] }, before = T.loadPage(s).W.MASTER, r = await run(a), P = T.loadPage(s), L = P.W.MASTER;
    check('apply writes', r.code === 0 && /WROTE \d+ range/.test(r.text) && !P.errs.length, shows(r));
    const want = {}; Object.keys(MAP.taxonomy.categories).forEach(c => { const F = FUNDS.filter(f => f.cat === c), q = Math.floor(F.reduce((x, f) => x + Math.round((f.ytm + STEP.now) * 1e4), 0) / F.length / 2500 + 0.5); want[c] = [(q - 1) / 400, (q + 1) / 400]; });
    const by = new Map(L.map(f => [f.name, f]));
    check('every fund has the range of its category', FUNDS.every(f => by.get(f.name).irr_low === want[f.cat][0] && by.get(f.name).irr_high === want[f.cat][1]));
    const names = new Set(FUNDS.map(f => f.name)), strip = f => { const x = Object.assign({}, f); if (names.has(f.name)) { delete x.irr_low; delete x.irr_high; } return x; };
    check('nothing else changes', JSON.stringify(before.map(strip)) === JSON.stringify(L.map(strip)));
    check('the footnote date', P.W.DATA_DATES.debtYtm === '31st October 2026' && P.W.DATA_DATES.performance === '30th November 2026');
    const s1 = shaBoth(s), r2 = await run(a);
    check('a second run changes nothing, keeps the first workbook and shows the same moves', r2.code === 0 && /nothing to change/.test(r2.text) && shaBoth(s) === s1 && fs.readdirSync(out).filter(f => /xlsx$/.test(f)).length === 2 && table(r) === table(r2), shows(r2)); }
  for (const f of [IRR, 'index.html']) {
    const s = NOW(), s0 = shaBoth(s), r = await run({ site: s, more: ['--apply'] }, { FAIL_AT: f });
    check('a failed write at ' + f + ' is restored', r.code === 3 && shaBoth(s) === s0 && /Both files are restored/.test(r.text) && fs.readdirSync(r.dir).some(x => /_FAILED_/.test(x)), shows(r));
  }
  { const b = both(r => { if (low('Aster')(r)) r.ytm = null; }, P => { P.master[0].prev_name = 'An earlier name'; }), r = await passes('a blank YTM feeds no average; the fund takes its range', /Low Duration \| 9 of 10/, b); check('... and is listed', /1 without a YTM/.test(r.text)); }

  // ---------- each check stops ----------
  await stops('A, E: a YTM outside 1-20%', 'AE', /Juniper Credit Risk Fund-Reg\(G\) 20\.50%/, both(r => { if (is('Credit Risk', 'Juniper')(r)) r.ytm = 20.5; }));
  await stops('B: too few funds', 'B', /Low Duration: 2(?! of)/, Object.assign(both(r => { if (/Low Duration/.test(r.name) && !/Aster|Birch/.test(r.name)) r.ytm = null; })));
  await stops('B: under 80% have a YTM', 'B', /Low Duration: 7 of 10/, both(r => { if (/(Aster|Birch|Cedar) Low Duration/.test(r.name)) r.ytm = null; }));
  const was = (k, pick) => { const m = new Map(R0[k].map(r => [r.name, r])); return r => { if (pick(r)) r.ytm = m.get(r.name).ytm; }; };
  await stops('C: 30% of a category unchanged since last month', 'C', /Liquid: 3 of 10 as in last month/, both(was('p1', r => /(Aster|Birch|Cedar) Liquid/.test(r.name))));
  await stops('C: ... or since two months ago', 'C', /Liquid: 3 of 10 as in two months ago/, both(was('p2', r => /(Aster|Birch|Cedar) Liquid/.test(r.name))));
  await passes('C: 20% is a report', /Liquid: 2 of 10 YTMs unchanged/, both(was('p1', r => /(Aster|Birch) Liquid/.test(r.name))));
  await stops('D: two ranges in one category', 'D', /Liquid: /, { site: NOW(null, P => { P.irr['Birch Liquid Fund-Reg(G)'] = [0.07, 0.075]; }) });
  const jump = both(r => { if (/Credit Risk/.test(r.name)) r.ytm += 1; });
  await stops('E: a category moves by more than 1.00', 'E', /Credit Risk 8\.00-8\.50 to 9\.50-10\.00/, jump);
  await passes('E: accepted with the exact range', /OVERRIDE ACCEPTED by D121: Credit Risk/, Object.assign({ 'accept-band-move': 'Credit Risk=9.50-10.00@D121' }, jump));
  await stops('E, O: accepted with another range', 'EO', /releases nothing/, Object.assign({ 'accept-band-move': 'Credit Risk=9.25-9.75@D121' }, jump));
  await stops('F: a fund changes category without a reason', 'F', /Birch Liquid Fund-Reg\(G\): Liquid to Low Duration/, both(r => { if (is('Liquid', 'Birch')(r)) r.sheet = 'Low Duration'; }, P => { P.master.find(is('Liquid', 'Birch')).sub_category = 'Low Duration'; P.irr['Birch Liquid Fund-Reg(G)'] = bandOf.Liquid; }));
  const added = name => { const row = { name, sheet: 'Liquid', ytm: 6.75, mat: 1, dur: 1 }, rows = clone(R0.now).concat(row); return { monitor: monitor(rows, HEAD.now), site: NOW(rows, P => P.master.push({ name, asset_class: 'Debt', product_class: 'Mutual Fund', sub_category: 'Liquid', irr_low: 0.0675, irr_high: 0.0725, aum: 1, ytm: 0.0675 })) }; };
  await stops('G: a new fund with a warning word', 'G', /Kale Gold Plus Liquid/, added('Kale Gold Plus Liquid Fund-Reg(G)'));
  await passes('G: approved by name', /new debt funds: Kale Gold/, Object.assign({ map: mapFile(m => m.approvedNew.push({ fund: 'Kale Gold Plus Liquid Fund-Reg(G)', decision: 'D121' })) }, added('Kale Gold Plus Liquid Fund-Reg(G)')));
  await passes('G: a new fund without one is a report', /new debt funds: Kale Liquid/, added('Kale Liquid Fund-Reg(G)'));
  const renamed = to => both(r => { if (r.name === 'Aster Nifty SDL Jun 2029 Index Fund-Reg(G)') r.name = to; }, P => { const f = P.master.find(r => r.name === 'Aster Nifty SDL Jun 2029 Index Fund-Reg(G)'); f.prev_name = f.name; f.name = to; f.ytm = 0.074; f.irr_low = bandOf['Index Funds - FI'][0]; f.irr_high = bandOf['Index Funds - FI'][1]; });
  await stops('H: a fund has reached its target month', 'H', /Nov 2026 Index Fund-Reg\(G\): target month reached/, renamed('Aster Nifty SDL Nov 2026 Index Fund-Reg(G)'));
  await stops('H: a target month that cannot be read', 'H', /2029 Index Fund-Reg\(G\): the target month cannot be read/, renamed('Aster Nifty SDL 2029 Index Fund-Reg(G)'));
  await stops('H, B: a sub-category without a category', 'HB', /no category for the sub-category "Liquid"/, { map: mapFile(m => { m.taxonomy.categories.Liquid = ['Elsewhere']; }) });
  await stops('I: a name twice', 'I', /a name appears twice/, { site: NOW(null, P => P.master.push(clone(P.master[1]))) });
  await stops('J: a listed name without a record', 'J', /matches 0 debt records/, { site: NOW(null, P => { P.master = P.master.filter(r => r.name !== EXCLUDED[0]); }) });
  await passes('J: a listed fund that was renamed', /CHECK J [^\n]*PASS/, { site: NOW(null, P => { const f = P.master.find(r => r.name === EXCLUDED[0]); f.prev_name = f.name; f.name = 'Renamed Plan'; }) });
  await stops('K: the page was baked from another file', 'K', /baked from another file/, { monitor: altered(r => { if (low('Aster')(r)) r.ytm += 0.01; }) });
  await stops('K: a NAV date that is not a month-end', 'K', /not a month-end monitor/, { 'nav-date': '2026-11-20' });
  await stops('K: a monitor fund without a record', 'K', /1 monitor fund\(s\) are not in MASTER/, { monitor: monitor(clone(R0.now).concat({ name: 'Kale Liquid Fund-Reg(G)', sheet: 'Liquid', ytm: 6.7, mat: 1, dur: 1 }), HEAD.now) });
  await stops('L: another date than the heading', 'L', /AUM heading of the debt sheets says/, { 'ytm-as-on': '30th November 2026' });
  await stops('L, M: the heading jumps two months', 'LM', /the heading jumps 2 months/, { 'prev-monitor': [altered(() => {}, 'p1', '2026-08-31'), altered(() => {}, 'p2', '2026-07-31')] });
  await stops('L: overnight funds contradict the date', 'L', /cannot mature before Monday/, both(r => { if (r.sheet === 'Overnight Fund') r.mat = 1 / 365; }));
  { const f = both(r => { const m = /^(Aster|Birch) Nifty SDL/.test(r.name); if (m) r.mat += 30 / 365; }); await stops('M: 20% of the target-date funds are a month old', 'M', /8 of 40 target-date funds \(20%\)/, f); }
  await stops('P: the last monitor is not behind the previous page', 'P', /of \d+ YTMs equal/, { 'prev-monitor': [altered(r => { r.ytm += 0.01; }, 'p1'), M.p2] });
  await stops('O: an override that releases nothing', 'O', /releases nothing/, { 'accept-old-house': 'Low Duration=7.25-7.75@D121:Birch' });

  // ---------- S and N: a fund house that did not update (Birch), and one that decides nothing (Cedar) ----------
  // Low Duration: the other funds yield 0.11 more here, so that its average stands just above a step without the old figures and below it with them.
  const OLD = new Map(R0.p1.map(r => [r.name, r])), stuck = h => r => r.name.startsWith(h + ' ') && r.sheet !== 'Debt', edit = houses => r => {
    if (houses.some(h => stuck(h)(r))) { const o = OLD.get(r.name); r.ytm = o.ytm; r.mat = o.mat; r.dur = o.dur; } else if (r.sheet === 'Low Duration') r.ytm = +(r.ytm + 0.11).toFixed(4);
  };
  const S1 = both(edit(['Birch'])), S2 = both(edit(['Birch', 'Cedar']));
  await stops('S: a house that did not update changes a range', 'S', /Low Duration: 7\.25-7\.75 with Birch, 7\.50-8\.00 without/, S1);
  await passes('S: accepted with range, decision and house', /OVERRIDE ACCEPTED by D121: Low Duration/, Object.assign({ 'accept-old-house': 'Low Duration=7.25-7.75@D121:Birch' }, S1));
  await stops('S, O: accepted for another house', 'SO', /releases nothing/, Object.assign({ 'accept-old-house': 'Low Duration=7.25-7.75@D121:Cedar' }, S1));
  await stops('S and others: too few funds can be compared', 'PMCS', /only \d+ of \d+ funds could be compared/, { 'prev-monitor': [altered(r => +r.ytm.toFixed(2) * 100 % 2 < 1, 'p1'), altered(r => +r.ytm.toFixed(2) * 100 % 2 < 1, 'p2')] });

  const direct = (fn, file) => monitor(clone(R0.now).filter(r => r.ytm != null).map(r => Object.assign(r, { name: r.name.replace('-Reg(G)', '(G)-Direct Plan') })).flatMap(r => fn && fn(r) || [r]), HEAD.now, file);
  const D1 = direct(), one = (over, file) => mapFile(m => { m.oneMonth = Object.assign({ ytmDate: '2026-10-31', decision: 'D121', direct: { house: 'Birch', sha256: sha(file || D1) }, leaveOut: ['Cedar'], ranges: { 'Low Duration': '7.50-8.00' } }, over); });
  const N = (over, d, o) => Object.assign({ map: one(over, d), 'direct-monitor': d || D1 }, S2, o);
  { const r = await passes('N: Birch from the Direct monitor, Cedar left out', /OVERRIDE FOR 2026-10-31 ONLY, by D121: Birch: YTMs of the Direct monitor/, N());
    const w = bookOf(r.dir), t = XLSX.utils.sheet_to_json(w.Sheets['This month only'], { header: 1 }), L = t.find(x => x[0] === 'Low Duration');
    const mean = (pick) => { const v = FUNDS.filter(f => f.cat === 'Low Duration').map(pick).filter(x => x != null); return +(v.reduce((a, x) => a + x, 0) / v.length).toFixed(4); }, house = f => f.name.split(' ')[0];
    check('N: the averages, recalculated by hand', L && L[5] === mean(f => house(f) === 'Cedar' ? null : f.ytm + 0.5 + (house(f) === 'Birch' ? 0 : 0.11)) && L[3] === mean(f => /Birch|Cedar/.test(f.name) ? null : f.ytm + 0.61) && L[6] === '7.50-8.00' && L[2] === '7.25-7.75', JSON.stringify(L));
    check('N: the stored YTM is not touched, the left-out fund still takes the range', /\d+ ranges: /.test(r.text) && XLSX.utils.sheet_to_json(w.Sheets.Funds, { header: 1 }).some(x => x[0] === 'Cedar Low Duration Fund-Reg(G)' && x[3] === 'no' && x[6] === '7.50-8.00')); }
  await refuses('N: another file', /is not the file of the "oneMonth" answer/, N({ direct: { house: 'Birch', sha256: 'a'.repeat(64) } }));
  { const d = direct(r => r.name === 'Birch Low Duration Fund(G)-Direct Plan' ? [Object.assign({}, r, { ytm: null })] : null); await stops('N: no row in the Direct monitor', 'N', /Birch Low Duration Fund-Reg\(G\) has 0 rows/, N({ ranges: { 'Low Duration': '7.25-7.75' } }, d)); }
  { const d = direct(r => r.name === 'Birch Liquid Fund(G)-Direct Plan' ? [r, Object.assign({}, r, { name: 'Birch Liquid Fund-Direct Plan' })] : null); await stops('N: two rows in the Direct monitor', 'N', /Birch Liquid Fund-Reg\(G\) has 2 rows/, N({}, d)); }
  await stops('N: a house that did update', 'N', /Elm did update in this monitor/, N({ leaveOut: ['Cedar', 'Elm'] }));
  await stops('N: another range than the owner was told', 'N', /Low Duration is 7\.50-8\.00, the answer says 7\.75-8\.25/, N({ ranges: { 'Low Duration': '7.75-8.25' } }));
  await stops('N: a range that changes and is not in the answer', 'N', /Low Duration is 7\.50-8\.00, the answer says 7\.25-7\.75/, N({ ranges: {} }));
  await stops('N: the answer of another month is not used', 'S', /the "oneMonth" answer is for 2026-09-30 and is not used/, Object.assign({}, S2, { map: one({ ytmDate: '2026-09-30' }) }));
  await refuses('N: the Direct monitor without an answer', /has no "oneMonth" answer/, { 'direct-monitor': D1 });
  await refuses('N: the answer without the Direct monitor', /needs --direct-monitor/, Object.assign({}, S2, { map: one({}) }));

  // ---------- --range-monitor: this step was skipped last month, and both monitors have the same heading ----------
  const sameHead = altered(() => {}, 'p1', HEAD.now), prevSkip = { 'prev-monitor': [sameHead, M.p2] };
  await stops('L: no new month of data', 'L', /no new month of data/, prevSkip);
  await passes('--range-monitor releases it', /OVERRIDE --range-monitor/, Object.assign({ 'range-monitor': M.p1b = altered(() => {}, 'p2', '2026-09-30') }, prevSkip));
  await refuses('--range-monitor in a normal month', /only for a last monitor with the same heading/, { 'range-monitor': M.p2 });

  // ---------- refused before any check ----------
  { const w = XLSX.readFile(M.p1), again = tmp('saved again.xlsx'); XLSX.utils.book_append_sheet(w, XLSX.utils.aoa_to_sheet([['a note']]), 'Note'); XLSX.writeFile(w, again);
    await refuses('a saved-again copy: other bytes, the same figures', /the same monitor is given twice/, { 'prev-monitor': [M.p1, again] }); }
  await refuses('an unknown flag', /unknown flag --html/, { html: 'x' });
  await refuses('a flag twice', /--monitor is given twice/, { monitor: [M.now, M.now] });
  await refuses('a missing flag', /--nav-date is required/, { 'nav-date': null });
  await refuses('a decision that does not exist', /D9999 is not in docs\/DECISIONS\.md/, { 'accept-band-move': 'Liquid=6.50-7.00@D9999' });
  await refuses('--out inside site/', /--out is inside site\//, { out: path.join(GOOD, 'x') });
  await refuses('--out in the repository', /outside monthly-updates/, { out: path.join(ROOT, 'docs', 'x') });
  await refuses('--map with --apply on the page of a repository', /--map is for tests/, { site: SITE });
  await refuses('pending settings with --apply on the page of a repository', /these settings have no decision/, { site: SITE, map: null }, { SETTINGS: JSON.stringify(PENDING) });
  await refuses('a wrong setting', /setting coverage: 3 is not between/, { map: mapFile(m => { m.settings.coverage.value = 3; }) });
  await refuses('a page without getAMC', /has no getAMC/, { site: NOW(null, P => { P.html = P.html.replace('window.getAMC = function', 'window.getAMCx = function'); }) });

  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(`${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.log('  FAIL ' + e.stack); console.log('crashed'); process.exit(1); });
