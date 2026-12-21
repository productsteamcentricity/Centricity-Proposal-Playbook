// Checks the PowerPoint-laid-out boxes written by tools/dev/render_pptx.ps1 (D82):
//   - any shape outside the 13.333 x 7.5 canvas (the cover's divider ellipses run past the edge on
//     purpose; everything else is overflow)
//   - a table whose real bottom (PowerPoint's own row heights) is below 7.08", the top of the footer
//     line, or that runs into a note or stamp beneath it
//   - a text box whose laid-out text is taller than the box (not on full-bleed image slides: a slide
//     picture or, since TASK-104, a picture background)
//   - the logo (TASK-104, D131): every slide shows exactly one logo picture from its layout (slide master),
//     inside the header box (LOGO below); only a closing slide (a full-bleed slide picture and
//     no layout logo) is excepted; no shape of the slide itself overlaps the logo
//   - a Market Update slide (TASK-108, D135: the desk's own slide, found by the alternative text of its logo,
//     "Logo (Market Update slide)"): exactly one such logo, on the slide, inside the header box, and none in its
//     layout; it is drawn on top of the desk's shapes by design, and the desk's text boxes are the desk's own layout,
//     so neither the overlap nor the text-height check applies there, and its shapes past the edge are the desk's
//     (listed, not counted as problems: the pictures were rendered from the same slides)
//   node tools/dev/check_pptx_bounds.js <bounds.jsonl>      exit 1 when a problem is found, 2 on bad input
const fs = require('fs');
const file = process.argv[2];
if (!file || process.argv.length > 3 || !fs.existsSync(file)) {
  console.error('Usage: node tools/dev/check_pptx_bounds.js <bounds.jsonl written by tools/dev/render_pptx.ps1>');
  process.exit(2);
}
const L = fs.readFileSync(file, 'utf8').replace(/^[^{]*/, '').trim().split(/\r?\n/).map(l => JSON.parse(l));
const head = L.shift();
const bySlide = {}, slideRec = {}, layoutBy = {};
L.forEach(s => {
  if (s.kind === 'slide') slideRec[s.slide] = s;
  else if (s.layout === true) (layoutBy[s.slide] = layoutBy[s.slide] || []).push(s);
  else (bySlide[s.slide] = bySlide[s.slide] || []).push(s);
});
if (!Object.keys(slideRec).length) {
  console.error('bounds.jsonl has no slide records: render it again with the current tools/dev/render_pptx.ps1');
  process.exit(2);
}
const FOOT = 7.08;
// the header box 11.21, 0.22, 2.02 x 0.44, its height up to 40% more around the same centre (H.logoFit, TASK-115):
// 0.132 to 0.748, inside the black band and above the cover's vertical line (0.76)
const LOGO = { x: 11.21, y: 0.132, w: 2.02, h: 0.616 };
const inLogoBox = p => inside(p, LOGO) && Math.abs(p.y + p.h / 2 - 0.44) <= 0.01;   // and centred on the box
const PICTURE = [13, 28];                       // msoPicture, msoGraphic (an SVG logo)
const MARKET_MARK = 'Logo (Market Update slide)';
const inside = (s, b) => s.x >= b.x - 0.01 && s.y >= b.y - 0.01 && s.x + s.w <= b.x + b.w + 0.01 && s.y + s.h <= b.y + b.h + 0.01;
const overlap = (a, b) => a.x < b.x + b.w - 0.005 && a.x + a.w > b.x + 0.005 && a.y < b.y + b.h - 0.005 && a.y + a.h > b.y + 0.005;
const issues = [], decoration = [], deskEdge = [];
let tables = 0, deepest = 0, logos = 0, closing = 0, market = 0;
for (let n = 1; n <= head.slides; n++) {
  const shapes = bySlide[n] || [], rec = slideRec[n] || {}, lay = (layoutBy[n] || []).filter(s => s.type !== 14);   // 14: placeholder
  const picture = shapes.some(s => s.type === 13 && s.x <= 0.01 && s.y <= 0.01 && s.w >= 13.3 && s.h >= 7.49);
  const fullBleed = picture || (rec.ownBg === true && rec.bg === 6);
  const divider = shapes.some(s => s.type === 1 && s.x < -1);          // the cover / divider master
  const marked = shapes.filter(s => PICTURE.includes(s.type) && s.alt === MARKET_MARK);
  const rule = shapes.find(s => s.type === 1 && Math.abs(s.y - 7.4) < 0.01 && s.h < 0.06);   // native slides' gold footer rule
  for (const s of shapes) {
    const bottom = s.rows ? s.y + s.rows.reduce((a, b) => a + b, 0) : s.y + s.h;
    if (s.x < -0.01 || s.y < -0.01 || s.x + s.w > head.w + 0.01 || bottom > head.h + 0.01) {
      const msg = `slide ${n} shape ${s.shape} outside the canvas: x ${s.x} y ${s.y} w ${s.w} bottom ${bottom.toFixed(3)}`;
      (divider && s.type === 1 ? decoration : marked.length ? deskEdge : issues).push(msg);
    }
    if (s.rows) {
      tables++; deepest = Math.max(deepest, bottom);
      if (bottom > FOOT + 0.005) issues.push(`slide ${n} table ends at ${bottom.toFixed(3)}, below the footer line ${FOOT}`);
      for (const t of shapes) if (t.text != null && t.y > s.y && t.y < bottom - 0.005 && t.x < s.x + s.w && t.x + t.w > s.x)
        issues.push(`slide ${n} table (bottom ${bottom.toFixed(3)}) runs into text "${t.text}" at y ${t.y}`);
    }
    if (s.text != null && s.textH > s.h + 0.02 && !fullBleed && !marked.length) issues.push(`slide ${n} text "${s.text}" needs ${s.textH}" in a ${s.h}" box`);
    if (rule && s.text != null && s.y + s.h > rule.y + 0.005) issues.push(`slide ${n} text "${s.text}" runs into the footer rule (bottom ${(s.y + s.h).toFixed(3)})`);
  }
  // the logo, from the slide's layout
  const pics = lay.filter(s => PICTURE.includes(s.type));
  if (marked.length) {
    market++;
    if (marked.length !== 1 || pics.length) issues.push(`slide ${n} (Market Update): ${marked.length} marked logo(s) on the slide, ${pics.length} in its layout`);
    else if (!inLogoBox(marked[0])) issues.push(`slide ${n} (Market Update): logo at x ${marked[0].x} y ${marked[0].y}, outside the header box`);
    continue;
  }
  if (!pics.length && picture && !rec.ownBg) { closing++; continue; }
  if (pics.length !== 1) { issues.push(`slide ${n} (${rec.layoutName || '?'}): ${pics.length} logo pictures in its layout`); continue; }
  logos++;
  const p = pics[0];
  if (!inLogoBox(p)) issues.push(`slide ${n} (${rec.layoutName}): logo at x ${p.x} y ${p.y} w ${p.w} h ${p.h}, outside the header box`);
  for (const s of shapes) if ((s.type === 1 || s.type === 9) && overlap(s, p)) issues.push(`slide ${n} shape ${s.shape} (type ${s.type}) overlaps the logo`);
}
console.log(`${head.slides} slides, ${tables} tables, deepest table bottom ${deepest.toFixed(3)}"; ${decoration.length} intended decoration shape(s) past the edge; ` +
  `logo from the layout on ${logos} slide(s), ${closing} closing slide(s) with their own, ${market} Market Update slide(s) with theirs`);
deskEdge.forEach(x => console.log('  (desk) ' + x));
issues.forEach(x => console.log('  *** ' + x));
console.log(issues.length ? `${issues.length} problem(s)` : 'no problem found');
process.exit(issues.length ? 1 : 0);
