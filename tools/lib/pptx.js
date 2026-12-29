// Minimal pptx reader: pulls slide XML out of the zip without a dependency.
const fs = require('fs'), path = require('path'), zlib = require('zlib');

// Sizes and offsets come from the central directory: an entry with a data descriptor has none in its local header. A file
// without a complete directory (a truncated download) is refused, never read as a deck with 0 slides (A28).
function entries(file) {
  const buf = fs.readFileSync(file), end = buf.lastIndexOf('PK\x05\x06', undefined, 'binary');
  const bad = why => { throw new Error(path.basename(file) + ' is not a complete .pptx (' + why + '): get the file again'); };
  if (end < 0 || end + 22 > buf.length || end + 22 + buf.readUInt16LE(end + 20) !== buf.length) bad('no zip directory at its end');
  const out = new Map(), count = buf.readUInt16LE(end + 10);
  let i = buf.readUInt32LE(end + 16);
  for (let n = 0; n < count; n++) {
    if (i + 46 > end || buf.readUInt32LE(i) !== 0x02014b50) bad('its zip directory is damaged');
    const nlen = buf.readUInt16LE(i + 28), elen = buf.readUInt16LE(i + 30), clen = buf.readUInt16LE(i + 32);
    out.set(buf.toString('utf8', i + 46, i + 46 + nlen), { method: buf.readUInt16LE(i + 10), size: buf.readUInt32LE(i + 20), off: buf.readUInt32LE(i + 42) });
    i += 46 + nlen + elen + clen;
  }
  const get = name => {
    const e = out.get(name);
    if (!e) throw new Error(path.basename(file) + ' has no part ' + name);
    const start = e.off + 30 + buf.readUInt16LE(e.off + 26) + buf.readUInt16LE(e.off + 28), raw = buf.slice(start, start + e.size);
    return e.method === 0 ? raw : zlib.inflateRawSync(raw);
  };
  return { names: [...out.keys()], get };
}

// Paragraph-aware text extraction: <a:p> is a line, <a:t> are its runs.
function slideText(xml) {
  const paras = [];
  const pre = xml.replace(/<a:br\s*\/>/g, '<a:t>\n</a:t>');
  for (const m of pre.matchAll(/<a:p\b[\s\S]*?<\/a:p>/g)) {
    let t = '';
    for (const r of m[0].matchAll(/<a:t>([\s\S]*?)<\/a:t>/g)) t += r[1];
    t = t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
         .replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(d)).replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
         .replace(/&amp;/g, '&').replace(/\u00a0/g, ' ');
    if (t.trim()) paras.push(t.replace(/[ \t]+/g, ' ').trim());
  }
  return paras;
}

// Table-aware: returns [[cell,...],...] per <a:tbl>
function slideTables(xml) {
  const tables = [];
  for (const tbl of xml.matchAll(/<a:tbl>[\s\S]*?<\/a:tbl>/g)) {
    const rows = [];
    for (const tr of tbl[0].matchAll(/<a:tr\b[\s\S]*?<\/a:tr>/g)) {
      const cells = [];
      for (const tc of tr[0].matchAll(/<a:tc\b[\s\S]*?<\/a:tc>/g)) cells.push(slideText(tc[0]).join(' | '));
      rows.push(cells);
    }
    if (rows.length) tables.push(rows);
  }
  return tables;
}

module.exports = { entries, slideText, slideTables };
