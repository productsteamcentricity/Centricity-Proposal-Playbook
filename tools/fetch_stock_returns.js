// MONTHLY: calculate the returns of the listed shares (Direct Equity) from Excel's STOCKHISTORY (D89).
// It writes the workbook that merge_direct_equity_returns.js reads. It never changes the dashboard.
//
// Method (the owner's stock calculator): the closing price on the date, or of the last trading day before it, at
// most 14 days earlier (5Y: 60 days, as in the vendor files before). 3M, 6M, 1Y = P/Pn - 1; 2Y, 3Y, 5Y = (P/Pn)^(1/n) - 1. Past dates are month-ends when the
// date is one. Excel's prices are adjusted for splits, bonuses and demergers, but the series misses some and counts some twice.
// Such an action leaves a one-day break in the prices (the exchanges allow 20% a day). So, with the past prices of the --proof file:
// - the file differs by a factor, and a break of that size lies after our past date: the past price is corrected by the factor;
// - the break lies before our past date, or there is none although the factor is large: Excel's figure stays (the file misses a
//   demerger, a consolidation or a bonus);
// - everything else is a dash: a break that nothing explains, a factor without a break that may be either, a factor above 20.
// corrections.csv lists every such return with its reason.
//
// Usage (Windows with Microsoft 365 Excel, online; about 30 minutes for all shares, stop and rerun at will):
//   node tools/fetch_stock_returns.js --as-on 2026-11-30 --nse-list <EQUITY_L.csv> --work <folder> --out <returns.xlsx>
//   [--nse-list <SME_EQUITY_L.csv>]   more than one list is allowed (NSE website, "Securities available for trading")
//   [--proof <vendor returns.xlsx> --proof-as-on 2026-09-30]   same method as on that date against a file we trust
//   [--scan-bse 500000-544999]        once, and for new codes later: asks Excel which company stands behind each BSE code
//                                     (about 30 minutes; kept in --work as bse_names.csv, copy it to the next month's folder)
//   [--html <index.html>]             defaults to site/index.html (read only)
//   [--no-fetch]                      only calculate from what is already in --work
//
// --work keeps tickers.csv, names_*.csv, bse_names.csv, prices_*.csv and breaks_*.csv: a second run asks only for what is missing. Keep --work and
// --out local (monthly-updates/), never in site/.
// BSE prices are used where the BSE knows the share (as in the vendor files before), else NSE prices.
// Which share is which: 1. the NSE list, by ISIN; 2. Excel's Stocks data type, by the company name. A name Excel
// answers with another company name is used only when its returns agree with the --proof file; otherwise it is reported
// in unclear.csv and gets no return. Never a guess.
// Exit 0 = done, 1 = a check failed, 2 = wrong call, 3 = not complete (run the same command again).
const fs = require('fs'), path = require('path'), cp = require('child_process');
const XLSX = require('xlsx');
const B = require('./lib/blocklib.js');

const MAX_AGE = 14, MAX_AGE_5Y = 60;       // days between the date asked and the price used
const FACTOR = [1.15, 20];                 // a smaller difference is the market, a larger one is never used
const BIG = [0.6, 1.7], DAY = 1.3;         // a one-day move that is no trading; how far one day of trading (20%) and small actions can move a break
const SURE = 1.6;                          // an action of this size always leaves a break when it is missed or counted twice
const TENORS = [['3M', 3, 1], ['6M', 6, 1], ['1Y', 12, 1], ['2Y_CAGR', 24, 2], ['3Y_CAGR', 36, 3], ['5Y_CAGR', 60, 5]];
const EXCH = { 'Bombay Stock Exchange': 'XBOM', 'National Stock Exchange of India': 'XNSE' };

const clean = s => String(s == null ? '' : s).replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
// Company name without the parts that only differ in spelling ("The X & Y Ltd." = "X AND Y LIMITED").
const WORDS = { LIMITED: '', LTD: '', THE: '', COMPANY: 'CO', CORPORATION: 'CORP', INDUSTRIES: 'IND', INDS: 'IND' };
const normName = s => clean(s).toUpperCase().replace(/&/g, ' AND ').replace(/[.'`]/g, '').replace(/[^A-Z0-9]+/g, ' ').trim()
  .split(' ').map(w => (w in WORDS ? WORDS[w] : w)).join('');
const serial = iso => Math.round(Date.parse(iso + 'T00:00:00Z') / 864e5) + 25569;
// n months before an ISO date; a month-end stays a month-end.
function monthsBack(iso, n) {
  const [y, m, d] = iso.split('-').map(Number), last = (yy, mm) => new Date(Date.UTC(yy, mm, 0)).getUTCDate();
  const t = y * 12 + (m - 1) - n, yy = Math.floor(t / 12), mm = t % 12 + 1, end = last(yy, mm);
  return `${yy}-${String(mm).padStart(2, '0')}-${String(d === last(y, m) ? end : Math.min(d, end)).padStart(2, '0')}`;
}
const datesFor = iso => [iso, ...TENORS.map(t => monthsBack(iso, t[1]))];
// Returns in percent from { iso: [price, dateSerial] }; null where a price is missing or too old.
function returnsFor(px, iso) {
  const ok = (d, age = MAX_AGE) => { const v = px && px[d]; return v && v[0] > 0 && serial(d) - v[1] >= 0 && serial(d) - v[1] <= age ? v[0] : null; };
  const p = ok(iso), out = {};
  for (const [t, months, yrs] of TENORS) { const q = ok(monthsBack(iso, months), months === 60 ? MAX_AGE_5Y : MAX_AGE); out[t] = p && q ? (Math.pow(p / q, 1 / yrs) - 1) * 100 : null; }
  return out;
}
// The returns that are shown: returnsFor, checked for an action (split, bonus, consolidation) that the price series missed or counted twice.
// breaks: [day, day before, close before, close] of every day beyond the daily price limits. v: the share in the proof file.
// f = the past price of the series, as a multiple of the past price of the proof file (after the actions up to today).
// The limits allow 20% a day, so a missed or double-counted action shows as a break of about 1/f; a series without a break is adjusted.
function finalReturns(px, iso, breaks, v, proofIso) {
  const ret = returnsFor(px, iso), notes = [], ln = Math.log, size = b => ln(b[3] / b[2]), big = b => b[3] / b[2] < BIG[0] || b[3] / b[2] > BIG[1];
  const c = v && px && px[proofIso], S = {}, f = {};
  for (const [t, months] of TENORS) { const s = c && px[monthsBack(proofIso, months)]; S[t] = s ? s[1] : null; f[t] = s && v.close[t] > 0 && v.past[t] > 0 ? (s[0] / v.past[t]) / (c[0] / v.close[t]) : null; }
  const known = Object.values(f).filter(x => x !== null), both = known.some(x => x > 1.1) && known.some(x => x < 1 / 1.1);
  for (const [t, months, yrs] of TENORS) {
    if (ret[t] === null) continue;
    const q = px[monthsBack(iso, months)], raw = ret[t], k = f[t];
    const say = (what, r) => { ret[t] = r; notes.push({ tenor: t, what, factor: k === null ? '' : k.toFixed(3), raw: raw.toFixed(2), shown: r === null ? '' : r.toFixed(2) }); };
    if (!breaks) { say('not shown: the breaks of the price series are not known', null); continue; }
    const after = breaks.filter(b => b[0] > q[1]);
    // after the proof date no file can explain a break: a large one, or one after a halt of more than MAX_AGE days, is not shown
    if (after.some(b => (big(b) || b[0] - b[1] > MAX_AGE) && (!proofIso || b[0] > serial(proofIso)))) { say(proofIso ? 'not shown: the price jumps after the date of the proof file' : 'not shown: the price jumps, nothing to compare', null); continue; }
    if (k === null) { if (after.some(big)) say('not shown: the price jumps, nothing to compare', null); continue; }
    const off = Math.abs(ln(k));
    if (off < ln(FACTOR[0])) {
      if (after.some(big)) say('not shown: the price jumps, and the proof file has the same jump', null);
      else if (both && off > ln(1.02)) say('not shown: the proof file differs up and down', null);
      continue;
    }
    if (off > ln(FACTOR[1])) { say('not shown: the proof file differs by more than ' + FACTOR[1] + ' times', null); continue; }
    // which breaks since the past date of the proof file make up the factor, and do they lie in our period?
    const since = breaks.filter(b => b[0] > S[t] && b[0] <= serial(proofIso)).sort((a, b) => Math.abs(size(b)) - Math.abs(size(a))).slice(0, 8), found = new Set();
    for (let m = 1; m < 1 << since.length; m++) {
      const g = since.filter((b, n) => m >> n & 1), rest = since.filter((b, n) => !(m >> n & 1));
      if (Math.abs(g.reduce((a, b) => a + size(b), 0) + ln(k)) > ln(DAY) || rest.some(b => big(b) && b[0] > q[1])) continue;
      if (g.some(b => TENORS.some(([u]) => f[u] !== null && S[u] >= b[0] && Math.abs(ln(f[u] / k)) < ln(1.05)))) continue;   // the factor is there without this break
      const n = g.filter(b => b[0] > q[1]).length; found.add(n === g.length ? 'in' : n ? 'part' : 'before');
    }
    if (found.size === 1 && found.has('in') && both) say('not shown: the proof file differs up and down', null);
    else if (found.size === 1 && found.has('in')) say(k > 1 ? 'corrected: an action that the price series missed' : 'corrected: an action that the price series counts twice', (Math.pow(px[iso][0] / (q[0] / k), 1 / yrs) - 1) * 100);
    else if (found.size === 1 && found.has('before')) { if (after.some(big)) say('not shown: the price jumps and the factor is older', null); else say('kept: the action lies before our past date', raw); }
    else if (found.size) say('not shown: the proof file differs, and only a part of it lies in our period', null);
    else if (after.some(big)) say('not shown: the price jumps, but not as the proof file differs', null);
    else if (off >= ln(SURE)) say('kept: the price series has no break, so the proof file misses an action (demerger, consolidation, bonus)', raw);
    else if (k > 1 || both || plainRatio(k)) say('not shown: the proof file differs, and no break shows who is right', null);
    else say('kept: Excel has adjusted for more than the proof file (demerger or large dividend)', raw);
  }
  return { ret, notes };
}
// 0.8 = 4/5, 0.75 = 3/4, ...: the factor of a bonus or split, not of a demerger or a dividend
const plainRatio = k => [2, 3, 4, 5, 6].some(d => Math.abs(k * d - Math.round(k * d)) <= 0.001 * d);
function parseCsv(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r' && c !== '﻿') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const h = (rows.shift() || []).map(clean);
  return rows.filter(r => r.length > 1).map(r => Object.fromEntries(h.map((k, i) => [k, r[i] == null ? '' : r[i]])));
}
const readCsv = f => (fs.existsSync(f) ? parseCsv(fs.readFileSync(f, 'utf8')) : []);
const toCsv = (cols, rows) => [cols.join(','), ...rows.map(r => cols.map(c => '"' + String(r[c] == null ? '' : r[c]).replace(/"/g, '""') + '"').join(','))].join('\n') + '\n';

// The ticker of each share. names: answers of Excel (pass 1, pass 2) by record name; bse: answers for the BSE codes.
// alt: the same company on the BSE, for a share found on the NSE.
function pickTickers(shares, nseLists, names, bse = []) {
  const byIsin = new Map(), nseName = new Map(), bseName = new Map(), full = new Map();
  for (const r of bse) if (String(r.state) === '1' && EXCH[r.exchange] === 'XBOM' && r.code) { const k = normName(r.name), c = 'XBOM:' + r.code; bseName.set(k, bseName.has(k) && bseName.get(k) !== c ? null : c); }
  for (const l of nseLists) for (const r of l) {
    const isin = clean(r['ISIN NUMBER'] || r.ISIN_NUMBER), sym = clean(r.SYMBOL), nm = normName(r['NAME OF COMPANY'] || r.NAME_OF_COMPANY);
    if (!sym) continue;
    if (isin && !byIsin.has(isin)) byIsin.set(isin, 'XNSE:' + sym);
    full.set('XNSE:' + sym, nm);
    if (nm) nseName.set(nm, nseName.has(nm) && nseName.get(nm) !== 'XNSE:' + sym ? null : 'XNSE:' + sym);   // null: two companies of one name
  }
  const out = [], alt = (nm, tk) => bseName.get(nm) || bseName.get(full.get(tk)) || '';
  for (const s of shares) {
    const isin = clean(s.isin).toUpperCase();
    if (isin && byIsin.has(isin)) { out.push({ key: s.name, isin, ticker: byIsin.get(isin), alt: alt(normName(s.name), byIsin.get(isin)), how: 'NSE list, ISIN' }); continue; }
    const viaName = nseName.get(normName(s.name));
    if (viaName) { out.push({ key: s.name, isin, ticker: viaName, alt: alt(normName(s.name), viaName), how: 'NSE list, name' }); continue; }
    let best = null;
    for (const pass of names) {
      const a = pass.get(s.name), ex = a && EXCH[a.exchange];
      if (!a || String(a.state) !== '1' || !ex || !a.code) continue;
      const same = normName(a.name) === normName(s.name);
      if (same || !best) best = { key: s.name, isin, ticker: ex + ':' + a.code, how: same ? 'Excel, name' : 'Excel, other name', excelName: a.name };
      if (same) break;
    }
    const viaBse = bseName.get(normName(s.name));
    if (viaBse && (!best || best.how === 'Excel, other name')) best = { key: s.name, isin, ticker: viaBse, how: 'BSE code, name' };
    if (best && best.ticker.startsWith('XNSE:')) best.alt = alt(normName(s.name), best.ticker);
    out.push(best || { key: s.name, isin, ticker: '', how: 'not found' });
  }
  return out;
}
// How the returns of a price series on the proof date agree with the proof file (returns, because a later split changes every old price).
function evidence(p, v, iso) {
  const r = p && v ? returnsFor(p, iso) : {}; let same = 0, other = 0;
  for (const [k] of TENORS) if (r[k] != null && v.ret[k] != null) { const d = Math.abs(r[k] - v.ret[k]); if (d <= 1.5) same++; else if (d > 5) other++; }
  return { same, other, proven: same >= 3 && same > 2 * other };
}
// The same share on two exchanges: prices of the same days lie close together.
function sameShare(a, b) {
  let same = 0, other = 0;
  for (const d in a || {}) { const x = a[d], y = (b || {})[d]; if (x && y && Math.abs(x[1] - y[1]) <= 1) { if (Math.abs(x[0] / y[0] - 1) <= 0.05) same++; else other++; } }
  return same >= 1 && same >= 4 * other;
}
// Decides for each share which series is used, or why none is.
// - An NSE share is also asked on the BSE. The BSE series wins when it is the same share and gives as many
//   returns: the figures on the page were BSE figures, and a share that came to the NSE later has its history there.
// - "Excel, other name" counts only when the proof file agrees; one series for two shares only for the share it is proven for.
function settle(tickers, px, proof, proofIso, asOn) {
  const num = (p, iso) => Object.values(returnsFor(p, iso)).filter(v => v !== null).length;
  for (const t of tickers) {
    t.use = !!t.ticker; t.note = t.ticker ? '' : 'no ticker'; if (!t.ticker) continue;
    const v = proof && proof.get(t.key), a = px.get(t.ticker), b = t.alt && px.get(t.alt);
    let e = evidence(a, v, proofIso);
    if (b) { const g = evidence(b, v, proofIso); if ((sameShare(a, b) || g.proven) && num(b, asOn) >= num(a, asOn)) { t.ticker = t.alt; t.how += ', BSE prices'; e = g; } }
    Object.assign(t, { same: e.same, other: e.other, proven: e.proven });
    if (/^Excel, other name/.test(t.how) && !e.proven) { t.use = false; t.note = v ? 'another company name, the proof file does not agree' : 'another company name, nothing to compare'; }
    else if (!/ISIN/.test(t.how) && v && e.same === 0 && e.other >= 2) { t.use = false; t.note = 'same name, but no return agrees with the proof file'; }
  }
  const n = new Map(); for (const t of tickers) if (t.use) n.set(t.ticker, [...(n.get(t.ticker) || []), t]);
  for (const g of n.values()) if (g.length > 1) { const p = g.filter(t => t.proven); for (const t of g) if (p.length !== 1 || t !== p[0]) { t.use = false; t.note = 'ticker also found for another share'; } }
  return tickers;
}

module.exports = { normName, monthsBack, datesFor, returnsFor, finalReturns, parseCsv, pickTickers, settle, sameShare, serial, TENORS, MAX_AGE };
if (require.main !== module) return;

// --- command line ---
function usage(msg) {
  if (msg) console.error(msg);
  console.error('Usage: node tools/fetch_stock_returns.js --as-on YYYY-MM-DD --nse-list <EQUITY_L.csv> [--nse-list <more.csv>] --work <folder> --out <returns.xlsx>');
  console.error('       [--proof <vendor returns.xlsx> --proof-as-on YYYY-MM-DD] [--scan-bse 500000-544999] [--html <index.html>] [--no-fetch]');
  process.exit(2);
}
const o = { nse: [] }, argv = process.argv.slice(2), KEYS = { '--as-on': 'asOn', '--work': 'work', '--out': 'out', '--proof': 'proof', '--proof-as-on': 'proofAsOn', '--html': 'html', '--scan-bse': 'scan' };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--no-fetch') o.noFetch = true;
  else if (a === '--nse-list' && argv[i + 1]) o.nse.push(argv[++i]);
  else if (KEYS[a] && argv[i + 1]) o[KEYS[a]] = argv[++i];
  else usage(`unknown or incomplete argument: ${a}`);
}
const isDay = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !isNaN(Date.parse(s + 'T00:00:00Z')) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;
const html = o.html || path.join(__dirname, '..', 'site', 'index.html');
if (!isDay(o.asOn) || !o.nse.length || !o.work || !o.out) usage('--as-on, --nse-list, --work and --out are required');
const scan = /^(\d{6})-(\d{6})$/.exec(o.scan || ''); if (o.scan && (!scan || +scan[1] > +scan[2])) usage('--scan-bse needs two codes, such as 500000-544999');
if (!!o.proof !== !!o.proofAsOn || (o.proofAsOn && !isDay(o.proofAsOn))) usage('--proof and --proof-as-on go together');
for (const [label, p] of [['page', html], ...o.nse.map(p => ['NSE list', p]), ...(o.proof ? [['proof workbook', o.proof]] : [])]) if (!fs.existsSync(p)) usage(`*** ${label} not found: ${p}`);
for (const p of [o.work, o.out]) {   // local data: never where git or the site would take it
  const full = path.resolve(p); let d = full;
  while (d !== path.dirname(d) && !fs.existsSync(path.join(d, '.git'))) d = path.dirname(d);
  if (fs.existsSync(path.join(d, '.git')) && path.relative(d, full).split(path.sep)[0] !== 'monthly-updates') usage(`*** inside a repository only monthly-updates/ is allowed: ${full}`);
}
fs.mkdirSync(o.work, { recursive: true });
const W = f => path.join(o.work, f);
const shares = B.locate(fs.readFileSync(html, 'utf8'), 'window.MASTER = ').value.filter(r => r.product_class === 'Direct Equity');
const lists = o.nse.map(readCsv);
console.log(`shares on the page: ${shares.length} | NSE list rows: ${lists.map(l => l.length).join(' + ')}`);
if (!shares.length || lists.some(l => !l.length || !('SYMBOL' in l[0]))) { console.error('*** no shares on the page, or an NSE list without a SYMBOL column'); process.exit(1); }

function excel(mode, inRows, cols, outFile, dates, batch) {
  if (o.noFetch) return 0;
  const inFile = W('ask_' + mode + '.csv'); fs.writeFileSync(inFile, toCsv(cols, inRows));
  const a = ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'fetch_stock_returns.ps1'), '-Mode', mode, '-In', path.resolve(inFile), '-Out', path.resolve(outFile)];
  const r = cp.spawnSync('powershell.exe', [...a, ...(dates ? ['-Dates', dates.join(',')] : []), ...(batch ? ['-Batch', String(batch)] : [])], { stdio: 'inherit' });
  if (r.error) console.error(String(r.error.message));
  return r.status == null ? 1 : r.status;
}
const stop = c => { if (c === 3) console.error('*** not complete: run the same command again'); else if (c) console.error('*** Excel could not be asked'); if (c) process.exit(c === 3 ? 3 : 1); };

// 1. BSE codes, then the names the lists do not settle: as written, then written out in full
if (scan) stop(excel('names', Array.from({ length: scan[2] - scan[1] + 1 }, (_, i) => ({ key: +scan[1] + i, query: 'XBOM:' + (+scan[1] + i) })), ['key', 'query'], W('bse_names.csv'), null, 400));
const bse = readCsv(W('bse_names.csv')); if (bse.length) console.log(`BSE codes with a company: ${bse.filter(r => String(r.state) === '1').length}`);
const answers = f => new Map(readCsv(f).map(r => [r.key, r]));
let T = pickTickers(shares, lists, [], bse);
const ask1 = T.filter(t => !t.ticker).map(t => ({ key: t.key, query: t.key }));
stop(excel('names', ask1, ['key', 'query'], W('names_1.csv')));
T = pickTickers(shares, lists, [answers(W('names_1.csv'))], bse);
const ask2 = T.filter(t => t.how === 'not found' || t.how === 'Excel, other name').map(t => ({ key: t.key, query: t.key.replace(/\s+Ltd\.?$/i, ' Limited').replace(/&/g, 'and') }));
stop(excel('names', ask2, ['key', 'query'], W('names_2.csv')));
T = pickTickers(shares, lists, [answers(W('names_1.csv')), answers(W('names_2.csv'))], bse);

// 2. prices
const dates = [...new Set([...datesFor(o.asOn), ...(o.proof ? datesFor(o.proofAsOn) : [])])].sort();
const pxFile = W(`prices_${o.asOn}${o.proof ? '_' + o.proofAsOn : ''}.csv`);
const tickers = [...new Set(T.flatMap(t => [t.ticker, t.alt]).filter(Boolean))];
stop(excel('prices', tickers.map(t => ({ key: t, ticker: t })), ['key', 'ticker'], pxFile, dates));
const px = new Map(), breaks = new Map();
for (const r of readCsv(pxFile)) if (r.status === 'OK') px.set(r.key, Object.fromEntries(dates.map((d, i) => [d, r['p' + (i + 1)] && r['d' + (i + 1)] ? [+r['p' + (i + 1)], +r['d' + (i + 1)]] : null])));

// 3. the proof file: its returns, by ISIN and then by name
let proof = null;
if (o.proof) {
  const ws = XLSX.readFile(o.proof), g = XLSX.utils.sheet_to_json(ws.Sheets[ws.SheetNames[0]], { header: 1, defval: null });
  const h = g.findIndex(r => r.some(c => /company\s*name/i.test(clean(c)))), H = (g[h] || []).map(clean), col = re => H.findIndex(x => re.test(x));
  const ci = col(/isin/i), cn = col(/company\s*name/i), ct = TENORS.map(([t]) => [t, col(new RegExp('_' + t + '$', 'i')), col(new RegExp('_' + t + '_Close Price$', 'i')), col(new RegExp('_' + t + '_Prev Price$', 'i'))]);
  if (h < 0 || ci < 0 || ct.some(c => c[1] < 0)) { console.error('*** proof workbook: columns not found'); process.exit(1); }
  const vi = new Map(), vn = new Map();
  for (const r of g.slice(h + 1)) {
    const v = { ret: {}, close: {}, past: {} };
    for (const [t, c, pc, pp] of ct) if (typeof r[c] === 'number') { v.ret[t] = r[c]; v.close[t] = r[pc]; v.past[t] = r[pp]; }
    if (!Object.keys(v.ret).length) continue;
    if (clean(r[ci]) && !vi.has(clean(r[ci]))) vi.set(clean(r[ci]), v);
    if (!vn.has(normName(r[cn]))) vn.set(normName(r[cn]), v);
  }
  proof = new Map(); for (const s of shares) { const v = vi.get(clean(s.isin)) || vn.get(normName(s.name)); if (v) proof.set(s.name, v); }
}
settle(T, px, proof, o.proofAsOn, o.asOn);
// the one-day breaks of the series that are used
const brFile = W(`breaks_${o.asOn}${o.proof ? '_' + o.proofAsOn : ''}.csv`);
stop(excel('breaks', [...new Set(T.filter(t => t.use && px.has(t.ticker)).map(t => t.ticker))].map(t => ({ key: t, ticker: t })), ['key', 'ticker'], brFile, dates));
for (const r of readCsv(brFile)) if (r.status === 'OK') breaks.set(r.key, r.breaks ? r.breaks.split(';').map(x => x.split('|').map(Number)) : []);
fs.writeFileSync(W('tickers.csv'), toCsv(['key', 'isin', 'ticker', 'how', 'excelName', 'use', 'note', 'same', 'other'], T));
const unclear = T.filter(t => !t.use); fs.writeFileSync(W('unclear.csv'), toCsv(['key', 'isin', 'ticker', 'how', 'excelName', 'note'], unclear));
const count = (a, f) => { const c = {}; a.forEach(x => { const k = f(x); c[k] = (c[k] || 0) + 1; }); return Object.entries(c).map(([k, v]) => `${k} ${v}`).join(' | '); };
console.log('ticker from: ' + count(T, t => t.how)); console.log('not used   : ' + (count(unclear, t => t.note) || 'none'));
console.log(`prices     : ${px.size} of ${tickers.length} tickers answered`);

// 4. proof
if (proof) {
  const rows = []; console.log(`\nPROOF as on ${o.proofAsOn} (points of return)`);
  for (const [t] of TENORS) {
    let n = 0, a = 0, b = 0;
    for (const x of T) { const v = proof.get(x.key), r = x.use && px.has(x.ticker) ? returnsFor(px.get(x.ticker), o.proofAsOn)[t] : null; if (!v || v.ret[t] == null || r == null) continue; n++; const d = Math.abs(r - v.ret[t]); if (d <= 0.1) a++; if (d <= 1) b++; if (d > 1) rows.push({ name: x.key, ticker: x.ticker, how: x.how, tenor: t, ours: r.toFixed(2), file: v.ret[t].toFixed(2), diff: (r - v.ret[t]).toFixed(2) }); }
    console.log(`  ${t.padEnd(8)} ${String(n).padStart(5)} compared | within 0.1: ${(a / n * 100).toFixed(1)}% | within 1: ${(b / n * 100).toFixed(1)}%`);
  }
  fs.writeFileSync(W('proof_outliers.csv'), toCsv(['name', 'ticker', 'how', 'tenor', 'ours', 'file', 'diff'], rows));
}

// 5. the returns workbook, and what the page would lose
const tag = new Date(o.asOn + 'T00:00:00Z').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).replace(/Sept/, 'Sep').replace(/ /g, '');
const F = { '3M': 'r3m', '6M': 'r6m', '1Y': 'r1y', '2Y_CAGR': 'r2y', '3Y_CAGR': 'r3y', '5Y_CAGR': 'r5y' }, by = new Map(shares.map(s => [s.name, s])), had = {}, now = {}, lost = {};
const fixes = [], sheet = [['Company Name', 'CD_ISIN No', ...TENORS.map(([t]) => `Ret_${tag}_${t}`), 'Ticker', 'Found by']];
for (const x of T) {
  const z = x.use && px.has(x.ticker) ? finalReturns(px.get(x.ticker), o.asOn, breaks.get(x.ticker), proof && proof.get(x.key), o.proofAsOn) : { ret: {}, notes: [] }, r = z.ret, s = by.get(x.key);
  for (const c of z.notes) fixes.push({ name: x.key, ticker: x.ticker, ...c });
  for (const [t] of TENORS) { const a = s[F[t]] != null, b = r[t] != null; had[t] = (had[t] || 0) + a; now[t] = (now[t] || 0) + b; lost[t] = (lost[t] || 0) + (a && !b); }
  sheet.push([x.key, x.isin, ...TENORS.map(([t]) => (r[t] == null ? null : r[t])), x.use ? x.ticker : '', x.use ? x.how : x.note]);
}
fs.writeFileSync(W('corrections.csv'), toCsv(['name', 'ticker', 'tenor', 'what', 'factor', 'raw', 'shown'], fixes));
console.log('\nprice series checked: ' + (count(fixes, c => c.what) || 'nothing to correct') + ' (returns, in corrections.csv)');
console.log(`\nRETURNS as on ${o.asOn}\n  tenor    on the page  in the file  would lose it`);
for (const [t] of TENORS) console.log(`  ${t.padEnd(8)} ${String(had[t]).padStart(10)} ${String(now[t]).padStart(12)} ${String(lost[t]).padStart(10)} (${(lost[t] / had[t] * 100).toFixed(1)}%)`);
const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(sheet), 'Returns');
fs.mkdirSync(path.dirname(path.resolve(o.out)), { recursive: true }); XLSX.writeFile(wb, o.out);
console.log(`\nwrote ${o.out}\nlists in ${o.work}: tickers.csv, unclear.csv, corrections.csv${proof ? ', proof_outliers.csv' : ''}`);
