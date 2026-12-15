// MONTHLY: refresh expense ratio and exit load.
//
// Expense workbook columns: Scheme Name | Base Expratio | Direct Plan Base Expratio |
// Direct Plan Ratio | Ratio.  "Ratio" is the total TER and is what MASTER.expense holds
// (verified: Aditya Birla SL Large Cap Fund-Reg(G) Ratio 1.68 == embedded expense 0.0168).
// The REGULAR row also carries "Direct Plan Ratio", so one row feeds both plans:
//   MASTER.expense        <- Ratio / 100
//   DIRECT_PERF[].expense <- Direct Plan Ratio / 100
// Exit Load workbook: Scheme Name | Remark (prose).
//
// Since Nov-2026 (TASK-103) the expense workbook can also come in the "Query Output" layout: title rows, then
// Scheme Code | Scheme Name | EXR_Expense Ratio Month End Date | EXR_Expense Ratio(%) | EXR_Base Expense Ratio (%) |
// EXR_Dir Plan Expense Ratio(%) | EXR_Dir Plan Base Expense Ratio (%) | SLD_Remarks.
// Both layouts carry a total and a base expense ratio (BER), so --ratio says which one is written:
//   --ratio base   MASTER.expense <- Regular BER / 100, DIRECT_PERF[].expense <- Direct BER / 100
//   --ratio total  the total ratio (what the old layout wrote without the flag)
// The new layout needs --ratio and --month-end (only rows of that month-end are used); the old layout without
// --ratio behaves exactly as before (total, no extra checks). With --ratio a row is skipped and listed, never
// written, when: its date is another month-end, its ratio is blank (never a fallback to the other ratio), its
// name is not in MASTER, its name appears twice with different values, its record is rebuilt by a sibling on
// load (GIFT City, Offshore, SIF), its Direct figure has no DIRECT_PERF key, or a BER is outside 0-3% (written
// only with --accept-high "<Scheme Name>" once the owner agrees; the 0-8% rejection stays).
//
//   node tools/merge_expense_exitload.js --expense <x.xlsx> --exitload <y.xlsx> [--apply] [--html <index.html>]
//   node tools/merge_expense_exitload.js --expense <x.xlsx> --ratio base|total --month-end <YYYY-MM-DD>
//        [--accept-high "<Scheme Name>"]... [--report <out.tsv>] [--apply] [--html <index.html>]
//
// Either workbook may be left out, not both. Dry run by default. A failed gate exits 1 (dry run or
// --apply), and --apply then writes nothing. MASTER and DIRECT_PERF are written in one atomic write.
// --report writes every expense row's outcome (and the records left on the other basis) to a TSV, also in
// a dry run; it never touches the page.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const XLSX = require('xlsx');
const B = require('./lib/blocklib.js');
const { isoDay, isoDayFromSerial } = require('./lib/dates.js');

const USAGE = 'Usage: node tools/merge_expense_exitload.js --expense <x.xlsx> --exitload <y.xlsx> [--apply] [--html <index.html>]\n' +
  '       node tools/merge_expense_exitload.js --expense <x.xlsx> --ratio base|total --month-end <YYYY-MM-DD> [--accept-high "<Scheme Name>"]... [--report <out.tsv>] [--apply] [--html <index.html>]\n' +
  '       (a workbook with month-end dates, the "EXR_" layout, needs --ratio and --month-end)';
const usage = msg => { if (msg) console.error(msg); console.error(USAGE); process.exit(2); };
const argv = process.argv.slice(2);
let APPLY = false, EXP = null, EXIT = null, HTML = null, RATIO = null, MONTH_END = null, REPORT = null;
const ACCEPT = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--apply') { APPLY = true; continue; }
  if (a === '--expense') { EXP = argv[++i] || usage('--expense needs a path'); continue; }
  if (a === '--exitload') { EXIT = argv[++i] || usage('--exitload needs a path'); continue; }
  if (a === '--html') { HTML = argv[++i] || usage('--html needs a path'); continue; }
  if (a === '--ratio') { RATIO = argv[++i] || usage('--ratio needs base or total'); continue; }
  if (a === '--month-end') { MONTH_END = argv[++i] || usage('--month-end needs a date (YYYY-MM-DD)'); continue; }
  if (a === '--accept-high') { ACCEPT.push(argv[++i] || usage('--accept-high needs a Scheme Name')); continue; }
  if (a === '--report') { REPORT = argv[++i] || usage('--report needs a path'); continue; }
  usage(a.startsWith('--') ? 'unknown flag: ' + a : 'unexpected argument: ' + a);
}
HTML = HTML || path.join(__dirname, '..', 'site', 'index.html');
if ((!EXP && !EXIT) || (EXP && !fs.existsSync(EXP)) || (EXIT && !fs.existsSync(EXIT))) usage();
if (!fs.existsSync(HTML)) usage('*** index.html not found: ' + HTML);
if (RATIO != null && RATIO !== 'base' && RATIO !== 'total') usage('--ratio must be base or total, not ' + RATIO);
if (!EXP && (RATIO || MONTH_END || ACCEPT.length || REPORT)) usage('--ratio, --month-end, --accept-high and --report belong to --expense');
if (!RATIO && (MONTH_END || ACCEPT.length || REPORT)) usage('--month-end, --accept-high and --report need --ratio');
if (MONTH_END != null) {
  const mm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(MONTH_END);
  const last = mm && new Date(Date.UTC(+mm[1], +mm[2], 0)).getUTCDate();
  if (!mm || +mm[2] < 1 || +mm[2] > 12 || +mm[3] !== last) usage('--month-end must be the last day of a month as YYYY-MM-DD, not ' + MONTH_END);
}

const NBSP = String.fromCharCode(160);
const tidy = s => String(s == null ? '' : s).split(NBSP).join(' ').replace(/\s+/g, ' ').trim();
const num = v => { if (v == null || v === '') return null; const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/[,%\s]/g, '')); return isFinite(n) ? n : null; };
// "Nil" is a real answer (no exit load). ".", "NA", "No Option" and friends mean MISSING and
// must not overwrite good data with a placeholder.
const isMissing = s => { const t = tidy(s); return t === '' || /^(\.|-|--|na|n\.a\.?|n\/a|no option|not applicable)$/i.test(t); };

// Sep-2026 started shipping both workbooks with a " >>CTB Output" banner above the header, so
// the header row is found by content, not assumed to be row 1. Reading row 1 as the header made
// every 'Scheme Name' lookup undefined and the merge a silent no-op.
function readRows(file) {
  const wb = XLSX.readFile(file);
  const ws = wb.Sheets['Sheet1'] || wb.Sheets[wb.SheetNames[0]];
  const grid = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null });
  const hdr = grid.findIndex(r => (r || []).some(c => tidy(c) === 'Scheme Name'));
  if (hdr < 0) { console.error(`*** no "Scheme Name" header row in ${path.basename(file)}`); process.exit(1); }
  // The grid starts at the sheet's first used row; `range` takes an absolute row number.
  return XLSX.utils.sheet_to_json(ws, { defval: null, range: XLSX.utils.decode_range(ws['!ref']).s.r + hdr })
    .map(r => { const o = {}; for (const k of Object.keys(r)) o[tidy(k)] = r[k]; return o; });
}
let joined = 0;

const html = fs.readFileSync(HTML, 'utf8');
const mB = B.locate(html, 'window.MASTER = ');
const dB = B.locate(html, 'window.DIRECT_PERF = ');
const master = mB.value, direct = dB.value;
const MASTER_COUNT_BEFORE = master.length;     // read before anything below can touch the array
console.log(`MASTER ${master.length}; DIRECT_PERF ${Object.keys(direct).length}`);

const byName = new Map(master.map(r => [tidy(r.name), r]));
let expReg = 0, expDir = 0, expUnchanged = 0, expDirUnchanged = 0, xl = 0, xlSkipped = 0;
const badExp = [], badDir = [];

const COLS = {
  old: { total: 'Ratio', base: 'Base Expratio', dirTotal: 'Direct Plan Ratio', dirBase: 'Direct Plan Base Expratio', date: null },
  exr: { total: 'EXR_Expense Ratio(%)', base: 'EXR_Base Expense Ratio (%)', dirTotal: 'EXR_Dir Plan Expense Ratio(%)',
    dirBase: 'EXR_Dir Plan Base Expense Ratio (%)', date: 'EXR_Expense Ratio Month End Date' },
};
const expRows = EXP ? readRows(EXP) : null;
const expKeys = new Set(expRows && expRows.length ? Object.keys(expRows[0]) : []);
const isExr = Object.values(COLS.exr).some(k => expKeys.has(k));
if (EXP && isExr && !RATIO) usage(`*** ${path.basename(EXP)} has the month-end ("EXR_") layout: say which ratio to write with --ratio base|total, and --month-end`);
if (EXP && isExr && !MONTH_END) usage(`*** ${path.basename(EXP)} has month-end dates: --month-end <YYYY-MM-DD> is required`);
if (EXP && !isExr && MONTH_END) usage(`*** ${path.basename(EXP)} has no month-end column: leave out --month-end`);
let strict = null;   // filled when --ratio is given

if (EXP && !RATIO) {
  const rows = expRows;
  console.log(`\nexpense rows: ${rows.length}`);
  for (const r of rows) {
    const nm = tidy(r['Scheme Name']);
    const rec = byName.get(nm);
    if (!rec) continue;
    joined++;
    const total = num(r['Ratio']);
    if (total != null) {
      // SEBI caps a plain equity MF around 2.25%, but SIF / long-short schemes in this universe
      // genuinely run 4-6%+, so the sanity bound is deliberately loose — it is here to catch a
      // unit error (a raw 168 instead of 1.68), not to second-guess the AMC.
      if (total < 0 || total > 8) { badExp.push(`${nm}=${total}`); }
      else {
        const v = +(total / 100).toFixed(6);
        if (rec.expense !== v) { rec.expense = v; expReg++; } else expUnchanged++;
      }
    }
    const dr = num(r['Direct Plan Ratio']);
    if (dr != null && (dr < 0 || dr > 8)) badDir.push(`${nm}=${dr}`);
    else if (dr != null && direct[rec.name]) {
      const v = +(dr / 100).toFixed(6);
      if (direct[rec.name].expense !== v) { direct[rec.name].expense = v; expDir++; } else expDirUnchanged++;
    }
  }
  const covered = master.filter(r => ['Mutual Fund', 'Index Fund', 'ETF'].includes(r.product_class));
  const withExp = covered.filter(r => r.expense != null).length;
  console.log(`  MASTER.expense updated      : ${expReg}  (unchanged ${expUnchanged})`);
  console.log(`  DIRECT_PERF.expense updated : ${expDir}  (unchanged ${expDirUnchanged})`);
  console.log(`  MF/Index/ETF carrying expense: ${withExp} / ${covered.length}`);
  if (badExp.length) console.log(`  ! rejected out-of-range (outside 0-8%): ${badExp.length} — ${badExp.slice(0, 4).join(', ')}`);
  if (badDir.length) console.log(`  ! Direct Plan Ratio rejected (outside 0-8%): ${badDir.length} — ${badDir.slice(0, 4).join(', ')}`);
}

// ---- --ratio base|total (TASK-103) ----
// The records a sibling rebuilds on load: whatever is written into them here is thrown away in the browser (PRD 11.5).
// By class, and by running the page's inline blocks and its local siblings in document order: an embedded record that
// is no longer in window.MASTER afterwards was removed by a sibling (for example SIF schemes filed as Mutual Fund rows).
const SIBLING_CLASSES = new Set(['GIFT City', 'Offshore Funds', 'SIF', 'Equity SIF', 'Hybrid SIF']);
function siblingRemoved(pageHtml, dir) {
  const noop = () => {};
  const sb = { console: { log: noop, warn: noop, error: noop, info: noop }, setTimeout: noop, clearTimeout: noop, requestAnimationFrame: noop,
    document: { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener: noop,
      createElement: () => ({ style: {}, appendChild: noop, setAttribute: noop }), head: { appendChild: noop }, body: { appendChild: noop } } };
  sb.window = sb; sb.globalThis = sb;
  vm.createContext(sb);
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let m, emb = null;
  const ran = [], problems = [];
  while ((m = re.exec(pageHtml))) {
    const src = ((m[1] || '').match(/\bsrc\s*=\s*["']([^"']+)["']/i) || [])[1];
    if (src) {
      if (/^https?:/i.test(src)) continue;
      const file = path.join(dir, src);
      if (!fs.existsSync(file)) { problems.push(`sibling ${src} not found next to the page`); continue; }
      if (!Array.isArray(sb.MASTER)) continue;   // loaded before the data (slides, terms): cannot touch MASTER
      if (!emb) emb = sb.MASTER;
      try { vm.runInContext(fs.readFileSync(file, 'utf8'), sb, { filename: src, timeout: 120000 }); ran.push(src); }
      catch (e) { problems.push(`sibling ${src} failed in the sandbox: ${e.message}`); }
      continue;
    }
    if (/ReactDOM\.createRoot/.test(m[2])) continue;
    try { vm.runInContext(m[2], sb, { timeout: 120000 }); } catch (e) { /* UI blocks need React; the data blocks do not */ }
  }
  const out = new Map();
  if (emb) { const after = new Set(sb.MASTER || []); for (const r of emb) if (!after.has(r)) out.set(tidy(r.name), 'removed by a sibling on load'); }
  return { removed: out, ran, problems };
}

function cellIso(v) {
  if (v == null || v === '') return null;
  if (typeof v === 'number') return isoDayFromSerial(XLSX, v);
  if (v instanceof Date) return isoDay(v);
  const t = tidy(v);
  let mm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t);
  if (mm) return t;
  const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  mm = /^(\d{1,2})[-\s/]([A-Za-z]{3})[A-Za-z]*[-\s/,]+(\d{4})$/.exec(t);
  if (mm && MON[mm[2].toLowerCase()]) return `${mm[3]}-${String(MON[mm[2].toLowerCase()]).padStart(2, '0')}-${mm[1].padStart(2, '0')}`;
  mm = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(t);   // day first (India)
  if (mm) return `${mm[3]}-${mm[2].padStart(2, '0')}-${mm[1].padStart(2, '0')}`;
  return 'unrecognised';
}

if (EXP && RATIO) {
  const C = COLS[isExr ? 'exr' : 'old'];
  const regCol = RATIO === 'base' ? C.base : C.total, dirCol = RATIO === 'base' ? C.dirBase : C.dirTotal;
  const what = RATIO === 'base' ? 'BER' : 'total ratio';
  const missingCols = ['Scheme Name', regCol, dirCol].concat(C.date ? [C.date] : []).filter(k => !expKeys.has(k));
  const sib = siblingRemoved(html, path.dirname(HTML));
  const owner = rec => SIBLING_CLASSES.has(rec.product_class) ? `sibling-owned (${rec.product_class})` : sib.removed.get(tidy(rec.name)) ? 'sibling-owned (removed by a sibling on load)' : null;
  const rows = expRows;
  console.log(`\nexpense rows: ${rows.length}  layout: ${isExr ? 'month-end (EXR_)' : 'old'}  ratio: ${RATIO} (${regCol} | ${dirCol})${MONTH_END ? '  month-end: ' + MONTH_END : ''}`);
  console.log(`  siblings run in the sandbox: ${sib.ran.join(', ') || 'none'}; records they remove on load: ${sib.removed.size}`);
  const outcomes = [];   // one per row: [name, date, reg value, dir value, regular outcome, direct outcome]
  const byNameRows = new Map();
  for (const r of rows) { const nm = tidy(r['Scheme Name']); if (!nm) continue; if (!byNameRows.has(nm)) byNameRows.set(nm, []); byNameRows.get(nm).push(r); }
  const conflict = new Set();
  for (const [nm, list] of byNameRows) {
    if (list.length < 2) continue;
    const sig = new Set(list.map(r => [C.date ? cellIso(r[C.date]) : '', num(r[regCol]), num(r[dirCol])].join('|')));
    if (sig.size > 1) conflict.add(nm);
  }
  const seenSame = new Set();   // identical duplicates: the first row counts, the others are listed as repeats
  const acceptSet = new Set(ACCEPT.map(tidy)), acceptUsed = new Set();
  let atDate = 0;
  const written = { reg: new Set(), dir: new Set() };
  const cnt = { regW: 0, regSame: 0, dirW: 0, dirSame: 0 };
  const writtenVals = [];
  const decide = (nm, v, isDir, rec) => {   // -> outcome string; writes when allowed
    const blank = isDir ? `blank Direct ${what}` : `blank ${what}`;
    if (v == null) return blank;
    if (v < 0 || v > 8) return 'outside 0-8% (rejected)';
    if (RATIO === 'base' && v > 3) { if (!acceptSet.has(nm)) return 'outside 0-3% (needs the owner)'; acceptUsed.add(nm); }
    const val = +(v / 100).toFixed(6);
    if (isDir) {
      if (!direct[rec.name]) return 'no DIRECT_PERF key';
      written.dir.add(rec.name);
      if (direct[rec.name].expense !== val) { direct[rec.name].expense = val; cnt.dirW++; writtenVals.push(val); return 'written'; }
      cnt.dirSame++; return 'unchanged';
    }
    written.reg.add(rec.name);
    if (rec.expense !== val) { rec.expense = val; cnt.regW++; writtenVals.push(val); return 'written'; }
    cnt.regSame++; return 'unchanged';
  };
  for (const r of rows) {
    const nm = tidy(r['Scheme Name']);
    if (!nm) continue;
    const d = C.date ? cellIso(r[C.date]) : null;
    const rv = num(r[regCol]), dv = num(r[dirCol]);
    const row = o => outcomes.push([nm, d || '', rv == null ? '' : rv, dv == null ? '' : dv, o[0], o[1]]);
    if (missingCols.length) { row(['columns missing', 'columns missing']); continue; }
    if (C.date) {
      if (d == null) { row(['no month-end date', 'no month-end date']); continue; }
      if (d === 'unrecognised') { row(['month-end date not recognised', 'month-end date not recognised']); continue; }
      if (d !== MONTH_END) { row([`other month-end (${d})`, `other month-end (${d})`]); continue; }
    }
    atDate++;
    const rec = byName.get(nm);
    if (!rec) { row(['no MASTER match', 'no MASTER match']); continue; }
    joined++;
    if (conflict.has(nm)) { row(['conflicting duplicate', 'conflicting duplicate']); continue; }
    if (seenSame.has(nm)) { row(['repeat of an identical row', 'repeat of an identical row']); continue; }
    seenSame.add(nm);
    const own = owner(rec);
    if (own) { row([own, own]); continue; }
    row([decide(nm, rv, false, rec), decide(nm, dv, true, rec)]);
  }
  // Records of the MF/Index/ETF universe still on the other basis after this run (C4: mixed basis).
  const covered = master.filter(r => ['Mutual Fund', 'Index Fund', 'ETF'].includes(r.product_class) && !owner(r));
  const mixedReg = covered.filter(r => r.expense != null && !written.reg.has(r.name));
  const mixedDir = covered.filter(r => direct[r.name] && direct[r.name].expense != null && !written.dir.has(r.name));
  const tally = (i) => { const t = {}; for (const o of outcomes) t[o[i]] = (t[o[i]] || 0) + 1; return t; };
  const show = (i, reason) => outcomes.filter(o => o[i] === reason).map(o => o[0]);
  console.log(`  rows dated ${MONTH_END || '(no date column)'}: ${atDate}`);
  for (const [lab, i] of [['Regular -> MASTER.expense', 4], ['Direct  -> DIRECT_PERF.expense', 5]]) {
    console.log(`  ${lab}:`);
    for (const [k, n] of Object.entries(tally(i)).sort((a, b) => b[1] - a[1])) {
      const eg = k === 'written' || k === 'unchanged' ? '' : '  e.g. ' + show(i, k).slice(0, 3).join('; ');
      console.log(`    ${String(n).padStart(5)}  ${k}${eg}`);
    }
  }
  const high = outcomes.filter(o => o[4] === 'outside 0-3% (needs the owner)' || o[5] === 'outside 0-3% (needs the owner)');
  if (high.length) {
    console.log(`  ! ${what} outside 0-3%, NOT written (owner to decide; --accept-high "<Scheme Name>" writes one): ${high.length}`);
    for (const o of high) console.log(`      ${o[0]}  Regular ${o[2]}  Direct ${o[3]}`);
  }
  if (acceptUsed.size) console.log(`  written above 3% with --accept-high: ${[...acceptUsed].join('; ')}`);
  console.log(`  MASTER.expense updated      : ${cnt.regW}  (unchanged ${cnt.regSame})`);
  console.log(`  DIRECT_PERF.expense updated : ${cnt.dirW}  (unchanged ${cnt.dirSame})`);
  console.log(`  mixed basis: MF/Index/ETF records that keep a figure not from this file: Regular ${mixedReg.length}, Direct ${mixedDir.length}` +
    `  (of ${covered.length}; with no figure: Regular ${covered.filter(r => r.expense == null).length})`);
  if (mixedReg.length) console.log(`    e.g. ${mixedReg.slice(0, 3).map(r => r.name).join('; ')}`);
  strict = { missingCols, atDate, acceptUnknown: [...acceptSet].filter(n => !acceptUsed.has(n)), problems: sib.problems, writtenVals };
  if (REPORT) {
    const esc = s => String(s).replace(/[\t\r\n]+/g, ' ');
    const lines = ['Scheme Name\tMonth-end\tRegular %\tDirect %\tRegular outcome\tDirect outcome'];
    for (const o of outcomes) lines.push(o.map(esc).join('\t'));
    lines.push('', 'Mixed basis (kept, not from this file)\tPlan\tExpense (decimal)');
    for (const r of mixedReg) lines.push(`${esc(r.name)}\tRegular\t${r.expense}`);
    for (const r of mixedDir) lines.push(`${esc(r.name)}\tDirect\t${direct[r.name].expense}`);
    fs.writeFileSync(REPORT, lines.join('\r\n') + '\r\n');
    console.log(`  report: ${REPORT} (${outcomes.length} rows)`);
  }
}

if (EXIT) {
  const rows = readRows(EXIT);
  console.log(`\nexit-load rows: ${rows.length}`);
  const RCOL = Object.keys(rows[0] || {}).find(k => /remark/i.test(k)) || 'Remark';
  for (const r of rows) {
    const nm = tidy(r['Scheme Name']);
    const rec = byName.get(nm);
    if (!rec) continue;
    joined++;
    const raw = r[RCOL];
    if (isMissing(raw)) { xlSkipped++; continue; }   // placeholder, not data
    const v = tidy(raw);
    if (rec.exit_load !== v) { rec.exit_load = v; xl++; }
  }
  const covered = master.filter(r => ['Mutual Fund', 'Index Fund', 'ETF'].includes(r.product_class));
  console.log(`  MASTER.exit_load updated : ${xl}`);
  console.log(`  placeholder cells skipped: ${xlSkipped}  (".", "NA", "No Option" mean missing, not zero)`);
  console.log(`  MF/Index/ETF carrying exit load: ${covered.filter(r => r.exit_load).length} / ${covered.length}`);
}

// ---- gates ----
let fail = false;
let lo = Infinity, top = -Infinity;
for (const r of master) if (r.expense != null) { if (r.expense < lo) lo = r.expense; if (r.expense > top) top = r.expense; }
const hi = master.filter(r => r.expense > 0.04).map(r => `${r.name}=${(r.expense * 100).toFixed(2)}%`);
console.log(`\nGATE expense range: ${lo} .. ${top} (decimals)`);
if (top > 0.08) { console.log('  *** FAIL: an expense above 8% — likely a unit error'); fail = true; }
else console.log(`  above 4% (SIF / long-short, expected): ${hi.length}${hi.length ? ' — ' + hi.slice(0, 3).join(', ') : ''}`);
const names = master.map(r => r.name);
const dupes = names.filter((n, i) => names.indexOf(n) !== i);
console.log(`GATE duplicate names: ${dupes.length ? '*** FAIL' : 'PASS (0)'}`);
if (dupes.length) fail = true;
const countOk = master.length === MASTER_COUNT_BEFORE;
console.log(`GATE MASTER count unchanged: ${countOk ? 'PASS' : `*** FAIL (${MASTER_COUNT_BEFORE} -> ${master.length})`}`);
if (!countOk) fail = true;
console.log(`GATE source rows joined to MASTER: ${joined ? 'PASS (' + joined + ')' : '*** FAIL (0) — header or naming changed'}`);
if (!joined) fail = true;
if (strict) {
  const g = (ok, label, bad) => { console.log(`GATE ${label}: ${ok ? 'PASS' : '*** FAIL' + (bad ? ' (' + bad + ')' : '')}`); if (!ok) fail = true; };
  g(!strict.missingCols.length, 'expense columns present for --ratio ' + RATIO, strict.missingCols.join(', '));
  if (MONTH_END) g(strict.atDate > 0, `rows dated ${MONTH_END}`, 'none - wrong --month-end or wrong file');
  g(!strict.acceptUnknown.length, '--accept-high names are 0-3% outliers of this file', strict.acceptUnknown.join('; '));
  g(!strict.problems.length, 'siblings evaluated for ownership', strict.problems.join('; '));
  const wv = strict.writtenVals;
  if (wv.length) {
    const wlo = Math.min(...wv), whi = Math.max(...wv);
    console.log(`GATE written values: ${wv.length}, range ${wlo} .. ${whi} (decimals)` + (RATIO === 'base' && whi > 0.03 ? ' - above 0.03 only by --accept-high' : ''));
  } else console.log('GATE written values: 0 (nothing changes)');
}
const SAMPLE = 'Aditya Birla SL Large Cap Fund-Reg(G)';
const sample = master.find(r => r.name === SAMPLE);
if (sample) console.log(`SAMPLE ${sample.name}: expense=${sample.expense} exit_load="${sample.exit_load}" | Direct expense=${(direct[sample.name] || {}).expense}`);
else console.log(`SAMPLE skipped: ${SAMPLE} is not in MASTER`);

if (fail) { console.error(`\n*** gate failed — ${APPLY ? 'refusing to write' : 'dry run; --apply would refuse'}`); process.exit(1); }
if (!APPLY) { console.log('\n[dry run] pass --apply to write index.html'); process.exit(0); }
// Both blocks in one splice and one atomic write (blocklib splices from the end of the file backwards).
const size = B.writeBlocks(HTML, [
  { prefix: 'window.MASTER = ', value: master },
  { prefix: 'window.DIRECT_PERF = ', value: direct },
]);
console.log(`\nWROTE ${HTML} — ${size} bytes (was ${html.length})`);
