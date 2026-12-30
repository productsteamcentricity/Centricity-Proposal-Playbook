// The holdings total of every scheme of an analytics workbook (KNOWN_ISSUES C147, C150), from the rows that the page's
// REFRESH.parseAnalytics counts: a scheme name, a "Holding(%)", not "Out". Used by merge_analytics.js and combine_analytics_parts.js.
//   header: the header row; rows: the rows below it; col: the index of "Scheme Name". Returns { ok, text } for the gate line.
const MAX_WITHOUT = 0.05;   // a new launch may be listed without a holding (Aug-2026: 12 of 1,341 schemes); more means a misread column
function holdingTotals(header, rows, col) {
  const H = Array.from(header || [], v => (v == null ? '' : String(v).trim())), HOLD = H.indexOf('Holding(%)'), INOUT = H.indexOf('In/Out');
  if (HOLD < 0) return { ok: false, text: 'the workbook has no "Holding(%)" column' };
  const schemes = new Set(), tot = new Map();
  for (const r of rows) {
    const name = r && r[col] != null ? String(r[col]).trim() : '';
    if (!name || /^Accord Fintech\b/i.test(name)) continue;
    schemes.add(name);
    if (r[HOLD] && r[INOUT] !== 'Out') tot.set(name, (tot.get(name) || 0) + Number(r[HOLD]));
  }
  const vals = [...tot.values()], none = [...schemes].filter(s => !tot.has(s));
  const bad = [...tot].filter(([, t]) => !(t >= 30 && t <= 130)).map(([s, t]) => `${s} ${t.toFixed(1)}%`);
  const few = !tot.size || none.length > schemes.size * MAX_WITHOUT;
  return { ok: !bad.length && !few, text: `${tot.size} of ${schemes.size} schemes` + (tot.size ? `; lowest ${Math.min(...vals).toFixed(2)}%, highest ${Math.max(...vals).toFixed(2)}%` : '') +
    (none.length ? `; without a holding (${none.length}): ${none.slice(0, 5).join(' | ')}` : '') + (bad.length ? '; outside: ' + bad.slice(0, 5).join(' | ') : '') };
}
module.exports = { holdingTotals };
