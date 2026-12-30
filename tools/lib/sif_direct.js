// Direct plans of SIFs (D130, TASK-102): the pure part of tools/merge_sif_direct.js, so the tests call the same code.
//
// The store `var SIF_DIRECT` in Centricity_SIF_Refresh.js is keyed by the page SIF name (the SIF row's `name`) and holds,
// per SIF, only r1m / r3m / r6m / si (MASTER decimals, 0.12 = 12%) and si_abs, and r1y / r2y / r3y / r5y once the SIF's Regular
// row has that period (C155, C166: without the key the page would show the Regular figure). An explicit null is "no figure": the page
// shows a dash in Direct mode (owner, 15-Dec-2026). No AUM, launch date, expense or 1D/1W: the Regular AUM and launch date
// show in both views. The sibling copies the store into window.DIRECT_PERF on every load; H.toDirect does the rest.
//
// Name join: Direct "<X>(G)-Direct Plan" and Regular "<X>-Reg(G)" on the base <X>, against the page row's `sif_raw`.
// Nothing is guessed: a base that is not exactly one row on each side is reported.
const SB = require('./si_basis');
const FL = require('./fund_life');
const XLSX = require('xlsx');

const PERIODS = [['r1m', 1, '1M'], ['r3m', 3, '3M'], ['r6m', 6, '6M'], ['si', null, 'SI']];
const KEYS = ['r1m', 'r3m', 'r6m', 'si'];
// In an entry only where the Regular row has a figure. Over one year the desk's monitors give a yearly rate, so the pair band is one year's.
const LONGER = [['r1y', 12, '1Y'], ['r2y', 12, '2Y'], ['r3y', 12, '3Y'], ['r5y', 12, '5Y']], LONG_KEYS = LONGER.map(p => p[0]);
const LOW_PP = -0.05, BASE_PP = 0.05;   // the pair band: [-0.05 pp, +0.05 pp + k pp per year of the period]

const squash = s => String(s == null ? '' : s).trim().replace(/\s+/g, ' ').toLowerCase();
const DIRECT_RE = /\s*\(G\)\s*-\s*Direct Plan\s*$/i, REGULAR_RE = /\s*-\s*Reg\s*\(G\)\s*$/i;
// The base of a scheme name, or null when the name does not end in the plan's own suffix.
function baseOf(name, plan) {
  const re = plan === 'Direct' ? DIRECT_RE : REGULAR_RE, s = String(name == null ? '' : name);
  return re.test(s) ? squash(s.replace(re, '')) : null;
}

// The benchmark rows below "Category : BenchMark": name -> the numbers of the row, in column order. The sheet name is not
// part of the key (it differs between the two files); a name seen twice with other numbers is kept as a conflict.
function readBenchmarks(file) {
  const wb = XLSX.readFile(file, { cellDates: true }), out = {};
  for (const sn of wb.SheetNames) {
    const a = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, raw: true, defval: null });
    const at = a.findIndex(r => r && /^\s*category\s*:\s*bench\s*mark/i.test(String(r[0] || '')));
    if (at < 0) continue;
    for (let i = at + 1; i < a.length; i++) {
      const r = a[i] || [], nm = r[0] == null ? '' : String(r[0]).trim();
      if (!nm || nm.length > 120 || /^category\s*:/i.test(nm)) continue;
      const nums = r.slice(1).map(v => (typeof v === 'number' && isFinite(v)) ? v : null);
      if (!nums.some(v => v != null)) continue;
      if (nm in out && JSON.stringify(out[nm]) !== JSON.stringify(nums)) out[nm + ' (conflicting second row)'] = nums;
      else out[nm] = nums;
    }
  }
  return out;
}
// Trailing empty cells are not data: a file with more columns to the right (the 15-Dec-2026 Direct file adds Asset Type,
// Class Name and Sub Category) gives longer rows of the same values (TASK-110, C160). Values are still compared exactly.
const trimRow = r => { const o = r.slice(); while (o.length && o[o.length - 1] == null) o.pop(); return o; };
function sameBenchmarks(a, b) {
  const ka = Object.keys(a).sort(), kb = Object.keys(b).sort(), diff = [];
  if (!ka.length) diff.push('the Direct file has no benchmark rows');
  if (!kb.length) diff.push('the Regular file has no benchmark rows');
  for (const k of new Set(ka.concat(kb))) {
    if (!(k in a) || !(k in b)) { diff.push(`${k}: only in the ${k in a ? 'Direct' : 'Regular'} file`); continue; }
    if (JSON.stringify(trimRow(a[k])) !== JSON.stringify(trimRow(b[k]))) diff.push(`${k}: ${JSON.stringify(a[k])} vs ${JSON.stringify(b[k])}`);
  }
  return diff;
}

// The page's Regular figure, absolute (si of a SIF one year old or more is stored as a yearly rate, si_abs false).
function pageAbs(p, k, nav) {
  if (p[k] == null) return null;
  return k === 'si' && p.si_abs === false ? SB.siAbsolute(p.si, p.inception, nav) : p[k];
}
// The figure the store keeps for an absolute since-inception figure: the same rule as the sibling's settleSi (D123).
function settle(abs, inception, nav) {
  if (abs == null) return { si: null };
  if (!FL.isIsoDate(inception) || inception > nav || FL.isYoung(inception, nav) || !(abs > -1)) return { si: abs, si_abs: true };
  return { si: Math.pow(1 + abs, 365 / (SB.dayNo(nav) - SB.dayNo(inception))) - 1, si_abs: false };
}

// page: the SIF rows; direct, regular: readSifMonitor(...).rows. Returns the join and what did not join.
function join(page, direct, regular) {
  const index = (rows, plan) => {
    const m = new Map(), bad = [];
    for (const r of rows) { const b = baseOf(r.name, plan); if (b == null) { bad.push(r.name); continue; } (m.get(b) || m.set(b, []).get(b)).push(r); }
    return { m, bad };
  };
  const D = index(direct, 'Direct'), R = index(regular, 'Regular'), pairs = [], problems = [], used = new Set();
  D.bad.forEach(n => problems.push(`Direct file row without "(G)-Direct Plan": ${n}`));
  R.bad.forEach(n => problems.push(`Regular file row without "-Reg(G)": ${n}`));
  const pageBase = new Map();
  for (const p of page) {
    const b = baseOf(p.sif_raw, 'Regular');
    if (b == null) { problems.push(`page SIF without a "-Reg(G)" sif_raw: ${p.name}`); continue; }
    if (pageBase.has(b)) { problems.push(`two page SIFs share the base "${b}": ${pageBase.get(b)} | ${p.name}`); continue; }
    pageBase.set(b, p.name);
    const d = D.m.get(b) || [], r = R.m.get(b) || [];
    if (d.length > 1) problems.push(`${d.length} Direct rows for ${p.name}`);
    if (r.length > 1) problems.push(`${r.length} Regular rows for ${p.name}`);
    used.add(b);
    pairs.push({ page: p, d: d.length === 1 ? d[0] : null, r: r.length === 1 ? r[0] : null });
  }
  const directOnly = [...D.m.keys()].filter(b => !used.has(b)).map(b => D.m.get(b)[0].name);
  const regularOnly = [...R.m.keys()].filter(b => !used.has(b)).map(b => R.m.get(b)[0].name);
  return { pairs, problems, directOnly, regularOnly };
}

// Regular file = the page, figure by figure (one Regular basis for the page and the pair test). A page SIF with no Regular
// figure where the file has one is listed apart (`pageBlank`): its Direct figure is held (no Regular figure to test it on).
function regularBasis(pairs, nav) {
  const differ = [], pageBlank = [];
  for (const x of pairs) {
    if (!x.r) continue;
    for (const k of KEYS.concat(LONG_KEYS)) {
      const pv = pageAbs(x.page, k, nav), rv = x.r[k];
      if (pv == null && rv == null) continue;
      if (pv == null) { pageBlank.push(`${x.page.name} ${k}`); continue; }
      if (rv == null || Math.abs(pv - rv) > 1e-9) differ.push(`${x.page.name} ${k}: page ${pv} file ${rv}`);
    }
  }
  return { differ, pageBlank };
}

// Month End in the desk's SIF files is the AUM (Corpus) date, not the return date (D133): a Direct row whose Month End is not
// the NAV date is only reported (informational), never held or nulled.
const staleDirect = (x, nav) => !!x.d && x.d.monthEnd !== nav;

// The pair test (the owner's own test): Direct minus Regular, absolute, before settle, SI over the page's launch date.
// Band (D130): [-0.05 pp, +0.05 pp + k x years x (1 + the Regular return of the period)]: the fee gap compounds on the fund's value.
// Every page SIF and period gets a line (a period of a year or more only where there is a figure). state: pass | FAIL | no Direct | no Regular | none.
function pairTable(pairs, nav, k) {
  const out = [];
  for (const x of pairs) for (const [key, months, label] of PERIODS.concat(LONGER)) {
    if (LONG_KEYS.includes(key) && x.page[key] == null && !(x.d && x.d[key] != null)) continue;
    const years = months ? months / 12 : (SB.dayNo(nav) - SB.dayNo(x.page.inception)) / 365;
    const reg = pageAbs(x.page, key, nav), dir = x.d ? x.d[key] : null;
    const hi = BASE_PP + k * years * (1 + (reg == null ? 0 : reg)), line = { name: x.page.name, period: label, key, years, reg, dir, lo: LOW_PP, hi, diff: null };
    if (reg == null && dir == null) line.state = 'none';
    else if (reg == null) line.state = 'no Regular';
    else if (dir == null) line.state = 'no Direct';
    else { line.diff = (dir - reg) * 100; line.state = line.diff >= LOW_PP - 1e-9 && line.diff <= hi + 1e-9 ? 'pass' : 'FAIL'; }
    out.push(line);
  }
  return out;
}

// The store: every page SIF has an entry. A figure only where the page has the Regular figure and the Direct file has one, and
// (D133: the Direct row's Month End is not tested.)
function buildStore(pairs, nav) {
  const store = {};
  for (const x of pairs) {
    const e = {};
    for (const k of ['r1m', 'r3m', 'r6m'].concat(LONG_KEYS.filter(k => x.page[k] != null))) e[k] = x.d && x.d[k] != null && pageAbs(x.page, k, nav) != null ? x.d[k] : null;
    Object.assign(e, settle(x.d && x.d.si != null && pageAbs(x.page, 'si', nav) != null ? x.d.si : null, x.page.inception, nav));
    store[x.page.name] = e;
  }
  return store;
}
// --clear: an all-null entry for every page SIF, so Direct mode shows a dash and never last month's figure.
function clearStore(page) {
  const store = {};
  for (const p of page) store[p.name] = Object.fromEntries(KEYS.concat(LONG_KEYS.filter(k => p[k] != null)).map(k => [k, null]));
  return store;
}
// Is a store well formed? Returns a list of problems.
function checkStore(store, page) {
  const names = new Map(page.map(p => [p.name, p])), out = [];
  for (const [n, e] of Object.entries(store)) {
    if (!names.has(n)) out.push(`key is not a SIF row name: ${n}`);
    const extra = Object.keys(e).filter(k => !KEYS.includes(k) && !LONG_KEYS.includes(k) && k !== 'si_abs');
    if (extra.length) out.push(`${n}: fields other than returns and si_abs: ${extra.join(',')}`);
    for (const k of LONG_KEYS) if (!(k in e) && (names.get(n) || {})[k] != null) out.push(`${n}: the Regular row has ${k}, the Direct entry does not (Direct mode would show the Regular figure)`);
    for (const k of KEYS.concat(LONG_KEYS.filter(k => k in e))) if (!(k in e) || (e[k] !== null && !(typeof e[k] === 'number' && isFinite(e[k]) && Math.abs(e[k]) <= 3))) out.push(`${n}: ${k} = ${e[k]}`);
    if (e.si == null ? 'si_abs' in e : typeof e.si_abs !== 'boolean') out.push(`${n}: si_abs ${e.si_abs} with si ${e.si}`);
  }
  for (const n of names.keys()) if (!(n in store)) out.push(`page SIF without an entry: ${n}`);
  return out;
}

module.exports = { PERIODS, KEYS, LONG_KEYS, LOW_PP, BASE_PP, staleDirect, baseOf, readBenchmarks, sameBenchmarks, pageAbs, settle, join, regularBasis, pairTable, buildStore, clearStore, checkStore };
