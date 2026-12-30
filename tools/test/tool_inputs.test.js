// Every tool exits 2 with its usage line, and no stack trace, when an input path does not exist (D72).
// Exit 1 must mean only a failed gate. No workbooks needed: a missing source is a path that does not
// exist, and a bad --html is tried with a source that exists (package.json), so the page check is hit.
//   node tools/test/tool_inputs.test.js     (also run by `npm test` and by CI). Never passes --apply.
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');

const ROOT = path.join(__dirname, '..', '..');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'tool-inputs-'));
const NOPE = path.join(TMP, 'missing.xlsx'), NOPE_PPT = path.join(TMP, 'missing.pptx');
const NOPE_DIR = path.join(TMP, 'no-such-folder'), BAD = path.join(TMP, 'no-such-folder', 'index.html');
const ANY = path.join(ROOT, 'package.json');
const LONG = '30th September 2026', NAV = ['--nav-date', '2026-09-30'], NAV2 = [...NAV, '--nav-date-direct', '2026-09-30'], OFF = '2026-10-08';   // OFF: 8 days after LONG

const CASES = [
  ['merge_pms_performance', 'missing source', [NOPE, '--as-on', LONG, '--html', 'site/index.html']],
  ['merge_pms_performance', 'bad --html', [ANY, '--as-on', LONG, '--html', BAD]],
  ['merge_pms_aif_analytics', 'missing source', [NOPE, '--as-on', LONG]],
  ['merge_pms_aif_analytics', 'bad --html', [ANY, '--as-on', LONG, '--html', BAD]],
  ['merge_reckoner', 'missing source', [NOPE_PPT, '--html', 'site/index.html']],
  ['merge_reckoner', 'bad --html', [ANY, '--html', BAD]],
  ['merge_aif_performance', 'missing source', [NOPE_PPT]],
  ['merge_aif_performance', 'bad --html', [ANY, '--html', BAD]],
  ['add_reckoner_funds', 'missing source', [NOPE_PPT]],
  ['add_reckoner_funds', 'bad --html', [ANY, '--html', BAD]],
  ['bake_month', 'missing source', ['--dir', NOPE_DIR, '--as-on', LONG, ...NAV2], /month folder not found/],
  ['bake_month', 'no NAV dates', ['--dir', ROOT, '--as-on', LONG], /both required/],
  ['bake_month', 'NAV date 8 days off', ['--dir', ROOT, '--as-on', LONG, '--nav-date', OFF, '--nav-date-direct', '2026-09-30'], /8 days/],
  ['bake_month', 'bad --html', ['--dir', NOPE_DIR, '--as-on', LONG, ...NAV2, '--html', BAD], /page not found/],
  ['fill_variant_analytics', 'missing source', ['--dir', NOPE_DIR]],
  ['fill_variant_analytics', 'bad --html', ['--dir', NOPE_DIR, '--html', BAD]],
  ['fetch_stock_returns', 'missing source', ['--as-on', '2026-09-30', '--nse-list', NOPE, '--work', TMP, '--out', NOPE], /NSE list not found/],
  ['fetch_stock_returns', 'bad --html', ['--as-on', '2026-09-30', '--nse-list', ANY, '--work', TMP, '--out', NOPE, '--html', BAD], /page not found/],
  ['fetch_stock_returns', 'no date', ['--nse-list', ANY, '--work', TMP, '--out', NOPE], /--as-on/],
  ['fold_duplicate_names', 'missing source', ['--monitor', NOPE]],
  ['fold_duplicate_names', 'bad --html', ['--monitor', ANY, '--html', BAD]],
  ['datapack_risk_workbook', 'missing source', [NOPE_DIR, '--out', path.join(TMP, 'x.xlsx')], /pack folder not found/],
  ['datapack_risk_workbook', 'bad --html', [TMP, '--out', path.join(TMP, 'x.xlsx'), '--html', BAD], /page not found/],
  ['debt_ytm_bands', 'missing source', ['--monitor', NOPE, '--as-on', LONG, ...NAV, '--ytm-as-on', LONG, '--prev-site', 'site', '--prev-monitor', ANY], /file not found/],
  ['debt_ytm_bands', 'bad --site', ['--monitor', ANY, '--as-on', LONG, ...NAV, '--ytm-as-on', LONG, '--prev-site', 'site', '--prev-monitor', ANY, '--site', NOPE_DIR], /has no index\.html/],
  ['rename_schemes', 'missing source', ['--monitor', NOPE]],
  ['rename_schemes', 'bad --html', ['--monitor', ANY, '--html', BAD]],
  ['rebuild_directperf', 'missing source', [NOPE, ...NAV]],
  ['rebuild_directperf', 'bad --html', [ANY, ...NAV, '--html', BAD], /page not found/],
  ['rebuild_directperf', 'no NAV date', [ANY], /--nav-date is required/],
  ['pin_pms_alias', 'bad --html', ['--html', BAD]],
  ['rekey_sif_analytics', 'bad --html', ['--html', BAD]],
  ['fold_index_funds', 'bad --html', ['--html', BAD]],
  ['split_sif_add_mld', 'bad --html', ['--html', BAD]],
  ['combine_analytics_parts', 'missing source', ['--out', path.join(TMP, 'Equity Analytics_x.xlsx'), NOPE, ANY], /missing part/],
  ['combine_analytics_parts', 'bad --html', ['--out', path.join(TMP, 'Equity Analytics_x.xlsx'), ANY, path.join(ROOT, 'package-lock.json'), '--html', BAD], /page not found/],
  ['merge_analytics', 'missing source', ['--hybrid', NOPE, '--as-on', LONG]],
  ['merge_analytics', 'bad --html', ['--hybrid', ANY, '--as-on', LONG, '--html', BAD]],
  ['merge_bond_list', 'missing source', [NOPE, '--desk', 'Invictus']],
  ['merge_bond_list', 'bad --html', [ANY, '--desk', 'Invictus', '--html', BAD]],
  ['merge_de_universe', 'missing source', [NOPE]],
  ['merge_de_universe', 'bad --html', [ANY, '--html', BAD]],
  ['merge_direct_equity_returns', 'missing source', [NOPE]],
  ['merge_direct_equity_returns', 'bad --html', [ANY, '--html', BAD]],
  ['merge_expense_exitload', 'missing source', ['--expense', NOPE]],
  ['merge_expense_exitload', 'bad --html', ['--expense', ANY, '--html', BAD]],
  ['merge_fund_managers', 'missing source', [NOPE]],
  ['merge_fund_managers', 'bad --html', [ANY, '--html', BAD]],
  ['merge_risk_matrix', 'missing source', [NOPE, '--as-on', '30 Sep 2026']],
  ['merge_risk_matrix', 'bad --html', [ANY, '--as-on', '30 Sep 2026', '--html', BAD]],
  ['merge_sif_monitor', 'missing source', [NOPE, '--as-on', LONG, ...NAV], /source not found/],
  ['merge_sif_monitor', 'bad --sibling', [ANY, '--as-on', LONG, ...NAV, '--sibling', path.join(NOPE_DIR, 'sib.js')], /sibling not found/],
  ['merge_sif_monitor', 'no NAV date', [ANY, '--as-on', LONG], /--nav-date is required/],
  ['merge_sif_monitor', 'NAV date 8 days off', [ANY, '--as-on', LONG, '--nav-date', OFF], /8 days/],
  ['merge_sif_direct', 'missing source', [NOPE, '--regular', ANY, '--as-on', LONG, ...NAV], /Direct workbook not found/],
  ['merge_sif_direct', 'missing Regular file', [ANY, '--regular', NOPE, '--as-on', LONG, ...NAV], /Regular workbook not found/],
  ['merge_sif_direct', 'bad --sibling', [ANY, '--regular', ANY, '--as-on', LONG, ...NAV, '--sibling', path.join(NOPE_DIR, 'sib.js')], /sibling not found/],
  ['update_closing_slides', 'missing folder', ['--dir', NOPE_DIR]],
  ['build_onepagers', 'missing Reckoner', ['--deck', NOPE_PPT, '--month', 'December 2026'], /Reckoner not found/],
  ['build_onepagers', 'no month', ['--deck', ANY], /--month is required/],
  ['update_market_slides', 'missing folder', ['--slides', NOPE_DIR]],
  ['update_market_slides', '--deck without --slides', ['--deck', ANY], /--deck needs --slides/],
  ['update_market_slides', 'missing desk deck', ['--slides', ROOT, '--deck', NOPE_PPT], /desk deck not found/],
  ['verify_page', 'bad folder', [NOPE_DIR]],
];
// The strict command line of every tool (A32): an unknown flag, a value flag without its value, words that belong to no flag.
const usageOf = t => fs.readFileSync(path.join(ROOT, 'tools', t + '.js'), 'utf8');
for (const t of new Set(CASES.map(c => c[0]))) {
  CASES.push([t, 'unknown flag', ['--bogus'], t === 'verify_page' ? /page not found/ : /--bogus/]);
  if (t === 'verify_page') continue;
  CASES.push([t, 'three stray words', ['one', 'two', 'three']]);
  const flag = ['--html', '--sibling', '--site', '--js'].find(f => usageOf(t).includes(`'${f}'`));
  CASES.push([t, flag + ' without a value', [flag], new RegExp(flag)]);
}
for (const [t, a] of [['merge_pms_performance', [ANY, '--as-on', LONG]], ['merge_reckoner', [ANY]], ['pin_pms_alias', []]]) CASES.push([t, 'no --html', a]);
for (const t of ['merge_pms_performance', 'merge_pms_aif_analytics', 'merge_sif_monitor', 'merge_risk_matrix']) {
  CASES.push([t, 'impossible --as-on', [ANY, '--as-on', '30 Septober', ...(/sif/.test(t) ? NAV : [])]]);
  CASES.push([t, 'no --as-on', [ANY, ...(/sif/.test(t) ? NAV : ['--html', path.join(ROOT, 'site', 'index.html')])]]);
}

let pass = 0, fail = 0;
const covered = new Set(CASES.map(c => c[0]));
const tools = fs.readdirSync(path.join(ROOT, 'tools')).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3));
for (const t of tools) {
  if (covered.has(t)) continue;
  fail++; console.log('FAIL ' + t + ': no case in tool_inputs.test.js — add one');
}
const spawn = args => new Promise(done => cp.execFile(process.execPath, args, { cwd: ROOT, encoding: 'utf8', timeout: 120000 }, (e, stdout, stderr) => done({ status: e ? e.code : 0, stdout, stderr })));
async function one([tool, kind, args, says]) {   // says: the message that must be given, where another input error also exits 2
  const r = await spawn([path.join('tools', tool + '.js'), ...args]);
  const out = (r.stderr || '') + (r.stdout || '');
  const why = r.status !== 2 ? 'exit ' + r.status
    : /\n\s+at .+:\d+:\d+\)?|node:(internal|fs)|Error: E[A-Z]+:/.test(out) ? 'stack trace'
    : !/Usage: node tools\//.test(r.stderr) ? 'no usage line' : says && !says.test(out) ? 'another message' : null;
  if (why) { fail++; console.log(`FAIL ${tool} ${kind}: ${why}\n${out.split('\n').slice(0, 6).join('\n')}`); }
  else { pass++; console.log(`ok   ${tool} ${kind}`); }
}
(async () => {
  const queue = CASES.slice();
  await Promise.all([1, 2, 3, 4].map(async () => { while (queue.length) await one(queue.shift()); }));   // four at a time
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(`${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
