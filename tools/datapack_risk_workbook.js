// MONTHLY step 10a: turn an extracted MF Screener data pack (contract pr-datapack-v1) into the
// "Fund Risk Ratios & 3Y Rolling - All Funds" workbook that tools/merge_risk_matrix.js reads (D86, D92,
// D93, D136). This tool computes only two derived values (Jensen alpha and Correlation) and rounds; it
// never writes the page: merge_risk_matrix.js stays the only writer of RISK_MATRIX (D43).
//
//   node tools/datapack_risk_workbook.js "<extracted pack folder>" --out "<...\Fund Risk Ratios ....xlsx>"
//        [--cycle 2026-10-15] [--html site/index.html] [--pins tools/data/pins.json]
//        [--accept-provisional-stock-prices] [--apply]
//
// Dry run by default: every gate is checked and the counts are printed; --apply writes the workbook and
// a review TSV beside it (the lost list, unmatched keys and proposals), then prints the merge command.
// --cycle is required for a backfill pack (several cycle_<date>/ folders). Exit 0 ok, 1 gate, 2 usage (D72).
//
// The pack is untrusted data: it is read, never run. Extract the zip into a NEW folder OUTSIDE the
// repository (or a git-ignored one); a .zip, the repository root and tracked folders are refused.
// Identity (never fuzzy): owner pin (tools/data/pins.json "risk_pack": key -> scheme code) -> exact
// fund_name -> MASTER prev_name. Plan guard: a Regular key on a Direct pack row (or the reverse) gets
// dashes and is listed. Unmatched keys get proposals (same inception date, shared name words), never applied.
//
// OWNER-ONLY override (D138): --accept-provisional-stock-prices lets the validation gate pass on a
// PROVISIONAL pack only when blocking_failures is 1, VALIDATION_FAILED.md lists exactly one blocking item
// and it is the stock_prices_month_end.json 95% rule, and VALIDATION_REPORT.md's "## Blocking (1)" lists
// the same item (both files checked against the manifest's SHA-256). Any other or additional blocking
// failure still fails the gate. On a final pack the flag has no effect; without it nothing changes. Its
// use prints an OWNER OVERRIDE line, is named in the workbook's methodology row, and makes the refresh
// High risk (docs/MONTHLY_UPDATE_PROCESS.md step 10a).
//
// Requires: npm ci (xlsx 0.18.5)
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const cp = require('child_process');
const XLSX = require('xlsx');
const blocklib = require('./lib/blocklib.js');

const USAGE = 'Usage: node tools/datapack_risk_workbook.js "<extracted pack folder>" --out "<Fund Risk Ratios ....xlsx>" [--cycle YYYY-MM-DD] [--html site/index.html] [--pins tools/data/pins.json] [--accept-provisional-stock-prices] [--apply]';
const usage = msg => { if (msg) console.error('*** ' + msg); console.error(USAGE); process.exit(2); };
const stop = msg => { console.error('*** ' + msg); process.exit(1); };

// ---------- constants of record ----------
const CONTRACT = 'pr-datapack-v1', EXPORTER_MAJOR = 1;
const RF = 4.5;                       // D84: percent per year; the pack must state the same
// The pack's field -> workbook column. Fixed, no scaling, no auto-detect (percent points stay percent points).
const FIELDS = { be: 'beta_x', sd: 'std_dev_pct', sh: 'sharpe_x', so: 'sortino_x', ir: 'information_ratio_x', dc: 'down_capture_pct', r2: 'r_squared_pct' };
const HEADER = ['Fund Name', 'CMV', 'Wt %', 'Beta', 'SD (Ann.)', 'Alpha', 'Sortino', 'Sharpe', 'Corr.', 'Info Ratio', 'Down Cap.', '3Y Rolling', 'Rationale'];
const COLS = ['be', 'sd', 'al', 'so', 'sh', 'co', 'ir', 'dc', 'rr'];    // the order of HEADER[3..11]
const DP = { dc: 1 };                                                  // every other column 2 decimals
const BM_OK = /^[A-Za-z0-9 &().,+\/:-]{1,60}$/;                       // the label lands in inline script (R10)
const LOWCORR_BETA = 0.30;
// Definition tripwires (definitions.json): a changed definition stops the run; ask the owner (D92, D93).
const DEF_CHECKS = [
  ['risk-free 4.5% p.a.', d => /risk-free 4\.5% p\.a\./.test(d.risk_windows && d.risk_windows.risk_3y)],
  ['annualised x sqrt(252)', d => /sqrt\(252\)/.test(d.risk_windows && d.risk_windows.risk_3y)],
  ['population standard deviation', d => /population standard deviation/.test(d.risk_windows && d.risk_windows.risk_3y)],
  ['alpha is EXCESS CAGR (Jensen derived here)', d => /EXCESS CAGR/.test(d.alpha) && /Not Jensen/i.test(d.alpha)],
  ['Sortino = mean daily excess / SD of negative daily excess (D92)', d => /Sortino = \(mean daily excess \u00f7 SD of negative daily excess\) \u00d7 \u221a252/.test(JSON.stringify(d))],
  ['down capture on benchmark down days, x100', d => /Up\/down capture = mean fund daily return \/ mean benchmark daily return/.test(d.capture_and_tracking)],
];
// The one blocking failure the owner override accepts (D138): the stock-price coverage rule.
const STOCK_RULE = /^stock_prices_month_end\.json: [\d.]+% of domestic held ISINs have >= 36 monthly points \(\d+ of \d+; [\d.]+% of all \d+ held ISINs\) - the 95% rule fails$/;

// ---------- CLI (strict) ----------
const VALUE_FLAGS = ['--out', '--cycle', '--html', '--pins'], BOOL_FLAGS = ['--apply', '--accept-provisional-stock-prices'];
const opts = {}, positional = [];
{
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (VALUE_FLAGS.includes(a)) {
      if (i + 1 >= argv.length || argv[i + 1].startsWith('--')) usage(a + ' needs a value');
      if (a in opts) usage(a + ' given twice');
      opts[a] = argv[++i];
    } else if (BOOL_FLAGS.includes(a)) opts[a] = true;
    else if (a.startsWith('--')) usage('unknown flag ' + a);
    else positional.push(a);
  }
}
if (positional.length !== 1) usage(positional.length ? 'expected one pack folder, got ' + positional.length + ' positional arguments' : null);
const ROOT = path.resolve(__dirname, '..');
const PACK = path.resolve(positional[0]);
const HTML = path.resolve(opts['--html'] || path.join(ROOT, 'site', 'index.html'));
const APPLY = !!opts['--apply'];
if (/\.zip$/i.test(PACK)) usage('give the EXTRACTED folder, not the .zip (extract it into a new empty folder outside the repository)');
if (!fs.existsSync(PACK) || !fs.statSync(PACK).isDirectory()) usage('pack folder not found: ' + PACK);
if (!fs.existsSync(HTML)) usage('page not found: ' + HTML);
const PINS_FILE = path.resolve(opts['--pins'] || path.join(ROOT, 'tools', 'data', 'pins.json'));   // --pins: tests only
if (!fs.existsSync(PINS_FILE)) usage('pins file not found: ' + PINS_FILE);
if (!opts['--out']) usage('--out is required (the workbook to write, under monthly-updates/<month>/)');
const OUT = path.resolve(opts['--out']);
if (!/\.xlsx$/i.test(OUT)) usage('--out must name an .xlsx file');
if (!fs.existsSync(path.dirname(OUT))) usage('--out folder not found: ' + path.dirname(OUT));
if (opts['--cycle'] && !/^20\d\d-\d\d-\d\d$/.test(opts['--cycle'])) usage('--cycle must be YYYY-MM-DD');

// A pack folder or an output inside the repository must be git-ignored; the root itself never.
const inside = (p, dir) => { const r = path.relative(dir, p); return r === '' || (!r.startsWith('..') && !path.isAbsolute(r)); };
for (const [what, p] of [['pack folder', PACK], ['--out', OUT]]) {
  if (!inside(p, ROOT)) continue;
  if (path.relative(ROOT, p) === '') usage(what + ' is the repository root');
  const r = cp.spawnSync('git', ['check-ignore', '-q', p], { cwd: ROOT });
  if (r.status !== 0) usage(what + ' is inside the repository and not git-ignored: ' + path.relative(ROOT, p));
}

// ---------- read and verify the pack ----------
const readJson = (file, what) => {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { usage(what + ' not readable: ' + path.basename(file) + ' (' + e.message.split('\n')[0] + ')'); }
};
const manPath = path.join(PACK, 'manifest.json');
if (!fs.existsSync(manPath)) usage('no manifest.json in ' + PACK);
const MAN = readJson(manPath, 'manifest');
const gates = [];
const gate = (label, ok, detail) => gates.push([label, !!ok, detail || '']);

gate('contract ' + CONTRACT, MAN.contract_version === CONTRACT, 'pack says ' + MAN.contract_version);
gate('exporter major ' + EXPORTER_MAJOR, String(MAN.exporter_version || '').split('.')[0] === String(EXPORTER_MAJOR), 'pack says ' + MAN.exporter_version);
const V = MAN.validation || {};
const OVERRIDE = !!opts['--accept-provisional-stock-prices'] && V.provisional === true;   // on a final pack the flag has no effect
if (!OVERRIDE) gate('validation final (not provisional), 0 blocking', V.provisional === false && V.blocking_failures === 0, `provisional=${V.provisional} blocking=${V.blocking_failures}`);

const backfill = Array.isArray(MAN.cycles) && MAN.cycles.length > 0;
let CYCLE = opts['--cycle'] || null, sub = '';
if (backfill) {
  if (!CYCLE) usage('this is a backfill pack: --cycle is required (one of ' + MAN.cycles.map(c => c.cycle).join(', ') + ')');
  if (!MAN.cycles.some(c => c.cycle === CYCLE)) usage('--cycle ' + CYCLE + ' is not in the pack: ' + MAN.cycles.map(c => c.cycle).join(', '));
  sub = 'cycle_' + CYCLE + '/';
} else {
  CYCLE = CYCLE || MAN.cycle_date;
  if (CYCLE !== MAN.cycle_date) usage('--cycle ' + CYCLE + ' differs from the pack cycle ' + MAN.cycle_date);
}
const VF = 'VALIDATION_FAILED.md', VR = 'VALIDATION_REPORT.md';
const READ = ['definitions.json', sub + 'funds.json', ...(OVERRIDE ? [VF, VR] : [])];
const files = Array.isArray(MAN.files) ? MAN.files : [];
const hashes = {};
for (const rel of READ) {
  const fp = path.join(PACK, rel);
  const e = files.find(f => f.name === rel);
  if (!fs.existsSync(fp)) { gate('file present: ' + rel, false, 'missing'); continue; }
  const buf = fs.readFileSync(fp);
  const h = crypto.createHash('sha256').update(buf).digest('hex');
  hashes[rel] = h;
  gate('SHA-256 and bytes = manifest: ' + rel, e && e.sha256 === h && e.bytes === buf.length, e ? 'mismatch' : 'not in the manifest');
}
if (OVERRIDE) {   // D138: exactly one blocking item, the stock-price 95% rule, in both validation files
  const md = f => (fs.existsSync(path.join(PACK, f)) ? fs.readFileSync(path.join(PACK, f), 'utf8').replace(/\r\n/g, '\n') : '');
  const bullets = s => s.split('\n').filter(l => /^\s*[-*] /.test(l)).map(l => l.replace(/^\s*[-*] /, '').trim());
  const failed = bullets(md(VF));
  const sec = /^## Blocking \((\d+)\)\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(md(VR));
  const reported = sec ? bullets(sec[2]) : [];
  gate('validation provisional, the only blocking failure is the stock-price 95% rule (OWNER OVERRIDE --accept-provisional-stock-prices)',
    V.blocking_failures === 1 && failed.length === 1 && STOCK_RULE.test(failed[0]) && sec && sec[1] === '1' && reported.length === 1 && reported[0] === failed[0],
    `blocking=${V.blocking_failures}  ${VF} items=${failed.length}  ${VR} Blocking (${sec ? sec[1] : 'none'}) items=${reported.length}` +
    (failed.length === 1 && !STOCK_RULE.test(failed[0]) ? '  not the stock-price rule: ' + failed[0].slice(0, 120) : ''));
}
const failedEarly = gates.filter(g => !g[1]);
if (failedEarly.length) { failedEarly.forEach(([l, , d]) => console.error(`GATE ${l}: *** FAIL  ${d}`)); stop('pack gates failed - nothing read further'); }

// Exporter 1.2.2 wraps the definitions: {as_on, contract_version, cycle_date, records, source_files}. The
// records are read only from a wrapper of this contract and cycle; anything else is the old top-level shape.
const DEFS_RAW = readJson(path.join(PACK, 'definitions.json'), 'definitions');
const DEFS_WRAPPED = !!(DEFS_RAW && DEFS_RAW.contract_version === CONTRACT && DEFS_RAW.cycle_date === CYCLE &&
  DEFS_RAW.records && typeof DEFS_RAW.records === 'object' && !Array.isArray(DEFS_RAW.records));
const DEFS = DEFS_WRAPPED ? DEFS_RAW.records : DEFS_RAW;
for (const [label, test] of DEF_CHECKS) { let ok = false; try { ok = test(DEFS); } catch (_) { ok = false; } gate('definition: ' + label, ok, 'definitions.json wording changed: ask the owner'); }
const FUNDS = readJson(path.join(PACK, sub + 'funds.json'), 'funds');
const RECS = Array.isArray(FUNDS.records) ? FUNDS.records : [];
gate('funds.json contract and cycle', FUNDS.contract_version === CONTRACT && FUNDS.cycle_date === CYCLE && FUNDS.as_on && FUNDS.as_on.returns === CYCLE,
  `contract=${FUNDS.contract_version} cycle=${FUNDS.cycle_date} returns as on=${FUNDS.as_on && FUNDS.as_on.returns}`);
// Required paths: named when absent from every equity/hybrid record.
const EQ = RECS.filter(r => r && r.family === 'equity_hybrid_scored');
const REQUIRED = ['fund_name', 'scheme_code', 'extras.plan', 'inception_date', 'benchmark.name', 'benchmark.basis', 'benchmark.is_proxy', 'returns.return_3y_pct',
  'benchmark_returns.return_3y_pct', 'rolling_summary.r3y_5y.average_pct', ...Object.values(FIELDS).map(f => 'risk_3y.' + f)];
const getPath = (o, p) => p.split('.').reduce((x, k) => (x == null ? undefined : x[k]), o);
const missingPaths = REQUIRED.filter(p => !EQ.some(r => getPath(r, p) !== undefined && getPath(r, p) !== null));
gate('required field paths present', EQ.length > 0 && missingPaths.length === 0, missingPaths.join(', ') || 'no equity/hybrid records');

// ---------- the page side ----------
const PAGE = fs.readFileSync(HTML, 'utf8');
const MASTER = blocklib.locate(PAGE, 'window.MASTER = ').value;
const OLD = blocklib.locate(PAGE, 'window.RISK_MATRIX = ').value;
const KEYS = Object.keys(OLD);
const mByName = new Map(MASTER.map(f => [f.name, f]));
const PINFILE = JSON.parse(fs.readFileSync(PINS_FILE, 'utf8'));
const PINS = PINFILE.risk_pack || {};
// A25: a key with an edge space must be listed in trailing_space.risk_pack, and every listed one must be a pin.
const edge = Object.keys(PINS).filter(k => k !== k.trim()).sort();
const edgeListed = ((PINFILE.trailing_space || {}).risk_pack || []).slice().sort();
gate('risk_pack edge spaces = trailing_space.risk_pack (A25)', JSON.stringify(edge) === JSON.stringify(edgeListed), 'pins ' + JSON.stringify(edge) + ' vs list ' + JSON.stringify(edgeListed));

// ---------- identity ----------
const byName = new Map(), byCode = new Map();
for (const r of RECS) {
  if (!byName.has(r.fund_name)) byName.set(r.fund_name, []);
  byName.get(r.fund_name).push(r);
  const c = String(r.scheme_code);
  if (!byCode.has(c)) byCode.set(c, []);
  byCode.get(c).push(r);
}
const keyIsDirect = k => /\bDirect\b|-Dir\b/i.test(k);
const recIsDirect = r => /^direct$/i.test(String((r.extras && r.extras.plan) || ''));
const badPins = [];
for (const [k, code] of Object.entries(PINS)) {
  if (!Object.prototype.hasOwnProperty.call(OLD, k)) badPins.push(JSON.stringify(k) + ' is not a RISK_MATRIX key (names are byte-exact)');
  else if ((byCode.get(String(code)) || []).length !== 1) badPins.push(JSON.stringify(k) + ' -> ' + code + ': ' + (byCode.get(String(code)) || []).length + ' pack rows');
}
gate('every risk_pack pin is a key and one pack row', badPins.length === 0, badPins.slice(0, 5).join(' | '));

const MATCH = {}, tiers = { pin: 0, exact: 0, prev: 0 }, planMismatch = [], unmatched = [], dupName = [], claims = new Map();
for (const k of KEYS) {
  let hits = null, tier = null;
  if (PINS[k] != null) { hits = byCode.get(String(PINS[k])) || []; tier = 'pin'; }
  else if (byName.has(k)) { hits = byName.get(k); tier = 'exact'; }
  else {
    const m = mByName.get(k);
    const prevs = m ? [m.prev_name, ...(Array.isArray(m.prev_names) ? m.prev_names : [])].filter(Boolean) : [];
    const p = prevs.find(n => byName.has(n));
    if (p) { hits = byName.get(p); tier = 'prev'; }
  }
  if (!hits || !hits.length) { unmatched.push(k); continue; }
  if (hits.length > 1) { dupName.push(k); continue; }
  const r = hits[0];
  if (recIsDirect(r) !== keyIsDirect(k)) { planMismatch.push([k, r]); continue; }
  const c = String(r.scheme_code);
  if (claims.has(c)) { dupName.push(k + ' and ' + claims.get(c) + ' on scheme ' + c); continue; }
  claims.set(c, k);
  MATCH[k] = { r, tier };
  tiers[tier]++;
}
gate('no key on a duplicated pack name or a pack row claimed twice', dupName.length === 0, dupName.slice(0, 5).join(' | '));

// ---------- values ----------
const round = (x, dp) => { const f = Math.pow(10, dp); const v = Math.sign(x) * Math.round(Math.abs(x) * f + 1e-9) / f; return v === 0 ? 0 : v; };
const num = v => (typeof v === 'number' && isFinite(v) ? v : null);
const notFinite = [];
const ROW = {};
for (const k of KEYS) {
  const m = MATCH[k];
  const out = {};
  if (m) {
    const r = m.r, rk = r.risk_3y || {};
    for (const [col, f] of Object.entries(FIELDS)) {
      const v = rk[f];
      if (v != null && num(v) == null) notFinite.push(k + ' ' + f);
      if (num(v) != null && col !== 'r2') out[col] = v;
    }
    const be = num(rk.beta_x), r2 = num(rk.r_squared_pct);
    if (be != null && r2 != null && r2 >= 0) out.co = Math.sign(be) * Math.sqrt(r2 / 100);
    const rp = num(getPath(r, 'returns.return_3y_pct')), rm = num(getPath(r, 'benchmark_returns.return_3y_pct'));
    const tri = r.benchmark && r.benchmark.basis === 'TRI' && r.benchmark.is_proxy === false;
    if (be != null && rp != null && rm != null && tri) out.al = (rp - RF) - be * (rm - RF);     // Jensen (D93c)
    const roll = getPath(r, 'rolling_summary.r3y_5y');
    if (roll && roll.available === true && num(roll.average_pct) != null) out.rr = roll.average_pct;
    for (const c of COLS) if (out[c] != null) out[c] = round(out[c], DP[c] || 2);
    out.bm = (r.benchmark && r.benchmark.name) || '';
    out.fl = be != null && Math.abs(be) < LOWCORR_BETA ? 'Low correlation to benchmark (beta < 0.30): relative ratios unreliable' : '';
  }
  ROW[k] = out;
}
gate('every number finite', notFinite.length === 0, notFinite.slice(0, 5).join(' | '));
const badBm = KEYS.filter(k => ROW[k].bm && !BM_OK.test(ROW[k].bm));
gate('benchmark labels pass the whitelist', badBm.length === 0, badBm.slice(0, 3).map(k => JSON.stringify(ROW[k].bm)).join(' | '));

// Scale tripwire against the live table (clean = no reliability flag): a percent/decimal slip moves the median 100x.
const median = a => { const s = a.filter(x => isFinite(x)).sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : NaN; };
const scale = {};
for (const c of ['be', 'sd', 'co', 'dc', 'rr']) {
  scale[c] = median(KEYS.filter(k => OLD[k][c] != null && OLD[k][c] !== 0 && !OLD[k].fl && ROW[k][c] != null).map(k => ROW[k][c] / OLD[k][c]));
}
const badScale = Object.entries(scale).filter(([, v]) => !(v >= 0.97 && v <= 1.03));
gate('scale tripwire: median new/live within 0.97-1.03 on be sd co dc rr', badScale.length === 0, badScale.map(([c, v]) => c + '=' + v).join(' '));

// ---------- report ----------
const AS_ON = (() => { const [y, mo, d] = CYCLE.split('-').map(Number); return d + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][mo - 1] + ' ' + y; })();
const cnt = (obj, c) => KEYS.filter(k => obj[k] && obj[k][c] != null).length;
console.log(`pack      : ${path.basename(PACK)}  kind=${MAN.kind}  exporter ${MAN.exporter_version}  generated ${MAN.generated_at}`);
console.log(`cycle     : ${CYCLE}  (label "${AS_ON}")  funds.json sha256 ${hashes[sub + 'funds.json'].slice(0, 16)}  records ${RECS.length}`);
if (DEFS_WRAPPED) console.log(`defs      : definitions.json wrapped (${CONTRACT}, cycle ${CYCLE}): tripwires read its records`);
if (OVERRIDE) console.log(`*** OWNER OVERRIDE (D138) --accept-provisional-stock-prices: PROVISIONAL pack accepted; its only blocking failure is the stock-price 95% rule. This refresh is High risk; record it.`);
else if (opts['--accept-provisional-stock-prices']) console.log('note      : --accept-provisional-stock-prices has no effect: the pack is not provisional');
console.log(`keys      : ${KEYS.length} RISK_MATRIX keys of ${path.basename(HTML)}`);
console.log(`identity  : pin=${tiers.pin}  exact=${tiers.exact}  prev_name=${tiers.prev}  plan mismatch=${planMismatch.length}  unmatched=${unmatched.length}  pins in file=${Object.keys(PINS).length}`);
planMismatch.forEach(([k, r]) => console.log(`   plan    ${k}  -> pack row is ${r.extras.plan}: ${r.fund_name}`));
// Proposals: same inception date and at least two shared name words, Regular Growth rows only (never applied).
const words = s => new Set(String(s).toLowerCase().replace(/\((g|growth)\)|-reg\b|regular/g, ' ').split(/[^a-z0-9&]+/).filter(w => w.length > 2));
const proposals = {};
for (const k of unmatched) {
  const m = mByName.get(k), inc = m && m.inception ? String(m.inception).slice(0, 10) : null, wk = words(k);
  proposals[k] = inc ? RECS.filter(r => r.extras && r.extras.plan === 'Regular' && String(r.inception_date || '').slice(0, 10) === inc &&
    [...words(r.fund_name)].filter(w => wk.has(w)).length >= 2).map(r => r.fund_name + ' [' + r.scheme_code + ']') : [];
  console.log(`   unmatched ${k}${proposals[k].length ? '  ? ' + proposals[k].join(' ; ') : '  (no proposal)'}`);
}
console.log(`\ncolumn     live -> new`);
for (const c of COLS) console.log(`  ${c.padEnd(8)} ${String(cnt(OLD, c)).padStart(5)} -> ${cnt(ROW, c)}`);
console.log(`  flags    ${String(KEYS.filter(k => OLD[k].fl).length).padStart(5)} -> ${KEYS.filter(k => ROW[k].fl).length}`);
console.log(`  bm label from the pack: ${KEYS.filter(k => ROW[k].bm).length} (the rest keep their current label in the merge)`);
console.log(`  scale (median new/live): ${Object.entries(scale).map(([c, v]) => c + ' ' + v.toFixed(3)).join('  ')}`);
const lostBe = KEYS.filter(k => OLD[k].be != null && ROW[k].be == null);
const gainBe = KEYS.filter(k => OLD[k].be == null && ROW[k].be != null);
console.log(`  Beta lost by ${lostBe.length} key(s), gained by ${gainBe.length} (the merge's --accept-metrics-drop counts the LOST set)`);

const reason = k => {
  if (unmatched.includes(k)) return 'not matched in the pack';
  const pm = planMismatch.find(([x]) => x === k); if (pm) return 'pack row is ' + pm[1].extras.plan + ' plan';
  if (!MATCH[k]) return 'duplicate or double claim';
  const r = MATCH[k].r, st = (r.status || {})['risk_3y.beta_x'];
  return st || (ROW[k].be == null ? 'no beta' : '');
};

console.log('');
let pass = true;
for (const [label, ok, detail] of gates) { console.log(`GATE ${label}: ${ok ? 'PASS' : '*** FAIL'}${ok || !detail ? '' : '  ' + detail}`); if (!ok) pass = false; }
if (!pass) stop('gates failed - not writing');

const mergeCmd = `node tools/merge_risk_matrix.js "${OUT}" --as-on "${AS_ON}" --accept-metrics-drop ${lostBe.length} [--apply]   (the override only after the owner has read the lost list; without it the merge stops at gate 5)`;
if (!APPLY) { console.log(`\n[dry run] would write ${path.basename(OUT)} and its review TSV; then:\n  ${mergeCmd}`); process.exit(0); }

// ---------- write ----------
const dash = v => (v == null ? '-' : v);
const methodology = `Source: MF Screener data pack ${CONTRACT}, exporter ${MAN.exporter_version}, cycle ${CYCLE}; trailing 3 years to the cycle date; risk-free ${RF}% p.a.; ` +
  `each fund against its own benchmark; Alpha = Jensen derived from 3Y fund and benchmark returns and Beta (TRI benchmarks only); Correlation = sign(Beta) x sqrt(R-squared); ` +
  `Sortino as the pack defines it; 3Y Rolling = 3-year windows over 5 years; "-" = not available.` +
  (OVERRIDE ? ' PROVISIONAL pack accepted by owner override (--accept-provisional-stock-prices, D138): its only blocking failure is the stock-price 95% rule.' : '');
const sheet1 = [[`RISK RATIOS & 3Y ROLLING RETURN - ALL FUNDS (as on ${AS_ON})`], [methodology], [], HEADER,
  ...KEYS.map(k => [k, null, null, ...COLS.map(c => dash(ROW[k][c])), null])];
const sheet2 = [[`DATA FLAGS (as on ${AS_ON})`], ['Benchmark Used = the pack\'s benchmark name; Data Flag only for |beta| < 0.30.'], [],
  ['Fund Name', 'Category', 'Benchmark Used', 'NAV Days in 3Y Window', 'Data Flag'],
  ...KEYS.filter(k => ROW[k].bm || ROW[k].fl).map(k => [k, (mByName.get(k) || {}).sub_category || '', ROW[k].bm || '', '', ROW[k].fl || ''])];
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(sheet1), 'Risk Ratios & 3Y Rolling');
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(sheet2), 'Data Flags');
const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
const TSV = OUT.replace(/\.xlsx$/i, ' - review.tsv');
const tsvRows = [['key', 'tier', 'pack fund_name', 'scheme_code', 'live be', 'new be', 'live sd', 'new sd', 'reason', 'proposals']];
for (const k of KEYS) {
  const lost = (OLD[k].be != null && ROW[k].be == null) || (OLD[k].sd != null && ROW[k].sd == null);
  const gained = (OLD[k].be == null && ROW[k].be != null) || (OLD[k].sd == null && ROW[k].sd != null);
  if (!lost && !gained && MATCH[k]) continue;
  const m = MATCH[k], pm = planMismatch.find(([x]) => x === k);
  const r = m ? m.r : (pm ? pm[1] : null);
  tsvRows.push([k, m ? m.tier : (pm ? 'plan mismatch' : 'unmatched'), r ? r.fund_name : '', r ? r.scheme_code : '', dash(OLD[k].be), dash(ROW[k].be), dash(OLD[k].sd), dash(ROW[k].sd),
    (lost ? 'LOST: ' : gained ? 'GAINED: ' : '') + reason(k), (proposals[k] || []).join(' ; ')]);
}
blocklib.writeFileAtomic(OUT, buf);
blocklib.writeFileAtomic(TSV, tsvRows.map(r => r.join('\t')).join('\n') + '\n');
console.log(`\nwrote ${OUT} (${buf.length} bytes, ${KEYS.length} rows)`);
console.log(`wrote ${TSV} (${tsvRows.length - 1} rows)`);
console.log(`next:\n  ${mergeCmd}`);
