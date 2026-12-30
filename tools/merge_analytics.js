// Refresh ONE analytics class (equity / hybrid / debt) from its workbook, using index.html's own
// REFRESH.parseAnalytics inside a Node vm sandbox — so the result is identical to what the
// Section 7 uploader would produce. Use this when only one class needs re-baking; bake_month.js
// does all three plus the MF Monitor.
//
//   node tools/merge_analytics.js --hybrid "<Hybrid Analytics_July 2026.xlsx>" --as-on "31st July 2026" [--equity <xlsx>] [--debt <xlsx>] [--html site/index.html] [--apply]
//
// parseAnalytics MERGES: a scheme in last month's block but absent from this month's workbook
// keeps its old holdings under the new date. The run reports exactly which ones those are, split
// by whether this workbook is even supposed to cover them.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const XLSX = require('xlsx');
const B = require('./lib/blocklib');
const { holdingTotals } = require('./lib/holding_totals');

const USAGE = 'Usage: node tools/merge_analytics.js --hybrid "<xlsx>" --as-on "31st July 2026" [--equity <xlsx>] [--debt <xlsx>] [--html site/index.html] [--apply]';
const argv = process.argv.slice(2);
const unknown = argv.filter(a => a.startsWith('--') && !['--equity', '--hybrid', '--debt', '--as-on', '--html', '--apply'].includes(a));
if (unknown.length) { console.error(`unknown option(s): ${unknown.join(' ')}\n${USAGE}`); process.exit(2); }
// A value flag needs a value, and a word that belongs to no flag is a mistake, not something to ignore.
const VALUED = ['--equity', '--hybrid', '--debt', '--as-on', '--html'];
for (const f of VALUED) { const i = argv.indexOf(f); if (i >= 0 && (argv[i + 1] == null || argv[i + 1].startsWith('--'))) { console.error(`${f} needs a value\n${USAGE}`); process.exit(2); } }
const stray = argv.filter((a, i) => !a.startsWith('--') && !VALUED.includes(argv[i - 1]));
if (stray.length) { console.error(`unexpected argument(s): ${stray.join(' ')}\n${USAGE}`); process.exit(2); }
const flag = n => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
const APPLY = argv.includes('--apply');
const ASON = flag('--as-on');
const HTML = flag('--html') || path.join(__dirname, '..', 'site', 'index.html');
const KINDS = [['equity', 'EQUITY_ANALYTICS'], ['hybrid', 'HYBRID_ANALYTICS'], ['debt', 'DEBT_ANALYTICS']]
  .map(([k, g]) => ({ kind: k, global: g, src: flag('--' + k) }))
  .filter(x => x.src);
if (!KINDS.length || !ASON) {
  console.error(USAGE);
  process.exit(2);
}
// The label is pasted into the DATA_DATES string literal: a plain date only (A9).
try { B.checkAsOn(ASON, 'long'); } catch (e) { console.error('*** ' + e.message); process.exit(2); }
for (const k of KINDS) {
  if (!fs.existsSync(k.src)) { console.error('*** missing source: ' + k.src); console.error(USAGE); process.exit(2); }
  console.log(k.kind.padEnd(7) + ' <- ' + path.basename(k.src));
}
if (!fs.existsSync(HTML)) { console.error('*** page not found: ' + HTML); console.error(USAGE); process.exit(2); }

// ---------- sandbox: run the baseline data + helpers + parsers, not the UI or the siblings ----------
const html = fs.readFileSync(HTML, 'utf8');
const blocks = [];
{
  const re = /<script\b([^>]*)>/gi; let m;
  while ((m = re.exec(html)) !== null) {
    const src = /\bsrc\s*=\s*"([^"]+)"/i.exec(m[1]);
    const s = m.index + m[0].length;
    const c = html.indexOf('</script>', s);
    const e = c === -1 ? html.length : c;
    blocks.push({ src: src ? src[1] : null, body: src ? '' : html.slice(s, e) });
    re.lastIndex = e;
  }
}
const sandbox = {
  console, JSON, Math, Object, Array, String, Number, Boolean, Date, RegExp, Map, Set, Promise,
  parseFloat, parseInt, isNaN, isFinite, XLSX, Error, TypeError, Symbol, ArrayBuffer, Uint8Array,
  setTimeout, clearTimeout,
  document: { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
    createElement: () => ({ style: {}, appendChild() {}, setAttribute() {} }), addEventListener() {},
    head: { appendChild() {} }, body: { appendChild() {} } },
};
sandbox.window = {}; sandbox.globalThis = sandbox; sandbox.window.document = sandbox.document;
vm.createContext(sandbox);
// UI blocks stop at the first CDN library the sandbox does not load (expected). Any other error
// means a data or parser block did not run: report it and fail the gate (A23).
const CDN_GLOBAL = /^(React|ReactDOM|Chart|XLSX|PptxGenJS) is not defined$/;
const blockErrors = [];
let ran = 0;
for (const b of blocks) {
  if (b.src) continue;                                          // CDN + the five siblings
  if (/ReactDOM\.createRoot/.test(b.body)) continue;
  try { vm.runInContext(b.body, sandbox, { timeout: 120000 }); ran++; }
  catch (e) { if (!CDN_GLOBAL.test(e.message)) { blockErrors.push(e.message); console.log(`  *** inline block error: ${e.message.slice(0, 160)}`); } }
}
const W = sandbox.window;
if (!W.REFRESH || !W.REFRESH.parseAnalytics) { console.error('*** window.REFRESH.parseAnalytics not available'); process.exit(1); }
console.log('sandbox: ran ' + ran + ' inline blocks\n');

// The "Scheme Name" column of a workbook — what this month's file actually covers — and the holdings total of each scheme.
function readSchemes(src) {
  const wb = XLSX.readFile(src, { cellDates: false });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const rg = XLSX.utils.decode_range(ws['!ref']);
  const cell = (r, c) => { const x = ws[XLSX.utils.encode_cell({ r, c })]; return x ? x.v : null; };
  let hdr = -1, col = 0;
  outer: for (let r = 0; r <= Math.min(25, rg.e.r); r++) {
    for (let c = 0; c <= Math.min(3, rg.e.c); c++) {
      const v = cell(r, c);
      if (v && String(v).trim().toLowerCase() === 'scheme name') { hdr = r; col = c; break outer; }
    }
  }
  const covered = new Set();
  if (hdr < 0) return { covered, totals: { ok: false, text: 'no "Scheme Name" header' } };
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: null, range: { s: { r: hdr, c: 0 }, e: rg.e } });
  rows.slice(1).forEach(r => { if (r[col]) covered.add(String(r[col]).trim()); });
  return { covered, totals: holdingTotals(rows[0], rows.slice(1), col) };
}
const fileOf = p => ({ name: path.basename(p), arrayBuffer: async () => fs.readFileSync(p) });

(async () => {
  const pcByName = new Map(W.MASTER.map(r => [r.name, r.product_class]));
  const writes = [];
  let fail = false;
  console.log(`GATE sandbox inline blocks: ${blockErrors.length ? `*** FAIL (${blockErrors.length} error(s) other than a missing CDN library — see above)` : 'PASS'}`);
  if (blockErrors.length) fail = true;

  for (const k of KINDS) {
    const store = W[k.global];
    const before = new Set(Object.keys(store));
    const { covered, totals } = readSchemes(k.src);

    const r = await W.REFRESH.parseAnalytics(fileOf(k.src), k.kind);
    console.log('parseAnalytics(' + k.kind + '): ' + (r.ok ? r.message : 'FAILED ' + r.error));
    if (!r.ok) { fail = true; continue; }

    const after = Object.keys(store);
    const added = after.filter(n => !before.has(n));
    const refreshed = after.filter(n => before.has(n) && covered.has(n));
    const stale = [...before].filter(n => !covered.has(n));
    const mfStale = stale.filter(n => ['Mutual Fund', 'Index Fund', 'ETF'].includes(pcByName.get(n)));
    const otherStale = stale.filter(n => !mfStale.includes(n));

    console.log('  ' + k.global + ': ' + before.size + ' -> ' + after.length +
      '   (workbook covers ' + covered.size + ' schemes)');
    console.log('    refreshed from this workbook : ' + refreshed.length);
    console.log('    newly added                  : ' + added.length);
    console.log('    NOT in this workbook         : ' + stale.length +
      '  =  ' + mfStale.length + ' MF/Index/ETF (STALE — still last month\'s holdings) + ' +
      otherStale.length + ' PMS/AIF/other (expected; different source file)');
    if (added.length) added.slice(0, 12).forEach(n => console.log('      + ' + n));
    if (mfStale.length) mfStale.slice(0, 20).forEach(n => console.log('      ! ' + n));

    if (k.kind === 'hybrid') {   // hedges come from the "Asset Type" column; without them hedged funds silently go back to gross (D149)
      const nets = refreshed.concat(added).filter(n => store[n].net).length;
      console.log('    funds with disclosed hedges  : ' + nets + (nets ? '' : '   *** none: check the workbook\'s "Asset Type" column and its Derivatives-Futures rows'));
    }
    // sanity: the holdings of every scheme in the workbook sum to something plausible (C147)
    console.log('    GATE holdings total in 30-130%: ' + (totals.ok ? 'PASS' : '*** FAIL') + '   ' + totals.text);
    if (!totals.ok) fail = true;
    if (!refreshed.length && !added.length) { console.log('    *** this workbook refreshed nothing — wrong file or wrong kind?'); fail = true; }

    writes.push(['window.' + k.global + ' = ', store]);
  }

  if (!APPLY) { console.log('\n[dry run] pass --apply to write'); process.exit(fail ? 1 : 0); }
  if (fail) { console.error('\n*** gate failed — refusing to write'); process.exit(1); }

  // The blocks and the date label go into one string, then one atomic write (A8, A9).
  let h;
  try {
    h = B.spliceBlocks(html, writes.map(([prefix, value]) => ({ prefix, value })));
    h = B.setDataDate(h, 'analytics', ASON);
    B.writeFilesAtomic([{ file: HTML, content: h }]);
  } catch (e) { console.error(`*** ${e.message} — nothing written`); process.exit(1); }
  console.log('\nWROTE ' + HTML + ' — ' + h.length + ' bytes; DATA_DATES.analytics = "' + ASON + '"');
})();
