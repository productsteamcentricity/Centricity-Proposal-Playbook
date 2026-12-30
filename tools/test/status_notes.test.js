// Regression test for TASK-093 group B (D121): the words, tags and notes by fund, the minimums, the lock-in texts and the stored copies of a range.
// Runs the page and its siblings in a vm with a small stand-in for React, so the real picker, switch list, Section 4, Live Output and Select card are
// rendered, and drives the real Excel, deck and upload code. The lists kept by hand are compared with the page: a renamed, removed or new fund is named
// here, and somebody reads its source before the list changes. No figure of a month is pinned.
//   node tools/test/status_notes.test.js [site folder]
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const XLSX = require('xlsx');
const B = require('../lib/blocklib');

let passed = 0, failed = 0;
const check = (name, ok, detail) => { if (ok) passed++; else { failed++; console.log(`  FAIL ${name}${detail ? ' - ' + detail : ''}`); } };
const DIR = process.argv[2] || path.join(__dirname, '..', '..', 'site');
const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');

// ---- load the page ----
const noop = () => {};
const el = () => new Proxy({ style: {}, classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
  appendChild: noop, setAttribute: noop, addEventListener: noop, getBoundingClientRect: () => ({ top: 0, height: 0 }),
  querySelector: () => null, querySelectorAll: () => [] }, { get: (t, k) => (k in t ? t[k] : noop) });
const React = { createElement: (type, props, ...kids) => ({ type, props: props || {}, kids }), Fragment: 'fragment', memo: f => f,
  useState: v => [typeof v === 'function' ? v() : v, noop], useMemo: f => f(), useCallback: f => f, useEffect: noop, useLayoutEffect: noop,
  useRef: v => ({ current: v }), useContext: () => ({}), createContext: () => ({}), Component: class {} };
const sb = { console: { log: noop, info: noop, warn: noop, error: noop }, setTimeout, clearTimeout, requestAnimationFrame: noop,
  document: { createElement: el, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
    addEventListener: noop, head: el(), body: el(), hidden: false, visibilityState: 'visible' },
  navigator: { userAgent: 'node' }, location: { href: 'http://localhost/' }, fetch: noop, alert: noop, React, XLSX };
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
if (!H || !H.fundTags || !H.statusNote || !H.minNeeded) { console.log('  FAIL this page has no H.fundTags / H.statusNote / H.minNeeded'); process.exit(1); }
const get = n => M.find(f => f.name === n), sel = list => list.map((f, i) => ({ fund: f, pct: 100 / list.length, strategy: 'x' }));
const flat = (n, out) => { if (n == null || n === false || n === true) return out; if (Array.isArray(n)) { n.forEach(x => flat(x, out)); return out; }
  if (typeof n !== 'object') { out.push(String(n)); return out; } if (typeof n.type === 'function') return flat(n.type(Object.assign({}, n.props, { children: n.kids })), out); return flat(n.kids, out); };
const text = n => flat(n, []).join('');
const CLOSED = 'Closed to new investments', RESTR = 'Fresh investment restricted', INB = 'Not for resident Indians', FOCUS = 'Focused List', FEE = 'before performance fee';
const tags = (f, held) => H.fundTags(f, held).map(t => t.text);
const one = (list, what) => { const f = M.find(x => list.has(x.name)); if (!f) check('a fund for ' + what, false); return f; };

// ---- 1. every name kept by hand is on the page ----
const LISTS = { BEFORE_PERF_FEE: H.BEFORE_PERF_FEE, CLOSED_FUNDS: H.CLOSED_FUNDS, FOCUSED_LIST: H.FOCUSED_LIST, RESTRICTED_INTL: H.RESTRICTED_INTL, MIN_BY_NAME: new Set(Object.keys(H.MIN_BY_NAME)) };
for (const [k, set] of Object.entries(LISTS)) { const gone = [...set].filter(n => !get(n)); check(`${k}: every name is on the page`, set.size > 0 && gone.length === 0, 'renamed or removed -> read the source, then update the list: ' + gone.join(' | ')); }
{ // the 64 international funds are a list; the class is only read here, to name a fund that came, went or was renamed
  const cls = M.filter(f => f.asset_class === 'Global Funds' && f.sub_category === 'International' && /^Mutual Funds?$/.test(f.product_class || '') && (H.isFof(f) || !/\bETF\b|\bBeES\b/i.test(f.name))).map(f => f.name);
  const came = cls.filter(n => !H.RESTRICTED_INTL.has(n)), went = [...H.RESTRICTED_INTL].filter(n => !cls.includes(n));
  check('RESTRICTED_INTL: no international mutual fund without a decision', came.length === 0, 'new or renamed: ' + came.join(' | '));
  check('RESTRICTED_INTL: no name that is not an international mutual fund', went.length === 0, went.join(' | '));
  const x = { name: 'ZZ New International FoF-Reg(G)', asset_class: 'Global Funds', product_class: 'Mutual Funds', sub_category: 'International' };
  check('a new international fund gets no tag and no note by itself', tags(x).length === 0 && H.statusNote(sel([x])) === null);
}

// ---- 2. tags ----
const closed = one(H.CLOSED_FUNDS, 'the closed list'), intl = one(H.RESTRICTED_INTL, 'the restricted list'), fee = M.filter(f => H.BEFORE_PERF_FEE.has(f.name)), focus = M.filter(f => H.FOCUSED_LIST.has(f.name));
const inb = M.find(f => H.isInbound(f)), out = M.find(f => f.product_class === 'GIFT City' && /\(Outbound\)$/.test(f.name)), plain = M.find(f => f.product_class === 'Mutual Fund' && f.sub_category === 'Large Cap'), etf = M.find(f => f.sub_category === 'International' && /\bETF\b/.test(f.name) && !H.isFof(f));
check('tag: closed fund', tags(closed).includes(CLOSED)); check('tag: international fund', tags(intl).join() === RESTR); check('tag: Inbound fund', tags(inb).join() === INB);
check('no tag: Outbound fund, plain fund, exchange-traded international ETF', [out, plain, etf].every(f => f && tags(f).length === 0), [out, plain, etf].map(f => f && f.name).join(' | '));
check('every Inbound fund has the tag', M.filter(f => /\(Inbound\)\s*$/.test(f.name)).every(f => tags(f).includes(INB)));
check('tag: Focused List in the lists, not on a held fund', focus.length === H.FOCUSED_LIST.size && focus.every(f => tags(f).includes(FOCUS) && !tags(f, true).includes(FOCUS)));
check('a held fund keeps the other tags', tags(closed, true).includes(CLOSED) && tags(intl, true).includes(RESTR) && tags(inb, true).includes(INB));

// ---- 3. the notes under the tables ----
const BASE = 'Indicative returns are post-expense and pre-tax.';
check('fee words: none when no such fund is held', H.returnBasisNote(sel([plain, closed])) === BASE && H.returnBasisNote([]) === BASE);
check('fee words: one fund', H.returnBasisNote(sel([plain, fee[0]])) === 'Indicative returns are post-expense and pre-tax, and before the performance fee for ' + fee[0].name.trim() + '.', H.returnBasisNote(sel([plain, fee[0]])));
check('fee words: two funds', H.returnBasisNote(sel(fee.slice(0, 2))).endsWith('for ' + fee[0].name.trim() + ' and ' + fee[1].name.trim() + '.'));
check('fee words: three or more', fee.length > 2 && H.returnBasisNote(sel(fee.slice(0, 3))).endsWith('for ' + fee[0].name.trim() + ', ' + fee[1].name.trim() + ' and ' + fee[2].name.trim() + '.'), H.returnBasisNote(sel(fee.slice(0, 3))));
const N_CL = 'Closed to new investments: ' + closed.name.trim() + '.', N_IN = 'International mutual funds in rupees: fresh investment is closed or restricted at present (industry overseas limit); confirm with the fund house.', N_IB = 'Resident Indians cannot invest in Inbound GIFT City funds.';
check('status note: each sentence alone, and none', H.statusNote(sel([closed])) === N_CL && H.statusNote(sel([intl])) === N_IN && H.statusNote(sel([inb])) === N_IB && H.statusNote(sel([plain, out, fee[0]])) === null);
check('status note: all three', H.statusNote(sel([inb, intl, closed])) === [N_CL, N_IN, N_IB].join(' '));

// ---- 4. the screen ----
const picker = f => text(W.PickFundsPane({ master: [f], selectedNames: new Set(), corpus: 100, onAdd: noop, onAddBond: noop }));
const switcher = f => text(W.SwitchPopover({ current: { fund: Object.assign({}, f, { name: 'ZZ current' }), pct: 5 }, master: [f], onSwitch: noop, onClose: noop }));
const section4 = list => text(W.SelectedTable({ selected: sel(list), setSelected: noop, corpus: 100, corpusUnit: 'Cr', master: M, onExportXlsx: noop, onExportPpt: noop, onExportMaster: noop, onClear: noop }));
const live = list => text(W.ProposalTab({ selected: sel(list), corpus: 100 }));
const card = f => text(W.CentricitySelectPopover({ fund: f, info: W.CENTRICITY_SELECT[f.name], onClose: noop }));
for (const [f, t] of [[closed, CLOSED], [intl, RESTR], [inb, INB], [focus[0], FOCUS], [fee[0], FEE]]) { check(`picker shows "${t}"`, picker(f).includes(t), picker(f).slice(-300)); check(`switch list shows "${t}"`, switcher(f).includes(t), switcher(f).slice(-300)); }
check('picker and switch list: a plain fund has none of the words', [CLOSED, RESTR, INB, FOCUS, FEE].every(t => !picker(plain).includes(t) && !switcher(plain).includes(t)));
const s4 = section4([closed, intl, inb, focus[0], fee[0]]);
check('Section 4: the tags, not Focused List', [CLOSED, RESTR, INB].every(t => s4.split(t).length > 1) && !s4.includes(FOCUS));
check('Section 4: the notes', s4.includes(H.returnBasisNote(sel([fee[0]]))) && s4.includes([N_CL, N_IN, N_IB].join(' ')));
const lo = live([closed, intl, inb, focus[0], fee[0]]);
check('Live Output: the notes, not Focused List', lo.includes(H.returnBasisNote(sel([fee[0]]))) && lo.includes([N_CL, N_IN, N_IB].join(' ')) && !lo.includes(FOCUS));
check('Live Output: a plain proposal has the plain sentence only', live([plain]).includes(BASE) && ![N_CL, N_IN, N_IB, 'performance fee'].some(t => live([plain]).includes(t)));
{ const c = M.find(f => H.CLOSED_FUNDS.has(f.name) && W.CENTRICITY_SELECT[f.name]), d = M.find(f => H.FOCUSED_LIST.has(f.name) && W.CENTRICITY_SELECT[f.name]);
  check('Select card: closed tag and Focused List tag', !!c && !!d && card(c).includes(CLOSED) && card(d).includes(FOCUS)); }

// ---- 5. minimums ----
const SIFS = M.filter(f => H.isSIF(f)), amc = f => W.getAMC(f.name), pair = (() => { for (const a of SIFS) { const b = SIFS.find(x => x !== a && amc(x) === amc(a)); if (b) return [a, b]; } return []; })(), lone = SIFS.find(f => !pair.length || amc(f) !== amc(pair[0]));
for (const [n, v] of Object.entries(H.MIN_BY_NAME)) check(`minimum by name: ${n}`, get(n) && H.minInvestment(get(n)) === v && v >= 1);
// the first PMS outside Equity and Debt: its own category text, and no monthly figure taken from another PMS by a like name (D143)
{ const n = 'Nippon REITs & InvITs Income Portfolio', f = get(n) || {}, sc = f.sub_category;
  check('REIT/InvIT PMS: range 10-12%, tenure, category text and benchmark', f.asset_class === 'REIT/InvIT' && f.product_class === 'PMS' && f.irr_low === 0.10 && f.irr_high === 0.12 && H.tenureFor(f) === '2-3 Years' && /minimum investment of Rs 1 crore/.test(W.RATIONALE[sc] || '') && W.benchmarksFor(sc).length === 1);
  check('REIT/InvIT PMS: its returns are its own APMI row, with the source named', W.PMS_PERF_ALIAS[n] === n && f._pms_source === n && f.r1m === W.PMS_PERFORMANCE.pms[n].r1m && f.r1m != null && f.aum > 0 && H.APMI_SOURCED.has(n) && (H.apmiNote([f]) || '').includes(n));
  check('REIT/InvIT PMS starts on Lump Sum, another PMS on STP Route', H.defaultStrategy(f) === 'Lump Sum' && H.defaultStrategy({ name: 'ZZ', product_class: 'PMS' }) === 'STP Route'); }
check('minimum of a SIF, with its words', SIFS.length > 10 && SIFS.every(f => H.minInvestment(f) === 0.1) && H.minText(pair[0]) === '\u20b910 L per fund house' && picker(pair[0]).includes('Min \u20b910 L per fund house'));
check('minimum of a PMS and an AIF: no change in the words', H.minText({ name: 'ZZ', product_class: 'PMS' }) === '\u20b950 L' && H.minText({ name: 'ZZ', product_class: 'AIF' }) === '\u20b91 Cr' && H.minInvestment(plain) === 0);
const br = (list, corpus) => H.minInvBreaches(list.map(([f, pct]) => ({ fund: f, pct })), corpus).map(b => b.fund.name);
check('two SIFs of one fund house count together', br([[pair[0], 6], [pair[1], 4], [plain, 90]], 1).length === 0, br([[pair[0], 6], [pair[1], 4]], 1).join(' | '));
check('two SIFs of one fund house below the minimum together', br([[pair[0], 5], [pair[1], 4]], 1).length === 2);
check('SIFs of two fund houses do not count together', br([[pair[0], 6], [lone, 6]], 1).length === 2);
check('a PMS of the same house is not helped by its SIF', br([[{ name: pair[0].name.split(' ')[0] + ' ZZ PMS', product_class: 'PMS' }, 40], [pair[0], 60]], 1).length === 1);

// ---- 6. lock-in of the retirement and children's funds ----
const X = (name, t) => H.exitLoadFor({ name, sub_category: 'Solution Oriented', exit_load: t }), CH = '5-year lock-in or until the child turns 18, whichever is earlier; ', RE = '5-year lock-in or until retirement age, whichever is earlier; ';
check('lock-in: a blank, a dash and Nil', ['', null, undefined, '-', '\u2014', 'Nil', 'NIL'].every(t => X('ZZ Children\'s Fund', t) === CH + 'Nil exit load thereafter' && X('ZZ Retirement Fund', t) === RE + 'Nil exit load thereafter'), X('ZZ Retirement Fund', null));
check('lock-in: a load that ends inside the five years', X('ZZ Retirement Fund', '1% upto 1Y, Nil on or after 1Y') === RE + 'Nil exit load after 1 year' && X('ZZ Children\'s Fund', '2% after 1Y but on or before 3Y, Nil after 3Y') === CH + 'Nil exit load after 3 years');
check('lock-in: any other load is kept', X('ZZ Retirement Fund', '1% before 61 months') === RE + '1% before 61 months');
check('lock-in: a text that names it is kept, "after the lock-in" is not', X('ZZ Children\'s Fund', 'Lock-in 5Y or majority; 1%') === 'Lock-in 5Y or majority; 1%' && X('ZZ Retirement Fund', 'NIL - Upon completion of Lock-in Period') === RE + 'Nil exit load thereafter');
check('lock-in: another fund of the category keeps its text', X('ZZ Strategic FoF', 'Nil') === 'Nil');
const sol = M.filter(f => /solution oriented/i.test(f.sub_category || '') && /retirement|child|bal bhavishya/i.test(f.name)); check('every retirement and children\'s fund names a 5-year lock-in', sol.length > 10 && sol.every(f => /lock-?\s?in/i.test(H.exitLoadFor(f)) && /\b5/.test(H.exitLoadFor(f))));

// ---- 7. liquidity of the SIFs, and one range in every stored copy ----
check('every SIF is Open Ended and none says "lock-in"', SIFS.every(f => H.classifyLiquidity(f)[0] === 'Open Ended' && !/lock-?in/i.test(H.classifyLiquidity(f)[1])));
{
  const rd = (f, p) => B.locate(fs.readFileSync(path.join(DIR, f), 'utf8'), p).value, raw = B.locate(html, 'window.MASTER = ').value, gift = new Map(rd('Centricity_June_Refresh.js', 'var NEW_GIFT = ').map(r => [r.name, r])), irr = rd('Centricity_IRR_Offshore.js', 'var IRR = '), terms = W.PMS_AIF_TERMS, bad = []; let n = 0;
  const FUNDS = M.filter(f => f.product_class === 'GIFT City' || H.BEFORE_PERF_FEE.has(f.name) || ((f.product_class === 'PMS' || f.product_class === 'AIF') && f.asset_class === 'Debt'));
  for (const f of FUNDS) for (const [k, lo, hi] of [['MASTER', ...(r => r ? [r.irr_low, r.irr_high] : [f.irr_low, f.irr_high])(raw.find(r => r.name === f.name))], ['NEW_GIFT', ...(g => g ? [g.irr_low, g.irr_high] : [f.irr_low, f.irr_high])(gift.get(f.name))], ['var IRR', ...(irr[f.name] || [f.irr_low, f.irr_high])], ['terms', ...(t => t ? t.slice(1) : [f.irr_low, f.irr_high])(terms[f.name] || terms[f.name.trim()])]]) { n++; if (lo !== f.irr_low || hi !== f.irr_high) bad.push(`${f.name}: ${k} ${lo}-${hi}, page ${f.irr_low}-${f.irr_high}`); }
  const KNOWN = ['Neo Special Credit Opportunities Fund II/IIA', 'Sundaram Performing Credit Opportunities Fund I '];   // var IRR differs from the other copies since before D121 (KNOWN_ISSUES C108)
  const real = bad.filter(b => !KNOWN.some(k => b.startsWith(k))); check('debt PMS/AIF and GIFT City: the same range in MASTER, var IRR, the terms map and NEW_GIFT', n > 200 && real.length === 0, real.slice(0, 4).join(' | '));
}

// ---- 8. a fund's own printed returns, and the records of the tables only ----
const Y = ['r1y', 'r3y', 'r5y'], KEYS = ['r1m', 'r3m', 'r6m', 'r1y', 'r2y', 'r3y', 'r5y', 'r10y', 'si'];
for (const [n, label] of [['Neo Yield Enhancer', 'before'], ['Sundaram F.I.R.S.T. Debt PMS', 'open'], ['Inquant Debt Plus Fund', 'open']]) {
  const f = get(n); if (!f) { check('on the page: ' + n, false); continue; } const mid = (f.irr_low + f.irr_high) / 2;
  check(`${n}: its own returns with a dated label, no record of the tables only`, !f.track && f.r1y != null && f.si != null && H.feeLabel(f) === label && /as on \d{1,2}-[A-Z][a-z]{2}-20\d\d/i.test(f.ret_note || ''), f.ret_note);
  check(`${n}: the proposal and the totals show its own 1Y, without the star`, !H.isExpectedReturn(f, 'r1y') && H.effectiveReturn(f, 'r1y') === f.r1y && Math.abs(f.r1y - mid) > 1e-9 && Math.abs(H.weightedReturns([{ fund: f, pct: 100 }]).r1y - f.r1y) < 1e-12);
  check(`${n}: a period without a figure shows the mid-point with the star`, Y.filter(k => f[k] == null).every(k => H.isExpectedReturn(f, k) && Math.abs(H.effectiveReturn(f, k) - mid) < 1e-12));
  check(`${n}: the performance tables show the same figure`, H.perfValue(f, 'r1y') === f.r1y && H.perfValue(f, 'r3y') === f.r3y);
}
const bef = get('Neo Yield Enhancer'), opn = get('Inquant Debt Plus Fund'), usd = M.find(f => f.track), F_B = 'Past returns of ' + bef.name + ' are before fees.', F_O = 'Past returns of ' + opn.name + ' are not confirmed as after fees.', F_2 = 'Past returns of ' + bef.name + ' are before fees; those of ' + opn.name + ' are not confirmed as after fees.';
check('fees note: each kind alone, both, none', H.returnFeesNote(sel([plain, bef])) === F_B && H.returnFeesNote(sel([opn])) === F_O && H.returnFeesNote(sel([opn, bef])) === F_2 && H.returnFeesNote(sel([plain, usd])) === null, H.returnFeesNote(sel([opn, bef])));
check('fees note: a master fund record "before the own fee" is not named', M.filter(f => f.track).every(f => H.feeLabel(f) === null) && H.feeLabel({ track: { r1y: 0.1 }, ret_note: 'Before fees; as on 31-Oct-2026' }) === null);
check('fees note: Section 4 and Live Output, only when held', section4([bef, opn]).includes(F_2) && live([bef, opn]).includes(F_2) && !section4([plain]).includes('Past returns of') && !live([plain]).includes('Past returns of'));
check('the note about left-out records: every such record is in US dollars or of another fund or strategy', /^Records in US dollars or of another fund or strategy are left out/.test(H.TRACK_NOTE) && M.filter(f => f.track).every(f => /US dollar|not this fund's own/i.test(f.ret_note)), M.filter(f => f.track && !/US dollar|not this fund's own/i.test(f.ret_note)).map(f => f.name).join(' | '));
{ // a vendor row feeds neither a record of the tables only nor a fund with its own dated label
  const keep = { p: W.PMS_PERFORMANCE, a: W.PMS_PERF_ALIAS, M: W.MASTER }, a = { name: 'ZZ Record Alpha', product_class: 'PMS', track: { r1y: 0.1 } }, b = { name: 'ZZ Vendor Beta', product_class: 'PMS' }, c = { name: 'ZZ Own Gamma', product_class: 'PMS', r1y: 0.11, r3y: null, ret_note: 'as on 31-Oct-2026' };
  W.MASTER = [a, b, c]; W.PMS_PERF_ALIAS = { [a.name]: 'A', [b.name]: 'B', [c.name]: 'C' }; W.PMS_PERFORMANCE = { pms: { A: { r1y: 0.5, aum: 7 }, B: { r1y: 0.6 }, C: { r1y: 0.7, r3y: 0.7 } } }; W.applyPmsPerformance();
  check('a vendor row does not feed a fund with its own dated label', c.r1y === 0.11 && c.r3y == null && c._pms_source == null, JSON.stringify(c));
  check('a vendor row does not feed a record of the tables only', a.r1y == null && a.aum == null && a._pms_source == null && b.r1y === 0.6, JSON.stringify([a, b]));
  W.PMS_PERFORMANCE = keep.p; W.PMS_PERF_ALIAS = keep.a; W.MASTER = keep.M;
  const neo = (W.PMS_PERF_ALIAS || {})['Neo Yield Enhancer']; check('Neo still has a vendor row, and it is not used', !!neo && !!W.PMS_PERFORMANCE.pms[neo] && get('Neo Yield Enhancer').r1y !== W.PMS_PERFORMANCE.pms[neo].r1y);
}

// ---- 9. uploaded names ----
{
  const ix = H.buildFundIndex(M), r = n => { const z = H.resolveFundName(n, ix); return z && z.fund ? z.fund.name : null; };
  const rupee = M.find(f => /^Edelweiss Greater China Equity/.test(f.name)), gift = M.find(f => /^Edelweiss Greater China Fund \(Outbound\)/.test(f.name));
  check('"Edelweiss Greater China" stays the rupee fund', !!rupee && r('Edelweiss Greater China') === rupee.name, r('Edelweiss Greater China'));
  check('"Edelweiss Greater China Fund (Outbound)" is the GIFT City fund', !!gift && r('Edelweiss Greater China Fund (Outbound)') === gift.name && r('Edelweiss Greater China Fund') === gift.name);
}

// ---- 10. Excel, the upload of a SIF, the deck ----
class Slide { constructor() { this.items = []; } addText(t, o) { this.items.push({ t, o }); } addTable(r, o) { this.items.push({ r, o }); } addShape() {} addImage() {} addChart() {} }
class Pptx { constructor() { this.slides = []; this.ChartType = { bar: 'bar', doughnut: 'doughnut', pie: 'pie', line: 'line' }; Pptx.last = this; }
  defineLayout() {} defineSlideMaster() {} addSlide() { const s = new Slide(); this.slides.push(s); return s; } writeFile() { return Promise.resolve('ok'); } write() { return Promise.resolve(''); } }
const words = s => s.items.filter(i => i.t).map(i => Array.isArray(i.t) ? i.t.map(x => x.text).join('') : String(i.t)).join('\n');
(async () => {
  try {
    const all = H.sortSelected(sel([closed, intl, inb, focus[0], bef, ...fee])).map(s => s.fund), want = [H.returnBasisNote(sel(all)), [N_CL, N_IN, N_IB].join(' ')];
    const xl = list => { let wb = null; const k = XLSX.writeFile; XLSX.writeFile = b => { wb = b; }; try { EX.exportXlsx(sel(list), 100, M); } finally { XLSX.writeFile = k; } return wb; };
    const col = wb => XLSX.utils.sheet_to_json(wb.Sheets['Investment Proposal'], { header: 1, defval: null }).map(r => r[0]);
    const wb = xl(all); check('Excel: all notes on the proposal sheet', want.concat(F_2).every(t => col(wb).includes(t)));
    { const g = XLSX.utils.sheet_to_json(wb.Sheets['Investment Proposal'], { header: 1, defval: null }).find(r => String(r[0]).trim() === bef.name); check('Excel: its own 1Y on the proposal sheet', !!g && g.includes(bef.r1y), JSON.stringify(g)); }
    check('Excel: Focused List on no sheet', wb.SheetNames.length > 5 && wb.SheetNames.every(n => !JSON.stringify(wb.Sheets[n]).includes(FOCUS)));
    const w0 = col(xl([plain])); check('Excel: a plain proposal has the plain sentence only', w0.includes(BASE) && !w0.some(t => /performance fee|Closed to new|closed or restricted|Resident Indians|Past returns of/.test(String(t))));

    W.PptxGenJS = Pptx; H.buildOverlapPng = () => null;
    const deck = async list => { await EX.exportPpt(sel(list), 100, 'Cr'); return Pptx.last.slides.map(words); };
    const d = await deck(all), inv = d.filter(t => t.includes(BASE.slice(0, 40)));
    check('deck: both notes under the Investment Option table', inv.length > 0 && inv.every(t => want.every(x => t.includes(x))), inv[0]);
    const perf = Pptx.last.slides.filter(s => s.items.some(i => i.t && /^Fund Performance/i.test(String(i.t)))), holds = s => s.items.some(i => i.r && i.r.some(x => x[0] && [bef, opn].some(f => String(x[0].text).startsWith(f.name))));
    check('deck: the fees note on the performance slides that hold such a fund, and only there', perf.some(holds) && d.every((t, k) => t.includes(F_2) === (perf.includes(Pptx.last.slides[k]) && holds(Pptx.last.slides[k]))), d.map((t, k) => t.includes(F_2) ? k + 1 : '').filter(Boolean).join());
    check('deck: no layout warning with the longest notes', W.__PPTX_LAYOUT && W.__PPTX_LAYOUT.warnings.length === 0, W.__PPTX_LAYOUT && W.__PPTX_LAYOUT.warnings[0]);
    check('deck: Focused List on no slide', !Pptx.last.slides.some(s => JSON.stringify(s.items.map(i => i.r || i.t)).includes(FOCUS)));
    const ES = W.EXTRA_SLIDES, thanks = ES && ES.thankyou; if (ES) ES.thankyou = null;   // the written disclaimer stands in for the picture
    const dis = async list => (await deck(list)).find(t => t.includes('Indicative return ranges')) || '';
    check('fallback disclaimer: the fee words when such a fund is held', (await dis([plain, fee[0]])).includes('post-expense and pre-tax, before the performance fee for ' + fee[0].name.trim() + ', and based on'), await dis([plain, fee[0]]));
    check('fallback disclaimer: unchanged without one', (await dis([plain])).includes('Indicative return ranges are post-expense and pre-tax, and based on Centricity Products Team views.'));
    if (ES) ES.thankyou = thanks;

    const up = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(up, XLSX.utils.aoa_to_sheet([['Scheme Name', 'AUM (Cr.)', '1 Month', 'Asset Type'], ['ZZ Test New Long-Short Fund-Reg(G)', 55, 0.5, 'Equity']]), 'SIF');
    const buf = XLSX.write(up, { type: 'buffer', bookType: 'xlsx' }); await W.REFRESH.parseSif({ name: 's.xlsx', arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) }, { asOn: '30th November 2026' });
    const u = W.MASTER.find(f => /^ZZ Test New Long-Short/.test(f.name)); check('an uploaded SIF reads Open Ended, with the minimum', !!u && H.classifyLiquidity(u).join('|') === "Open Ended|Redemption as per the scheme's terms" && H.minInvestment(u) === 0.1, u && H.classifyLiquidity(u).join('|'));
  } catch (e) { check('exports and upload run', false, e.stack); }
  // ---- withheld risk ratios (TASK-111, D137): the Live Output tabs and the header's dates line ----
  try {
    const app = () => text(W.App()), keepW = W.RISK_MATRIX_WITHHELD;
    W.RISK_MATRIX_WITHHELD = W.DATA_DATES.riskMatrix;
    const off = app();
    check('withheld: no Portfolio Matrix tab, no risk date in the header, the other tabs stay',
      !off.includes('Portfolio Matrix') && !off.includes('risk ratios as on') && off.includes('Category Rationale') && off.includes('Net Asset Allocation'));
    W.RISK_MATRIX_WITHHELD = null;
    const on = app();
    check('shown: the Portfolio Matrix tab and the risk date are back', on.includes('Portfolio Matrix') && on.includes('risk ratios as on'));
    W.RISK_MATRIX_WITHHELD = keepW;
  } catch (e) { check('the app renders', false, e.stack); }

  // ---- dates and figures of a one-plan upload (D144) ----
  const D = W.DATA_DATES, keep = [W.MASTER, W.DIRECT_PERF, Object.assign({}, D), W.MF_BENCHMARK_PERF];
  try {
    const day = s => s, fund = (name, o) => Object.assign({ name, asset_class: 'Equity', product_class: 'Mutual Fund', sub_category: 'Large Cap', r1m: 0.01, si: 0.1, inception: '2010-01-01' }, o);
    const file = (name, sheets) => { const wb = XLSX.utils.book_new(); for (const n in sheets) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['x']].concat(sheets[n]), { cellDates: true }), n); const b = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx', cellDates: true });
      return { name, arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }; };
    const EQ = ['Scheme Name', 'AUM (Cr.)', '1 Month', '1 Year', 'SINCE INCEPTION', 'Inception Date', 'Large Cap', 'Mid Cap', 'Small Cap', 'Others'], HY = EQ.concat('YTM (%)', 'Average Maturity Years', 'Modified Duration Years');
    const a = fund('ZZ Alpha Fund-Reg(G)', { mcap_large: 0.5, mcap_mid: 0.4, mcap_small: 0.3 }), b = fund('ZZ Beta Fund-Reg(G)'), hy = fund('ZZ Hybrid Fund-Reg(G)', { asset_class: 'Hybrid', sub_category: 'Arbitrage', ytm: 0.05, avg_maturity: 9, mod_duration: 8 });
    const sif = Object.assign({}, SIFS[0]), pms = { name: 'ZZ PMS', product_class: 'PMS', asset_class: 'Equity', r1m: 0.02 };
    const reset = () => { W.MASTER = [a, b, hy, sif, pms]; W.MASTER.forEach(f => delete f.perf_as_on); W.DIRECT_PERF = { [a.name]: { r1m: 0.02, si: 0.12 }, [b.name]: { r1m: 0.03, si: 0.13 } }; Object.assign(D, { performance: '15th December 2026', sif: '15th December 2026', sifDirect: '15th December 2026' }); delete D.performanceDirect; W.MF_BENCHMARK_DATE = {}; W.PLAN_SHOWN = 'Regular'; };
    reset(); W.MF_BENCHMARK_PERF = {};
    const reg = file('m.xlsx', { 'Large Cap Fund': [EQ, [a.name, 5, 2, 7, 8, day('2010-01-01'), 70, 30, null, null], ['BenchMark'], ['NIFTY 50 - TRI', null, 3, 4, 5]], 'Arbitrage Fund': [HY, [hy.name, 6, 1, 7, 7, day('2010-01-01'), 60, 5, null, 35, 7.4, 0.27, null]] });
    let r = await W.REFRESH.parseMfMonitor(reg, { asOn: '28th December 2026' });
    check('Regular upload: only the Regular date moves', r.ok && D.performance === '28th December 2026' && D.performanceDirect === '15th December 2026', r.error || JSON.stringify(D));
    check('Regular upload: the heading follows the plan shown', W.perfDateOf('Equity MF') === '28th December 2026' && (W.PLAN_SHOWN = 'Direct', W.perfDateOf('Equity MF')) === '15th December 2026' && /^Performance as on 15th/.test(W.dataAsOf()));
    check('Direct shown: index rows of the Regular monitor carry their date', W.mfBenchmarkPerfFor('Large Cap').length > 0 && W.mfBenchmarkPerfFor('Large Cap').every(x => x.name.endsWith('(as on 28th December 2026)')));
    check('Direct shown: a fund without a Direct entry carries the Regular date, one with an entry none', H.perfName(H.toDirect(hy)).endsWith('(as on 28th December 2026)') && H.perfName(H.toDirect(a)) === a.name && /some mutual funds: 28th December 2026/.test(W.perfDatesText([{ fund: H.toDirect(hy) }])));
    W.PLAN_SHOWN = 'Regular';
    check('Regular shown: a fund the file does not name keeps its date, index rows are plain', H.perfName(b) === b.name + ' (as on 15th December 2026)' && H.perfName(a) === a.name && W.mfBenchmarkPerfFor('Large Cap').every(x => !/as on/.test(x.name)), H.perfName(b));
    W.MF_BENCHMARK_PERF['Mid Cap Fund'] = [{ name: 'NIFTY Midcap 150 - TRI', r1y: 0.1 }];
    r = await W.REFRESH.parseMfMonitor(file('m2.xlsx', { 'Large Cap Fund': [EQ, [a.name, 5, null, 7, 8, '2010-01-01', 70, 30, null, null], [b.name, 5, null, null, null, '2010-01-01']] }), { asOn: '29th December 2026' });
    const tag = n => (W.mfBenchmarkPerfFor(n)[0] || {}).name;
    check('a blank return beside filled ones clears, a row with no return keeps figure and date', a.r1m === null && a.r1y === 0.07 && b.r1m === 0.01 && H.perfName(b).endsWith('(as on 15th December 2026)') && H.perfName(a) === a.name, [a.r1m, a.r1y, b.r1m, H.perfName(b)].join());
    check('index rows of a sheet the file does not hold keep their date', tag('Mid Cap') === 'NIFTY Midcap 150 - TRI (as on 28th December 2026)' && W.MF_BENCHMARK_DATE['Large Cap Fund'] === '28th December 2026', [tag('Mid Cap'), JSON.stringify(W.MF_BENCHMARK_DATE)].join());
    D.performance = '28th December 2026'; a.r1m = 0.02;
    check('a PMS and a SIF are not touched by the mutual fund file', H.perfName(pms) === pms.name && !('perf_as_on' in sif));
    check('the header line names the Direct date while it differs', /mutual fund Direct plans/.test(W.dataDatesLine()), W.dataDatesLine());
    check('market caps are one split: a blank cell is zero', [a.mcap_large, a.mcap_mid, a.mcap_small, a.mcap_other].join() === '0.7,0.3,0,0', [a.mcap_large, a.mcap_mid, a.mcap_small, a.mcap_other].join());
    check('a hybrid fund gets its yield figures, a blank one clears', Math.abs(hy.ytm - 0.074) < 1e-9 && hy.avg_maturity === 0.27 && hy.mod_duration === null, [hy.ytm, hy.avg_maturity, hy.mod_duration].join());
    r = await W.REFRESH.parseMfMonitorDirect(file('d.xlsx', { 'Large Cap Fund': [EQ, ['ZZ Alpha Fund-Direct Plan(G)', 5, 4, 7, 9, day('2013-01-01'), 70, 30, null, null], [sif.name + ' - Direct Plan', 5, 4, null, 9, day('2026-01-01')]] }), { asOn: '28th December 2026' });
    const da = H.toDirect(a), db = H.toDirect(b); W.PLAN_SHOWN = 'Direct';
    check('Direct upload: only the Direct date moves, and the Direct launch date is stored', r.ok && D.performanceDirect === '28th December 2026' && da.inception === '2013-01-01' && a.inception === '2010-01-01', r.error || da.inception);
    check('Direct upload: a plan the file does not name keeps its date', H.perfName(db) === b.name + ' (as on 15th December 2026)' && H.perfName(da) === a.name, H.perfName(db));
    check('Direct upload: a SIF row is not taken on the mutual fund card (C164)', !W.DIRECT_PERF[sif.name]);
    check('one date again: the header line is short', !/mutual fund Direct plans/.test(W.dataDatesLine()));
    reset();
    const many = Array.from({ length: 30 }, (_, i) => ['ZZ F' + i + ' Fund(G)-Direct Plan', 5, 1, 2, 3]);
    r = await W.REFRESH.parseMfMonitor(file('Daily MF monitor.xlsx', { 'Large Cap Fund': [EQ].concat(many) }), { asOn: '28th December 2026' });
    check('a Direct file on the Regular choice is refused and nothing changes', !r.ok && /holds Direct plans/.test(r.error) && W.MASTER.length === 5 && D.performance === '15th December 2026', r.error);
    r = await W.REFRESH.parseMfMonitorDirect(file('d.xlsx', { 'Large Cap Fund': [EQ].concat(many.map((x, i) => ['ZZ F' + i + ' Fund-Reg(G)'].concat(x.slice(1))), [['ZZ Alpha Fund-Direct Plan(G)', 5, 4, 7, 9]]) }), { asOn: '28th December 2026' });
    check('a Regular file on the Direct choice is refused and nothing changes', !r.ok && /holds Regular plans/.test(r.error) && !('performanceDirect' in D) && W.DIRECT_PERF[a.name].r1m === 0.02, r.error || r.message);
    r = await W.REFRESH.parseMfMonitor(reg, { asOn: '28th December 2026', rawSi: true });
    check('the monthly bake gets no session field', r.ok && !('performanceDirect' in D) && W.MASTER.every(f => !('perf_as_on' in f)));
    const inp = v => W.PctInput({ value: v, onCommit: noop }).props;
    check('a missing return is an empty cell with a dash, not 0.00 (C131)', inp(null).value === '' && inp(null).placeholder === '\u2014' && inp(0).value === '0.00' && inp(0.1).value === '10.00');
  } catch (e) { check('one-plan uploads', false, e.stack); }
  [W.MASTER, W.DIRECT_PERF, , W.MF_BENCHMARK_PERF] = keep; delete D.performanceDirect; Object.assign(D, keep[2]); W.PLAN_SHOWN = 'Regular';
  // ---- every printed column holds the figure its heading names: five tables and their index rows, on screen, in the deck and in Excel (C67) ----
  {
    const KEY = { '1M': 'r1m', '3M': 'r3m', '6M': 'r6m', '1Y': 'r1y', '2Y': 'r2y', '3Y': 'r3y', '5Y': 'r5y', '10Y': 'r10y', 'S.I.': 'si', SI: 'si', Large: 'mcap_large', Mid: 'mcap_mid', Small: 'mcap_small', Others: 'mcap_other', YTM: 'ytm', 'Avg Mat': 'avg_maturity', 'Mod Dur': 'mod_duration' };
    const keyOf = h => KEY[String(h).trim().replace(/ %$/, '')], YEARS = ['avg_maturity', 'mod_duration'], val = {}; [...new Set(Object.values(KEY))].forEach((k, i) => { val[k] = YEARS.includes(k) ? i + 1.25 : (i * 1.11 + 1.37) / 100; });
    const shown = k => YEARS.includes(k) ? val[k].toFixed(2) : (val[k] * 100).toFixed(2) + '%', RETS = Object.values(KEY).filter(k => /^r\d|^si$/.test(k)), ix = { name: 'ZZ Index' }; RETS.forEach(k => { ix[k] = val[k]; });
    const mk = (n, ac, pc, sc) => Object.assign({ name: 'ZZ ' + n, asset_class: ac, product_class: pc, sub_category: sc, aum: 100, inception: '2010-01-01', irr_low: 0.1, irr_high: 0.12 }, val);
    const list = [mk('Eq Fund', 'Equity', 'Mutual Fund', 'Large Cap'), mk('Hy Fund', 'Hybrid', 'Mutual Fund', 'Arbitrage'), mk('Debt Fund', 'Debt', 'Mutual Fund', 'Corporate Bond'), mk('My PMS', 'Equity', 'PMS', 'Equity PMS'), mk('My AIF', 'Equity', 'AIF', 'AIF CAT III - Listed Equity')];
    const kMf = W.mfBenchmarkPerfFor, kPms = W.pmsBenchmarkPerfFor; W.mfBenchmarkPerfFor = s => /PMS|AIF/.test(s) ? [] : [ix]; W.pmsBenchmarkPerfFor = s => /PMS|AIF/.test(s) ? [ix] : [];
    const wrong = []; let cells = 0;
    const grid = (where, rows) => { let head = null; for (const r of rows) { if (r.filter(c => keyOf(c)).length > 5) { head = r; continue; } const idx = r[0] === ix.name; if (!head || !idx && !list.some(f => f.name === r[0])) continue;
      head.forEach((h, j) => { const k = keyOf(h); if (!k) return; const want = idx && !RETS.includes(k) ? null : k, got = r[j + r.length - head.length]; if (want === null ? got == null || got === '' || got === '\u2014' : typeof got === 'number' ? Math.abs(got - val[k]) < 0.00006 : got === shown(k)) cells++; else if (!(idx && (got == null || got === '\u2014'))) wrong.push([where, r[0], h, got].join(' ')); }); } };
    const trs = (n, out) => { if (n == null || typeof n !== 'object') return out; if (Array.isArray(n)) { n.forEach(x => trs(x, out)); return out; } if (typeof n.type === 'function') return trs(n.type(Object.assign({}, n.props, { children: n.kids })), out); if (n.type === 'tr') out.push(n.kids.flat(Infinity).filter(x => x && x.type).map(text)); else trs(n.kids, out); return out; };
    try {
      grid('screen', trs(W.PerformanceTab({ selected: sel(list) }), [])); const s1 = cells;
      await EX.exportPpt(sel(list), 100, 'Cr'); Pptx.last.slides.forEach(s => s.items.filter(i => i.r).forEach(i => grid('deck', i.r.map(r => r.map(c => String(c.text)))))); const s2 = cells;
      let wb = null; const wf = XLSX.writeFile; XLSX.writeFile = b => { wb = b; }; try { EX.exportXlsx(sel(list), 100, M); } finally { XLSX.writeFile = wf; }
      for (const n of ['Equity MF', 'Hybrid MF', 'Debt MF', 'PMS', 'AIF']) grid('Excel ' + n, XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, defval: null }));
      check('performance tables: every column holds the figure its heading names', !wrong.length, wrong.slice(0, 12).join(' | '));
      check('... on screen, in the deck and in Excel', s1 > 80 && s2 - s1 > 60 && cells - s2 > 80, [s1, s2 - s1, cells - s2].join());
    } catch (e) { check('the performance tables render', false, e.stack); }
    W.mfBenchmarkPerfFor = kMf; W.pmsBenchmarkPerfFor = kPms;
  }
  // the shipped figures: every market-cap split of a fund adds up, and no return stands without a file behind it (C135, C136)
  const cap = f => ['mcap_large', 'mcap_mid', 'mcap_small', 'mcap_other'].map(k => f[k]), bad = M.filter(f => W.isMfRow(f) && f.mcap_large != null && Math.abs(cap(f).reduce((x, v) => x + (v || 0), 0) - 1) > 0.02);
  check('equity market-cap splits of the mutual funds and ETFs add up to 100%', bad.length === 0, bad.slice(0, 5).map(f => f.name).join(' | '));
  check('unclaimed plans show no return', M.filter(f => /unclaimed/i.test(f.name)).every(f => H.PERF_KEYS.every(k => H.perfValue(f, k) == null)));
  console.log(`  ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})();
