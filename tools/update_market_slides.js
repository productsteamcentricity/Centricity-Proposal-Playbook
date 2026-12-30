// Replace EXTRA_SLIDES.market with this month's rendered Market Update slides and, with --deck, store the desk's own
// slides as EXTRA_SLIDES.marketDeck so the exported PowerPoint carries them as editable slides (TASK-108, D135).
// The dividers, the disclaimer and the thank-you slide are left untouched, and so is every byte of
// Centricity_ExtraSlides.js outside the EXTRA_SLIDES literal; gates re-read the result to prove it.
//
//   node tools/update_market_slides.js --slides <dir of slide1..N.jpg> [--deck <desk.pptx>] [--js <Centricity_ExtraSlides.js>] [--apply]
//
// Every slide must be 2001 x 1125, the size every image in EXTRA_SLIDES uses (the PowerPoint
// export call is in update_closing_slides.js). The pictures stay: they are the deck's fallback and give the logo its ink.
// --deck builds a small zip from the desk's deck (buildMarketDeck below); without --deck a stored marketDeck is
// removed, so the pictures and the native slides always come from the same deck. Exit codes: 0 = all gates passed;
// 1 = a gate failed or the deck holds something the page cannot carry (nothing written); 2 = usage error.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const XLSX = require('xlsx');
const B = require('./lib/blocklib');
const CFB = XLSX.CFB;

// ---------------------------------------------------------------------------------------------------------------
// buildMarketDeck(buffer of the desk's .pptx) -> { bytes, manifest, notes[], alts[] }; throws Error('...') when the
// deck holds something the export cannot carry faithfully (the caller exits 1 and writes nothing).
// Per slide: the slide-number placeholder and the corner logo (a picture whose bytes and place repeat on two or more
// slides) are removed, hidden and off-slide shapes are dropped (printed), notes are not carried, theme colours and
// theme fonts become literal values of the desk's theme, the slide gets its layout's or master's plain background,
// every relationship id is renamed (mk1, mk2, ...) and every part goes into a market-only name space. Per chart: the
// desk theme as a theme override, its style parts, and a NEW small embedded workbook written from the chart's cached
// values: the desk's own workbooks (staff names, other sheets) and links to the desk's files are never carried.
// The manifest records the deck's SHA-256 and slide count, never its file name.
const RT = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
const CT = {
  chart: 'application/vnd.openxmlformats-officedocument.drawingml.chart+xml',
  style: 'application/vnd.ms-office.chartstyle+xml', colors: 'application/vnd.ms-office.chartcolorstyle+xml',
  override: 'application/vnd.openxmlformats-officedocument.themeOverride+xml'
};
const MEDIA = { png: 'image/png', jpeg: 'image/jpeg', jpg: 'image/jpeg', gif: 'image/gif', svg: 'image/svg+xml', emf: 'image/x-emf', wmf: 'image/x-wmf' };
const MAX_BYTES = 1024 * 1024;
const unesc = s => s.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (m, e) => e[0] === '#'
  ? String.fromCodePoint(/x/i.test(e[1]) ? parseInt(e.slice(2), 16) : +e.slice(1))
  : { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[e.toLowerCase()]);
const attrs = t => { const o = {}; t.replace(/([\w:]+)="([^"]*)"/g, (m, k, v) => { o[k] = v; return m; }); return o; };
// the top-level children of a part's shape tree, as [start, end) offsets
function children(x) {
  const t0 = x.indexOf('<p:spTree>'), out = [], re = /<(\/?)([\w:]+)\b[^>]*?(\/?)>/g;
  if (t0 < 0) return out;
  let depth = 0, start = -1, m;
  const g = /<\/p:grpSpPr>|<p:grpSpPr\s*\/>/g;
  g.lastIndex = t0;
  if (!g.exec(x)) return out;
  re.lastIndex = g.lastIndex;
  while ((m = re.exec(x))) {
    if (!m[1] && depth === 0) start = m.index;
    if (m[1]) depth--; else if (!m[3]) depth++;
    if (depth < 0) break;                                    // </p:spTree>
    if (depth === 0 && start >= 0) { out.push([start, re.lastIndex]); start = -1; }
  }
  return out;
}

// opt (tools/build_onepagers.js): pick = the 1-based slides to carry (default all), ns = the name space of the parts,
// maxBytes. manifest.slideFiles holds, per slide carried, the names of its own parts.
function buildMarketDeck(buf, opt = {}) {
  const NS = opt.ns || 'Mkt', LOW = opt.ns ? opt.ns.toLowerCase() : 'market';
  const zip = CFB.read(buf, { type: 'buffer' });
  const get = p => { const e = CFB.find(zip, '/' + p); if (!e || !e.content) throw new Error('part missing in the deck: ' + p); return Buffer.from(e.content); };
  const txt = p => get(p).toString('utf8');
  const relsOf = p => path.posix.join(path.posix.dirname(p), '_rels', path.posix.basename(p) + '.rels');
  const rels = p => { const e = CFB.find(zip, '/' + relsOf(p)); return e && e.content ? (Buffer.from(e.content).toString('utf8').match(/<Relationship\b[^>]*>/g) || []).map(attrs) : []; };
  const resolve = (base, t) => (t[0] === '/' ? t.slice(1) : path.posix.normalize(path.posix.join(path.posix.dirname(base), t)));
  const notes = [], alts = [];

  // the desk theme: colours through the master's colour map, fonts
  const pres = txt('ppt/presentation.xml'), pRels = rels('ppt/presentation.xml');
  const sz = attrs(/<p:sldSz\b[^>]*>/.exec(pres)[0]), SW = +sz.cx, SH = +sz.cy;
  // per master (a desk deck pasted together from several files has several): its theme's colours and fonts as literals
  const looks = {};
  function lookOf(masterP) {
    if (looks[masterP]) return looks[masterP];
    const master = txt(masterP), theme = txt(resolve(masterP, rels(masterP).find(r => /\/theme$/.test(r.Type)).Target)), clr = {};
    for (const k of ['dk1', 'lt1', 'dk2', 'lt2', 'accent1', 'accent2', 'accent3', 'accent4', 'accent5', 'accent6', 'hlink', 'folHlink']) {
      const m = new RegExp('<a:' + k + '>\\s*<a:(?:srgbClr val|sysClr val="\\w+" lastClr)="([0-9A-Fa-f]{6})"').exec(theme);
      if (!m) throw new Error('desk theme colour ' + k + ' not readable');
      clr[k] = m[1].toUpperCase();
    }
    const cmap = attrs(/<p:clrMap\b[^>]*>/.exec(master)[0]);
    const font = { mj: /<a:majorFont>\s*<a:latin typeface="([^"]*)"/.exec(theme)[1], mn: /<a:minorFont>\s*<a:latin typeface="([^"]*)"/.exec(theme)[1] };
    const bake = (x, where) => x
      .replace(/<a:schemeClr val="(\w+)"(\s*\/?)>/g, (m, v, sl) => { const c = clr[cmap[v] || v]; if (!c) throw new Error(where + ': theme colour "' + v + '" cannot be made literal'); return '<a:srgbClr val="' + c + '"' + sl + '>'; })
      .replace(/<\/a:schemeClr>/g, '</a:srgbClr>')
      .replace(/typeface="\+(mj|mn)-lt"/g, (m, k) => 'typeface="' + font[k] + '"');
    const themeOverride = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<a:themeOverride xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">'
      + ['clrScheme', 'fontScheme', 'fmtScheme'].map(k => new RegExp('<a:' + k + '\\b[\\s\\S]*?</a:' + k + '>').exec(theme)[0]).join('') + '</a:themeOverride>';
    // a reference to the theme's first background fill is that fill when the fill is plain (<a:schemeClr val="phClr"/>)
    const first = (/<a:bgFillStyleLst>\s*(<a:[\s\S]*?<\/a:solidFill>)/.exec(theme) || [])[1];
    const plainBg = /^<a:solidFill>\s*<a:schemeClr val="phClr"\s*\/>\s*<\/a:solidFill>$/.test(first || '');
    notes.push(`desk theme: accent1 ${clr.accent1}, text ${clr[cmap.tx1 || 'dk1']}, fonts ${font.mj} / ${font.mn}`);
    return looks[masterP] = { master, bake, themeOverride, plainBg };
  }

  const order = ((/<p:sldIdLst>([\s\S]*?)<\/p:sldIdLst>/.exec(pres) || ['', ''])[1].match(/<p:sldId\b[^>]*>/g) || [])
    .map(t => resolve('ppt/presentation.xml', pRels.find(r => r.Id === attrs(t)['r:id']).Target));
  if (!order.length) throw new Error('the deck has no slides');
  const pick = (opt.pick || order.map((_, i) => i + 1)).map(n => { if (!order[n - 1]) throw new Error('the deck has no slide ' + n); return n; });
  // the corner logo: a picture whose bytes and place repeat on two or more slides
  const picsOf = sp => (txt(sp).match(/<p:pic>[\s\S]*?<\/p:pic>/g) || []).map(x => {
    const id = (/r:embed="([^"]+)"/.exec(x) || [])[1], r = rels(sp).find(q => q.Id === id);
    const h = r && r.TargetMode !== 'External' ? crypto.createHash('sha256').update(get(resolve(sp, r.Target))).digest('hex') : 'none';
    return { x, key: h + '|' + (/<a:off[^>]*\/>\s*<a:ext[^>]*\/>/.exec(x) || [''])[0] };
  });
  const seen = {};
  order.forEach(sp => new Set(picsOf(sp).map(p => p.key)).forEach(k => { seen[k] = (seen[k] || 0) + 1; }));
  // one-pagers: another copy of the logo, a hair off the others' place, is a picture centred inside a common logo's place
  const boxOf = t => { const q = /x="(-?\d+)" y="(-?\d+)"[\s\S]*?cx="(\d+)" cy="(\d+)"/.exec(t); return q && q.slice(1).map(Number); };
  const logoBoxes = opt.ns ? Object.keys(seen).filter(k => seen[k] >= 5).map(k => boxOf(k.split('|')[1])).filter(Boolean) : [];
  const isLogo = p => { const b = boxOf(p.key.split('|')[1]);
    return seen[p.key] >= 2 || !!b && logoBoxes.some(l => b[0] + b[2] / 2 > l[0] && b[0] + b[2] / 2 < l[0] + l[2] && b[1] + b[3] / 2 > l[1] && b[1] + b[3] / 2 < l[1] + l[3]); };

  const out = { version: 1, sha256: crypto.createHash('sha256').update(buf).digest('hex'), slides: pick.length, slideParts: [], parts: [], defaults: {} };
  if (opt.pick) out.slideFiles = [];
  const files = [];
  const add = (name, type, data) => { files.push([name, Buffer.isBuffer(data) ? data : Buffer.from(data)]); if (type) out.parts.push([name, type]); };
  const relXml = l => '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
    + l.map(r => `<Relationship Id="${r.Id}" Type="${r.Type}" Target="${r.Target}"/>`).join('') + '</Relationships>';
  let nChart = 0, nMedia = 0;
  const removed = { logos: 0, slideNumbers: 0, hidden: [], offSlide: [] };

  // a new embedded workbook from the chart's cached values: every c:f range gets its cache written back at its address
  const REF = /^(?:'((?:[^']|'')+)'|([^!']+))!\$?([A-Z]+)\$?(\d+)(?::\$?([A-Z]+)\$?(\d+))?$/;
  function workbookFor(cx, label) {
    if (/<c:(multiLvlStrRef|numLit|strLit)>/.test(cx)) throw new Error(label + ': literal or multi-level chart data is not handled');
    const wb = XLSX.utils.book_new(), sheets = {};
    for (const r of cx.match(/<c:(numRef|strRef)>[\s\S]*?<\/c:\1>/g) || []) {
      const f = /<c:f>([^<]*)<\/c:f>/.exec(r), m = f && REF.exec(unesc(f[1]));
      if (!m) throw new Error(label + ': chart range not readable: ' + (f ? f[1] : '(none)'));
      const sh = (m[1] || m[2]).replace(/''/g, "'"), c0 = XLSX.utils.decode_col(m[3]), r0 = +m[4] - 1, down = !m[5] || +m[6] !== +m[4];
      const ws = sheets[sh] = sheets[sh] || {}, fmt = (/<c:formatCode>([^<]*)<\/c:formatCode>/.exec(r) || [])[1];
      for (const pt of r.match(/<c:pt idx="\d+"[^>]*>[\s\S]*?<\/c:pt>/g) || []) {
        const i = +/idx="(\d+)"/.exec(pt)[1], v = unesc(/<c:v>([\s\S]*?)<\/c:v>/.exec(pt)[1]);
        const at = XLSX.utils.encode_cell(down ? { c: c0, r: r0 + i } : { c: c0 + i, r: r0 });
        ws[at] = /^<c:numRef>/.test(r) ? { t: 'n', v: +v, z: unesc((/formatCode="([^"]*)"/.exec(pt) || [])[1] || fmt || 'General') } : { t: 's', v };
      }
    }
    if (!Object.keys(sheets).length) sheets.Sheet1 = {};
    for (const [name, ws] of Object.entries(sheets)) {
      const k = Object.keys(ws).map(XLSX.utils.decode_cell);
      ws['!ref'] = k.length ? XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: Math.max(...k.map(q => q.r)), c: Math.max(...k.map(q => q.c)) } }) : 'A1';
      XLSX.utils.book_append_sheet(wb, ws, name);
    }
    return XLSX.write(wb, { bookType: 'xlsx', type: 'buffer', compression: true });
  }

  pick.forEach((no, si) => {
    const sp = order[no - 1], label = 'slide ' + no, from = files.length;
    let x = txt(sp);
    if (/<p:sld\b[^>]*\sshow="0"/.test(x)) throw new Error(label + ' is hidden in the desk deck: unhide or delete it');
    if (/<p:timing\b/.test(x)) throw new Error(label + ' has animations (p:timing): remove them in the desk deck');
    if (/<a:overrideClrMapping\b/.test(x)) throw new Error(label + ' overrides the colour mapping');
    // top-level shapes: the slide number, the corner logo, hidden ones and ones wholly off the slide go
    const logos = new Set(picsOf(sp).filter(isLogo).map(p => p.x));
    const kids = children(x);
    let last = kids.length ? kids[0][0] : x.length, y = x.slice(0, last);
    for (const [a, b] of kids) {
      const s = x.slice(a, b), name = unesc((/<p:cNvPr\b[^>]*name="([^"]*)"/.exec(s) || [])[1] || '?');
      const off = /<a:off x="(-?\d+)" y="(-?\d+)"\s*\/>\s*<a:ext cx="(\d+)" cy="(\d+)"/.exec(s);
      let drop = true;
      if (/<p:ph\b[^>]*type="sldNum"/.test(s)) removed.slideNumbers++;
      else if (logos.has(s)) removed.logos++;
      else if (/^<[\w:]+>\s*<[\w:]+>\s*<p:cNvPr\b[^>]*\shidden="1"/.test(s)) removed.hidden.push(`${label} "${name}"`);
      else if (off && (+off[1] >= SW || +off[2] >= SH || +off[1] + +off[3] <= 0 || +off[2] + +off[4] <= 0)) removed.offSlide.push(`${label} "${name}"`);
      else drop = false;
      y += x.slice(last, drop ? a : b);
      last = b;
    }
    x = y + x.slice(last);
    const ph = /<p:cNvPr\b[^>]*name="([^"]*)"(?:(?!<p:cNvPr\b)[\s\S])*?<p:ph\b/.exec(x);
    if (ph) throw new Error(label + ': placeholder "' + unesc(ph[1]) + '" takes its place from the desk layout: turn it into a text box');
    if (/\shidden="1"/.test(x)) throw new Error(label + ': a hidden shape inside a group: delete it in the desk deck');
    // background: the slide's own, else its layout's, else the master's; a picture or a theme reference there is refused
    const layP = resolve(sp, rels(sp).find(r => /\/slideLayout$/.test(r.Type)).Target), lay = txt(layP);
    const { master, bake, themeOverride, plainBg } = lookOf(resolve(layP, rels(layP).find(r => /\/slideMaster$/.test(r.Type)).Target));
    if (!/<p:bg>/.test(x)) {
      let bg = /<p:bg>[\s\S]*?<\/p:bg>/.exec(lay) || /<p:bg>[\s\S]*?<\/p:bg>/.exec(master);
      const ref = bg && plainBg && /<p:bgRef idx="1001">([\s\S]*?)<\/p:bgRef>/.exec(bg[0]);
      if (ref) bg = ['<p:bg><p:bgPr><a:solidFill>' + ref[1] + '</a:solidFill><a:effectLst/></p:bgPr></p:bg>'];
      if (bg && /r:embed|<p:bgRef\b/.test(bg[0])) throw new Error(label + ': the desk layout or master background is a picture or a theme reference');
      if (bg) x = x.replace(/<p:cSld(\s[^>]*)?>/, m => m + bg[0]);
    } else if (/<p:bgRef\b/.test(x)) throw new Error(label + ': its background is a theme reference');
    for (const [where, part] of [['layout', lay], ['master', master]]) {
      const extra = children(part).map(([a, b]) => part.slice(a, b)).filter(s => !/<p:ph\b/.test(s)).map(s => unesc((/name="([^"]*)"/.exec(s) || [])[1] || '?'));
      if (extra.length) notes.push(`${label}: desk ${where} shapes not carried: ${extra.join(', ')}`);
    }
    x = bake(x, label);
    if (opt.ns) x = x.replace(/(<p:cNvPr\b[^>]*?) descr="[^"]*"/g, '$1');
    (x.match(/<p:cNvPr\b[^>]*>/g) || []).forEach(t => { const a = attrs(t); if (a.descr || a.title) alts.push(`${label} "${unesc(a.name || '')}": ${unesc(a.descr || '')}${a.title ? ' / ' + unesc(a.title) : ''}`); });
    // relationships: every r: attribute, whatever its Id looks like
    const old = rels(sp), map = {}, keep = [];
    x = x.replace(/\br:([A-Za-z]+)="([^"]*)"/g, (m, kind, id) => {
      if (!map[id]) {
        const r = old.find(q => q.Id === id);
        if (!r) throw new Error(`${label}: r:${kind}="${id}" has no relationship`);
        if (/\/diagram/.test(r.Type) || /^(dm|lo|qs|cs)$/.test(kind)) throw new Error(label + ': SmartArt is not carried: convert it to shapes in the desk deck');
        if (r.TargetMode === 'External') throw new Error(`${label}: a link to an outside file or address (${r.Type.split('/').pop()}): remove it`);
        const tp = resolve(sp, r.Target), nid = map[id] = 'mk' + (keep.length + 1);
        if (r.Type === RT + 'chart') {
          const n = ++nChart, label2 = `${label} chart ${n}`;
          let cx = txt(tp);
          cx = cx.replace(/\br:([A-Za-z]+)="([^"]*)"/g, (m2, k2, id2, at) => {
            if (k2 !== 'id' || !cx.startsWith('<c:externalData', cx.lastIndexOf('<', at))) throw new Error(`${label2}: r:${k2} other than its data (pictures or drawings in a chart are not carried)`);
            return 'r:id="mkData"';
          });
          if (!/<c:externalData r:id="mkData"/.test(cx)) throw new Error(label2 + ': no c:externalData to point at its data');
          const crOut = [], own = rels(tp).find(q => /\/themeOverride$/.test(q.Type));   // a chart pasted with its own theme keeps it
          for (const q of rels(tp)) {
            const k = q.Type.split('/').pop();
            if (opt.ns && /^chart(Color)?Style$/.test(k)) continue;   // only used when somebody restyles the chart
            if (k === 'chartStyle' || k === 'chartColorStyle') {
              const f = (k === 'chartStyle' ? 'style' : 'colors') + NS + n + '.xml';
              add('ppt/charts/' + f, k === 'chartStyle' ? CT.style : CT.colors, get(resolve(tp, q.Target)));
              crOut.push({ Id: q.Id, Type: q.Type, Target: f });
            } else if (!/^(themeOverride|package|oleObject)$/.test(k)) throw new Error(`${label2}: relationship ${k} not handled`);
          }
          add(`ppt/theme/themeOverride${NS}${n}.xml`, CT.override, own ? get(resolve(tp, own.Target)) : themeOverride);
          crOut.push({ Id: 'mkTheme', Type: RT + 'themeOverride', Target: `../theme/themeOverride${NS}${n}.xml` });
          add(`ppt/embeddings/${opt.ns ? 'OnePager' : 'Market'}_Data${n}.xlsx`, null, workbookFor(cx, label2));
          crOut.push({ Id: 'mkData', Type: RT + 'package', Target: `../embeddings/${opt.ns ? 'OnePager' : 'Market'}_Data${n}.xlsx` });
          add(`ppt/charts/chart${NS}${n}.xml`, CT.chart, cx);
          add(`ppt/charts/_rels/chart${NS}${n}.xml.rels`, null, relXml(crOut));
          keep.push({ Id: nid, Type: r.Type, Target: `../charts/chart${NS}${n}.xml` });
        } else if (r.Type === RT + 'image') {
          const ext = path.posix.extname(tp).slice(1).toLowerCase(), n = ++nMedia;
          if (!MEDIA[ext]) throw new Error(`${label}: picture of type .${ext} not handled`);
          out.defaults[ext] = MEDIA[ext];
          add(`ppt/media/${LOW}${n}.${ext}`, null, get(tp));
          keep.push({ Id: nid, Type: r.Type, Target: `../media/${LOW}${n}.${ext}` });
        } else throw new Error(`${label}: relationship ${r.Type.split('/').pop()} not handled`);
      }
      return `r:${kind}="${map[id]}"`;
    });
    add(`${LOW}/slide${si + 1}.xml`, null, x);
    add(`${LOW}/slide${si + 1}.rels`, null, JSON.stringify(keep));
    if (opt.pick) out.slideFiles.push(files.slice(from).map(f => f[0]).filter(n => /^ppt\//.test(n)));
    out.slideParts.push([`${LOW}/slide${si + 1}.xml`, `${LOW}/slide${si + 1}.rels`]);
  });
  // what must never leave the desk: file paths, server or SharePoint addresses, e-mail addresses, web links
  const SAFE = /^https?:\/\/(schemas\.openxmlformats\.org|schemas\.microsoft\.com|purl\.org|www\.w3\.org)\//i;
  const BAD = /file:|sharepoint|[A-Za-z]:\\|\\\\[\w.-]+\\|[\w.+-]+@[\w-]+\.[\w.-]+/i;
  for (const [name, data] of files) {
    if (/\.(xlsx|png|jpe?g|gif|emf|wmf)$/i.test(name)) continue;
    const s = data.toString('utf8'), url = (s.match(/https?:\/\/[^\s"'<]+/gi) || []).find(u => !SAFE.test(u));
    const hit = BAD.exec(s), at = hit ? hit.index : url ? s.indexOf(url) : -1;
    if (at >= 0) throw new Error(`privacy: "${s.slice(Math.max(0, at - 20), at + 40).replace(/\s+/g, ' ')}" in ${name}`);
  }
  for (const [name, data] of files.filter(([n]) => /\.xlsx$/.test(n))) {
    const wb = XLSX.read(data, { type: 'buffer' });
    const bad = wb.SheetNames.flatMap(n => Object.values(wb.Sheets[n]).filter(c => c && c.t === 's').map(c => String(c.v))).find(v => BAD.test(v) || /https?:\/\//i.test(v));
    if (bad) throw new Error(`privacy: "${bad.slice(0, 60)}" in the chart data of ${name}`);
  }
  const pkg = CFB.utils.cfb_new();
  CFB.utils.cfb_add(pkg, '/manifest.json', Buffer.from(JSON.stringify(out)));
  files.forEach(([n, d]) => CFB.utils.cfb_add(pkg, '/' + n, d));
  const bytes = CFB.write(pkg, { fileType: 'zip', type: 'buffer', compression: true });
  const max = opt.maxBytes || MAX_BYTES;
  if (bytes.length > max) throw new Error(`the package is ${Math.round(bytes.length / 1024)} KB, over the ${max / 1024} KB limit`);
  notes.push(`removed: ${removed.logos} corner logo(s), ${removed.slideNumbers} slide number(s); hidden shapes dropped: ${removed.hidden.join(', ') || 'none'}; off-slide shapes dropped: ${removed.offSlide.join(', ') || 'none'}`);
  notes.push(`carried: ${pick.length} slides, ${nChart} charts (each with a new workbook of its plotted values only), ${nMedia} other pictures`);
  return { bytes, manifest: out, notes, alts };
}
module.exports = { buildMarketDeck };

// ---------------------------------------------------------------------------------------------------------------
function main() {
  const USAGE = 'Usage: node tools/update_market_slides.js --slides <dir> [--deck <desk.pptx>] [--js <Centricity_ExtraSlides.js>] [--apply]';
  const usage = msg => { if (msg) console.error(msg); console.error(USAGE); process.exit(2); };
  const argv = process.argv.slice(2);
  const opt = {};
  let APPLY = false;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--apply') { APPLY = true; continue; }
    if (a === '--slides' || a === '--js' || a === '--deck') {
      const v = argv[++i];
      if (v == null || v.startsWith('--')) usage('missing value for ' + a);
      opt[a] = v; continue;
    }
    usage(a.startsWith('--') ? 'unknown flag: ' + a : 'unexpected argument: ' + a);
  }
  const SLIDES = opt['--slides'], DECK = opt['--deck'];
  const JS = opt['--js'] || path.join(__dirname, '..', 'site', 'Centricity_ExtraSlides.js');
  if (!SLIDES) usage(DECK ? '*** --deck needs --slides: the pictures and the native slides come from the same deck' : null);
  if (!fs.existsSync(SLIDES)) usage('*** slides folder not found: ' + SLIDES);
  if (DECK && !fs.existsSync(DECK)) usage('*** desk deck not found: ' + DECK);
  if (!fs.existsSync(JS)) usage('*** sibling not found: ' + JS);

  const WANT_W = 2001, WANT_H = 1125;
  const PREFIX = 'window.EXTRA_SLIDES = ';

  const files = fs.readdirSync(SLIDES)
    .filter(f => /^slide\d+\.(jpe?g|png)$/i.test(f))
    .sort((a, b) => (+a.match(/\d+/)[0]) - (+b.match(/\d+/)[0]));
  if (!files.length) { console.error('*** no slideN.jpg files in ' + SLIDES); process.exit(1); }

  // JPEG/PNG dimensions, so a mis-exported slide cannot slip in silently.
  function dims(buf) {
    if (buf.length >= 24 && buf[0] === 0x89 && buf[1] === 0x50) return { type: 'png', w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
    if (buf[0] === 0xFF && buf[1] === 0xD8) {
      for (let j = 2; j < buf.length - 9;) {
        if (buf[j] !== 0xFF) { j++; continue; }
        const m = buf[j + 1];
        if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC)
          return { type: 'jpeg', h: buf.readUInt16BE(j + 5), w: buf.readUInt16BE(j + 7) };
        j += 2 + buf.readUInt16BE(j + 2);
      }
    }
    return { type: '?', w: 0, h: 0 };
  }

  // Read the literal itself (brace-matched JSON); the sibling is not executed.
  const src = fs.readFileSync(JS, 'utf8');
  const loc = B.locate(src, PREFIX);
  const ES = loc.value;
  if (!ES || !Array.isArray(ES.market)) { console.error('*** EXTRA_SLIDES.market not found'); process.exit(1); }

  const oldMarket = ES.market;
  const oldDims = oldMarket.length ? dims(Buffer.from(oldMarket[0].slice(oldMarket[0].indexOf(',') + 1), 'base64')) : { type: '-', w: 0, h: 0 };
  console.log(`current market slides : ${oldMarket.length}  (${oldDims.w}x${oldDims.h} ${oldDims.type})${ES.marketDeck ? ' + native slides (marketDeck)' : ''}`);

  const built = [];
  let bytes = 0, badDims = 0;
  for (const f of files) {
    const buf = fs.readFileSync(path.join(SLIDES, f));
    const d = dims(buf);
    const ok = d.type !== '?' && d.w === WANT_W && d.h === WANT_H;
    if (!ok) badDims++;
    console.log(`  ${f.padEnd(12)} ${d.type} ${d.w}x${d.h}  ${String(Math.round(buf.length / 1024)).padStart(4)} KB  ${ok ? '' : `*** not a ${WANT_W}x${WANT_H} JPEG/PNG`}`);
    built.push(`data:image/${d.type};base64,` + buf.toString('base64'));
    bytes += buf.length;
  }
  console.log(`new market slides     : ${built.length}  (${Math.round(bytes / 1024)} KB raw)`);

  // ---- the desk's own slides (--deck) ----
  let deck = null;
  if (DECK) {
    try { deck = buildMarketDeck(fs.readFileSync(DECK)); }
    catch (e) { console.error('\n*** the desk deck cannot be carried as native slides: ' + e.message + '\n*** nothing written; fix the desk deck, or run with --slides only (pictures)'); process.exit(1); }
    console.log(`\nnative slides         : ${deck.manifest.slides} from the deck (sha256 ${deck.manifest.sha256.slice(0, 12)}...), package ${Math.round(deck.bytes.length / 1024)} KB`);
    deck.notes.forEach(n => console.log('  ' + n));
    console.log('  alt text on the slides (read it: it travels with the deck):');
    (deck.alts.length ? deck.alts : ['(none)']).forEach(a => console.log('    ' + a));
  } else if (ES.marketDeck) {
    console.log('\n!!! WARN: no --deck: the stored native Market Update slides (marketDeck) will be REMOVED; the deck will carry pictures.');
    console.log('!!! WARN: pass --deck <the same desk .pptx> to keep them editable.');
  }

  // ---- splice, then re-read what would be written ----
  const next = Object.assign({}, ES, { market: built });          // key order kept: market stays in place
  delete next.marketDeck;
  if (deck) next.marketDeck = 'data:application/zip;base64,' + deck.bytes.toString('base64');
  const out = B.spliceBlocks(src, [{ prefix: PREFIX, value: next }]);
  const after = B.locate(out, PREFIX);
  const AV = after.value;

  // ---- gates ----
  let fail = false;
  const gate = (ok, msg) => { console.log(`GATE ${msg}: ${ok ? 'PASS' : '*** FAIL'}`); if (!ok) fail = true; };
  console.log(`\nGATE slide count ${oldMarket.length} -> ${built.length}${built.length === oldMarket.length ? '  (unchanged)' : '  *** CHANGED — confirm this is intended'}`);
  gate(badDims === 0, `every slide is ${WANT_W}x${WANT_H}${badDims ? ` (${badDims} of ${built.length} are not)` : ''}`);
  const small = built.filter(s => s.length < 5000).length;
  gate(small === 0, `no slide suspiciously small (< 5000 chars)${small ? ` (${small})` : ''}`);
  if (deck) gate(deck.manifest.slides === built.length, `native slides = pictures (${deck.manifest.slides} / ${built.length})`);
  const others = o => Object.keys(o).filter(k => k !== 'market' && k !== 'marketDeck');
  const keysSame = others(AV).join('\n') === others(ES).join('\n');
  const changedKeys = others(ES).filter(k => JSON.stringify(AV[k]) !== JSON.stringify(ES[k]));
  gate(keysSame && !changedKeys.length, `untouched keys byte-identical (${others(ES).join(', ')})${changedKeys.length ? ' — changed: ' + changedKeys.join(', ') : ''}${keysSame ? '' : ' — key set/order changed'}`);
  const marketOk = Array.isArray(AV.market) && AV.market.length === built.length && AV.market.every((s, i) => s === built[i]);
  gate(marketOk, `written market = the ${built.length} new slides`);
  gate(deck ? AV.marketDeck === next.marketDeck : !('marketDeck' in AV), deck ? 'written marketDeck = the new package' : 'no marketDeck (pictures only)');
  const outsideSame = out.slice(0, after.s) === src.slice(0, loc.s) && out.slice(after.e + 1) === src.slice(loc.e + 1);
  gate(outsideSame, 'bytes outside EXTRA_SLIDES unchanged');

  console.log(`\nfile ${src.length} -> ${out.length} bytes (${out.length > src.length ? '+' : ''}${Math.round((out.length - src.length) / 1024)} KB)`);

  if (!APPLY) { console.log(`\n[dry run] ${fail ? '*** a gate failed — an --apply would refuse' : 'pass --apply to write'}`); process.exit(fail ? 1 : 0); }
  if (fail) { console.error('\n*** a gate failed — refusing to write'); process.exit(1); }
  B.writeFilesAtomic([{ file: JS, content: out }]);
  console.log(`WROTE ${JS}`);
}
if (require.main === module) {
  try { main(); } catch (e) { console.error('*** ' + (e && e.message || e)); process.exit(1); }
}
