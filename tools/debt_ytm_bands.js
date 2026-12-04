// MONTHLY: the debt mutual funds' indicative ranges from the month's category average YTM, and the footnote's date (TASK-091A; D117, D118).
//
// Which funds: those for which the page itself says H.isDebtMutualFund. This month's YTM: only what the page's own MF parser reads
// from the Regular monitor now (the stored values are emptied first). Range = the plain mean of the feeding funds, rounded half-up
// to 0.25, plus and minus 0.25. Written to `var IRR` (Centricity_IRR_Offshore.js), to MASTER for the funds that have no entry there,
// and to DATA_DATES.debtYtm. Settings, the category map and approved new funds: tools/data/debt_ytm_map.json.
//
//   node tools/debt_ytm_bands.js
//     --monitor <Regular monitor.xlsx>       this month's file, the one that was baked
//     --as-on "<performance label>"          "30th November 2026"
//     --nav-date YYYY-MM-DD                  the NAV date given to the bake
//     --ytm-as-on "<label>"                  the month-end the YTMs belong to; the footnote prints it
//     --prev-site <dir>                      the backup of site/ taken before this month's bake
//     --prev-monitor <xlsx>                  the last monitor; give the flag a second time for the one before it
//     [--site <dir>]                         default: site/ beside tools/
//     [--out <dir>]                          default: _review/debt_ytm_<month> beside the monitor
//     [--compare <json>]                     the owner's averages: {"asOn": "<label>", "averages": {"<category>": 6.69, ...}}
//     [--apply]                              write; the default is a dry run
//     [--direct-monitor <xlsx>]              only with the part "oneMonth" of the settings file, for the month it names (D121)
//   Overrides. Each one makes the refresh High risk:
//     [--range-monitor <xlsx>]               only when the last monitor has the same heading date as this one, because this step was
//                                            skipped: the monitor that set the ranges on the page
//     [--accept-old-house "<category>=<low>-<high>@<decision>:<house>[,<house>]"]    may be repeated
//     [--accept-band-move "<category>=<low>-<high>@<decision>"]                      may be repeated
//   For tests only: [--map <json>]           another settings file; refused with --apply on a page in a repository
//
// Exit 0 ok; 1 a check stopped the run; 2 bad input, settings, or a page that does not run; 3 the write failed (restored).
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const XLSX = require('xlsx');
const B = require('./lib/blocklib');
const FL = require('./lib/fund_life');

const IRR_FILE = 'Centricity_IRR_Offshore.js';
const SIX = ['index.html', 'Centricity_ExtraSlides.js', 'Centricity_PMS_AIF_Terms.js', 'Centricity_June_Refresh.js', IRR_FILE, 'Centricity_SIF_Refresh.js'];
const HOUSE_MIN_FUNDS = 3, HOUSE_SHARE = 0.5;   // a fund house did not update: 3 or more funds, at least half of them unchanged
const DAY = 86400000;
const MONTHS = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
const MONTH_YEAR = /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?[\s-]*(20\d\d)\b/i;

const dayNo = iso => Date.parse(iso + 'T00:00:00Z') / DAY;
const isoOf = n => new Date(n * DAY).toISOString().slice(0, 10);
const monthNo = iso => +iso.slice(0, 4) * 12 + +iso.slice(5, 7);
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const median = a => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null; };
const namesOf = r => [r.name, r.prev_name].concat(Array.isArray(r.prev_names) ? r.prev_names : []).filter(Boolean);
const bandOf = r => r.irr_low == null || r.irr_high == null ? null : [Math.round(r.irr_low * 400), Math.round(r.irr_high * 400)];   // in quarters of a percent
const show = b => (b[0] / 4).toFixed(2) + '-' + (b[1] / 4).toFixed(2);
const pct4 = u => (u / 1e4).toFixed(4), pct2 = u => (u / 1e4).toFixed(2);   // u: units of 0.0001 %
const sign2 = v => (v < 0 ? '-' : '+') + Math.abs(v).toFixed(2);
const USAGE = 'Usage: node tools/debt_ytm_bands.js --monitor <xlsx> --as-on "30th November 2026" --nav-date YYYY-MM-DD --ytm-as-on "31st October 2026" --prev-site <dir> --prev-monitor <xlsx> [--prev-monitor <xlsx>] [--direct-monitor <xlsx>] [--site <dir>] [--out <dir>] [--compare <json>] [--apply]   (overrides: tools/README.md)';
const die = (code, message) => { console.error('*** ' + message + (code === 2 ? '\n' + USAGE : '')); throw Object.assign(new Error(message), { exit: code }); };
const inRepo = d => { for (let p = path.resolve(d); ; p = path.dirname(p)) { if (fs.existsSync(path.join(p, '.git'))) return p; if (path.dirname(p) === p) return null; } };

// ---------- decisions and settings ----------
function readDecisions(file) {
  if (!fs.existsSync(file)) return new Set();
  return new Set([...fs.readFileSync(file, 'utf8').matchAll(/^\|\s*(D\d+)\s*\|/gm)].map(m => m[1]));
}
const ALLOWED = {
  Q1_monitor: ['month-end', 'any'], Q2_average: ['simple-regular', 'aum-weighted'], Q3_feed: ['primary', 'all'], Q4_minFunds: [1, 50],
  Q5_crisilFs: ['month', 'keep'], Q5_threeMonth: ['month', 'keep'], Q6_threeMonthFrom: ['performance', 'ytm'], Q6_targetReached: ['stop', 'overnight'],
  Q7_stopMove: [0.25, 2], Q7_reportMove: [0.25, 2], Q8_newFunds: ['approve', 'list'],
  coverage: [0.5, 1], staleStop: [0.05, 0.9], staleReport: [0.01, 0.9], matchedMin: [0.5, 1], oldPortfolioStop: [0.02, 0.9], oldPortfolioReport: [0.01, 0.9]
};
function readMap(text, decisions) {
  const bad = [], S = {}, catOf = {};
  let m; try { m = JSON.parse(text); } catch (e) { return { bad: ['the settings file cannot be read: ' + e.message] }; }
  for (const k of Object.keys(m)) if (!['_about', 'settings', 'taxonomy', 'approvedNew', 'oneMonth'].includes(k)) bad.push('unknown part ' + k);
  const st = m.settings || {}, T = m.taxonomy || {}, approved = Array.isArray(m.approvedNew) ? m.approvedNew : [];
  for (const k of Object.keys(st)) if (!ALLOWED[k]) bad.push('unknown setting ' + k);
  for (const [k, a] of Object.entries(ALLOWED)) {
    if (!st[k] || st[k].value === undefined) { bad.push('missing setting ' + k); continue; }
    const v = st[k].value, text1 = typeof a[0] === 'string';
    const ok = text1 ? a.includes(v) : typeof v === 'number' && v >= a[0] && v <= a[1];
    if (!ok) bad.push(`setting ${k}: ${JSON.stringify(v)} is not ${text1 ? 'one of ' + a.join(', ') : 'between ' + a.join(' and ')}`);
    S[k] = v;
  }
  if (!T.categories || !T.secondary || !T.nameRules || !T.warningWords || !T.houses) bad.push('the taxonomy part is incomplete');
  for (const c in T.categories || {}) for (const s of T.categories[c]) { if (catOf[s]) bad.push('sub-category twice: ' + s); catOf[s] = c; }
  for (const s of T.secondary || []) if (!catOf[s]) bad.push('secondary sub-category not in the map: ' + s);
  for (const r of T.nameRules || []) if (!(T.categories || {})[r.category]) bad.push('name rule with unknown category ' + r.category);
  for (const h of T.houses || []) if (!h.pattern || !h.house || /[,:@=]/.test(h.house)) bad.push('a fund house rule without a usable name');
  const patterns = (T.nameRules || []).concat(T.houses || []).map(r => r.pattern).concat(T.warningWords || []);
  for (const p of patterns) { try { new RegExp(p); } catch (e) { bad.push('not a pattern: ' + p); } }
  if (!Array.isArray(m.approvedNew)) bad.push('approvedNew is not a list');
  for (const a of approved) if (!a || !a.fund) bad.push('an approved fund without a name');
  const one = m.oneMonth || null;   // one month's answer about fund houses that did not update (D121); null in a normal month
  if (one && !(FL.isIsoDate(one.ytmDate) && one.ranges && Object.keys(one.ranges).every(c => (T.categories || {})[c]) && Array.isArray(one.leaveOut) && (!one.direct || (one.direct.house && /^[0-9a-f]{64}$/.test(one.direct.sha256))))) bad.push('oneMonth needs ytmDate, decision, direct {house, sha256} or null, leaveOut [houses] and ranges {category: "low-high"}');
  const known = x => !!x && decisions.has(x.decision);
  const undecided = Object.keys(st).filter(k => !known(st[k])).concat(approved.filter(a => !known(a)).map(a => a && a.fund), one && !known(one) ? ['oneMonth'] : []);
  return { bad, S, T, catOf, approved: new Set(approved.map(a => a && a.fund)), one, undecided };
}

// ---------- categories and averages ----------
const passive = n => /\b(Index|ETF|BHARAT Bond)\b/i.test(n);
function monthsTo(name, baseIso) {   // null: no target date; NaN: a year without a readable month
  const m = name.match(MONTH_YEAR);
  return m ? +m[2] * 12 + MONTHS.indexOf(m[1].toLowerCase().slice(0, 3)) + 1 - monthNo(baseIso) : /\b20[23]\d\b/.test(name) ? NaN : null;
}
function assign(r, P, baseIso) {
  for (const q of P.T.nameRules) if (new RegExp(q.pattern, 'i').test(r.name)) return { cat: q.category, feed: 0, why: q.why };
  const t = passive(r.name) ? monthsTo(r.name, baseIso) : null;
  if (t !== null && isNaN(t)) return { bad: 'the target month cannot be read' };
  if (t !== null && t <= 0) return P.S.Q6_targetReached === 'stop' ? { bad: 'target month reached' } : { cat: 'Overnight', feed: 0, why: 'target month reached' };
  if (t !== null && t <= 3) return { cat: 'Overnight', feed: 0, why: 'within 3 months of its target', keep: P.S.Q5_threeMonth === 'keep' };
  const cat = P.catOf[r.sub_category];
  if (!cat) return { bad: 'no category for the sub-category ' + JSON.stringify(r.sub_category) };
  const keep = P.S.Q5_crisilFs === 'keep' && /CRISIL.?IBX.*Financial Services.*Months/i.test(r.name);
  return { cat, feed: P.T.secondary.includes(r.sub_category) ? 2 : 1, why: '', keep };
}
// use: [{u: YTM in units of 0.0001 %, w: AUM}]
function bandFor(use, how) {
  let q, mean;
  if (how === 'aum-weighted') {
    const t = use.filter(x => x.w > 0);
    mean = t.reduce((a, x) => a + x.w * x.u, 0) / t.reduce((a, x) => a + x.w, 0);
    q = Math.floor(mean / 2500 + 0.5);
  } else {   // whole units, ties go up
    const s = use.reduce((a, x) => a + x.u, 0);
    mean = s / use.length;
    q = Math.floor((2 * s + 2500 * use.length) / (5000 * use.length));
  }
  return { mean, band: [q - 1, q + 1] };
}
// By how much the funds in `set` must move together before the range changes, upwards and downwards (in percent points).
function needed(use, inSet, how) {
  const w = x => how === 'aum-weighted' ? (x.w > 0 ? x.w : 0) : 1, q = bandFor(use, how).band[0] + 1;
  const all = use.reduce((a, x) => a + w(x), 0), part = use.filter(inSet).reduce((a, x) => a + w(x), 0), sum = use.reduce((a, x) => a + w(x) * x.u, 0);
  return part ? { up: ((q + 0.5) * 2500 * all - sum) / part / 1e4, down: ((q - 0.5) * 2500 * all - sum) / part / 1e4 } : { up: Infinity, down: -Infinity };
}

// ---------- the monitor's own columns (for the checks of the data only, never for a range) ----------
function monitorInfo(file) {
  const buf = fs.readFileSync(file), wb = XLSX.read(buf), rows = new Map(), heads = {}, cells = [];
  let dec = 0;
  for (const sheet of wb.SheetNames) {
    const a = XLSX.utils.sheet_to_json(wb.Sheets[sheet], { header: 1, raw: true, defval: null });
    const i = a.findIndex(r => r && String(r[0] || '').trim() === 'Scheme Name');
    if (i < 0) continue;
    const H = a[i].map(v => String(v == null ? '' : v).trim());
    const y = H.indexOf('YTM (%)'), m = H.indexOf('Average Maturity Years'), d = H.indexOf('Modified Duration Years');
    if (y < 0) continue;   // a debt sheet = one with a YTM column
    cells.push(sheet, a.slice(i).map(r => (r || []).map(v => typeof v === 'number' ? +v.toPrecision(9) : v == null ? null : String(v).trim()).join('|')).join('\n'));
    if (typeof a[i][1] === 'number') { const h = isoOf(Math.round(a[i][1]) - 25569); heads[h] = (heads[h] || 0) + 1; }
    const num = (r, c) => c >= 0 && typeof r[c] === 'number' ? r[c] : null;
    for (const r of a.slice(i + 1)) {
      const n = String(r && r[0] || '').trim();
      if (!n) continue;
      if (/^(benchmark|average)/i.test(n)) break;
      const ytm = num(r, y);
      if (ytm != null && Math.abs(ytm * 1e4 - Math.round(ytm * 1e4)) > 1e-6) dec++;
      if (!rows.has(n)) rows.set(n, { sheet, ytm, mat: num(r, m), dur: num(r, d) });
    }
  }
  const h = Object.keys(heads);
  return { rows, head: h.length === 1 ? h[0] : null, heads, dec, hash: sha(buf), content: sha(cells.join('\n')), file: path.basename(file) };
}
const rowOf = (info, names) => { const k = names.find(n => info.rows.has(n)); return k ? info.rows.get(k) : null; };
const sameYtm = (a, b) => a.ytm != null && b.ytm != null && Math.abs(a.ytm - b.ytm) < 5e-5;
// The overnight funds' maturity says on which kind of day the portfolio was dated: up to 2 days = a working day follows, more = a weekend does.
function overnightSign(info, ytmIso) {
  const d = [...info.rows.values()].filter(r => r.sheet === 'Overnight Fund' && r.mat != null).map(r => r.mat * 365);
  if (d.length < 10) return { state: 'report', text: `only ${d.length} overnight funds have a maturity` };
  const w = new Date(ytmIso + 'T00:00:00Z').getUTCDay(), m = median(d), seen = m > 2 ? 'weekend' : 'weekday';
  const want = w === 0 ? 'either' : w === 5 || w === 6 ? 'weekend' : 'weekday', text = `overnight funds mature in ${m.toFixed(1)} day(s) (median of ${d.length})`;
  if (want === 'either' || want === seen) return { state: 'ok', text, want };
  if (want === 'weekend') return { state: 'stop', text: text + `, but a portfolio of ${ytmIso} cannot mature before Monday`, want };
  return { state: 'report', text: text + `: a holiday after ${ytmIso}?`, want };
}
// A target-date fund's data is old when
//  - its implied maturity date (heading + average maturity) is 15 to 45 days later than the earliest one the earlier monitors gave: a
//    portfolio one month older than its heading gives a date about 30 days too late, and one earlier file alone can be old itself; or
//  - its YTM, average maturity and duration are exactly those of an earlier monitor with an OLDER heading: stuck, for however long.
function oldPortfolios(now, earlier, nameOf) {
  const implied = i => new Map(!i.head ? [] : [...i.rows].filter(([n, r]) => passive(n) && monthsTo(n, '2026-01-01') > 0 && r.mat != null).map(([n, r]) => [n, dayNo(i.head) + r.mat * 365]));
  const refs = earlier.map(implied), older = earlier.filter(p => p.head && now.head && p.head < now.head), late = [];
  const stuck = n => { const a = now.rows.get(n); return a.mat != null && older.some(p => { const b = rowOf(p, nameOf(n)); return b && sameYtm(a, b) && a.mat === b.mat && a.dur === b.dur; }); };
  let tested = 0;
  for (const [n, v] of implied(now)) {
    const was = refs.map(m => { const k = nameOf(n).find(x => m.has(x)); return k ? m.get(k) : null; }).filter(x => x != null);
    if (!was.length) continue;
    tested++;
    const d = v - Math.min(...was);
    if (stuck(n)) late.push([n, 'the same figures as in an earlier monitor']); else if (d >= 15 && d < 45) late.push([n, Math.round(d) + ' days late']);
  }
  return { tested, late, share: tested ? late.length / tested : 1 };
}
// The page's getAMC, with the settings file's rules first: the page puts Quantum under Quant, and gives some houses only their first word.
function houseReader(rules, getAMC) {
  const L = rules.map(h => [new RegExp(h.pattern), h.house]);
  return n => { const h = L.find(([re]) => re.test(n)); return h ? h[1] : getAMC(n); };
}
// Funds whose YTM and average maturity are those of ANY earlier monitor with an older heading, by fund house.
function unchangedByHouse(recs, now, older, houseOf) {
  const all = {}, out = { withYtm: 0, compared: 0, noHouse: [], houses: 0, listed: [], others: [] };
  for (const r of recs) {
    const a = now.rows.get(r.name);
    if (!a || a.ytm == null) continue;
    out.withYtm++;
    const was = older.map(p => rowOf(p, namesOf(r))).filter(b => b && b.ytm != null), h = houseOf(r.name);
    if (!h) { out.noHouse.push(r.name); continue; }
    if (!was.length) continue;
    out.compared++;
    const o = all[h] = all[h] || { house: h, funds: 0, same: [] };
    o.funds++;
    if (was.some(b => sameYtm(a, b) && a.mat === b.mat)) o.same.push(r.name);
  }
  const L = Object.values(all), isOld = o => o.funds >= HOUSE_MIN_FUNDS && o.same.length / o.funds >= HOUSE_SHARE;
  out.houses = L.length;
  out.listed = L.filter(isOld).sort((a, b) => b.funds - a.funds);
  out.others = L.filter(o => !isOld(o)).flatMap(o => o.same.map(n => [o.house, n]));
  return out;
}
// The Direct monitor's rows by scheme: "X Fund(G)-Direct Plan" and "X Fund-Reg(G)" are the same portfolio, so they have the same YTM.
const schemeOf = n => n.toLowerCase().replace(/[ -]*direct plan$/, '').replace(/[(]g[)]$/, '').replace(/-(reg|dir)$/, '').trim();
function directYtms(info) {
  const out = new Map();
  for (const [n, r] of info.rows) if (r.ytm != null) out.set(schemeOf(n), (out.get(schemeOf(n)) || []).concat(r.ytm));
  return out;
}
// Funds whose implied maturity date lies 2 days or more after their target month (average maturity is mostly given to 0.01 year = 1.8 days).
function pastTarget(now) {
  const out = [];
  if (now.head) for (const [n, r] of now.rows) {
    const m = passive(n) && r.mat != null && n.match(MONTH_YEAR);
    if (!m) continue;
    const end = Date.UTC(+m[2], MONTHS.indexOf(m[1].toLowerCase().slice(0, 3)) + 1, 0) / DAY, d = dayNo(now.head) + r.mat * 365 - end;
    if (d >= 2) out.push([n, Math.round(d)]);
  }
  return out;
}

// ---------- the page ----------
function loadPage(dir, over) {
  const rd = f => over && over[f] != null ? over[f] : fs.readFileSync(path.join(dir, f), 'utf8'), errs = [], noop = () => {};
  const el = () => new Proxy({ style: {}, classList: { add: noop, remove: noop, toggle: noop, contains: () => false }, appendChild: noop, setAttribute: noop, addEventListener: noop }, { get: (t, k) => k in t ? t[k] : noop, set: () => true });
  const sb = { console: { log: noop, warn: noop, info: noop, error: (...a) => errs.push(a.map(String).join(' ')) }, setTimeout, clearTimeout, requestAnimationFrame: noop, XLSX, navigator: { userAgent: 'node' }, location: { href: 'http://localhost/' },
    document: { createElement: el, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener: noop, head: el(), body: el() } };
  sb.window = sb; sb.globalThis = sb; vm.createContext(sb);
  const h = rd('index.html'), re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(h))) {
    const s = (/\bsrc\s*=\s*["']([^"']+)/i.exec(m[1]) || [])[1];
    try { if (!s) vm.runInContext(m[2], sb); else if (!/^https?:/i.test(s)) vm.runInContext(rd(s), sb); }
    catch (e) { if (!/^(React|ReactDOM|Chart|PptxGenJS) is not defined$/.test(e.message)) errs.push(e.message); }
  }
  return { W: sb, errs };
}
// The exclusion list as written in the page: plain strings only, // comments allowed. null when it cannot be read that way.
function readExcluded(html) {
  const p = 'const DEBT_YTM_EXCLUDED = new Set([';
  if (html.split(p).length !== 2) return null;
  const s = html.indexOf(p) + p.length, body = html.slice(s, html.indexOf(']);', s)), L = [], re = /"((?:[^"\\]|\\.)*)"|\/\/[^\n]*|[\s,]+|(.)/g;
  let m;
  while ((m = re.exec(body))) { if (m[2]) return null; if (m[1] !== undefined) L.push(JSON.parse('"' + m[1] + '"')); }
  return L;
}

// ---------- the command line ----------
function readArgs(argv) {
  const flag = n => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; }, many = n => argv.filter((a, i) => argv[i - 1] === n);
  const NEEDED = ['--monitor', '--as-on', '--nav-date', '--ytm-as-on', '--prev-site'], ONCE = NEEDED.concat('--site', '--out', '--compare', '--map', '--range-monitor', '--direct-monitor', '--apply');
  const known = ONCE.concat('--prev-monitor', '--accept-band-move', '--accept-old-house');
  argv.forEach((a, i) => {
    if (a.startsWith('--') ? !known.includes(a) : !(i && argv[i - 1].startsWith('--') && argv[i - 1] !== '--apply')) die(2, 'unknown flag ' + a);
    if (a.startsWith('--') && a !== '--apply' && (argv[i + 1] == null || argv[i + 1].startsWith('--'))) die(2, a + ' needs a value');
  });
  for (const f of ONCE) if (argv.filter(a => a === f).length > 1) die(2, f + ' is given twice');
  for (const f of NEEDED) if (!flag(f)) die(2, f + ' is required');
  if (![1, 2].includes(many('--prev-monitor').length)) die(2, '--prev-monitor: the last monitor, then the one before it');
  const o = { monitor: path.resolve(flag('--monitor')), asOnLabel: flag('--as-on'), nav: flag('--nav-date'), ytmLabel: flag('--ytm-as-on'), prevSite: path.resolve(flag('--prev-site')),
    earlier: many('--prev-monitor'), range: flag('--range-monitor'), direct: flag('--direct-monitor'), site: path.resolve(flag('--site') || path.join(__dirname, '..', 'site')), compare: flag('--compare'), map: flag('--map'),
    apply: argv.includes('--apply'), bandMove: many('--accept-band-move'), oldHouse: many('--accept-old-house') };
  for (const f of [o.monitor, ...o.earlier, o.range, o.direct, o.compare, o.map].filter(Boolean)) if (!fs.existsSync(f)) die(2, 'file not found: ' + f);
  for (const d of [o.site, o.prevSite]) for (const f of SIX) if (!fs.existsSync(path.join(d, f))) die(2, `${d} has no ${f}`);
  o.asOn = FL.asOnToIso(o.asOnLabel); o.ytmOn = FL.asOnToIso(o.ytmLabel);
  if (!o.asOn || !o.ytmOn || !FL.isIsoDate(o.nav)) die(2, 'a date is not real: --as-on and --ytm-as-on like "31st October 2026", --nav-date like 2026-11-30');
  o.out = path.resolve(flag('--out') || path.join(path.dirname(o.monitor), '_review', 'debt_ytm_' + o.asOn.slice(0, 7)));
  const rel = path.relative(o.site, o.out), repo = inRepo(path.dirname(o.out));
  if (!rel.startsWith('..') && !path.isAbsolute(rel)) die(2, '--out is inside site/, which is published');
  if (repo && !/^monthly-updates[\\/]/.test(path.relative(repo, o.out))) die(2, '--out is in a repository, outside monthly-updates/');
  if (o.map && o.apply && inRepo(o.site)) die(2, '--map is for tests: --apply on a page in a repository uses only tools/data/debt_ytm_map.json');
  return o;
}
// "<category>=<low>-<high>@<decision>" and, for a fund house that did not update, ":<house>[,<house>]". The decision must be in docs/DECISIONS.md.
function readAccept(list, name, withHouses, P, decisions) {
  const out = {}, re = withHouses ? /^(.+?)=(\d+\.\d\d-\d+\.\d\d)@(D\d+):(.+)$/ : /^(.+?)=(\d+\.\d\d-\d+\.\d\d)@(D\d+)$/;
  for (const a of list) {
    const m = re.exec(a);
    if (!m || !P.T.categories[m[1]]) die(2, `${name} "<category>=<low>-<high>@<decision>${withHouses ? ':<house>[,<house>]' : ''}": ${a}`);
    if (!decisions.has(m[3])) die(2, `${name}: ${m[3]} is not in docs/DECISIONS.md`);
    if (out[m[1]]) die(2, `${name}: ${m[1]} is given twice`);
    out[m[1]] = { range: m[2], decision: m[3], houses: (m[4] || '').split(',').map(x => x.trim()).filter(Boolean).sort(), used: false };
  }
  return out;
}
function readCompare(file, P) {
  let j; try { j = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { die(2, '--compare cannot be read: ' + e.message); }
  const iso = FL.asOnToIso(j.asOn), a = j.averages || {}, cats = Object.keys(P.T.categories);
  if (!iso) die(2, '--compare needs "asOn", like "31st October 2026"');
  for (const c of Object.keys(a)) if (!cats.includes(c) || typeof a[c] !== 'number' || a[c] < 1 || a[c] > 20) die(2, `--compare: ${c}: ${a[c]}`);
  return { iso, label: new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }), of: a };
}

// ---------- the report: what is printed is also the workbook's "Checks" sheet ----------
function newReport() {
  const R = { log: [], stops: [], overrides: [] };
  R.say = s => { R.log.push(s); console.log(s); };
  R.check = (letter, text, bad, note) => {
    const L = bad.slice(0, 8).join(' | ') + (bad.length > 8 ? ` | and ${bad.length - 8} more` : '');
    R.say(`CHECK ${letter} ${text}: ${bad.length ? `*** STOP ${bad.length} - ${L}` : 'PASS'}${note ? ` (${note})` : ''}`);
    if (bad.length) R.stops.push({ letter, text, bad });
  };
  R.override = s => { R.overrides.push(s); R.say('  OVERRIDE ' + s); };
  return R;
}

// env is for the tests only (a failed write, other settings); the command line cannot set it.
async function main(argv, env) {
  const o = readArgs(argv), R = newReport(), { say, check } = R;
  const decisions = readDecisions(path.join(__dirname, '..', 'docs', 'DECISIONS.md'));
  const mapText = env && env.SETTINGS ? env.SETTINGS : fs.readFileSync(o.map || path.join(__dirname, 'data', 'debt_ytm_map.json'), 'utf8'), P = readMap(mapText, decisions);
  if (P.bad.length) die(2, 'settings: ' + P.bad.join('; '));
  const S = P.S, acceptMove = readAccept(o.bandMove, '--accept-band-move', false, P, decisions), acceptOld = readAccept(o.oldHouse, '--accept-old-house', true, P, decisions);
  const cmp = o.compare ? readCompare(o.compare, P) : null;
  if (o.apply && P.undecided.length && inRepo(o.site)) die(2, 'this page is in a repository and these settings have no decision in docs/DECISIONS.md: ' + P.undecided.join(', '));

  // ---------- evidence: the command and every input ----------
  const one = P.one && P.one.ytmDate === o.ytmOn ? P.one : null, direct = o.direct ? monitorInfo(o.direct) : null;
  if (!!direct !== !!(one && one.direct)) die(2, direct ? '--direct-monitor: the settings file has no "oneMonth" answer that uses it for ' + o.ytmOn : 'the "oneMonth" answer for ' + o.ytmOn + ' needs --direct-monitor');
  if (direct && direct.hash !== one.direct.sha256) die(2, '--direct-monitor is not the file of the "oneMonth" answer: sha256 ' + direct.hash);
  const now = monitorInfo(o.monitor), prev = o.earlier.map(monitorInfo), range = o.range ? monitorInfo(o.range) : null, last = prev[0];
  say('command: ' + argv.map((a, i) => /^--/.test(a) ? a : /^--(monitor|prev-monitor|range-monitor|direct-monitor|prev-site|site|out|compare|map)$/.test(argv[i - 1]) ? path.basename(a) : JSON.stringify(a)).join(' '));
  say(`settings ${sha(mapText)}: ${Object.keys(S).map(k => k + '=' + S[k]).join(', ')}`);
  if (P.undecided.length) say(`  without a decision in docs/DECISIONS.md: ${P.undecided.length}${o.apply ? '' : ' (dry run only)'}`);
  for (const [what, i] of [['this month', now], ['last monitor', last], ['the one before', prev[1]], ['set the ranges', range], ['Direct plans', direct]]) if (i) say(`input ${i.hash}  ${i.file} (${what}; portfolios of ${i.head || JSON.stringify(i.heads)})`);
  for (const [what, d] of [['page', o.site], ['previous page', o.prevSite]]) for (const f of ['index.html', IRR_FILE]) say(`input ${sha(fs.readFileSync(path.join(d, f)))}  ${f} (${what})`);
  const twins = [now, ...prev];
  for (let i = 0; i < twins.length; i++) for (let j = 0; j < i; j++) if (twins[i].hash === twins[j].hash || twins[i].content === twins[j].content) die(2, `the same monitor is given twice: ${twins[j].file} and ${twins[i].file} hold the same figures`);
  if (range && (!now.head || last.head !== now.head)) die(2, `--range-monitor is only for a last monitor with the same heading date as this one; they have ${last.head} and ${now.head}`);
  const isPrev1 = range && prev[1] && range.content === prev[1].content, refs = prev.concat(range && !isPrev1 ? [range] : []);
  const older = refs.filter(p => p.head && now.head && p.head < now.head).sort((a, b) => b.head.localeCompare(a.head)), newest = older[0];   // checks C and S use all of them

  // ---------- the page, before and after this month's bake ----------
  const html = fs.readFileSync(path.join(o.site, 'index.html'), 'utf8'), irrText = fs.readFileSync(path.join(o.site, IRR_FILE), 'utf8');
  const pg = loadPage(o.site), W = pg.W, H = W.H, M = W.MASTER, pq = loadPage(o.prevSite), old = pq.W;
  if (pg.errs.length || !H || !H.isDebtMutualFund || !W.REFRESH) die(2, 'this page does not run cleanly: ' + (pg.errs[0] || 'no H.isDebtMutualFund'));
  if (pq.errs.length || !old.H || !old.H.isDebtMutualFund) die(2, '--prev-site does not run cleanly: ' + (pq.errs[0] || 'no H.isDebtMutualFund'));
  if (typeof W.getAMC !== 'function') die(2, 'the page has no getAMC, so fund houses that did not update cannot be found');
  const houseOf = houseReader(P.T.houses, W.getAMC);
  // read before the parser runs, because it changes DATA_DATES and the records
  const DATES = Object.assign({}, W.DATA_DATES), before = new Map(M.map(r => [r.name, [r.irr_low, r.irr_high]])), stored = new Map(M.map(r => [r.name, r.ytm])), sel = M.filter(r => H.isDebtMutualFund(r));
  const prevBy = new Map(old.MASTER.map(r => [r.name, r])), prevOf = r => { const k = namesOf(r).find(x => prevBy.has(x)); return k ? prevBy.get(k) : null; };
  const recBy = new Map(M.map(r => [r.name, r])), nameOf = n => recBy.has(n) ? namesOf(recBy.get(n)) : [n];
  const prevAsOn = FL.asOnToIso((old.DATA_DATES || {}).performance), prevYtm = FL.asOnToIso((old.DATA_DATES || {}).debtYtm);
  if (!prevAsOn || !prevYtm) die(2, '--prev-site has no readable dates');
  const byPerf = S.Q6_threeMonthFrom === 'performance', base = byPerf ? o.asOn : o.ytmOn, prevBase = byPerf ? prevAsOn : prevYtm;

  { // J. the page's exclusion list, by present or earlier name
    const L = readExcluded(html), bad = [], hit = new Set(), cls = M.filter(r => r.asset_class === 'Debt' && (r.product_class === 'Mutual Fund' || r.product_class === 'ETF'));
    for (const n of L || []) {
      const exact = cls.filter(r => r.name === n), h = exact.length ? exact : cls.filter(r => namesOf(r).includes(n));
      if (h.length !== 1) bad.push(`"${n}" matches ${h.length} debt records by present or earlier name`); else hit.add(h[0].name);
    }
    const off = cls.filter(r => !H.isDebtMutualFund(r)).map(r => r.name);
    if (!L) bad.push('the list cannot be read as plain names');
    else { off.filter(n => !hit.has(n)).forEach(n => bad.push('excluded by the page, not by the list: ' + n)); [...hit].filter(n => !off.includes(n)).forEach(n => bad.push('on the list, not excluded by the page: ' + n)); }
    check('J', 'the exclusion list', bad, (L || []).length + ' names');
  }

  // ---------- this month's YTM: only what the page's own parser reads now ----------
  sel.forEach(r => { r.ytm = null; });
  const buf = fs.readFileSync(o.monitor), res = await W.REFRESH.parseMfMonitor({ name: path.basename(o.monitor), arrayBuffer: async () => buf }, { asOn: o.asOnLabel, rawSi: true });
  if (!res || !res.ok) die(2, 'the page cannot read the monitor: ' + (res && res.error));
  const unit = r => Math.round(r.ytm * 1e6);

  { // K. order: the bake of this month, from this file, is already on the page
    const bad = [], both = sel.filter(r => r.ytm != null), diff = both.filter(r => stored.get(r.name) == null || Math.round(stored.get(r.name) * 1e6) !== unit(r)), end = dayNo(o.asOn);
    if (DATES.performance !== o.asOnLabel) bad.push(`the page says ${DATES.performance}: is this month's bake applied?`);
    if (res.newFunds) bad.push(res.newFunds + ' monitor fund(s) are not in MASTER');
    if (diff.length) bad.push(`the page was baked from another file: ${diff.length} of ${both.length} YTMs differ, e.g. ${diff[0].name}`);
    if (S.Q1_monitor === 'month-end' && (o.nav.slice(0, 7) !== o.asOn.slice(0, 7) || dayNo(o.nav) > end || dayNo(o.nav) < end - 4)) bad.push(`NAV date ${o.nav} is not in the last days of ${o.asOn.slice(0, 7)}: not a month-end monitor`);
    check('K', 'order', bad, `${both.length - diff.length} of ${both.length} YTMs equal the baked ones`);
    const un = (res.skipped || []).filter(s => /not in MASTER/.test(s.reason));
    if (un.length) say(`  REPORT refresh-only rows without a record (never added from these sheets): ${un.map(s => s.name).join('; ')}`);
  }
  { // P. the last monitor is the one behind the page before this month's bake
    let eq = 0, n = 0;
    for (const r of old.MASTER.filter(r => old.H.isDebtMutualFund(r))) { const b = last.rows.get(r.name); if (!b || b.ytm == null || r.ytm == null) continue; n++; if (Math.abs(b.ytm * 1e4 - r.ytm * 1e6) < 0.5) eq++; }
    check('P', 'the last monitor is the one behind the previous page', n < 100 || eq / n < 0.98 ? [`${eq} of ${n} YTMs equal`] : [], `${eq} of ${n} YTMs equal`);
  }
  { // L. the date of the YTM data
    const bad = [], d = new Date(o.ytmOn + 'T00:00:00Z'), monthEnd = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate(), cur = FL.asOnToIso(DATES.debtYtm), ph = last.head;
    if (d.getUTCDate() !== monthEnd) bad.push(o.ytmOn + ' is not a month-end');
    if ((cur && o.ytmOn < cur) || o.ytmOn < prevYtm) bad.push('earlier than the date on the page, ' + (cur || prevYtm));
    if (now.head !== o.ytmOn) bad.push('the AUM heading of the debt sheets says ' + JSON.stringify(now.heads));
    if (!ph) bad.push('the last monitor has no single AUM heading date');
    else if (!range) {
      const jump = monthNo(now.head || o.ytmOn) - monthNo(ph);
      if (jump < 1) bad.push(`the last monitor already had ${ph} portfolios: no new month of data` + (prevYtm < ph ? ' (if this step was skipped last month, give the monitor that set the ranges with --range-monitor)' : ''));
      if (jump > 1) bad.push(`the heading jumps ${jump} months, from ${ph}`);
    } else {
      if (range.head !== prevYtm) bad.push(`--range-monitor has ${range.head} portfolios, but the footnote before this refresh says ${prevYtm}: it did not set these ranges`);
      if (!(prevYtm < now.head)) bad.push(`the ranges on the page already use ${prevYtm}: no new month of data`);
      R.override(`--range-monitor ${range.file}, sha256 ${range.hash}: this step was skipped since ${range.head}; compare the hash with the update log of the run that set the ranges`);
    }
    if (prev[1] && prev[1].head && ph && prev[1].head > ph) bad.push('the two --prev-monitor files are in the wrong order');
    const s = overnightSign(now, o.ytmOn), ps = ph && overnightSign(last, ph);
    if (s.state === 'stop') bad.push(s.text);
    check('L', 'the date of the YTM data', bad, `heading ${now.head}; ${s.text}`);
    if (s.state === 'report') say('  REPORT ' + s.text);
    if (ps && ph !== o.ytmOn && s.want && s.want === ps.want && s.want !== 'either') say(`  note: both ${ph} and ${o.ytmOn} are followed by a ${s.want}, so the overnight sign cannot tell them apart`);
  }
  { // M. one month of data only, by the target-date funds
    const c = oldPortfolios(now, refs, nameOf), t = `${c.late.length} of ${c.tested} target-date funds (${(100 * c.share).toFixed(0)}%) carry data older than the heading`;
    const oneOnly = refs.length === 1 && !(last.head && monthNo(last.head) === monthNo(prevAsOn) - 1), bad = [];
    if (oneOnly) bad.push('only one earlier monitor, and its heading is its own month-end: it may be old itself; give the one before it too');
    else if (c.tested < 30) bad.push(`only ${c.tested} target-date funds could be tested`);
    else if (c.share > S.oldPortfolioStop) bad.push(t + ': ' + c.late.slice(0, 4).map(x => x[0]).join('; '));
    check('M', `one month of data only (stop above ${S.oldPortfolioStop * 100}%)`, bad, t);
    if (!bad.length && c.share >= S.oldPortfolioReport) { say('  REPORT check these funds (a portfolio change is a common reason):'); c.late.forEach(([n, x]) => say(`      ${n}: ${x}`)); }
    const past = pastTarget(now);
    say(`  REPORT funds whose data end 2 days or more after their target month (the data cannot belong to the heading): ${past.length ? past.map(([n, d]) => `${n} (+${d} days)`).join('; ') : 'none'}`);
  }

  // ---------- fund houses that did not update, and this month's answer about them (D121) ----------
  const U = unchangedByHouse(sel, now, older, houseOf), settled = new Set(one ? one.leaveOut.concat(one.direct ? one.direct.house : []) : []), DY = direct && directYtms(direct), oneBad = [], oneRows = [];
  for (const h of settled) if (!U.listed.some(x => x.house === h)) oneBad.push(h + ' did update in this monitor (or is no fund house): take it out of "oneMonth"');

  // ---------- categories ----------
  const cat = {}, noCat = [], scale = [], kept = [], prevAssign = new Map(old.MASTER.filter(r => old.H.isDebtMutualFund(r)).map(r => [r.name, assign(r, P, prevBase)]));
  let blank = 0;
  for (const c in P.T.categories) cat[c] = { recs: [], feed: [], use: [], given: [] };
  for (const r of sel) {
    const a = assign(r, P, base);
    if (a.bad) { noCat.push(r.name + ': ' + a.bad); continue; }
    const z = cat[a.cat], raw = r.ytm == null ? null : unit(r), house = settled.size ? houseOf(r.name) : null;
    let u = raw;
    if (one && one.direct && house === one.direct.house && raw != null) {
      const y = DY.get(schemeOf(r.name)) || [];
      if (y.length === 1) u = Math.round(y[0] * 1e4); else oneBad.push(`${r.name} has ${y.length} rows in the Direct monitor`);
    }
    z.recs.push({ r, a, u });
    if (a.keep) kept.push(r.name);
    if (u == null) blank++; else if (u < 10000 || u > 200000) scale.push(`${r.name} ${pct2(u)}%`);
    if (/-?\s*Direct Plan/i.test(r.name) || !(a.feed === 1 || (a.feed === 2 && S.Q3_feed === 'all'))) continue;
    z.feed.push(r);
    if (u != null && !(one && one.leaveOut.includes(house))) z.use.push({ r, u, w: r.aum });
    if (raw != null) z.given.push({ u: raw, w: r.aum, settled: settled.has(house) });
  }
  check('H', 'target months and categories', noCat, sel.length + ' funds selected, ' + blank + ' without a YTM');

  // the ranges before this refresh (from --prev-site, so that a second run compares with the same ranges) and on the page now
  const oldBand = {}, pageBand = {}, mixed = [], moved = [];
  for (const c in P.T.categories) {
    const was = new Set(), is = new Set();
    for (const r of sel) { const p = prevOf(r), a = p && prevAssign.get(p.name); if (!a || a.cat !== c || a.feed !== 1) continue; const x = bandOf(p), y = bandOf(r); if (x) was.add(x.join()); if (y) is.add(y.join()); }
    const read = s => s.size ? [...s][0].split(',').map(Number) : null, list = s => [...s].map(x => show(x.split(',').map(Number))).join(' and ');
    if (was.size > 1) mixed.push(`${c}, before this refresh: ${list(was)}`);
    if (is.size > 1) mixed.push(`${c}: ${list(is)}`);
    oldBand[c] = read(was); pageBand[c] = read(is);
    if (was.size === 1 && is.size === 1 && list(was) !== list(is)) moved.push(`${c} ${list(was)} to ${list(is)}`);
  }

  // ---------- the ranges ----------
  const oldFund = new Map(U.listed.filter(h => !settled.has(h.house)).flatMap(h => h.same.map(n => [n, h.house])));
  const thin = [], cover = [], stale = [], staleRep = [], unmatched = [], moves = [], big = [], far = [], want = new Map(), tab = [], exposed = [], exposedStop = [];
  for (const c in P.T.categories) {
    const z = cat[c], n = z.use.length;
    if (n < S.Q4_minFunds) { thin.push(`${c}: ${n}`); continue; }
    if (n / z.feed.length < S.coverage) cover.push(`${c}: ${n} of ${z.feed.length}`);
    // C. unchanged YTMs, against every earlier monitor with an older heading; the worst one counts
    let worst = null;
    for (const p of older) {
      let m = 0, same = 0;
      for (const x of z.use) { const b = rowOf(p, namesOf(x.r)); if (!b || b.ytm == null) continue; m++; if (Math.abs(b.ytm * 1e4 - x.u) < 0.5) same++; }
      if (p === newest && m / n < S.matchedMin) unmatched.push(`${c}: ${m} of ${n}`);
      if (m && (!worst || same / m > worst.share)) worst = { share: same / m, same, m, file: p.file };
    }
    if (worst && worst.share > S.staleStop) stale.push(`${c}: ${worst.same} of ${worst.m} as in ${worst.file}`); else if (worst && worst.share >= S.staleReport) staleRep.push(`${c}: ${worst.same} of ${worst.m} YTMs unchanged`);
    const b = bandFor(z.use, S.Q2_average), nm = show(b.band), was = oldBand[c] || b.band, d = Math.max(Math.abs(b.band[0] - was[0]), Math.abs(b.band[1] - was[1])) / 4, med = median(z.use.map(x => x.u));
    if (one) {   // the owner was told the ranges that this answer changes: any other result stops the run
      const rest = z.given.filter(x => !x.settled), g = bandFor(z.given, S.Q2_average), w = rest.length >= S.Q4_minFunds ? bandFor(rest, S.Q2_average) : null, told = one.ranges[c] || show(g.band);
      if (rest.length < z.given.length) oneRows.push([c, g.mean, show(g.band), w && w.mean, w ? show(w.band) : 'too few funds left', b.mean, nm]);
      if (told !== nm) oneBad.push(`${c} is ${nm}, the answer says ${told}`);
    }
    if (b.band[0] < 12 || b.band[1] > 48) scale.push(`${c} ${nm}`);
    // E. a large move of the category
    if (d > S.Q7_stopMove) {
      const a = acceptMove[c];
      if (a && a.range === nm) { a.used = true; R.override(`ACCEPTED by ${a.decision}: ${c} moves from ${show(was)} to ${nm}`); } else big.push(`${c} ${show(was)} to ${nm}`);
    } else if (d > S.Q7_reportMove) moves.push(`${c} ${show(was)} to ${nm}`);
    // S. fund houses that did not update: without their funds, and with their funds moved like the rest of the category
    const houses = [...new Set(z.use.filter(x => oldFund.has(x.r.name)).map(x => oldFund.get(x.r.name)))].sort(), isOld = x => oldFund.has(x.r.name);
    if (houses.length) {
      const ch = z.use.filter(x => !isOld(x)).map(x => { const p = newest && rowOf(newest, namesOf(x.r)); return p && p.ytm != null ? x.u - Math.round(p.ytm * 1e4) : null; }).filter(v => v != null), rise = ch.length ? median(ch) : null, hits = [];
      for (const set of houses.map(h => [h]).concat(houses.length > 1 ? [houses] : [])) {
        const inSet = x => set.includes(oldFund.get(x.r.name)), left = z.use.filter(x => !inSet(x)), need = needed(z.use, inSet, S.Q2_average);
        const without = left.length >= S.Q4_minFunds ? show(bandFor(left, S.Q2_average).band) : 'too few funds left';
        const like = rise == null ? 'cannot be calculated' : show(bandFor(z.use.map(x => inSet(x) ? { u: x.u + rise, w: x.w } : x), S.Q2_average).band);
        exposed.push({ c, range: nm, houses: set.join(', '), funds: n - left.length, without, like, need: rise != null && rise < 0 ? need.down : need.up, rise: rise == null ? null : rise / 1e4 });
        if (without !== nm || like !== nm) hits.push(`${c}: ${nm} with ${set.join(', ')}, ${without} without, ${like} if moved like the category`);
      }
      const a = acceptOld[c];
      if (hits.length && a && a.range === nm && a.houses.join() === houses.join()) { a.used = true; R.override(`ACCEPTED by ${a.decision}: ${hits.join('; ')}`); } else exposedStop.push(...hits);
    }
    const decide = n > 3 ? z.use.map((x, i) => ({ n: x.r.name, b: show(bandFor(z.use.filter((_, j) => j !== i), S.Q2_average).band) })).filter(x => x.b !== nm) : [];
    z.use.filter(x => Math.abs(x.u - med) > 10000).forEach(x => far.push([c, x.r.name, x.u / 1e4, med / 1e4, x.w]));
    const lastUse = z.use.map(x => { const p = rowOf(last, namesOf(x.r)); return p && p.ytm != null ? { u: Math.round(p.ytm * 1e4), w: x.w } : null; }).filter(Boolean);
    const lo = z.use.reduce((a, x) => x.u < a.u ? x : a), hi = z.use.reduce((a, x) => x.u > a.u ? x : a);
    for (const x of z.recs) if (!x.a.keep) want.set(x.r.name, b.band);
    tab.push({ c, n, of: z.feed.length, mean: b.mean, med, lo, hi, band: b.band, old: was, d, decide, last: lastUse.length >= S.Q4_minFunds ? bandFor(lastUse, S.Q2_average).band : null });
  }
  say('category | feeding funds | mean | median | lowest | highest | new range | range before | move | one fund decides');
  tab.forEach(t => say(`  ${t.c} | ${t.n} of ${t.of} | ${pct4(t.mean)} | ${pct4(t.med)} | ${pct2(t.lo.u)} | ${pct2(t.hi.u)} | ${show(t.band)} | ${show(t.old)} | ${t.d.toFixed(2)} | ${t.decide.length ? t.decide.length + ' could: ' + [...new Set(t.decide.map(x => x.b))].join(', ') : 'no'}`));
  check('A', 'YTM between 1% and 20%, range ends between 3% and 12%', scale, now.dec ? now.dec + ' cell(s) with more than 4 decimals' : 'no cell with more than 4 decimals');
  check('B', `at least ${S.Q4_minFunds} feeding funds, and ${S.coverage * 100}% of them have a YTM`, thin.concat(cover));
  check('C', `unchanged YTMs (stop above ${S.staleStop * 100}%; ${S.matchedMin * 100}% must be in the earlier monitor)`, (older.length ? [] : ['no earlier monitor has an older heading']).concat(stale, unmatched.map(x => 'matched ' + x)), 'against ' + (older.map(p => p.file).join(' and ') || 'nothing'));
  staleRep.forEach(x => say('  REPORT ' + x));

  if (one) {   // N. this month's answer about fund houses that did not update
    const what = [one.direct ? `${one.direct.house}: YTMs of the Direct monitor ${direct.file}, sha256 ${direct.hash}` : '', one.leaveOut.length ? `left out of the averages: ${one.leaveOut.join(', ')}` : ''].filter(Boolean).join('; ');
    R.override(`FOR ${one.ytmDate} ONLY, by ${one.decision}: ${what}`);
    oneRows.forEach(x => say(`      ${x[0]}: ${pct4(x[1])}, ${x[2]} as given; ${x[3] == null ? x[4] : pct4(x[3]) + ', ' + x[4]} without these houses; ${pct4(x[5])}, ${x[6]} used`));
    check('N', "this month's answer about fund houses that did not update", oneBad);
  } else if (P.one) say(`  note: the "oneMonth" answer is for ${P.one.ytmDate} and is not used`);

  // S. says how much it could compare, and stops when that is too little
  U.listed.forEach(h => say(`  REPORT not updated: ${h.house}, ${h.same.length} of ${h.funds} debt funds have the YTM and maturity of an earlier monitor`));
  exposed.forEach(x => say(`      ${x.c}: ${x.range}; ${x.houses}, ${x.funds} fund(s): without ${x.without}; the range changes if they move by ${sign2(x.need)}; the category's median move is ${x.rise == null ? 'unknown' : sign2(x.rise)}, which gives ${x.like}`));
  { const bad = exposedStop.slice();
    if (!U.withYtm || U.compared / U.withYtm < S.matchedMin) bad.push(`only ${U.compared} of ${U.withYtm} funds could be compared with an earlier monitor`);
    if (U.noHouse.length) bad.push(`${U.noHouse.length} fund(s) without a fund house, e.g. ${U.noHouse[0]}`);
    check('S', 'a fund house that did not update does not change a range', bad, `${U.compared} of ${U.withYtm} funds of ${U.houses} houses compared; ${U.listed.length} house(s) not updated`); }
  if (U.others.length) say(`  REPORT other funds with the YTM and maturity of an earlier monitor (overnight-type funds can be genuinely unchanged): ${U.others.map(x => x[1]).join('; ')}`);
  check('D', "one range per category, by last month's category", mixed);
  if (moved.length) say('  REPORT the page has another range than before this refresh: ' + moved.join(' | '));
  check('E', 'category move above ' + S.Q7_stopMove.toFixed(2), big);
  say(`  REPORT moves above ${S.Q7_reportMove.toFixed(2)}: ${moves.length ? moves.join(' | ') : 'none'}`);
  far.forEach(f => say(`  REPORT more than 1.00 from its category's median: ${f[1]} ${f[2].toFixed(2)}% (${f[0]}, median ${f[3].toFixed(2)}%)`));

  { // F and G. single funds and new funds
    const single = [], unapproved = [], fresh = [], word = new RegExp(P.T.warningWords.join('|'), 'i');
    for (const c in cat) for (const { r, a } of cat[c].recs) {
      const p = prevOf(r), pa = p && prevAssign.get(p.name), w = want.get(r.name), is = bandOf(r);
      if (!pa || !pa.cat) { fresh.push(r.name); if (S.Q8_newFunds === 'approve' && word.test(r.name) && !P.approved.has(r.name)) unapproved.push(r.name); continue; }
      if (!w || a.why) continue;
      const d = is ? Math.max(Math.abs(w[0] - is[0]), Math.abs(w[1] - is[1])) / 4 : 0, alone = d > 1 && (!pageBand[c] || is.join() !== pageBand[c].join());
      if (pa.cat !== c || alone) single.push(`${r.name}: ${pa.cat !== c ? pa.cat + ' to ' + c + ', ' : ''}${is ? show(is) : '-'} to ${show(w)}`);
    }
    check('F', 'a fund that changes category, or moves by more than 1.00 on its own, has a stated reason', single);
    check('G', 'new funds with a warning word are approved', unapproved);
    say(`  REPORT new debt funds: ${fresh.length ? fresh.join('; ') : 'none'}`);
    if (kept.length) say(`  REPORT funds that keep their range by setting: ${kept.length}`);
  }
  check('O', 'every override releases a stop', [['--accept-old-house', acceptOld], ['--accept-band-move', acceptMove]].flatMap(([n, m]) => Object.keys(m).filter(c => !m[c].used).map(c => `${n} ${c}=${m[c].range}@${m[c].decision}${m[c].houses.length ? ':' + m[c].houses.join(',') : ''} releases nothing`)));

  // I. one place to write for every fund
  const IR = B.locate(irrText, 'var IRR = '), RM = B.locate(html, 'window.MASTER = '), raw = new Map(RM.value.map(r => [r.name, r])), changed = { irr: 0, master: 0 };
  { const bad = [...want.keys()].filter(n => !IR.value[n] && !raw.has(n)).map(n => n + ': a sibling adds it');
    if (new Set(M.map(r => r.name)).size !== M.length || raw.size !== RM.value.length) bad.push('a name appears twice');
    if (JSON.stringify(IR.value) !== irrText.slice(IR.s, IR.e + 1) || JSON.stringify(RM.value) !== html.slice(RM.s, RM.e + 1)) bad.push('a data block does not survive a round trip');
    check('I', 'every fund has one place to write', bad); }
  for (const [n, b] of want) {
    const v = [b[0] / 400, b[1] / 400], x = IR.value[n], r = raw.get(n);
    if (x) { if (x[0] !== v[0] || x[1] !== v[1]) { IR.value[n] = v.concat(x.slice(2)); changed.irr++; } } else if (r && (r.irr_low !== v[0] || r.irr_high !== v[1])) { r.irr_low = v[0]; r.irr_high = v[1]; changed.master++; }
  }
  const dateNew = DATES.debtYtm !== o.ytmLabel, total = changed.irr + changed.master;
  say(`${want.size} ranges: ${changed.irr} change in var IRR, ${changed.master} in MASTER; footnote date ${dateNew ? DATES.debtYtm + ' to ' + o.ytmLabel : 'stays ' + DATES.debtYtm}; ${R.stops.length} stop(s)`);
  if (R.overrides.length) say(`${R.overrides.length} override(s) used: this refresh is High risk`);

  // ---------- the owner's workbook; an earlier one is never replaced ----------
  fs.mkdirSync(o.out, { recursive: true });
  const stem = path.join(o.out, `Debt_ranges_YTM_${o.ytmOn}${o.apply && !R.stops.length ? '_APPLY' : '_DRYRUN'}`);
  let k = 1; while (fs.existsSync(`${stem}_${k}.xlsx`)) k++;
  const book = `${stem}_${k}.xlsx`, bytes = workbook({ o, R, S, tab, exposed, far, cat, want, prevOf, U, now, last, cmp, one, oneRows });
  B.writeFileAtomic(book, bytes);
  console.log(`workbook: ${book}\n  sha256 ${sha(bytes)}`);
  if (R.stops.length) { console.log('*** stopped: nothing written to the page'); return 1; }
  if (!o.apply) { console.log('[dry run] pass --apply to write'); return 0; }
  if (!total && !dateNew) { console.log('nothing to change: the page already has these ranges and this date'); return 0; }

  // ---------- write: check the result in memory, keep copies, sibling first, index.html (with the date) last, then read everything back ----------
  const irr2 = changed.irr ? B.spliceBlocks(irrText, [{ prefix: 'var IRR = ', value: IR.value }]) : irrText;
  let html2 = changed.master ? B.spliceBlocks(html, [{ prefix: 'window.MASTER = ', value: RM.value }]) : html;
  if (dateNew) html2 = B.setDataDate(html2, 'debtYtm', o.ytmLabel);
  const verify = over => {
    const q = loadPage(o.site, over), X = q.W, bad = [], keys = Object.keys(B.locate(over ? over[IRR_FILE] : fs.readFileSync(path.join(o.site, IRR_FILE), 'utf8'), 'var IRR = ').value);
    if (q.errs.length) bad.push('the page reports: ' + q.errs[0]);
    if (X.MASTER.length !== M.length) bad.push('the number of records changed');
    for (const r of X.MASTER) { const w = want.get(r.name), b = before.get(r.name); if (!b) bad.push('unknown record ' + r.name); else if (w ? r.irr_low !== w[0] / 400 || r.irr_high !== w[1] / 400 : r.irr_low !== b[0] || r.irr_high !== b[1]) bad.push(r.name); }
    if (X.DATA_DATES.debtYtm !== o.ytmLabel) bad.push('the footnote date');
    const ap = X.__IRR_OFFSHORE_APPLIED, expect = keys.filter(n => raw.has(n) || before.has(n)).length;
    if (!ap || ap.irr !== expect) bad.push(`the range file applied ${ap && ap.irr} entries, expected ${expect}`);
    return bad;
  };
  const pre = verify({ 'index.html': html2, [IRR_FILE]: irr2 });
  if (pre.length) die(1, 'the result is not as intended, nothing written: ' + pre.slice(0, 5).join(' | '));
  k = 1; while (fs.existsSync(path.join(o.out, 'prewrite_' + k))) k++;
  const keep = path.join(o.out, 'prewrite_' + k), files = [[IRR_FILE, irrText, irr2], ['index.html', html, html2]];
  fs.mkdirSync(keep);
  for (const [f] of files) fs.copyFileSync(path.join(o.site, f), path.join(keep, f));
  fs.writeFileSync(path.join(keep, 'SHA256SUMS'), files.map(([f, t]) => sha(t) + '  ' + f).join('\n') + '\n');
  try {
    for (const [f, t, t2] of files) {
      if (t === t2) continue;
      if (env && env.FAIL_AT === f) throw new Error('test failure at ' + f);
      B.writeFileAtomic(path.join(o.site, f), t2);
      if (sha(fs.readFileSync(path.join(o.site, f))) !== sha(t2)) throw new Error(f + ' on disk differs from what was written');
    }
    const post = verify();
    if (post.length) throw new Error('after the write: ' + post.slice(0, 3).join(' | '));
  } catch (e) {
    let ok = true;
    for (const [f, t] of files) { try { fs.copyFileSync(path.join(keep, f), path.join(o.site, f)); } catch (x) { ok = false; } if (sha(fs.readFileSync(path.join(o.site, f))) !== sha(t)) ok = false; }
    try { fs.renameSync(book, book.replace('_APPLY_', '_FAILED_')); } catch (x) { console.error('*** the workbook could not be renamed; it describes a write that failed'); }
    console.error(`*** ${e.message}. ${ok ? 'Both files are restored.' : 'RESTORE FAILED: copy both files back by hand:'}`);
    for (const [f] of files) console.error(`  cp "${path.join(keep, f)}" "${path.join(o.site, f)}"`);
    return 3;
  }
  console.log(`WROTE ${total} range(s)${dateNew ? ' and the footnote date' : ''}; copies from before the write: ${keep} (they undo this step only while nothing else has been applied after it)`);
  for (const [f] of files) console.log('  ' + sha(fs.readFileSync(path.join(o.site, f))) + '  ' + f);
  return 0;
}

function workbook({ o, R, S, tab, exposed, far, cat, want, prevOf, U, now, last, cmp, one, oneRows }) {
  const pc = u => +(u / 1e4).toFixed(4), step = (a, b) => `${((a[0] - b[0]) / 4).toFixed(2)} / ${((a[1] - b[1]) / 4).toFixed(2)}`, plain = iso => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const top = [[`Indicative ranges of the debt mutual funds, from YTM data of ${plain(o.ytmOn)}`]];
  if (R.stops.length) { top.push(['THE RUN STOPPED. Nothing was written to the dashboard, and the table below is provisional.']); R.stops.forEach(s => top.push([`Stopped by check ${s.letter} (${s.text}): ${s.bad.slice(0, 4).join(' | ')}`])); } else top.push([`All checks passed${R.overrides.length ? ', with the decisions below' : ''}.`]);
  R.overrides.forEach(s => top.push([s]));
  top.push([`The last monitor is ${last.file}, with portfolios of ${last.head ? plain(last.head) : 'an unclear date'}.`], ['A "change" is the change of the low / high end of the range, in percentage points. It is not the difference between two averages.'], []);
  const head = ['Category', 'Funds in the average', 'Funds that could count', 'Average YTM %', 'Median %', 'Lowest %', 'Lowest fund', 'Highest %', 'Highest fund', 'New range', 'Range before this refresh', 'Change of low end', 'Change of high end',
    'Would one fund less change the range?', 'Funds of houses that did not update', 'Range without them', 'They change the range if they move by', "The category's median move", 'Range if they had moved like the category', `The rule on the last monitor (${last.head})`, 'Change from the last monitor'];
  if (cmp) head.push(`Your average as on ${cmp.label} %`, 'The rule on your average', 'Part 1: the rule on your average, against your range (change)', `Part 2: this average against yours (change; ${cmp.iso === o.ytmOn ? 'two sources for one date' : 'two different dates'})`);
  const rows = tab.map(t => {
    const x = exposed.filter(e => e.c === t.c).pop();   // the last entry covers all its houses together
    const row = [t.c, t.n, t.of, pc(t.mean), pc(t.med), pc(t.lo.u), t.lo.r.name, pc(t.hi.u), t.hi.r.name, show(t.band), show(t.old), (t.band[0] - t.old[0]) / 4, (t.band[1] - t.old[1]) / 4,
      t.decide.length ? `${t.decide.length} fund(s): ${[...new Set(t.decide.map(d => d.b))].join(' or ')} without ${t.decide.length === 1 ? t.decide[0].n : 'one of them'}` : 'No',
      x ? `${x.houses} (${x.funds})` : '', x ? x.without : '', x ? sign2(x.need) : '', x ? (x.rise == null ? 'unknown' : sign2(x.rise)) : '', x ? x.like : '', t.last ? show(t.last) : '', t.last ? step(t.band, t.last) : ''];
    if (cmp) { const v = cmp.of[t.c], b = v == null ? null : bandFor([{ u: Math.round(v * 1e4) }], 'simple-regular').band; row.push(v == null ? null : v, b ? show(b) : null, b ? step(b, t.old) : null, b ? step(t.band, b) : null); }
    return row;
  });
  const funds = [['Fund', 'Category', 'YTM %', 'In the average?', 'Reason for another category', 'Range before this refresh', 'New range']];
  for (const c in cat) { const inUse = new Set(cat[c].use.map(x => x.r.name)); for (const { r, a, u } of cat[c].recs) { const p = prevOf(r), b = p && bandOf(p), w = want.get(r.name); funds.push([r.name, c, u == null ? null : pc(u), inUse.has(r.name) ? 'yes' : 'no', a.why || (a.keep ? 'keeps its range by setting' : ''), b ? show(b) : 'new', w ? show(w) : '']); } }
  const houses = [['Fund house', 'Fund', 'YTM % (the same as in an earlier monitor)']].concat(U.listed.flatMap(h => h.same.map(n => [h.house, n, now.rows.get(n).ytm])), U.others.map(([h, n]) => [h + ' (the house did update)', n, now.rows.get(n).ytm]));
  const wb = XLSX.utils.book_new(), add = (n, a, w) => { const s = XLSX.utils.aoa_to_sheet(a); s['!cols'] = w.map(x => ({ wch: x })); XLSX.utils.book_append_sheet(wb, s, n); }, orNone = a => a.length > 1 ? a : a.concat([['none']]);
  add('Ranges', top.concat([head], rows), [24, 10, 10, 11, 10, 10, 44, 10, 44, 12, 12, 10, 10, 60, 26, 14, 14, 14, 14, 14, 14, 14, 14, 18, 22]);
  add('Far from the median', orNone([['Category', 'Fund', 'YTM %', 'Category median %', 'AUM Cr']].concat(far)), [24, 60, 10, 12, 12]);
  add('Not updated', orNone(houses), [34, 70, 20]);
  if (one) add('This month only', [
    [`${one.decision}: ${one.direct ? one.direct.house + ' from the Direct monitor; ' : ''}${one.leaveOut.join(', ') || 'no house'} left out of the averages`],
    ['Category', 'Average as given %', 'Range as given', 'Average without these houses %', 'Range without them', 'Average used %', 'Range used']].concat(oneRows.map(x => x.map((v, i) => i % 2 && v != null ? pc(v) : v))), [24, 12, 14, 14, 14, 12, 14]);
  add('Funds', funds, [72, 24, 10, 10, 40, 14, 12]);
  add('Checks', R.log.map(l => [l]), [160]);
  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

module.exports = { readDecisions, readMap, readAccept, monthsTo, assign, bandFor, needed, overnightSign, oldPortfolios, schemeOf, houseReader, unchangedByHouse, pastTarget, monitorInfo, loadPage, readExcluded, readArgs, main, ALLOWED, median };
if (require.main === module) {
  main(process.argv.slice(2))
    .then(c => { process.exitCode = c; }, e => { if (!e.exit) console.error(e.stack); process.exitCode = e.exit || 2; });
}
