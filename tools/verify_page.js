// Run index.html's scripts in document order inside a vm with a window/document shim, so the
// counts below are the real in-browser state including all five sibling mutations.
//   node tools/verify_page.js [site]     (default: the site/ folder next to tools/)
// Exits 1 when a hard check fails: a missing sibling, duplicate MASTER names, an index.html that
// does not end with </html>, a script error, a Centricity Select key missing from MASTER, or the SIF Direct store
// out of line (a key that is no SIF row; while in force a SIF row without an entry or a date other than DATA_DATES.sif;
// a SIF name in the inline DIRECT_PERF block; D130), a console.error while the page loads (a sibling catches its own exception
// and only logs it, A30), a top-10 Direct Equity by market cap that is not "Large Cap", DATA_DATES.sif without a date (A31),
// or a block below 95% of its BASELINE count (A23).
// Exits 2 when the folder has no index.html.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const DIR = process.argv[2] || path.join(__dirname, '..', 'site');
const HTML = path.join(DIR, 'index.html');
if (!fs.existsSync(HTML)) { console.error('*** page not found: ' + HTML); console.error('Usage: node tools/verify_page.js [site folder]'); process.exit(2); }
const html = fs.readFileSync(HTML, 'utf8');

const noop = () => {};
const el = () => new Proxy({ style: {}, classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
  appendChild: noop, setAttribute: noop, addEventListener: noop, getBoundingClientRect: () => ({ top: 0, height: 0 }),
  querySelector: () => null, querySelectorAll: () => [] }, { get: (t, k) => (k in t ? t[k] : noop) });
const documentShim = { createElement: el, getElementById: () => null, querySelector: () => null,
  querySelectorAll: () => [], addEventListener: noop, head: el(), body: el(), hidden: false, visibilityState: 'visible' };
const logged = [];                                          // console.error calls: each one is a script error
const sandbox = { console: Object.assign({}, console, { error: (...a) => logged.push(a.map(x => (x && x.message) || String(x)).join(' ')) }), setTimeout, clearTimeout, requestAnimationFrame: noop, document: documentShim,
  navigator: { userAgent: 'node' }, location: { href: 'http://localhost/' }, fetch: noop, alert: noop };
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

const errors = [];
function run(code, label) {
  try { vm.runInContext(code, sandbox, { filename: label }); }
  catch (e) { errors.push(`${label}: ${e.message}`); }
  logged.splice(0).forEach(t => errors.push(`${label} logged: ${t}`));
}

// Walk <script> tags in document order; external ones load from disk (the CDNs are skipped).
const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
let m, n = 0;
while ((m = re.exec(html))) {
  const attrs = m[1] || '';
  const src = (attrs.match(/\bsrc\s*=\s*["']([^"']+)["']/i) || [])[1];
  n++;
  if (src) {
    if (/^(https?:)?\/\//i.test(src)) continue;                    // CDN — not available offline
    const p = path.join(DIR, src);
    if (!fs.existsSync(p)) { errors.push(`MISSING SIBLING: ${src}`); continue; }
    run(fs.readFileSync(p, 'utf8'), src);
  } else {
    run(m[2], `inline #${n}`);
  }
}

const W = sandbox;
const cnt = o => (Array.isArray(o) ? o.length : o ? Object.keys(o).length : 0);
const master = W.MASTER || [];
const names = master.map(r => r.name);
const dupes = names.filter((x, i) => names.indexOf(x) !== i);
const select = W.CENTRICITY_SELECT || {};
const inMaster = Object.keys(select).filter(k => names.includes(k)).length;

console.log('MASTER effective          ' + cnt(master));
console.log('CENTRICITY_SELECT         ' + cnt(select) + '   (keys present in MASTER: ' + inMaster + ')');
console.log('  with rationale          ' + Object.values(select).filter(v => v.rationale).length);
console.log('  with risk ratios        ' + Object.values(select).filter(v => v.beta != null).length);
console.log('  with details            ' + Object.values(select).filter(v => Array.isArray(v.details) && v.details.length).length);
console.log('PMS_PERFORMANCE.pms       ' + cnt(W.PMS_PERFORMANCE && W.PMS_PERFORMANCE.pms));
console.log('PMS_PERFORMANCE.aif       ' + cnt(W.PMS_PERFORMANCE && W.PMS_PERFORMANCE.aif));
console.log('PMS_PERFORMANCE.benchmark ' + cnt(W.PMS_PERFORMANCE && W.PMS_PERFORMANCE.benchmarks));
console.log('PMS_PERF_ALIAS            ' + cnt(W.PMS_PERF_ALIAS) + '   (null pins: ' + Object.values(W.PMS_PERF_ALIAS || {}).filter(v => v === null).length + ')');
console.log('EQUITY_ANALYTICS          ' + cnt(W.EQUITY_ANALYTICS));
console.log('RISK_MATRIX               ' + cnt(W.RISK_MATRIX));
console.log('PMS_AIF_TERMS             ' + cnt(W.PMS_AIF_TERMS));
console.log('EXTRA_SLIDES              ' + cnt(W.EXTRA_SLIDES));
console.log('DATA_DATES                ' + JSON.stringify(W.DATA_DATES));
console.log('duplicate MASTER names    ' + dupes.length + (dupes.length ? '  *** ' + dupes.slice(0, 5).join(' | ') : ''));
console.log('file ends </html>         ' + (html.trimEnd().endsWith('</html>') ? 'yes' : '*** NO'));

// how many MASTER PMS funds now resolve to a performance record
const alias = W.PMS_PERF_ALIAS || {};
const pmsPerf = (W.PMS_PERFORMANCE || {}).pms || {};
const pmsFunds = master.filter(r => r.product_class === 'PMS');
const hit = pmsFunds.filter(f => alias[f.name] && pmsPerf[alias[f.name]]).length;
console.log('MASTER PMS with perf      ' + hit + ' of ' + pmsFunds.length);

// Since-inception figures marked "#" (absolute) in the fund performance tables, and the SIFs whose figure is a yearly rate
// (si_abs: false). Before the code of TASK-091B is ever reverted, the yearly SIFs must be 0 (docs/DEPLOYMENT.md).
const H = W.H || {};
if (typeof H.isAbsoluteSi === 'function') {
  const rows = master.map(H.perfRow), marked = rows.filter(H.isAbsoluteSi), by = {};
  marked.forEach(f => { const k = f.track ? 'labelled records' : H.isSIF(f) ? 'SIF' : /^(PMS|AIF)$/.test(f.product_class) ? 'PMS/AIF' : 'MF/ETF'; by[k] = (by[k] || 0) + 1; });
  console.log('since inception absolute  ' + marked.length + '   (' + Object.entries(by).map(([k, v]) => k + ': ' + v).join(', ') + ')');
  console.log('  Direct plans            ' + Object.values(W.DIRECT_PERF || {}).filter(v => v.si_abs === true).length);
  console.log('  SIFs with a yearly rate ' + master.filter(f => H.isSIF(f) && f.si_abs === false).length);
  const unknown = rows.filter(f => /^(PMS|AIF)$/.test(f.product_class) && !f.track && f.si != null && f.si_abs == null && f.r1y == null && !/^\d{4}-\d{2}-\d{2}$/.test(f.inception || ''));
  console.log('  PMS/AIF, basis unknown  ' + unknown.length + (unknown.length ? '   (a figure, no 1Y and no launch date: ' + unknown.map(f => f.name).join(' | ') + ')' : ''));
}

// Direct plans of SIFs (D130): the SIF sibling copies its SIF_DIRECT store into DIRECT_PERF. While the store is in force
// every SIF row has an entry, its date is DATA_DATES.sif, no key is refused, and index.html's inline block holds no SIF.
const sifRows = master.filter(f => /SIF$/.test(f.product_class || '')), dp = W.DIRECT_PERF || {}, sda = W.__SIF_DIRECT_APPLIED || null;
const sifDirectIssues = [];
let inlineSif = null;
try { const blocklib = require('./lib/blocklib.js'), inl = blocklib.locate(html, 'window.DIRECT_PERF = ').value; inlineSif = sifRows.filter(f => f.name in inl).length; }
catch (e) { sifDirectIssues.push('inline DIRECT_PERF not readable: ' + e.message); }
if (!sda) sifDirectIssues.push('the SIF sibling did not report its Direct copy');
else {
  if (sda.refused.length) sifDirectIssues.push('keys that are not SIF rows: ' + sda.refused.join(' | '));
  if (sda.keys > 0) {
    const missing = sifRows.filter(f => !dp[f.name]);
    if (missing.length) sifDirectIssues.push(missing.length + ' SIF row(s) without an entry: ' + missing.slice(0, 3).map(f => f.name).join(' | '));
    if ((W.DATA_DATES || {}).sifDirect !== (W.DATA_DATES || {}).sif) sifDirectIssues.push('DATA_DATES.sifDirect ' + JSON.stringify((W.DATA_DATES || {}).sifDirect) + ' is not DATA_DATES.sif');
  }
}
if (inlineSif) sifDirectIssues.push(inlineSif + ' SIF name(s) in the inline DIRECT_PERF block');
const sifWithFig = sifRows.filter(f => dp[f.name] && ['r1m', 'r3m', 'r6m', 'si'].some(k => dp[f.name][k] != null)).length;
console.log('SIF Direct                ' + sifWithFig + ' of ' + sifRows.length + ' with a figure (' + (sda ? sda.copied : 0) + ' entries), as on ' + ((W.DATA_DATES || {}).sifDirect || '-')
  + (sifDirectIssues.length ? '   *** ' + sifDirectIssues.join('; ') : ''));

// Only the five CDN libraries are absent in the vm; hide exactly their "X is not defined" errors and
// nothing else, so a real ReferenceError from a typo still counts (KNOWN_ISSUES A23).
const CDN_GLOBAL = /^[^:]*: (React|ReactDOM|Chart|XLSX|PptxGenJS) is not defined$/;
const real = errors.filter(e => !CDN_GLOBAL.test(e));
console.log('\nscript errors (excluding the CDN globals): ' + real.length);
real.slice(0, 8).forEach(e => console.log('   *** ' + e));

// Two invariants of CLAUDE.md rule 9 (A31).
const top10 = master.filter(r => r.product_class === 'Direct Equity' && r.mktcap != null).sort((a, b) => b.mktcap - a.mktcap).slice(0, 10);
const notLarge = top10.filter(r => r.sebi_mcap !== 'Large Cap');
const top10Ok = top10.length === 10 && !notLarge.length, sifDateOk = /\d{4}$/.test((W.DATA_DATES || {}).sif || '');
console.log('top-10 Direct Equity      ' + (top10Ok ? 'all Large Cap' : '*** ' + (notLarge.map(r => r.name + ' (' + r.sebi_mcap + ')').join(' | ') || top10.length + ' records with a market cap')));
if (!sifDateOk) console.log('DATA_DATES.sif            *** ' + JSON.stringify((W.DATA_DATES || {}).sif));

// A block that collapsed (A23). Counts of 24-Dec-2026; they need an update only when a block really shrinks by 5%.
const BASELINE = { MASTER: 7740, CENTRICITY_SELECT: 186, 'PMS_PERFORMANCE.pms': 696, EQUITY_ANALYTICS: 1238, HYBRID_ANALYTICS: 269, DEBT_ANALYTICS: 510, DIRECT_PERF: 1760, RISK_MATRIX: 1088, PMS_AIF_TERMS: 73 };
const count = k => cnt(k.split('.').reduce((o, p) => (o || {})[p], W));
const shrunk = Object.keys(BASELINE).filter(k => count(k) < BASELINE[k] * 0.95).map(k => k + ' ' + count(k) + ' (was ' + BASELINE[k] + ')');
console.log('blocks below 95%          ' + (shrunk.length ? '*** ' + shrunk.join(' | ') : '0'));

const failed = [];
if (errors.some(e => e.startsWith('MISSING SIBLING'))) failed.push('missing sibling');
if (dupes.length) failed.push('duplicate MASTER names');
if (!html.trimEnd().endsWith('</html>')) failed.push('index.html does not end with </html>');
if (real.length) failed.push('script errors');
if (inMaster !== cnt(select)) failed.push('Centricity Select keys missing from MASTER');
if (sifDirectIssues.length) failed.push('SIF Direct store');
if (!top10Ok) failed.push('a top-10 Direct Equity is not "Large Cap"');
if (!sifDateOk) failed.push('DATA_DATES.sif has no date');
if (shrunk.length) failed.push('a block shrank');
if (failed.length) { console.log('\n*** VERIFY FAILED: ' + failed.join('; ')); process.exit(1); }
