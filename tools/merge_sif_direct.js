// MONTHLY (step 8b, D130): bake the Direct plans of the SIFs into Centricity_SIF_Refresh.js's `var SIF_DIRECT` store, which
// the sibling copies into window.DIRECT_PERF on every load (the Regular/Direct switch, H.toDirect).
//
//   node tools/merge_sif_direct.js "<SIF Direct.xlsx>" --regular "<SIF Regular.xlsx>" --as-on "30th November 2026" --nav-date YYYY-MM-DD [--k 2.6] [--sibling <file>] [--apply]
//   node tools/merge_sif_direct.js --clear [--sibling <file>] [--apply]
//
// Dry run by default; --apply writes the store and the DATA_DATES.sifDirect line in ONE atomic write, only when every gate
// passes. Each run builds a new store (never merged with the last one). Every page SIF gets an entry; a blank Direct figure
// is an explicit null, which the page shows as a dash. Run it after merge_sif_monitor.js: --as-on must equal DATA_DATES.sif.
//
// The Regular file is the one of the same day (all SIFs). It must give the page's own Regular figures: the pair test runs on
// one Regular basis. The pair test (the owner's test, a hard gate): Direct minus Regular, absolute, per SIF and period, within
// [-0.05 pp, +0.05 pp + k pp x years x (1 + the Regular return of the period)] (SI: over the page's launch date). k: D130.
// Month End is the AUM date, not the return date (D133): a Direct row whose Month End is not the NAV date is only listed (NOTE), its figures are used.
//
// --clear (a month without a Direct file): an all-null entry for every page SIF, dated with the current DATA_DATES.sif, so
// Direct mode shows a dash and never last month's figure under the new Regular date.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const blocklib = require('./lib/blocklib.js');
const FL = require('./lib/fund_life');
const SB = require('./lib/si_basis');
const SD = require('./lib/sif_direct');

const K_D130 = 2.5;   // pp a year (D130), scaled by (1 + the Regular return of the period): the fee gap compounds on the fund's value; --k overrides it, with a warning
const USAGE = 'Usage: node tools/merge_sif_direct.js "<SIF Direct.xlsx>" --regular "<SIF Regular.xlsx>" --as-on "30th November 2026" --nav-date YYYY-MM-DD [--k ' + K_D130 + '] [--sibling <file>] [--apply]\n'
  + '       node tools/merge_sif_direct.js --clear [--sibling <file>] [--apply]';
const usage = msg => { if (msg) console.error('*** ' + msg); console.error(USAGE); process.exit(2); };

const VALUE_FLAGS = ['--regular', '--as-on', '--nav-date', '--k', '--sibling'], BOOL_FLAGS = ['--apply', '--clear'];
const opts = {}, positional = [];
{
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (VALUE_FLAGS.includes(a)) {
      if (i + 1 >= argv.length || argv[i + 1].startsWith('--')) usage(a + ' needs a value');
      if (a in opts) usage(a + ' given twice');
      opts[a] = argv[++i];
    } else if (BOOL_FLAGS.includes(a)) { if (a in opts) usage(a + ' given twice'); opts[a] = true; }
    else if (a.startsWith('--')) usage('unknown flag ' + a);
    else positional.push(a);
  }
}
const APPLY = !!opts['--apply'], CLEAR = !!opts['--clear'];
const SIB = opts['--sibling'] || path.join(__dirname, '..', 'site', 'Centricity_SIF_Refresh.js');
if (!fs.existsSync(SIB)) usage('sibling not found: ' + SIB);
let SRC = null, REG = null, ASON = null, NAV = null, K = K_D130;
if (CLEAR) {
  if (positional.length || ['--regular', '--as-on', '--nav-date', '--k'].some(f => f in opts)) usage('--clear takes no workbook, --regular, --as-on, --nav-date or --k');
} else {
  if (positional.length !== 1) usage(positional.length ? 'expected one Direct workbook, got ' + positional.length : null);
  SRC = positional[0]; REG = opts['--regular'];
  if (!REG) usage('--regular is required (the Regular SIF file of the same day, all SIFs)');
  if (!fs.existsSync(SRC)) usage('Direct workbook not found: ' + SRC);
  if (!fs.existsSync(REG)) usage('Regular workbook not found: ' + REG);
  if (path.resolve(SRC) === path.resolve(REG)) usage('the Direct and the Regular workbook are the same file');
  if (!opts['--as-on']) usage('--as-on is required (e.g. --as-on "30th November 2026")');
  try { ASON = blocklib.checkAsOn(opts['--as-on'], 'long'); } catch (e) { usage(e.message); }
  NAV = opts['--nav-date'];
  if (!NAV) usage('--nav-date is required (the NAV date of the files, YYYY-MM-DD)');
  { const err = FL.checkNavDate(NAV, FL.asOnToIso(ASON)); if (err) usage('--nav-date ' + err); }
  if ('--k' in opts) {
    if (!/^\d+(\.\d+)?$/.test(opts['--k']) || !(+opts['--k'] >= 0 && +opts['--k'] <= 10)) usage('--k must be a number of pp a year from 0 to 10');
    K = +opts['--k'];
  }
  // The file name goes into a `//` comment in the sibling; a line break would end the comment.
  if (/[\r\n\u2028\u2029]/.test(path.basename(SRC))) usage('Direct file name contains a line break');
}

const sibSrc = fs.readFileSync(SIB, 'utf8');
const page = blocklib.locate(sibSrc, 'var SIF = ').value;
const storeBefore = blocklib.locate(sibSrc, 'var SIF_DIRECT = ').value;
const SIF_LINE = /if \(window\.DATA_DATES\) window\.DATA_DATES\.sif = "([^"]*)";/;
const SIFD_RE = /if \(window\.DATA_DATES\) window\.DATA_DATES\.sifDirect = "[^"]*";([^\n]*)/;
const sifHits = (sibSrc.match(new RegExp(SIF_LINE.source, 'g')) || []).length, sifdHits = (sibSrc.match(new RegExp(SIFD_RE.source, 'g')) || []).length;
const sifDate = (SIF_LINE.exec(sibSrc) || [])[1] || null;
if (CLEAR) ASON = sifDate;

console.log(`sibling : ${path.basename(SIB)} (${page.length} SIF rows; store before: ${Object.keys(storeBefore).length} entries; DATA_DATES.sif ${JSON.stringify(sifDate)})`);
if (!CLEAR) { console.log(`Direct  : ${path.basename(SRC)}`); console.log(`Regular : ${path.basename(REG)}`); console.log(`as on   : ${ASON}, NAV date ${NAV}, k = ${K} pp a year${K !== K_D130 ? `   WARN: not the D130 value ${K_D130}` : ''}`); }
else console.log('mode    : --clear (an all-null entry for every page SIF)');

let fail = false;
const gate = (label, ok, detail) => { console.log(`GATE ${label}: ${ok ? 'PASS' : '*** FAIL ' + detail}`); if (!ok) fail = true; };
const pc = v => v == null ? '-' : (v * 100).toFixed(4);
let store;

if (CLEAR) store = SD.clearStore(page);
else {
  const D = SB.readSifMonitor(SRC), R = SB.readSifMonitor(REG);
  const cD = SB.checkSifMonitor(D, NAV, 'Direct'), cR = SB.checkSifMonitor(R, NAV, 'Regular');
  const J = SD.join(page, D.rows, R.rows), basis = SD.regularBasis(J.pairs, NAV), table = SD.pairTable(J.pairs, NAV, K);
  store = SD.buildStore(J.pairs, NAV);
  const bench = SD.sameBenchmarks(SD.readBenchmarks(SRC), SD.readBenchmarks(REG));

  console.log(`\nrows read: Direct ${D.rows.length}, Regular ${R.rows.length} (rows with neither a launch date nor an AUM are skipped)`);
  console.log(`\nPAIR TABLE (Direct minus Regular, absolute, before the yearly rate; SI over the page's launch date; band [${SD.LOW_PP}, ${SD.BASE_PP} + ${K} x years x (1 + Regular)] pp)`);
  console.log('state       period  years   Regular %   Direct %    D-R pp    band hi  SIF');
  for (const l of table) console.log(`${l.state.padEnd(11)} ${l.period.padEnd(6)} ${l.years.toFixed(3).padStart(6)} ${pc(l.reg).padStart(10)} ${pc(l.dir).padStart(10)} ${(l.diff == null ? '-' : l.diff.toFixed(4)).padStart(9)} ${l.hi.toFixed(3).padStart(9)}  ${l.name}`);
  const tested = table.filter(l => l.state === 'pass' || l.state === 'FAIL'), fails = table.filter(l => l.state === 'FAIL');
  const minD = tested.length ? Math.min(...tested.map(l => l.diff)) : null, maxR = tested.length ? Math.max(...tested.map(l => l.diff / Math.max(l.years, 1e-9))) : null;
  console.log(`pairs: ${tested.length} tested, ${tested.length - fails.length} pass, ${fails.length} fail; ${table.filter(l => l.state === 'no Direct').length} no Direct figure (dash), ${table.filter(l => l.state === 'no Regular').length} no Regular figure on the page (held), ${table.filter(l => l.state === 'none').length} neither, ${table.filter(l => l.state === 'month end').length} held (Direct Month End not the NAV date)`);
  console.log(`lowest D-R ${minD == null ? '-' : minD.toFixed(4)} pp; highest D-R per year ${maxR == null ? '-' : maxR.toFixed(3)} pp`);

  const incDiff = J.pairs.filter(x => x.d && x.d.inception && x.d.inception !== x.page.inception).map(x => `${x.page.name}: page ${x.page.inception}, Direct file ${x.d.inception} (page date kept)`);
  console.log(`\nDirect rows not on the page (not added; a Regular row is a separate task): ${J.directOnly.length}${J.directOnly.length ? '\n   ' + J.directOnly.join('\n   ') : ''}`);
  console.log(`Regular rows not on the page: ${J.regularOnly.length}`);
  console.log(`WARN launch date differs from the page: ${incDiff.length ? incDiff.join(' | ') : 'none'}`);
  console.log(`WARN held (the page has no Regular figure, so the Direct figure is not shown): ${basis.pageBlank.length ? basis.pageBlank.join(' | ') : 'none'}`);
  const stale = J.pairs.filter(x => SD.staleDirect(x, NAV)).map(x => `${x.page.name} (Month End ${x.d.monthEnd || 'blank'})`);
  console.log(`NOTE Direct row Month End (the AUM date) is not the NAV date, figures used (D133): ${stale.length ? stale.join(' | ') : 'none'}`);
  const margin = tested => tested.length ? Math.min(...tested.map(l => l.hi - l.diff)) : null;
  const tm = table.filter(l => l.state === 'pass' || l.state === 'FAIL'), mg = margin(tm), at = tm.find(l => l.hi - l.diff === mg);
  console.log(`smallest margin to the band: ${mg == null ? '-' : mg.toFixed(4) + ' pp (' + at.name + ' ' + at.period + ')'}`);
  console.log('');
  gate('Direct file has a Month End column', D.monthEndColumn, 'no "Month End" column: the date of each row cannot be checked');
  gate(`Direct file: every row a Direct plan, heading "Absolute", cells fit the launch dates on ${NAV}`, cD.ok, cD.fails.join('; '));
  gate(`Regular file: Regular plans, heading "Absolute", cells fit the launch dates on ${NAV}`, cR.ok, cR.fails.join('; '));
  gate('benchmark rows equal in both files', !bench.length, bench.slice(0, 4).join(' | '));
  gate('name join: one Direct and one Regular row for every page SIF, nothing ambiguous', !J.problems.length && J.pairs.every(x => x.d && x.r), J.problems.concat(J.pairs.filter(x => !x.d || !x.r).map(x => `${x.page.name}: ${x.d ? '' : 'no Direct row '}${x.r ? '' : 'no Regular row'}`)).join(' | '));
  gate('Regular file = the page\'s Regular figures (one basis)', !basis.differ.length, basis.differ.slice(0, 6).join(' | '));
  gate(`pair test, k = ${K}`, !fails.length, fails.map(l => `${l.name} ${l.period} ${l.diff.toFixed(2)} pp (band ${l.lo} to ${l.hi.toFixed(2)})`).join(' | '));
}

gate('as-on equals DATA_DATES.sif (the Direct store never sits under another Regular date)', !!ASON && ASON === sifDate && sifHits === 1, `(--as-on ${JSON.stringify(ASON)}, DATA_DATES.sif ${JSON.stringify(sifDate)}, ${sifHits} date line(s))`);
const storeProblems = SD.checkStore(store, page);
gate(`store: ${Object.keys(store).length} entries, one per page SIF, keys are SIF row names, fields r1m/r3m/r6m/si/si_abs, returns within +-300%`, !storeProblems.length, storeProblems.slice(0, 6).join(' | '));
gate('DATA_DATES.sifDirect line found exactly once', sifdHits === 1, `(${sifdHits} matches)`);

// ---------- the new sibling, in memory, and run in a sandbox ----------
let out = null, buildErr = null;
try {
  out = blocklib.spliceBlocks(sibSrc, [{ prefix: 'var SIF_DIRECT = ', value: store }]);
  const note = CLEAR ? 'cleared by tools/merge_sif_direct.js --clear (no Direct file)' : `baked from ${path.basename(SRC)}`;
  out = blocklib.replaceOnce(out, SIFD_RE, `if (window.DATA_DATES) window.DATA_DATES.sifDirect = ${JSON.stringify(ASON)};  // ${note}`, 'DATA_DATES.sifDirect line');
} catch (e) { buildErr = e.message; out = null; }
gate('new sibling built in memory', !!out, buildErr || '');
if (out) {
  const errs = [], sb = { console: { log() {}, warn() {}, error: (...a) => errs.push(a.join(' ')) }, window: { MASTER: [], DATA_DATES: {}, RATIONALE: {}, BENCHMARKS: {}, LIQUIDITY_MAP: {}, DIRECT_PERF: { 'ZZ Mutual Fund-Reg(G)': { r1m: 0.01 } } } };
  sb.window.window = sb.window;
  let ran = true;
  try { vm.createContext(sb); vm.runInContext(out, sb); } catch (e) { ran = false; errs.push(e.message); }
  const W = sb.window, a = W.__SIF_DIRECT_APPLIED || {}, dp = W.DIRECT_PERF || {};
  const same = Object.keys(store).every(n => JSON.stringify(dp[n]) === JSON.stringify(store[n]));
  gate('the new sibling runs: no error, every entry copied, none refused, MF entries kept, date set', ran && !errs.length && a.copied === page.length && (a.refused || []).length === 0 && same && dp['ZZ Mutual Fund-Reg(G)'] && W.DATA_DATES.sifDirect === ASON && W.DATA_DATES.sif === sifDate,
    `errors ${errs.join(' | ')}; copied ${a.copied} of ${page.length}; refused ${(a.refused || []).length}; same ${same}; sifDirect ${W.DATA_DATES.sifDirect}`);
}

const withFig = Object.values(store).filter(e => SD.KEYS.some(k => e[k] != null)).length;
console.log(`\nstore: ${Object.keys(store).length} entries, ${withFig} with at least one figure; si yearly (si_abs false) ${Object.values(store).filter(e => e.si_abs === false).length}, absolute ${Object.values(store).filter(e => e.si_abs === true).length}`);
if (fail) { console.error('\n*** gates failed - not writing'); process.exit(1); }
if (!APPLY) { console.log('\n[dry run] read every gate above, then pass --apply to write ' + path.basename(SIB)); process.exit(0); }
blocklib.writeFilesAtomic([{ file: SIB, content: out }]);
console.log(`\nwrote ${path.basename(SIB)} (${out.length} bytes; SIF_DIRECT ${JSON.stringify(store).length} bytes; DATA_DATES.sifDirect "${ASON}")`);
