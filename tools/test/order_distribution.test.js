// The order of a selection and the debt distribution slide (D145). Runs site/index.html's scripts in a vm with SheetJS inside it.
const fs = require('fs'), path = require('path'), vm = require('vm');
let passed = 0, failed = 0;
const check = (name, ok, detail) => { if (ok) passed++; else { failed++; console.log(`  FAIL ${name}${detail ? ' - ' + detail : ''}`); } };
const DIR = path.join(__dirname, '..', '..', 'site'), html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8'), noop = () => {};
const el = () => new Proxy({ style: {}, classList: { add: noop, remove: noop }, appendChild: noop, setAttribute: noop, addEventListener: noop }, { get: (t, k) => (k in t ? t[k] : noop) });
const alerts = [];
const W = { console: { log: noop, info: noop, warn: noop, error: noop }, setTimeout, clearTimeout, requestAnimationFrame: noop, navigator: { userAgent: 'node' }, location: { href: 'http://localhost/' }, fetch: noop, alert: m => alerts.push(String(m)),
  document: { createElement: el, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener: noop, head: el(), body: el() } };
W.window = W; W.globalThis = W; vm.createContext(W);
vm.runInContext(fs.readFileSync(require.resolve('xlsx/dist/xlsx.full.min.js'), 'utf8'), W);
const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi; let m;
while ((m = re.exec(html))) { const src = ((m[1] || '').match(/\bsrc\s*=\s*["']([^"']+)["']/i) || [])[1];
  try { if (!src) vm.runInContext(m[2], W); else if (!/^https?:/i.test(src)) vm.runInContext(fs.readFileSync(path.join(DIR, src), 'utf8'), W); } catch (e) { /* CDN globals are absent */ } }
const H = W.H, M = W.MASTER, first = (ac, pc, sc) => M.find(f => f.asset_class === ac && f.product_class === pc && f.sub_category === sc);

// ---- the order ----
const EQ = ['Large Cap', 'Large & Mid Cap', 'Focused', 'Flexi Cap', 'Multi Cap', 'Mid Cap', 'Small Cap', 'Thematic', 'Sectoral'];   // the owner's list
const mix = EQ.map(sc => first('Equity', 'Mutual Fund', sc)).reverse();
check('equity funds follow the owner\'s category order', H.sortFundsByTaxonomy(mix).map(f => f.sub_category).join() === EQ.join(), H.sortFundsByTaxonomy(mix).map(f => f.sub_category).join());
const unnamed = [...new Set(M.filter(f => f.product_class === 'Mutual Fund').map(f => f.sub_category))].filter(sc => !H.SUB_ORDER.includes(sc));
check('every mutual fund category has a place', !unnamed.length, unnamed.join());
const debt = M.filter(f => f.asset_class === 'Debt' && f.product_class === 'Mutual Fund'), order = H.sortFundsByTaxonomy(debt.slice().reverse()), dur = f => f.mod_duration == null ? 9999 : f.mod_duration;
check('inside a debt category the shorter fund comes first', order.every((f, i) => !i || order[i - 1].sub_category !== f.sub_category || f.avg_maturity != null && f.mod_duration == null || dur(order[i - 1]) <= dur(f) || order[i - 1].mod_duration == null));
const cats = order.map(f => f.sub_category).filter((c, i, a) => a.indexOf(c) === i);
check('debt runs from overnight to long duration, each category in one block', cats[0] === 'Overnight' && cats[1] === 'Liquid' && cats[cats.length - 1] === 'Long Duration' && order.filter((f, i) => !i || order[i - 1].sub_category !== f.sub_category).length === cats.length, cats.join());
const bonds = H.sortFundsByTaxonomy(M.filter(f => f.sub_category === 'OneDigital').reverse()).map(f => +/(20\d\d)/.exec(f.name)[1]);
check('bonds by maturity', bonds.length > 5 && bonds.every((y, i) => !i || bonds[i - 1] <= y), bonds.join());
const names = new Set(M.map(f => f.name.trim())), lost = Object.keys(H.DESK_RANK).filter(n => !names.has(n));
check('every fund of the desk\'s PMS/AIF ranking is on the page', !lost.length, lost.join());
const pick = H.sortFundsByTaxonomy(debt.filter(f => f.sub_category === 'Liquid'), true).map(f => f.name);
check('the picker keeps names in order', pick.every((n, i) => !i || pick[i - 1].localeCompare(n) <= 0));
const sel = mix.map((fund, i) => ({ fund, pct: i + 1, strategy: 'S' + i }));
check('a sorted selection keeps each entry whole', H.sortSelected(sel).every(s => sel.includes(s)) && H.orderSelected(sel).every(r => sel[r.realIdx] === r.s));

// ---- the distribution: the owner's example (7 Cr; 0.5, 1.5 and 1.5 Cr at 10.19%, 12% and 12%; 39% tax) ----
const pms = M.find(f => f.name === 'Phillip Conservative Credit Portfolio'), aif = M.find(f => f.name === 'UTI Structured Debt Fund IV'), mld = M.find(f => f.product_class === 'MLD'), eq = first('Equity', 'Mutual Fund', 'Large Cap'), liq = first('Debt', 'Mutual Fund', 'Liquid');
const book = [{ fund: eq, pct: 350 / 7 - 5, coupon: 0.5 }, { fund: liq, pct: 5 }, { fund: mld, pct: 150 / 7, coupon: 0.12 }, { fund: aif, pct: 150 / 7, coupon: 0.12 }, { fund: pms, pct: 50 / 7, coupon: 0.1019 }];
const d = H.distribution(book, 7, 0.39), r = v => Math.round(v), line = x => [x.amount, x.yPre, x.yPost, x.mPre, x.mPost].map(r).join();
check('PMS row', line(d.rows[0]) === '5000000,509500,310795,42458,25900', line(d.rows[0]));
check('AIF and MLD rows', d.rows.length === 3 && [1, 2].every(i => line(d.rows[i]) === '15000000,1800000,1098000,150000,91500'), d.rows.map(line).join(' | '));
check('grand total', line(d.total) === '35000000,4109500,2506795,342458,208900', line(d.total));
check('equity is never listed; a debt fund without a coupon only on the tab', d.all.length === 4 && !d.all.some(x => x.name === eq.name) && d.all[0].name === liq.name);
check('the note prints the rate used', H.distribution(book, 7, 0.2496).notes[0] === 'Effective tax rate is assumed at 24.96%.');

check('a debt fund left out is said in the notes', /without a coupon are not listed/.test(d.notes[2] || '') && H.distribution(book.filter(s => s.coupon > 0), 7, 0.39).notes.length === 2);
const kept = H.keepEntries(book, book.map(s => ({ fund: s.fund, pct: 1 })));
check('an uploaded allocation keeps the coupons', kept.every((s, i) => s.pct === 1 && (s.coupon || 0) === (book[i].coupon || 0)));

// ---- the slide and the sheet ----
const slides = [];
class Slide { constructor() { this.t = []; } addText(t) { this.t.push(typeof t === 'string' ? t : JSON.stringify(t)); } addTable(rows) { this.t.push(rows.map(x => x.map(c => c.text).join('|')).join('\n')); } addShape() {} addImage() {} addChart() {} addNotes() {} }
W.PptxGenJS = class { constructor() { slides.length = 0; this.ShapeType = new Proxy({}, { get: (t, k) => k }); this.ChartType = this.ShapeType; } defineLayout() {} defineSlideMaster() {} addSlide() { const s = new Slide(); slides.push(s); return s; } async writeFile() {} async write() { return new Uint8Array(0); } };
(async () => {
  const at = rx => slides.map((s, i) => rx.test(s.t.join('\n')) ? i : -1).filter(i => i >= 0), DIST = /Debt Investments — Distribution/i, OPT = /^Investment Option( \(|$)/im;
  W.DIST_TAX = 0.39;
  await W.EXPORTS.exportPpt(book, 7, 'Cr');
  const a = at(DIST), o = at(OPT), text = a.length ? slides[a[0]].t.join('\n') : '';
  check('one distribution slide, straight after the investment options', a.length === 1 && o.length > 0 && a[0] === o[o.length - 1] + 1, `${o} / ${a}`);
  check('its figures', /5,00,000|50,00,000/.test(text) && /10\.19%/.test(text) && /3,10,795/.test(text) && /GRAND TOTAL\|3,50,00,000\|\|41,09,500\|25,06,795\|3,42,458\|2,08,900/.test(text), text.slice(0, 400));
  check('tax rate and the funds left out on the slide', /assumed at 39%/.test(text) && /without a coupon are not listed/.test(text));
  await W.EXPORTS.exportPpt(book.map(s => ({ ...s, coupon: undefined })), 7, 'Cr');
  check('no coupon, no slide', slides.length > 0 && at(DIST).length === 0);
  await W.EXPORTS.exportTabSlide('distribution', book, 7, 'Cr');
  check('the tab downloads its own slide', slides.length === 1 && at(DIST).length === 1, String(slides.length));
  slides.length = 0; await W.EXPORTS.exportTabSlide('distribution', [{ fund: eq, pct: 100 }], 7, 'Cr');
  check('without a coupon the tab says what is missing', slides.length === 0 && /coupon/.test(alerts[alerts.length - 1] || ''));
  let wb = null; W.XLSX.writeFile = b => { wb = b; }; const wr = W.XLSX.write; W.XLSX.write = (b, x) => { wb = b; return wr(b, x); };
  W.EXPORTS.exportXlsx(book, 7, M);
  const ws = wb && wb.Sheets.Distribution;
  check('the Excel sheet follows the proposal and carries formulas', !!ws && wb.SheetNames.indexOf('Distribution') === 1 && ws.D5.f === 'B5*C5' && ws.E5.f === 'D5*(1-$B$1)' && r(ws.E8.v) === 2506795 && ws.E8.f === 'SUM(E5:E7)', ws ? JSON.stringify([ws.D5, ws.E8]) : alerts.join());
  console.log(`  ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})();
