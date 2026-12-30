// Gates that could pass wrongly (TASK-120): every case here failed on the tools as they were before it.
// Made-up pages, workbooks and decks in a temporary folder; nothing in site/ is written.   node tools/test/tool_gates.test.js
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process'), zlib = require('zlib');
const XLSX = require('xlsx');
const B = require('../lib/blocklib'), FL = require('../lib/fund_life'), PPT = require('../lib/pptx'), SB = require('../lib/si_basis');
const SD = require('../lib/sif_direct'), { buildDirectPerf } = require('../lib/direct_perf'), { evalPage } = require('../lib/page_guard');
const { holdingTotals } = require('../lib/holding_totals');
const ROOT = path.join(__dirname, '..', '..'), SITE = path.join(ROOT, 'site');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'tool-gates-'));
process.on('exit', () => fs.rmSync(TMP, { recursive: true, force: true }));
let passed = 0, failed = 0, seq = 0;
const check = (name, ok, detail) => { if (ok) passed++; else { failed++; console.log('FAIL ' + name + (detail ? ': ' + String(detail).slice(0, 600) : '')); } };
const tmp = n => path.join(TMP, ++seq + '_' + n);
const run = (tool, ...args) => { const r = cp.spawnSync(process.execPath, [path.join(ROOT, 'tools', tool), ...args], { cwd: TMP, encoding: 'utf8' }); return { code: r.status, out: r.stdout + r.stderr }; };
const book = (rows, sheet) => { const p = tmp('b.xlsx'), wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), sheet || 'Sheet1'); XLSX.writeFile(wb, p); return p; };
const page = blocks => { const p = tmp('index.html'); fs.writeFileSync(p, '<html><body><script>\n' + Object.entries(blocks).map(([k, v]) => `window.${k} = ${typeof v === 'string' ? v : JSON.stringify(v)};`).join('\n') + '\n</script>\n</body></html>\n'); return p; };

// ---------- verify_page.js: A30, A31, A23 ----------
{
  const copy = () => { const d = tmp('site'); fs.mkdirSync(d); fs.readdirSync(SITE).forEach(f => fs.copyFileSync(path.join(SITE, f), path.join(d, f))); return d; };
  const edit = (d, f, fn) => fs.writeFileSync(path.join(d, f), fn(fs.readFileSync(path.join(d, f), 'utf8')));
  let d = copy();
  edit(d, 'Centricity_June_Refresh.js', s => s.replace(/\btry\s*\{/, m => m + ' throw new Error("made-up fault");'));
  let r = run('verify_page.js', d);
  check('A30: a sibling that catches its own exception fails the check', r.code === 1 && /Centricity_June_Refresh\.js logged: .*made-up fault/.test(r.out), r.out.slice(-500));
  d = copy();
  edit(d, 'index.html', s => { const L = B.locate(s, 'window.MASTER = ').value, E = B.locate(s, 'window.EQUITY_ANALYTICS = ').value;
    L.filter(x => x.product_class === 'Direct Equity' && x.mktcap != null).sort((a, b) => b.mktcap - a.mktcap)[9].sebi_mcap = 'Small Cap';
    return B.spliceBlocks(s, [{ prefix: 'window.MASTER = ', value: L }, { prefix: 'window.EQUITY_ANALYTICS = ', value: Object.fromEntries(Object.entries(E).slice(0, 900)) }]); });
  edit(d, 'Centricity_SIF_Refresh.js', s => s + '\nwindow.DATA_DATES.sif = "\u2014";\n');
  r = run('verify_page.js', d);
  check('A31: a top-10 share that is not "Large Cap" fails the check', r.code === 1 && /VERIFY FAILED: .*top-10 Direct Equity/.test(r.out), r.out.slice(-500));
  check('A31: DATA_DATES.sif "\u2014" fails the check', /VERIFY FAILED: .*DATA_DATES\.sif has no date/.test(r.out));
  check('A23: a block that lost more than 5% fails the check', /blocks below 95% .*EQUITY_ANALYTICS 9\d\d/.test(r.out) && /VERIFY FAILED: .*a block shrank/.test(r.out));
}

// ---------- pptx.js and the deck readers: A28, A24, A19 ----------
// A small zip (a Buffer is stored, text is compressed): `descriptor` leaves the sizes out of the local header, as PowerPoint does for some parts.
function zip(parts, descriptor) {
  const body = [], dir = []; let off = 0;
  for (const [name, text] of Object.entries(parts)) {
    const raw = Buffer.isBuffer(text) ? text : Buffer.from(text), method = raw === text ? 0 : 8, data = method ? zlib.deflateRawSync(raw) : raw, n = Buffer.from(name), h = Buffer.alloc(30), c = Buffer.alloc(46), dd = descriptor ? Buffer.alloc(16) : Buffer.alloc(0);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(descriptor ? 8 : 0, 6); h.writeUInt16LE(method, 8); h.writeUInt16LE(n.length, 26);
    if (descriptor) { dd.writeUInt32LE(0x08074b50, 0); dd.writeUInt32LE(data.length, 8); dd.writeUInt32LE(raw.length, 12); } else { h.writeUInt32LE(data.length, 18); h.writeUInt32LE(raw.length, 22); }
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(method, 10); c.writeUInt32LE(data.length, 20); c.writeUInt32LE(raw.length, 24); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(off, 42);
    body.push(h, n, data, dd); dir.push(c, n); off += 30 + n.length + data.length + dd.length;
  }
  const D = Buffer.concat(dir), e = Buffer.alloc(22), k = Object.keys(parts).length;
  e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(k, 8); e.writeUInt16LE(k, 10); e.writeUInt32LE(D.length, 12); e.writeUInt32LE(off, 16);
  return Buffer.concat([...body, D, e]);
}
const file = (name, buf) => { const p = tmp(name); fs.writeFileSync(p, buf); return p; };
const tc = t => `<a:tc><a:p><a:t>${t}</a:t></a:p></a:tc>`, slide = (title, rows) => `<a:p><a:t>${title}</a:t></a:p><a:tbl>${rows.map(r => `<a:tr>${r.map(tc).join('')}</a:tr>`).join('')}</a:tbl>`;
{
  const inner = zip({ 'xl/workbook.xml': 'made-up workbook' }), parts = { 'a.xml': 'first '.repeat(50), 'embedded.xlsx': inner, 'b.xml': 'last' };
  const z = PPT.entries(file('d.pptx', zip(parts, true)));
  check('A28: only the deck\'s own parts are listed, not those of an embedded workbook', z.names.join() === 'a.xml,embedded.xlsx,b.xml', z.names.join());
  let same = false; try { same = Object.entries(parts).every(([k, v]) => z.get(k).equals(Buffer.from(v))); } catch (e) { /* reported below */ }
  check('A28: parts with a data descriptor are read whole', same);
  const all = zip(parts, true);
  for (const [what, buf] of [['cut before its directory', all.slice(0, all.length - 120)], ['cut inside its last record', all.slice(0, all.length - 5)]]) {
    let msg = ''; try { PPT.entries(file('cut.pptx', buf)); } catch (e) { msg = e.message; }
    check('A28: a deck ' + what + ' is refused', /not a complete \.pptx/.test(msg), msg);
  }
  check('A24: hexadecimal entities are decoded', PPT.slideText('<a:p><a:t>A&#x2013;B&#8211;C</a:t></a:p>')[0] === 'A\u2013B\u2013C');
  const keep = file('page.html', 'keep me'), r = cp.spawnSync(process.execPath, [path.join(ROOT, 'tools', 'lib', 'reck_parse.js'), file('e.pptx', zip({ 'ppt/presentation.xml': 'x', 'ppt/_rels/presentation.xml.rels': 'x' })), keep], { encoding: 'utf8' });
  check('A24: reck_parse.js does not write over a file that is not .json', r.status === 2 && fs.readFileSync(keep, 'utf8') === 'keep me', r.status);

  // two AIF grids: the one that stands first in the deck has the higher file number
  const head = ['Strategy', 'Inception Date', 'AUM (Cr)', '1M', '1Y', 'SI', 'Large', 'Mid', 'Small', 'Cash'], grid = aum => slide('AIF PERFORMANCE', [head, ['', '', '', '', '', '', 'Large', 'Mid', 'Small', 'Cash'], ['ZZ Fund', '03-Dec-20', aum, '1%', '2%', '3%', '50%', '30%', '10%', '10%']]);
  const deck = file('deck.pptx', zip({ 'ppt/presentation.xml': '<p:sldId id="1" r:id="r2"/><p:sldId id="2" r:id="r1"/>', 'ppt/_rels/presentation.xml.rels': '<R Id="r1" Target="slides/slide1.xml"/><R Id="r2" Target="slides/slide2.xml"/>',
    'ppt/slides/slide1.xml': grid('111'), 'ppt/slides/slide2.xml': grid('222') }));
  const a = run('merge_aif_performance.js', deck, '--html', page({ MASTER: [{ name: 'ZZ Fund', product_class: 'AIF' }], PMS_PERFORMANCE: { pms: {}, aif: {}, benchmarks: {} } }));
  check('A19: the first grid in deck order is read, not the lowest file number', /AIF grid: slide 1 /.test(a.out) && /\u2192 222/.test(a.out), a.out);

  // the printed launch day is kept, and a cell without a day does not undo a stored one
  const row = (name, day) => [name, day, '5', '1%', '2%', '3%', '50%', '30%', '10%', '10%'], names = ['ZZ Fund', 'ZZ Month', 'ZZ New'];
  const days = file('days.pptx', zip({ 'ppt/presentation.xml': '<p:sldId id="1" r:id="r1"/>', 'ppt/_rels/presentation.xml.rels': '<R Id="r1" Target="slides/slide1.xml"/>',
    'ppt/slides/slide1.xml': slide('AIF PERFORMANCE', [head, ['', '', '', '', '', '', 'Large', 'Mid', 'Small', 'Cash'], row('ZZ Fund', '17-Dec-25'), row('ZZ Month', 'Dec-25'), row('ZZ New', 'Mar-26')]) }));
  const pg = page({ MASTER: names.map(name => ({ name, product_class: 'AIF' })), PMS_PERFORMANCE: { pms: {}, aif: { 'ZZ Fund': { inception_full: '2025-12-01' }, 'ZZ Month': { inception_full: '2025-12-03' } }, benchmarks: {} } });
  const w = run('merge_aif_performance.js', days, '--html', pg, '--allow-layout-change', '--apply'), got = B.read(pg, 'window.PMS_PERFORMANCE = ').value.aif;
  check('C125: the full launch day is stored', names.map(n => (got[n] || {}).inception_full).join() === '2025-12-17,2025-12-03,2026-03-01' && got['ZZ Fund'].inception === 'Dec, 2025', w.out.slice(-600));
}

// ---------- the holdings totals: C147, C150 ----------
{
  const H = ['Scheme Name', 'Company Name', 'In/Out', 'Holding(%)', 'Asset'], rows = (n, pct) => Array.from({ length: n }, (_, i) => [`S${i}`, 'X', null, pct, 'Debt']);
  const ok = holdingTotals(H, rows(40, 100).concat([['S0', 'Y', 'Out', 90], ['New', 'Z', null, null], ['Accord Fintech Pvt Ltd ...']]), 0);
  check('totals: sold rows and the disclaimer do not count, one launch without a holding is listed', ok.ok && /^40 of 41 schemes.*without a holding \(1\): New/.test(ok.text), ok.text);
  check('C150: no "Holding(%)" column is a failure', !holdingTotals(['Scheme Name', 'Weight'], rows(3, 100), 0).ok);
  check('C150: more than 5% of the schemes without a total is a failure', !holdingTotals(H, rows(40, 100).concat(['A', 'B', 'C'].map(n => [n, 'X', null, null])), 0).ok);
  const r = run('merge_analytics.js', '--debt', book([H].concat(rows(3, 100), [['ZZ Debt', 'X', null, 100, 'Debt'], ['ZZ Debt', 'Y', null, 60, 'Debt']])), '--as-on', '30th November 2026', '--html', path.join(SITE, 'index.html'));
  check('C147: a debt scheme with 160% of holdings stops merge_analytics.js', r.code === 1 && /GATE holdings total in 30-130%: \*\*\* FAIL.*ZZ Debt 160\.0%/.test(r.out), r.out.slice(-600));
}

// ---------- the NAV date against the label: B10 ----------
{
  check('B10: the date of the label, or the Friday before a weekend', !FL.labelIssue('2026-11-30', '2026-11-30') && !FL.labelIssue('2026-10-31', '2026-10-31') && !FL.labelIssue('2026-10-30', '2026-10-31') && !FL.labelIssue('2027-01-29', '2027-01-31'));
  check('B10: any other date is named', ['2026-11-02', '2026-10-29'].every(d => /expected 2026-10-30/.test(FL.labelIssue(d, '2026-10-31'))) && /expected 2026-12-15/.test(FL.labelIssue('2026-12-14', '2026-12-15')));
  const gate = accept => { let line = ''; const stop = FL.labelGate([['Regular', '2026-11-02'], ['Direct', '2026-10-30']], '2026-10-31', accept, s => { line = s; }); return [stop, line]; };
  check('B10: October 2026 (Regular of 2-Nov under the label 31-Oct) stops', gate(null)[0] && /FAIL Regular: NAVs of 2026-11-02/.test(gate(null)[1]) && !/Direct/.test(gate(null)[1]), gate(null)[1]);
  check('B10: the owner\'s date is accepted and named, another one is not', !gate('2026-11-02')[0] && /ACCEPTED \(--accept-nav-date 2026-11-02: Regular\)/.test(gate('2026-11-02')[1]) && gate('2026-11-03')[0]);
}

// ---------- a blank return beside filled ones (D144) ----------
{
  const mf = (name, o) => Object.assign({ name, product_class: 'Mutual Fund', r1m: 0.01, r1y: 0.1, si: 0.2 }, o);
  const given = mf('Given'), none = mf('None', { si_abs: true }), pms = mf('ZZ PMS', { product_class: 'PMS' }), noSi = mf('No SI'), M = [given, none, pms, noSi];
  const siStash = SB.takeSi(M), stash = FL.takeReturns(M);
  check('blank returns: only the monitor\'s classes are taken', given.r1m === null && pms.r1m === 0.01 && pms.si === 0.2);
  Object.assign(given, { r1m: 0.05, si: 0.3 }); noSi.r1y = 0.12;                    // what the parser writes: Given has no 1 Year, None no figure at all, No SI only 1 Year
  const { dropped, kept } = FL.settleReturns(M, stash, siStash); SB.settleMaster(M, siStash, { nav: '2026-11-30', checks: {} });
  check('blank returns: a blank beside a filled cell drops the older figure, and it is listed', given.r1m === 0.05 && given.r1y === null && noSi.r1m === null && noSi.si === null && dropped.map(d => d.name + '.' + d.field).join() === 'Given.r1y,No SI.r1m,No SI.si', JSON.stringify([M, dropped]));
  check('blank returns: a fund without any return in the file keeps all its figures', none.r1m === 0.01 && none.r1y === 0.1 && none.si === 0.2 && none.si_abs === true, JSON.stringify(none));
  check('blank returns: such a fund is named', kept.join() === 'None', kept.join());
  const ten = ['MTD', '1 Month', '3 Months', '6 Months', '1 Year', '2 Years', '3 Years', '5 Years', '10 Years', 'SINCE INCEPTION'], gaps = hs => SB.readBasis(book([['Scheme Name'].concat(hs)], 'Large Cap Fund')).gaps;
  check('blank returns: a fund sheet without one of the return columns is named', !gaps(ten).length && gaps(ten.map(x => x === '1 Year' ? '1 Yr' : x)).join() === '"Large Cap Fund": 1 Year');
}

// ---------- Direct plans: a period without a Direct figure is a dash, never the Regular figure (C155, C166, C167) ----------
{
  const W = evalPage(fs.readFileSync(path.join(SITE, 'index.html'), 'utf8')), toDirect = (row, entry) => { W.DIRECT_PERF = { [row.name]: entry }; return W.H.toDirect(row); };
  const TEN = ['MTD', '1 Month', '3 Months', '6 Months', '1 Year', '2 Years', '3 Years', '5 Years', '10 Years', 'SINCE INCEPTION'], HEAD = ['Scheme Name', 'AUM (Cr.)', 'Inception Date'].concat(TEN);
  const D = iso => { const [y, m, d] = iso.split('-'); return new Date(+y, m - 1, +d); };
  const line = (n, o) => [n + '(G)-Direct Plan', 100, D('2015-01-01')].concat(TEN.map(h => (h in o ? o[h] : null)));
  const rows = ['Axis One Fund', 'Blank Fund', 'Two Row Fund'].map(n => ({ name: n + '-Reg(G)', product_class: 'Mutual Fund', inception: '2015-01-01', r1m: 0.01, r1y: 0.06065, r3y: 0.1, si: 0.11 }));
  const build = heads => buildDirectPerf(book([heads, line('Axis One Fund', { '1 Month': 1.1, 'SINCE INCEPTION': 12 }), line('Blank Fund', {}), line('Two Row Fund', { '1 Year': 7 }), line('Two Row Fund', {})], 'Large Cap Fund'), rows, { navDate: '2026-12-15' });
  const rd = build(HEAD), one = toDirect(rows[0], rd.store[rows[0].name]);
  check('Direct builder: a blank cell beside filled ones is a dash in Direct mode', Math.abs(one.r1m - 0.011) < 1e-12 && one.r1y === null && one.r3y === null && one.si === 0.12 && rows[0].r1y === 0.06065, JSON.stringify(rd.store));
  check('Direct builder: a plan without a single return is named and gets no nulls; a second, blank row of a plan changes nothing', rd.blankRows.join() === rows[1].name && !('r1y' in rd.store[rows[1].name]) && rd.store[rows[2].name].r1y === 0.07, JSON.stringify([rd.blankRows, rd.store]));
  const gate = r => { const out = []; return [SB.report('Direct', Object.assign({}, r.basis, { ok: true }), r.si, s => out.push(s)), out.join('\n')]; };
  const lost = gate(build(HEAD.map(h => (h === '1 Year' ? '1 Yr' : h))));
  check('Direct builder: a sheet without one of the return columns stops the run', gate(rd)[0] === false && lost[0] === true && /of the Direct Monitor has the ten return columns: \*\*\* FAIL missing "Large Cap Fund": 1 Year/.test(lost[1]), lost[1]);

  const NAV = '2026-12-15', head = ['Scheme Name', 'AUM (Cr.)', 'Inception Date', '1 Month', '3 Months', '6 Months', '1 Year', 'SINCE INCEPTION'], no1Y = r => r.filter((x, i) => i !== 6);
  const sif = (cut, ...rs) => SB.readSifMonitor(book([[null, null, null, 'Absolute']].concat([head].concat(rs).map(r => (cut ? no1Y(r) : r)))));
  const reg = ['ZZ Aged Fund-Reg(G)', 100, D('2025-10-01'), 1, 2, 3, 9, 10], dir = y => ['ZZ Aged Fund(G)-Direct Plan', 100, D('2025-10-01'), 1.05, 2.1, 3.2, y, 11];
  const regular = sif(false, reg), row = { name: 'ZZ Aged Fund', sif_raw: reg[0], product_class: 'Hybrid SIF', inception: '2025-10-01', r1m: 0.01, r3m: 0.02, r6m: 0.03, r1y: 0.09, si: 0.1 };
  const store = d => { const J = SD.join([row], d.rows, regular.rows); return { st: SD.buildStore(J.pairs, NAV), basis: SD.regularBasis(J.pairs, NAV), table: SD.pairTable(J.pairs, NAV, 2.5) }; };
  const full = store(sif(false, dir(9.8))), without = store(sif(true, dir(null)));
  check('SIF Direct: 1 Year is read, tested against the Regular figure and stored', full.st[row.name].r1y === 0.098 && !full.basis.differ.length && full.table.some(l => l.period === '1Y' && l.state === 'pass') && store(sif(false, dir(15))).table.some(l => l.period === '1Y' && l.state === 'FAIL') && !SD.checkStore(full.st, [row]).length, JSON.stringify(full));
  check('SIF Direct: a Direct file without 1 Year gives a dash, not the Regular figure', without.st[row.name].r1y === null && toDirect(row, without.st[row.name]).r1y === null && !SD.checkStore(without.st, [row]).length && SD.clearStore([row])[row.name].r1y === null, JSON.stringify(without.st));
  const old = { [row.name]: { r1m: 0.0105, r3m: 0.021, r6m: 0.032, si: null } };
  check('SIF Direct: a store that lacks a period of its Regular row is refused; without that period it passes', /Regular row has r1y/.test(SD.checkStore(old, [row]).join()) && !SD.checkStore(old, [Object.assign({}, row, { r1y: null })]).length);
  check('SIF Monitor: a 1 Year cell must fit the launch date; a file without the column passes', SB.checkSifMonitor(regular, NAV).ok && SB.checkSifMonitor(sif(true, reg), NAV).ok && /1 Year is blank/.test(SB.checkSifMonitor(sif(false, reg.map((x, i) => (i === 6 ? null : x))), NAV).fails.join()), JSON.stringify(SB.checkSifMonitor(regular, NAV).fails));
}

// ---------- name-only joins: A14, C57, C40 ----------
{
  const share = (name, mktcap, o) => Object.assign({ name, product_class: 'Direct Equity', sub_category: 'Bank', sebi_mcap: 'Large Cap', mktcap }, o);
  const r = run('merge_de_universe.js', book([['Company Name', 'CD_Sector', 'SC_Latest Market Cap', 'Mcap Allocation'], ['Big Ltd.', 'Bank', 900, 'Large Cap'], ['Old Name Ltd.', 'Bank', 5, 'Large Cap'], ['Older Name Ltd.', 'Bank', 5, 'Large Cap'], ['Fresh Ltd.', 'Bank', 5, 'Large Cap']]),
    '--html', page({ MASTER: [share('Big Ltd.', 800), share('New Name Ltd.', 6, { prev_name: 'Old Name Ltd.', prev_names: ['Older Name Ltd.', 'Old Name Ltd.'] })] }));
  check('A14: a listing under a renamed record\'s earlier name is named and not added', r.code === 0 && /NOT added and not used: 2/.test(r.out) && /Direct Equity 2 -> 3;/.test(r.out), r.out.slice(-700));

  const pins = Object.entries(require('../data/pins.json').pms_alias).filter(([, e]) => e.repin).map(([m, e]) => [m, e.key]);
  const cols = ['Scheme Name', 'AUM', 'P/E Ratio', 'Large Cap', 'Mid Cap', 'Small Cap', 'Exit Load', ...['1 Month', '3 Month', '6 Month', '1 Year', '2 Year', '3 Year', '5 Year', 'Since Inception'].map(x => 'Scheme Return ' + x),
    ...['Standard Deviation', 'Sharpe Ratio', 'Sortino Ratio', 'Alpha', 'Beta'].flatMap(x => [x + ' 1 Year', x + ' 3 Year'])];
  const names = pins.map(p => p[0]).concat('ZZ Lost', 'ZZ Gained'), alias = Object.fromEntries(pins.concat([['ZZ Lost', 'Lost Key'], ['ZZ Gained', 'Gained Key']]));
  const pms = Object.fromEntries(pins.map(p => [p[1], { r1y: 0.1 }]).concat([['Lost Key', { r1y: 0.1 }]]));
  const p = run('merge_pms_performance.js', book([cols].concat(pins.map(x => x[1]).concat('Gained Key').map(k => cols.map((c, i) => (i ? 1 : k))))), '--as-on', '30th November 2026', '--html',
    page({ MASTER: names.map(name => ({ name, product_class: 'PMS' })), PMS_PERFORMANCE: { pms, aif: {}, benchmarks: {} }, PMS_PERF_ALIAS: alias, DATA_DATES: '{ pms: "31st October 2026" }' }));
  check('C57: a PMS that gains a row does not hide one that loses it', p.code === 1 && /FAIL would lose their performance: ZZ Lost/.test(p.out), p.out.slice(0, 900));

  // the row entered by hand: carried over with a warning, and only while no vendor row has its name
  const hand = 'Nippon REITs & InvITs Income Portfolio', vendor = extra => book([cols].concat(pins.map(x => x[1]).concat(extra).map(k => cols.map((c, i) => (i ? 1 : k)))));
  const handPage = () => page({ MASTER: pins.map(x => x[0]).concat(hand).map(name => ({ name, product_class: 'PMS' })), PMS_PERF_ALIAS: Object.fromEntries(pins.concat([[hand, hand]])), DATA_DATES: '{ pms: "31st October 2026" }',
    PMS_PERFORMANCE: { pms: Object.fromEntries(pins.map(x => [x[1], { r1y: 0.1 }]).concat([[hand, { r1m: 0.0194, aum: 318.82 }]])), aif: {}, benchmarks: {} } });
  const merge = extra => { const h = handPage(), r = run('merge_pms_performance.js', vendor(extra), '--as-on', '30th November 2026', '--html', h, '--apply'); return [r, B.read(h, 'window.PMS_PERFORMANCE = ').value.pms[hand]]; };
  let [h, kept] = merge([]);
  check('C57: a row entered by hand is carried over unchanged, with a warning', h.code === 0 && JSON.stringify(kept) === '{"r1m":0.0194,"aum":318.82}' && /WARN entered by hand and carried over UNCHANGED: Nippon/.test(h.out), h.out.slice(0, 900));
  [h, kept] = merge([hand]);
  check('C57: a vendor row of that name wins', h.code === 0 && kept.r1y === 0.01 && !/carried over/.test(h.out), h.out.slice(0, 900));

  const m = run('rename_schemes.js', '--monitor', book([['Scheme Name', 'AUM (Cr.)', 'Inception Date'], ['ZZ Launch Fund-Reg(G)', 5, '2026-11-01']], 'Debt Oriented34'), '--html', page({ MASTER: [{ name: 'A Fund', product_class: 'Mutual Fund' }] }));
  check('C40: rename_schemes.js does not promise that the bake adds every new row', /new to MASTER  : 1   \(not all are added/.test(m.out), m.out.slice(0, 400));
}

console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
