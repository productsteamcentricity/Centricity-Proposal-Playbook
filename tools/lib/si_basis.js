// The basis of the since-inception return `si` (D116 point 4, D123; KNOWN_ISSUES C66, C43, C20, A7).
//
// Mutual funds and ETFs: the MF Monitor publishes a yearly rate (CAGR) for every fund. For a fund under one year old the
// tools store the ABSOLUTE return since launch with `si_abs: true`; from one year on the yearly rate stays, without a flag.
// SIFs: the SIF Monitor publishes absolute figures. REFRESH.parseSif (Centricity_SIF_Refresh.js) stores the yearly rate with
// `si_abs: false` from one year on; this file only checks the source and the result.
//
// No stored figure is ever an input to the formula: both directions start from the monitor's own cell, so a second run
// changes nothing. Values are MASTER decimals (0.12 = 12%).
//
// Used by bake_month.js, direct_perf.js (so also rebuild_directperf.js), merge_sif_monitor.js, merge_sif_direct.js (through
// sif_direct.js) and the tests.
const XLSX = require('xlsx');
const FL = require('./fund_life');
const { isoDay } = require('./dates');

const dayNo = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 86400000; };
const median = a => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y); return s[Math.floor((s.length - 1) / 2)]; };
const pct = v => (v * 100).toFixed(2) + '%';

// The vendor annualises over calendar days / 365, with no leap-year adjustment; the launch day is not counted.
const siAbsolute = (cagr, inception, nav) => Math.pow(1 + cagr, (dayNo(nav) - dayNo(inception)) / 365) - 1;

// ---------- plausibility ----------
// The move the figure implies between launch and the start of the longest published period inside the fund's life (with no
// such period: between launch and the NAV date), in % per square root of a day. Two weeks at +45% is a source error.
// Every genuine score above 3.5 in eight monitors (Jul to Nov 2026) was a gold or silver fund, at most 8.18.
const LIMIT = { Commodity: 10, other: 3.5 };
function jumpScore(rec, abs, inception, nav) {
  let r = 0, days = dayNo(nav) - dayNo(inception);
  for (const [k, months] of [['r6m', 6], ['r3m', 3], ['r1m', 1], ['mtd', 0]]) {
    const start = FL.periodStart(nav, months);
    if (rec[k] != null && inception <= start) { r = rec[k]; days = dayNo(start) - dayNo(inception); break; }
  }
  return 100 * Math.abs(Math.log((1 + abs) / (1 + r))) / Math.sqrt(Math.max(days, 1));
}

// ---------- recorded answers (tools/data/si_checks.json) ----------
// Returned keyed by the fund's present MASTER name. An entry that matches no record or more than one (by present or earlier
// name), or is malformed, is a problem: the tool stops, so a rename can never drop an answer silently.
function resolveChecks(checks, master) {
  const by = {}, problems = [];
  const namesOf = r => [r.name, r.prev_name].concat(Array.isArray(r.prev_names) ? r.prev_names : []).filter(Boolean);
  if (!Array.isArray(checks)) return { by, problems: ['si_checks.json has no list of checks'] };
  checks.forEach((c, i) => {
    const at = `entry ${i + 1} (${c && c.fund})`;
    if (!c || typeof c.fund !== 'string' || !c.fund) { problems.push(at + ': no fund'); return; }
    if (!['blank', 'accept'].includes(c.action)) problems.push(`${at}: unknown action ${JSON.stringify(c.action)}`);
    if (!['Regular', 'Direct', 'both'].includes(c.plan) || (c.action === 'accept' && c.plan === 'both')) problems.push(`${at}: plan ${JSON.stringify(c.plan)}`);
    if (!/^D\d+$/.test(c.decision || '')) problems.push(at + ': no decision number');
    if (c.action === 'accept' && !FL.isIsoDate(c.nav)) problems.push(at + ': accept needs a real NAV date');
    const exact = master.filter(r => r.name === c.fund);
    const hit = exact.length ? exact : master.filter(r => namesOf(r).includes(c.fund));
    if (hit.length !== 1) { problems.push(`${at}: matches ${hit.length} MASTER records`); return; }
    (by[hit[0].name] = by[hit[0].name] || []).push(c);
  });
  return { by, problems };
}
// The answer for one fund and plan: a blank always, an accept only for the NAV date it names.
function checkFor(by, name, plan, nav) {
  const hits = ((by || {})[name] || []).filter(c => c.plan === plan || c.plan === 'both');
  return hits.find(c => c.action === 'blank') || hits.find(c => c.action === 'accept' && c.nav === nav);
}

// ---------- one figure, freshly read ----------
// rec.si holds the monitor's yearly rate. o = { inception, nav, assetClass, check }. Changes rec and says what was done:
// blank | none | no-date | annualised | bad | stop | converted.
function settleOne(rec, o) {
  delete rec.si_abs;
  const check = o.check;
  if (check && check.action === 'blank') { const had = rec.si; rec.si = null; return { state: 'held', had }; }
  if (rec.si == null) return { state: 'none' };
  if (!FL.isIsoDate(o.inception) || o.inception > o.nav) return { state: 'no-date' };   // the inception gates report it
  if (!FL.isYoung(o.inception, o.nav)) return { state: 'annualised' };
  const cagr = Number(rec.si);
  if (!(cagr > -1)) return { state: 'bad', cagr };
  const abs = siAbsolute(cagr, o.inception, o.nav), score = jumpScore(rec, abs, o.inception, o.nav);
  const limit = LIMIT[o.assetClass] || LIMIT.other;
  if (!isFinite(score) || (score > limit && !(check && check.action === 'accept' && check.nav === o.nav))) return { state: 'stop', cagr, abs, score, limit };
  rec.si = abs; rec.si_abs = true;
  return { state: 'converted', cagr, abs, score, look: o.assetClass === 'Commodity' && score > LIMIT.other, days: dayNo(o.nav) - dayNo(o.inception) };
}

// ---------- Regular plans ----------
// Take every stored si (and its flag) away before the page's parser runs: what is there afterwards came from this monitor.
function takeSi(master) {
  const stash = new Map();
  for (const r of master) if (FL.MF_CLASSES.has(r.product_class) && r.si != null) { stash.set(r, { si: r.si, abs: r.si_abs }); r.si = null; delete r.si_abs; }
  return stash;
}
// Settle what the monitor wrote, and put back untouched (figure and flag) what it did not (D81).
// o = { nav, checks }. keptAged: marked figures of funds now over a year old (still true). keptUnmarked: unmarked figures of
// funds under a year old (a yearly rate of an older file: blank them in si_checks.json once that is decided).
function settleMaster(master, stash, o) {
  const out = { converted: [], annualised: 0, held: [], stop: [], bad: [], keptAged: [], keptUnmarked: [], kept: 0 };
  for (const r of master) {
    if (!FL.MF_CLASSES.has(r.product_class)) continue;
    const check = checkFor(o.checks, r.name, 'Regular', o.nav);
    if (r.si != null) {
      const s = settleOne(r, { inception: r.inception, nav: o.nav, assetClass: r.asset_class, check });
      if (s.state === 'annualised') out.annualised++;
      else if (out[s.state]) out[s.state].push({ name: r.name, inception: r.inception, ...s });
      continue;
    }
    const b = stash.get(r);
    if (!b) continue;
    if (check && check.action === 'blank') { out.held.push({ name: r.name, inception: r.inception, state: 'held', had: b.si }); continue; }
    r.si = b.si; if (b.abs !== undefined) r.si_abs = b.abs;
    out.kept++;
    const young = FL.isIsoDate(r.inception) && r.inception <= o.nav && FL.isYoung(r.inception, o.nav);
    if (b.abs === true && !young) out.keptAged.push({ name: r.name, inception: r.inception, si: r.si });
    if (b.abs !== true && young) out.keptUnmarked.push({ name: r.name, inception: r.inception, si: r.si });
  }
  return out;
}

// ---------- what a workbook says about itself ----------
const num = v => { if (v == null || v === '' || v instanceof Date) return null; const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/[,%\s]/g, '')); return isFinite(n) ? n : null; };
const gridOf = ws => XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: null });
// The nearest "CAGR" / "Absolute" group heading above a column, at or left of it.
function groupHeading(a, h, col) {
  for (let i = h - 1; i >= 0; i--) for (let j = col; j >= 0; j--) {
    const v = a[i] && a[i][j];
    if (v != null && !(v instanceof Date) && /^\s*(cagr|absolute|annuali)/i.test(String(v))) return String(v).trim();
  }
  return null;
}

// MF Monitor: the group heading of every fund sheet, the rows the NAV-date tests need, and the fund sheets without one of the ten
// return columns (`gaps`: a renamed heading would read as a blank return for every fund of the sheet).
const RETURN_HEADS = ['MTD', '1 Month', '3 Months', '6 Months', '1 Year', '2 Years', '3 Years', '5 Years', '10 Years', 'SINCE INCEPTION'];
function readBasis(file) {
  const wb = XLSX.readFile(file, { cellDates: true }), heads = [], rows = new Map(), gaps = [];
  for (const sn of wb.SheetNames) {
    const ws = wb.Sheets[sn]; if (!ws || !ws['!ref']) continue;
    const a = gridOf(ws), h = a.findIndex(r => r && String(r[0] || '').trim().toLowerCase() === 'scheme name');
    if (h < 0 || h > 30) continue;
    const H = a[h].map(v => v == null ? '' : String(v).trim()), si = H.indexOf('SINCE INCEPTION'), gap = RETURN_HEADS.filter(x => !H.includes(x));
    if (gap.length) gaps.push(`"${sn.trim()}": ${gap.join(', ')}`);
    if (si < 0) continue;
    heads.push({ sheet: sn, group: groupHeading(a, h, si) });
    const nav = H.findIndex(x => /latest nav/i.test(x)), ic = H.indexOf('Inception Date');
    for (let i = h + 1; i < a.length; i++) {
      const r = a[i]; if (!r || r[0] == null) continue;
      const nm = String(r[0]).trim(); if (/^(benchmark|average)/i.test(nm)) break;
      const s = num(r[si]), inc = ic >= 0 && r[ic] instanceof Date ? isoDay(r[ic]) : null;
      if (s == null || !inc) continue;
      const rec = rows.get(nm) || rows.set(nm, { name: nm, inception: inc, cagr: s / 100, nav: null }).get(nm);
      if (rec.nav == null && nav >= 0) rec.nav = num(r[nav]);
      for (const [k, l] of [['r1m', '1 Month'], ['r3m', '3 Months'], ['r6m', '6 Months']]) { const j = H.indexOf(l), v = j < 0 ? null : num(r[j]); if (v != null) rec[k] = v / 100; }
    }
  }
  return { heads, rows: [...rows.values()], gaps };
}

// Is the source a yearly rate on this NAV date? On eight monitors the median gap is 0.001 to 0.002 bp on the right date,
// 1.2 bp or more one day out, and 110 bp or more when the source is already absolute.
const MAX_BP = 0.5, MIN_NAV = 20, MIN_PERIOD = 5;
// When the NAV test fails, the message names the day within a week of `nav` that the figures do fit: the file's real NAV date (B10).
function checkBasis(b, nav, probing) {
  const wrong = b.heads.filter(x => !/^cagr/i.test(x.group || '')), gNav = [], gPer = [];
  for (const r of b.rows) {
    if (r.inception > nav || !FL.isYoung(r.inception, nav) || !(r.cagr > -1)) continue;
    const abs = siAbsolute(r.cagr, r.inception, nav);
    if (r.nav > 0) {   // NAV since a launch price of 10, 100 or 1000, whichever is nearest
      const at = [10, 100, 1000].sort((x, y) => Math.abs(Math.log(r.nav / x)) - Math.abs(Math.log(r.nav / y)))[0];
      if (Math.abs(Math.log(r.nav / at)) < Math.log(1.6)) gNav.push(Math.abs(r.nav / at - 1 - abs) * 1e4);
    }
    for (const [k, m] of [['r1m', 1], ['r3m', 3], ['r6m', 6]]) {   // launched 0 to 4 days before a published period
      const d = dayNo(FL.periodStart(nav, m)) - dayNo(r.inception);
      if (r[k] != null && d >= 0 && d <= 4) gPer.push(Math.abs(r[k] - abs) * 1e4);
    }
  }
  const mNav = median(gNav), mPeriod = median(gPer), fails = [];
  if (!b.heads.length || wrong.length) fails.push(`the group heading above SINCE INCEPTION is not "CAGR" on ${wrong.length} of ${b.heads.length} sheet(s)`);
  if (gNav.length < MIN_NAV) fails.push(`only ${gNav.length} young funds have a NAV to test (at least ${MIN_NAV})`);
  else if (mNav > MAX_BP) {
    const day = probing ? null : [...Array(15).keys()].map(i => new Date((dayNo(nav) + i - 7) * 86400000).toISOString().slice(0, 10))
      .find(d => { const c = checkBasis(b, d, true); return c.nNav >= MIN_NAV && c.mNav <= MAX_BP; });
    fails.push(`NAV test: median gap ${mNav.toFixed(2)} bp on ${gNav.length} funds` + (day ? `; the NAVs of this file are of ${day}, not ${nav}` : ''));
  }
  if (gPer.length >= MIN_PERIOD && mPeriod > MAX_BP) fails.push(`period test: median gap ${mPeriod.toFixed(2)} bp on ${gPer.length} funds`);
  return { ok: !fails.length, fails, nNav: gNav.length, mNav, nPeriod: gPer.length, mPeriod, sheets: b.heads.length, gaps: b.gaps || [] };
}

// The lines both MF tools print. Returns true when the run must not write.
function report(plan, basis, si, say) {
  const nm = x => x.name || x.key, bp = v => v == null ? 'n/a' : v.toFixed(3) + ' bp';
  say(`  SINCE INCEPTION (D116) ${plan}: ${si.converted.length} converted to absolute, ${si.annualised} left annualised, ${si.held.length} blank by a recorded answer, ${si.kept || 0} not in this file and kept`);
  si.held.forEach(c => say(`      blank: ${nm(c)}${c.had == null ? '' : ` (the source gives ${pct(c.had)})`}`));
  si.converted.filter(c => Math.abs(c.cagr) > FL.BOUND).forEach(c => say(`      source beyond ${FL.BOUND * 100}%: ${nm(c)} ${pct(c.cagr)} -> ${pct(c.abs)} (score ${c.score.toFixed(2)})`));
  const look = si.converted.filter(c => c.look);
  say(`  LOOK Commodity funds scoring ${LIMIT.other} to ${LIMIT.Commodity} (compare each with another fund of the same metal and record it; an unexplained one is a stop): ${look.length}`);
  look.forEach(c => say(`      - ${nm(c)}: ${pct(c.abs)} in ${c.days} days since ${c.inception} (score ${c.score.toFixed(2)})`));
  say(`GATE since-inception basis and NAV date, ${plan}: ${basis.ok ? 'PASS' : '*** FAIL ' + basis.fails.join('; ')} (NAV test ${basis.nNav} funds, median ${bp(basis.mNav)}; period test ${basis.nPeriod}, ${bp(basis.mPeriod)}; ${basis.sheets} sheets)`);
  say(`GATE since-inception plausibility, ${plan}: ${si.stop.length ? '*** FAIL ' + si.stop.map(x => `${nm(x)} ${pct(x.abs)} since ${x.inception} (score ${x.score.toFixed(2)}, limit ${x.limit})`).join(' | ') + " - ask the owner, then record the answer in tools/data/si_checks.json" : 'PASS (0)'}`);
  say(`GATE since-inception source at or below -100%, ${plan}: ${si.bad.length ? '*** FAIL ' + si.bad.map(nm).join(' | ') : 'PASS (0)'}`);
  say(`GATE every fund sheet of the ${plan} Monitor has the ten return columns: ${basis.gaps.length ? '*** FAIL missing ' + basis.gaps.join(' | ') + ' - a renamed heading would blank that return for the whole sheet' : 'PASS'}`);
  return !basis.ok || basis.gaps.length > 0 || si.stop.length > 0 || si.bad.length > 0;
}

// ---------- SIF Monitor: is this the file of this plan and NAV date, with absolute figures? ----------
function readSifMonitor(file) {
  const wb = XLSX.readFile(file, { cellDates: true }), out = { heads: [], dates: [], rows: [], monthEndColumn: false };
  for (const sn of wb.SheetNames) {
    const ws = wb.Sheets[sn]; if (!ws || !ws['!ref']) continue;
    const a = gridOf(ws), h = a.findIndex((r, i) => i <= 30 && r && r.some(v => /^scheme name$/i.test(String(v == null ? '' : v).trim())));
    if (h < 0) continue;
    const H = a[h].map(v => v == null ? '' : String(v).trim()), at = re => H.findIndex(x => re.test(x));
    const c = { name: at(/^scheme name$/i), aum: at(/^aum/i), inc: at(/^inception date$/i), r1m: at(/^1 month$/i), r3m: at(/^3 months$/i), r6m: at(/^6 months$/i), si: at(/^since inception$/i), r1y: at(/^1\s*y(ea)?r$/i), r2y: at(/^2\s*y(ea)?rs?$/i), r3y: at(/^3\s*y(ea)?rs?$/i), r5y: at(/^5\s*y(ea)?rs?$/i), me: at(/^month end$/i) };
    if (c.si < 0) continue;
    if (c.me >= 0) out.monthEndColumn = true;
    out.heads.push(groupHeading(a, h, c.si));
    for (let i = 0; i < h; i++) for (const v of a[i] || []) if (v instanceof Date && !isNaN(v)) out.dates.push(isoDay(v));
    for (let i = h + 1; i < a.length; i++) {
      const r = a[i] || [], nm = r[c.name] == null ? '' : String(r[c.name]).trim();
      const inc = c.inc >= 0 && r[c.inc] instanceof Date ? isoDay(r[c.inc]) : null;
      if (!nm || nm.length > 120 || (inc == null && (c.aum < 0 || num(r[c.aum]) == null))) continue;   // headings, index rows, prose
      const rec = { name: nm, inception: inc, monthEnd: c.me >= 0 && r[c.me] instanceof Date ? isoDay(r[c.me]) : null }; for (const k of ['r1m', 'r3m', 'r6m', 'si']) { const v = c[k] < 0 ? null : num(r[c[k]]); rec[k] = v == null ? null : v / 100; }
      for (const [k] of SIF_LONGER) if (c[k] >= 0) { const v = num(r[c[k]]); rec[k] = v == null ? null : v / 100; }   // no column: no key
      out.rows.push(rec);
    }
  }
  return out;
}
const SIF_PERIODS = [['r1m', 1, '1 Month'], ['r3m', 3, '3 Months'], ['r6m', 6, '6 Months']];
const SIF_LONGER = [['r1y', 12, '1 Year'], ['r2y', 24, '2 Years'], ['r3y', 36, '3 Years'], ['r5y', 60, '5 Years']];   // no monitor has them yet (C166)
// Every problem stops the run. Nothing here sees a NAV date that is wrong by a few days.
// plan: 'Regular' (the default: merge_sif_monitor.js) or 'Direct' (merge_sif_direct.js, D130): every row must be of that plan.
function checkSifMonitor(m, nav, plan) {
  plan = plan || 'Regular';
  const isDirect = r => /\bdirect\b/i.test(r.name), direct = m.rows.filter(isDirect), notDirect = m.rows.filter(r => !isDirect(r)), cells = [], votes = { absolute: 0, yearly: 0 };
  for (const r of m.rows) {
    if (!r.inception) continue;
    for (const [k, n, label] of SIF_PERIODS.concat(SIF_LONGER.filter(p => p[0] in r))) {
      const start = FL.periodStart(nav, n), due = r.inception <= start;
      if ((r[k] != null) !== due) cells.push(`${r.name}: ${label} is ${r[k] == null ? 'blank' : 'filled'}, launched ${r.inception}`);
      // launched 0 to 7 days before the period: is the figure nearer to the period's return as it stands, or as a yearly rate?
      const d = dayNo(start) - dayNo(r.inception);
      if (n < 12 && r[k] != null && r.si != null && r.si > -1 && d >= 0 && d <= 7) votes[Math.abs(r.si - r[k]) <= Math.abs(siAbsolute(r.si, r.inception, nav) - r[k]) ? 'absolute' : 'yearly']++;
    }
  }
  const named = m.heads.filter(Boolean), fails = [];
  if (!m.heads.length || !m.rows.length) fails.push('no sheet with scheme rows and a SINCE INCEPTION column');
  if (named.some(g => !/^absolute/i.test(g))) fails.push(`the group heading above SINCE INCEPTION is "${named.find(g => !/^absolute/i.test(g))}", not "Absolute"`);
  else if (!named.length && (votes.yearly || !votes.absolute)) fails.push(`no group heading, and the vote does not say absolute (${votes.absolute} absolute, ${votes.yearly} yearly)`);
  if (plan === 'Direct') { if (notDirect.length) fails.push(`${notDirect.length} row(s) that are not Direct plans: this is not the Direct file (${notDirect.slice(0, 2).map(r => r.name).join(' | ')})`); }
  else if (direct.length) fails.push(`${direct.length} Direct plan row(s): this is not the Regular file (${direct.slice(0, 2).map(r => r.name).join(' | ')})`);
  if (m.dates.length && !m.dates.includes(nav)) fails.push(`the workbook is dated ${[...new Set(m.dates)].join(' and ')}, not ${nav}`);
  if (cells.length) fails.push(`${cells.length} return cell(s) do not fit the launch date on ${nav}: ${cells.slice(0, 6).join(' | ')}`);
  return { ok: !fails.length, fails, cells, votes, heading: named[0] || null };
}

module.exports = { siAbsolute, jumpScore, LIMIT, resolveChecks, checkFor, settleOne, takeSi, settleMaster, groupHeading, readBasis, checkBasis,
  MAX_BP, MIN_NAV, MIN_PERIOD, report, readSifMonitor, checkSifMonitor, dayNo };
