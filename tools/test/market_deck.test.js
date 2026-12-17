// Regression test for TASK-108 (D135): the desk's Market Update slides carried as editable slides. Builds small desk
// decks here (no .pptx in the repository), runs tools/update_market_slides.js's buildMarketDeck on them, then the
// page's own spliceMarket (EXPORTS._mk, site/index.html run in a vm with the real xlsx 0.18.5) on a small stand-in
// deck, and the page's full-deck export with a recording PptxGenJS for the fallbacks. Checks:
//   - the package: corner logo and slide number gone, hidden and off-slide shapes dropped, theme colours and fonts
//     literal, a non-rIdN relationship id renamed, the master background carried, a new workbook of the plotted values;
//   - the refusals: SmartArt, a placeholder, a master picture background, animations, a hidden slide, a drawing in a
//     chart, a link to an outside file;
//   - the splice: the desk shapes with the stand-in's logo on top (shape ids above the desk's), layout and notes kept,
//     the stand-in picture dropped, every part typed and every relationship resolving; it throws on a broken package,
//     a slide without the stand-in mark, a count mismatch and a part already in the deck;
//   - the export: with a package and write() giving nothing, one warning and the stand-in deck saved by writeFile; a
//     broken package, one warning and the bytes write() gave saved as they are (the deck is exported once), no
//     alert. Nothing is written to disk.
//   node tools/test/market_deck.test.js [site folder]
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const XLSX = require('xlsx');
const CFB = XLSX.CFB;
const { buildMarketDeck } = require('../update_market_slides');

let passed = 0, failed = 0;
const check = (name, ok, detail) => { if (ok) passed++; else { failed++; console.log(`  FAIL ${name}${detail ? ' - ' + detail : ''}`); } };
const throws = (fn, re) => { try { fn(); return 'no error'; } catch (e) { return re.test(e.message) ? true : e.message; } };

// ---- the page in a vm ----
const DIR = process.argv[2] || path.join(__dirname, '..', '..', 'site');
const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
const noop = () => {};
const el = () => new Proxy({ style: {}, classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
  appendChild: noop, setAttribute: noop, addEventListener: noop, getBoundingClientRect: () => ({ top: 0, height: 0 }),
  querySelector: () => null, querySelectorAll: () => [] }, { get: (t, k) => (k in t ? t[k] : noop) });
const warned = [], alerted = [];
const sandbox = { console: { log: noop, info: noop, warn: (...a) => warned.push(a.join(' ')), error: noop }, setTimeout, clearTimeout, requestAnimationFrame: noop,
  document: { createElement: el, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
    addEventListener: noop, head: el(), body: el(), hidden: false, visibilityState: 'visible' },
  navigator: { userAgent: 'node' }, location: { href: 'http://localhost/' }, fetch: noop, alert: m => alerted.push(m) };
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
let m, n = 0;
while ((m = re.exec(html))) {
  const src = ((m[1] || '').match(/\bsrc\s*=\s*["']([^"']+)["']/i) || [])[1];
  n++;
  try {
    if (src) { if (!/^https?:/i.test(src)) vm.runInContext(fs.readFileSync(path.join(DIR, src), 'utf8'), sandbox, { filename: src }); }
    else vm.runInContext(m[2], sandbox, { filename: `inline #${n}` });
  } catch (e) { /* the CDN globals (React, Chart, XLSX) are absent; verify_page reports script errors */ }
}
const W = sandbox, EX = W.EXPORTS;
check('EXPORTS._mk.spliceMarket is exposed', !!(EX && EX._mk && typeof EX._mk.spliceMarket === 'function'));
if (!(EX && EX._mk && typeof EX._mk.spliceMarket === 'function')) { console.log(`  ${passed} passed, ${failed} failed`); process.exit(1); }
Object.assign(W, { XLSX, TextDecoder, TextEncoder, Blob, atob: s => Buffer.from(s, 'base64').toString('binary') });
const { spliceMarket, MARKET_MARK } = EX._mk;

// ---- zips ----
const zipOf = files => { const z = CFB.utils.cfb_new(); for (const [k, v] of Object.entries(files)) CFB.utils.cfb_add(z, '/' + k, Buffer.from(v)); return CFB.write(z, { fileType: 'zip', type: 'buffer' }); };
const partsOf = buf => { const z = CFB.read(buf, { type: 'buffer' }), o = {}; z.FullPaths.forEach((p, i) => { const e = z.FileIndex[i]; if (e.type === 2 && e.content) o[p.replace(/^[^/]*\//, '')] = Buffer.from(e.content); }); return o; };
const NS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
const RT = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
const relsXml = l => '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + l.map(([id, t, tg, ext]) => `<Relationship Id="${id}" Type="${RT}${t}" Target="${tg}"${ext ? ' TargetMode="External"' : ''}/>`).join('') + '</Relationships>';
const tree = (body, closed) => `<p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>${closed ? '<p:grpSpPr/>' : '<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></a:xfrm></p:grpSpPr>'}${body}</p:spTree>`;
const box = (id, name, x, y, text, more = '') => `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${name}"${more}/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="900000" cy="300000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:schemeClr val="accent1"><a:lumMod val="75000"/></a:schemeClr></a:solidFill></p:spPr><p:txBody><a:bodyPr/><a:p><a:r><a:rPr><a:latin typeface="+mn-lt"/><a:solidFill><a:schemeClr val="tx1"/></a:solidFill></a:rPr><a:t>${text}</a:t></a:r></a:p></p:txBody></p:sp>`;
const pic = (id, name, rid, x, y, descr) => `<p:pic><p:nvPicPr><p:cNvPr id="${id}" name="${name}"${descr ? ` descr="${descr}"` : ''}/><p:cNvPicPr/><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="1559328" cy="340260"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>`;
const sldNum = id => `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="Slide Number Placeholder"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="sldNum" sz="quarter" idx="12"/></p:nvPr></p:nvSpPr><p:spPr/><p:txBody><a:bodyPr/><a:p><a:fld id="{1}" type="slidenum"><a:t>1</a:t></a:fld></a:p></p:txBody></p:sp>`;
const chartFrame = (id, rid) => `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="${id}" name="Chart ${id}"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="500000" y="1500000"/><a:ext cx="5000000" cy="3000000"/></p:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" r:id="${rid}"/></a:graphicData></a:graphic></p:graphicFrame>`;
const chartXml = (extra = '') => `<?xml version="1.0"?><c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><c:chart><c:plotArea><c:barChart><c:ser><c:idx val="0"/><c:tx><c:strRef><c:f>'Flows &amp; SIP'!$C$2</c:f><c:strCache><c:ptCount val="1"/><c:pt idx="0"><c:v>Net &amp; gross</c:v></c:pt></c:strCache></c:strRef></c:tx><c:spPr><a:solidFill><a:schemeClr val="accent2"/></a:solidFill></c:spPr><c:cat><c:strRef><c:f>'Flows &amp; SIP'!$B$3:$B$4</c:f><c:strCache><c:ptCount val="2"/><c:pt idx="0"><c:v>Oct-26</c:v></c:pt><c:pt idx="1"><c:v>Nov-26</c:v></c:pt></c:strCache></c:strRef></c:cat><c:val><c:numRef><c:f>'Flows &amp; SIP'!$C$3:$C$4</c:f><c:numCache><c:formatCode>#,##0</c:formatCode><c:ptCount val="2"/><c:pt idx="0"><c:v>32160</c:v></c:pt><c:pt idx="1"><c:v>29529.5</c:v></c:pt></c:numCache></c:numRef></c:val></c:ser></c:barChart></c:plotArea></c:chart>${extra}<c:externalData r:id="rId9"><c:autoUpdate val="0"/></c:externalData></c:chartSpace>`;
const THEME = `<?xml version="1.0"?><a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="T"><a:themeElements><a:clrScheme name="Office"><a:dk1><a:sysClr val="windowText" lastClr="000000"/></a:dk1><a:lt1><a:sysClr val="window" lastClr="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="44546A"/></a:dk2><a:lt2><a:srgbClr val="E7E6E6"/></a:lt2>`
  + ['5B9BD5', 'ED7D31', 'A5A5A5', 'FFC000', '4472C4', '70AD47'].map((c, i) => `<a:accent${i + 1}><a:srgbClr val="${c}"/></a:accent${i + 1}>`).join('')
  + `<a:hlink><a:srgbClr val="0563C1"/></a:hlink><a:folHlink><a:srgbClr val="954F72"/></a:folHlink></a:clrScheme><a:fontScheme name="Office"><a:majorFont><a:latin typeface="Calibri Light"/></a:majorFont><a:minorFont><a:latin typeface="Calibri"/></a:minorFont></a:fontScheme><a:fmtScheme name="Office"><a:fillStyleLst/></a:fmtScheme></a:themeElements></a:theme>`;
const LOGO = 'PNGLOGO', PHOTO = 'PNGPHOTO';
// the desk deck: slide 1 with the logo, a slide number, a chart, a hidden and an off-slide shape; slide 2 with the logo
// and a picture of its own under a non-rIdN id (as Google Slides and some tools write them)
function desk(o = {}) {
  const masterBg = o.masterBg || '<p:bg><p:bgPr><a:pattFill prst="pct30"><a:fgClr><a:schemeClr val="bg1"><a:lumMod val="95000"/></a:schemeClr></a:fgClr><a:bgClr><a:schemeClr val="bg1"/></a:bgClr></a:pattFill><a:effectLst/></p:bgPr></p:bg>';
  const s1 = o.slide1 || (box(4, 'Title 1', 200000, 100000, 'EQUITY UPDATE') + sldNum(28) + chartFrame(6, 'rId2') + pic(2, 'Picture 1', 'rId3', 10362466, 234062)
    + box(7, 'Old note', 200000, 2000000, 'draft', ' hidden="1"') + box(8, 'Parked', 13000000, 100000, 'parked off the slide'));
  const s2 = o.slide2 || (box(3, 'Body', 300000, 900000, 'Gold rose 2% &amp; Brent fell') + pic(5, 'Picture 9', 'Rabc12', 10362466, 234062) + pic(9, 'Map', 'Rq7', 500000, 1500000, 'A map of India'));
  return zipOf(Object.assign({
    '[Content_Types].xml': '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>',
    'ppt/presentation.xml': `<?xml version="1.0"?><p:presentation ${NS}><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst><p:sldId id="256" r:id="rId2"/><p:sldId id="257" r:id="rId3"/></p:sldIdLst><p:sldSz cx="12192000" cy="6858000"/></p:presentation>`,
    'ppt/_rels/presentation.xml.rels': relsXml([['rId1', 'slideMaster', 'slideMasters/slideMaster1.xml'], ['rId2', 'slide', 'slides/slide1.xml'], ['rId3', 'slide', 'slides/slide2.xml']]),
    'ppt/slideMasters/slideMaster1.xml': `<?xml version="1.0"?><p:sldMaster ${NS}><p:cSld>${masterBg}${tree('<p:sp><p:nvSpPr><p:cNvPr id="2" name="Title Placeholder 1"/><p:cNvSpPr/><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr><p:spPr/></p:sp>' + (o.masterShape || ''))}</p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/></p:sldMaster>`,
    'ppt/slideMasters/_rels/slideMaster1.xml.rels': relsXml([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rId2', 'theme', '../theme/theme1.xml'], ['rId3', 'image', '../media/bg.png']]),
    'ppt/media/bg.png': 'PNGBG',
    'ppt/theme/theme1.xml': THEME,
    'ppt/slideLayouts/slideLayout1.xml': `<?xml version="1.0"?><p:sldLayout ${NS}><p:cSld>${tree('')}</p:cSld></p:sldLayout>`,
    'ppt/slideLayouts/_rels/slideLayout1.xml.rels': relsXml([['rId1', 'slideMaster', '../slideMasters/slideMaster1.xml']]),
    'ppt/slides/slide1.xml': `<?xml version="1.0"?><p:sld ${NS}${o.hidden ? ' show="0"' : ''}><p:cSld>${tree(s1)}</p:cSld>${o.timing ? '<p:timing><p:tnLst/></p:timing>' : ''}</p:sld>`,
    'ppt/slides/_rels/slide1.xml.rels': relsXml([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rId2', 'chart', '../charts/chart1.xml'], ['rId3', 'image', '../media/image1.png'], ['rId4', 'notesSlide', '../notesSlides/notesSlide1.xml']].concat(o.rels1 || [])),
    'ppt/slides/slide2.xml': `<?xml version="1.0"?><p:sld ${NS}><p:cSld>${tree(s2, true)}</p:cSld></p:sld>`,
    'ppt/slides/_rels/slide2.xml.rels': relsXml([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['Rabc12', 'image', '../media/image1.png'], ['Rq7', 'image', '../media/image2.png']]),
    'ppt/notesSlides/notesSlide1.xml': '<p:notes/>',
    'ppt/media/image1.png': LOGO, 'ppt/media/image2.png': PHOTO,
    'ppt/charts/chart1.xml': chartXml(o.chartExtra),
    'ppt/charts/_rels/chart1.xml.rels': relsXml([['rId9', 'oleObject', 'file:///C:\\desk\\Outlook Working.xlsx', true], ['rId8', 'themeOverride', '../theme/themeOverride1.xml']].concat(o.chartRels || []).map(r => r)
      .map(([a, t, g, e]) => [a, t, g, e])).replace(`${RT}chartStyle`, 'http://schemas.microsoft.com/office/2011/relationships/chartStyle'),
    'ppt/theme/themeOverride1.xml': '<a:themeOverride/>'
  }, o.extra || {}));
}

(async () => {
  // ---- 1. the package ----
  const b = buildMarketDeck(desk());
  const P = partsOf(b.bytes), man = JSON.parse(P['manifest.json']);
  const s1 = P['market/slide1.xml'].toString(), s2 = P['market/slide2.xml'].toString();
  check('manifest: 2 slides, the deck SHA-256, no file name', man.slides === 2 && /^[0-9a-f]{64}$/.test(man.sha256) && !/pptx|desk/i.test(JSON.stringify(man)), JSON.stringify(man).slice(0, 200));
  check('corner logo and slide number removed', !/Picture 1|Picture 9|sldNum/.test(s1 + s2) && /removed: 2 corner logo\(s\), 1 slide number/.test(b.notes.join('\n')), b.notes.join(' | '));
  check('hidden and off-slide shapes dropped and named', !/Old note|Parked/.test(s1) && /hidden shapes dropped: slide 1 "Old note"; off-slide shapes dropped: slide 1 "Parked"/.test(b.notes.join(' ')), b.notes.join(' | '));
  check('theme colours and fonts literal', !/schemeClr|\+mn-lt/.test(s1 + s2) && /<a:srgbClr val="5B9BD5"><a:lumMod val="75000"\/><\/a:srgbClr>/.test(s1) && /typeface="Calibri"/.test(s1));
  check("the master's background carried, literal", /<p:cSld><p:bg><p:bgPr><a:pattFill prst="pct30"><a:fgClr><a:srgbClr val="FFFFFF"><a:lumMod val="95000"\/>/.test(s1));
  const r2 = JSON.parse(P['market/slide2.rels']);
  check('a non-rIdN relationship renamed and its picture carried', /r:embed="mk1"/.test(s2) && !/Rq7|Rabc12/.test(s2) && r2.length === 1 && r2[0].Target === '../media/market1.png' && P['ppt/media/market1.png'].toString() === PHOTO && man.defaults.png === 'image/png');
  check('alt text listed for the operator', b.alts.some(a => /slide 2 "Map": A map of India/.test(a)), b.alts.join(' | '));
  const c1 = P['ppt/charts/chartMkt1.xml'].toString(), cr = P['ppt/charts/_rels/chartMkt1.xml.rels'].toString();
  check('the chart points at a new workbook, the link to the desk file gone', /<c:externalData r:id="mkData">/.test(c1) && /Target="..\/embeddings\/Market_Data1.xlsx"/.test(cr) && !/file:|desk/.test(cr) && /themeOverrideMkt1/.test(cr));
  const wb = XLSX.read(P['ppt/embeddings/Market_Data1.xlsx'], { cellNF: true }), ws = wb.Sheets['Flows & SIP'];
  check('the workbook holds the plotted values at their addresses, entities decoded', wb.SheetNames.length === 1 && ws && ws.C2.v === 'Net & gross' && ws.B3.v === 'Oct-26' && ws.C4.v === 29529.5 && ws.C3.z === '#,##0', ws && JSON.stringify([ws.C2, ws.B3, ws.C4]));
  check('no part holds a file path or the desk deck name', !Object.entries(P).some(([k, v]) => !/xlsx$/.test(k) && /file:|C:\\|Outlook Working/.test(v.toString())));
  check('the package is deterministic', Buffer.compare(buildMarketDeck(desk()).bytes, b.bytes) === 0);

  // ---- 2. refusals ----
  const refuse = (what, o, rx) => check('refused: ' + what, throws(() => buildMarketDeck(desk(o)), rx) === true, String(throws(() => buildMarketDeck(desk(o)), rx)));
  refuse('SmartArt', { slide2: box(3, 'Body', 1, 1, 'x') + '<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="4" name="Diagram 1"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="1" y="1"/><a:ext cx="5" cy="5"/></p:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/diagram"><dgm:relIds xmlns:dgm="http://schemas.openxmlformats.org/drawingml/2006/diagram" r:dm="rId5" r:lo="rId6" r:qs="rId7" r:cs="rId8"/></a:graphicData></a:graphic></p:graphicFrame>',
    extra: { 'ppt/slides/_rels/slide2.xml.rels': relsXml([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rId5', 'diagramData', '../diagrams/data1.xml']]) } }, /SmartArt/);
  refuse('a placeholder', { slide2: '<p:sp><p:nvSpPr><p:cNvPr id="2" name="Title 1"/><p:cNvSpPr/><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr><p:spPr/></p:sp>' }, /placeholder "Title 1"/);
  refuse('a picture as the master background', { masterBg: '<p:bg><p:bgPr><a:blipFill><a:blip r:embed="rId3"/></a:blipFill><a:effectLst/></p:bgPr></p:bg>' }, /background is a picture/);
  refuse('a theme background reference', { masterBg: '<p:bg><p:bgRef idx="1001"><a:schemeClr val="bg1"/></p:bgRef></p:bg>' }, /theme reference/);
  refuse('animations', { timing: true }, /animations/);
  refuse('a hidden slide', { hidden: true }, /hidden in the desk deck/);
  refuse('a drawing in a chart', { chartExtra: '<c:userShapes r:id="rId7"/>' }, /other than its data/);
  refuse('a link to an outside address', { slide2: box(3, 'Body', 1, 1, 'x').replace('<a:rPr>', '<a:rPr><a:hlinkClick r:id="rId5"/>'),
    extra: { 'ppt/slides/_rels/slide2.xml.rels': relsXml([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rId5', 'hyperlink', 'https://intranet.example/x', true]]) } }, /outside file or address/);
  refuse('an e-mail address in the text', { slide2: box(3, 'Body', 1, 1, 'mail desk@example.com') }, /privacy/);
  check('master shapes that are not carried are named', buildMarketDeck(desk({ masterShape: box(9, 'Desk banner', 1, 1, 'x') })).notes.some(t => /desk master shapes not carried: Desk banner/.test(t)));

  // ---- 3. the splice, on a stand-in deck shaped as pptxgenjs writes it ----
  const standSlide = (no, mark) => `<?xml version="1.0"?><p:sld ${NS}><p:cSld><p:bg><p:bgPr><a:blipFill><a:blip r:embed="rId1"/></a:blipFill><a:effectLst/></p:bgPr></p:bg>${tree(pic(2, 'Image 0', 'rId2', 10250424, 222183, mark ? MARKET_MARK : 'preencoded.png'))}</p:cSld></p:sld>`;
  const standRels = no => relsXml([['rId1', 'image', `../media/image-${no}-1.jpeg`], ['rId2', 'image', `../media/image-${no}-2.png`], ['rId3', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rId4', 'notesSlide', `../notesSlides/notesSlide${no}.xml`]]);
  const host = (o = {}) => {
    const f = {
      '[Content_Types].xml': '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="jpeg" ContentType="image/jpeg"/><Default Extension="png" ContentType="image/png"/></Types>',
      '_rels/.rels': relsXml([['rId1', 'officeDocument', 'ppt/presentation.xml']]),
      'ppt/presentation.xml': '<p:presentation/>',
      'ppt/slideLayouts/slideLayout1.xml': '<p:sldLayout/>',
      'ppt/slides/slide1.xml': `<?xml version="1.0"?><p:sld ${NS}><p:cSld>${tree('')}</p:cSld></p:sld>`
    };
    for (const no of [2, 3]) {
      f[`ppt/slides/slide${no}.xml`] = standSlide(no, !(o.unmarked === no)); f[`ppt/slides/_rels/slide${no}.xml.rels`] = standRels(no);
      f[`ppt/media/image-${no}-1.jpeg`] = 'JPEG'; f[`ppt/media/image-${no}-2.png`] = 'LOGO'; f[`ppt/notesSlides/notesSlide${no}.xml`] = '<p:notes/>';
    }
    return zipOf(Object.assign(f, o.extra || {}));
  };
  const out = Buffer.from(spliceMarket(host(), b.bytes, [2, 3])), O = partsOf(out);
  const o2 = O['ppt/slides/slide2.xml'].toString(), o3 = O['ppt/slides/slide3.xml'].toString(), r3 = O['ppt/slides/_rels/slide3.xml.rels'].toString();
  check('the desk slide replaces the stand-in, its logo on top', /EQUITY UPDATE/.test(o2) && o2.lastIndexOf(MARKET_MARK) > o2.lastIndexOf('EQUITY UPDATE') && o2.indexOf(MARKET_MARK) === o2.lastIndexOf(MARKET_MARK) && !/<a:blipFill><a:blip r:embed="rId1"/.test(o2));
  const ids = o3.match(/<p:cNvPr id="(\d+)"/g).map(t => +/\d+/.exec(t)[0]);
  check('shape ids unique, the logo above the desk ids', new Set(ids).size === ids.length && ids[ids.length - 1] === Math.max(...ids) && ids[ids.length - 1] > 9, ids.join());
  check('layout, notes and the logo picture kept; the stand-in picture dropped', /slideLayout1.xml/.test(r3) && /notesSlide3.xml/.test(r3) && /image-3-2.png/.test(r3) && !/image-3-1.jpeg/.test(r3) && !O['ppt/media/image-3-1.jpeg'] && !!O['ppt/media/image-3-2.png']);
  const types = O['[Content_Types].xml'].toString();
  check('content types: the charts, styles and overrides named; xlsx added', /PartName="\/ppt\/charts\/chartMkt1.xml"/.test(types) && /PartName="\/ppt\/theme\/themeOverrideMkt1.xml"/.test(types) && /Extension="xlsx"/.test(types));
  check('the untouched parts are byte-identical', ['ppt/slides/slide1.xml', 'ppt/presentation.xml', 'ppt/notesSlides/notesSlide2.xml'].every(p => Buffer.compare(O[p], partsOf(host())[p]) === 0));
  check('throws: a broken package', throws(() => spliceMarket(host(), Buffer.from('PK broken'), [2, 3]), /./) === true);
  check('throws: a slide without the stand-in mark', throws(() => spliceMarket(host({ unmarked: 3 }), b.bytes, [2, 3]), /slide 3 is not a Market Update stand-in/) === true);
  check('throws: more stand-ins than desk slides', throws(() => spliceMarket(host(), b.bytes, [1, 2, 3]), /holds 2 slides for 3/) === true);
  check('throws: a package part already in the deck', throws(() => spliceMarket(host({ extra: { 'ppt/charts/chartMkt1.xml': '<x/>' } }), b.bytes, [2, 3]), /already in the deck/) === true);
  check('throws: a relationship that points at nothing', throws(() => spliceMarket(host({ extra: { 'ppt/slides/_rels/slide1.xml.rels': relsXml([['rId1', 'slideLayout', '../slideLayouts/missing.xml']]) } }), b.bytes, [2, 3]), /is missing/) === true);

  // ---- 4. the export: the fallback when the splice cannot run ----
  class Slide { constructor() { this.items = []; } addText() {} addTable() {} addShape() {} addImage(o) { this.items.push(o); } addChart() {} addNotes() {} }
  class Pptx { constructor() { this.slides = []; this.ChartType = { bar: 'bar', doughnut: 'doughnut', pie: 'pie', line: 'line' }; Pptx.last = this; }
    defineLayout() {} defineSlideMaster() {} addSlide() { const s = new Slide(); this.slides.push(s); return s; }
    writeFile() { Pptx.saved++; return Promise.resolve('ok'); } write() { return Promise.resolve(Pptx.bytes); } }
  W.PptxGenJS = Pptx; W.H.buildOverlapPng = () => null;
  const LG = 'data:image/png;base64,TE9HTw==';
  W.__SELECTED_LOGO = LG; W.__SELECTED_LOGO_ASPECT = 4.87; W.__SELECTED_LOGO_VIEW = { src: LG, aspect: 4.87, onDark: { src: LG, plate: false }, onLight: { src: LG, plate: false } };
  const blobs = []; W.URL = { createObjectURL: b => { blobs.push(b); return 'blob:x'; }, revokeObjectURL: noop };
  const ES = W.EXTRA_SLIDES, fund = W.MASTER.find(f => f.product_class === 'Mutual Fund' && f.r1y != null);
  const run = async (bytes, pkg) => { const keep = ES.marketDeck; ES.marketDeck = pkg; Pptx.saved = 0; Pptx.bytes = bytes; blobs.length = 0; warned.length = 0; alerted.length = 0;
    await EX.exportPpt([{ fund, pct: 100 }], 100, 'Cr'); ES.marketDeck = keep; return { saved: Pptx.saved, blobs: blobs.map(x => x.size), warn: warned.filter(w => /Market Update saved as pictures/.test(w)).length, alert: alerted.length }; };
  const pkg64 = 'data:application/zip;base64,' + b.bytes.toString('base64');
  let r = await run('', pkg64);
  check("export: write() gives nothing -> one warning, the stand-in deck saved by writeFile, no alert", r.saved === 1 && r.blobs.length === 0 && r.warn === 1 && r.alert === 0, JSON.stringify(r));
  const once = new Uint8Array(host());
  r = await run(once, 'data:application/zip;base64,AAAA');
  check('export: a broken package -> one warning, the written bytes saved, no second export (writeFile), no alert', r.saved === 0 && r.blobs.length === 1 && r.blobs[0] === once.length && r.warn === 1 && r.alert === 0, JSON.stringify(r));
  check('export: the stand-ins are marked and numbered in deck order', Pptx.last.slides.filter(s => s.items.some(i => i.altText === MARKET_MARK)).length === (ES.market || []).length);
  console.log(`  ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.log('  FAIL ' + (e && e.stack || e)); process.exit(1); });
