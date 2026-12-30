// The young-fund rule of the monthly MF bake (TASK-067; owner decision D94).
//
// D94:  a return for a period longer than the fund's life is cleared. The Monitor itself leaves such
//       cells blank; the old values come from the page parser's non-null merge (a blank cell never
//       overwrites a stored value, D81), e.g. a Regular plan renamed from its older Direct plan (C20).
// The since-inception return `si` is not cleared here (D103 is superseded by D116 point 4): for a fund
// younger than one year the tools store the absolute return instead, tools/lib/si_basis.js. BOUND (3.0 =
// 300%) is the limit of the +-300% gates.
//
// Date rule. For an ISO NAV date Y-M-D, the start of an N-month period is month M-N (across years),
// on day min(D, last day of that month); `mtd` starts on the last day of the month before M.
// A non-null field is cleared when inception > start (ISO strings compare as dates); an inception
// equal to the start is kept. A fund is "young" when inception > start(12).
//
// Values are MASTER decimals (0.12 = 12%); nothing here rescales a value (CLAUDE.md rule 4).
// Used by tools/bake_month.js (MASTER) and tools/lib/direct_perf.js (DIRECT_PERF).

// The MASTER product classes the MF Monitor refreshes ('Mutual Funds' is the deliberate plural of
// the Global / International records, CLAUDE.md rule 8).
const MF_CLASSES = new Set(['Mutual Fund', 'Mutual Funds', 'ETF', 'Index Fund']);
const BOUND = 3.0;
const PERIODS = [['mtd', 0], ['r1m', 1], ['r3m', 3], ['r6m', 6], ['r1y', 12], ['r2y', 24],
  ['r3y', 36], ['r5y', 60], ['r10y', 120]];
const RETURN_KEYS = PERIODS.map(p => p[0]).concat(['si']);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
  'September', 'October', 'November', 'December'];

const pad = n => String(n).padStart(2, '0');
const iso = (y, m, d) => y + '-' + pad(m) + '-' + pad(d);
const daysInMonth = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();   // m is 1-12

// A real calendar date written YYYY-MM-DD (2026-02-30 and 2026-11-2 are not).
function isIsoDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  return m >= 1 && m <= 12 && d >= 1 && d <= daysInMonth(y, m);
}

// Start of the period that ends on navIso. months = 0 means month-to-date.
function periodStart(navIso, months) {
  if (!isIsoDate(navIso)) throw new Error(`NAV date "${navIso}" is not a YYYY-MM-DD date`);
  const [y, m, d] = navIso.split('-').map(Number);
  if (months === 0) return m === 1 ? iso(y - 1, 12, 31) : iso(y, m - 1, daysInMonth(y, m - 1));
  const t = y * 12 + (m - 1) - months;
  const ty = Math.floor(t / 12), tm = t % 12 + 1;
  return iso(ty, tm, Math.min(d, daysInMonth(ty, tm)));
}

// "30th September 2026" -> "2026-09-30"; null when the label is not a real date in that style.
function asOnToIso(label) {
  const m = /^([1-9]|[12][0-9]|3[01])(st|nd|rd|th) ([A-Z][a-z]+) (20[0-9]{2})$/.exec(String(label || '').trim());
  if (!m) return null;
  const mo = MONTHS.indexOf(m[3]) + 1;
  if (!mo) return null;
  const out = iso(+m[4], mo, +m[1]);
  return isIsoDate(out) ? out : null;
}

const dayNumber = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 86400000; };

// A NAV date must be a real date within maxDays of the as-on date (D91, D99: the label is the month
// end, the NAV date the last working day on or before it, or 2-Nov for October 2026). Returns an
// error message, or null when the date is acceptable.
function checkNavDate(navIso, asOnIso, maxDays = 7) {
  if (!isIsoDate(navIso)) return `"${navIso}" is not a real date written YYYY-MM-DD`;
  if (!isIsoDate(asOnIso)) return `the as-on date "${asOnIso}" is not a real date`;
  const gap = dayNumber(navIso) - dayNumber(asOnIso);
  if (Math.abs(gap) > maxDays) return `${navIso} is ${Math.abs(gap)} days from the as-on date ${asOnIso} (at most ${maxDays})`;
  return null;
}

// D91: the label is the calendar date asked for, the NAV date that day or, on a weekend, the Friday before it. Any other pair
// (a holiday, or an export of another day as in October 2026, D99) is for the owner. Returns what is wrong, or null.
function labelIssue(navIso, asOnIso) {
  const day = (dayNumber(asOnIso) + 4) % 7, want = dayNumber(asOnIso) - (day === 6 ? 1 : day === 0 ? 2 : 0);   // 0 = Sunday
  if (navIso === asOnIso || dayNumber(navIso) === want) return null;
  return `NAVs of ${navIso} under the label of ${asOnIso} (expected ${new Date(want * 86400000).toISOString().slice(0, 10)}): ask the owner (B10, D91)`;
}

// The gate line for one or more monitors. accept: the one other date the owner accepted (--accept-nav-date). True = stop.
function labelGate(monitors, asOnIso, accept, say) {
  const off = monitors.map(([what, nav]) => [what, nav, labelIssue(nav, asOnIso)]).filter(x => x[2]), open = off.filter(x => x[1] !== accept);
  say('GATE NAV date is the date of the label: ' + (open.length ? '*** FAIL ' + open.map(x => x[0] + ': ' + x[2]).join(' | ')
    : off.length ? 'ACCEPTED (--accept-nav-date ' + accept + ': ' + off.map(x => x[0]).join(', ') + ')' : 'PASS'));
  return open.length > 0;
}

function isYoung(inception, navIso) { return inception > periodStart(navIso, 12); }

// The fields of `rec` the rule clears (the record is not changed). Both dates must be ISO dates.
function lifeClears(rec, inception, navIso) {
  if (!isIsoDate(inception)) throw new Error(`inception "${inception}" is not a YYYY-MM-DD date`);
  if (!isIsoDate(navIso)) throw new Error(`NAV date "${navIso}" is not a YYYY-MM-DD date`);
  const out = [];
  for (const [k, months] of PERIODS) if (rec[k] != null && inception > periodStart(navIso, months)) out.push(k);
  return out;
}

// The page's parser never overwrites a figure with a blank cell (D81), so an older month's return would stand under the new date.
// As in the page's upload (D144): a fund for which this Monitor gives any return keeps only what it gives; a fund for which it gives
// none keeps all its figures. takeReturns runs before the parser, settleReturns after it and before si_basis.js settles `si`;
// siStash is what SB.takeSi took. Returns the figures dropped, and the names of the funds that keep older figures.
const PERIOD_KEYS = PERIODS.map(p => p[0]);
function takeReturns(master) {
  const stash = new Map();
  for (const r of master) if (MF_CLASSES.has(r.product_class)) {
    const had = PERIOD_KEYS.filter(k => r[k] != null).map(k => [k, r[k]]);
    if (had.length) { stash.set(r, had); for (const [k] of had) r[k] = null; }
  }
  return stash;
}
function settleReturns(master, stash, siStash) {
  const dropped = [], kept = [];
  for (const r of master) {
    if (!MF_CLASSES.has(r.product_class)) continue;
    const had = stash.get(r) || [];
    if (!RETURN_KEYS.some(k => r[k] != null)) { if (had.length || siStash.has(r)) kept.push(r.name); for (const [k, v] of had) r[k] = v; continue; }
    for (const [k, v] of had) if (r[k] == null) dropped.push({ name: r.name, field: k, value: v });
    const si = siStash.get(r);
    if (si && r.si == null) { dropped.push({ name: r.name, field: 'si', value: si.si }); siStash.delete(r); }
  }
  return { dropped, kept };
}

const hasReturn = rec => RETURN_KEYS.some(k => rec[k] != null);
const outlierKeys = rec => RETURN_KEYS.filter(k => rec[k] != null && Math.abs(Number(rec[k])) > BOUND);

module.exports = {
  MF_CLASSES, BOUND, PERIODS, RETURN_KEYS, takeReturns, settleReturns,
  isIsoDate, periodStart, asOnToIso, checkNavDate, labelIssue, labelGate, isYoung, lifeClears, hasReturn, outlierKeys,
};
