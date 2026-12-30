// Regression test for TASK-092: the logo presets, the ink a logo takes on each surface, the plate behind a mark that
// may not be recoloured, and the logo's one place on every slide, held in slide masters (TASK-104). Runs site/index.html in a vm (as
// tools/verify_page.js does) with a recording PptxGenJS and a small canvas made of pixel arrays. Nothing is written.
//   node tools/test/logo_ink.test.js [site folder]
const fs = require('fs');
const path = require('path');
const vm = require('vm');

let passed = 0, failed = 0;
const check = (name, ok, detail) => { if (ok) passed++; else { failed++; console.log(`  FAIL ${name}${detail ? ' - ' + detail : ''}`); } };

const DIR = process.argv[2] || path.join(__dirname, '..', '..', 'site');
const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
const noop = () => {};
const el = () => new Proxy({ style: {}, classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
  appendChild: noop, setAttribute: noop, addEventListener: noop, getBoundingClientRect: () => ({ top: 0, height: 0 }),
  querySelector: () => null, querySelectorAll: () => [] }, { get: (t, k) => (k in t ? t[k] : noop) });
const sandbox = { console: { log: noop, info: noop, warn: noop, error: noop }, setTimeout, clearTimeout, requestAnimationFrame: noop,
  document: { createElement: el, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
    addEventListener: noop, head: el(), body: el(), hidden: false, visibilityState: 'visible' },
  navigator: { userAgent: 'node' }, location: { href: 'http://localhost/' }, fetch: noop, alert: noop };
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
const W = sandbox, H = W.H, EX = W.EXPORTS, ES = W.EXTRA_SLIDES || {};

// ---- 1. presets ----
const presets = W.LOGO_PRESETS || {};
check('the Invictus preset is gone', !('Invictus' in presets));
check('the presets: OneDigital and Centricity Global Private Client (TASK-114)', Object.keys(presets).join() === 'OneDigital,Centricity Global Private Client', Object.keys(presets).join());
{
  const png = Buffer.from(String(presets['Centricity Global Private Client'] || '').replace(/^data:image\/png;base64,/, ''), 'base64');
  const w = png.length > 24 ? png.readUInt32BE(16) : 0, h = png.length > 24 ? png.readUInt32BE(20) : 0;
  check('Centricity Global Private Client: a PNG of the same width as OneDigital, wider than tall', w === 1330 && h > 200 && h < 400, w + 'x' + h);
  // the page header (200 x 40 px, up to 1.4 x the height) is the tightest box: a taller picture would be drawn smaller than the other two logos (D140)
  check('Centricity Global Private Client: low enough for the full header width', 200 * h / w <= 56, w + 'x' + h);
}
{
  const png = Buffer.from(String(presets.OneDigital || '').replace(/^data:image\/png;base64,/, ''), 'base64');
  const w = png.length > 24 ? png.readUInt32BE(16) : 0, h = png.length > 24 ? png.readUInt32BE(20) : 0;
  check('the OneDigital mark is trimmed and sharp enough for the 4.06 in closing box', w >= 1200 && Math.abs(w / h - 4.87) < 0.05, w + ' x ' + h);
}

// ---- 2. a canvas made of pixel arrays, for trimLogo and imageGround ----
const PIC = new Map();            // src -> { w, h, px }
let made = 0;
const paint = (w, h, fn) => { const px = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) px.set(fn(x, y), (y * w + x) * 4); return { w, h, px }; };
const pic = (w, h, fn, mime) => { const src = `data:image/${mime || 'png'};test,${++made}`; PIC.set(src, paint(w, h, fn)); return src; };
class Canvas {
  constructor() { this._w = 0; this._h = 0; this.px = null; }
  set width(v) { this._w = v; this.px = new Uint8ClampedArray(this._w * this._h * 4); } get width() { return this._w; }
  set height(v) { this._h = v; this.px = new Uint8ClampedArray(this._w * this._h * 4); } get height() { return this._h; }
  getContext() {
    const c = this;
    c.ctx = c.ctx || { globalCompositeOperation: 'source-over', fillStyle: '#000000',
      drawImage(i, ...a) {
        const s = i.pic || { w: i.width, h: i.height, px: i.px };
        const [sx, sy, sw, sh, dx, dy, dw, dh] = a.length === 8 ? a : [0, 0, s.w, s.h, a[0], a[1], a.length === 4 ? a[2] : s.w, a.length === 4 ? a[3] : s.h];
        for (let y = 0; y < dh; y++) for (let x = 0; x < dw; x++) {
          const X = Math.min(s.w - 1, Math.floor(sx + (x + 0.5) * sw / dw)), Y = Math.min(s.h - 1, Math.floor(sy + (y + 0.5) * sh / dh));
          for (let k = 0; k < 4; k++) c.px[((y + dy) * c._w + x + dx) * 4 + k] = s.px[(Y * s.w + X) * 4 + k];
        }
      },
      getImageData: (x, y, w, h) => ({ data: c.px.slice() }),
      putImageData: (d) => { for (let i = 0; i < c.px.length; i++) c.px[i] = d.data[i]; },
      fillRect() {
        if (this.globalCompositeOperation !== 'source-in') throw new Error('unexpected composite');
        const v = [1, 3, 5].map(i => parseInt(this.fillStyle.slice(i, i + 2), 16));
        for (let i = 0; i < c.px.length; i += 4) { c.px[i] = v[0]; c.px[i + 1] = v[1]; c.px[i + 2] = v[2]; }
      } };
    return c.ctx;
  }
  toDataURL() { const src = `data:image/png;test,${++made}`; PIC.set(src, { w: this._w, h: this._h, px: this.px.slice() }); return src; }
}
W.Image = class { set src(v) { this._s = v; this.pic = PIC.get(v); this.naturalWidth = this.pic ? this.pic.w : 0; this.naturalHeight = this.pic ? this.pic.h : 0; setTimeout(() => (this.pic ? this.onload() : this.onerror()), 0); } };
const createElement = W.document.createElement;
W.document.createElement = t => (t === 'canvas' ? new Canvas() : createElement(t));

// bars: thin strokes covering about a third of a 120 x 24 mark inside transparent margins
const bars = (rgb, alt) => (x, y) => (x >= 20 && x < 140 && y >= 10 && y < 34 && (x % 3 === 2) ? [...((alt && x < 60) ? alt : rgb), 255] : [0, 0, 0, 0]);
const tones = src => { const p = PIC.get(src), s = new Set(); if (p) for (let i = 0; i < p.px.length; i += 4) if (p.px[i + 3] > 16) s.add([p.px[i], p.px[i + 1], p.px[i + 2]].join()); return [...s].sort().join(' '); };
const alphaOf = src => { const p = PIC.get(src); return p ? p.px.filter((v, i) => i % 4 === 3).join() : ''; };

(async () => {
  for (const k of ['logoInk', 'patchGround', 'imageGround', 'trimLogo']) check(k + ' is defined', typeof W[k] === 'function');
  if (['logoInk', 'patchGround', 'imageGround', 'trimLogo'].every(k => typeof W[k] === 'function')) {
    const view = (fn, mime, w, h) => W.trimLogo(pic(w || 160, h || 44, fn, mime));
    let v = await view(bars([255, 255, 255]));
    check('white mark: as it is on black, black ink on white', tones(v.onDark.src) === '255,255,255' && tones(v.onLight.src) === '0,0,0', tones(v.onLight.src));
    check('white mark: the shape is unchanged, no plate', alphaOf(v.onLight.src) === alphaOf(v.src) && !v.onLight.plate && !v.onDark.plate);
    check('white mark: no header variant, the header shows it as on black', !v.onHeader && (typeof W.pickedLogo !== 'function' || W.pickedLogo(v.for, v).header === v.onDark));
    check('white mark: still trimmed (TASK-089)', v.src === v.onDark.src && Math.abs(v.aspect - 118 / 24) < 0.1, String(v.aspect));
    v = await view(bars([8, 8, 10]));
    check('black mark: white ink on black, as it is on white', tones(v.onDark.src) === '255,255,255' && v.onLight.src === v.src);
    v = await view(bars([189, 149, 104]));
    check('a one-colour gold mark is never recoloured', v.onDark.src === v.src && v.onLight.src === v.src && !v.onDark.plate && !v.onLight.plate);
    v = await view(bars([255, 255, 255], [200, 30, 40]));
    check('white and red: not recoloured, a plate on white only', v.onLight.src === v.src && v.onLight.plate === true && v.onDark.src === v.src && v.onDark.plate === false);
    // a white mark with a Centricity-gold accent (TASK-114): the white part takes black ink on white, the gold stays, no plate
    v = await view(bars([255, 255, 255], [189, 149, 104]));
    check('white and gold: black and gold on white, as it is on black, no plate', tones(v.onLight.src) === '0,0,0 189,149,104' && v.onDark.src === v.src && !v.onLight.plate && !v.onDark.plate, tones(v.onLight.src));
    check('white and gold: the shape is unchanged', alphaOf(v.onLight.src) === alphaOf(v.src));
    check('white and gold: all white in the page header (it runs black to gold)', v.onHeader && tones(v.onHeader.src) === '255,255,255' && !v.onHeader.plate &&
      typeof W.pickedLogo === 'function' && W.pickedLogo(v.for, v).header === v.onHeader);
    v = await view(bars([8, 8, 10], [200, 160, 110]));
    check('black and gold: white and gold on black, as it is on white', tones(v.onDark.src) === '200,160,110 255,255,255' && v.onLight.src === v.src && !v.onDark.plate);
    v = await view((x, y) => (x === 23 && y === 12 ? [200, 30, 40, 255] : bars([255, 255, 255], [189, 149, 104])(x, y)));
    check('white and gold with one red pixel: not recoloured (any other colour keeps D119)', v.onLight.src === v.src && v.onLight.plate === true);
    v = await view(bars([16, 24, 60]));
    check('navy: not recoloured, a plate on black only', v.onDark.src === v.src && v.onDark.plate === true && v.onLight.plate === false);
    v = await view(bars([255, 255, 255], [0, 0, 0]));
    check('black and white together: not recoloured', v.onDark.src === v.src && v.onLight.src === v.src);
    v = await view(bars([255, 255, 255], [188, 188, 188]));
    check('white on pale grey: two tones, not flattened into one; a plate on white', v.onLight.src === v.src && v.onLight.plate === true && v.onDark.plate === false);
    v = await view((x, y) => (x % 5 === 0 ? [20, 20, 20, 255] : [255, 255, 255, 255]), 'jpeg');
    check('an opaque picture brings its own ground: unchanged, no plate', v.onDark.src === v.src && v.onLight.src === v.src && !v.onDark.plate && !v.onLight.plate);
    v = await view((x, y) => (y === 20 && x > 40 && x < 100 ? [20, 20, 20, 255] : [255, 255, 255, 255]), 'jpeg');
    check('an opaque white card with thin lettering on a white slide: no plate around it', v.onLight.src === v.src && !v.onLight.plate);
    v = await view(() => [255, 255, 255, 255]);
    check('a solid white picture is not turned into a black block', v.onLight.src === v.src);
    // filled badges: a 100 x 100 disc, with lettering or with letters cut out
    const disc = (rgb, inner) => (x, y) => { const d = Math.hypot(x - 49.5, y - 49.5); if (d > 50) return [0, 0, 0, 0]; return inner(x, y) || [...rgb, 255]; };
    const letter = (w, px) => (x, y) => (y >= 45 && y < 45 + w && x >= 30 && x < 70 ? px : null);
    v = await view(disc([255, 255, 255], letter(2, [0, 0, 0, 255])), 'png', 100, 100);
    check('white badge with thin black lettering (1%): never flattened, the lettering is kept', v.onLight.src === v.src && v.onDark.src === v.src && tones(v.onLight.src) === '0,0,0 255,255,255');
    check('white badge with thin black lettering: a plate on white, none on black', v.onLight.plate === true && v.onDark.plate === false);
    v = await view(disc([16, 24, 64], letter(10, [0, 0, 0, 0])), 'png', 100, 100);
    check('navy badge with cut-out letters: not recoloured, a white plate on black, none on white', v.onDark.src === v.src && v.onDark.plate === true && v.onLight.plate === false);
    v = await view(disc([255, 255, 255], letter(10, [0, 0, 0, 0])), 'png', 100, 100);
    check('white badge with cut-out letters: one tone, so black ink on white with the letters still cut out', tones(v.onLight.src) === '0,0,0' && alphaOf(v.onLight.src) === alphaOf(v.src));
    v = await view(disc([16, 24, 64], letter(20, [255, 255, 255, 255])), 'png', 100, 100);
    check('navy badge with white lettering shows on both: no plate', !v.onDark.plate && !v.onLight.plate && v.onDark.src === v.src);
    const dot = px => view((x, y) => (x === 23 && y === 12 ? px : bars([255, 255, 255])(x, y)));
    v = await dot([240, 190, 200, 255]);
    check('a white mark with one solid pink pixel is not recoloured', v.onLight.src === v.src && v.onLight.plate === true);
    v = await dot([120, 120, 120, 255]);
    check('a white mark with one solid grey pixel is not recoloured', v.onLight.src === v.src);
    v = await view((x, y) => (x === 21 && y >= 10 && y < 14 ? [90, 90, 90, 60] : bars([255, 255, 255])(x, y)));
    check('a few faint edge pixels of another tone do not stop the black ink', tones(v.onLight.src) === '0,0,0');
    v = await view((x, y) => { const p = bars([255, 255, 255])(x, y); return p[3] || !(x >= 20 && x < 140 && y >= 10 && y < 36 && x % 3 === 0) ? p : [0, 0, 0, 60]; });
    check('a soft black shadow does: not recoloured', v.onLight.src === v.src && v.onDark.src === v.src);
    v = await view((x, y) => (x >= 20 && x < 140 && y >= 10 && y < 34 && x % 3 === 2 ? [255, 255, 255, 60] : [0, 0, 0, 0]));
    check('a mark with no solid pixel is left alone', v.onLight.src === v.src);

    // what the App takes from it
    if (typeof W.pickedLogo === 'function') {
      const A = pic(160, 44, bars([0, 0, 0])), B = pic(160, 44, bars([255, 255, 255])), vA = await W.trimLogo(A);
      check('trimLogo says which source it measured', vA.for === A);
      let p = W.pickedLogo(A, vA);
      check('header: a black upload is drawn white', p.view === vA && p.src === vA.src && p.aspect === vA.aspect && tones(p.header.src) === '255,255,255');
      p = W.pickedLogo(B, vA);
      check("header after a switch: the new logo, never the previous one's mark", p.view === null && p.src === B && p.aspect === null && p.header.src === B && p.header.plate === false);
      p = W.pickedLogo(B, null);
      check('header before anything is measured: the raw logo', p.src === B && p.header.src === B);
    } else check('pickedLogo is defined', false);
    v = await view(bars([255, 255, 255]), 'svg+xml');
    check('a white SVG: its own source on black, black ink on white', /svg/.test(v.onDark.src) && v.onDark.src === v.src && tones(v.onLight.src) === '0,0,0');
    v = await W.trimLogo('data:image/png;test,none');
    check('an unreadable logo comes back as it is', v.src === 'data:image/png;test,none' && v.aspect === null && !v.onLight);

    const box = { x: 10.10, y: 0.22, w: 2.02, h: 0.44 };
    check('imageGround: a black header band is dark', await W.imageGround(pic(400, 225, (x, y) => (y < 27 ? [0, 0, 0, 255] : [255, 255, 255, 255])), box, 13.333, 7.5) === 'dark');
    check('imageGround: white artwork is light', await W.imageGround(pic(400, 225, (x, y) => (y > 200 ? [0, 0, 0, 255] : [255, 255, 255, 255])), box, 13.333, 7.5) === 'light');
    check('imageGround: an unreadable image is null', await W.imageGround('data:image/png;test,none', box, 13.333, 7.5) === null);
  }

  // ---- 3. the deck: one logo per slide, in the ink its ground needs, in one place (TASK-104) ----
  // Every slide but the Thank You and the Market Update stand-ins (TASK-108: the logo stamped on the slide, marked) takes its logo from a slide master (CTY_BAND, CTY_DARK, CTY_LIGHT, CTY_DIVIDER) in the
  // header box; an image slide carries its picture as the slide background. drawnOf lists what a slide shows in drawing
  // order: its master's objects first, then its own.
  class Slide { constructor() { this.items = []; } addText(t, o) { this.items.push({ type: 'text', t, o }); } addTable(r, o) { this.items.push({ type: 'table', r, o }); }
    addShape(k, o) { this.items.push({ type: 'shape', k, o }); } addImage(o) { this.items.push({ type: 'image', o }); } addChart(k, d, o) { this.items.push({ type: 'chart', o }); } }
  class Pptx { constructor() { this.slides = []; this.masters = {}; this.ChartType = { bar: 'bar', doughnut: 'doughnut', pie: 'pie', line: 'line' }; Pptx.last = this; }
    defineLayout() {} defineSlideMaster(m) { this.masters[m.title] = m; }
    addSlide(o) { const s = new Slide(); s.master = o && o.masterName; s.pptx = this; this.slides.push(s); return s; }
    writeFile() { Pptx.saved = (Pptx.saved || 0) + 1; return Promise.resolve('ok'); } write() { return Promise.resolve(''); } }
  W.PptxGenJS = Pptx;
  H.buildOverlapPng = () => null;
  const HB = { x: 11.21, y: 0.22, w: 2.02, h: 0.44 }, CB = { x: 8.47, y: 4.33, w: 4.06, h: 0.89 };
  // a Market Update stand-in (TASK-108): the plain layout, its picture as the background, the logo on the slide marked MARK
  const MARK = EX._mk && EX._mk.MARKET_MARK;
  const standIn = s => !!MARK && !s.master && s.items.some(i => i.type === 'image' && i.o.altText === MARK);
  const inBox = (o, b) => o.x >= b.x - 1e-6 && o.y >= b.y - 1e-6 && o.x + o.w <= b.x + b.w + 1e-6 && o.y + o.h <= b.y + b.h + 1e-6;
  const drawnOf = s => [...(((s.master && s.pptx.masters[s.master]) || {}).objects || [])
    .map(x => x.image ? { type: 'image', o: x.image, from: 'master' } : { type: 'shape', k: x.rect ? 'rect' : '?', o: x.rect || {}, from: 'master' }), ...s.items];
  const pictureOf = s => (s.background && s.background.data) || ((s.items.find(i => i.type === 'image' && i.o.w > 13) || {}).o || {}).data || null;
  function kindOf(s) {
    const bg = s.background && s.background.data;
    if (bg) return [ES.marketDivider, ES.portfolioDivider, ES.annexureDivider].includes(bg) ? 'divider' : 'band';
    const full = s.items.find(i => i.type === 'image' && i.o.w > 13);
    if (full) return full.o.data === ES.thankyou ? 'closing' : 'band';
    return s.items.some(i => i.type === 'shape' && i.k === 'ellipse') ? 'divider' : 'band';
  }
  const fund = W.MASTER.find(f => f.product_class === 'Mutual Fund' && f.asset_class === 'Equity' && f.r1y != null);
  const DARK = 'data:image/png;base64,DARKGROUND', LIGHT = 'data:image/png;base64,LIGHTGROUND';
  const deck = async (viewOf, only) => {
    W.__SELECTED_LOGO = DARK; W.__SELECTED_LOGO_ASPECT = 4.87; W.__SELECTED_LOGO_VIEW = viewOf;
    await (only ? EX.exportTabSlide(only, [{ fund, pct: 100 }], 100, 'Cr') : EX.exportPpt([{ fund, pct: 100 }], 100, 'Cr'));
    return Pptx.last.slides;
  };
  // the export on its own: no view yet, or a view left over from another logo
  if (typeof W.trimLogo === 'function' && typeof W.logoInk === 'function') {
    const NEW = pic(160, 44, bars([255, 255, 255])), OLD = pic(160, 44, bars([255, 255, 255], [200, 30, 40])), vOld = await W.trimLogo(OLD);
    const inksOf = async (viewNow, what) => {
      W.__SELECTED_LOGO = NEW; W.__SELECTED_LOGO_ASPECT = null; W.__SELECTED_LOGO_VIEW = viewNow;
      await EX.exportPpt([{ fund, pct: 100 }], 100, 'Cr');
      const bad = [];
      Pptx.last.slides.forEach((s, i) => {
        const l = drawnOf(s).filter(it => it.type === 'image' && PIC.has(it.o.data)), k = kindOf(s);
        if (l.length !== 1 || tones(l[0].o.data) !== (k === 'band' ? '255,255,255' : '0,0,0') || Math.abs(l[0].o.w / l[0].o.h - 118 / 24) > 0.1) bad.push(`slide ${i + 1} (${k}) ${l.length} ${l[0] && tones(l[0].o.data)}`);
      });
      check('export ' + what, bad.length === 0 && Pptx.last.slides.length > 15, bad.slice(0, 3).join(' | '));
    };
    await inksOf(null, 'before the header has measured the logo: measures it itself');
    await inksOf(vOld, "with the previous logo's view left over: uses the picked logo");
    await inksOf({ for: NEW, src: NEW, aspect: 160 / 44 }, 'with a view that lacks the inks: measures it again');
  }
  W.document.createElement = createElement; W.Image = undefined;
  const plain = { src: DARK, aspect: 4.87, onDark: { src: DARK, plate: false }, onLight: { src: LIGHT, plate: false } };
  const logos = s => drawnOf(s).filter(i => i.type === 'image' && [DARK, LIGHT].includes(i.o.data));
  // a divider's vertical line starts below the logo: the native one is drawn from there, an image divider's is masked
  // white from the top down to there by CTY_DIVIDER, under the logo
  const lineBelow = (s, l) => {
    const bottom = l.y + l.h;
    if (!s.background) {
      const line = s.items.find(i => i.type === 'shape' && i.k === 'rect' && i.o.x > 12.3 && i.o.x < 12.41 && i.o.w < 0.1);
      return !!line && line.o.y >= bottom && line.o.fill.color === '000000' && Math.abs(line.o.y + line.o.h - 6.60) < 1e-6;
    }
    const d = drawnOf(s), at = d.findIndex(i => i.type === 'image' && i.o === l);
    const mask = d.findIndex(i => i.type === 'shape' && i.k === 'rect' && i.from === 'master' && i.o.fill.color === 'FFFFFF' && i.o.x <= 12.31 && i.o.x + i.o.w >= 12.40 && i.o.y <= 0 && i.o.y + i.o.h >= bottom);
    return s.master === 'CTY_DIVIDER' && mask >= 0 && mask < at;
  };
  const audit = (slides, label) => {
    const bad = [], count = { band: 0, divider: 0, closing: 0 };
    slides.forEach((s, i) => {
      const k = kindOf(s), l = logos(s); count[k]++;
      if (l.length !== 1) bad.push(`slide ${i + 1} (${k}): ${l.length} logos`);
      else if (l[0].o.data !== (k === 'band' ? DARK : LIGHT)) bad.push(`slide ${i + 1} (${k}): the wrong ink`);
      else if (k !== 'closing' && !((l[0].from === 'master' || (standIn(s) && l[0].o.altText === MARK)) && inBox(l[0].o, HB) && Math.abs(l[0].o.x + l[0].o.w - HB.x - HB.w) < 1e-6)) bad.push(`slide ${i + 1} (${k}): not right-aligned in the header box of a master or of a stand-in`);
      else if (k === 'closing' && (l[0].from === 'master' || !inBox(l[0].o, CB))) bad.push(`slide ${i + 1}: the closing logo left its own slot`);
      else if (k === 'divider' && !lineBelow(s, l[0].o)) bad.push(`slide ${i + 1}: the divider's vertical line runs through the logo`);
      else if (Math.abs(l[0].o.w / l[0].o.h - 4.87) > 0.01) bad.push(`slide ${i + 1}: stretched`);
      const pic0 = s.background && s.background.data;
      if (pic0 && !(/\.(png|jpg)$/.test(s.background.path) && (/^data:image\/jpe?g/.test(pic0) ? /\.jpg$/ : /\.png$/).test(s.background.path))) bad.push(`slide ${i + 1}: background named ${s.background.path}`);
      if (pic0 && s.items.some(it => it.type === 'image' && !(standIn(s) && it.o.altText === MARK))) bad.push(`slide ${i + 1}: a picture on an image slide besides its background`);
    });
    check(label, bad.length === 0, bad.slice(0, 4).join(' | '));
    return count;
  };
  const c = audit(await deck(plain), 'deck: one logo on every slide, in the header box of a master but on the closing slide, white on black, black on white');
  check('deck: the cover, the three dividers and the closing slide were seen', c.divider === 4 && c.closing === 1 && c.band >= 10, JSON.stringify(c));
  check('deck: the image slides carry their picture as the background', Pptx.last.slides.filter(s => s.background).length === 3 + (ES.market || []).length + (ES.disclaimer ? 1 : 0));
  check('deck: the four masters, the logo drawn once in each', ['CTY_BAND', 'CTY_DARK', 'CTY_LIGHT', 'CTY_DIVIDER'].every(n => Pptx.last.masters[n] &&
    Pptx.last.masters[n].objects.filter(x => x.image).length === 1));
  {
    Pptx.saved = 0;
    const s = await deck(plain), st = s.filter(standIn);
    check('deck with the desk slides stored: each market slide is a marked stand-in, its picture as the background and one picture on it',
      !!ES.marketDeck && st.length === (ES.market || []).length && st.length > 0 && st.every((x, i) => x.background.data === ES.market[i] && x.items.filter(it => it.type === 'image').length === 1));
    check('deck: no zip engine here, so the stand-in deck is saved once through writeFile', Pptx.saved === 1, String(Pptx.saved));
    const md = ES.marketDeck; delete ES.marketDeck;
    const s2 = await deck(plain), pics = s2.filter(x => x.background && (ES.market || []).includes(x.background.data));
    ES.marketDeck = md;
    check('deck without the desk slides: the market pictures on the CTY masters as before, no stand-in', !s2.some(standIn) && pics.length === (ES.market || []).length && pics.every(x => /^CTY_/.test(x.master)));
  }
  audit(await deck(plain, 'perf'), 'a single-tab export: white on the black band of CTY_BAND');
  check('a single-tab export has no stand-in', !Pptx.last.slides.some(standIn));
  check('a single-tab export defines the masters too', ['CTY_BAND', 'CTY_DARK', 'CTY_LIGHT', 'CTY_DIVIDER'].every(n => Pptx.last.masters[n]));
  const keep = {}; for (const k of Object.keys(ES)) { keep[k] = ES[k]; delete ES[k]; }
  const c2 = audit(await deck(plain), 'deck without the image slides: the native dividers take the same ink and place');
  check('native dividers were seen', c2.divider === 4 && c2.closing === 0, JSON.stringify(c2));
  Object.assign(ES, keep);

  // the measured ground wins over the known one
  if (typeof W.imageGround === 'function') {
    const own = W.imageGround;
    const asked = new Map();
    W.imageGround = async (d, box) => { asked.set(d, box); return d === ES.market[0] ? 'light' : d === ES.thankyou ? 'dark' : d === ES.portfolioDivider ? 'dark' : null; };
    const s = await deck(plain), slideOf = d => s.find(x => pictureOf(x) === d), of = d => logos(slideOf(d))[0].o.data;
    check('a market slide measured as white takes black ink, the others keep white', of(ES.market[0]) === LIGHT && of(ES.market[1]) === DARK);
    check('a closing slide measured as black takes white ink', of(ES.thankyou) === DARK);
    check('a divider measured as black takes white ink, without the mask', of(ES.portfolioDivider) === DARK && slideOf(ES.portfolioDivider).master === 'CTY_DARK');
    const off = [];
    for (const x of s) {
      const full = pictureOf(x), l = logos(x)[0]; if (!full) continue;
      const b = asked.get(full);
      if (!b || l.o.x < b.x - 1e-6 || l.o.x + l.o.w > b.x + b.w + 1e-6 || l.o.y < b.y - 1e-6 || l.o.y + l.o.h > b.y + b.h + 1e-6) off.push(s.indexOf(x) + 1);
    }
    check('every slide image is measured under the box its logo is put in', asked.size >= 6 && off.length === 0, asked.size + ' measured; slides ' + off.join());
    W.imageGround = own;
  }
  // a plate stands behind the mark, inside the logo box, in the other colour
  {
    const s = await deck({ src: DARK, aspect: 4.87, onDark: { src: DARK, plate: false }, onLight: { src: LIGHT, plate: true } });
    const bad = [];
    s.forEach((x, i) => {
      const d = drawnOf(x), at = d.findIndex(it => it.type === 'image' && it.o.data === LIGHT);
      if (at < 0) return;
      const p = d[at - 1], l = d[at].o;
      if (!(p && p.type === 'shape' && p.k === 'rect' && p.o.fill.color === '000000' && p.o.x < l.x && p.o.y < l.y && p.o.x + p.o.w > l.x + l.w && p.o.y + p.o.h > l.y + l.h)) bad.push(i + 1);
    });
    check('a plate is drawn behind the mark on every white slide', s.some(x => logos(x).some(it => it.o.data === LIGHT)) && bad.length === 0, 'slides ' + bad.join());
  }
  W.__SELECTED_LOGO = null; W.__SELECTED_LOGO_ASPECT = null; W.__SELECTED_LOGO_VIEW = null;
  console.log(`  ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.log('  FAIL ' + (e && e.stack || e)); process.exit(1); });
