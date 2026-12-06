// The share returns (D89, D125): fetch_stock_returns.js (dates, returns, which share is which, the workbook) and
// --blank-missing of merge_direct_equity_returns.js. Made-up companies and prices; Excel is never started (--no-fetch).
//   node tools/test/stock_returns.test.js     (also run by `npm test` and by CI)
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const XLSX = require('xlsx');
const F = require('../fetch_stock_returns.js');
const B = require('../lib/blocklib.js');

let bad = 0, n = 0;
const ok = (name, cond, more) => { n++; if (!cond) { bad++; console.log(`FAIL ${name}${more === undefined ? '' : ' -> ' + JSON.stringify(more)}`); } };
const near = (a, b) => a != null && Math.abs(a - b) < 1e-9;

// dates
ok('30-Nov back', JSON.stringify(F.datesFor('2026-11-30')) === '["2026-11-30","2026-08-31","2026-05-31","2025-11-30","2024-11-30","2023-11-30","2021-11-30"]', F.datesFor('2026-11-30'));
ok('month-end stays month-end in February', F.monthsBack('2026-02-28', 24) === '2024-02-29' && F.monthsBack('2026-05-31', 3) === '2026-02-28');
ok('over the year', F.monthsBack('2026-01-31', 3) === '2025-10-31' && F.monthsBack('2026-12-31', 12) === '2025-12-31');
ok('a day inside the month', F.monthsBack('2026-11-13', 3) === '2026-08-13');
ok('Excel day number', F.serial('2026-09-30') === 46295);

// returns
const D = F.datesFor('2026-11-30'), px = (vals, age = 0) => Object.fromEntries(D.map((d, i) => [d, vals[i] == null ? null : [vals[i], F.serial(d) - age]]));
let r = F.returnsFor(px([200, 160, 100, 250, 50, 25, 100]), '2026-11-30');
ok('3M, 6M, 1Y are simple', near(r['3M'], 25) && near(r['6M'], 100) && near(r['1Y'], -20), r);
ok('2Y, 3Y, 5Y are yearly rates', near(r['2Y_CAGR'], 100) && near(r['3Y_CAGR'], 100) && near(r['5Y_CAGR'], (Math.pow(2, 0.2) - 1) * 100), r);
r = F.returnsFor(px([200, null, 100, 250, 50, null, null]), '2026-11-30');
ok('no past price, no return', r['3M'] === null && r['5Y_CAGR'] === null && near(r['1Y'], -20));
ok('14 days old counts', near(F.returnsFor(px([200, 160, 100, 250, 50, 25, 100], 14), '2026-11-30')['1Y'], -20));
ok('15 days old does not', Object.values(F.returnsFor(px([200, 160, 100, 250, 50, 25, 100], 15), '2026-11-30')).every(v => v === null));
const a5 = px([200, 160, 100, 250, 50, 25, 100]); a5['2021-11-30'][1] -= 60; a5['2023-11-30'][1] -= 60;
ok('60 days old counts for 5Y only', F.returnsFor(a5, '2026-11-30')['5Y_CAGR'] !== null && F.returnsFor(a5, '2026-11-30')['3Y_CAGR'] === null);
a5['2021-11-30'][1]--; ok('61 days old does not', F.returnsFor(a5, '2026-11-30')['5Y_CAGR'] === null);
// actions that the price series missed or counts twice (finalReturns). A case: Excel's price level by day, the factor of the proof
// file's past price by day (Excel's past price / the file's), and the one-day breaks of the series [day, day before, close before, close].
const two2 = [...new Set([...F.datesFor('2026-11-30'), ...F.datesFor('2026-09-30')])], sd = s => F.serial(s);
const fin = (lvl, fOf, brk, proof = true) => {
  const p = Object.fromEntries(two2.map(d => [d, [lvl(sd(d)), sd(d)]])), c = lvl(sd('2026-09-30'));
  const v = { ret: {}, close: Object.fromEntries(F.TENORS.map(([x]) => [x, c])), past: Object.fromEntries(F.TENORS.map(([x, m]) => { const s = sd(F.monthsBack('2026-09-30', m)); return [x, lvl(s) / fOf(s)]; })) };
  return F.finalReturns(p, '2026-11-30', brk, proof ? v : null, proof ? '2026-09-30' : null);
};
const cagr = (a, b, y) => (Math.pow(a / b, 1 / y) - 1) * 100, J = sd('2023-01-01'), one = () => 1, why = (z, x) => (z.notes.find(n => n.tenor === x) || {}).what || '';
let z0 = fin(d => (d < J ? 500 : 100), d => (d < J ? 5 : 1), [[J, J - 1, 500, 100]]);
ok('a split after our past date that the series missed: corrected by the factor', near(z0.ret['5Y_CAGR'], 0) && z0.ret['3Y_CAGR'] === 0 && z0.notes.length === 1 && /corrected/.test(z0.notes[0].what), z0);
z0 = fin(d => (d < J ? 500 : 100), one, [[J, J - 1, 500, 100]], false); ok('a break without a proof file: not shown', z0.ret['5Y_CAGR'] === null && z0.ret['3Y_CAGR'] === 0, z0);
z0 = fin(d => (d < J ? 500 : 100), one, [[J, J - 1, 500, 100]]); ok('a break that the proof file has too: not shown, never taken as a real move', z0.ret['5Y_CAGR'] === null && /same jump/.test(why(z0, '5Y_CAGR')), z0);
z0 = fin(d => (d < J ? 3000 : 100), d => (d < J ? 30 : 1), [[J, J - 1, 3000, 100]]); ok('a factor above 20 times: not shown', z0.ret['5Y_CAGR'] === null);
z0 = fin(one, d => (d < J ? 1 / 11 : 1), []); ok('a bonus that the series counts twice without a break cannot be: Excel is right', near(z0.ret['5Y_CAGR'], 0) && /no break/.test(why(z0, '5Y_CAGR')), z0);
z0 = fin(d => (d < J ? 100 / 11 : 100), d => (d < J ? 1 / 11 : 1), [[J, J - 1, 100 / 11, 100]]); ok('a bonus that the series counts twice, with its break: corrected', near(z0.ret['5Y_CAGR'], 0) && /twice/.test(why(z0, '5Y_CAGR')), z0);
z0 = fin(one, d => (d < J ? 0.52 : 1), []); ok('a demerger that Excel adjusted for stays', near(z0.ret['5Y_CAGR'], 0) && /kept/.test(why(z0, '5Y_CAGR')), z0);
// the real patterns of the review of 4-Dec-2026
const A = sd('2021-10-22');
z0 = fin(d => (d < J ? 50 : 100), d => (d < J ? 20 : 1), []); ok('consolidation, no break (Keto Motors): the file misses it, Excel stays', near(z0.ret['5Y_CAGR'], cagr(100, 50, 5)) && near(z0.ret['3Y_CAGR'], 0), z0);
z0 = fin(d => (d < A ? 272.5 : 100), d => (d < A ? 10 : 1), [[A, A - 56, 272.5, 100]]); ok('consolidation before our past date (3i Infotech): Excel stays', near(z0.ret['5Y_CAGR'], 0), z0);
const U = sd('2025-10-10'); z0 = fin(one, d => (d < U ? 1 / 3 : 1), []); ok('an action after the past date of the proof file, before ours (Ujaas Energy 1Y): Excel stays', near(z0.ret['1Y'], 0), z0);
const N2 = sd('2025-03-21'); z0 = fin(d => (d < N2 ? 40 : 100), d => (d < N2 ? 0.4 : 1), [[N2, N2 - 1, 40, 100]]); ok('a split counted twice (Navkar Urbanstructure): corrected, never kept as a demerger', near(z0.ret['2Y_CAGR'], 0) && near(z0.ret['5Y_CAGR'], 0) && /twice/.test(why(z0, '2Y_CAGR')), z0);
z0 = fin(d => (d < N2 ? 100 / 5.64 : 100), d => (d < N2 ? 1 / 125 : 1), [[N2, N2 - 1, 100 / 5.64, 100]]); ok('a recorded break is never ignored (Kesoram)', z0.ret['2Y_CAGR'] === null && z0.ret['5Y_CAGR'] === null, z0);
z0 = fin(one, d => (d < J ? 1.208 : 1), []); ok('a small factor and no break (PNB Housing): who is right is not known, a dash', z0.ret['5Y_CAGR'] === null && /no break/.test(why(z0, '5Y_CAGR')), z0);
z0 = fin(one, () => 0.859, []); ok('Excel lower by a factor that no bonus has (a dividend): Excel stays', F.TENORS.every(([x]) => near(z0.ret[x], 0)), z0);
z0 = fin(one, d => (d < J ? 0.8 : 1), []); ok('Excel lower by a bonus factor, no break: a dash', z0.ret['5Y_CAGR'] === null, z0);
const W1 = sd('2021-11-08'), W2 = sd('2022-07-21'); z0 = fin(d => (d < W1 ? 100 / 0.623 / 0.604 : d < W2 ? 100 / 0.604 : 100), d => (d < W1 ? 2.754 : 1), [[W1, W1 - 1, 160.5, 100], [W2, W2 - 1, 165.6, 100]]);
ok('only a part of the factor lies in our period (Swiss Military 5Y): a dash', z0.ret['5Y_CAGR'] === null, z0);
z0 = fin(one, () => 1, [[sd('2026-10-15'), sd('2026-10-14'), 100, 30]]); ok('a jump after the proof date: nothing that reaches over it is shown', F.TENORS.every(([x]) => z0.ret[x] === null), z0);
z0 = fin(one, () => 1, [[sd('2026-11-23'), sd('2026-11-20'), 100, 78.6]]); ok('a fall of 21% in one day after the proof date is a market move (APL Apollo): shown', near(z0.ret['1Y'], 0), z0);
z0 = fin(one, () => 1, [[sd('2026-10-16'), sd('2026-08-24'), 100, 154.7]]); ok('a break after a halt of 53 days after the proof date: not shown', z0.ret['1Y'] === null, z0);
z0 = F.finalReturns(Object.fromEntries(two2.map(d => [d, [100, sd(d)]])), '2026-11-30', undefined, null, null); ok('breaks not known: nothing is shown', F.TENORS.every(([x]) => z0.ret[x] === null), z0);
const old = px([200, 160, 100, 250, 50, 25, 100]); old['2026-11-30'][1] -= 20;
ok('a stopped share has no return at all', Object.values(F.returnsFor(old, '2026-11-30')).every(v => v === null));
ok('no prices', Object.values(F.returnsFor(undefined, '2026-11-30')).every(v => v === null));

// names
ok('same company, other spelling', F.normName('The Alpha & Beta Co. Ltd.') === F.normName('ALPHA AND BETA COMPANY LIMITED'));
ok('other company', F.normName('Sharp Alpha Ltd.') !== F.normName('Share Alpha Limited'));

// which share is which
const ans = o => new Map(Object.entries(o)), BSE = 'Bombay Stock Exchange';
const shares = [{ name: 'Aa Ltd.', isin: 'INE1' }, { name: 'Bb Ltd.', isin: null }, { name: 'Cc Ltd.', isin: 'INE3' }, { name: 'Dd Ltd.', isin: 'INE4' }, { name: 'Ee Ltd.', isin: 'INE5' }, { name: 'Ff Ltd.', isin: 'INE6' }, { name: 'Gg Ltd.', isin: 'INE7' }];
const nse = F.parseCsv('SYMBOL,NAME OF COMPANY, SERIES, ISIN NUMBER\nAA,"Aa, Limited",EQ,INE1\nBB,Bb Limited,EQ,INE2\nGG1,Gg Limited,EQ,X1\nGG2,Gg Ltd,EQ,X2\n');
ok('csv with quotes and spaces in the header', nse.length === 4 && nse[0]['NAME OF COMPANY'] === 'Aa, Limited' && nse[0]['ISIN NUMBER'] === 'INE1', nse[0]);
const T = F.pickTickers(shares, [nse], [
  ans({ 'Cc Ltd.': { state: '1', code: '500001', exchange: BSE, name: 'CC LIMITED' }, 'Dd Ltd.': { state: '1', code: '500002', exchange: BSE, name: 'Delta Limited' }, 'Ee Ltd.': { state: '2', code: '', exchange: '', name: '' }, 'Ff Ltd.': { state: '1', code: 'FF', exchange: 'New York Stock Exchange', name: 'Ff Limited' } }),
  ans({ 'Dd Ltd.': { state: '1', code: '500003', exchange: BSE, name: 'DD LIMITED' }, 'Ee Ltd.': { state: '1', code: '500004', exchange: BSE, name: 'Epsilon Limited' } })]);
const tk = k => T.find(t => t.key === k);
ok('NSE list by ISIN', tk('Aa Ltd.').ticker === 'XNSE:AA'); ok('NSE list by name', tk('Bb Ltd.').ticker === 'XNSE:BB');
ok('Excel by name', tk('Cc Ltd.').ticker === 'XBOM:500001' && tk('Cc Ltd.').how === 'Excel, name');
ok('the second question wins when its name is the same', tk('Dd Ltd.').ticker === 'XBOM:500003');
ok('another name is only a candidate', tk('Ee Ltd.').how === 'Excel, other name');
ok('another exchange is no answer', tk('Ff Ltd.').ticker === ''); ok('two companies of one name on the NSE list are no answer', tk('Gg Ltd.').ticker === '');
const TB = F.pickTickers([{ name: 'Aa Ltd.', isin: 'INE1' }, { name: 'Hh Ltd.' }, { name: 'Ii Ltd.' }], [nse], [], [{ state: '1', code: '500010', exchange: BSE, name: 'AA LTD' }, { state: '1', code: '500011', exchange: BSE, name: 'Hh Limited' }, { state: '2', code: '', exchange: '', name: '' },
  { state: '1', code: '500012', exchange: BSE, name: 'Ii Limited' }, { state: '1', code: '500013', exchange: BSE, name: 'II LTD' }]);
ok('BSE code beside the NSE ticker', TB[0].ticker === 'XNSE:AA' && TB[0].alt === 'XBOM:500010'); ok('BSE code by name', TB[1].ticker === 'XBOM:500011'); ok('two BSE codes of one name are no answer', TB[2].ticker === '');
const day = '2026-09-30', dates = F.datesFor(day), P = v => Object.fromEntries(dates.map(d => [d, [v, F.serial(d)]]));
const pf = v => ({ ret: Object.fromEntries(F.TENORS.map(([k]) => [k, v])) });   // every price is 100, so every return is 0
const use = (t, p, proof, alt) => { F.settle([t], new Map([[t.ticker, p], ...(alt ? [[t.alt, alt]] : [])]), proof, day, day); return t.use; };
ok('another name with the same returns is used', use({ key: 'E', ticker: 'X:1', how: 'Excel, other name' }, P(100), new Map([['E', pf(1)]])));
ok('another name with other returns is not', !use({ key: 'E', ticker: 'X:1', how: 'Excel, other name' }, P(100), new Map([['E', pf(50)]])));
ok('another name without a proof file is not', !use({ key: 'E', ticker: 'X:1', how: 'Excel, other name' }, P(100), null));
ok('the same name with no common return is not used', !use({ key: 'E', ticker: 'X:1', how: 'Excel, name' }, P(100), new Map([['E', pf(50)]])));
ok('an ISIN match is used whatever the old return', use({ key: 'E', ticker: 'X:1', how: 'NSE list, ISIN' }, P(100), new Map([['E', pf(50)]])));
const two = [{ key: 'E', ticker: 'X:1', how: 'Excel, name' }, { key: 'F', ticker: 'X:1', how: 'Excel, name' }]; F.settle(two, new Map([['X:1', P(100)]]), null, day, day);
ok('one ticker for two shares is used for neither', !two[0].use && !two[1].use);
const tw2 = [{ key: 'E', ticker: 'X:1', how: 'Excel, name' }, { key: 'F', ticker: 'X:1', how: 'NSE list, ISIN' }]; F.settle(tw2, new Map([['X:1', P(100)]]), new Map([['E', pf(0)], ['F', pf(50)]]), day, day);
ok('one ticker for two shares is used for the one it is proven for', tw2[0].use && !tw2[1].use);
// NSE or BSE
const nb = () => ({ key: 'E', ticker: 'XNSE:S', alt: 'XBOM:S', how: 'NSE list, ISIN' }), young = P(100); dates.slice(3).forEach(d => { young[d] = null; });
let s = nb(); use(s, P(100), null, P(101)); ok('BSE prices when it is the same share', s.ticker === 'XBOM:S' && /BSE prices/.test(s.how));
s = nb(); use(s, P(100), null, P(300)); ok('another company under the same symbol on the BSE is not used', s.ticker === 'XNSE:S');
s = nb(); use(s, young, null, P(101)); ok('new on the NSE: the history of the BSE is used', s.ticker === 'XBOM:S');
s = nb(); use(s, P(100), null, young); ok('fewer returns on the BSE: the NSE stays', s.ticker === 'XNSE:S');
s = nb(); use(s, P(100), null); ok('not on the BSE: the NSE stays', s.ticker === 'XNSE:S' && s.use);

// the whole command on files, then the merge
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'stock-returns-')), at = f => path.join(tmp, f), run = (tool, a) => cp.spawnSync(process.execPath, [path.join(__dirname, '..', tool), ...a], { encoding: 'utf8' });
try {
  const names = []; for (let i = 0; i < 30; i++) names.push(`Comp${String.fromCharCode(65 + i % 26)}${i} Ltd.`);
  const master = names.map((nm, i) => ({ name: nm, product_class: 'Direct Equity', isin: 'IN' + i, sebi_mcap: 'Large Cap', mktcap: 1000 - i, r3m: 0.5, r6m: 0.5, r1y: 0.5, r2y: 0.5, r3y: 0.5, r5y: 0.5 }));
  master.push({ name: 'A Fund', product_class: 'Mutual Fund', r1y: 0.5 });
  const page = () => fs.writeFileSync(at('index.html'), '<html><body><script>\nwindow.MASTER = ' + JSON.stringify(master) + ';\n</script>\n</body></html>');
  page();
  fs.writeFileSync(at('nse.csv'), 'SYMBOL,NAME OF COMPANY,ISIN NUMBER\n' + names.map((nm, i) => `S${i},${nm},IN${i}`).join('\n') + '\n');
  fs.mkdirSync(at('w')); const ds = F.datesFor('2026-11-30').slice().sort();   // oldest first, as the tool asks
  const line = (i, v) => `XNSE:S${i},OK,` + ds.map((d, j) => `${v[j]},${F.serial(d)}`).join(',');
  const px0 = [100, 100, 100, 160, 160, 160, 200];   // 5Y, 3Y, 2Y, 1Y, 6M, 3M, as-on
  fs.writeFileSync(at('w/prices_2026-11-30.csv'), 'key,status,' + ds.map((d, i) => `p${i + 1},d${i + 1}`).join(',') + '\n' + names.slice(0, 29).map((nm, i) => line(i, px0)).join('\n') + '\nXNSE:S29,ERR-2146826273,,,,,,,,,,,,,,\n');
  fs.writeFileSync(at('w/breaks_2026-11-30.csv'), 'key,status,breaks\n' + names.slice(0, 29).map((nm, i) => `XNSE:S${i},OK,""`).join('\n') + '\n');
  const args = ['--as-on', '2026-11-30', '--nse-list', at('nse.csv'), '--work', at('w'), '--out', at('ret.xlsx'), '--html', at('index.html'), '--no-fetch'];
  let z = run('fetch_stock_returns.js', args);
  ok('the command runs', z.status === 0, z.stderr.slice(0, 300)); ok('it prints what the page would lose', /1Y +30 +29 +1 \(3\.3%\)/.test(z.stdout), z.stdout.slice(-900));
  const src = fs.readFileSync(at('index.html')); ok('it does not touch the page', src.includes('"r1y":0.5'));
  z = run('merge_direct_equity_returns.js', [at('ret.xlsx'), '--html', at('index.html'), '--apply']);
  let m = B.locate(fs.readFileSync(at('index.html'), 'utf8'), 'window.MASTER = ').value;
  ok('the merge reads the workbook', z.status === 0 && near(m[0].r1y, 0.25) && near(m[0].r2y, +(Math.SQRT2 - 1).toFixed(6)), z.stderr + JSON.stringify(m[0]));
  ok('without --blank-missing the old figure stays', m[29].r1y === 0.5); ok('a fund is untouched', m[30].r1y === 0.5);
  page(); z = run('merge_direct_equity_returns.js', [at('ret.xlsx'), '--html', at('index.html'), '--blank-missing', '--apply']);
  m = B.locate(fs.readFileSync(at('index.html'), 'utf8'), 'window.MASTER = ').value;
  ok('--blank-missing: a dash for the share without a price', z.status === 0 && ['r3m', 'r6m', 'r1y', 'r2y', 'r3y', 'r5y'].every(f => !(f in m[29])) && near(m[0].r1y, 0.25) && /blanked +: 1 /.test(z.stdout), z.stdout.slice(-900));
  ok('--blank-missing: a fund is untouched', m[30].r1y === 0.5);
  const wb = XLSX.readFile(at('ret.xlsx')), g = XLSX.utils.sheet_to_json(wb.Sheets.Returns, { header: 1, defval: null });
  for (let i = 1; i <= 3; i++) for (let c = 2; c <= 7; c++) g[i][c] = null;
  const w2 = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(w2, XLSX.utils.aoa_to_sheet(g), 'Returns'); XLSX.writeFile(w2, at('thin.xlsx'));
  page(); z = run('merge_direct_equity_returns.js', [at('thin.xlsx'), '--html', at('index.html'), '--blank-missing', '--apply']);
  ok('--blank-missing: the 5% gate counts the blanked shares and stops', z.status === 1 && /FAIL/.test(z.stdout) && fs.readFileSync(at('index.html'), 'utf8').includes('"r1y":0.5'), z.status);
  // local data never goes into the repository
  z = run('fetch_stock_returns.js', args.map(a => (a === at('ret.xlsx') ? path.join(__dirname, '..', '..', 'site', 'ret.xlsx') : a)));
  ok('--out in site/ is refused', z.status === 2 && /only monthly-updates/.test(z.stderr)); ok('and nothing was written', !fs.existsSync(path.join(__dirname, '..', '..', 'site', 'ret.xlsx')));
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }

console.log(`stock_returns: ${n - bad} passed, ${bad} failed`);
process.exit(bad ? 1 : 0);
