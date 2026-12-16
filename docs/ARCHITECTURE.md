# Architecture

The system is deliberately simple: a static page with its data embedded, a handful of scripts that
patch that data when the page loads, and offline Node tools that splice each month's data into the
page. There is no server, database, build step, login or persistence.

```
                     ┌────────────────────────── offline, on the owner's machine ───────────────────────────┐
 monthly workbooks ─►│ tools/*.js  (dry-run → gates → --apply)                                              │
 (monthly-updates/)  │   read xlsx/pptx with xlsx@0.18.5 + tools/lib/pptx.js                                 │
                     │   run the page's own parsers in a Node vm (bake = upload)                             │
                     │   splice window.* literals via tools/lib/blocklib.js ──► site/index.html + siblings   │
                     └────────────────────────────────────────────────────────────────────────────────────────┘
                                         │ git push (branch → PR → verify → main)
                                         ▼
                     GitHub Actions: verify job (six files + tools/verify_page.js parity gate) → Pages publishes site/
                                         │
                                         ▼  browser (desktop, Chrome/Edge)
   index.html ─► CDN libs ─► inline data blocks (MASTER, analytics, Select, …) ─► window.H helpers ─► REFRESH parsers
             ─► EXPORTS ─► siblings 3–5 mutate the globals ─► inline RISK_MATRIX ─► React UI (createRoot)
   user picks + allocates in memory ─► Excel (SheetJS) / PowerPoint (PptxGenJS) generated in the browser
```

## 1. Components and boundaries

| Component | Location | Responsibility | Boundary rule |
|---|---|---|---|
| Page shell, CSS, UI | `site/index.html` (compiled React 18, no JSX at runtime) | Layout, sections 1–6, Master Editor, rails | Edit the compiled `React.createElement` code directly, matching the style; never restyle during data work |
| Reference data | inline `<script>` blocks defining `window.*` globals | Universe, analytics, Select, benchmarks, PMS performance, risk matrix | Changed only through `tools/` (blocklib) |
| Load-time overrides ("siblings") | `site/Centricity_*.js` (5 files) | Patch the globals on every page load | The data they own must be edited **in them** (PRD §11.5) |
| Business logic | `window.H` helpers in `index.html` (~L1446-2929) | KPIs, plan switch, look-through, credit buckets, overlap, tenure, liquidity, name resolution | Single predicates - never re-inline `isHybridScheme`, `isEquitySIF`, `isSelfDescribingDebt`, `creditBucket`, `isNonStockName` (TASK-086, D111); FoF pins in `H.FOF_UNDERLYING` are keyed by MASTER name (C88). Hand-kept lists keyed by exact MASTER name (TASK-093 group B, not merged): `BEFORE_PERF_FEE`, `CLOSED_FUNDS`, `RESTRICTED_INTL`, `FOCUSED_LIST`, `MIN_BY_NAME`, read through `fundTags`, `rangeWords`, `returnBasisNote`, `statusNote`, `minNeeded`; no tool refreshes them or the 44 corrected Select cards (C110) |
| In-browser parsers | `window.REFRESH` (~L3177-3944) + `REFRESH.parseSif` (SIF sibling) | Session-only uploads; **also reused by the tools** so a bake equals an upload | The Monitor sheet lists (`SHEET_MAP`, `DEBT_STYLE_SHEETS`, `REFRESH_ONLY_SHEETS`) live here; `bake_month.js` reads what the parser reports, and `rename_schemes.js` keeps only a sub-category mirror of `SHEET_MAP` (`SHEET_SUB`) (D80) |
| Exports | `window.EXPORTS` (~L3945–5521) | `exportXlsx`, `exportPpt`, `exportTabSlide`, `exportMaster` | Client-side only; every native slide goes through the PowerPoint design system (D82); slide masters hold the logo, every table is framed, the Excel analytics sheets are centred through `XLSX.CFB` (D131) |
| Monthly tools | `tools/*.js`, `tools/lib/*.js`, `tools/build_risk_matrix.py` | Turn source workbooks into new data blocks | Dry-run default; refuse rather than guess |
| Verification | `tools/verify_page.js`, `.github/workflows/pages.yml` | Run the page's scripts in a vm and print the true in-browser state; gate publishing | — |
| Preview | `.claude/serve.js` | Serve `site/` on 127.0.0.1:8080 | Never serve the repo root |

## 2. The six-file deploy and load order

| # | Loaded at (`site/index.html`) | File | Effect |
|---|---|---|---|
| 1 | `<head>`, L1232 | `Centricity_ExtraSlides.js` | `EXTRA_SLIDES` (3 dividers, 6 market slides, disclaimer, thank-you; 2001×1125 images) |
| 2 | L1233 | `Centricity_PMS_AIF_Terms.js` | `PMS_AIF_TERMS` (73: exit load + IRR band for new PMS/AIF) |
| 3 | after `#root`, L5525 | `Centricity_June_Refresh.js` | Replaces the GIFT City bucket; re-assigns 12 PMS/AIF look-throughs |
| 4 | L5526 | `Centricity_IRR_Offshore.js` | IRR bands for ~2,065 funds by exact name; 4 funds -> Offshore Funds; RATIONALE/BENCHMARKS/LIQUIDITY entries. **After #3.** |
| 5 | L5527 | `Centricity_SIF_Refresh.js` | Replaces SIF rows with 30 (Equity SIF 16, Hybrid SIF 14); sets `DATA_DATES.sif`; registers `REFRESH.parseSif`. **After #4.** |
|   |  | (D130) | Also copies its `SIF_DIRECT` store (Direct SIF figures) into `window.DIRECT_PERF`, after the rows, in a try of its own; sets `DATA_DATES.sifDirect`; reports `window.__SIF_DIRECT_APPLIED` (read by `verify_page`). |

Each sibling sets a marker (`window.__JUNE_REFRESH_APPLIED`, `window.__IRR_OFFSHORE_APPLIED`,
`window.__SIF_REFRESH_APPLIED`) that no page code reads (the only reader is `tools/merge_sif_monitor.js:76`,
for a printout). Re-running a sibling is harmless because each one filters out what it owns, then
concatenates or assigns. Baseline MASTER 7,672 -> effective 7,682 after the siblings. The risk matrix is baked
inline (`window.RISK_MATRIX` at `site/index.html:5533`); the old
unloaded `Centricity_Risk_Matrix.js` moved to `docs/archive/` on 19-Oct-2026 (D78). Deploying `index.html` without the siblings
silently reverts data - the CI `verify` job refuses a deploy with a missing sibling.

**What the bake captures.** `tools/bake_month.js` runs every inline `<script>` block of `site/index.html`
that has no `src`, except the block that calls `ReactDOM.createRoot`, in a Node vm, and writes the resulting
data globals back into their embedded blocks (`tools/bake_month.js:75-114` and `:233`); the five siblings are
not run. The page's inline load-time code therefore runs too (for example `linkIdcwToGrowth()` at
`site/index.html:1474` and `applyPmsPerformance()` at `:3054`; it skips a record that has `track` or `ret_note`, TASK-093 group B; checked 3-Dec-2026 at `site/index.html:3252`), and what it does to `MASTER` is baked in: 35
baseline `MASTER` records carry `_pms_source` (34 Equity, 1 Debt; counted with `tools/lib/blocklib.js` on
`c0fb2dd`), so the baseline block holds PMS/AIF overlay fields. That those 35 come from the bake's capture is
an inference.

## 3. Line map of `site/index.html` (re-derived 22-Oct-2026 with the PowerPoint design system, D82; drifts with every edit)

| Lines | Block |
|---|---|
| L4–1223 | CSS (liquid-glass layer from ~L845) |
| L1224–1228 | CDN scripts: React/ReactDOM 18.3.1 (unpkg), Chart.js 4.4.0 (`dist/chart.umd.js`), xlsx 0.18.5, pptxgenjs 3.12.0 (jsDelivr) — pinned, with SRI `integrity` and `crossorigin` since 19-Oct-2026 (D77) |
| L1229–1231 | `CENTRICITY_LOGO`, `DIRECT_PERF` (1,689), `LOGO_PRESETS` |
| L1232–1233 | siblings 1–2 |
| L1238 / L1290 | `BENCHMARKS` (dead description map) / `RATIONALE` |
| L1365 / L1383 | `LIQUIDITY_MAP` / `AMC_PREFIXES` |
| **L1434** | **`MASTER` — 7,672 baseline records** |
| L1435–1440 | `EQUITY_ANALYTICS` 1,203 · `HYBRID_ANALYTICS` 264 · `DEBT_ANALYTICS` 511 · `BONDS`/`PMS_HOLDINGS` (empty) · `CENTRICITY_SELECT` 178 |
| L1444 / L1448 | `MF_BENCHMARK_PERF` (47 sheets) / `DATA_DATES` |
| L1446–2929 | `window.H` helpers (`window.H` exposed L1898; extensions from L1907; `isFallbackReturn` / `isExpectedReturn` ~L1945–1970 (D83); credit helpers ~L2167–2227) |
| L2930–3176 | Config: risk profiles (L2932), strategies, live `BENCHMARKS` (L2960), `PMS_PERFORMANCE` (L2966), `PMS_PERF_ALIAS` (L2972) |
| L3177–3944 | `window.REFRESH` parsers: `SHEET_MAP` L3185–3232, `DEBT_STYLE_SHEETS` L3234–3239, `REFRESH_ONLY_SHEETS` L3248–3250, `parseMfMonitor` L3312, `parseMfMonitorDirect` L3517, `parseAnalytics` L3629; exposed L3942 |
| L3945–5521 | `window.EXPORTS`: Excel export; PowerPoint design system from L4285 (`DS`, `TXT`, `applyMaster`, footer block, table engine, D82); `buildDeck` L4615; exposed L5519 with the read-only `_ds` and `_xl` test hooks (D131: `frameRows` in `_ds`, `centreXlsx` in `_xl`) |
| L5524 | `<div id="root">` |
| L5525–5527 | siblings 3–5 |
| L5533–5536 | `RISK_MATRIX` (1,088), `DATA_DATES.riskMatrix` (L5535), `RISK_MATRIX_BENCH_SD` |
| L5538–9573 | UI components; `App` L9099; `createRoot` L9573; file ends `</body></html>` (L9574) |

Re-derive with `Grep -n` before citing. `blocklib.locate` uses the **first** occurrence of
`window.X = ` and refuses a prefix with two literal assignments, so each baseline literal must stay
ahead of the runtime re-assignments later in the file (MASTER is re-assigned by uploader/add-fund handlers at ~L3469, 3803, 3923, 9266–9267, 9302–9303).

## 4. Data model (summary — full detail in PRD §6)

- **MASTER** records: `name, asset_class, product_class, sub_category, irr_low/high, aum, r1m…r10y,
  si, expense, inception, fund_mgr, exit_load, mcap_*, ytm, avg_maturity, mod_duration, bond_*,
  prev_name?, si_abs?` (`si_abs`: the since-inception figure is absolute or yearly, D123). Direct Equity rows (5,380) are slim: sector, `sebi_mcap`, `mktcap`, ISIN, returns.
- **Scale conventions:** returns, IRR, expense, YTM, m-cap in MASTER are decimals; analytics weights
  are percent; Monitor returns are percent (÷100 always); AUM ₹ Cr.
- **Taxonomy:** Asset Class → Product Class → Sub-category. Index Fund is a *sub-category* of Mutual
  Fund; ETF its own class; `Mutual Funds` (plural) = Global/International feeders; SIF split into
  Equity SIF / Hybrid SIF; MLD is Debt.
- **Name identity:** the MF Monitor decides spellings; renames are folded before each bake and
  recorded in `prev_name`, which name resolution, the Reckoner and risk-matrix joins consult.

## 5. Business logic (where it lives)

| Logic | Helper | PRD |
|---|---|---|
| KPIs (weighted IRR band, 3Y/5Y) | `H.computeKPIs`, `H.effectiveReturn` | §8 |
| Regular ↔ Direct plan overlay, then user overrides | `H.applyPlanSelected` → `H.applyOverrides` (order matters) | §8 |
| Minimum tickets | `H.minInvestment`, `H.minInvBreaches` | §7.5 |
| Return-basis and debt-YTM footnotes; the debt mutual fund set (D118) | `H.RETURN_BASIS_NOTE`, `H.debtYtmNote`, `H.isDebtMutualFund` (single gate), `DATA_DATES.debtYtm` | §8 |
| Presentation logo: trim and "contain" (D118) | `trimLogo`, `logoAlphaBox`, `stampLogo`, `window.__SELECTED_LOGO_ASPECT` | - |
| Presentation logo: black or white ink by the surface, plates (D119) | `logoInk`, `patchGround`, `imageGround`, `pickedLogo`, `loadLogoData`, `stampLogo`, `window.__SELECTED_LOGO_VIEW` | - |
| Presentation logo: one place, in slide masters (D131) | `logoParts`, `pptx.defineSlideMaster` (`CTY_BAND`, `CTY_DARK`, `CTY_LIGHT`, `CTY_DIVIDER`), `imgSlide` (picture as background), `closingSlide`, `LOGO_HEADER`, `LINE_TOP` | §9.2 |
| Deck table frame (D131) | `frameRows`, `DS.FRAME`, `drawTable` | §9.2 |
| Excel styling: analytics sheets centred (D131) | `centreXlsx` (`XLSX.CFB`), `saveXlsx` (fallback `XLSX.writeFile`) | §9.1 |
| Portal data-dates line (D131) | `window.dataDatesLine` (reads DATA_DATES at render) | §7.1 |
| Equity / debt look-through | `H.aggEquityScoped`, `H.aggDebtScoped` | §8 |
| Credit buckets (7 fixed, sums to 100%) | `H.creditBucket`, `H.fundRatingBuckets`, `H.normaliseRatings`, `H.CREDIT_COLORS` | §8 |
| Overlap matrix (symmetric Σmin) | `computeOverlap` | §8 |
| Tenure, liquidity, net allocation | `H.tenureFor`, liquidity map, `H.netAllocation` | §8 |
| Allocation upload name matching (tiered; ambiguous → reported) | `H.resolveFundName`, `H.buildFundIndex` | §7.6 |

All IRRs are pre-tax; no tax or fee computation (non-goal).

## 6. External dependencies

- Runtime: the five pinned CDN scripts. Nothing else is fetched; fonts are system fonts (Cambria);
  images are data URIs. The page declares a data-URI favicon (`<link rel="icon" href="data:,">`) and a
  `noindex, nofollow` robots meta since 19-Oct-2026 (D77); some browsers may still request
  `/favicon.ico` (harmless, F3).
- Tools: Node ≥ 18 (24.x used), `xlsx` 0.18.5 exactly (npm advisories accepted — trusted local
  inputs, must equal the in-page version). Optional: Python 3 + pandas/numpy/openpyxl/dateutil for
  `build_risk_matrix.py`; Microsoft PowerPoint (COM) for rendering market/closing slides.
- Hosting: GitHub Pages via Actions (`docs/DEPLOYMENT.md`).

## 7. Architectural debt (do not fix during data work; see `KNOWN_ISSUES.md`)

- Siblings 3–5 should eventually be folded into the embedded blocks (fewer deploy files).
- Dead code kept for parity: `PortfolioRollup`, `SharePanel_REMOVED`, the `false &&` Section 7 cards,
  the L1238 `BENCHMARKS` map, legacy `aggEquity`/`aggDebt`. `parseBonds` and `parseAnalytics` have no
  upload card (the rail shows three: MF Monitor, PMS/AIF holdings, SIF Monitor), but `parseAnalytics`
  is **not** dead: the tools run it offline, so never delete it (`KNOWN_ISSUES.md` C12).
- `index.html` is a 12.8 MB single file; tools depend on its literal shapes (each data block a
  `window.X = ` literal found exactly once by `blocklib.locate`).
