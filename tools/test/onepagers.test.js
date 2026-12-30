// The one-pagers of the Investment Reckoner (TASK-124, D146): the stored file against the page, the deck export with
// real pptx parts, the note under the table, and the tool's refusals. No .pptx is needed in the repository.
//   node tools/test/onepagers.test.js
const fs = require('fs'), path = require('path'), vm = require('vm'), XLSX = require('xlsx'), CFB = XLSX.CFB;
const { findOnePagers, build } = require('../build_onepagers.js');
let passed = 0, failed = 0;
const check = (name, ok, detail) => { if (ok) passed++; else { failed++; console.log(`  FAIL ${name}${detail ? ' - ' + detail : ''}`); } };
const DIR = path.join(__dirname, '..', '..', 'site'), html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8'), noop = () => {};
const added = [], el = () => new Proxy({ style: {}, classList: { add: noop, remove: noop }, appendChild: noop, setAttribute: noop, addEventListener: noop }, { get: (t, k) => (k in t ? t[k] : noop) });
const alerts = [];
const W = { console: { log: noop, info: noop, warn: noop, error: noop }, setTimeout, clearTimeout, navigator: { userAgent: 'node' }, location: { href: 'http://localhost/' }, fetch: noop, alert: m => alerts.push(m),
  document: { createElement: el, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener: noop, head: { appendChild: e => added.push(e) }, body: el() } };
W.window = W; W.globalThis = W; vm.createContext(W);
const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi; let m;
while ((m = re.exec(html))) { const src = ((m[1] || '').match(/\bsrc\s*=\s*["']([^"']+)["']/i) || [])[1];
  try { if (!src) vm.runInContext(m[2], W); else if (!/^https?:/i.test(src)) vm.runInContext(fs.readFileSync(path.join(DIR, src), 'utf8'), W); } catch (e) { /* CDN globals are absent */ } }
Object.assign(W, { XLSX, TextDecoder, TextEncoder, Blob, atob: s => Buffer.from(s, 'base64').toString('binary') });
const H = W.H, M = W.MASTER, get = n => M.find(f => f.name.trim() === n), sel = l => l.map(n => ({ fund: get(n), pct: 100 / l.length, strategy: 'x' }));

(async () => {
  // ---- loading: not in the page's own scripts, once on demand, again after a failure ----
  check('the page does not load the file at start', !W.ONE_PAGERS && !/<script[^>]+Centricity_OnePagers/.test(html));
  const p1 = W.loadOnePagers(), p2 = W.loadOnePagers();
  check('two requests load it once', p1 === p2 && added.length === 1 && added[0].src === 'Centricity_OnePagers.js');
  added[0].onerror(); check('a failed load gives null and can be tried again', await p1 === null && W.loadOnePagers() !== p1 && added.length === 2);
  vm.runInContext(fs.readFileSync(path.join(DIR, 'Centricity_OnePagers.js'), 'utf8'), W); added[1].onload();
  const P = W.ONE_PAGERS, z = CFB.read(Buffer.from(P.deck, 'base64'), { type: 'buffer' }), txt = p => Buffer.from(CFB.find(z, '/' + p).content).toString('utf8'), man = JSON.parse(txt('manifest.json'));

  // ---- the stored file ----
  const names = Object.keys(P.funds), ok = ['PMS', 'AIF', 'Equity SIF', 'Hybrid SIF', 'GIFT City', 'Offshore Funds'];
  check('every fund of the file is on the page, in a class that gets one-pagers', names.length > 0 && names.every(n => get(n) && ok.includes(get(n).product_class)), names.filter(n => !get(n)).join(' | '));
  check('one slide per fund', new Set(Object.values(P.funds)).size === names.length && names.length === man.slides && man.slideFiles.length === man.slides);
  const all = z.FullPaths.map((p, i) => z.FileIndex[i].type === 2 && /\.(xml|rels)$/.test(p) ? Buffer.from(z.FileIndex[i].content).toString('utf8') : '').join('\n');
  check('no notes, addresses, file paths or alternative texts', !/notesSlide|sharepoint|file:\/\/|[\w.+-]+@[\w-]+\.\w{2,}| descr="[^"]/i.test(all));
  check('no slide number and no logo picture left', !/type="sldNum"/.test(all) && !z.FullPaths.some(p => /ppt\/media\//.test(p)));
  const flat = x => (x.match(/<a:t>[^<]*/g) || []).map(t => t.slice(5)).join('').replace(/&amp;/g, '&').replace(/\s+/g, '').toLowerCase();
  const map = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'onepagers_map.json'), 'utf8'));
  const wrong = Object.entries(map).filter(([t, f]) => f in P.funds && !flat(txt(man.slideParts[P.funds[f]][0])).includes(t.replace(/^\w+: /, '').replace(/\s+/g, '').toLowerCase()));
  check('each fund points at the slide that carries its title', !wrong.length, wrong.map(w => w[0]).join(' | '));

  // ---- the order and what is missing ----
  const held = ['Edelweiss Altiva Hybrid Long-Short Fund', 'Nippon REITs & InvITs Income Portfolio', 'Phillip Conservative Credit Portfolio', 'Vedartha India Opportunities Fund – Series 1', 'ICICI Prudential Large Cap'];
  const mf = M.find(f => f.product_class === 'Mutual Fund'), S = sel(held).concat({ fund: mf, pct: 1, strategy: 'x' }), r = H.onePagers(S, P), table = H.orderSelected(S).map(x => x.s.fund.name);
  check('in the order of the proposal, mutual funds left out', r.found.map(o => o.fund.name).join() === table.filter(n => r.found.some(o => o.fund.name === n)).join() && r.found.length === 4 && r.missing.length === 1 && r.missing[0].name === held[1]);

  // ---- the export: a deck with stand-ins, spliced with the real slides ----
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const RN = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
  const T = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
  class Pptx { constructor() { this.slides = []; this.ChartType = new Proxy({}, { get: (t, k) => k }); this.charts = this.ChartType; this.ShapeType = this.ChartType; this.shapes = this.ChartType; Pptx.last = this; } defineLayout() {} defineSlideMaster() {}
    addSlide() { const s = { items: [], addText: t => s.items.push(['t', typeof t === 'string' ? t : (t || []).map(x => x.text).join('')]), addImage: o => s.items.push(['i', o.altText || '']), addShape: noop, addTable: noop, addChart: noop, addNotes: noop }; this.slides.push(s); return s; }
    async write() { const f = CFB.utils.cfb_new(), put = (n, s) => CFB.utils.cfb_add(f, '/' + n, Buffer.from(s));
      put('ppt/slideLayouts/slideLayout1.xml', '<x/>'); put('ppt/media/logo.png', 'x'); let ct = '<Types><Default Extension="xml" ContentType="application/xml"/><Default Extension="rels" ContentType="application/rels"/><Default Extension="png" ContentType="image/png"/>';
      this.slides.forEach((s, i) => { put(`ppt/slides/slide${i + 1}.xml`, `<p:sld ${RN}><p:cSld><p:spTree><p:nvGrpSpPr/><p:grpSpPr/>` + s.items.map(([k, v], j) => k === 't' ? `<p:sp><p:nvSpPr><p:cNvPr id="${j + 2}" name="t"/></p:nvSpPr><a:t>${esc(v)}</a:t></p:sp>` : `<p:pic><p:nvPicPr><p:cNvPr id="${j + 2}" name="i" descr="${esc(v)}"/></p:nvPicPr><a:blip r:embed="rId2"/></p:pic>`).join('') + '</p:spTree></p:cSld></p:sld>');
        put(`ppt/slides/_rels/slide${i + 1}.xml.rels`, `<Relationships><Relationship Id="rId1" Type="${T}slideLayout" Target="../slideLayouts/slideLayout1.xml"/><Relationship Id="rId2" Type="${T}image" Target="../media/logo.png"/></Relationships>`); });
      put('[Content_Types].xml', ct + '</Types>'); return new Uint8Array(CFB.write(f, { fileType: 'zip', type: 'buffer' })); }
    async writeFile() { this.wrote = true; } }
  W.PptxGenJS = Pptx; H.buildOverlapPng = () => null; W.EXTRA_SLIDES = {};
  let blob = null; W.URL = { createObjectURL: b => { blob = b; return 'x'; }, revokeObjectURL: noop };
  const deck = async (S, id) => { blob = null; await (id ? W.EXPORTS.exportTabSlide(id, S, 100, 'Cr') : W.EXPORTS.exportPpt(S, 100, 'Cr')); if (!blob) return null; const y = CFB.read(Buffer.from(await blob.arrayBuffer()), { type: 'buffer' });
    return Pptx.last.slides.map((s, i) => Buffer.from(CFB.find(y, `/ppt/slides/slide${i + 1}.xml`).content).toString('utf8')); };
  let d = await deck(S);
  const at = d ? r.found.map(o => d.findIndex(x => flat(x).includes(flat(txt(man.slideParts[o.slide][0]))))) : [];
  check('the deck holds the four one-pagers, one after the other, in proposal order', at.length === 4 && at[0] > 0 && at.every((n, i) => !i || n === at[i - 1] + 1), at.join());
  check('each carries the chosen logo once and nothing of its stand-in', d && at.every(n => (d[n].match(/descr="Logo \(one-pager\)"/g) || []).length === 1 && !/One-pager: /.test(d[n])));
  check('the closing slide comes after them', d && /important disclaimer/i.test(d[at[3] + 1]));
  check('no alert', !alerts.length, alerts.join());
  d = await deck(sel([mf.name.trim()])); check('a deck without such funds is saved without a splice', d === null && Pptx.last.wrote && !Pptx.last.slides.some(s => s.items.some(i => /One-pager/.test(i[1]))));
  const keep = P.deck; P.deck = Buffer.from('broken').toString('base64'); d = await deck(S);
  check('a broken package: the deck is saved with a named slide for each, and one alert', d && d.filter(x => /One-pager: /.test(x)).length === 4 && alerts.length === 1 && /could not be attached/.test(alerts[0]), String(alerts)); P.deck = keep;

  const nAl = alerts.length, X = W.XLSX; W.XLSX = undefined; Pptx.last = null; await W.EXPORTS.exportPpt(S, 100, 'Cr'); W.XLSX = X;
  check('without the zip engine the deck is saved and an alert says the pages are missing', Pptx.last && Pptx.last.wrote && alerts.length === nAl + 1 && /goes without them/.test(alerts[nAl]) && !Pptx.last.slides.some(s => s.items.some(i => /One-pager: /.test(i[1]))), String(alerts.slice(nAl)));

  // ---- the tool: titles and refusals ----
  const slide = lines => `<p:sld ${RN}><p:cSld><p:spTree><p:nvGrpSpPr/><p:grpSpPr/><p:sp><p:nvSpPr><p:cNvPr id="2" name="t"/></p:nvSpPr><a:off x="0" y="100"/>${lines.map(l => `<a:p><a:r><a:t>${esc(l)}</a:t></a:r></a:p>`).join('')}</p:sp></p:spTree></p:cSld></p:sld>`;
  const mk = list => { const f = CFB.utils.cfb_new(), put = (n, s) => CFB.utils.cfb_add(f, '/' + n, Buffer.from(s));
    put('ppt/presentation.xml', `<p:presentation><p:sldIdLst>${list.map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 1}"/>`).join('')}</p:sldIdLst></p:presentation>`);
    put('ppt/_rels/presentation.xml.rels', list.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${T}slide" Target="slides/slide${i + 1}.xml"/>`).join('')); list.forEach((l, i) => put(`ppt/slides/slide${i + 1}.xml`, slide(l))); return CFB.write(f, { fileType: 'zip', type: 'buffer' }); };
  const b = mk([['AGENDA', 'Equity'], ['Equity – Multi Cap PMS ', 'A Fund'], [' DEBT AIF (MEDIUM-LONG TERM) B Fund (Cat II AIF)'], ['PE-VC Fund', 'C Fund (CAT II )']]);
  check('titles are read, the category taken off', JSON.stringify(findOnePagers(b).map(x => [x.no, x.title])) === '[[2,"A Fund"],[3,"B Fund"],[4,"C Fund"]]', JSON.stringify(findOnePagers(b)));
  const master = ['a', 'b', 'c'].map(n => ({ name: n, product_class: 'PMS' })), pr = map => build(b, 'December 2026', map, master).problems.join(' / ');
  check('a title outside the map stops the run', /slide 4: "C Fund".*not in tools\/onepagers_map/.test(pr({ 'A Fund': 'a', 'B Fund': 'b' })));
  check('a mapped name that is not on the page stops the run', /"zzz" is not in MASTER/.test(pr({ 'A Fund': 'a', 'B Fund': 'b', 'C Fund': 'zzz' })));
  check('two slides for one fund stop the run', /two one-pagers for a: slides 2 and 4/.test(pr({ 'A Fund': 'a', 'B Fund': 'b', 'C Fund': 'a' })));
  console.log(`onepagers: ${passed} passed, ${failed} failed`); process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
