// Regression test for TASK-092: the logo presets, the ink a logo takes on each surface, the plate behind a mark that
// may not be recoloured, and the logo's place on the divider slides. Runs site/index.html in a vm (as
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
check('OneDigital is the only preset', Object.keys(presets).join() === 'OneDigital', Object.keys(presets).join());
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
    check('white mark: still trimmed (TASK-089)', v.src === v.onDark.src && Math.abs(v.aspect - 118 / 24) < 0.1, String(v.aspect));
    v = await view(bars([8, 8, 10]));
    check('black mark: white ink on black, as it is on white', tones(v.onDark.src) === '255,255,255' && v.onLight.src === v.src);
    v = await view(bars([189, 149, 104]));
    check('a one-colour gold mark is never recoloured', v.onDark.src === v.src && v.onLight.src === v.src && !v.onDark.plate && !v.onLight.plate);
    v = await view(bars([255, 255, 255], [200, 30, 40]));
    check('white and red: not recoloured, a plate on white only', v.onLight.src === v.src && v.onLight.plate === true && v.onDark.src === v.src && v.onDark.plate === false);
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

  // ---- 3. the deck: one logo per slide, in the ink its ground needs ----
  class Slide { constructor() { this.items = []; } addText(t, o) { this.items.push({ type: 'text', t, o }); } addTable(r, o) { this.items.push({ type: 'table', r, o }); }
    addShape(k, o) { this.items.push({ type: 'shape', k, o }); } addImage(o) { this.items.push({ type: 'image', o }); } addChart(k, d, o) { this.items.push({ type: 'chart', o }); } }
  class Pptx { constructor() { this.slides = []; this.ChartType = { bar: 'bar', doughnut: 'doughnut', pie: 'pie', line: 'line' }; Pptx.last = this; }
    defineLayout() {} addSlide() { const s = new Slide(); this.slides.push(s); return s; } writeFile() { return Promise.resolve('ok'); } write() { return Promise.resolve(''); } }
  W.PptxGenJS = Pptx;
  H.buildOverlapPng = () => null;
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
        const l = s.items.filter(it => it.type === 'image' && PIC.has(it.o.data)), k = kindOf(s);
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
  const logos = s => s.items.filter(i => i.type === 'image' && [DARK, LIGHT].includes(i.o.data));
  function kindOf(s) {
    const full = s.items.find(i => i.type === 'image' && i.o.w > 13);
    if (full) return full.o.data === ES.thankyou ? 'closing' : [ES.marketDivider, ES.portfolioDivider, ES.annexureDivider].includes(full.o.data) ? 'divider' : 'band';
    return s.items.some(i => i.type === 'shape' && i.k === 'ellipse') ? 'divider' : 'band';
  }
  const audit = (slides, label) => {
    const bad = [], count = { band: 0, divider: 0, closing: 0 };
    slides.forEach((s, i) => {
      const k = kindOf(s), l = logos(s); count[k]++;
      if (l.length !== 1) bad.push(`slide ${i + 1} (${k}): ${l.length} logos`);
      else if (l[0].o.data !== (k === 'band' ? DARK : LIGHT)) bad.push(`slide ${i + 1} (${k}): the wrong ink`);
      else if (k === 'divider' && l[0].o.x < 12.41 && l[0].o.x + l[0].o.w > 12.30) bad.push(`slide ${i + 1}: the divider's vertical line runs through the logo`);
      else if (Math.abs(l[0].o.w / l[0].o.h - 4.87) > 0.01) bad.push(`slide ${i + 1}: stretched`);
    });
    check(label, bad.length === 0, bad.slice(0, 4).join(' | '));
    return count;
  };
  const c = audit(await deck(plain), 'deck: one logo on every slide, white on black bands, black on white slides');
  check('deck: the cover, the three dividers and the closing slide were seen', c.divider === 4 && c.closing === 1 && c.band >= 10, JSON.stringify(c));
  audit(await deck(plain, 'perf'), 'a single-tab export: white on the black band');
  const keep = {}; for (const k of Object.keys(ES)) { keep[k] = ES[k]; delete ES[k]; }
  const c2 = audit(await deck(plain), 'deck without the image slides: the native dividers take the same ink');
  check('native dividers were seen', c2.divider === 4 && c2.closing === 0, JSON.stringify(c2));
  Object.assign(ES, keep);

  // the measured ground wins over the known one
  if (typeof W.imageGround === 'function') {
    const own = W.imageGround;
    const asked = new Map();
    W.imageGround = async (d, box) => { asked.set(d, box); return d === ES.market[0] ? 'light' : d === ES.thankyou ? 'dark' : null; };
    const s = await deck(plain), of = d => logos(s.find(x => x.items.some(i => i.type === 'image' && i.o.data === d)))[0].o.data;
    check('a market slide measured as white takes black ink, the others keep white', of(ES.market[0]) === LIGHT && of(ES.market[1]) === DARK);
    check('a closing slide measured as black takes white ink', of(ES.thankyou) === DARK);
    const off = [];
    for (const x of s) {
      const full = x.items.find(i => i.type === 'image' && i.o.w > 13), l = logos(x)[0]; if (!full) continue;
      const b = asked.get(full.o.data);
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
      const at = x.items.findIndex(it => it.type === 'image' && it.o.data === LIGHT);
      if (at < 0) return;
      const p = x.items[at - 1], l = x.items[at].o;
      if (!(p && p.type === 'shape' && p.k === 'rect' && p.o.fill.color === '000000' && p.o.x < l.x && p.o.y < l.y && p.o.x + p.o.w > l.x + l.w && p.o.y + p.o.h > l.y + l.h)) bad.push(i + 1);
    });
    check('a plate is drawn behind the mark on every white slide', s.some(x => x.items.some(it => it.type === 'image' && it.o.data === LIGHT)) && bad.length === 0, 'slides ' + bad.join());
  }
  W.__SELECTED_LOGO = null; W.__SELECTED_LOGO_ASPECT = null; W.__SELECTED_LOGO_VIEW = null;
  console.log(`  ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.log('  FAIL ' + (e && e.stack || e)); process.exit(1); });
