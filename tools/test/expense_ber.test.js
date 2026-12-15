// Regression test for TASK-103: merge_expense_exitload.js with the month-end ("EXR_") layout and --ratio base|total.
// Synthetic workbooks and a small page in a temp folder; the real site/ is never touched. Covers: the old layout with
// no --ratio writes the total as before; the new layout with no --ratio, or with no --month-end, exits 2 with the usage
// text; only rows of --month-end are used (a serial, a Date cell and text all count); a blank BER is skipped, never the
// total; conflicting duplicates, a Direct figure with no DIRECT_PERF key, a sibling-owned record (by class and removed
// by a sibling on load) and a BER above 3% are skipped and listed; --accept-high writes one; no row of that month-end
// exits 1 and writes nothing; --exitload alone needs no flag.
//   node tools/test/expense_ber.test.js
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const XLSX = require('xlsx');
const B = require('../lib/blocklib.js');

const ROOT = path.join(__dirname, '..', '..');
const TOOL = path.join(ROOT, 'tools', 'merge_expense_exitload.js');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'expense-ber-'));
let passed = 0, failed = 0;
const check = (name, ok, detail) => { if (ok) passed++; else { failed++; console.log(`  FAIL ${name}${detail ? ' - ' + detail : ''}`); } };

const rec = (name, pc, expense) => ({ name, product_class: pc, sub_category: pc, expense, exit_load: 'Nil' });
const MASTER = [
  rec('Alpha Fund-Reg(G)', 'Mutual Fund', 0.02),        // BER written, both plans
  rec('Beta Fund-Reg(G)', 'Mutual Fund', 0.015),        // older month-end: unchanged
  rec('Gamma Fund-Reg(G)', 'Mutual Fund', 0.018),       // blank BER: unchanged (never the total)
  rec('Delta Fund-Reg(G)', 'Mutual Fund', 0.019),       // conflicting duplicate: unchanged
  rec('Eps Fund-Reg(G)', 'Index Fund', 0.009),          // no DIRECT_PERF key: Regular written, Direct skipped
  rec('Zeta SIF-Reg(G)', 'SIF', null),                  // sibling-owned by class
  rec('Eta LongShort Fund-Reg(G)', 'Mutual Fund', 0.04),// removed by the fixture sibling on load
  rec('Theta Fund-Reg(G)', 'Mutual Fund', 0.025),       // BER 3.5%: needs the owner
  rec('Iota Fund-Reg(G)', 'ETF', 0.001),                // text date
  rec('Kappa Fund-Reg(G)', 'Mutual Fund', 0.012),       // Date cell
  rec('Lambda Fund-Reg(G)', 'Mutual Fund', 0.011),      // identical duplicate rows: written once
];
const DIRECT = { 'Alpha Fund-Reg(G)': { expense: 0.01 }, 'Beta Fund-Reg(G)': { expense: 0.008 }, 'Gamma Fund-Reg(G)': { expense: 0.007 },
  'Delta Fund-Reg(G)': { expense: 0.009 }, 'Eta LongShort Fund-Reg(G)': { expense: 0.02 }, 'Theta Fund-Reg(G)': { expense: 0.012 },
  'Iota Fund-Reg(G)': { expense: 0.0005 }, 'Kappa Fund-Reg(G)': { expense: 0.006 }, 'Lambda Fund-Reg(G)': { expense: 0.005 } };

function makeSite(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const page = '<!DOCTYPE html><html><head><title>t</title></head><body>\n<script>\nwindow.MASTER = ' + JSON.stringify(MASTER) + ';\n</script>\n' +
    '<script>\nwindow.DIRECT_PERF = ' + JSON.stringify(DIRECT) + ';\n</script>\n<script src="Sib.js"></script>\n</body></html>';
  fs.writeFileSync(path.join(dir, 'index.html'), page);
  fs.writeFileSync(path.join(dir, 'Sib.js'), '(function(){ window.MASTER = window.MASTER.filter(function(f){ return !/LongShort/.test(f.name); }); })();\n');
  return path.join(dir, 'index.html');
}
function book(file, aoa, opts) {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa, opts), 'Fund list(1');
  XLSX.writeFile(wb, file);
  return file;
}
const HDR = ['Scheme Code', 'Scheme Name', 'EXR_Expense Ratio Month End Date', 'EXR_Expense Ratio(%)', 'EXR_Base Expense Ratio (%)',
  'EXR_Dir Plan Expense Ratio(%)', 'EXR_Dir Plan Base Expense Ratio (%)', 'SLD_Remarks'];
const NOV = 46356, OCT = 46326;   // 30-Nov-2026, 31-Oct-2026
const NEW_ROWS = [
  ['Query Output: Expense Ratios All Funds', null, null, null, null, null, null, null], [null], [' '], HDR,
  [1, 'Alpha Fund-Reg(G)', NOV, 2.10, 1.71, 0.95, 0.62, 'Nil'],
  [2, 'Beta Fund-Reg(G)', OCT, 1.90, 1.40, 0.80, 0.50, 'Nil'],
  [3, 'Gamma Fund-Reg(G)', NOV, 1.80, null, 0.70, null, 'Nil'],
  [4, 'Delta Fund-Reg(G)', NOV, 1.95, 1.50, 0.90, 0.55, 'Nil'],
  [4, 'Delta Fund-Reg(G)', NOV, 1.95, 1.52, 0.90, 0.55, 'Nil'],
  [5, 'Eps Fund-Reg(G)', NOV, 0.90, 0.80, 0.30, 0.20, 'Nil'],
  [6, 'Zeta SIF-Reg(G)', NOV, 2.50, 2.00, 1.20, 1.00, 'Nil'],
  [7, 'Eta LongShort Fund-Reg(G)', NOV, 4.50, 2.20, 2.00, 1.10, 'Nil'],
  [8, 'Theta Fund-Reg(G)', NOV, 4.00, 3.50, 1.50, 1.20, 'Nil'],
  [9, 'Iota Fund-Reg(G)', '30-Nov-2026', 0.12, 0.09, null, null, 'Nil'],
  [10, 'Kappa Fund-Reg(G)', new Date(2026, 10, 30, 12), 1.30, 1.10, 0.70, 0.45, 'Nil'],
  [11, 'Lambda Fund-Reg(G)', NOV, 1.20, 1.00, 0.60, 0.40, 'Nil'],
  [11, 'Lambda Fund-Reg(G)', NOV, 1.20, 1.00, 0.60, 0.40, 'Nil'],
  [12, 'Not In Master Fund-Reg(G)', NOV, 1.00, 0.90, 0.50, 0.40, 'Nil'],
];
const NEWX = book(path.join(TMP, 'new.xlsx'), NEW_ROWS, { cellDates: true });
const OLDX = book(path.join(TMP, 'old.xlsx'), [
  [' >>CTB Output'], ['Scheme Name', 'Base Expratio', 'Direct Plan Base Expratio', 'Direct Plan Ratio', 'Ratio'],
  ['Alpha Fund-Reg(G)', 1.71, 0.62, 0.95, 2.10], ['Gamma Fund-Reg(G)', null, null, 0.70, 1.80]]);
const EXITX = book(path.join(TMP, 'exit.xlsx'), [['Scheme Name', 'Remark'], ['Alpha Fund-Reg(G)', '1% on or before 1Y, Nil after 1Y']]);

const run = (args, dir) => cp.spawnSync(process.execPath, [TOOL, ...args, '--html', path.join(dir, 'index.html')], { cwd: ROOT, encoding: 'utf8', timeout: 120000 });
const state = dir => { const h = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const m = new Map(B.locate(h, 'window.MASTER = ').value.map(r => [r.name, r.expense])); return { m, d: B.locate(h, 'window.DIRECT_PERF = ').value, html: h }; };
let k = 0;
const fresh = () => { const dir = path.join(TMP, 's' + (++k)); makeSite(dir); return dir; };

// 1. old layout, no --ratio: the total, exactly as before
{
  const dir = fresh();
  const r = run(['--expense', OLDX, '--apply'], dir);
  const s = state(dir);
  check('old layout no --ratio exits 0', r.status === 0, r.stderr);
  check('old layout writes the total ratio', s.m.get('Alpha Fund-Reg(G)') === 0.021 && s.d['Alpha Fund-Reg(G)'].expense === 0.0095);
  check('old layout ignores a blank BER and uses the total',s.m.get('Gamma Fund-Reg(G)') === 0.018 && s.d['Gamma Fund-Reg(G)'].expense === 0.007);
  check('old layout prints no BER lines', !/ratio: base|mixed basis/.test(r.stdout));
}
// 2. old layout, --ratio base: the BER columns
{
  const dir = fresh();
  const r = run(['--expense', OLDX, '--ratio', 'base', '--apply'], dir);
  const s = state(dir);
  check('old layout --ratio base exits 0', r.status === 0, r.stderr + r.stdout.slice(-400));
  check('old layout --ratio base writes the BER', s.m.get('Alpha Fund-Reg(G)') === 0.0171 && s.d['Alpha Fund-Reg(G)'].expense === 0.0062);
  check('old layout --ratio base skips a blank BER', s.m.get('Gamma Fund-Reg(G)') === 0.018 && s.d['Gamma Fund-Reg(G)'].expense === 0.007);
  const r2 = run(['--expense', OLDX, '--ratio', 'base', '--month-end', '2026-11-30'], dir);
  check('old layout with --month-end exits 2', r2.status === 2 && /no month-end column/.test(r2.stderr));
}
// 3. new layout: usage errors
{
  const dir = fresh(), before = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const a = run(['--expense', NEWX, '--apply'], dir);
  check('new layout no --ratio exits 2 with usage', a.status === 2 && /Usage: node tools\//.test(a.stderr) && /--ratio/.test(a.stderr));
  const b = run(['--expense', NEWX, '--ratio', 'base', '--apply'], dir);
  check('new layout no --month-end exits 2', b.status === 2 && /--month-end/.test(b.stderr));
  const c = run(['--expense', NEWX, '--ratio', 'net', '--month-end', '2026-11-30'], dir);
  check('--ratio net exits 2', c.status === 2);
  const d = run(['--expense', NEWX, '--ratio', 'base', '--month-end', '2026-11-29'], dir);
  check('--month-end not a month end exits 2', d.status === 2 && /last day of a month/.test(d.stderr));
  const e = run(['--exitload', EXITX, '--ratio', 'base'], dir);
  check('--ratio without --expense exits 2', e.status === 2);
  check('usage errors write nothing', fs.readFileSync(path.join(dir, 'index.html'), 'utf8') === before);
}
// 4. new layout --ratio base: dry run writes nothing, lists the outlier
{
  const dir = fresh(), before = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const rep = path.join(TMP, 'rep.tsv');
  const r = run(['--expense', NEWX, '--ratio', 'base', '--month-end', '2026-11-30', '--report', rep], dir);
  check('dry run exits 0', r.status === 0, r.stderr + r.stdout.slice(-600));
  check('dry run writes nothing', fs.readFileSync(path.join(dir, 'index.html'), 'utf8') === before);
  check('dry run lists the BER above 3%', /outside 0-3%, NOT written[\s\S]*Theta Fund-Reg\(G\)/.test(r.stdout));
  check('dry run counts the mixed basis', /mixed basis: .*Regular \d+, Direct \d+/.test(r.stdout));
  const t = fs.existsSync(rep) ? fs.readFileSync(rep, 'utf8') : '';
  check('report lists every reason', ['conflicting duplicate', 'blank BER', 'other month-end (2026-10-31)', 'no MASTER match', 'no DIRECT_PERF key',
    'sibling-owned (SIF)', 'sibling-owned (removed by a sibling on load)', 'outside 0-3% (needs the owner)', 'repeat of an identical row'].every(x => t.includes(x)));
}
// 5. new layout --ratio base --apply
{
  const dir = fresh();
  const r = run(['--expense', NEWX, '--ratio', 'base', '--month-end', '2026-11-30', '--apply'], dir);
  const { m, d } = state(dir);
  check('apply exits 0', r.status === 0, r.stderr + r.stdout.slice(-600));
  check('BER written to MASTER and DIRECT_PERF', m.get('Alpha Fund-Reg(G)') === 0.0171 && d['Alpha Fund-Reg(G)'].expense === 0.0062);
  check('older month-end left alone', m.get('Beta Fund-Reg(G)') === 0.015 && d['Beta Fund-Reg(G)'].expense === 0.008);
  check('blank BER left alone (no fallback to the total)', m.get('Gamma Fund-Reg(G)') === 0.018 && d['Gamma Fund-Reg(G)'].expense === 0.007);
  check('conflicting duplicate left alone', m.get('Delta Fund-Reg(G)') === 0.019 && d['Delta Fund-Reg(G)'].expense === 0.009);
  check('Direct BER with no DIRECT_PERF key not added', m.get('Eps Fund-Reg(G)') === 0.008 && !d['Eps Fund-Reg(G)']);
  check('sibling-owned by class left alone', m.get('Zeta SIF-Reg(G)') === null);
  check('removed by a sibling on load left alone', m.get('Eta LongShort Fund-Reg(G)') === 0.04 && d['Eta LongShort Fund-Reg(G)'].expense === 0.02);
  check('BER above 3% not written without --accept-high', m.get('Theta Fund-Reg(G)') === 0.025 && d['Theta Fund-Reg(G)'].expense === 0.012);
  check('text date accepted; blank Direct BER skipped', m.get('Iota Fund-Reg(G)') === 0.0009 && d['Iota Fund-Reg(G)'].expense === 0.0005);
  check('Date cell accepted', m.get('Kappa Fund-Reg(G)') === 0.011 && d['Kappa Fund-Reg(G)'].expense === 0.0045);
  check('identical duplicate written once', m.get('Lambda Fund-Reg(G)') === 0.01 && /repeat of an identical row/.test(r.stdout));
  check('page still ends with </html>', fs.readFileSync(path.join(dir, 'index.html'), 'utf8').trimEnd().endsWith('</body></html>'));
}
// 6. --accept-high writes the named outlier; an unknown name is a failed gate
{
  const dir = fresh();
  const r = run(['--expense', NEWX, '--ratio', 'base', '--month-end', '2026-11-30', '--accept-high', 'Theta Fund-Reg(G)', '--apply'], dir);
  const { m } = state(dir);
  check('--accept-high writes the outlier', r.status === 0 && m.get('Theta Fund-Reg(G)') === 0.035, r.stdout.slice(-400));
  const dir2 = fresh(), before = fs.readFileSync(path.join(dir2, 'index.html'), 'utf8');
  const r2 = run(['--expense', NEWX, '--ratio', 'base', '--month-end', '2026-11-30', '--accept-high', 'Alpha Fund-Reg(G)', '--apply'], dir2);
  check('--accept-high on a non-outlier exits 1 and writes nothing', r2.status === 1 && fs.readFileSync(path.join(dir2, 'index.html'), 'utf8') === before);
}
// 7. no row of the month-end: exit 1, nothing written
{
  const dir = fresh(), before = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const r = run(['--expense', NEWX, '--ratio', 'base', '--month-end', '2026-12-31', '--apply'], dir);
  check('no row of the month-end exits 1', r.status === 1 && /rows dated 2026-12-31: \*\*\* FAIL/.test(r.stdout), r.stdout.slice(-300));
  check('no row of the month-end writes nothing', fs.readFileSync(path.join(dir, 'index.html'), 'utf8') === before);
}
// 8. --ratio total on the new layout writes the total; a missing sibling is a failed gate
{
  const dir = fresh();
  const r = run(['--expense', NEWX, '--ratio', 'total', '--month-end', '2026-11-30', '--apply'], dir);
  const { m, d } = state(dir);
  check('--ratio total writes the total', r.status === 0 && m.get('Alpha Fund-Reg(G)') === 0.021 && d['Alpha Fund-Reg(G)'].expense === 0.0095);
  check('--ratio total keeps the 0-3% rule to the BER only', m.get('Theta Fund-Reg(G)') === 0.04);
  const dir2 = fresh();
  fs.unlinkSync(path.join(dir2, 'Sib.js'));
  const r2 = run(['--expense', NEWX, '--ratio', 'base', '--month-end', '2026-11-30'], dir2);
  check('a missing sibling fails the gate', r2.status === 1 && /sibling Sib\.js not found/.test(r2.stdout));
}
// 9. --exitload alone needs no flag
{
  const dir = fresh();
  const r = run(['--exitload', EXITX, '--apply'], dir);
  const h = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  check('--exitload alone exits 0 and writes', r.status === 0 && B.locate(h, 'window.MASTER = ').value[0].exit_load === '1% on or before 1Y, Nil after 1Y', r.stderr);
}

fs.rmSync(TMP, { recursive: true, force: true });
console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
