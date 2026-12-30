// MONTHLY: bake the SIF Monitor into Centricity_SIF_Refresh.js's embedded `var SIF` block, so
// the dashboard ships with SIF returns already filled instead of the blanks it carried while
// DATA_DATES.sif read "—".
//
// Runs the sibling's OWN REFRESH.parseSif over the workbook inside a Node vm sandbox — the same
// trick bake_month.js uses — so what is baked in is byte-for-byte what the Section 7 "SIF
// Monitor" card would produce from the same file. There is no second parser to drift.
//
//   node tools/merge_sif_monitor.js "<SIF Monitor_<date>.xlsx>" --as-on "31st August 2026" --nav-date YYYY-MM-DD [--accept-nav-date YYYY-MM-DD] [--sibling site/Centricity_SIF_Refresh.js] [--skip-new] [--apply]
//
// --accept-nav-date: a NAV date that is not the date of the label (or the Friday before a weekend) stops the run; this accepts
// that one date, only after the owner's answer (B10, D91).
// --skip-new: do not add schemes the page does not have (they are listed as SKIPPED); existing rows are updated as usual.
//
// --as-on is required and must be a plain long label ("31st August 2026"), so new SIF numbers can
// never sit under last month's date (KNOWN_ISSUES A16). Unknown flags are refused (exit 2).
//
// --nav-date is required too: the NAV date of the file (October 2026: 2026-11-02 under the label "31st October 2026"). The
// monitor's SINCE INCEPTION is absolute, and parseSif stores it as a yearly rate on that date for every SIF one year old or
// more (D123). Give the REGULAR file. The source gate refuses a file with Direct plan rows, with a heading other than
// "Absolute", with another date at its top, or whose 1M/3M/6M cells do not fit the launch dates on --nav-date. It cannot see
// a NAV date that is wrong by a few days; one day moves a yearly rate by up to about 7 bp.
//
// Also stamps the as-on date into the sibling's DATA_DATES.sif fallback, which is what the page
// shows before anyone uploads anything. The SIF block and that date line are built in memory and
// land in ONE atomic write, only after every gate has passed.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const XLSX = require('xlsx');
const blocklib = require('./lib/blocklib.js');
const FL = require('./lib/fund_life');
const SB = require('./lib/si_basis');

const USAGE = 'Usage: node tools/merge_sif_monitor.js "<SIF Monitor_<date>.xlsx>" --as-on "31st August 2026" --nav-date YYYY-MM-DD [--accept-nav-date YYYY-MM-DD] [--sibling site/Centricity_SIF_Refresh.js] [--skip-new] [--apply]';
const usage = msg => { if (msg) console.error('*** ' + msg); console.error(USAGE); process.exit(2); };

// Strict CLI: one positional source, the value flags below, and --apply. Anything else (for
// example a stray `--html site/index.html`) is refused instead of being mistaken for the source.
const VALUE_FLAGS = ['--as-on', '--nav-date', '--accept-nav-date', '--sibling'], BOOL_FLAGS = ['--apply', '--skip-new'];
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
if (positional.length !== 1) usage(positional.length ? 'expected one SIF Monitor workbook, got ' + positional.length + ' positional arguments' : null);
const APPLY = !!opts['--apply'];
const SIB = opts['--sibling'] || path.join(__dirname, '..', 'site', 'Centricity_SIF_Refresh.js');
const SRC = positional[0];
if (!opts['--as-on']) usage('--as-on is required (e.g. --as-on "31st August 2026")');
let ASON;
try { ASON = blocklib.checkAsOn(opts['--as-on'], 'long'); } catch (e) { usage(e.message); }
if (!fs.existsSync(SRC)) usage('source not found: ' + SRC);
if (!fs.existsSync(SIB)) usage('sibling not found: ' + SIB);
const NAV_DATE = opts['--nav-date'];
if (!NAV_DATE) usage('--nav-date is required (the NAV date of the file, YYYY-MM-DD)');
{ const err = FL.checkNavDate(NAV_DATE, FL.asOnToIso(ASON)); if (err) usage('--nav-date ' + err); }
// The file name is written into a `//` comment in the sibling; a line break would end the comment.
if (/[\r\n\u2028\u2029]/.test(path.basename(SRC))) usage('source file name contains a line break');
console.log(`monitor : ${path.basename(SRC)}`);
console.log(`sibling : ${path.basename(SIB)}\n`);

const sibSrc = fs.readFileSync(SIB, 'utf8');
const before = blocklib.locate(sibSrc, 'var SIF = ').value;

// ---------- sandbox ----------
// The sibling filters window.MASTER and concats its own SIF rows, then registers parseSif. An
// empty MASTER is enough: the sibling appends its own rows, and parseSif reads MASTER, not the page.
const sandbox = {
  console,
  XLSX,
  window: {
    MASTER: [],
    DATA_DATES: {},
    RATIONALE: {}, BENCHMARKS: {}, LIQUIDITY_MAP: {},
  },
};
sandbox.window.window = sandbox.window;
vm.createContext(sandbox);
vm.runInContext(sibSrc, sandbox, { filename: path.basename(SIB) });

const applied = sandbox.window.__SIF_REFRESH_APPLIED || {};
console.log(`sandbox : sibling installed ${applied.added} SIF rows`);
if (typeof sandbox.window.REFRESH?.parseSif !== 'function') { console.error('*** REFRESH.parseSif not registered — aborting'); process.exit(1); }

// A File-alike with the two members parseSif actually touches.
const buf = fs.readFileSync(SRC);
const fileLike = { name: path.basename(SRC), arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) };

(async () => {
  // Clear the date the sibling stamped on load, so a date parseSif failed to set can never be
  // mistaken for this month's (A16).
  delete sandbox.window.DATA_DATES.sif;
  const source = SB.readSifMonitor(SRC), sourceCheck = SB.checkSifMonitor(source, NAV_DATE);
  const res = await sandbox.window.REFRESH.parseSif(fileLike, { asOn: ASON, navDate: NAV_DATE });
  if (!res || !res.ok) { console.error('*** parseSif failed: ' + (res && res.error)); process.exit(1); }
  console.log(`parseSif: ${res.message}\n`);

  const known = new Set(before.map(r => r.name));
  // --skip-new (D133): update the rows the page has, leave out the schemes it does not have yet (they wait for their IRR bands).
  const after = sandbox.window.MASTER.filter(f => /SIF$/.test(f.product_class || '') && (!opts['--skip-new'] || known.has(f.name)));
  const asOn = sandbox.window.DATA_DATES.sif;

  // ---------- what changed ----------
  const byName = new Map(before.map(r => [r.name, r]));
  const FIELDS = ['aum', 'r1m', 'r3m', 'r6m', 'r1y', 'r2y', 'r3y', 'r5y', 'si', 'si_abs', 'inception', 'exit_load'];
  let filled = 0, changed = 0;
  const fresh = [];
  for (const r of after) {
    const b = byName.get(r.name);
    if (!b) { fresh.push(r); continue; }
    for (const k of FIELDS) {
      const o = b[k] == null ? null : b[k], n = r[k] == null ? null : r[k];
      if (o === n) continue;
      if (o === null) filled++; else changed++;
    }
  }
  const cover = k => after.filter(r => r[k] != null).length;
  console.log(`SIF rows          : ${before.length} -> ${after.length}`);
  console.log(`values filled     : ${filled} (were blank)`);
  console.log(`values changed    : ${changed}`);
  console.log(`carrying AUM      : ${cover('aum')} of ${after.length}`);
  console.log(`carrying 1M / SI  : ${cover('r1m')} / ${cover('si')}`);
  console.log(`carrying inception: ${cover('inception')}`);
  console.log(`DATA_DATES.sif    : ${asOn}`);
  // since inception: from one year on a yearly rate on --nav-date, checked against the file's figure with the tools' own formula
  const pct = v => (v * 100).toFixed(2) + '%', given = new Map((res.freshSi || []).map(x => [x.name, x.abs])), wrongRate = [];
  const yearly = after.filter(r => r.si_abs === false);
  console.log(`\nsince inception on NAV date ${NAV_DATE}: ${yearly.length} yearly (one year old or more), ${after.filter(r => r.si != null).length - yearly.length} absolute (marked # on the page)`);
  for (const r of after) {
    if (!given.has(r.name) || r.si == null) continue;
    const old = FL.isIsoDate(r.inception) && !FL.isYoung(r.inception, NAV_DATE);
    const abs = old ? SB.siAbsolute(r.si, r.inception, NAV_DATE) : r.si;
    if (old !== (r.si_abs === false) || !(Math.abs(abs - given.get(r.name)) < 1e-9)) wrongRate.push(r.name);
    if (old) console.log(`   ${r.name}: ${pct(abs)} in ${SB.dayNo(NAV_DATE) - SB.dayNo(r.inception)} days since ${r.inception} -> ${pct(r.si)} a year`);
  }
  const keptSi = after.filter(r => r.si != null && !given.has(r.name));
  if (keptSi.length) console.log(`   WARN kept from an earlier file (this one has no figure): ${keptSi.map(r => `${r.name} ${pct(r.si)}${r.si_abs === false ? ' a year' : ' absolute'}`).join(' | ')}`);
  if (opts['--skip-new']) console.log(`\nSKIPPED (--skip-new), in the file but not on the page: ${sandbox.window.MASTER.filter(f => /SIF$/.test(f.product_class || '') && !known.has(f.name)).map(r => r.name).join(' | ') || 'none'}`);
  else if (fresh.length) {
    console.log(`\nNEW schemes added (no AMC prefix or IRR band — the workbook carries neither):`);
    for (const r of fresh) console.log(`   + ${r.name}   [${r.product_class} | AUM ${r.aum} | inc ${r.inception}]`);
  }

  // ---------- build the new sibling in memory ----------
  // The fallback the page shows before anyone uploads: "—" until a monitor has been baked in.
  // Exactly one such line must exist, and it is rewritten with a literal (no `$` expansion).
  const DATE_LINE = 'if (window.DATA_DATES) window.DATA_DATES.sif = ';
  const DATE_RE = /if \(window\.DATA_DATES\) window\.DATA_DATES\.sif = "[^"]*";([^\n]*)/;
  const dateHits = (sibSrc.match(new RegExp(DATE_RE.source, 'g')) || []).length;
  let out = null, buildErr = null;
  try {
    out = blocklib.spliceBlocks(sibSrc, [{ prefix: 'var SIF = ', value: after }]);
    out = blocklib.replaceOnce(out, DATE_RE, `${DATE_LINE}${JSON.stringify(asOn)};  // baked from ${path.basename(SRC)}`, 'DATA_DATES.sif fallback line');
  } catch (e) { buildErr = e.message; out = null; }

  // ---------- gates ----------
  const bad = after.filter(r => ['r1m', 'r3m', 'r6m', 'r1y', 'r3y', 'r5y', 'si'].some(k => r[k] != null && Math.abs(r[k]) > 3));
  const noPerf = after.filter(r => r.si == null && r.r1m == null);
  const dupes = after.map(r => r.name).filter((n, i, a) => a.indexOf(n) !== i);
  let fail = false;
  const gate = (label, ok, detail) => { console.log(`GATE ${label}: ${ok ? 'PASS' : '*** FAIL ' + detail}`); if (!ok) fail = true; };
  console.log('');
  gate(`source: Regular file, absolute figures, NAV date ${NAV_DATE} (heading ${sourceCheck.heading ? '"' + sourceCheck.heading + '"' : `none, vote ${sourceCheck.votes.absolute} to ${sourceCheck.votes.yearly}`})`, sourceCheck.ok, sourceCheck.fails.join('; '));
  if (FL.labelGate([['SIF', NAV_DATE]], FL.asOnToIso(ASON), opts['--accept-nav-date'], s => console.log(s))) fail = true;
  gate('since inception is yearly exactly from one year on, and equals the source', !wrongRate.length, wrongRate.join(', '));
  gate('returns within +-300% (decimals)', !bad.length, bad.map(b => b.name).join(', '));
  console.log(`GATE every SIF row has at least one return: ${noPerf.length ? 'WARN — ' + noPerf.map(n => n.name).join(', ') : 'PASS'}`);
  console.log(`GATE duplicate SIF names: ${dupes.length ? '*** FAIL ' + dupes.join(', ') : 'PASS (0)'}`);
  if (dupes.length) fail = true;
  gate('SIF block did not shrink', after.length >= before.length, `(${before.length} -> ${after.length})`);
  gate('DATA_DATES.sif equals --as-on', asOn === ASON, `(parseSif stamped ${JSON.stringify(asOn)}, expected ${JSON.stringify(ASON)})`);
  gate('DATA_DATES.sif fallback line found exactly once', dateHits === 1, `(${dateHits} matches)`);
  gate('new sibling built in memory', !!out, buildErr || '');
  if (fail) { console.error('\n*** gates failed — not writing'); process.exit(1); }

  if (!APPLY) { console.log('\n[dry run] pass --apply to write ' + path.basename(SIB)); return; }

  // One atomic write: the SIF block and its date land together or not at all (A8).
  blocklib.writeFilesAtomic([{ file: SIB, content: out }]);
  console.log(`\nwrote ${path.basename(SIB)} (${out.length} bytes; SIF block ${JSON.stringify(after).length} bytes)`);
  console.log(`DATA_DATES.sif fallback set to "${asOn}"`);
})();
