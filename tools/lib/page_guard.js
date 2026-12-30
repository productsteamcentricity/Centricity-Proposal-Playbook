// Does this page label absolute since-inception figures (D116)? The tools that store `si_abs: true` refuse to write into a page
// that would show such a figure unmarked. It runs the page's own code on a made-up fund; it is not a text match.
const fs = require('fs'), path = require('path'), vm = require('vm');

// index.html's inline blocks in a sandbox without the siblings and the UI (rebuild_directperf.js; bake_month.js has its own).
// With `dir` (the site folder) the siblings run too, in the page's order: MASTER as the browser has it.
function evalPage(html, dir) {
  const noop = () => {};
  const sb = { console: { log: noop, warn: noop, error: noop, info: noop }, setTimeout, clearTimeout,
    document: { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener: noop,
      createElement: () => ({ style: {}, appendChild: noop, setAttribute: noop }), head: { appendChild: noop }, body: { appendChild: noop } } };
  sb.window = {}; sb.globalThis = sb; sb.window.document = sb.document;
  vm.createContext(sb);
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html))) {
    const src = (/\bsrc\s*=\s*["']([^"']+)/.exec(m[1]) || [])[1];
    if (src && (!dir || /^https?:/i.test(src)) || /ReactDOM\.createRoot/.test(m[2])) continue;
    try { vm.runInContext(src ? fs.readFileSync(path.join(dir, src), 'utf8') : m[2], sb, { timeout: 120000 }); } catch (e) { /* the CDN globals are absent */ }
  }
  return sb.window;
}

// What is missing, as a list; empty = the page is ready.
function labelsAbsoluteSi(W) {
  const H = W.H || {}, out = [];
  if (typeof H.isAbsoluteSi !== 'function' || typeof H.toDirect !== 'function') return ['no H.isAbsoluteSi or H.toDirect'];
  const keep = W.DIRECT_PERF, n = '__probe__', fund = x => Object.assign({ name: n, product_class: 'Mutual Fund', si: 0.1 }, x);
  try {
    if (H.isAbsoluteSi(fund({ si_abs: true })) !== true || H.isAbsoluteSi(fund({})) !== false || H.isAbsoluteSi(fund({ si: null, si_abs: true })) !== false) out.push('H.isAbsoluteSi does not read the stored flag');
    W.DIRECT_PERF = { [n]: { si: 0.2, si_abs: true, inception: '2026-01-19' } };
    let d = H.toDirect(fund({ inception: '2026-08-17' }));
    if (!(d.si === 0.2 && H.isAbsoluteSi(d) && d.inception === '2026-01-19')) out.push('H.toDirect drops the Direct flag or launch date');
    W.DIRECT_PERF = { [n]: { si: 0.2 } };
    d = H.toDirect(fund({ si_abs: true }));
    if (H.isAbsoluteSi(d)) out.push('H.toDirect keeps a Regular flag on a Direct figure');
  } catch (e) { out.push(e.message); } finally { W.DIRECT_PERF = keep; }
  return out;
}

module.exports = { evalPage, labelsAbsoluteSi };
