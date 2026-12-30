// Write site/Centricity_OnePagers.js: the one-pagers of the month's Investment Reckoner as editable slides, which the
// PowerPoint export attaches for the PMS, AIF, SIF, GIFT City and offshore funds in a proposal (TASK-124, D146).
//
//   node tools/build_onepagers.js --deck "<Monthly Investment Reckoner.pptx>" --month "December 2026" [--site <dir>] [--apply]
//
// A one-pager is a Reckoner slide whose title band starts with one of HEADS and names one fund. tools/onepagers_map.json
// joins the titles to the page's fund names: { "<title as printed, without the (Cat ..) part>": "<name in MASTER>" }.
// Nothing is guessed: a title that is not in the map, a mapped name that is not on the page and two slides for one fund
// each stop the run. A title mapped to null is a one-pager of a fund that is not on the page (listed, not carried).
// The slides go through buildMarketDeck (tools/update_market_slides.js): logo, slide number and notes removed, theme
// colours literal, charts with a small workbook of their plotted values, the same privacy checks.
// Exit codes: 0 = all gates passed; 1 = a gate failed (nothing written); 2 = usage error.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const XLSX = require('xlsx');
const { buildMarketDeck } = require('./update_market_slides.js');
const { evalPage } = require('./lib/page_guard.js');
const CFB = XLSX.CFB;

const HEADS = /^(Equity\s*[–-].*(PMS|AIF)|PE-VC Fund|Debt (PMS|AIF)\b.*|Hybrid\s*[–-]\s*SIF|Equity\s*[–-]\s*SIF|Long\s*-\s*Short AIF|Gift City\b.*bound|Offshore Fund)$/i;
const MAX_BYTES = 3 * 1024 * 1024;
const unesc = s => s.replace(/&(amp|lt|gt|quot|apos);/g, (m, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[e]));
const tidy = s => s.replace(/\s+/g, ' ').trim();
// "Mosaic Multiyield Fund Series II (Cat II AIF)" -> "Mosaic Multiyield Fund Series II"
const bare = s => tidy(s.replace(/\(\s*Cat\b[^)]*\)?\s*$/i, ''));

// The same zip with real compression (SheetJS's own barely compresses: 3.6 MB against 1.2 MB).
function rezip(buf) {
  const z = CFB.read(buf, { type: 'buffer' }), out = [], dir = [];
  let at = 0, n = 0;
  z.FullPaths.forEach((p, i) => {
    const e = z.FileIndex[i], name = Buffer.from(p.replace(/^[^/]*\//, ''));
    if (e.type !== 2 || !e.content || e.name.charCodeAt(0) === 1) return;
    const raw = Buffer.from(e.content), def = zlib.deflateRawSync(raw, { level: 9 }), h = Buffer.alloc(26);
    h.writeUInt16LE(20, 0); h.writeUInt16LE(8, 4); h.writeUInt16LE(0x21, 8);          // version, deflate, 1-Jan-1980
    h.writeUInt32LE(zlib.crc32(raw), 10); h.writeUInt32LE(def.length, 14); h.writeUInt32LE(raw.length, 18); h.writeUInt16LE(name.length, 22);
    const tail = Buffer.alloc(14); tail.writeUInt32LE(at, 10);
    out.push(Buffer.from('PK\x03\x04', 'latin1'), h, name, def);
    dir.push(Buffer.from('PK\x01\x02\x14\x00', 'latin1'), h, tail, name);
    at += 30 + name.length + def.length; n++;
  });
  const cd = Buffer.concat(dir), end = Buffer.alloc(22);
  end.write('PK\x05\x06', 0, 'latin1'); end.writeUInt16LE(n, 8); end.writeUInt16LE(n, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(at, 16);
  const zip = Buffer.concat(out.concat(cd, end)), back = CFB.read(zip, { type: 'buffer' });
  z.FullPaths.forEach((p, i) => { const e = z.FileIndex[i]; if (e.type === 2 && e.content && e.name.charCodeAt(0) !== 1 && Buffer.compare(Buffer.from(e.content), Buffer.from((CFB.find(back, '/' + p.replace(/^[^/]*\//, '')) || { content: [] }).content))) throw new Error('compression changed ' + p); });
  return zip;
}

// [{ no, head, title }] of every one-pager in the deck
function findOnePagers(buf) {
  const zip = CFB.read(buf, { type: 'buffer' }), txt = p => Buffer.from(CFB.find(zip, '/' + p).content).toString('utf8');
  const rel = {}; (txt('ppt/_rels/presentation.xml.rels').match(/<Relationship\b[^>]*>/g) || []).forEach(t => { rel[/Id="([^"]+)"/.exec(t)[1]] = /Target="([^"]+)"/.exec(t)[1]; });
  const ids = (/<p:sldIdLst>([\s\S]*?)<\/p:sldIdLst>/.exec(txt('ppt/presentation.xml'))[1].match(/r:id="[^"]+"/g) || []).map(t => t.slice(6, -1));
  const out = [];
  ids.forEach((id, i) => {
    for (const sp of txt('ppt/' + rel[id]).match(/<p:sp>[\s\S]*?<\/p:sp>/g) || []) {
      const off = /<a:off x="-?\d+" y="(-?\d+)"/.exec(sp);
      if (!off || +off[1] > 750000) continue;
      const lines = (sp.match(/<a:p>[\s\S]*?<\/a:p>|<a:p [\s\S]*?<\/a:p>/g) || [])
        .flatMap(p => p.replace(/<a:br\b[^>]*?(\/>|>[\s\S]*?<\/a:br>)/g, '<a:t>\n</a:t>').match(/<a:t>[^<]*/g)?.map(t => unesc(t.slice(5))).join('').split('\n') || []).map(tidy).filter(Boolean);
      const one = lines.length === 1 && /^(.*?\)|PE-VC Fund|Offshore Fund)\s+(.+)$/.exec(lines[0]);
      const [head, title] = one && HEADS.test(one[1]) ? [one[1], one[2]] : [lines[0], lines.slice(1).join(' ')];
      if (head && title && HEADS.test(head)) { out.push({ no: i + 1, head, title: bare(title) }); break; }
    }
  });
  return out;
}

// -> { js, lines[], problems[] }
function build(buf, month, map, master) {
  const lines = [], problems = [], funds = {}, pick = [], names = new Set(master.map(f => f.name.trim()));
  const pages = findOnePagers(buf);
  // "Buoyant Capital - Opportunities Strategy" is a PMS and an AIF: a key may start with the head's class and a colon
  const keyOf = p => { const cls = /SIF/i.test(p.head) ? 'SIF' : /PMS/i.test(p.head) ? 'PMS' : /AIF|PE-VC/i.test(p.head) ? 'AIF' : ''; return [cls + ': ' + p.title, p.title].find(k => k in map); };
  const usedKeys = new Set();
  pages.forEach(p => {
    const k = keyOf(p);
    if (!k) { problems.push(`slide ${p.no}: "${p.title}" (${p.head}) is not in tools/onepagers_map.json`); return; }
    usedKeys.add(k);
    if (map[k] === null) { lines.push(`slide ${p.no}: "${p.title}" is not a fund of the page: not carried`); return; }
    if (!names.has(map[k])) { problems.push(`slide ${p.no}: "${map[k]}" is not in MASTER`); return; }
    if (map[k] in funds) { problems.push(`two one-pagers for ${map[k]}: slides ${pick[funds[map[k]]]} and ${p.no}`); return; }
    funds[map[k]] = pick.length; pick.push(p.no);
  });
  if (!pages.length) problems.push('no one-pager found in the deck');
  Object.keys(map).filter(k => map[k] && !usedKeys.has(k)).forEach(k => lines.push(`no one-pager this month: ${k}`));
  const without = c => master.filter(f => f.product_class === c && !(f.name.trim() in funds)).map(f => f.name.trim());
  ['PMS', 'AIF', 'Hybrid SIF', 'Equity SIF', 'GIFT City', 'Offshore Funds'].forEach(c => { const w = without(c); if (w.length) lines.push(`${c} on the page without a one-pager (${w.length}): ${w.join('; ')}`); });
  if (problems.length) return { lines, problems };
  const r = buildMarketDeck(buf, { pick, ns: 'Op', maxBytes: 20 * MAX_BYTES }), bytes = rezip(r.bytes);
  if (bytes.length > MAX_BYTES) return { lines, problems: [`the package is ${Math.round(bytes.length / 1024)} KB, over the ${MAX_BYTES / 1024} KB limit`] };
  lines.push(...r.notes);
  const js = '// One-pagers of the Investment Reckoner, ' + month + ': written by tools/build_onepagers.js, never by hand. Loaded only when needed.\n'
    + 'window.ONE_PAGERS = ' + JSON.stringify({ month, funds, deck: bytes.toString('base64') }) + ';\n';
  return { js, lines, problems, funds, manifest: r.manifest };
}
module.exports = { findOnePagers, build };

if (require.main === module) {
  const USAGE = 'Usage: node tools/build_onepagers.js --deck "<Reckoner.pptx>" --month "December 2026" [--site <dir>] [--apply]';
  const usage = m => { console.error(m + '\n' + USAGE); process.exit(2); };
  const opt = {}, args = process.argv.slice(2);
  for (let i = 0; i < args.length; i++) if (args[i] === '--apply') opt.apply = true; else if (/^--(deck|month|site)$/.test(args[i]) && args[i + 1]) opt[args[i].slice(2)] = args[++i]; else usage('unknown argument: ' + args[i]);
  const site = opt.site || path.join(__dirname, '..', 'site'), out = path.join(site, 'Centricity_OnePagers.js');
  if (!opt.deck || !fs.existsSync(opt.deck)) usage('Reckoner not found: ' + opt.deck);
  if (!/^[A-Z][a-z]+ 20\d\d$/.test(opt.month || '')) usage('--month is required, as "December 2026"');
  if (!fs.existsSync(path.join(site, 'index.html'))) usage('no index.html in ' + site);
  let r;
  try { r = build(fs.readFileSync(opt.deck), opt.month, JSON.parse(fs.readFileSync(path.join(__dirname, 'onepagers_map.json'), 'utf8')), evalPage(fs.readFileSync(path.join(site, 'index.html'), 'utf8'), site).MASTER); }
  catch (e) { console.error('GATE FAILED: ' + e.message); process.exit(1); }
  r.lines.forEach(l => console.log('  ' + l));
  if (r.problems.length) { r.problems.forEach(p => console.error('GATE FAILED: ' + p)); process.exit(1); }
  console.log(`one-pagers: ${Object.keys(r.funds).length} funds, ${Math.round(r.js.length / 1024)} KB`);
  if (!opt.apply) { console.log('Dry run: nothing written. Add --apply to write ' + out); process.exit(0); }
  fs.writeFileSync(out, r.js);
  console.log('WRITTEN ' + out);
}
