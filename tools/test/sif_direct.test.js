// Direct plans of SIFs (D130, TASK-102): the store in the SIF sibling, H.toDirect's two rules, the tool and its gates.
// Synthetic workbooks and funds only; no figure of a month is pinned.
//   node tools/test/sif_direct.test.js [site folder]
const fs = require('fs'), os = require('os'), path = require('path'), vm = require('vm'), cp = require('child_process');
const XLSX = require('xlsx');
const SB = require('../lib/si_basis'), SD = require('../lib/sif_direct'), PG = require('../lib/page_guard'), blocklib = require('../lib/blocklib');

const ROOT = path.join(__dirname, '..', '..');
const DIR = path.resolve(process.argv[2] || path.join(ROOT, 'site'));
const SIB = path.join(DIR, 'Centricity_SIF_Refresh.js'), TOOL = path.join(ROOT, 'tools', 'merge_sif_direct.js');
let passed = 0, failed = 0;
const check = (name, ok, detail) => { if (ok) passed++; else { failed++; console.log(`  FAIL ${name}${detail === undefined ? '' : ' - ' + detail}`); } };
const near = (a, b) => typeof a === 'number' && Math.abs(a - b) < 1e-12;
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'sif-direct-'));
process.on('exit', () => fs.rmSync(TMP, { recursive: true, force: true }));
const noop = () => {};
const NAV = '2026-11-30';

// ---- 1. the page: H.toDirect, base against head ----
const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
const W = PG.evalPage(html), H = W.H;
// H.toDirect as on origin/main cd234e9 (before D130), verbatim.
const BASE_SRC = `function(fund) {
    var d = (window.DIRECT_PERF || {})[fund.name];
    if (!d) return fund;
    var o = Object.assign({}, fund);
    var keys = ['mtd','r1m','r3m','r6m','r1y','r2y','r3y','r5y','r10y','si','aum','expense',
                'mcap_large','mcap_mid','mcap_small','mcap_other','ytm','avg_maturity','mod_duration'];
    for (var i=0;i<keys.length;i++){ var k=keys[i]; if (d[k]!=null) o[k]=d[k]; }
    if (d.si != null) { if (d.si_abs === true) o.si_abs = true; else delete o.si_abs; if (d.inception) o.inception = d.inception; }
    else if (d.si === null) { o.si = null; delete o.si_abs; }
    o.__plan = 'Direct';
    return o;
  }`;
const baseToDirect = new Function('window', 'return ' + BASE_SRC)(W);
const sibSrc = fs.readFileSync(SIB, 'utf8'), sifRows = blocklib.locate(sibSrc, 'var SIF = ').value;
const inline = blocklib.locate(html, 'window.DIRECT_PERF = ').value;
{
  const all = (W.MASTER || []).concat(sifRows), keep = W.DIRECT_PERF;
  const diff = dp => { W.DIRECT_PERF = dp; return all.filter(f => JSON.stringify(baseToDirect(f)) !== JSON.stringify(H.toDirect(f))).map(f => f.name); };
  const mf = all.find(f => inline[f.name] && inline[f.name].si != null), other = all.find(f => !inline[f.name] && f.product_class === 'Mutual Fund');
  const upload = Object.assign({}, inline, { [mf.name]: Object.assign({}, inline[mf.name], { si: null }), [other.name]: { si: null } });
  const d1 = diff(inline), d2 = diff(upload);
  W.DIRECT_PERF = keep;
  check(`parity: H.toDirect equals the base on all ${all.length} records with the inline DIRECT_PERF (${Object.keys(inline).length} entries)`, all.length > 7000 && d1.length === 0, d1.slice(0, 3).join(' | '));
  check('parity: ... and with an upload-shaped {si: null} entry', d2.length === 0, d2.slice(0, 3).join(' | '));
  check('the inline DIRECT_PERF holds no SIF name, no si_abs false and no null', sifRows.every(f => !(f.name in inline)) && Object.values(inline).every(e => e.si_abs !== false && Object.values(e).every(v => v !== null)));
}
{ // the two rules of D130
  const keep = W.DIRECT_PERF, sif = { name: 'ZZ SIF', product_class: 'Hybrid SIF', aum: 100, inception: '2025-10-20', r1m: 0.01, r3m: 0.02, r6m: 0.03, si: 0.09, si_abs: false };
  const go = d => { W.DIRECT_PERF = { 'ZZ SIF': d }; return H.toDirect(sif); };
  let o = go({ r1m: 0.011, r3m: 0.022, r6m: 0.033, si: 0.1, si_abs: false });
  check('Direct SIF one year old: yearly rate kept (si_abs false), no "#"', o.si === 0.1 && o.si_abs === false && !H.isAbsoluteSi(o));
  o = go({ r1m: 0.011, r3m: null, r6m: null, si: 0.02, si_abs: true });
  check('Direct SIF under a year: "#"', H.isAbsoluteSi(o) && o.si === 0.02);
  check('an explicit null return is a dash, never the Regular figure; the Regular AUM and launch date stay', o.r3m === null && o.r6m === null && o.aum === 100 && o.inception === '2025-10-20' && o.__plan === 'Direct');
  o = go({ r1m: null, r3m: null, r6m: null, si: null });
  check('an all-null entry: every return a dash, no mark', ['r1m', 'r3m', 'r6m', 'si'].every(k => o[k] === null) && !('si_abs' in o) && !H.isAbsoluteSi(o));
  check('Regular mode untouched', sif.r3m === 0.02 && sif.si === 0.09 && sif.si_abs === false);
  o = go({ r1m: 0.011, aum: null, expense: null });
  check('a null non-return key (aum, expense) keeps the Regular value', o.aum === 100 && o.r1m === 0.011);
  W.DIRECT_PERF = keep;
}

// ---- 2. the sibling: the copy ----
const runSib = (src, dp) => {
  const errs = [], sb = { console: { log: noop, warn: noop, error: (...a) => errs.push(a.join(' ')) }, XLSX, window: { MASTER: [], DATA_DATES: {}, RATIONALE: {}, BENCHMARKS: {}, LIQUIDITY_MAP: {}, DIRECT_PERF: dp } };
  sb.window.window = sb.window; vm.createContext(sb); vm.runInContext(src, sb); return { W: sb.window, errs, again: () => vm.runInContext(src, sb) };
};
{
  const a = sifRows[0].name, b = sifRows[1].name;
  const store = { [a]: { r1m: 0.01, r3m: null, r6m: null, si: 0.02, si_abs: true }, [b]: { r1m: null, r3m: null, r6m: null, si: null }, 'ZZ Not A SIF': { r1m: 0.5, r3m: null, r6m: null, si: null } };
  const src = blocklib.spliceBlocks(sibSrc, [{ prefix: 'var SIF_DIRECT = ', value: store }]);
  const mfEntry = { r1m: 0.07 }, r = runSib(src, { 'ZZ MF-Reg(G)': mfEntry });
  const dp = r.W.DIRECT_PERF, ap = r.W.__SIF_DIRECT_APPLIED;
  check('sibling: copies only SIF row names, reports the refused key, keeps the MF entries', !r.errs.length && ap.copied === 2 && ap.refused.join() === 'ZZ Not A SIF' && !('ZZ Not A SIF' in dp) && dp['ZZ MF-Reg(G)'] === mfEntry && dp[a].r1m === 0.01 && dp[b].si === null, JSON.stringify(ap));
  dp[a].r1m = 9; r.again();
  check('sibling: each entry is a clone, and a second run gives the same result', r.W.DIRECT_PERF[a].r1m === 0.01 && r.W.__SIF_DIRECT_APPLIED.copied === 2 && r.W.MASTER.length === sifRows.length);
  const none = runSib(sibSrc, undefined);
  check('sibling as shipped: no error without a DIRECT_PERF (the tool sandboxes), the store and the date line are there', !none.errs.length && typeof none.W.DIRECT_PERF === 'object' && none.W.__SIF_DIRECT_APPLIED && /window\.DATA_DATES\.sifDirect = "/.test(sibSrc) && none.W.DATA_DATES.sifDirect != null);
  check('sibling as shipped: every SIF_DIRECT key is a SIF row name', none.W.__SIF_DIRECT_APPLIED.refused.length === 0);
}

// ---- 3. the library ----
{
  // C160 (TASK-110): trailing empty cells (a file with extra columns to the right) are not a difference; a value still is.
  const reg = { 'NIFTY 50 - TRI': [null, null, null, -0.119, 3.008, 12.1257] };
  const wide = { 'NIFTY 50 - TRI': [null, null, null, -0.119, 3.008, 12.1257, null, null, null] };
  const changed = { 'NIFTY 50 - TRI': [null, null, null, -0.119, 3.009, 12.1257, null, null, null] };
  check('benchmarks: extra trailing empty columns pass; a changed value still fails', SD.sameBenchmarks(wide, reg).length === 0 && SD.sameBenchmarks(reg, wide).length === 0 && SD.sameBenchmarks(changed, reg).length === 1);
}
check('names: the plan suffix is removed; a name without it is no match', SD.baseOf('Abc Long-Short Fund(G)-Direct Plan', 'Direct') === 'abc long-short fund' && SD.baseOf('Abc Long-Short Fund-Reg(G)', 'Regular') === 'abc long-short fund' && SD.baseOf('Abc Long-Short Fund-Reg(G)', 'Direct') === null);
{
  const s1 = SD.settle(0.10, '2025-10-20', NAV), s2 = SD.settle(0.05, '2026-06-01', NAV), s3 = SD.settle(null, '2025-10-20', NAV);
  check('settle: from one year on a yearly rate (si_abs false), the inverse of siAbsolute; younger absolute (si_abs true); none = null', s1.si_abs === false && near(SB.siAbsolute(s1.si, '2025-10-20', NAV), 0.10) && s2.si_abs === true && s2.si === 0.05 && s3.si === null && !('si_abs' in s3));
  const old = sifRows.filter(f => f.si_abs === false);
  // The shipped SIF figures are settled on the sibling's own NAV date (DATA_DATES.sif), not on this file's fixture date:
  // a SIF that turns one year between the two would otherwise fail (TASK-110, the 15-Dec-2026 refresh).
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const lab = (fs.readFileSync(SIB, 'utf8').match(/DATA_DATES\.sif = "(\d{1,2})(?:st|nd|rd|th) ([A-Za-z]+) (\d{4})"/) || []).slice(1);
  const PAGE_NAV = lab.length ? lab[2] + '-' + String(MONTHS.indexOf(lab[1]) + 1).padStart(2, '0') + '-' + lab[0].padStart(2, '0') : null;
  check('settle: reproduces the page\'s own yearly rate of every older SIF, on the sibling\'s NAV date', !!PAGE_NAV && /^\d{4}-\d{2}-\d{2}$/.test(PAGE_NAV) && old.length > 0 && old.every(f => near(SD.settle(SB.siAbsolute(f.si, f.inception, PAGE_NAV), f.inception, PAGE_NAV).si, f.si)), PAGE_NAV);
}
{
  const page = [{ name: 'P One', sif_raw: 'One Fund-Reg(G)', inception: '2026-05-01', r1m: 0.01, r3m: 0.02, r6m: 0.03, si: 0.04 },
    { name: 'P Two', sif_raw: 'Two Fund-Reg(G)', inception: '2026-10-01', r1m: 0.01, r3m: null, r6m: null, si: 0.02 }];
  const reg = [{ name: 'One Fund-Reg(G)', r1m: 0.01, r3m: 0.02, r6m: 0.03, si: 0.04 }, { name: 'Two Fund-Reg(G)', r1m: 0.01, r3m: null, r6m: null, si: 0.02 }];
  const dir = (d6, me) => [{ name: 'One Fund(G)-Direct Plan', monthEnd: me || NAV, r1m: 0.0101, r3m: 0.0204, r6m: d6, si: 0.0410 }, { name: 'Two Fund(G)-Direct Plan', monthEnd: NAV, r1m: null, r3m: null, r6m: null, si: 0.0201 }, { name: 'Three Fund(G)-Direct Plan', monthEnd: NAV, r1m: 0.01, r3m: null, r6m: null, si: 0.01 }];
  let J = SD.join(page, dir(0.0310), reg);
  check('join: one pair per page SIF, the Direct-only SIF listed, nothing guessed', J.pairs.length === 2 && !J.problems.length && J.directOnly.join() === 'Three Fund(G)-Direct Plan' && J.pairs.every(x => x.d && x.r));
  const t = SD.pairTable(J.pairs, NAV, 2.5), st = Object.fromEntries(t.map(l => [l.name + ' ' + l.period, l.state]));
  check('pair test: every SIF and period has a line; within the band passes; a blank Direct figure is a dash', t.length === 8 && st['P One 6M'] === 'pass' && st['P Two 1M'] === 'no Direct' && st['P Two 3M'] === 'none');
  check('pair test: band hi = 0.05 + k x years x (1 + Regular return)', near(t.find(l => l.name === 'P One' && l.period === '6M').hi, 0.05 + 2.5 * 0.5 * 1.03));
  J = SD.join(page, dir(0.0300 - 0.0006), reg);
  check('pair test: below -0.05 pp fails', SD.pairTable(J.pairs, NAV, 2.5).find(l => l.period === '6M' && l.name === 'P One').state === 'FAIL');
  J = SD.join(page, dir(0.0300 + 0.0136), reg);
  check('pair test: above the band fails, and a larger k admits it', SD.pairTable(J.pairs, NAV, 2.5).some(l => l.state === 'FAIL') && !SD.pairTable(J.pairs, NAV, 2.6).some(l => l.state === 'FAIL'));
  J = SD.join(page, dir(0.0310, '2026-09-30'), reg);
  const stale = SD.buildStore(J.pairs, NAV);
  check('Month End not the NAV date (the AUM date, D133): the figures are used and tested', stale['P One'].r6m != null && SD.pairTable(J.pairs, NAV, 2.5).filter(l => l.name === 'P One').every(l => l.state === 'pass' || l.state === 'FAIL') && stale['P Two'].si != null);
  const store = SD.buildStore(SD.join(page, dir(0.0310), reg).pairs, NAV);
  check('store: one entry per page SIF, a blank Direct figure is null, fields r1m/r3m/r6m/si/si_abs only', Object.keys(store).join() === 'P One,P Two' && store['P Two'].r1m === null && store['P Two'].si_abs === true && SD.checkStore(store, page).length === 0);
  const held = SD.buildStore(SD.join([Object.assign({}, page[1], { si: null })], dir(0.0310), reg).pairs, NAV);
  check('store: a Direct figure is held (null) where the page has no Regular figure', held['P Two'].si === null && SD.regularBasis(SD.join([Object.assign({}, page[1], { si: null })], dir(0.0310), reg).pairs, NAV).pageBlank.length === 1);
  check('store: a key that is no SIF row, a missing entry or a stray field is refused', SD.checkStore({ 'P One': store['P One'], 'ZZ': store['P One'] }, page).length === 2 && SD.checkStore({ 'P One': Object.assign({ aum: 5 }, store['P One']), 'P Two': store['P Two'] }, page).length === 1);
  check('--clear store: all null for every page SIF', JSON.stringify(SD.clearStore(page)) === JSON.stringify({ 'P One': { r1m: null, r3m: null, r6m: null, si: null }, 'P Two': { r1m: null, r3m: null, r6m: null, si: null } }));
}

// ---- 4. workbooks, the source gate and the tool ----
const serial = iso => { const [y, m, d] = iso.split('-').map(Number); return (Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 86400000; };
// rows: [name, inception, r1m, r3m, r6m, si, month end (default the NAV date)] in percent; bench: [name, r1m, r3m, r6m].
function book(rows, bench, file) {
  const aoa = [[], [null, null, null, null, null, 'Absolute'], ['Scheme Name', 'AUM (Cr.)', 'Inception Date', 'Month End', '1 Month', '3 Months', '6 Months', 'SINCE INCEPTION'], ['Category :  Scheme ']];
  rows.forEach(r => aoa.push([r[0], 100, null, null, r[2], r[3], r[4], r[5]]));
  aoa.push(['Category : BenchMark ']); bench.forEach(b => aoa.push([b[0], null, null, null, b[1], b[2], b[3], null]));
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  rows.forEach((r, i) => { ws[XLSX.utils.encode_cell({ r: 4 + i, c: 2 })] = { t: 'n', v: serial(r[1]), z: 'dd-mmm-yyyy' }; ws[XLSX.utils.encode_cell({ r: 4 + i, c: 3 })] = { t: 'n', v: serial(r[6] || NAV), z: 'dd-mmm-yyyy' }; });
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Sheet1'); XLSX.writeFile(wb, file); return file;
}
{
  // a sibling of two synthetic SIFs, dated 30th November 2026
  const page = [Object.assign({}, sifRows[0], { name: 'ZZ Alpha Long-Short Fund', sif_raw: 'ZZ Alpha Long-Short Fund-Reg(G)', inception: '2026-05-01', r1m: 0.01, r3m: 0.02, r6m: 0.03, si: 0.04 }),
    Object.assign({}, sifRows[0], { name: 'ZZ Beta Long-Short Fund', sif_raw: 'ZZ Beta Long-Short Fund-Reg(G)', inception: '2026-10-01', r1m: 0.01, r3m: null, r6m: null, si: 0.015 })];
  page.forEach(p => delete p.si_abs);
  let sib = blocklib.spliceBlocks(sibSrc, [{ prefix: 'var SIF = ', value: page }]);
  sib = blocklib.replaceOnce(sib, /if \(window\.DATA_DATES\) window\.DATA_DATES\.sif = "[^"]*";/, 'if (window.DATA_DATES) window.DATA_DATES.sif = "30th November 2026";', 'date');
  const sibFile = path.join(TMP, 'sib.js'); fs.writeFileSync(sibFile, sib);
  const bench = [['NIFTY 50 - TRI', 1.5, 2.5, 3.5]];
  const reg = book([['ZZ Alpha Long-Short Fund-Reg(G)', '2026-05-01', 1, 2, 3, 4], ['ZZ Beta Long-Short Fund-Reg(G)', '2026-10-01', 1, null, null, 1.5]], bench, path.join(TMP, 'reg.xlsx'));
  const good = book([['ZZ Alpha Long-Short Fund(G)-Direct Plan', '2026-05-01', 1.01, 2.04, 3.08, 4.1], ['ZZ Beta Long-Short Fund(G)-Direct Plan', '2026-10-01', 1.02, null, null, 1.6]], bench, path.join(TMP, 'dir.xlsx'));
  const tool = (...a) => cp.spawnSync(process.execPath, [TOOL, ...a, '--sibling', sibFile], { encoding: 'utf8' });
  const args = f => [f, '--regular', reg, '--as-on', '30th November 2026', '--nav-date', NAV];
  check('source gate: the Regular check is unchanged by default; plan Direct refuses a Regular row', SB.checkSifMonitor(SB.readSifMonitor(good), NAV).fails.some(x => /2 Direct plan row/.test(x)) && SB.checkSifMonitor(SB.readSifMonitor(good), NAV, 'Direct').ok && SB.checkSifMonitor(SB.readSifMonitor(reg), NAV, 'Direct').fails.some(x => /not Direct plans/.test(x)));
  let r = tool(...args(good));
  check('tool: a good pair of files passes the dry run and writes nothing', r.status === 0 && /\[dry run\]/.test(r.stdout) && fs.readFileSync(sibFile, 'utf8') === sib, r.stdout.split('\n').filter(l => /FAIL/.test(l)).join(' | ') + r.stderr);
  r = tool(...args(good), '--apply');
  const after = fs.readFileSync(sibFile, 'utf8'), st = blocklib.locate(after, 'var SIF_DIRECT = ').value;
  check('tool --apply: the store and the date line land together', r.status === 0 && Object.keys(st).length === 2 && near(st['ZZ Alpha Long-Short Fund'].r6m, 0.0308) && st['ZZ Alpha Long-Short Fund'].si_abs === true && /DATA_DATES\.sifDirect = "30th November 2026";/.test(after), r.stderr);
  r = tool('--clear', '--apply');
  const cl = blocklib.locate(fs.readFileSync(sibFile, 'utf8'), 'var SIF_DIRECT = ').value;
  check('tool --clear: all-null entries for every page SIF, dated DATA_DATES.sif', r.status === 0 && Object.values(cl).every(e => e.r1m === null && e.si === null) && Object.keys(cl).length === 2);
  const far = book([['ZZ Alpha Long-Short Fund(G)-Direct Plan', '2026-05-01', 1.01, 2.04, 4.5, 4.1], ['ZZ Beta Long-Short Fund(G)-Direct Plan', '2026-10-01', 1.02, null, null, 1.6]], bench, path.join(TMP, 'far.xlsx'));
  r = tool(...args(far));
  check('tool: a pair outside the band stops the run; a larger --k admits it', r.status === 1 && /GATE pair test, k = 2\.5: \*\*\* FAIL ZZ Alpha/.test(r.stdout) && tool(...args(far), '--k', '3').status === 0);
  const below = book([['ZZ Alpha Long-Short Fund(G)-Direct Plan', '2026-05-01', 0.9, 2.04, 3.08, 4.1], ['ZZ Beta Long-Short Fund(G)-Direct Plan', '2026-10-01', 1.02, null, null, 1.6]], bench, path.join(TMP, 'below.xlsx'));
  check('tool: Direct below Regular stops the run', tool(...args(below)).status === 1);
  const old = book([['ZZ Alpha Long-Short Fund(G)-Direct Plan', '2026-05-01', 1.01, 2.04, 9, 4.1, '2026-09-30'], ['ZZ Beta Long-Short Fund(G)-Direct Plan', '2026-10-01', 1.02, null, null, 1.6]], bench, path.join(TMP, 'old.xlsx'));
  r = tool(...args(old));
  check('tool: a Direct row of another Month End (the AUM date) is listed (NOTE) and its figures are tested: out of band fails', r.status === 1 && /NOTE Direct row Month End .*ZZ Alpha Long-Short Fund \(Month End 2026-09-30\)/.test(r.stdout) && /GATE pair test, k = 2\.5: \*\*\* FAIL ZZ Alpha/.test(r.stdout));
  const otherBench = book([['ZZ Alpha Long-Short Fund(G)-Direct Plan', '2026-05-01', 1.01, 2.04, 3.08, 4.1], ['ZZ Beta Long-Short Fund(G)-Direct Plan', '2026-10-01', 1.02, null, null, 1.6]], [['NIFTY 50 - TRI', -3.6, 2.5, 3.5]], path.join(TMP, 'bench.xlsx'));
  r = tool(...args(otherBench));
  check('tool: benchmark rows of another day stop the run', r.status === 1 && /benchmark rows equal in both files: \*\*\* FAIL/.test(r.stdout));
  r = tool(good, '--regular', reg, '--as-on', '31st October 2026', '--nav-date', '2026-10-31');
  check('tool: an as-on other than DATA_DATES.sif stops the run', r.status === 1 && /as-on equals DATA_DATES\.sif.*FAIL/.test(r.stdout));
  check('tool: strict CLI (unknown flag, --clear with a workbook, bad --k)', tool(...args(good), '--html', 'x').status === 2 && tool('--clear', good).status === 2 && tool(...args(good), '--k', 'x').status === 2);
  // the page upload (D141): Regular refuses a Direct file (C128), Direct loads it into DIRECT_PERF
  const w = runSib(sib, {}).W, buf = fs.readFileSync(good);
  const up = (b, name) => ({ name, arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }), load = (b, o, name) => w.REFRESH.parseSif(up(b, name || 'd.xlsx'), o);
  const snap = () => JSON.stringify([w.MASTER, w.DIRECT_PERF, w.DATA_DATES]), A = 'ZZ Alpha Long-Short Fund', BB = 'ZZ Beta Long-Short Fund';
  const refused = async (label, b, o, why) => { const was = snap(), res = await load(b, o); check('page upload refused, nothing changed: ' + label, !res.ok && why.test(res.error || '') && snap() === was, JSON.stringify(res)); };
  (async () => {
    await refused('a Direct file with Regular chosen (C128)', buf, { asOn: '30th November 2026' }, /holds Direct plans .*not Regular ones, so nothing was changed\. The Regular SIF figures stay as on 30th November 2026\. To load this file, choose Direct on/);
    await refused('a Regular file with Direct chosen', fs.readFileSync(reg), { asOn: '30th November 2026', plan: 'Direct' }, /holds Regular plans .*not Direct ones, so nothing was changed\. The Direct SIF figures stay as on .* choose Regular on/);
    await refused('a Direct file without any date', buf, { plan: 'Direct' }, /No date in the file/);
    const stranger = fs.readFileSync(book([['ZZ Alpha Fund(G)-Direct Plan', '2026-05-01', 1, 2, 3, 4]], bench, path.join(TMP, 'stranger.xlsx')));
    await refused('only a part of a page name (never matched)', stranger, { asOn: '2026-11-30', plan: 'Direct' }, /No Direct SIF plan matched/);
    const bare = (rows, head) => { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['As on 30-Nov-2026'], head, ...rows]), 'S'); return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }); };
    await refused('a Direct file without return figures', bare([[A + '(G)-Direct Plan', 500]], ['Scheme Name', 'AUM (Cr.)']), { plan: 'Direct' }, /No return figure found/);
    w.DATA_DATES.sifDirect = w.DATA_DATES.sif = '31st October 2026'; w.DATA_DATES.performance = '15th December 2026'; w.DIRECT_PERF['An MF'] = { r1y: 0.1 };
    const rows = JSON.stringify(w.MASTER), sif = w.DATA_DATES.sif;
    let res = await load(buf, { asOn: '2026-11-30', plan: 'Direct' }), dp = w.DIRECT_PERF;
    check('page upload, Direct: percent to decimals, a blank is null (a dash), returns only', res.ok && near(dp[A].r1m, 0.0101) && near(dp[A].r6m, 0.0308) && near(dp[A].si, 0.041) && dp[A].si_abs === true && dp[BB].r3m === null && dp[BB].r6m === null
      && dp[A].r1y === null && dp[BB].r10y === null && !('aum' in dp[A]) && !('inception' in dp[A]), JSON.stringify([res, dp[A], dp[BB]]));
    check('page upload, Direct: the Regular rows and date and the mutual funds stay, only sifDirect moves', JSON.stringify(w.MASTER) === rows && w.DATA_DATES.sif === sif && w.DATA_DATES.sifDirect === '30th November 2026' && dp['An MF'].r1y === 0.1);
    const one = fs.readFileSync(book([[A + '(G)-Direct Plan', '2026-05-01', 1.5, 2.5, 3.5, 4.5]], bench, path.join(TMP, 'one.xlsx')));
    res = await load(one, { asOn: '2026-11-30', plan: 'Direct' });
    check('page upload, Direct: same date, a SIF not in the file keeps its figures', res.ok && near(dp[A].r1m, 0.015) && near(dp[BB].r1m, 0.0102) && /figures kept: 1/.test(res.message), res.message);
    check('page upload, Direct: the message names the date and no other for the exports (D142)', /as on 30th November 2026/.test(res.message) && !/mutual fund date/.test(res.message), res.message);
    const G = 'ZZ Gamma Long-Short Fund', extra = bare([[G + '-Reg(G)', 100, 1.5, 9, 'Hybrid']], ['Scheme Name', 'AUM (Cr.)', '1 Month', '1 Year', 'Asset Type']);
    res = await load(extra, { asOn: '2026-11-30' });
    check('page upload, Regular: a new SIF gets a dash in Direct mode, never its Regular figure', res.ok && w.MASTER.some(f => f.name === G && near(f.r1y, 0.09)) && dp[G].r1m === null && dp[G].r1y === null, JSON.stringify([res, dp[G]]));
    const recOf = n => w.MASTER.find(f => f.name === n);
    check('page upload, Regular: a SIF not in the file keeps the date of its figures (D142)', recOf(BB).sif_as_on === sif && !('sif_as_on' in recOf(G)) && /figures and date kept: /.test(res.message), res.message);
    const regOne = v => bare([[A + '-Reg(G)', 100, v]], ['Scheme Name', 'AUM (Cr.)', '1 Month']);
    const noDate = v => { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Scheme Name', 'AUM (Cr.)', '1 Month'], [A + '-Reg(G)', 100, v]]), 'S'); return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }); };
    res = await load(noDate(2), {}, 'SIF_Monitor_15-December-26(Final).xlsx');
    check('page upload, Regular: a two-digit year in the file name is read (C141)', res.ok && w.DATA_DATES.sif === '15th December 2026' && !('sif_as_on' in recOf(A)) && recOf(BB).sif_as_on === sif && recOf(G).sif_as_on === '30th November 2026', JSON.stringify([res.message, recOf(BB).sif_as_on, recOf(G).sif_as_on]));
    for (const [n, want] of [['SIF_Monitor_30-Nov_02.xlsx', '30th November 2026'], ['SIF_2026-12-15_Final_02.xlsx', '15th December 2026'], ['SIF Monitor_DIRECT as on 15th December 2026.xlsx', '15th December 2026']]) {
      res = await load(regOne(2), {}, n); check('page upload: a copy number is never a year: ' + n, res.ok && w.DATA_DATES.sif === want, w.DATA_DATES.sif);
    }
    res = await load(bare([[A + '-Reg(G)', 100, 2], [BB + '-Reg(G)', 200, null]], ['Scheme Name', 'AUM (Cr.)', '1 Month']), { asOn: '2026-12-31' });
    check('page upload, Regular: a SIF with an AUM only keeps the date of its returns', res.ok && recOf(BB).sif_as_on === sif && recOf(BB).aum === 200 && !('sif_as_on' in recOf(A)), JSON.stringify(recOf(BB)));
    w.DATA_DATES.sif = '15th December 2026';
    res = await load(noDate(3), {}, 'SIF 30 Nov Regular.xlsx');
    check('page upload, Regular: without a date the message names the date still shown', res.ok && w.DATA_DATES.sif === '15th December 2026' && /still shows 15th December 2026 for SIFs/.test(res.message), res.message);
    delete dp[G]; res = await load(one, { asOn: '2026-11-30', plan: 'Direct' });
    check('page upload, Direct: a SIF without a Direct entry gets a dash, same date too', res.ok && dp[G].r1m === null && near(dp[BB].r1m, 0.0102), res.message);
    res = await load(one, { asOn: '2026-12-15', plan: 'Direct' });
    check('page upload, Direct: another date, a SIF not in the file shows a dash', res.ok && dp[BB].r1m === null && dp[BB].si === null && /now a dash: 2/.test(res.message), res.message);
    res = await load(one, { asOn: '2027-06-01', plan: 'Direct' });
    check('page upload, Direct: since inception a yearly rate from one year on (D123)', res.ok && dp[A].si_abs === false && dp[A].si < 0.045 && dp[A].si > 0.04, JSON.stringify(dp[A]));

    // ---- 5. the rows of a monitor beside the schemes: headings and footnotes (C90, C142), and a new period (C166) ----
    const page5 = async (rows, o) => { const p = runSib(sib, {}).W; p.DIRECT_PERF[A] = { r1m: 0.011, r3m: null, r6m: null, si: null };
      const b = bare(rows, ['Scheme Name', 'AUM (Cr.)', '1 Month', '1 Year', 'Remark']), before = JSON.stringify([p.MASTER, p.DIRECT_PERF, p.DATA_DATES]);
      const r = await p.REFRESH.parseSif(up(b, 'm.xlsx'), o || {}); return { p, r, a: p.MASTER.find(f => f.name === A), same: JSON.stringify([p.MASTER, p.DIRECT_PERF, p.DATA_DATES]) === before }; };
    const RA = [A + '-Reg(G)', 500, 2, null, '1% for 1 year'], DA = [A + '(G)-Direct Plan', 500, 2, null, ''];
    let q = await page5([['Alpha Long-Short Fund', null, null, null, 'a heading, no scheme'], RA.slice(0, 4)]);
    check('C90: a heading row whose text is a part of a SIF name writes nothing to that SIF', q.r.ok && q.a.r1m === 0.02 && q.a.exit_load !== 'a heading, no scheme', q.a.exit_load);
    q = await page5([['Equity Long Short Fund'], ['Alpha Long-Short Fund', '', ' ', ''], RA]);
    check('C90: heading rows (blank text cells too) are not counted as unmatched and are no figure', q.r.ok && !/unmatched/.test(q.r.message) && q.a.aum === 500 && q.a.r1m === 0.02, q.r.message || q.r.error);
    q = await page5([['Alpha Long-Short Fund', 500, 2]]);
    check('C90: a row with figures still matches by a part of the name', q.r.ok && q.a.r1m === 0.02, q.r.error);
    const note = w => ['Returns of the ' + w + ' plans are published in another file.'];
    q = await page5([RA, note('direct')]);
    check('C142: a footnote with the word "direct" does not refuse a Regular file', q.r.ok && q.a.r1m === 0.02, q.r.error);
    q = await page5([DA, note('regular')], { plan: 'Direct' });
    check('C142: a footnote with the word "regular" does not refuse a Direct file', q.r.ok && q.p.DIRECT_PERF[A].r1m === 0.02, q.r.error);
    for (const [label, rows] of [['a heading "Direct plans" above names without a plan', [['Direct plans'], [A, 500, 2]]], ['a footnote about Direct plans below names without a plan', [[A, 500, 2], note('direct')]],
      ['one Direct row between Regular rows', [RA, [BB + '(G)-Direct Plan', 100, 3]]], ['a Direct row with an exit load only', [RA, [BB + '(G)-Direct Plan', null, null, null, 'Nil']]]]) {
      q = await page5(rows);
      check('C142: still refused with Regular chosen, nothing changed: ' + label, !q.r.ok && /holds Direct plans/.test(q.r.error || '') && q.same, JSON.stringify(q.r));
    }
    q = await page5([[A + '-Reg(G)', 500, 2, 9]]);
    W.DIRECT_PERF = q.p.DIRECT_PERF; const inDirect = H.toDirect(q.a);
    check('C166: a period that only the Regular upload has is a dash in Direct mode; the Direct figures stay', q.r.ok && near(q.a.r1y, 0.09) && inDirect.r1y === null && inDirect.r1m === 0.011, JSON.stringify(inDirect.r1y));

    // ---- 6. the shipped stores ----
    const RET = ['mtd', 'r1m', 'r3m', 'r6m', 'r1y', 'r2y', 'r3y', 'r5y', 'r10y', 'si'], shipped = blocklib.locate(sibSrc, 'var SIF_DIRECT = ').value;
    const gaps = (rows, store) => rows.flatMap(f => RET.filter(k => f[k] != null && !(k in (store[f.name] || {}))).map(k => f.name + ' ' + k));
    check('C155: every return a shipped SIF row carries has its key in SIF_DIRECT (a figure or null)', gaps(sifRows, shipped).length === 0 && gaps([{ name: 'X', r1y: 0.1, r1m: 0.1 }], { X: { r1m: null } }).join() === 'X r1y', gaps(sifRows, shipped).slice(0, 3).join(' | '));
    // the page with its siblings in load order; ExtraSlides only holds pictures
    const P = PG.evalPage(html), ctx = vm.createContext({ window: P, console: { log: noop, warn: noop, error: noop } });
    for (const m of html.matchAll(/<script[^>]+src="(?:\.\/)?(Centricity_[^"?]+)/g)) if (!/ExtraSlides/.test(m[1])) vm.runInContext(fs.readFileSync(path.join(DIR, m[1]), 'utf8'), ctx);
    const terms = P.PMS_AIF_TERMS || {}, own = P.MASTER.filter(f => /^(PMS|AIF)$/.test(f.product_class) && terms[f.name.trim()]);
    const stale = own.filter(f => { const t = terms[f.name.trim()]; return t[1] !== f.irr_low || t[2] !== f.irr_high || t[0] !== f.exit_load; }).map(f => f.name.trim());
    check('C75: PMS_AIF_TERMS carries the page\'s own range and exit load for every PMS/AIF of the page (after a change of a range, copy it there)', own.length > 40 && !stale.length, stale.length + ' of ' + own.length + ': ' + stale.slice(0, 3).join(' | '));
    console.log(`${passed} passed, ${failed} failed`);
    process.exit(failed ? 1 : 0);
  })();
}
