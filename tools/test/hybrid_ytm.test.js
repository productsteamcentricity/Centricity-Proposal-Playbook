// Regression test for TASK-107 (D134): Hybrid mutual funds' YTM / Avg M / Mod D in the Hybrid table of the Excel file, and the portfolio
// YTM / Avg Maturity / Mod Duration of the debt analytics (weighted by debt exposure: a debt fund by its amount, a hybrid fund by its debt
// part, direct bonds carry none). Runs the page in a vm; funds are taken from MASTER by shape, so no figure of a month is pinned.
//   node tools/test/hybrid_ytm.test.js [site folder]
const fs = require('fs'), path = require('path'), vm = require('vm');
const XLSX = require('xlsx');

let passed = 0, failed = 0;
const check = (name, ok, detail) => { if (ok) passed++; else { failed++; console.log(`  FAIL ${name}${detail ? ' - ' + detail : ''}`); } };
const DIR = process.argv[2] || path.join(__dirname, '..', '..', 'site');
const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');

// ---- load the page ----
const noop = () => {};
const ctx2d = () => new Proxy({ measureText: () => ({ width: 10 }) }, { get: (t, k) => (k in t ? t[k] : noop) });   // the overlap picture of the deck
const el = () => new Proxy({ style: {}, getContext: ctx2d, toDataURL: () => 'data:image/png;base64,AA==', classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
  appendChild: noop, setAttribute: noop, addEventListener: noop, getBoundingClientRect: () => ({ top: 0, height: 0 }),
  querySelector: () => null, querySelectorAll: () => [] }, { get: (t, k) => (k in t ? t[k] : noop) });
let store = null, at = 0;   // store: the state of the one component that is being driven, by the order of its useState calls
const useState = v => {
  const first = () => typeof v === 'function' ? v() : v;
  if (!store) return [first(), noop];
  const s = store, i = at++;
  if (!(i in s)) s[i] = first();
  return [s[i], n => { s[i] = typeof n === 'function' ? n(s[i]) : n; }];
};
const React = { createElement: (type, props, ...kids) => ({ type, props: props || {}, kids }), Fragment: 'fragment', memo: f => f, useState,
  useMemo: f => f(), useCallback: f => f, useEffect: noop, useLayoutEffect: noop, useRef: v => ({ current: v }), useContext: () => ({}), createContext: () => ({}), Component: class {} };
const alerts = [];
const sb = { console: { log: noop, info: noop, warn: noop, error: noop }, setTimeout, clearTimeout, requestAnimationFrame: noop,
  document: { createElement: el, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
    addEventListener: noop, head: el(), body: el(), hidden: false, visibilityState: 'visible' },
  navigator: { userAgent: 'node' }, location: { href: 'http://localhost/', hash: '', search: '' }, fetch: noop, alert: t => alerts.push(t), React, XLSX };
sb.Image = class { set src(v) { setTimeout(() => this.onload && this.onload(), 0); } };
sb.window = sb; sb.globalThis = sb;
vm.createContext(sb);
const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
let m;
while ((m = re.exec(html))) {
  const src = ((m[1] || '').match(/\bsrc\s*=\s*["']([^"']+)["']/i) || [])[1];
  try {
    if (src) { if (!/^https?:/i.test(src)) vm.runInContext(fs.readFileSync(path.join(DIR, src), 'utf8'), sb, { filename: src }); }
    else vm.runInContext(m[2], sb);
  } catch (e) { /* ReactDOM, Chart and PptxGenJS are absent; verify_page reports script errors */ }
}
const W = sb, H = W.H, M = W.MASTER, EX = W.EXPORTS;
const near = (a, b) => a != null && b != null && Math.abs(a - b) < 1e-9;
const HA = W.HYBRID_ANALYTICS;
const hy = M.find(f => H.isHybridScheme(f) && f.product_class === 'Mutual Fund' && f.ytm != null && f.avg_maturity != null && f.mod_duration != null && HA[f.name] && HA[f.name].db_total > 0 && HA[f.name].db_total < 100 && (HA[f.name].db_holdings || []).length);
const db = M.find(f => f.asset_class === 'Debt' && f.product_class === 'Mutual Fund' && f.ytm != null && f.avg_maturity != null && f.mod_duration != null && W.DEBT_ANALYTICS[f.name]);
const bond = M.find(f => H.isSelfDescribingDebt(f));
check('fixtures found: a hybrid and a debt fund with the three figures, and a direct bond', !!(hy && db && bond), [hy && hy.name, db && db.name, bond && bond.name].join(' | '));
const S = (f, pct) => ({ fund: f, pct, strategy: 'x' });
const CORPUS = 10;

// ---- 1. the weighted figures ----
{
  const a = H.aggDebtScoped([S(db, 30), S(hy, 40)], CORPUS, new Set()).stats;
  const A1 = CORPUS * 0.30, A2 = CORPUS * 0.40 * HA[hy.name].db_total / 100;
  check('YTM = debt fund by its amount, hybrid fund by its debt part', near(a.ytm, (db.ytm * A1 + hy.ytm * A2) / (A1 + A2)), a.ytm);
  check('Avg Maturity and Mod Duration likewise (years, not scaled)', near(a.avg_maturity, (db.avg_maturity * A1 + hy.avg_maturity * A2) / (A1 + A2)) && near(a.mod_duration, (db.mod_duration * A1 + hy.mod_duration * A2) / (A1 + A2)));
  check('YTM is a decimal like the returns (0.05 to 0.15)', a.ytm > 0.05 && a.ytm < 0.15, a.ytm);
  check('all of the debt exposure carries a figure: cover 100', near(a.cover, 100), a.cover);
  // a direct bond adds exposure but no figure: the figures are unchanged, the cover falls
  const b = H.aggDebtScoped([S(db, 30), S(hy, 40), S(bond, 10)], CORPUS, new Set()).stats;
  check('a direct bond leaves the figures unchanged', near(b.ytm, a.ytm) && near(b.avg_maturity, a.avg_maturity) && near(b.mod_duration, a.mod_duration));
  check('... and lowers the cover', b.cover < a.cover - 1 && b.cover > 0, b.cover);
  // the exclusion set of the Debt tab
  const c = H.aggDebtScoped([S(db, 30), S(hy, 40)], CORPUS, new Set([hy.name])).stats;
  check('an excluded fund drops out of the figures', near(c.ytm, db.ytm) && near(c.avg_maturity, db.avg_maturity), c.ytm);
  // no figure at all: null, and no note
  const d = H.aggDebtScoped([S(bond, 50)], CORPUS, new Set());
  check('bonds only: no figures, no note', d.stats.ytm == null && d.stats.avg_maturity == null && H.debtStatsNote(d.stats) == null);
  check('the note says what the figures cover', /debt part of hybrid funds/.test(H.debtStatsNote(b)) && /\(\d+% of the debt exposure\)/.test(H.debtStatsNote(b)) && /direct bonds and MLDs carry none/.test(H.debtStatsNote(b)), H.debtStatsNote(b));
  check('the text is a % and years, "—" when missing', H.debtStatsText({ ytm: 0.0712, avg_maturity: 3.456, mod_duration: null }).ytm === '7.12%' && H.debtStatsText({ ytm: 0.0712, avg_maturity: 3.456, mod_duration: null }).avg_maturity === '3.46 yrs' && H.debtStatsText({ ytm: null }).mod_duration === '—');
}

// ---- 2. Excel: the Hybrid MF sheet and the Debt Analytics sheet ----
{
  let wb = null; const k = XLSX.writeFile; XLSX.writeFile = b => { wb = b; };
  try { EX.exportXlsx([S(db, 30), S(hy, 40), S(bond, 10)], CORPUS, M); } finally { XLSX.writeFile = k; }
  check('the workbook was written', !!wb && alerts.length === 0, alerts.join());
  const hs = XLSX.utils.sheet_to_json(wb.Sheets['Hybrid MF'], { header: 1, defval: '' }), hd = hs[0];
  check('Hybrid MF header ends with YTM %, Avg Mat, Mod Dur', hd.slice(-3).join() === 'YTM %,Avg Mat,Mod Dur' && hd.length === 17, hd.join());
  const row = hs.find(r => r[0] === H.perfName(hy));
  check('the hybrid fund row carries its three figures', !!row && near(row[14], hy.ytm) && near(row[15], hy.avg_maturity) && near(row[16], hy.mod_duration), row && row.slice(-4).join());
  const ds = XLSX.utils.sheet_to_json(wb.Sheets['Debt Analytics'], { header: 1, defval: '' }), at = l => ds.find(r => r[0] === l);
  check('Debt Analytics: the three figures sit under their heading', ds[2][0] === 'Portfolio Debt Statistics' && at('Portfolio YTM (%)') && at('Avg Maturity (years)') && at('Mod Duration (years)'));
  const st = H.aggDebtScoped([S(db, 30), S(hy, 40), S(bond, 10)], CORPUS, new Set()).stats;
  check('... with the weighted values and the footnote', near(at('Portfolio YTM (%)')[1], +(st.ytm * 100).toFixed(2)) && near(at('Avg Maturity (years)')[1], +st.avg_maturity.toFixed(2)) && ds.some(r => r[0] === H.debtStatsNote(st)));
  check('the debt MF sheet is unchanged (14 columns)', XLSX.utils.sheet_to_json(wb.Sheets['Debt MF'], { header: 1 })[0].length === 14);
}
console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
