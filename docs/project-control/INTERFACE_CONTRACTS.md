# Interface contracts

| Field | Value |
|---|---|
| Version | 2 |
| Date | 2-Nov-2026 |
| Author chat | MOD-01 (package writer W-architecture); MOD-02 (updates of 2-Nov-2026) |
| Status | Authoritative for the shared interfaces of the code at `2b2a397` (data blocks, `blocklib`, page APIs, tool CLI, `verify_page`/CI, the PowerPoint design system). Narrative overview: [`docs/ARCHITECTURE.md`](../ARCHITECTURE.md). Dependencies and blast radius: [`ARCHITECTURE_AND_DEPENDENCY_MAP.md`](ARCHITECTURE_AND_DEPENDENCY_MAP.md). |
| Supersedes | nothing (first version) |
| Next review | when the widened TASK-018 PR merges; after that, in the same PR as any change to a contract below (section 1, step 7) |

## 0. How to read this file

- A **shared interface** is any shape or behaviour that more than one component relies on: a data block's
  name, literal form, fields, scale or key set; a function's signature or return shape; a sibling's load
  order or the data it owns; a tool's flags, exit codes or gate lines; the labels `verify_page.js` prints
  and CI greps; the PowerPoint design-system constants; the share-link payload; the allocation sheet.
- For each contract the tables give: where it is defined (with a grep anchor), shape, scale, invariants,
  producers (writers), consumers (readers) and the guard that catches a break. Section 8 is the ripple
  list (what must change together).
- **Baseline vs effective.** Tools read and write the **baseline** literals in the files. The browser sees
  the **effective** state after the load-time code and siblings 3-5 run (MASTER 7,672 -> 7,682). A
  contract that says "in MASTER" must say which.
- Line numbers in `site/index.html` are as of `2b2a397` and drift: re-derive with
  `Grep -n -o "<anchor>" site/index.html`. Never Read the file whole. Code and git win over documents.
- Labels: VERIFIED (checked on 28-Oct-2026; source cited) / INFERRED / UNCERTAIN / UNKNOWN.
- Evidence (28-Oct-2026, read-only): the interface investigation (vm runs of the page and siblings,
  `blocklib.locate` on every prefix, `SHEET_MAP` vs `SHEET_SUB` diff, value-range scans, live-file
  hashes); the writer re-ran `node tools/verify_page.js site` (exit 0, output in section 6) and
  `node tools/test/run.js` (5 of 5 files, 903 checks, 0 failed: blocklib 34, dates 10,
  parser_refresh_only 18, pptx_layout 798, tool_inputs 43) and grepped the anchors cited. Not run: a
  browser export, a PowerPoint COM render, tool dry runs on real monthly workbooks.

---

## 1. The rule for changing a shared interface

Applies to every chat, including the Moderator. The source of the rule is section 12 ("Control shared
interfaces") of the owner's handover master prompt of 27/28-Oct-2026; this is how it works in this
repository.

1. **Identify the contract and every consumer.** Start from the consumer columns below and the ripple
   list (section 8), then confirm with a fresh grep of `site/`, `tools/`, `.github/`, `.claude/skills/`
   and `docs/` (exclude `.claude/worktrees/`, which hold old copies of the repo).
2. **Declare it before editing.** The task's change-impact contract (template and gates in
   [`FILE_OWNERSHIP_AND_CHANGE_CONTROL.md`](FILE_OWNERSHIP_AND_CHANGE_CONTROL.md)) names the interface,
   the intended change and every consumer. The task's row in
   [`ACTIVE_CHANGE_REGISTER.md`](ACTIVE_CHANGE_REGISTER.md) lists it under "shared interfaces affected".
3. **Coordinate through the Moderator and the Guardian.** The Moderator checks
   `ACTIVE_CHANGE_REGISTER.md` for any active task that edits a consumer or builds against the contract.
   The Guardian (ARC-01, subagent `.claude/agents/integration-guardian.md`) reviews the change-impact
   contract before implementation (Gate B pre-check) and the diff after (Gate B).
4. **Never change an interface while another active task builds against its old definition.** The
   Moderator either sequences the work (one task merges first; the other rebases on the new `origin/main`
   and re-runs its tests) or gives both changes to one owner. A chat that finds mid-task that it must
   change a contract stops, updates its change-impact contract and asks the Moderator before touching
   another task's files.
5. **Change the producer and every consumer in one PR**, and keep backward compatibility where old data
   lives outside the repo: share links already sent to clients (`#p=` payload), workbooks already filed in
   `monthly-updates/` that the tools must still read, allocation sheets users have saved.
6. **Verify (Gate C)** with the guards named in the contract's table, plus always
   `node tools/verify_page.js site` and `npm test`. The Guardian compares the diff with this file.
7. **Record in the same PR:** update the contract text here and add a row to section 10. If a decision in
   [`docs/DECISIONS.md`](../DECISIONS.md) fixes the contract (for example D42 bake = upload, D72 tool
   contract, D80 Monitor sheets, D82 design system), the change needs the owner's approval and a new
   decision number there (next free: D87; Update 2-Nov-2026, D84 to D86 were taken that day).
8. **If compatibility cannot be established, do not merge.** Record the problem in
   [`INTEGRATION_AND_REGRESSION_LOG.md`](INTEGRATION_AND_REGRESSION_LOG.md) and investigate.

Owner-only contracts: the CDN library versions and `xlsx` (CLAUDE.md "Never"; R4); anything that changes
the financial meaning or scale of a number a client sees (owner decides; `financial-data-reviewer`
reviews).

---

## 2. Embedded data blocks

### 2.1 Literal form (what `blocklib` requires)

- A tool-written block is `window.<NAME> = ` followed by **strict JSON** (one object or array literal),
  and exactly **one** literal in the file uses that prefix. Runtime re-assignments such as
  `window.MASTER = (window.MASTER || []).concat(...)` do not count as literals. Blocks are stored as
  compact `JSON.stringify` output, so splicing an unchanged value back is byte-identical (VERIFIED,
  `tools/test/blocklib.test.js:17-26`).
- Found exactly once by `blocklib.locate` (VERIFIED): in `index.html` MASTER, EQUITY_ANALYTICS,
  HYBRID_ANALYTICS, DEBT_ANALYTICS, DIRECT_PERF, CENTRICITY_SELECT, MF_BENCHMARK_PERF, PMS_PERFORMANCE,
  PMS_PERF_ALIAS, RISK_MATRIX; in siblings `var NEW_GIFT`, `var EQ`, `var IRR`, `var SIF`, `EXTRA_SLIDES`
  (tool-written) and `PMS_AIF_TERMS` (locatable, but hand-edited: no tool writes it).
- `BENCHMARKS` has two literals (a dead map at ~L1238 and the live map at ~L2960), so `locate` refuses it.
- `DATA_DATES` is a JS object with unquoted keys and comments, not JSON: change it only with
  `blocklib.setDataDate` (keys `performance`, `analytics`, `pms`) or the two anchored one-line
  assignments (`riskMatrix` in `index.html`, `sif` in the SIF sibling), never by hand-splicing.
- Never add a second literal with an existing prefix. A new baseline literal must sit before any runtime
  re-assignment of the same global.

### 2.2 Store keys against baseline and effective MASTER (VERIFIED 28-Oct-2026)

| Store | Keys | In baseline MASTER | In effective MASTER | Note |
|---|---|---|---|---|
| CENTRICITY_SELECT | 185 | 185 | 185 | the CI "rename canary" (178 until the Oct-2026 Reckoner run) |
| RISK_MATRIX | 1,088 | 1,088 | 1,076 | 12 keys name rows the SIF sibling removes at load; 0 of the 30 effective SIFs has a row (C42) |
| EQUITY_ANALYTICS | 1,203 | 1,145 | 1,157 | 12 keys match only effective names (re-keyed SIF entries) |
| HYBRID_ANALYTICS | 264 | 213 | 226 | 13 keys match only effective names |
| DEBT_ANALYTICS | 511 | 490 | 490 | |
| DIRECT_PERF | 1,689 | 1,689 | 1,689 | keyed by the Regular name |
| PMS_PERF_ALIAS | 30 | 30 | 30 | 2 null pins: Sundaram F.I.R.S.T. since the Oct-2026 Reckoner run (27, 4 null, before) and the Nippon REITs & InvITs portfolio since 28-Dec-2026 |
| IRR sibling `var IRR` | 2,065 | 2,065 | 2,051 | all 2,065 apply, because IRR runs before the SIF sibling removes 14 of those names |
| PMS_AIF_TERMS | 73 | 55 exact | 50 exact | normalised match at use (~L3878-3881) |

Analytics stores are keyed by fund names that need not be in MASTER (IDCW aliases, re-keyed SIF names,
PMS/AIF schemes), so "every key in MASTER" is not an invariant for them.

### 2.3 Block catalogue

**(a) Tool-written blocks in `site/index.html`**

| Block (anchor) | Shape | Scale and units | Size baseline -> effective | Writers | Main readers |
|---|---|---|---|---|---|
| `MASTER` (`window\.MASTER = \[`, ~L1434; the line starts with `<script>`) | Array of records. Fields: `name, asset_class, product_class, sub_category, irr_low, irr_high, aum, mtd, r1m, r3m, r6m, r1y, r2y, r3y, r5y, r10y, si, expense, inception, fund_mgr, exit_load, mcap_large, mcap_mid, mcap_small, mcap_other, ytm, avg_maturity, mod_duration, bond_issuer, bond_rating, prev_name, _pms_source, pe, sd1y, sd3y, sharpe1y, sharpe3y, sortino1y, sortino3y, alpha1y, alpha3y, beta1y, beta3y, top_sector_pct, sebi_mcap, mktcap, isin`. SIF rows add `sif_raw`, `sif_amc`, and in a session `sif_as_on` (the older date of a SIF without a return in the last Regular upload, D142; never baked). Direct Equity rows are slim (`name, asset_class, product_class, sub_category` = sector, `sebi_mcap, mktcap, isin, r3m..r5y`). `prev_names` (array): 5 GIFT City and Offshore records carry the owner's list names (3-Dec-2026, TASK-093). **Optional, hand-kept (3-Dec-2026, TASK-093):** `track` = `{r1m, r3m, r6m, r1y, r2y, r3y, r5y, si (any of them), si_abs}`, a return record that **only the fund performance tables read** (a US dollar record, another strategy's, or one not confirmed as after fees); `si_abs` true = since inception is absolute, false = a yearly rate; read through `H.perfRow`. **`si_abs`** (optional, 3-Dec-2026, TASK-091B, D116, D123) on a record itself: true = `si` is the absolute return since launch, false = a yearly rate (a SIF over one year); absent = yearly for MF and ETF, absolute for SIF, by age on `DATA_DATES.pms` for PMS and AIF. Always written in the same step as `si`; the one reader is `H.isAbsoluteSi`. A record with `track` carries no plain `r1m..si` of its own. `ret_note` = the label shown beside the name in those tables (whose record, currency, as-on date). `tenure` = the stated tenure, read first by `H.tenureFor`. | **Decimals** for returns, `irr_low/high`, `expense`, `ytm`, `mcap_*` (0.12 = 12%). `aum` INR crore. `avg_maturity`, `mod_duration` in years. `inception` ISO `YYYY-MM-DD`. Known outlier: one ETF `si` = 2977.6 (C43). | 7,672 -> 7,682 | `bake_month`, `rename_schemes`, `fold_duplicate_names`, `fold_index_funds`, `merge_bond_list`, `merge_de_universe`, `merge_direct_equity_returns`, `merge_expense_exitload`, `merge_fund_managers`, `add_reckoner_funds`, `split_sif_add_mld`. Runtime: `parseMfMonitor`, `parseBonds`, `parsePMSHoldings`, `parseSif`, siblings 3-5, `applyPmsPerformance` (in place) | every UI section; `H.buildTree`, `H.buildFundIndex`, `H.isExpectedReturn`; `exportXlsx`, `exportMaster`; `verify_page`; `pptx_layout.test` |
| `EQUITY_ANALYTICS` (`window\.EQUITY_ANALYTICS = `, ~L1435) | `{name: {mcap:{Large,Mid,Small,Others}, sector:{name: pct}, stocks:[{name,pct}], total}}` | **Percent** weights (total ~100); readers divide by 100 | 1,203 -> 1,205 (+2 June `var EQ` keys) | `bake_month` (via `parseAnalytics`), `merge_analytics`, `fill_variant_analytics`, `rekey_sif_analytics`, `rename_schemes`, `fold_duplicate_names`, `merge_pms_aif_analytics`; runtime `parseAnalytics`, `parsePMSHoldings`; June `var EQ` | `H.hasEqHoldings`, `aggEquity`, `H.aggEquityScoped`, overlap, `linkIdcwToGrowth` |
| `HYBRID_ANALYTICS` (~L1436) | `{eq_mcap, eq_sector, eq_stocks:[{name,pct}], eq_total, db_sector, db_holdings:[{issuer,rating,pct}] (top 20), db_rating, db_total, ot_total?, net?:{mcap, sector, stocks, total}}` (`net` only when shares are hedged, D149) | Percent | 264 | as EQUITY, without the PMS tools | `H.hasEqHoldings`, `H.hasDbHoldings`, scoped aggregators, `H.equityFraction`, overlap |
| `DEBT_ANALYTICS` (~L1437) | `{sector:{}, holdings:[{issuer,rating,pct}] (up to 20), rating:{raw: pct}}` | Percent; `rating` is the full map, `holdings` top 20 only | 511 | as HYBRID | `H.hasDbHoldings`, `H.aggDebtScoped`, `H.fundRatingBuckets` (reads `rating`) |
| `CENTRICITY_SELECT` (~L1440) | `{MASTER name: {reckonerName, category, sheet, kind, rationale?, alpha?, beta?, sharpe?, sortino?, stdDev?, benchmark?, details?:[{label,value}]}}`; `kind` in mf, pms, aif, unlisted, gift | ratios as stored (alpha unit unclear, C23; ratios are May-2026 values, C36) | 178 | `merge_reckoner`, `add_reckoner_funds`, `rename_schemes`, `fold_duplicate_names` | Select popover and badges; `verify_page` join |
| `MF_BENCHMARK_PERF` (~L1444) | `{Monitor sheet: [{name, mtd, r1m..r10y, si?}]}` | Decimals | 47 sheets, 334 rows | `bake_month` via `parseMfMonitor` (a sheet is replaced only when benchmark rows were found) | `mfBenchmarkPerfFor` (through `MF_BM_FOR_SUB`, `MF_BM_PREFERRED`) |
| `DIRECT_PERF` (`^window\.DIRECT_PERF = `, ~L1230) | `{Regular MASTER name: {mtd, r1m..r10y, si, expense, mcap_large/mid/small/other, aum, ytm, avg_maturity, mod_duration, si_abs?, inception?}}` (since TASK-091B, first written by the November bake: `si_abs: true` = `si` is absolute; `inception` = the Direct launch date, only where it differs from the Regular one and a plan is under one year; an upload can leave `si: null` = "no figure" for the session) | Must equal MASTER's scale (decimals; `aum`, maturity, duration raw) | 1,689 | `bake_month` (full rebuild by `tools/lib/direct_perf.js`), `rebuild_directperf`, `merge_expense_exitload` (expense), `rename_schemes`, `fold_duplicate_names`; runtime `parseMfMonitorDirect` (merges) | `H.toDirect` (its 19-key list plus `si_abs` and `inception` with `si` is the field contract) |
| `SIF_DIRECT` (`var SIF_DIRECT = `, `Centricity_SIF_Refresh.js`, D130) | `{page SIF name: {r1m, r3m, r6m, si, si_abs?}}`, null = no figure (a dash). Owner: `merge_sif_direct.js` (writes it and `DATA_DATES.sifDirect`); in a session `parseSif` with `plan: 'Direct'` replaces the copied entries (every return key, null = a dash; D141); the sibling copies it into `DIRECT_PERF` (SIF row names only, cloned). `DIRECT_PERF` has two owners: the inline block (`bake_month`, `rebuild_directperf`, MF keys) and the SIF sibling at load (SIF keys). Plan switch: `H.toDirect` (null return = dash; `si_abs` true/false kept). Ripples: picker, Section 4, Live Output, Excel 3-8, the deck's performance slides (values only); verify_page invariants |
| `ONE_PAGERS` (`Centricity_OnePagers.js`, D146; loaded by `window.loadOnePagers()`, not in the script list) | `{month, funds: {MASTER name: slide index}, deck: base64 zip}`, laid out as `EXTRA_SLIDES.marketDeck` with part names of its own. Writer: `build_onepagers.js` (whole file). Readers: `H.onePagers`, `spliceMarket` with `pick`. Test: `onepagers.test.js` |
| `PMS_PERFORMANCE` (`^window\.PMS_PERFORMANCE = `, ~L2966) | `{pms:{scheme:{aum, exit_load, r1m..r5y, si, sd1y, sd3y, alpha1y, alpha3y, sharpe1y, sharpe3y, sortino1y, sortino3y, beta1y, beta3y, pe, mcap_*?, top_sector_pct?}}, aif:{name:{inception, inception_full, aum, r1m..r5y, si, mcap_*}}, benchmarks:{index:{r1m..r5y, si}}}` | Returns, SD, alpha decimals; sharpe, sortino, beta, pe plain ratios; aum INR crore | pms 696, aif 11, benchmarks 4 (Oct-2026 Reckoner run: 4 Reckoner-only pms keys and Karma's aif row written by a one-off script; `merge_pms_performance` would drop those keys, KNOWN_ISSUES) | `merge_pms_performance` (`pms` replaced whole; `aif`, `benchmarks` carried), `merge_aif_performance` (`aif` rebuilt; `benchmarks` when the count matches; `pms` carried) | `applyPmsPerformance` (copies onto MASTER PMS/AIF records, sets `_pms_source`), `H.isExpectedReturn`, `verify_page`. `.benchmarks`: `pmsBenchmarkPerfFor`, the index rows under the PMS and AIF tables (3-Dec-2026, TASK-093; C41) |
| `PMS_PERF_ALIAS` (~L2972) | `{MASTER PMS/AIF name: PMS_PERFORMANCE key or null}`; `null` blocks the fuzzy match | - | 30 (2 null) | `merge_pms_performance` (repins), `pin_pms_alias` (pins), `add_reckoner_funds`; pin lists from `tools/data/pins.json` | `applyPmsPerformance`; `verify_page` "MASTER PMS with perf 28 of 30" |
| `RISK_MATRIX` (`^window\.RISK_MATRIX = `, ~L5533) | `{exact MASTER name: {be, sd, al, so, sh, co, ir, dc, rr?, bm, fl?}}`; `fl` in `split`, `lowcorr` (D74) | **Percent points** for `sd`, `al`, `dc`, `rr` (shown raw with "%"); `be`, `so`, `sh`, `co`, `ir` plain ratios. Not decimals. | 1,088 (602 with Beta, 645 with SD, 460 with `rr`, 0 with `fl`; as on 15-Oct-2026, TASK-022, D136) | source: the MF Screener data pack through `datapack_risk_workbook` (the workbook) then `merge_risk_matrix` (full replace; `bm` kept where the pack has none, `c` dropped, `fl` only for abs(beta) < 0.30), `rename_schemes`, `fold_duplicate_names`. `build_risk_matrix.py` writes a separate `.js` outside `site/` | `PortfolioMatrixTab`, deck matrix slide, Select popover flag, `H.riskFlagged` |
| `DATA_DATES` (`^window\.DATA_DATES = \{` ~L1448; `window.DATA_DATES.riskMatrix = ` ~L5535; SIF sibling `:61`) | keys `performance`, `analytics`, `pms`, `debtYtm` (added 27-Nov-2026, TASK-089: the as-on date of the YTM data behind the debt mutual funds' bands; long label; empty = no note), `sif`, `riskMatrix` | Long labels "30th September 2026" for performance, analytics, pms, sif; short "30 Sep 2026" for riskMatrix (`blocklib.checkAsOn`) | effective 28-Oct-2026: performance / analytics / sif "30th September 2026", pms "31st August 2026" (over 31-Jul data, B1), riskMatrix "30 Sep 2026"; the block's `sif` is a dash placeholder | `bake_month` (performance, analytics), `merge_analytics` (analytics), `merge_pms_performance` (pms), `merge_risk_matrix` (riskMatrix line), `merge_sif_monitor` (sif line); runtime `parseMfMonitor`, `parseMfMonitorDirect` (performance), `parseSif` (sif). Never `merge_pms_aif_analytics` (D70). | 29 references: `dataAsOf`, every export stamp, UI labels; `verify_page` prints it; since TASK-104 (D131) `window.dataDatesLine` (the portal header line) reads performance, analytics, stocks, sif, pms, riskMatrix at render (empty and dash dropped, "30 Sep 2026" written as "30th September 2026") |

**(b) Hand-edited and config blocks in `site/index.html` (no tool writes them)**

| Block (line) | Shape | Readers | Contract notes |
|---|---|---|---|
| live `BENCHMARKS` (~L2960; dead map ~L1238) | `{sub_category: [index names]}` | `benchmarksFor` -> Excel, deck, screen | The IRR sibling sets `"Offshore Funds"` to a description **string**, not an array; all three readers wrap a non-array in an array (~L4093, ~L5193, ~L7923). Tolerated, VERIFIED. The SIF sibling would add `"Hybrid SIF": ["NIFTY 50 - TRI"]` only if missing; today the literal already holds `["CRISIL Hybrid 50+50 Moderate Index"]`, which is what the page uses (Correction 2-Nov-2026: the addition is dormant). Effective 61 keys. |
| `RATIONALE` (~L1290) | `{sub_category: text}` (JS, not JSON) | Excel, deck rationale cards, UI | sibling 4 adds "Offshore Funds"; sibling 5 would add "Hybrid SIF" only if missing (dormant, Correction 2-Nov-2026: the page literal already has it, ~L1359) |
| `LIQUIDITY_MAP` (~L1365) | `{product_class: [Open/Close Ended, note]}` (15 keys; "SIF", "Equity SIF" and "Hybrid SIF" read "Open Ended" / "Redemption as per the scheme's terms" since group B, were "Close Ended" / "SIF lock-in") | `classifyLiquidity` | IRR sibling adds "Offshore Funds"; SIF sibling "SIF" if missing (dormant, Update 2-Nov-2026: the page literal already has "SIF", ~L1375) |
| `LIQ_OVERRIDE` (closure-private in `window.H`; grep `const LIQ_OVERRIDE = {`) | `{exact MASTER name: [Open/Close Ended, note]}` (51 since TASK-093 group B, branch `data/2026-12-task093-group-b`, not merged; 27 after group A; 2 before) | `classifyLiquidity`, before every other rule | Hand-kept, each from a printed source. No rename step covers it: `fund_terms.test.js` names any entry that is no longer on the page |
| `window.PMS_EXIT_LOAD_DESK` (grep `PMS_EXIT_LOAD_DESK = `) | `{exact MASTER name: exit load text}` (2: Neo Yield Enhancer, TCG Transformative Growth Portfolio) | `applyPmsPerformance`, before the vendor text of `PMS_PERFORMANCE.pms` | Added 3-Dec-2026 (TASK-093). No tool writes it and it never expires: re-read it against every new Reckoner |
| `AMC_PREFIXES` (~L1383) | `[[prefix, AMC]]` (41) | `getAMC` (fallback: first word of the name, C31) | - |
| `RISK_PROFILES`, `STRATEGY_OPTIONS`, `DEFAULT_STRATEGIES` (~L2932-2942) | JS config; equity bands in percent (`eq_min`, `eq_max`) | `H.computeRiskProfile`, `H.defaultStrategy` | - |
| `PMS_BENCHMARK_PERF`, `PMS_BM_FOR_SUB` (~L3057, ~L3060) | `{index: {r1m..r5y, si}}`; `{sub_category: [index]}` | `pmsBenchmarkPerfFor` (~L3069) -> screen ~L7934, Excel ~L4099, deck ~L5200 | **Since 3-Dec-2026 (TASK-093, C41)** `pmsBenchmarkPerfFor` reads `PMS_PERFORMANCE.benchmarks` (monthly, step 15) and uses this literal only for an index that is missing there. The literal keeps its values of 20-May-2026. `fund_terms.test.js` fails when an index of `PMS_BM_FOR_SUB` has no monthly figure |
| `MF_BM_FOR_SUB`, `MF_BM_PREFERRED` (~L3076, ~L3128) | `{sub_category: Monitor sheet}`; `{sub_category: [preferred index names]}` | `mfBenchmarkPerfFor` | - |
| `RISK_MATRIX_BENCH_SD` (~L5536) | `{index: SD}` percent points (4) | **no reader** | stale (C10, TASK-053) |
| `CENTRICITY_LOGO` (~L1229), `LOGO_PRESETS` (~L1231) | data-URI PNG; `{OneDigital}` (one white picture; the black one is made at run time, TASK-092) | `loadLogoData` (after `__SELECTED_LOGO`), logo switcher; since TASK-089 `trimLogo` trims the picked logo's transparent margins and sets `window.__SELECTED_LOGO` (the trimmed mark) and `window.__SELECTED_LOGO_ASPECT` (its aspect), which `stampLogo` uses to place it "contain" in its box; since TASK-092 also `window.__SELECTED_LOGO_VIEW` (`{ for, src, aspect, onDark, onLight }`, each ink `{ src, plate }`, null until measured) | - |
| `BONDS`, `PMS_HOLDINGS` (~L1438-1439) | `{}` | none | dead, kept for parity (C12) |

**(c) Sibling blocks**

| Block (file:line) | Shape | Scale | Size | Writers | Applied by |
|---|---|---|---|---|---|
| `EXTRA_SLIDES` (`Centricity_ExtraSlides.js:2`) | `{marketDivider, portfolioDivider, annexureDivider, market:[6], thankyou, disclaimer, marketDeck}` data URIs, every image 2001x1125; `marketDeck` (TASK-108, D135) = `data:application/zip;base64,...`: `manifest.json` (`version` 1, `sha256` and `slides` of the desk deck, never its name; `slideParts`, `parts` with content types, `defaults`), `market/slideN.xml` + `.rels` (JSON), the charts (`chartMkt*`), their `Market_Data*.xlsx`, theme overrides and styles, pictures (`market*`); its slide count must equal `market` | - | 7 keys (6 without `marketDeck`) | `update_market_slides` (`market`; `marketDeck` with `--deck`, removed without), `update_closing_slides` (`disclaimer`, `thankyou`) | read by `buildDeck`; since TASK-092 the ground under the logo box of every image is measured (`imageGround`), so an image must carry no logo and may be white or black there; with `marketDeck` the full deck splices the desk slides in (`saveSplicedDeck`, `spliceMarket`), the pictures being the stand-ins and the fallback |
| `PMS_AIF_TERMS` (`Centricity_PMS_AIF_Terms.js:6`) | `{scheme: [exit_load text, irr_low, irr_high]}` | IRR decimals; the nine debt PMS/AIF ranges of group B are changed here too, in step with MASTER and `var IRR` (`status_notes.test.js`; C108 lists two funds whose copies differ) | 73 | none (hand edit) | read by `parsePMSHoldings` for new PMS/AIF rows only |
| `var NEW_GIFT` (`Centricity_June_Refresh.js:8`) | MASTER-shaped records, `product_class` "GIFT City" | MASTER scale; ranges differ by fund (a new fund needs `peer` names or the owner's `irr`, C112) | 66 (60 until group B, not merged) | `add_reckoner_funds`; hand edit | `:9` replaces every GIFT City row at load |
| `var EQ` (`Centricity_June_Refresh.js:12`) | EQUITY_ANALYTICS-shaped | percent | 12 (10 identical to the block, 2 sibling-only) | `merge_pms_aif_analytics` (shared keys) | `:13` assigns into EQUITY_ANALYTICS at every load |
| `var IRR` (`Centricity_IRR_Offshore.js:9`) | `{exact MASTER name: [irr_low, irr_high]}` | decimals | 2,065 | `rename_schemes`, `fold_duplicate_names` (re-key); `debt_ytm_bands` (debt mutual funds, monthly); hand edit | `:15-18` sets the band by exact name at load |
| `var OFFSHORE`, `var OFF_BASE` (`Centricity_IRR_Offshore.js:10-11`) | 5 MASTER-shaped records; 5 base names | MASTER scale | 5; 5 (3-Dec-2026, TASK-093: + Silverdale Target Return Fund Jun 2030) | none (hand edit) | `:20-24` moves these funds from GIFT City to Offshore Funds (the fifth has no GIFT City twin: it is only added) |
| `var SIF` (`Centricity_SIF_Refresh.js:28`) | MASTER-shaped + `sif_amc`, `sif_raw` (workbook name; the join key for analytics); `si_abs: false` on a SIF whose `si` is a yearly rate (from one year after launch, D123; none until the November SIF run), absent = absolute | decimals; irr null on 2 new schemes | 31 (Equity SIF 16, Hybrid SIF 15; 24-Nov-2026, PR #72) | `merge_sif_monitor` (with the `DATA_DATES.sif` line), `split_sif_add_mld`; hand edit | `:38-54` replaces every SIF row at load; `parseSif`; `rekey_sif_analytics` (via `sif_raw`) |

### 2.4 Scale conventions (shared by every writer and reader; CLAUDE.md rule 4)

| Data | Scale | Where converted | Status |
|---|---|---|---|
| MASTER returns, IRR, expense, YTM, m-cap split | decimal (0.12 = 12%) | page `pctToDec` / `mcapDec` divide by 100 unconditionally (~L3261-3274); `H.fmtPct` and exports multiply by 100 | VERIFIED |
| MF Monitor values (Regular and Direct) | always percent -> divide by 100, never auto-detected | `parseMfMonitor`, `parseMfMonitorDirect`, `tools/lib/direct_perf.js` | VERIFIED |
| SIF Monitor returns | always percent -> divide by 100; beyond +-1000% rejected as a mis-mapped column | `Centricity_SIF_Refresh.js:97-103` | VERIFIED |
| PMS performance file | percent -> divide by 100 | `tools/merge_pms_performance.js:60` | VERIFIED |
| Direct Equity returns file | percent -> divide by 100 | `tools/merge_direct_equity_returns.js` | VERIFIED from `tools/README.md`; code not re-read line by line |
| Analytics stores (MF, PMS/AIF) | percent weights | aggregators divide by 100 (~L2334-2342) | VERIFIED |
| RISK_MATRIX | percent points (`sd`, `al`, `dc`, `rr`); ratios plain | shown raw with "%" (~L7637-7648) | VERIFIED |
| AUM | INR crore | - | VERIFIED |
| Dates | MASTER `inception` ISO day; workbook dates read as the nearest local calendar day, same rule in three places | `tools/lib/dates.js`, page `isoDay` (~L3288), SIF sibling `isoDayLite` | VERIFIED (D73) |

### 2.5 Invariants

| Invariant | Value 28-Oct-2026 | Enforced by | Not enforced by |
|---|---|---|---|
| 0 duplicate MASTER names (effective) | 0 | `verify_page.js` (exit 1); CI grep; tool gates (`bake_month`, `rename_schemes`, `merge_de_universe`, `merge_expense_exitload`, `merge_fund_managers`, `merge_bond_list`, `add_reckoner_funds`, `merge_sif_monitor` for SIF names) | - |
| Every Centricity Select key in MASTER (rename canary) | 178 of 178 | `verify_page.js`; CI; `merge_reckoner` write gate (baseline MASTER) | - |
| Top-10 Direct Equity by `mktcap` are `sebi_mcap` "Large Cap" | 10 of 10 | `merge_de_universe.js:135-137`, `merge_direct_equity_returns.js:185-188` | `verify_page`, CI (A31) |
| `DATA_DATES.sif` is not a dash | "30th September 2026" | `merge_sif_monitor.js` gates | `verify_page` (prints only), CI (A31) |
| `index.html` ends with `</html>` | yes | `verify_page`; CI; `blocklib.writeBlocks` / `writeFilesAtomic`; `merge_risk_matrix` gate | - |
| Six deploy files present and non-empty | yes | CI step `test -s`; `verify_page` "MISSING SIBLING" | `robots.txt` is not checked |
| No script error other than the five CDN globals | 0 | `verify_page`; CI; `bake_month` sandbox gate | a sibling's `try/catch` swallows its own errors (A30) |
| Each tool-written literal occurs once | yes | `blocklib.locate` refuses otherwise | - |

---

## 3. `tools/lib/blocklib.js` and the other shared libraries

### 3.1 `blocklib` public API (`module.exports`, `tools/lib/blocklib.js:177-180`; VERIFIED)

| Function | Signature | Contract | Throws |
|---|---|---|---|
| `matchEnd` | `(s, start) -> index` | index of the bracket closing the `{` or `[` at `start`; skips double-quoted strings and escapes; single quotes and template literals are not understood (blocks must be JSON) | `unbalanced literal from offset N` |
| `literalOffsets` | `(html, prefix) -> number[]` | every offset where `prefix` is immediately followed by `{` or `[` | - |
| `locate` | `(html, prefix) -> {s, e, value}` | refuses unless exactly one literal uses `prefix`; `value = JSON.parse(...)` (strict JSON); `s` / `e` are the literal's first and last character | not found; not followed by a literal; `N literal occurrences - refusing to guess`; JSON parse error |
| `read` | `(file, prefix)` | `locate` on the file's text | as `locate` |
| `writeFileAtomic` | `(file, content, waitsMs = [100,200,400,800,1600,3200]) -> content.length` | writes `.<basename>.<pid>.tmp` beside the target, then renames over it; a rename failing with `EPERM` / `EBUSY` / `EACCES` (OneDrive, antivirus; R6) is retried with doubling pauses (6.3 s in all); the temp file is removed on any failure; `waitsMs` is for tests only | the underlying fs error |
| `writeFilesAtomic` | `(outputs: [{file, content}]) -> n` | validates every output first (non-empty; a file that ends with `</html>` must still end with it), then writes each atomically, one after another. **Not one transaction**: a failure after the first rename leaves earlier files written, hence the backup rule | `empty output for ...`; `output for X does not end with </html>` |
| `spliceBlocks` | `(html, [{prefix, value}]) -> string` | locates each prefix (unique), refuses a prefix repeated in one call and overlapping blocks, replaces each literal with `JSON.stringify(value)` from the end backwards | duplicate prefix; overlapping blocks; `locate` errors |
| `writeBlocks` | `(file, [{prefix, value}]) -> length` | `spliceBlocks` then `writeFileAtomic`; the `</html>` guard is derived from the input, so it protects `index.html` and still works on `.js` siblings (never make it a caller flag) | as above; output does not end with `</html>` |
| `checkAsOn` | `(label, style = 'long' or 'short') -> trimmed label` | plain date label only (no quote, backslash or `$`); long "31st October 2026", short "31 Oct 2026" with real month names; does not check the ordinal suffix against the day (INFERRED from the regex) | `--as-on "..." is not a plain date label` |
| `replaceOnce` | `(text, re, replacement, what) -> string` | exactly one match or throw; `$` in the replacement is literal | `<what>: expected exactly 1 match, found N` |
| `setDataDate` | `(html, key, label) -> string` (keys of the DATA_DATES literal, `debtYtm` included since TASK-089) | finds `window.DATA_DATES = {` exactly once, searches only to its first `};`, requires exactly one `key: "..."`, writes `JSON.stringify(label)`, keeps a trailing comment | block not found exactly once; `DATA_DATES.<key>: expected exactly 1 match` |

Callers (VERIFIED by grep of `tools/`): `writeBlocks` in 9 tools (`fold_index_funds`,
`merge_aif_performance`, `merge_de_universe`, `merge_direct_equity_returns`, `merge_expense_exitload`,
`merge_fund_managers`, `merge_reckoner`, `pin_pms_alias`, `rekey_sif_analytics`); `spliceBlocks` +
`writeFilesAtomic` in the other 15 writing tools (two-file writes: `add_reckoner_funds`,
`fold_duplicate_names`, `merge_pms_aif_analytics`, `rename_schemes`, `split_sif_add_mld`); `setDataDate`
in `bake_month`, `merge_analytics`, `merge_pms_performance`; `replaceOnce` in `merge_risk_matrix`
(`/^window\.DATA_DATES\.riskMatrix = (['"])([^'"\n]*)\1;/m`) and `merge_sif_monitor`
(`/if \(window\.DATA_DATES\) window\.DATA_DATES\.sif = "[^"]*";([^\n]*)/`); `checkAsOn` in `bake_month`,
`merge_analytics`, `merge_pms_aif_analytics`, `merge_pms_performance`, `merge_sif_monitor` (long) and
`merge_risk_matrix` (short); `locate` read-only in `tools/dev/rehearse.js`. Test: `blocklib.test.js` (34).

### 3.2 Other shared libraries and data

| Module | API | Contract | Users |
|---|---|---|---|
| `tools/lib/dates.js` | `isoDay(date)`, `isoDayFromSerial(XLSX, n)` | nearest local calendar day `YYYY-MM-DD`; `null` otherwise | `rename_schemes`, `fold_duplicate_names`, `merge_fund_managers`, `dates.test`; mirrored in the page and the SIF sibling |
| `tools/lib/direct_perf.js` | `buildDirectPerf(src, master, {navDate, checks}) -> {store, matched, unmatched, sampleUnmatched, cleared, si, basis, inceptionIssues: {fail, warn}}` (TASK-067: `navDate` YYYY-MM-DD is required, it throws without it) | builds a new DIRECT_PERF keyed by the Regular name; never merges; applies the young-fund rule (`fund_life.js`, D94) per key against the Direct row's own inception and DELETES a cleared field; settles `si` (`si_basis.js`, D116): absolute and `si_abs: true` under one year; stores `inception` where it differs and a plan is under one year | `bake_month`, `rebuild_directperf` (the page's `parseMfMonitorDirect` is a second, different builder: A7) |
| `tools/lib/fund_life.js` | `lifeClears(rec, inception, navIso)`, `periodStart(navIso, months)`, `isYoung`, `isIsoDate`, `asOnToIso`, `checkNavDate(nav, asOn, 7)`, `hasReturn`, `outlierKeys`; constants `MF_CLASSES` (incl. `Mutual Funds`), `BOUND` = 3.0, `PERIODS`, `RETURN_KEYS` | the young-fund rule (D94, TASK-067): a period whose start (NAV date minus N calendar months, day clamped; `mtd` from the previous month end) is before the inception is cleared; `si` is never cleared here (since TASK-091B `si_basis.js` settles it); pure, rescales nothing | `bake_month` (MASTER), `direct_perf.js` (so `rebuild_directperf`), `fund_life.test` |
| `tools/lib/sif_direct.js` (15-Dec-2026, TASK-102) | `baseOf`, `readBenchmarks`, `sameBenchmarks`, `pageAbs`, `settle`, `join`, `regularBasis`, `pairTable`, `buildStore`, `clearStore`, `checkStore`. CLI `merge_sif_direct.js "<Direct.xlsx>" --regular "<Regular.xlsx>" --as-on <long> --nav-date YYYY-MM-DD [--k] [--sibling] [--apply]` or `--clear [--sibling] [--apply]`; `si_basis.checkSifMonitor(m, nav, plan)` plan 'Regular' (default) or 'Direct' |
| `tools/lib/si_basis.js` (3-Dec-2026, TASK-091B) | `siAbsolute`, `jumpScore`, `LIMIT`, `resolveChecks`, `checkFor`, `settleOne`, `settleMaster`, `takeSi`, `readBasis`, `checkBasis`, `report`, `readSifMonitor`, `checkSifMonitor` | since-inception figures: yearly or absolute (D116, D123), the basis, NAV date and plausibility checks, the recorded answers of `tools/data/si_checks.json` | `bake_month`, `direct_perf.js`, `rebuild_directperf`, `merge_sif_monitor`, `absolute_si.test` |
| `tools/lib/page_guard.js` (same) | `evalPage(html)`, `labelsAbsoluteSi(window)` | runs the page's `H` on a made-up fund; a list of what is missing | `bake_month`, `rebuild_directperf` (exit 1 when the page would show an absolute figure without "#") |
| `tools/lib/pptx.js` | `entries(file)`, `slideText(xml)`, `slideTables(xml)` | dependency-free `.pptx` reader (A28 open) | `merge_aif_performance` directly; `reck_parse.js` and `reck_narrative.js` (so every Reckoner tool) |
| `tools/lib/reck_parse.js` | `parse(pptx)` | Reckoner performance grids in order; as a command it always writes its second argument | `merge_reckoner` |
| `tools/lib/reck_narrative.js` | `slides(pptx)`, `about(slide)`, `details(slide)` | narrative slides | `merge_reckoner`, `add_reckoner_funds` |
| `tools/data/pins.json` | `_about`, `trailing_space`, `pms_alias` (21), `reckoner` (14), `reckoner_notes` (12), `aif_performance` (5), `risk_pack` (10: RISK_MATRIX key -> the data pack's scheme code; D136) | byte-exact names; each loader exits 1 if names with an edge space differ from `trailing_space` (A25); pins change only with the owner (D75) | `loadPins()` copied in `merge_pms_performance`, `pin_pms_alias`, `merge_reckoner`, `merge_aif_performance`; `risk_pack` read by `datapack_risk_workbook` (exit 1 when a pinned key is not a current RISK_MATRIX key or its code is not exactly one pack row) |

---

## 4. Page APIs

### 4.1 `window.H` (101 keys; core object ~L1908, extensions from ~L1917; VERIFIED by vm, TASK-091B: 97 -> 101 with `ABS_SI_NOTE`, `ABS_SI_WEIGHT_NOTE`, `isAbsoluteSi`, `perfWeighted`; TASK-093 group B: 80 -> 97 with `BEFORE_PERF_FEE`, `CLOSED_FUNDS`, `DESK_SOURCE`, `FOCUSED_LIST`, `MIN_BY_NAME`, `RESTRICTED_INTL`, `beforePerfFeeNames`, `feeLabel`, `fundTags`, `isInbound`, `isSIF`, `minNeeded`, `minText`, `rangeWords`, `returnBasisNote`, `returnFeesNote`, `statusNote`, not merged; 3-Dec-2026, TASK-093 group A: 74 -> 80 with `PERF_KEYS`, `TRACK_NOTE`, `perfValue`, `perfRow`, `perfName`, `exitLoadFor`; 27-Nov-2026, TASK-089: 71 -> 74 with `RETURN_BASIS_NOTE`, `isDebtMutualFund`, `debtYtmNote`; before that TASK-086: 69 -> 71)

| Group | Members | Contract | Consumers |
|---|---|---|---|
| Formatters | `fmtPct`, `fmtPctRaw`, `fmtCr`, `fmtNum` | `fmtPct(decimal)` x100 with "%"; `fmtPctRaw(percent)` as is; a dash for null | UI |
| Taxonomy | `AC_ORDER`, `PC_ORDER`, `acIdx`, `pcIdx` (unknown -> 99), `sortFundsByTaxonomy`, `buildTree`, `displayPC` | `PC_ORDER` has no "Index Fund" and no "Offshore Funds" (sorts last) | Section 3 tree, exports |
| KPIs | `computeKPIs(selected, corpus)` | `{totalPct, allocatedCr, irrLow, irrHigh, irrMid, r3y, r5y, noRange, noRangePct}`; averages from `H.weightedReturns`, null when no investment has a range (D147) | `App` |
| Returns | `effectiveReturn(fund, key)`, `isFallbackReturn`, `isExpectedReturn(fund, key, entry)` (D83), `weightedReturns`, `rollupReturns` | `isExpectedReturn` reads the stored MASTER record (cached index), PMS_PERFORMANCE and `_pms_source`; an entry override (`<key>Ov`) is never marked. `weightedReturns(entries)` returns `{pct, irr_low, irr_high, r1y, r3y, r5y}` (r1y added 24-Nov-2026, TASK-087): 1Y/3Y/5Y through `effectiveReturn`, the one rule for every proposal total (D112, D114, C59) | deck `star()` and totals; Section 4 and the Live Output Investment Proposal tab (rows' "*" and totals); Excel "Investment Proposal" sheet (`xrCell`: value and `General"*"` format) |
| **Absolute since-inception figures** (3-Dec-2026, TASK-091B, D116, D123) | `isAbsoluteSi(f)`, `perfWeighted(funds, weights, keys)`, `ABS_SI_NOTE`, `ABS_SI_WEIGHT_NOTE` | `isAbsoluteSi` is the **only** reader of `si_abs` and of the rules without it (pass `perfRow(f)` for a `track` record): it decides the "#". `perfWeighted` is the **only** code of the Portfolio Weighted row: weights renormalised per column; `track` records and "#" figures (since inception) are left out | screen `PerfTable` and `PerformanceTab`, Excel sheets 3-8 (number format `General"#"`, a note row; no weighted row there), deck Fund Performance (the note only on the slides of a table that holds a "#"), `exportMaster`, `verify_page` |
| Performance tables (3-Dec-2026, TASK-093, D114 point 2) | `PERF_KEYS`, `perfValue(fund, key)`, `perfRow(fund)`, `perfName(fund)`, `TRACK_NOTE` | `perfValue`: the `track` figure when the record has `track`; otherwise the stored figure, or null when `isExpectedReturn` marks it (bonds and fixed deposits keep theirs; `PERF_KEEP_NAME` is empty since group B). `perfRow` = a copy of the record with those values. `perfName` = name plus `ret_note`, plus "as on <date>" for a SIF whose date (`window.sifDateOf`: `sif_as_on`, `DATA_DATES.sif` or `sifDirect`) is not the mutual fund date (D142). A `track` figure never carries "*" and is left out of both weighted rows. `TRACK_NOTE` stands under a table, or on a deck slide, only when it holds such a record | screen `PerfTable` and `PerformanceTab`, Excel sheets 3-8, deck Fund Performance. **Not** Section 4, Live Output, Excel sheet 1 or the Investment Option slides: they keep `effectiveReturn` |
| Past returns before fees (3-Dec-2026, TASK-093 group B) | `feeLabel(fund)`, `returnFeesNote(selected)`, `apmiNote(funds)`, `APMI_SOURCED` | `feeLabel`: "before" or "open" when `ret_note` says "before fees" or "not confirmed as after fees", else null; always null for a `track` record. `returnFeesNote`: one sentence that names the held funds of each kind, or null. A record with a `ret_note` is skipped by `applyPmsPerformance`. `apmiNote` (4-Dec-2026, TASK-095, C120): the line "Source: APMI ..." for the held funds named in `APMI_SOURCED` (kept by hand in step 15b), or null | `ReturnBasisNotes` (Section 4, Live Output), Excel sheet 1, the deck's Fund Performance slides that hold such a fund |
| Exit load as shown (3-Dec-2026, TASK-093) | `exitLoadFor(fund)` | the stored text; for ELSS a blank or "Nil" reads "3-year lock-in; Nil exit load thereafter", any other text keeps its words with "3-year lock-in; " in front unless it already names a lock-in | Section 4 and Live Output, Excel sheet 1, the deck. The Universe tab and the Master Data export show the stored text |
| Minimums | `minInvestment`, `fmtMinInv`, `minInvBreaches`, `roundPct` | INR crore floors (PMS 0.50, AIF 1.00, two name overrides); `roundPct(pct, minPct)` rounds to 2 decimals but never below the minimum percentage (4-Dec-2026, C116) | UI |
| FoF | `isFof`, `fofUnderlyingName`, `holdingsLookupName`, `FOF_UNDERLYING` (owner pins, `{FoF name: MASTER name}`) | a FoF resolves to its underlying instrument's analytics: a pin first (a pin whose target is not in MASTER returns null), else the strict rule (same asset class, same AMC word, every candidate token in the FoF name, at least 2 tokens, letters split from digits, a tie returns null), else null (D111, C72). Pins are keyed by MASTER name: a rename of a key or target needs a pin update (C88) | scope gates, aggregators; `lookthrough.test.js` |
| **Single predicates** | `isHybridScheme`, `isEquitySIF`, `isSelfDescribingDebt`, `creditBucket` (7 buckets in `CREDIT_BUCKETS`; blank -> Unrated; non-ratings -> Others), `isNonStockName(name)` (cash, repo, TREPS, CCIL, net current assets, T-bills, GOI gilts, index and stock options, "Others", "Other Derivaties", state SDLs, money-market fund units; D111, C74) | the only gates for these tests; never re-inline (CLAUDE.md rule 8). `isNonStockName` filters stock lists only (m-cap, sector and exposure shares unchanged) | scope gates and scoped aggregators; `isNonStockName`: `computeOverlap` (Overlap Matrix on screen, Excel sheet, deck PNG) and `aggEquityScoped` (top-20) (lines in the map, section 5.1) |
| **Debt mutual funds and the return notes** (TASK-089, D118) | `isDebtMutualFund(f)`, `debtYtmNote(selected)`, `RETURN_BASIS_NOTE` | `isDebtMutualFund` is the **single gate** for "a debt mutual fund whose range is its category average YTM": asset class Debt, product class Mutual Fund or ETF, minus the closure-private `DEBT_YTM_EXCLUDED` (11 records, the operator's TASK-090 list: 4 Quantum Liquid "Unclaimed" plans, 4 segregated portfolios, ABSL Income Plus Arbitrage FOF, 2 equity / G-Sec blends). Since TASK-091B the list is compared with the present name, `prev_name` and `prev_names`, so a renamed fund stays excluded (C97). It equals the 488-record YTM-banded set on 27-Nov-2026 (class set 499). The monthly YTM band tool (TASK-091A) evaluates it from the page in a vm and keeps no copy. `debtYtmNote` returns the dated note when `DATA_DATES.debtYtm` is set and the selection holds such a fund, else null | the debt-YTM footnote (Section 4, Live Output, Excel sheet 1, deck Investment Option notes); TASK-091A; `labels_notes.test.js` |
| Credit | `fundRatingBuckets(rec, hybrid)`, `normaliseRatings` (sums to exactly 100), `CREDIT_COLORS` | reads the full rating map; top-20 holdings only as a fallback | exports, UI |
| Scope / look-through | `hasEqHoldings`, `hasDbHoldings`, `inEquityScope`, `inDebtScope`, `analyticsGroupLabel`, `aggEquityScoped(selected, corpus, exclude?)`, `aggDebtScoped` (returns `stats {ytm, avg_maturity, mod_duration, cover}`: the debt-exposure-weighted portfolio figures, D134; `H.debtStatsText(stats)` and `H.debtStatsNote(stats)` format them for the tab, the slide and the Excel sheet); legacy `aggEquity`, `aggDebt` | `exclude` defaults to `window.__EQ_EXCLUDE` / `__DB_EXCLUDE` (set by `App`), so slides honour on-screen toggles | exports, UI |
| Other aggregates | `aggAMC`, `aggLiquidity`, `classifyLiquidity`, `parseIssuer`, `normCo`, `eligibleOverlapFunds`, `computeOverlap`, `overlapClass`, `overlapClassCentricity`, `buildOverlapPng(funds, threshold)` (needs a canvas; the layout test stubs it) | - | exports, UI |
| Risk flags | `riskFlagged(entry)` (`fl` in split, lowcorr; takes the RISK_MATRIX entry, not a name), `RISK_FLAG_NOTE`; `riskRatiosShown()` (D137, TASK-111: false while `DATA_DATES.riskMatrix` equals `window.RISK_MATRIX_WITHHELD`, a hand-set string in the risk-matrix block; then no Portfolio Matrix tab, no deck matrix slide, no "risk ratios" in the dates line, no popover dagger) | - | matrix tab, deck, Select popover, layout test |
| Name resolution | `planBaseName`, `buildFundIndex(master)` (`{exact, lower, base, master}`; `prev_name` / `prev_names` indexed second, only where the key is free), `resolveFundName(raw, idx)` -> `{fund, how}` with `how` in exact, plan, prefix, close, or `{fund: null, reason}` with `reason` in empty, ambiguous, no match | never guesses: "close" needs Dice >= 0.75 and a 0.05 lead | allocation upload, share-link loader; mirrored by `merge_reckoner.js:164`, `rename_schemes.js:231` |
| Plan switch | `toDirect(fund)` (overlays 19 DIRECT_PERF keys, sets `__plan`; with a Direct `si` also its `si_abs` and `inception`, and the Regular mark goes; a Direct `si: null` means no figure), `applyPlanSelected(selected, plan)`, `applyOverrides(selected)` (`irrLow`, `irrHigh`, `r1yOv`, `r3yOv`, `r5yOv`, decimals) | order matters: plan first, then overrides | `App` |
| Allocation | `orderSelected`, `hybridSplit(fund)` (`{equity, debt, other, cash, hedged}` as fractions, null without a record; D149; `hedged` also gives `aggEquityScoped().mcap.Cash`, shown through `mcapRows`), `grossEquityNote(selected)`, `equityFraction`, `netAllocation(selected, corpus)` (`equity`, `debt`, `cash`, `commodity`, `total`), `tenureFor(fund)`, `defaultStrategy`, `computeRiskProfile` | - | deck, UI |
| Charts | `chartDefaults`, `dataLabelPlugin` | - | UI |

Tools do not call `H`; they run the page's parsers and blocks. Only `tools/test/pptx_layout.test.js` uses
`H` directly (`riskFlagged`, and it overrides `buildOverlapPng`). VERIFIED.

### 4.2 `window.REFRESH` (in-browser parsers, reused by the tools)

Defined in the IIFE starting at the marker `<script>// ===== In-browser xlsx parsers` (~L3177);
`window.REFRESH = REFRESH` (~L3942) **replaces** the object, so anything that extends `REFRESH` must load
after it. The SIF sibling adds `parseSif` (`window.REFRESH = window.REFRESH || {}`). Effective keys:
`parseMfMonitor, parseMfMonitorDirect, parseAnalytics, parseBonds, parsePMSHoldings, parseSif`.

| Parser | Signature | Returns | Side effects | Consumers |
|---|---|---|---|---|
| `parseMfMonitor` (~L3312) | `async (file, opts?)`; `file` = `{name, arrayBuffer()}`; `opts.asOn` | `{ok:true, updated, newFunds, asOn, skipped:[{sheet,name,reason}], unclassified:{sheet:n}, emptySheets:[sheet], sheetRows:{sheet:n}, monitorNames:[name], message}` or `{ok:false, error}` | non-null merge into MASTER by exact name (a blank cell never clears a value; but a since-inception figure of a row without a 1 Year figure is left empty, because the file gives a yearly rate: an upload shows "—" for the session, and `bake_month` passes `opts.rawSi: true` and converts it, D116); new funds only from `SHEET_MAP` sheets; refresh-only sheets update existing records only and never override a mapped sheet's row; the exit load is read from the column headed `[Exit Load]`, else `Exit Load`, else `Remark` (31 of the 47 sheets; C98, 3-Dec-2026, TASK-093); replaces `MF_BENCHMARK_PERF[sheet]` when benchmark rows are found; sets `DATA_DATES.performance` (picker > file name > in-file date) | UI upload; `bake_month.js:149-171` reads `skipped`, `emptySheets` and `monitorNames`; `bake_month.js:216-222` reads `unclassified` and FAILS if it is absent or non-zero (Correction 2-Nov-2026: line ranges); `parser_refresh_only.test` (22) |
| `parseMfMonitorDirect` (~L3517) | `async (file, opts?)` | `{ok, message}` or `{ok:false, error}` (also when 0 rows match) | merges into DIRECT_PERF by Regular name; m-cap split taken whole (blank = 0); `si: null` for a plan without a 1 Year figure (D116); sets `DATA_DATES.performance` | UI only; tools use `tools/lib/direct_perf.js` (A7) |
| `parseAnalytics` (~L3629) | `async (file, kind)`, `kind` in equity, hybrid, debt | `{ok, count, asOn, message}` | merges: replaces per scheme, keeps schemes absent this month (they go stale; the bake lists them) | UI card (unreachable, C12); `bake_month`, `merge_analytics`, `fill_variant_analytics`: **do not delete** |
| `parseBonds` (~L3779) | `async (file)` | `{ok, updated, newBonds, asOn, message}` | pushes new Bonds rows with a hard-coded 0.085-0.095 band | UI only (card unreachable, C12) |
| `parsePMSHoldings` (~L3824) | `async (file, opts?)`, `opts.productClass` in PMS, AIF | `{ok, updated, newPMS, asOn, message}` | writes EQUITY_ANALYTICS; adds unmatched schemes to MASTER with `PMS_AIF_TERMS` terms or defaults | UI SOA upload (a second parser exists in the tools: A29) |
| `parseSif` (`Centricity_SIF_Refresh.js:83`) | `async (file, opts?)`, `opts.asOn`, `opts.navDate` (YYYY-MM-DD; else the date found for the as-on label) | `{ok, message, freshSi: [{name, abs}]}` or `{ok:false, error}` (also for a since-inception heading with "CAGR", and for a file of Direct plans: "Direct" or "Dir" as a word in a scheme name, C128; every sheet is checked before anything is written) | merges into SIF rows by normalised name; appends a new scheme only with numeric AUM and Asset Type Equity/Hybrid, with no invented AMC prefix or IRR band; returns always / 100; writes `si` and `si_abs` together after the row's launch date: from one year on a yearly rate with `si_abs: false`, else the file's absolute figure without a flag (D123; no date = absolute); a blank, "." or number in the launch column is no date and keeps the stored one; sets `DATA_DATES.sif`, and `sif_as_on` on a SIF without a return in the file (D142) (not when no scheme matches: then nothing changes, C127) | UI SIF card; `merge_sif_monitor.js:78-88` (bake = upload) |

Closure-private sheet lists (not on `window.REFRESH`): `SHEET_MAP` (~L3185, 43 sheets -> `[asset_class,
product_class, sub_category]`), `DEBT_STYLE_SHEETS` (~L3234; read YTM / maturity / duration instead of the
m-cap split), `REFRESH_ONLY_SHEETS` (~L3248; 4 sheets, one with a trailing space: refresh, never create;
D80). `bake_month.js` keeps no copy of them; `rename_schemes.js` `SHEET_SUB` mirrors `SHEET_MAP`'s
sub-categories (43 = 43, 0 mismatches on 28-Oct-2026) and omits the refresh-only sheets.

How the tools load the parsers: `bake_month`, `merge_analytics` and `fill_variant_analytics` run every
inline `<script>` in a vm with `window = {}` and the real `XLSX`, skipping `src` scripts (CDN and all five
siblings) and the `createRoot` block; any error other than the five CDN "X is not defined" messages fails
the sandbox gate. `parser_refresh_only.test.js:13-15` finds the REFRESH block by the marker comment above:
renaming that comment breaks the test.

### 4.3 `window.EXPORTS` (~L5519)

`window.EXPORTS = { exportXlsx, exportPpt, exportMaster, exportTabSlide, _ds: { DS, TXT, planTable,
columnWidths, rowHeights, frameRows }, _xl: { centreXlsx } }`. VERIFIED: `_ds` and the design system were added by PR #26; the transfer
baseline exposed only the four functions; `frameRows` and `_xl` were added by TASK-104 (D131).

| Member | Signature | Output | Caller |
|---|---|---|---|
| `exportXlsx` | `(selected, corpus, master)` | `Centricity_Investment_Proposal.xlsx`, 13 sheets, 14 with a coupon: Investment Proposal, Distribution (D145: from `H.distribution`, the coupon in `selected[].coupon`, a decimal per year, and `window.DIST_TAX`), Rationale, seven performance buckets (Equity MF, Hybrid MF, Debt MF, PMS, AIF, Listed Direct Equity, Other), Equity Analytics, Debt Analytics, AMC & Liquidity, Overlap Matrix. Since TASK-104 (D131) saved by `saveXlsx`: `XLSX.write`, then `centreXlsx` centres columns B onward of Equity Analytics and Debt Analytics (a centred clone of each cell style in `cellXfs`, `applyAlignment="1"`), a Blob download under the same name; every other sheet and every value as SheetJS writes them; fallback `XLSX.writeFile(wb, name)` without `XLSX.CFB`, Blob, `URL.createObjectURL` or a text codec, or when `centreXlsx` throws | `App` (with the plan-switched selection and master); `xlsx_centre.test.js` |
| `exportMaster` | `(master)` | `Centricity_Master_Data.xlsx` (sheet Master Data, 32 columns: `si_abs` after `si`, TRUE by `H.isAbsoluteSi`; `ret_note` last, only where `H.feeLabel` is set) | `App` |
| `exportPpt` | `(selected, corpus, corpusUnit)` -> `buildDeck(..., null)` | `Centricity_Investment_Proposal.pptx` | `App`; `pptx_layout.test.js` |
| `exportTabSlide` | `(tabId, selected, corpus, corpusUnit)`, `tabId` in proposal, distribution (D145; needs a coupon), rationale, perf, matrix, equity, debt, amc, overlap, netalloc | `Centricity_<Investment_Proposal / Category_Rationale / Performance_Sheet / Portfolio_Matrix / Equity_Analytics / Debt_Analytics / AMC_Liquidity / Overlap_Matrix / Net_Asset_Allocation>.pptx` | Section 6 tab buttons; layout test |
| `_ds` | read-only test hook | design-system objects (section 7), `frameRows` since D131 | `pptx_layout.test.js:43` |
| `_xl` | read-only test hook (D131) | `centreXlsx(bytes, sheets) -> Uint8Array` (zip bytes) | `xlsx_centre.test.js` |
| `_mk` | read-only test hook (D135) | `spliceMarket(deck bytes, package bytes, stand-in slide numbers) -> Uint8Array` (throws unless the result is whole), `MARKET_MARK` (the stand-in logo's alternative text) | `market_deck.test.js`, `logo_ink.test.js` |

Inputs the exports read: `DATA_DATES`, `RATIONALE`, `RISK_MATRIX`, `EXTRA_SLIDES`, `__SELECTED_LOGO`
(fallback `CENTRICITY_LOGO`), `__SELECTED_LOGO_VIEW` (used only if its `src` is `__SELECTED_LOGO` and it holds both inks),
`__SELECTED_LOGO_ASPECT`, the page functions `trimLogo` and `imageGround`, `benchmarksFor`, `mfBenchmarkPerfFor`, `pmsBenchmarkPerfFor` and the `H`
members `aggEquityScoped`, `aggDebtScoped`, `aggAMC`, `aggLiquidity`, `computeOverlap`,
`eligibleOverlapFunds`, `isExpectedReturn`, `riskFlagged`, `netAllocation`, `tenureFor`, `orderSelected`,
`rollupReturns`, `effectiveReturn`, `buildOverlapPng`, `sortFundsByTaxonomy`, `defaultStrategy`, `acIdx`.
Amounts follow `corpusUnit` (Cr, or Lakhs = x100); fund AUM stays in crore. Side output after every deck
build: `window.__PPTX_LAYOUT = {slides, blocks, warnings}`.

### 4.4 Sibling hooks (load-time contracts)

| Sibling (tag in `index.html`) | Requires before it | Mutates / registers | Order | Writers |
|---|---|---|---|---|
| `Centricity_ExtraSlides.js` (~L1232) | nothing | `window.EXTRA_SLIDES` | independent | `update_market_slides`, `update_closing_slides` |
| `Centricity_PMS_AIF_Terms.js` (~L1233) | nothing | `window.PMS_AIF_TERMS` | read lazily by `parsePMSHoldings` | hand edit |
| `Centricity_June_Refresh.js` (~L5525) | `MASTER`, `EQUITY_ANALYTICS` | MASTER: drops every "GIFT City" row and appends `NEW_GIFT` (60); EQUITY_ANALYTICS: assigns the 12 `EQ` entries; sets the marker `__JUNE_REFRESH_APPLIED = true`. No longer stamps `DATA_DATES`. | before IRR | `add_reckoner_funds`, `merge_pms_aif_analytics` |
| `Centricity_IRR_Offshore.js` (~L5526) | MASTER after June | sets `irr_low/high` from `IRR` by exact name; removes the 5 `OFF_BASE` funds (name minus "(Inbound)/(Outbound)") and appends `OFFSHORE`; adds "Offshore Funds" to RATIONALE, BENCHMARKS (a string), LIQUIDITY_MAP; marker `__IRR_OFFSHORE_APPLIED = {irr, offshore}` | after June, before SIF | `rename_schemes`, `fold_duplicate_names`; hand edit |
| `Centricity_SIF_Refresh.js` (~L5527) | MASTER after IRR; `window.REFRESH` already assigned | removes every `SIF` / `Equity SIF` / `Hybrid SIF` row and every row whose normalised name (`_normSif`) matches a SIF, appends `SIF` (31; a MASTER band (`irr_low`/`irr_high`) is in force for a name that is not a key in `var IRR`, e.g. the 101 D113 peer bands, 24-Nov-2026); sets `DATA_DATES.sif` **unconditionally**; adds RATIONALE / BENCHMARKS "Hybrid SIF" and LIQUIDITY_MAP "SIF" only if missing; registers `REFRESH.parseSif`; marker `__SIF_REFRESH_APPLIED = {removed, dupRemoved, dupNames, added, total}` | last | `merge_sif_monitor`, `split_sif_add_mld`; hand edit |

Contract points (VERIFIED): the markers are not guards (E6); idempotence comes from filter-then-concat.
Each sibling body is wrapped in `try/catch` and reports a failure only with `console.error`, so
`verify_page` and CI do not see it (A30); `rekey_sif_analytics.js` does fail its gate on such a message.
Tools that execute siblings: `verify_page` and `pptx_layout.test` (all five), `rekey_sif_analytics`
(3-5; reads MASTER back), `fold_index_funds` (3-5, report only), `merge_sif_monitor` (SIF only, with an
empty MASTER). `bake_month` runs none.

### 4.5 Other cross-component contracts

| Contract | Definition | Consumers | Compatibility rule |
|---|---|---|---|
| `applyPmsPerformance()` | defined ~L2975, run ~L3054: for PMS/AIF records, alias (pinned or `null`) else fuzzy match (3 or more shared tokens); copies non-null perf fields onto the record and sets `_pms_source`; the exit load comes from `PMS_EXIT_LOAD_DESK` when the fund is there (3-Dec-2026, TASK-093); a record with `track` is skipped (group B), so the vendor file cannot change it (Neo Yield Enhancer) | page at load; captured by `bake_month` into the baseline; `H.isExpectedReturn` reads `_pms_source` | a change alters both the page and the next bake (section 8) |
| `linkIdcwToGrowth()` | defined ~L1462, run ~L1474: aliases IDCW analytics keys to their `(G)` name when missing | page at load; adds 0 today: every IDCW key's `(G)` name already exists (28 equity and 3 hybrid are identical baked copies; the 3 debt `(G)` entries hold their own data) | as above |
| UI -> helper globals | `__SELECTED_LOGO`, `__SELECTED_LOGO_ASPECT`, `__SELECTED_LOGO_VIEW` (all from `pickedLogo`), `__EQ_EXCLUDE`, `__DB_EXCLUDE` set by `App` (~L9131-9133) | `loadLogoData`, scoped aggregator defaults | rename all producers and consumers together |
| Upload status | rail handlers treat `{ok, message}` / `{ok:false, error}` and then call `onDataChanged`, which slices `window.MASTER` back into React state | every REFRESH parser | a parser must keep the `ok` / `message` / `error` keys |
| Share link `#p=` | `base64url(JSON {c: corpus, u: unit, r: riskProfile, s: [{n: fund name, p: pct, st?: strategy}]})`; the encoder `buildUrl` (~L7306, `btoa` ~L7318) is dead code inside the unrendered `SharePanel_REMOVED` (~L7298; listed as dead code in `ARCHITECTURE_AND_DEPENDENCY_MAP.md` section 5.5), so the page creates no new links today (Correction 2-Nov-2026); only the decoder `loadFromHash` (~L8894, called ~L9100) is live; names resolved through `H.resolveFundName` | anyone opening a link | **links already sent must keep decoding**: never rename or drop a key; add keys only as optional |
| Allocation sheet | download: sheet "Allocation", headers `Asset Class, Product Class, Instrument Name, % Total, Amount (Cr.)` plus a TOTAL row; upload: tolerant header match, names via `H.resolveFundName` (~L6604-6660) | owner round-trip | keep the headers readable by the upload |
| Preview server | `.claude/serve.js`: only `site/`, host 127.0.0.1, port `PORT` or 8080; `.claude/launch.json` config "playbook" | `verify-dashboard` skill, browser checks | never serve the repo root (D66) |

---

## 5. Tool CLI contract (D72)

### 5.1 Rules every tool follows (VERIFIED in code on 28-Oct-2026; `tool_inputs.test.js` guards only part of the Exit 2 rule, see that row)

| Rule | Detail |
|---|---|
| Dry run by default | writes only with `--apply`. Exceptions: `verify_page.js` never writes; `build_risk_matrix.py` always writes its fourth argument (a `.js` outside `site/`, else exit 2); `tools/lib/reck_parse.js` run as a command always writes its second argument |
| Exit 0 | every gate passed (a dry run would write; `--apply` wrote) |
| Exit 1 | a gate failed, in the dry run too; `--apply` then writes nothing |
| Exit 2 | usage or input error: unknown flag, stray word, value flag without a value, bad `--as-on`, missing or duplicate input, missing `--html` (or `--sibling` / `--js` / `--dir`); checked before anything is read; prints the `Usage: node tools/...` line or, for a bad `--as-on` in `bake_month` and `merge_analytics`, a `***` reason only (Correction 2-Nov-2026). 43 cases in `tools/test/tool_inputs.test.js` cover only two of the conditions above: an input path that does not exist (21 cases: source file, folder, or the `--dir` / `--monitor` / `--expense` / `--hybrid` / `--slides` value) and an `--html` (or `--sibling`) page that does not exist (22 cases). Each must exit 2 with a Usage line and no stack trace, and every case otherwise passes valid flags. The test also fails when a new top-level tool has no case. Unknown flag, stray word, value flag without a value, bad `--as-on`, a second input, and a missing `--html` on `merge_pms_performance` / `pin_pms_alias` / `merge_reckoner` have no automated test (KNOWN_ISSUES A32, TASK-076). Hand-probed on 2-Nov-2026: 25 of 25 tools exit 2 on an unknown flag and on a stray word; the 6 `--as-on` tools on a bad label; the 3 tools without `--html` (Correction 2-Nov-2026) |
| Gate lines | `GATE <name>: PASS` or `GATE <name>: *** FAIL ...`; `CHECK`, `WARN` and count lines never fail a run. Exceptions: `fold_duplicate_names` omits the `GATE` prefix; a few checks only print (e.g. `merge_pms_aif_analytics.js:191-192` prints `*** unresolved` without failing) |
| Writes | built in memory, written once through `blocklib` (atomic per file; a two-file write is two renames) |
| Owner-only overrides | `--accept-drops <n>` (`merge_reckoner`), `--allow-coverage-drop` (`merge_direct_equity_returns`), `--allow-shrink` (`rekey_sif_analytics`), `--allow-layout-change` and `--accept-missing <n>` (`merge_aif_performance`), `--accept-metrics-drop <N>` (`merge_risk_matrix`: waives only the metrics gate, only when N equals the keys that lose their Beta; D136) |
| Backups | before the first `--apply` of a run, copy the six deploy files to `backups/<YYYY-MM-DD>_pre-<YYYY-MM>-refresh/`; no tool makes the backup itself (`tools/README.md` section 1) |
| Default target | 18 tools default `--html` to `site/index.html` and find siblings beside it; `merge_sif_monitor` (`--sibling`), `update_market_slides` (`--js`), `update_closing_slides` (`--sibling`) default their sibling; **`merge_pms_performance`, `pin_pms_alias`, `merge_reckoner` have no default and exit 2 without `--html`** |
| `--as-on` style | long ("30th September 2026") for performance, analytics, pms, sif, look-through; short ("30 Sep 2026") for riskMatrix and `build_risk_matrix.py` |

Consumers of this contract: the `monthly-update` skill, `docs/MONTHLY_UPDATE_PROCESS.md`, `tools/README.md`
section 3, and every chat that reads gate lines.

### 5.2 Per-tool CLI and writes (USAGE lines read from code, 28-Oct-2026)

| Tool | CLI (`[...]` optional) | Writes with `--apply` |
|---|---|---|
| `rename_schemes.js` | `--monitor "<Regular monitor>.xlsx" [--html p] [--apply]` | MASTER names, six name-keyed stores, `var IRR` |
| `bake_month.js` | `--dir "<month folder>" --as-on "<long>" [--as-on-analytics "<long>"] --nav-date YYYY-MM-DD --nav-date-direct YYYY-MM-DD [--html p] [--apply]` (both NAV dates required since TASK-091B, real dates within 7 days of the as-on date, else exit 2) | DIRECT_PERF, MASTER, three analytics stores, MF_BENCHMARK_PERF, DATA_DATES performance + analytics |
| `fill_variant_analytics.js` | `--dir "<month folder>" [--html p] [--apply]` | three analytics stores |
| `rekey_sif_analytics.js` | `[--html p] [--allow-shrink] [--apply]` | three analytics stores |
| `merge_de_universe.js` | `"<Listed Direct Equity_<Month>.xlsx>" [--apply] [--html p]` | MASTER Direct Equity |
| `merge_direct_equity_returns.js` | `"<returns workbook>" [--apply] [--html p] [--allow-coverage-drop]` | MASTER DE `r3m..r5y` |
| `merge_expense_exitload.js` | `--expense x.xlsx --exitload y.xlsx [--apply] [--html p]` (either suffices) | MASTER expense, exit_load; DIRECT_PERF expense |
| `merge_sif_monitor.js` | `"<SIF Monitor_<date>.xlsx>" --as-on "<long>" --nav-date YYYY-MM-DD [--sibling p] [--apply]` (both required; the Regular file only: Direct rows fail a gate, exit 1) | `var SIF` + `DATA_DATES.sif` line |
| `merge_fund_managers.js` | `"<Fund Manager Data_<date>.xlsx>" [--html p] [--apply]` | MASTER fund_mgr |
| `datapack_risk_workbook.js` | `"<extracted pack folder>" --out "<xlsx>" [--cycle YYYY-MM-DD] [--html p] [--pins p] [--apply]` (`--pins` for tests) | the risk-ratios workbook and a review TSV only (never the page) |
| `merge_risk_matrix.js` | `"<Fund Risk Ratios ... .xlsx>" --as-on "<short>" [--html p] [--accept-metrics-drop <N>] [--apply]` | RISK_MATRIX (full) + riskMatrix line |
| `update_market_slides.js` | `--slides <dir> [--deck <desk.pptx>] [--js p] [--apply]` (`--deck` needs `--slides`) | `EXTRA_SLIDES.market`, `EXTRA_SLIDES.marketDeck` (with `--deck`; removed without) |
| `merge_pms_performance.js` | `"<PMS_Scheme_Performance_<Month Year>.xlsx>" --as-on "<long>" --html site/index.html [--apply]` | PMS_PERFORMANCE.pms, PMS_PERF_ALIAS repins, DATA_DATES.pms |
| `pin_pms_alias.js` | `--html site/index.html [--apply]` | PMS_PERF_ALIAS pins |
| `merge_reckoner.js` | `"<Reckoner .pptx>" --html site/index.html [--accept-drops n] [--apply]` | CENTRICITY_SELECT |
| `add_reckoner_funds.js` | `"<Reckoner .pptx>" [--html p] [--usd-inr 88] [--apply]`; an `ADD` entry may carry an owner `irr` range | MASTER, CENTRICITY_SELECT, PMS_PERF_ALIAS, `var NEW_GIFT` |
| `debt_ytm_bands.js` (4-Dec-2026, TASK-091A) | `--monitor --as-on --nav-date --ytm-as-on --prev-site --prev-monitor` (once or twice) `[--direct-monitor] [--site d] [--out d] [--compare json] [--apply]` and three overrides (`tools/README.md`) | `var IRR` and MASTER `irr_low` / `irr_high` of the funds of `H.isDebtMutualFund`, DATA_DATES.debtYtm. Reads `H.isDebtMutualFund`, `getAMC`, `REFRESH.parseMfMonitor`, the text of `DEBT_YTM_EXCLUDED` (plain strings only), the decision table of `docs/DECISIONS.md` (a row starts with `\| D<n> \|`) and `tools/data/debt_ytm_map.json` |
| `merge_aif_performance.js` | `"<Reckoner .pptx>" [--html p] [--allow-layout-change] [--accept-missing n] [--apply]` | PMS_PERFORMANCE.aif (+ .benchmarks) |
| `merge_pms_aif_analytics.js` | `"<PMS & AIF Analytics <Month Year>.xlsx>" --as-on "<long>" [--html p] [--sheet name] [--apply]` | EQUITY_ANALYTICS, `var EQ`; never DATA_DATES |
| `merge_bond_list.js` | `"<Bond List.xlsx>" --desk <Invictus or OneDigital> [--sheet "<tab>"] [--apply] [--html p]` | MASTER Bonds of that desk |
| `update_closing_slides.js` | `--dir "<render dir>" [--sibling p] [--apply]` | `EXTRA_SLIDES.disclaimer`, `.thankyou` |
| `merge_analytics.js` | `--hybrid "<xlsx>" --as-on "<long>" [--equity x] [--debt x] [--html p] [--apply]` (any one workbook) | given stores + DATA_DATES.analytics |
| `rebuild_directperf.js` | `"<Direct monitor.xlsx>" --nav-date YYYY-MM-DD [--html p] [--apply]` (`--nav-date` required since TASK-067; checked after the source and page paths, exit 2) | DIRECT_PERF (full) |
| `fold_duplicate_names.js` | `--monitor "<monitor>.xlsx" [--html p] [--apply]` | MASTER, six stores, `var IRR` (only when a fold exists) |
| `fold_index_funds.js` | `[--html p] [--apply]` | MASTER |
| `split_sif_add_mld.js` | `[--html p] [--apply]` | MASTER (MLD record if missing), `var SIF` |
| `verify_page.js` | `[site folder]` (no flags) | nothing |
| `build_risk_matrix.py` | `<NAV workbook> <page> "<short label>" <out.js outside site/> [--rf decimal]` | the named `.js` (always) |
| `tools/dev/rehearse.js` | `--old <root> [--old-site dir] [--new root] [--case a,b] [--list] [--keep]` | disposable copies only |
| `tools/dev/render_pptx.ps1` | `-Deck <pptx> -OutDir <dir> [-Width 1600] [-Height 900]`; exit 2 if the deck is missing, the path is 255 characters or more, or OutDir is inside the repo outside `_testdata\` | PNGs + `bounds.jsonl` |
| `tools/dev/check_pptx_bounds.js` | `<bounds.jsonl>`; exit 1 on a problem, 2 on bad input | nothing |

---

## 6. `verify_page.js` output and CI expectations

Output of `node tools/verify_page.js site` on 19-Nov-2026 (OPS-02, the October 2026 Reckoner run, branch
`data/2026-09-5`; exit 0; the 28-Oct-2026 snapshot it replaces had Select 178, pms 692, aif 12, PMS_PERF_ALIAS 27 (4 null),
EQUITY_ANALYTICS 1205 and MASTER PMS with perf 23 of 27):

```
MASTER effective          7686
CENTRICITY_SELECT         185   (keys present in MASTER: 185)
  with rationale          135
  with risk ratios        46
  with details            53
PMS_PERFORMANCE.pms       696
PMS_PERFORMANCE.aif       11
PMS_PERFORMANCE.benchmark 4
PMS_PERF_ALIAS            29   (null pins: 1)
EQUITY_ANALYTICS          1231
RISK_MATRIX               1088
PMS_AIF_TERMS             73
EXTRA_SLIDES              7
DATA_DATES                {"performance":"30th September 2026","analytics":"31st October 2026","pms":"30th September 2026","sif":"30th September 2026","riskMatrix":"30 Sep 2026"}
duplicate MASTER names    0
file ends </html>         yes
MASTER PMS with perf      28 of 29
```

| Aspect | Contract (VERIFIED, `tools/verify_page.js`) |
|---|---|
| Method | runs every `<script>` of `<dir>/index.html` in document order in a vm with a `window` / `document` shim; local `src` scripts read from disk; CDN (`https?:`) scripts skipped |
| Error filter | hides only `: (React or ReactDOM or Chart or XLSX or PptxGenJS) is not defined` at the end of a message (A23) |
| Exit 1 (`*** VERIFY FAILED: ...`) | `MISSING SIBLING`; duplicate MASTER names; file not ending `</html>`; any other script error; Select keys missing from MASTER (`:90-96`) |
| Exit 2 | the folder has no `index.html` |
| Not checked | any count against an expected value; `DATA_DATES` freshness or `sif` not a dash; top-10 Large Cap; scale or outliers; HYBRID / DEBT / DIRECT_PERF counts (not printed); a sibling's swallowed error (A23, A30, A31; TASK-042) |

CI (`.github/workflows/pages.yml`; VERIFIED): runs on every pull request, every push to `main` and on
manual dispatch; `permissions: contents: read`; actions pinned to full SHAs; `persist-credentials: false`.

| Job / step | Requirement |
|---|---|
| `verify` / Six-file deploy set is present | `test -s site/<f>` for `index.html` and the five siblings |
| `verify` / Unit tests | Node 24; `npm ci --no-audit --no-fund`; `node tools/test/run.js` exits 0 |
| `verify` / Parity gate | `node tools/verify_page.js site` with `pipefail`, then greps: no line containing `MISSING SIBLING` (`grep -q`, a substring match) and exact-line matches (`grep -qx`) for `duplicate MASTER names    0`; `file ends </html>         yes`; `script errors (excluding the CDN globals): 0`; then an equality test (awk, sed and a shell test) that the `CENTRICITY_SELECT` line's second field equals the number after `MASTER: ` (Correction 2-Nov-2026) |
| `publish` | `needs: verify`; only when the event is not a PR and the ref is `refs/heads/main` (a push to `main` or a manual run on `main`); uploads `site/` and deploys to the `github-pages` environment. Merge = publish within minutes; `main` has no branch protection (R9) |

Coupling: the greps match `verify_page.js` labels **including their padding** (four spaces after
"duplicate MASTER names", nine after "file ends </html>"). Any change to those `console.log` labels must
change `pages.yml` in the same PR, or the gate fails (INFERRED from the patterns). Expected values for a
healthy build are the headline counts in CLAUDE.md and `docs/PROJECT_STATE.md`; after a data refresh they
change and are recorded in the update log.

---

## 7. PowerPoint export design system (D82)

Added by PR #26 (`625fdd5`, merge `5d39821`, 22-Oct-2026); VERIFIED absent at the transfer baseline.
Lives inside the EXPORTS IIFE (`const DS = {` ~L4290; `function buildDeck` ~L4615). Rules for callers are
also in [`docs/OPERATING_MANUAL.md`](../OPERATING_MANUAL.md), section "The deck is laid out by
measurement".

### 7.1 The measured-layout API

| Element | Contract |
|---|---|
| `DS` (~L4290) | `W 13.333`, `H 7.5` (LAYOUT_WIDE, inches); content edges `X 0.25`, `R 13.083`, `CW = R - X`; `TOP 1.08` (first content y below the header band and gold strip); `FOOT 7.34` (bottom of the footer zone; gold rule at 7.40); `STAMP_H 0.26`, `GAP 0.14`, `LINE 1.2` (line height = 1.2 x font size), `STAMP_W 3.7`, `PNUM_W 0.45`, `TITLE_W 11.0`; type scale `pt {title 22, titleMin 16, h2 13, note 8.5, stamp 10, pnum 9}`; `CELL_M [0.04, 0.07, 0.04, 0.07]` inches; `BORDER` 0.5 pt BFBFBF |
| `TXT` (~L4310) | `width(s, pt, bold)` in inches from one fixed Cambria advance-width table (unknown characters err wide); `lines(s, w, pt, bold)` greedy word wrap with `SLACK 0.97`, memoised; `longestWord`. Font-independent, so Node tests and the browser agree |
| `applyMaster(slide, title, logoData)` (~L4369) | header band, gold strip, title upper-cased and shrunk a point at a time (not below 16) to fit `TITLE_W`, logo on every slide (white ink on the band; `logoData` is the object of `loadLogoData`, `{ aspect, onDark, onLight }`, since TASK-092), gold footer rule, slide number |
| `footerBlock(notes, stamp)` / `drawFooter(slide, fb)` (~L4389-4412) | notes wrap to the width left of the stamp and grow upward from the footer line; the "as on" stamp sits bottom right; returns `bottom`, the lowest y content may reach |
| `contentSlide(title, notes, stamp)` (~L4663, inside `buildDeck`) | the only sanctioned way to start a native content slide; returns `{s, bottom}` |
| `columnWidths(cols, rows, width)` (~L4468) | `cols = [{wrap, min, prefer}]`; returns widths, or `null` when the columns cannot fit at their minimum |
| `rowHeights(rows, colW)` (~L4445) | per-row heights from `TXT.lines` and each cell's margin (default `DS.CELL_M`), honouring spans |
| `planTable(spec)` (~L4538) | `spec = {cols, build(pt) -> {header, body:[{cells, level, label}], sticky}, width, avail, sizes:[pt...], pagePt, leaf, context?, balance?}` -> `{pt, colW, pages:[{rows, heights, height}]}`: the largest size at which the whole table fits `avail`; otherwise pages at `pagePt` with the header repeated, sticky (total) rows on every page, no page ending on a group heading, a "(continued)" row. Never drops a row, column or total |
| `drawTable(slide, page, colW, x, y)` (~L4594) | writes `DS.CELL_M` into every cell without a margin; `rowH = page.heights`; `w = sum(colW)`; `autoPage: false` |
| Layout log `place(slide, kind, x, y, w, h, limit = DS.FOOT)` (~L4633) | a block outside `X..R`, above `TOP` or below its limit is a warning (`console.warn('[pptx layout] ...')`) kept in `window.__PPTX_LAYOUT.warnings` |

### 7.2 What callers may and may not do

| May | May not |
|---|---|
| build rows with `build(pt)`, pass them to `planTable`, draw each page with `drawTable` on a `contentSlide` | fix rows per slide, row heights or note positions |
| place content between `DS.TOP` and the `bottom` that `contentSlide` returns, and log it with `place()` | use pptxgenjs `autoPage` (its slides skip `applyMaster`) or rely on `fit: 'shrink'` |
| continue a table on numbered "(i/n)" slides | draw a table cell without a margin outside `drawTable` (pptxgenjs then adds its own margins and rows outgrow the plan) |
| use `TXT` for any text that must fit | assume table width = `w` (it is `sum(colW)`); note cell `margin` is inches but a text box `margin` is points |
| keep the slide order of PRD 9.2 and the GRAND TOTAL on every Investment Option page | add a seventh deploy file or a new library |

Known deviations (do not copy them): the Construct and Net Asset Allocation tables are drawn with
`slide.addTable` at fixed positions without cell margins (C44); `listTable` analytics tables draw only
`pages[0]`, so a second page would vanish without a warning (C45). TASK-069 fixes both.

### 7.3 Guards

| Guard | Checks | Where | Status 28-Oct-2026 |
|---|---|---|---|
| `tools/test/pptx_layout.test.js` | runs the page and siblings with a recording PptxGenJS; unit test of `planTable` (90-row table paged, header and TOTAL on each page, no orphan heading, "(continued)" rows); `TXT.width` sanity; 7 rule-picked portfolios: no alert, `__PPTX_LAYOUT.warnings` empty, tables and charts inside the frame (table bottom <= `FOOT - STAMP_H` = 7.08), text boxes inside 7.40, each instrument once per table family, GRAND TOTAL on every Investment Option page, numbered continuation titles; every single-tab export for two portfolios | `npm test`, CI | 798 passed, 0 failed (VERIFIED, writer re-run) |
| `tools/dev/render_pptx.ps1` + `check_pptx_bounds.js` | PowerPoint's own layout via COM: off-canvas shapes, a table whose real bottom passes 7.08, text taller than its box | manual, Windows + PowerPoint; renders outside the repo or under `_testdata\` | not run for this package |
| `window.__PPTX_LAYOUT.warnings` | empty after a real export in the browser | manual ([`docs/TESTING.md`](../TESTING.md) section 3) | not run for this package (TASK-064) |

`check_pptx_bounds.js:18` hard-codes `FOOT = 7.08`, which equals `DS.FOOT - DS.STAMP_H`: change both
together (VERIFIED).

---

## 8. Ripple list (what must change together)

| If this changes | Change these in the same PR | Guard that catches a miss |
|---|---|---|
| A block's prefix or literal form | every tool that locates or splices it (section 3.1 callers), `tools/dev/rehearse.js` (compares ten prefixes), `tools/test/blocklib.test.js`, `verify_page.js` if printed | `blocklib.locate` throws; blocklib test |
| MASTER field names or scale | `parseMfMonitor`, `parseMfMonitorDirect`, `tools/lib/direct_perf.js`, the `H.toDirect` key list, the `applyPmsPerformance` field list, `H.isExpectedReturn`, every merge tool that writes the field, export formatting (x100), `parseSif` / `var SIF` rows, `NEW_GIFT` / `OFFSHORE` record shapes | none beyond counts; `financial-data-reviewer` |
| DIRECT_PERF field set or scale | `tools/lib/direct_perf.js`, page `parseMfMonitorDirect`, `merge_expense_exitload`, `H.toDirect` | `rebuild_directperf` scale gates |
| Analytics record shape | `parseAnalytics`, `parsePMSHoldings`, `merge_pms_aif_analytics`, June `var EQ`, `H.hasEqHoldings` / `hasDbHoldings`, the aggregators, `fundRatingBuckets`, overlap, `equityFraction`, `rekey_sif_analytics`, `fill_variant_analytics` | layout test (indirectly) |
| A fund's name (rename) | MASTER `name` / `prev_name` / `prev_names`, the six name-keyed stores and `var IRR` (all via `rename_schemes.js`). **Not covered by `rename_schemes`:** PMS_PERFORMANCE / PMS_PERF_ALIAS keys, PMS_AIF_TERMS, `var SIF`, `NEW_GIFT`, `OFFSHORE`, `var EQ`, `pins.json` | Select canary in `verify_page` / CI; `rename_schemes` gates |
| The Monitor sheet set | `SHEET_MAP` or `REFRESH_ONLY_SHEETS` (and `DEBT_STYLE_SHEETS` if debt-style) in `site/index.html`; `rename_schemes.js` `SHEET_SUB` for a mapped sheet; `parser_refresh_only.test.js` if behaviour changes | `bake_month` "fund rows on unrecognised Monitor sheets" gate |
| `REFRESH` return shape | `bake_month.js:156-171, 216-222`; UI handlers (`ok` / `message` / `error`) | `parser_refresh_only.test`; the bake FAILS if `unclassified` is missing |
| Parser code or load-time code in `index.html` | rehearse with `--old-site` (A27); treat as a data change; keep the marker comment used by `parser_refresh_only.test.js` | tests; rehearsal |
| Sibling order or script tags | keep June -> IRR -> SIF, all after `window.REFRESH = REFRESH` and MASTER; `verify_page`, `pptx_layout.test`, `rekey_sif_analytics`, `fold_index_funds` assume this order; CI six-file list | CI six-file step; `MISSING SIBLING` |
| Folding a sibling into `index.html` (C1, TASK-045) | every tool that reads or writes that sibling (`rename_schemes`, `fold_duplicate_names`, `rekey_sif_analytics`, `merge_sif_monitor`, `merge_pms_aif_analytics`, `add_reckoner_funds`, `split_sif_add_mld`, `fold_index_funds` (report only; Update 2-Nov-2026)), the 12 legacy SIF rows, the CI file list, `verify_page`, docs | CI |
| `DATA_DATES` key or label style | `blocklib.setDataDate` / `checkAsOn`, the two anchored lines and their regexes (`merge_risk_matrix.js:241`, `merge_sif_monitor.js:125-126`), the 29 page readers, `dataAsOf`, `dataDatesLine` (D131: a new key shows in the header line only when added to its list) | blocklib test; tool gates; `labels_notes.test.js` (date-line cases) |
| `verify_page.js` printed labels | `.github/workflows/pages.yml` greps; `docs/TESTING.md` section 1; `docs/PROJECT_STATE.md` | CI fails |
| Tool flags or exit behaviour | `tools/test/tool_inputs.test.js` cases; `tools/README.md` section 3; `docs/MONTHLY_UPDATE_PROCESS.md`; the `monthly-update` skill | `tool_inputs.test` catches only a new top-level tool with no case and a regression of the missing-path / bad-`--html` exit 2. Exits for unknown flag, stray word, value-less flag, bad `--as-on` and absent `--html` are unguarded (A32, TASK-076): hand-probe them or add cases (Correction 2-Nov-2026) |
| `blocklib` write semantics | all 24 writing tools; `blocklib.test.js`; the backup rule | blocklib test |
| Design-system constants (`DS`, the `TXT` table) | every `buildDeck` slide; `pptx_layout.test.js` frame checks (`DS.X`, `DS.R`, `DS.FOOT`, `DS.STAMP_H`); `check_pptx_bounds.js` `FOOT = 7.08` | layout test; manual render |
| An `H` single predicate | the predicate only; never re-inline it at a consumer | review only (no automated guard) |
| `pins.json` names | all four loaders; the `trailing_space` lists | loaders exit 1 on an edge-space mismatch |
| `EXPORTS` signatures | `App` callers; `pptx_layout.test.js` (`exportPpt`, `exportTabSlide`, `_ds`) | layout test |
| Share-link payload keys (`c, u, r, s[n, p, st]`) | `loadFromHash` (and `buildUrl` in `SharePanel_REMOVED` if it is ever revived), plus decoding of links already sent (Correction 2-Nov-2026) | none |
| CDN versions | forbidden without the owner; `xlsx` must equal `package.json` 0.18.5; SRI hashes on the script tags | none |
| `PMS_PERFORMANCE.benchmarks` (index names or fields; the source of the index rows since TASK-093, C41, DEC-OPEN-27) | `pmsBenchmarkPerfFor` and its three readers; `PMS_BM_FOR_SUB`; `merge_aif_performance` / `merge_pms_performance`; `DATA_DATES.pms` is the date clients see over these rows, and the AIF step does not set it (C57) | `fund_terms.test` (every index has a monthly figure; the rows equal it in all seven periods) |
| `track` / `ret_note` on a record (12: 8 `track`, 4 `ret_note`) | the fund performance tables on screen, in Excel and in the deck; `H.perfValue`; the two weighted rows; `applyPmsPerformance` (skips a record with either); `H.isAbsoluteSi` through `H.perfRow` (`track.si_abs` must be true or false where `track.si` stands: `absolute_si.test`) | `fund_terms.test`, `status_notes.test` |
| The Select cards (44 corrected, "Updated from: Investment Reckoner, November 2026") and the hand-kept lists `H.BEFORE_PERF_FEE`, `H.CLOSED_FUNDS`, `H.RESTRICTED_INTL`, `H.FOCUSED_LIST`, `H.MIN_BY_NAME` | picker, switch list, Section 4, Select card, the notes under the tables (`H.returnBasisNote`, `H.statusNote`), the minimum gates; nothing refreshes the cards (`merge_reckoner.js` keeps retained cards byte for byte, C110) | `status_notes.test` |

---

## 9. Open problems in the contracts (tracked elsewhere; do not fix during unrelated work)

| Problem | Contract affected | Tracked in |
|---|---|---|
| PMS/AIF benchmark rows read a static literal no tool writes; `PMS_PERFORMANCE.benchmarks` is write-only | 2.3 (a), (b) | CLOSED 3-Dec-2026 (TASK-093, PR #83; C41, DEC-OPEN-27, TASK-065, D121): the rows read the monthly block |
| 12 RISK_MATRIX keys are unreachable after the SIF sibling runs; `merge_risk_matrix.js` checks keys against the baseline MASTER | 2.2, 2.3 (a) | C42; TASK-066 |
| No `si` bound in the MF bake; one ETF carries 297,765% since inception | 2.3 (a), 2.5 | C43 (P1); TASK-067; DEC-OPEN-07 |
| Two PMS/AIF holdings parsers (page and tool) | 4.2 | A29; TASK-068 |
| A sibling's error is swallowed; CI cannot see it | 2.5, 4.4, 6 | A30; TASK-042 |
| Two CLAUDE.md invariants not enforced by `verify_page` / CI | 2.5, 6 | A31; TASK-042 |
| Two deck tables bypass `drawTable`; `listTable` draws only page 1 | 7.2 | C44, C45; TASK-069 |
| Two Direct-plan builders (page and tool) | 3.2, 4.2 | A7; TASK-039 |
| Performance buckets defined three times | exports, UI | C29; TASK-046 |
| `RISK_MATRIX_BENCH_SD` has no reader; `c` dropped | 2.3 (b) | C10; TASK-053 |
| Sibling markers described as guards in the docs | 4.4 | E6 |

---

## 10. Change history

Add one row per interface change, in the same PR as the change. Rows before version 1 of this file are
reconstructed from git (VERIFIED commits) so the successor knows which contracts are recent.

| Date | Interface | Change | PR / commit | Chat | Consumers updated in the same PR | Evidence |
|---|---|---|---|---|---|---|
| 16-Oct-2026 | `blocklib` API; `verify_page` exit codes | `locate` refuses more than one literal; added `literalOffsets`, `spliceBlocks`, `writeFileAtomic`, `writeFilesAtomic`, `checkAsOn`, `replaceOnce`, `setDataDate` (the handover baseline exported only `locate`, `read`, `writeBlocks`, `matchEnd`); `verify_page` exits 1 on a hard failure | PR #3, `32943e8` | MOD-01 | writing tools; unit tests added | `blocklib.test.js` |
| 19-Oct-2026 | CDN script tags | SRI `integrity` + `crossorigin` on all five | PR #12, merge `792692d` | MOD-01 | - | D77 |
| 19-Oct-2026 | Share-link decoding | names resolved through `H.resolveFundName` (payload unchanged) | PR #12, merge `792692d` | MOD-01 | `loadFromHash` | C14 |
| 19-Oct-2026 | `REFRESH` sheet lists and return shape | `REFRESH_ONLY_SHEETS` (4) added; unknown sheets reported and fail the bake | PR #17, merge `8e187ae` | MOD-01 | `bake_month.js`; `parser_refresh_only.test.js` | D80 |
| 21-Oct-2026 | Tool CLI exit codes | every tool exits 2 on a missing input or `--html` path | PR #19, merge `699978b` | NB-02 | `tool_inputs.test.js` (43 cases) | D72 |
| 21-Oct-2026 | `blocklib.writeFileAtomic` | rename retried on `EPERM` / `EBUSY` / `EACCES`; temp file always removed | PR #20, `5eaf8db` | NB-02 | all writing tools (no API change) | `blocklib.test.js`; R6 |
| 21-Oct-2026 | `tools/dev/rehearse.js` CLI | `--old-site <dir>` seeds the old side from another `site/` | PR #23 (code inside merge commit `18abff3`) | NB-02 | `docs/TESTING.md` | A27 |
| 22-Oct-2026 | `EXPORTS`, deck layout | design system `DS` / `TXT` / `planTable` / `drawTable` / `contentSlide`; `_ds` test hook; `window.__PPTX_LAYOUT`; `*` marker via `H.isExpectedReturn` | PR #26, `625fdd5`, merge `5d39821` | NB-03 | `pptx_layout.test.js`; `check_pptx_bounds.js`; OPERATING_MANUAL | D82, D83 |
| 28-Oct-2026 | (this file) | Version 1 written; no interface changed | merge of `handover/mod-01-to-mod-02-20261028` | MOD-01 | - | baseline `2b2a397` |
| 2-Nov-2026 | (this file) | Version 2: description corrections only (tool CLI guard in 5.1 and section 8, share-link encoder, dormant sibling additions, parity-gate greps, `parseMfMonitor` consumer lines, ripple list); no interface or code changed | this PR (branch `docs/mod-02-validation-20261102`) | MOD-02 | - | TASK-016 audit findings interfaces-architecture:D-01 to D-03 and D-09 to D-12 in `docs/update-log/2026-11-02_task-016-validation.md` |
| 3-Dec-2026 | `si_abs` (MASTER, DIRECT_PERF, `var SIF`), `H` +4 keys, `parseSif` and the two MF parsers, NAV dates of `bake_month` and `merge_sif_monitor` | since-inception figures are yearly or absolute, marked "#" (D116, D123); both NAV dates required | TASK-091B, branch `data/2026-12-task091b-abs-si` | OPS-04 | screen, Excel, deck, Master Data, `verify_page`, `rebuild_directperf`, `rehearsal_cases.js` | `absolute_si.test.js` (132) |
