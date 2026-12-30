// TASK-022 (D136): the data-pack bridge (tools/datapack_risk_workbook.js) and the owner-only override of
// tools/merge_risk_matrix.js, on a synthetic miniature pack and page built in the OS temp folder. No real data.
//   node tools/test/datapack_risk.test.js     (also run by `npm test` and by CI)
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process'), crypto = require('crypto');
const XLSX = require('xlsx');

const ROOT = path.join(__dirname, '..', '..');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'datapack-risk-'));
let pass = 0, fail = 0;
const check = (label, ok, detail) => { if (ok) pass++; else { fail++; console.log('FAIL ' + label + (detail ? '  ' + String(detail).slice(0, 400) : '')); } };
const run = (tool, args) => cp.spawnSync(process.execPath, [path.join(ROOT, 'tools', tool + '.js'), ...args], { cwd: ROOT, encoding: 'utf8', timeout: 60000 });
const DIV = String.fromCharCode(0xf7), TIMES = String.fromCharCode(0xd7), ROOT252 = String.fromCharCode(0x221a) + '252';

// ---------- the synthetic page ----------
const KEYS = {
  A: 'Alpha Fund-Reg(G)',            // exact, TRI, full record
  B: 'Beta Fund-Reg(G)',             // matched through MASTER prev_name
  G: 'Gamma Fund-Reg(G)',            // pinned to scheme 300
  D: 'Delta Fund-Reg(G)',            // unmarked key on a Direct row -> dashes, listed
  E: 'Eps Fund(G)-Direct Plan',      // Direct key on a Direct row -> matches
  Z: 'Zeta Fund(G)-Direct Plan',     // Direct key on a Regular row -> dashes, listed
  H: 'Eta Fund-Reg(G)',              // price-index benchmark -> Alpha "-"
  T: 'Theta Fund-Reg(G)',            // negative beta: Corr negative
  I: 'Iota Fund-Reg(G)',             // too young: no ratios (loses metrics)
  K: 'Kappa Fund-Reg(G)',            // no live ratios, the pack has them (gains)
};
const live = (be, extra) => Object.assign({ be, sd: 15.39, al: -1.7, so: 0.44, sh: 0.36, co: 0.98, ir: -0.55, dc: 99.5, rr: 12.55, bm: 'NIFTY 500 TRI' }, extra || {});
const OLDRM = {
  [KEYS.A]: live(1.0), [KEYS.B]: live(1.0), [KEYS.G]: live(1.0), [KEYS.D]: live(1.0), [KEYS.E]: live(1.0), [KEYS.Z]: live(1.0),
  [KEYS.H]: live(1.0), [KEYS.T]: live(-0.5, { co: -0.6 }), [KEYS.I]: live(1.0), [KEYS.K]: { bm: 'NIFTY 500 TRI' },
};
const MASTER = Object.values(KEYS).map(n => ({ name: n, sub_category: 'Flexi Cap', inception: '2010-01-01' }));
MASTER.find(m => m.name === KEYS.B).prev_name = 'Beta Old Fund-Reg(G)';
const pageText = rm => '<!DOCTYPE html><html><body><script>\nwindow.DATA_DATES = {\n  "riskMatrix": "x"\n};\nwindow.MASTER = ' + JSON.stringify(MASTER) +
  ';\nwindow.OTHER_BLOCK = {"keep":1};\nwindow.RISK_MATRIX = ' + JSON.stringify(rm) + ';\nwindow.DATA_DATES.riskMatrix = \'30 Sep 2026\';\n</script></body></html>\n';
const PAGE = path.join(TMP, 'index.html');

// ---------- the synthetic pack ----------
const rec = (name, code, plan, o) => Object.assign({
  fund_name: name, scheme_code: code, family: 'equity_hybrid_scored', inception_date: '2010-01-01', extras: { plan, option: 'Growth' },
  benchmark: { name: 'NIFTY 500 - TRI', basis: 'TRI', is_proxy: false },
  returns: { return_3y_pct: 9.1093 }, benchmark_returns: { return_3y_pct: 10.8 },
  rolling_summary: { r3y_5y: { available: true, average_pct: 12.5506 } },
  risk_3y: { beta_x: 1.0009, std_dev_pct: 15.3892, sharpe_x: 0.3645, sortino_x: 0.4427, information_ratio_x: -0.5456, down_capture_pct: 99.45, r_squared_pct: 95.7 },
  status: {},
}, o || {});
const baseRecs = () => [
  rec(KEYS.A, 100, 'Regular'),
  rec('Beta Old Fund-Reg(G)', 200, 'Regular'),
  rec('Gamma Fund - Regular Growth', 300, 'Regular'),
  rec('Delta Fund(G)-Direct Plan', 400, 'Direct', { fund_name: KEYS.D }),
  rec(KEYS.E, 500, 'Direct'),
  rec(KEYS.Z, 600, 'Regular'),
  rec(KEYS.H, 700, 'Regular', { benchmark: { name: 'NIFTY 50', basis: 'PRI', is_proxy: false } }),
  rec(KEYS.T, 800, 'Regular', { risk_3y: { beta_x: -0.5, std_dev_pct: 10, sharpe_x: 0.1, sortino_x: 0.1, information_ratio_x: 0.1, down_capture_pct: -20, r_squared_pct: 36 } }),
  rec(KEYS.I, 900, 'Regular', { risk_3y: { beta_x: null, std_dev_pct: null, sharpe_x: null, sortino_x: null, information_ratio_x: null, down_capture_pct: null, r_squared_pct: null },
    status: { 'risk_3y.beta_x': 'INSUFFICIENT_HISTORY' }, rolling_summary: { r3y_5y: { available: false, average_pct: null } } }),
  rec(KEYS.K, 1000, 'Regular'),
  rec('Some Debt Fund-Reg(G)', 1100, 'Regular', { family: 'debt' }),
];
const DEFS = () => ({
  alpha: 'alpha_pct (3Y) and alpha_5y_pct are EXCESS CAGR: fund CAGR minus benchmark CAGR over the same window. Not Jensen alpha.',
  risk_windows: { risk_3y: 'trailing 3 years to the cycle date, daily returns on common trading days, population standard deviation annualised x sqrt(252), risk-free 4.5% p.a. for Sharpe/Sortino/Treynor.' },
  capture_and_tracking: 'Up/down capture = mean fund daily return / mean benchmark daily return on benchmark up/down days, x100.',
  glossary: { sortino: 'Sortino = (mean daily excess ' + DIV + ' SD of negative daily excess) ' + TIMES + ' ' + ROOT252 },
});
let packN = 0;
function makePack(opt) {
  opt = opt || {};
  const dir = path.join(TMP, 'pack' + (++packN)); fs.mkdirSync(dir);
  const recs = opt.recs || baseRecs();
  const funds = { contract_version: 'pr-datapack-v1', cycle_date: '2026-10-15', as_on: { returns: '2026-10-15' }, records: recs };
  const defs = opt.defs || DEFS();
  const files = [];
  for (const [name, obj] of [['funds.json', funds], ['definitions.json', defs], ...Object.entries(opt.md || {})]) {
    const buf = Buffer.from(typeof obj === 'string' ? obj : JSON.stringify(obj));
    fs.writeFileSync(path.join(dir, name), buf);
    files.push({ name, bytes: buf.length, sha256: crypto.createHash('sha256').update(buf).digest('hex') });
  }
  if (opt.tamper) fs.appendFileSync(path.join(dir, 'funds.json'), ' ');
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(Object.assign({ contract_version: 'pr-datapack-v1', exporter_version: '1.2.1', cycle_date: '2026-10-15',
    kind: 'monthly', validation: { provisional: false, blocking_failures: 0 }, files }, opt.manifest || {})));
  return dir;
}
const PINS = path.join(TMP, 'pins.json');
const writePins = (pins, ts) => fs.writeFileSync(PINS, JSON.stringify({ trailing_space: ts || {}, risk_pack: pins }));
const OUT = path.join(TMP, 'Fund Risk Ratios & 3Y Rolling - All Funds (as on 15-Oct-2026).xlsx');
const adapter = (pack, extra) => run('datapack_risk_workbook', [pack, '--out', OUT, '--html', PAGE, '--pins', PINS, ...(extra || [])]);

fs.writeFileSync(PAGE, pageText(OLDRM));
writePins({ [KEYS.G]: '300' });

// ---------- happy path ----------
{
  const pack = makePack();
  const r = adapter(pack, ['--apply']);
  check('adapter applies on the synthetic pack (exit 0)', r.status === 0, r.stdout + r.stderr);
  check('identity tiers printed', /pin=1  exact=6  prev_name=1  plan mismatch=2  unmatched=0/.test(r.stdout), r.stdout.split('\n').find(l => /identity/.test(l)));
  check('plan guard lists both mismatches', r.stdout.includes('plan    ' + KEYS.D) && r.stdout.includes('plan    ' + KEYS.Z));
  check('lost/gained counts', /Beta lost by 3 key\(s\), gained by 1/.test(r.stdout), r.stdout.split('\n').find(l => /lost by/.test(l)));
  const wb = XLSX.readFile(OUT);
  check('two sheets', wb.SheetNames.join('|') === 'Risk Ratios & 3Y Rolling|Data Flags', wb.SheetNames.join('|'));
  const a = XLSX.utils.sheet_to_json(wb.Sheets['Risk Ratios & 3Y Rolling'], { header: 1, defval: null });
  check('header on row 4', a[3] && a[3].join('|') === 'Fund Name|CMV|Wt %|Beta|SD (Ann.)|Alpha|Sortino|Sharpe|Corr.|Info Ratio|Down Cap.|3Y Rolling|Rationale', a[3] && a[3].join('|'));
  check('A1 carries the as-on label', /\(as on 15 Oct 2026\)/.test(a[0][0]), a[0][0]);
  const row = k => a.slice(4).find(x => x[0] === k) || [];
  const [, , , be, sd, al, so, sh, co, ir, dc, rr] = row(KEYS.A);
  check('units: 4-decimal values become 2 decimals, never scaled', be === 1 && sd === 15.39 && so === 0.44 && sh === 0.36 && ir === -0.55, [be, sd, so, sh, ir]);
  check('down capture 1 decimal, half away from zero', dc === 99.5, dc);
  check('3Y Rolling from r3y_5y', rr === 12.55, rr);
  check('Jensen alpha worked example (9.1093-4.5) - 1.0009 x (10.8-4.5) = -1.70', al === -1.7, al);
  check('Corr = sqrt(R-squared) with the sign of beta', co === 0.98, co);
  const t = row(KEYS.T);
  check('Corr negative with a negative beta', t[8] === -0.6, t[8]);
  check('price-index benchmark: Alpha "-", other ratios kept', row(KEYS.H)[5] === '-' && row(KEYS.H)[3] === 1, row(KEYS.H).join('|'));
  check('missing values are "-"', row(KEYS.I).slice(3, 12).every(v => v === '-'), row(KEYS.I).join('|'));
  check('plan mismatch rows are dashes (Regular key on a Direct row)', row(KEYS.D).slice(3, 12).every(v => v === '-'));
  check('plan mismatch rows are dashes (Direct key on a Regular row)', row(KEYS.Z).slice(3, 12).every(v => v === '-'));
  check('a "-Direct Plan" key on a Direct row matches', row(KEYS.E)[3] === 1);
  check('pin and prev_name rows carry values', row(KEYS.G)[3] === 1 && row(KEYS.B)[3] === 1);
  check('every RISK_MATRIX key has a row', a.slice(4).length === Object.keys(OLDRM).length, a.slice(4).length);
  const f = XLSX.utils.sheet_to_json(wb.Sheets['Data Flags'], { header: 1, defval: null });
  check('Data Flags: benchmark name verbatim', (f.slice(4).find(x => x[0] === KEYS.A) || [])[2] === 'NIFTY 500 - TRI');
  check('Data Flags: no flag at |beta| >= 0.30', f.slice(4).every(x => !x[4]));
  check('review TSV written', fs.existsSync(OUT.replace(/\.xlsx$/, ' - review.tsv')));

  // ---------- the merge on the adapter's workbook ----------
  const before = fs.readFileSync(PAGE, 'utf8');
  const m0 = run('merge_risk_matrix', [OUT, '--as-on', '15 Oct 2026', '--html', PAGE]);
  check('merge: 9 columns found, every row exact', m0.stdout.includes('join tiers: exact=10  prev_name=0  plan-base=0'), m0.stdout.split('\n').find(l => /join tiers/.test(l)));
  check('merge without the flag: gate 5 FAILS (exit 1)', m0.status === 1 && /GATE funds with metrics did not shrink: \*\*\* FAIL/.test(m0.stdout), m0.status);
  for (const [n, want] of [[3, 0], [2, 1], [4, 1]]) {
    const m = run('merge_risk_matrix', [OUT, '--as-on', '15 Oct 2026', '--html', PAGE, '--accept-metrics-drop', String(n)]);
    check(`merge --accept-metrics-drop ${n} (gross lost 3; net 2): exit ${want}`, m.status === want, m.stdout.split('\n').filter(l => /GATE funds with|OVERRIDDEN/.test(l)).join(' / '));
    if (n === 3) {
      check('the lost keys are printed', [KEYS.D, KEYS.Z, KEYS.I].every(k => m.stdout.includes('   lost  ' + k)) && !m.stdout.includes('   lost  ' + KEYS.A));
      check('other gates still PASS', (m.stdout.match(/: PASS/g) || []).length === 8);
    }
  }
  check('flag without --apply is a dry run: page unchanged', fs.readFileSync(PAGE, 'utf8') === before);
  const bad = run('merge_risk_matrix', [OUT, '--as-on', '15 Oct 2026', '--html', PAGE, '--accept-metrics-drop', 'all']);
  check('merge --accept-metrics-drop needs a number (exit 2)', bad.status === 2);
  const ap = run('merge_risk_matrix', [OUT, '--as-on', '15 Oct 2026', '--html', PAGE, '--accept-metrics-drop', '3', '--apply']);
  const after = fs.readFileSync(PAGE, 'utf8');
  check('merge --apply with the exact count writes', ap.status === 0 && after.includes("window.DATA_DATES.riskMatrix = '15 Oct 2026';"), ap.stdout.slice(-300));
  check('other blocks byte-identical; page ends </body></html>', after.includes('window.OTHER_BLOCK = {"keep":1};') && after.trimEnd().endsWith('</body></html>'));
  const NEW = JSON.parse(after.split('window.RISK_MATRIX = ')[1].split(';\nwindow.DATA_DATES.riskMatrix')[0]);
  check('merged: no fl, bm from the pack, carried where blank', !Object.values(NEW).some(v => v.fl) && NEW[KEYS.A].bm === 'NIFTY 500 - TRI' && NEW[KEYS.D].bm === 'NIFTY 500 TRI');
  // net-equal but a different set: N equal to the net change (2) is refused above; the gross set decides.
  fs.writeFileSync(PAGE, pageText(OLDRM));
}

// ---------- gates that stop the adapter (exit 1) ----------
const expectExit = (label, code, pack, extra, says) => {
  const r = adapter(pack, extra);
  const failed = (r.stdout + r.stderr).split('\n').filter(l => /\*\*\* FAIL|^\*\*\* /.test(l)).join(' / ');
  check(label + ' -> exit ' + code, r.status === code && (!says || says.test(failed)), 'exit ' + r.status + ' ' + failed.slice(0, 300));
};
expectExit('provisional pack', 1, makePack({ manifest: { validation: { provisional: true, blocking_failures: 1 } } }), [], /validation final/);
expectExit('SHA mismatch', 1, makePack({ tamper: true }), [], /SHA-256/);
expectExit('contract v2', 1, makePack({ manifest: { contract_version: 'pr-datapack-v2' } }), [], /contract/);
expectExit('exporter 2.x', 1, makePack({ manifest: { exporter_version: '2.0.0' } }), [], /exporter major/);
{ const d = DEFS(); d.risk_windows.risk_3y = d.risk_windows.risk_3y.replace('4.5%', '5%'); expectExit('Rf 5%', 1, makePack({ defs: d }), [], /risk-free/); }
{ const d = DEFS(); d.glossary.sortino = 'Sortino = (mean daily excess ' + DIV + ' downside deviation over all days) ' + TIMES + ' ' + ROOT252; expectExit('Sortino wording changed', 1, makePack({ defs: d }), [], /Sortino/); }
{ const d = DEFS(); d.alpha = 'Jensen alpha'; expectExit('alpha no longer excess return', 1, makePack({ defs: d }), [], /EXCESS/); }
// Exporter 1.2.2 wraps definitions.json; the records count only from a wrapper of this contract and cycle.
const wrap = (o, d) => Object.assign({ as_on: { cycle: '2026-10-15' }, contract_version: 'pr-datapack-v1', cycle_date: '2026-10-15', records: d || DEFS(), source_files: [] }, o || {});
{ const r = adapter(makePack({ defs: wrap() }), []);
  check('wrapped definitions.json (this contract and cycle) -> exit 0, said once', r.status === 0 && /definitions\.json wrapped/.test(r.stdout), r.stdout.slice(-300) + r.stderr);
  check('unwrapped definitions.json: no wrapper line', !/definitions\.json wrapped/.test(adapter(makePack(), []).stdout)); }
expectExit('wrapped definitions.json of another cycle', 1, makePack({ defs: wrap({ cycle_date: '2026-09-15' }) }), [], /risk-free/);
expectExit('wrapped definitions.json of another contract', 1, makePack({ defs: wrap({ contract_version: 'pr-datapack-v2' }) }), [], /risk-free/);
{ const d = DEFS(); d.risk_windows.risk_3y = d.risk_windows.risk_3y.replace('4.5%', '5%'); expectExit('wrapped: Rf 5% still stops', 1, makePack({ defs: wrap({}, d) }), [], /risk-free/); }
{ const r = baseRecs(); r[0].benchmark.name = 'Bad<script>'; expectExit('benchmark label with "<"', 1, makePack({ recs: r }), [], /whitelist/); }
{ const r = baseRecs(); r[0].benchmark.name = 'X'.repeat(61); expectExit('benchmark label over 60 characters', 1, makePack({ recs: r }), [], /whitelist/); }
{ const r = baseRecs(); r.forEach(x => { if (x.risk_3y && x.risk_3y.std_dev_pct) x.risk_3y.std_dev_pct /= 100; }); expectExit('scale slip (SD as a decimal)', 1, makePack({ recs: r }), [], /scale tripwire/); }
{ const r = baseRecs(); r.push(rec(KEYS.A, 101, 'Regular')); expectExit('a key on a duplicated pack name', 1, makePack({ recs: r }), [], /duplicated/); }
{ writePins({ [KEYS.G]: '300', [KEYS.K]: '300' }); expectExit('two keys on one pack row', 1, makePack(), [], /(claimed twice|one pack row)/); }
{ writePins({ [KEYS.G]: '300', [KEYS.A]: '100' }); const r = baseRecs(); expectExit('a pin and an exact name on the same row', 0, makePack({ recs: r }), []); }
{ writePins({ 'No Such Fund-Reg(G)': '300' }); expectExit('a pin that is not a RISK_MATRIX key', 1, makePack(), [], /not a RISK_MATRIX key/); }
{ writePins({ [KEYS.G]: '999' }); expectExit('a pin code with no pack row', 1, makePack(), [], /0 pack rows/); }
{ writePins({ [KEYS.G + ' ']: '300' }); expectExit('a pin key with a stray edge space (A25)', 1, makePack(), [], /A25/); }
writePins({ [KEYS.G]: '300' });
{ const r = baseRecs(); r.forEach(x => { x.risk_3y.r_squared_pct = null; }); expectExit('a required field absent everywhere', 1, makePack({ recs: r }), [], /required field paths/); }
{ const r = baseRecs(); r[0].risk_3y.beta_x = 0.2; r[0].risk_3y.r_squared_pct = 4;
  const p = makePack({ recs: r }); const x = adapter(p, ['--apply']);
  const f = XLSX.utils.sheet_to_json(XLSX.readFile(OUT).Sheets['Data Flags'], { header: 1, defval: null });
  const flag = (f.slice(4).find(y => y[0] === KEYS.A) || [])[4] || '';
  check('|beta| < 0.30 gets a flag the merge reads as lowcorr', x.status === 0 && /\blow\s*correlation\b/i.test(flag), flag); }

// ---------- D138: the owner-only --accept-provisional-stock-prices ----------
{
  const STOCK = '- stock_prices_month_end.json: 75.84% of domestic held ISINs have >= 36 monthly points (1011 of 1333; 51.01% of all 1982 held ISINs) - the 95% rule fails';
  const OTHER = '- nav_month_end.json: 80.00% of funds have >= 36 monthly points - the 95% rule fails';
  const prov = (items, n, reportItems) => makePack({ manifest: { validation: { provisional: true, blocking_failures: n == null ? items.length : n } }, md: {
    'VALIDATION_FAILED.md': '# VALIDATION_FAILED\r\n\r\nThis pack is PROVISIONAL.\r\n\r\n' + items.join('\r\n') + '\r\n\r\nThe data files are complete.\r\n',
    'VALIDATION_REPORT.md': '# Validation report\n\n## Blocking (' + (reportItems || items).length + ')\n\n' + (reportItems || items).join('\n') + '\n\n## Warnings (1)\n\n- something\n' } });
  const FLAG = '--accept-provisional-stock-prices';
  const ok = prov([STOCK]);
  const r = adapter(ok, [FLAG, '--apply']);
  check('D138: flag + only the stock rule -> exit 0 with an OWNER OVERRIDE line', r.status === 0 && /\*\*\* OWNER OVERRIDE \(D138\)/.test(r.stdout), r.stdout.slice(-400) + r.stderr);
  check('D138: the override gate is printed PASS', /GATE validation provisional, the only blocking failure is the stock-price 95% rule .*: PASS/.test(r.stdout));
  const a2 = XLSX.utils.sheet_to_json(XLSX.readFile(OUT).Sheets['Risk Ratios & 3Y Rolling'], { header: 1, defval: null });
  check('D138: the workbook methodology row names the override', /PROVISIONAL pack accepted by owner override/.test(a2[1][0]), a2[1][0]);
  expectExit('D138: the same pack without the flag', 1, ok, [], /validation final/);
  expectExit('D138: flag + a different single blocking rule', 1, prov([OTHER]), [FLAG], /stock-price 95% rule.*not the stock-price rule/);
  expectExit('D138: flag + two blocking (stock rule and another)', 1, prov([STOCK, OTHER]), [FLAG], /stock-price 95% rule/);
  expectExit('D138: flag + blocking_failures 2 but one item listed', 1, prov([STOCK], 2), [FLAG], /blocking=2/);
  expectExit('D138: flag + the report disagrees with VALIDATION_FAILED.md', 1, prov([STOCK], 1, [OTHER]), [FLAG], /stock-price 95% rule/);
  { const p = prov([STOCK]); fs.appendFileSync(path.join(p, 'VALIDATION_FAILED.md'), ' '); expectExit('D138: flag + VALIDATION_FAILED.md not the manifest SHA', 1, p, [FLAG], /SHA-256.*VALIDATION_FAILED/); }
  { const p = prov([STOCK]); fs.appendFileSync(path.join(p, 'VALIDATION_REPORT.md'), ' '); expectExit('D138: flag + VALIDATION_REPORT.md not the manifest SHA', 1, p, [FLAG], /SHA-256.*VALIDATION_REPORT/); }
  expectExit('C162: flag + another text inside the stock rule', 1, prov([STOCK.replace(' - the 95%', '; nav_month_end.json: 80.00% of funds - the 95%')]), [FLAG], /not the stock-price rule/);
  // A final pack: the flag has no effect (a note), and the workbook equals the one written without it.
  const fin = makePack(), sheets = () => { const wb = XLSX.readFile(OUT); return JSON.stringify(wb.SheetNames.map(n => XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, defval: null }))); };
  const f0 = adapter(fin, ['--apply']), s0 = sheets(), f1 = adapter(fin, [FLAG, '--apply']), s1 = sheets();
  check('D138: final pack + flag -> exit 0, a no-effect note, no override line', f1.status === 0 && /has no effect: the pack is not provisional/.test(f1.stdout) && !/OWNER OVERRIDE/.test(f1.stdout + f0.stdout), f1.stdout.slice(0, 300));
  check('D138: final pack: the workbook is the same with and without the flag', f0.status === 0 && s0 === s1);
  check('D138: final pack: stdout without the flag carries no note', !/accept-provisional/.test(f0.stdout));
}

// ---------- usage errors (exit 2) ----------
const usage2 = (label, args, says) => { const r = run('datapack_risk_workbook', args); check(label + ' -> exit 2', r.status === 2 && /Usage: node tools\//.test(r.stderr) && (!says || says.test(r.stderr)), 'exit ' + r.status + ' ' + r.stderr.split('\n')[0]); };
const zip = path.join(TMP, 'pack.zip'); fs.writeFileSync(zip, 'PK');
usage2('a .zip', [zip, '--out', OUT, '--html', PAGE], /EXTRACTED/);
usage2('the repository root', [ROOT, '--out', OUT, '--html', PAGE], /repository root/);
usage2('a tracked folder', [path.join(ROOT, 'tools'), '--out', OUT, '--html', PAGE], /not git-ignored/);
usage2('no --out', [makePack(), '--html', PAGE], /--out is required/);
usage2('unknown flag', [makePack(), '--out', OUT, '--allow-provisional'], /unknown flag/);
usage2('backfill pack without --cycle', [makePack({ manifest: { cycles: [{ cycle: '2026-10-15' }] } }), '--out', OUT, '--html', PAGE], /--cycle is required/);

// ---------- rounding rule at midpoints ----------
{ const r = baseRecs(); Object.assign(r[0].risk_3y, { beta_x: 1.005, sharpe_x: -0.125, sortino_x: 2.675, down_capture_pct: 99.25 });
  const p = makePack({ recs: r }); adapter(p, ['--apply']);
  const a = XLSX.utils.sheet_to_json(XLSX.readFile(OUT).Sheets['Risk Ratios & 3Y Rolling'], { header: 1, defval: null });
  const x = a.slice(4).find(y => y[0] === KEYS.A);
  check('midpoints round half away from zero: 1.005->1.01, -0.125->-0.13, 2.675->2.68, 99.25->99.3', x[3] === 1.01 && x[7] === -0.13 && x[6] === 2.68 && x[10] === 99.3, [x[3], x[7], x[6], x[10]]); }

fs.rmSync(TMP, { recursive: true, force: true });
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
