> **About this file (16-Oct-2026).** Until the transfer this was the project's `CLAUDE.md`, written
> by the outgoing owner. It moved here unchanged when the project passed to the owner (Centricity
> Products team, GitHub account `productsteamcentricity`). The root `CLAUDE.md` is now a short index
> that points here. This file is still the authoritative catalogue of traps and the reasons for them.
>
> - **Dates and counts** are as of the date stated beside them. Re-derive the current ones with
>   `node tools/verify_page.js site` (or `npm run verify`); never trust a number here over that output.
> - **Line numbers into `index.html`** (`L1031`, `L4192`, …) are historical and have drifted. The
>   current map is in `docs/ARCHITECTURE.md` and `docs/PRD.md` §3.4. Find blocks with Grep; never
>   Read the whole file.
> - **Layout:** `site/` (the six deploy files and `robots.txt`; the unused `Centricity_Risk_Matrix.js`
>   moved to `docs/archive/` on 19-Oct-2026, D78), `tools/` (monthly tools and
>   `build_risk_matrix.py`), `tools/lib/` (`blocklib.js`, `dates.js`, `direct_perf.js`, `pptx.js`,
>   `reck_parse.js`, `reck_narrative.js`), `tools/data/pins.json` (the PMS-alias, Reckoner and AIF
>   pins; the look-through `PIN` map stays in `merge_pms_aif_analytics.js`), `docs/`. Local only
>   (gitignored): `monthly-updates/` (source files), `backups/` (pre-refresh snapshots of the six deploy files, replacing the
>   `index.html.bak_*` files that used to sit beside the page), `handover-archive/`. Run every
>   command from the repo root. A bare tool or file name in the prose names the artefact, not its location.
> - **Owner, repository and hosting facts** in this file are superseded by `docs/DEPLOYMENT.md` and
>   `docs/DECISIONS.md` (D60–D69).
> - **Edits made on 16-Oct-2026:** commands and file references were rewritten for the new layout,
>   and owner/location facts that changed are marked "(updated 16-Oct-2026)". Other statements known
>   to be stale are left as written and corrected in *Errata (16-Oct-2026)* at the end.
> - **Tool and page fixes of 16–19-Oct-2026** (PRs #3–#15, then the C19 parser change) made more
>   statements stale; the pin advice and the Monitor sheet lists (refresh-only sheets, D80) are
>   corrected in place "(updated / added 19-Oct-2026)", the rest in *Errata (19-Oct-2026)* at the end.
>   Tool behaviour today: `tools/README.md`.

# Centricity Proposal Playbook — working notes for Claude Code

Internal investment-proposal builder for the Centricity Products team (HNI / UHNI / Family Office).
No backend, no database, no build step: `index.html` is a single self-contained React page with the
entire fund universe embedded in `<script>` tags.

**Authoritative spec:** the handover PRD, `docs/PRD.md` (updated 16-Oct-2026; it was
`Centricity_Dashboard_PRD.docx` of 30-Jul-2026, which was not transferred and is superseded). This file is the short
operating manual; the PRD has the full feature history and rationale. Where they disagree, the
live code wins — see *Verifying* below.

Owner/admin: the Centricity Products team, GitHub account `productsteamcentricity` (updated
16-Oct-2026; before that, the outgoing owner). Verified against the live files
13-Oct-2026 (Sep-2026 data refresh).

---

## The one rule that breaks production

**A deploy is SIX files, not one.** `index.html` alone silently reverts the dashboard to an older
state — no error, just stale data.

```
index.html
Centricity_ExtraSlides.js
Centricity_PMS_AIF_Terms.js
Centricity_June_Refresh.js
Centricity_IRR_Offshore.js
Centricity_SIF_Refresh.js
```

Load order is fixed and load order matters:

| # | Loaded at | File | Mutates | Effect on `window.MASTER` |
|---|---|---|---|---|
| 1 | L836 | `Centricity_ExtraSlides.js` | `EXTRA_SLIDES` | — (independent of MASTER, so it can load early) |
| 2 | L837 | `Centricity_PMS_AIF_Terms.js` | `PMS_AIF_TERMS` (73) | — |
| 3 | L4189 | `Centricity_June_Refresh.js` | `MASTER`, `EQUITY_ANALYTICS`, `DATA_DATES` | 7452 → 7456; **REPLACES the whole GIFT City bucket** |
| 4 | L4190 | `Centricity_IRR_Offshore.js` | `MASTER`, `BENCHMARKS`, `RATIONALE`, `LIQUIDITY_MAP` | 7456 → 7456 (reclassifies 4 → `Offshore Funds`) |
| 5 | L4191 | `Centricity_SIF_Refresh.js` | `MASTER`, `DATA_DATES`, `REFRESH`, `BENCHMARKS` | 7456 → 7460 (SIF 12 → 28) |

- #4 must load **after** #3 — it edits the GIFT City bucket #3 installs.
- #5 must load **after** #4 — otherwise a fund-name collision.
- Each sibling sets a marker (`window.__JUNE_REFRESH_APPLIED` etc.) that no page code reads, and
  re-applies on *every page load*; re-running is harmless because each one filters out what it owns,
  then concatenates or assigns. Folding them into the embedded blocks and deleting them is the standing
  intent - still outstanding for #3, #4, #5.

`Centricity_Risk_Matrix.js` is **NOT** loaded — no `<script src>` points at it. Since 24-Jul-2026
its content is baked inline (see L4192). It survives only as `build_risk_matrix.py`'s output.
Do not re-add a script tag for it without first checking the inline block would not be duplicated.

---

## Files: what to touch

| File | Status |
|---|---|
| `index.html` | **LIVE — this is the one you edit** |
| the 5 siblings above | **LIVE — ship with index.html** |
| `Centricity_Dashboard.html` | **DEPRECATED.** Predecessor, last synced 22-Jun-2026, missing later features. An edit to `index.html` does *not* apply to it. Confirm before touching. |
| `docs/archive/README_original_2026-05.md` | **STALE — do not follow it.** Documents `tools/build_*.py` scripts, a GitHub Pages repo and `cdnjs.cloudflare.com`. None exist: the folder has **zero subfolders** (no `tools/`, no `.git`) and the CDNs are actually unpkg + jsdelivr. |
| `build_risk_matrix.py` + `docs/runbooks/Risk_Matrix_Update_Prompt.md` | LIVE — the monthly Portfolio Matrix runbook |
| `docs/runbooks/PMS_Performance_Update_Prompt.md` | LIVE — monthly PMS performance runbook |
| `merge_pms_performance.js` + `pin_pms_alias.js` | LIVE — the PMS performance refresh |
| `merge_reckoner.js` + `tools/lib/reck_parse.js` + `tools/lib/reck_narrative.js` + `tools/lib/pptx.js` | LIVE — the Centricity Select refresh |
| `add_reckoner_funds.js` | LIVE — adds instruments the deck recommends but MASTER lacks (a **universe** change) |
| `rename_schemes.js` | LIVE — **run FIRST every month.** Folds SEBI scheme renames onto the existing records instead of letting the bake duplicate them |
| `fold_duplicate_names.js` | LIVE — one-off/idempotent: folds a same-fund-two-spellings pair that `rename_schemes.js` cannot reach. The Monitor picks the survivor |
| `merge_sif_monitor.js` | LIVE — bakes the SIF Monitor into the SIF sibling via its own `parseSif` |
| `merge_fund_managers.js` | LIVE — `MASTER.fund_mgr` from the full manager roster |
| `merge_analytics.js` | LIVE — re-bakes ONE analytics class; `bake_month.js` does all three plus the monitor |
| `rekey_sif_analytics.js` | LIVE — **required after every analytics bake**; see *SIF analytics are keyed differently* |
| `merge_risk_matrix.js` | LIVE — the **no-Python** route into `RISK_MATRIX`, from the pre-computed risk-ratios workbook. See *Two routes into RISK_MATRIX* |
| `datapack_risk_workbook.js` | LIVE (17-Dec-2026, D136) — turns the MF Screener data pack into that workbook (step 10a); never writes the page |
| `merge_pms_aif_analytics.js` | LIVE — PMS/AIF equity look-through; **writes the sibling too** |
| `merge_aif_performance.js` | LIVE — AIF performance + benchmarks, parsed out of the Reckoner deck |
| `fold_index_funds.js` | LIVE — one-off/idempotent: Index Fund → a sub-category of Mutual Fund |
| `split_sif_add_mld.js` | LIVE — one-off/idempotent: SIF split by strategy + the MLD product class |
| `update_closing_slides.js` | LIVE — re-renders the Disclaimer / Thank You slides into `EXTRA_SLIDES` |
| `tools/lib/blocklib.js` | LIVE — brace-matching splicer; **every merge_*.js tool requires it** |
| `verify_page.js` | LIVE — runs the page in a Node `vm` and prints the true in-browser counts |
| `docs/specs/*_Build_Prompt.md` | Historical build specs, reference only |
| `*.bak*`, `*.broken*` | 49 rollback snapshots. Archive candidates >60 days old. |

74 files, ~298 MB, flat (no subfolders).

---

## Architecture map

`index.html` — 10,404,383 bytes, 7,853 lines, ends `</body></html>`.
Line numbers below are as of 28-Jul-2026 and **drift with every edit** — re-derive, don't trust.

| Line | Block |
|---|---|
| L828–832 | CDN: React 18.3.1, ReactDOM, Chart.js 4.4.0, SheetJS 0.18.5, PptxGenJS 3.12.0 |
| L833 | `CENTRICITY_LOGO` (base64) |
| L834 | `DIRECT_PERF` — 1,688 funds (Regular/Direct plan toggle overlay) |
| L836–837 | siblings 1–2 |
| L838 | header comments |
| **L1031** | **`MASTER` — 7,599 records (the baseline universe)** |
| L1032 | `EQUITY_ANALYTICS` 1,110 · `HYBRID_ANALYTICS` 199 · `DEBT_ANALYTICS` 490 |
| L1037 | `CENTRICITY_SELECT` — 178 (Aug-2026 Reckoner) |
| L1041 | `MF_BENCHMARK_PERF` — 26 categories |
| L1045 | `DATA_DATES` (4 keys here; a 5th, `riskMatrix`, is added at L4192) |
| L1043 / L1428 | `window.H` helpers + extensions |
| L2161 | Risk profiles, strategy options, benchmark mapping |
| L2194 | `PMS_PERFORMANCE` → `pms` 692 · `aif` 12 · `benchmarks` 4 |
| L2401 | In-browser xlsx parsers (the Section 7 uploaders) |
| L2971 | Excel + PowerPoint export |
| L4189–4191 | siblings 3–5 |
| **L4192** | **`RISK_MATRIX` — 1,088 funds, baked inline** + `RISK_MATRIX_BENCH_SD` |
| L4202 | UI primitives + Sections 1–3 |
| L5827 | Section 4 + Section 5 Master Editor |
| L7316 | Main App (`ReactDOM.createRoot`) |

`window.MASTER` is also assigned at L2629, L2829, L2949, L7593–94, L7629–30 — those are **runtime
uploader / add-fund handlers**, not data blocks. Only L1031 is the baseline.

### Effective in-browser universe (after all five siblings run): **7,682** (Sep-2026 refresh, 13-Oct-2026)

Direct Equity 5,380 · Bonds 50 (Invictus 36 · OneDigital 14) · MLD 1 · Equity SIF 16 · Hybrid SIF 14 ·
Mutual Fund 1,770 (543 of them Index Fund, folded in 21-Aug-2026) · ETF 259 · Mutual Funds 67 ·
GIFT City 54 · Offshore Funds 4 · AIF 28 · PMS 27 · Fixed Deposit 6 · Unlisted Equity 5 · REIT/InvIT 1.

Baseline `MASTER` block 7,672. `EQUITY_ANALYTICS` 1,205 · `HYBRID_ANALYTICS` 264 ·
`DEBT_ANALYTICS` 511 · `DIRECT_PERF` 1,689 · `MF_BENCHMARK_PERF` 47 · `RISK_MATRIX` 1,088.

Effective `DATA_DATES`: performance / analytics / **sif** = `30th September 2026`,
pms = `31st August 2026`, `riskMatrix` = `30 Sep 2026`.

225 records carry a `prev_name` — 217 MF from the Aug-2026 SEBI rename, 5 MF from the duplicate
fold of 17-Sep-2026 (see *Two spellings of one fund* under Traps), and 3 Direct Equity company
renames from Sep-2026 (see *Listed companies rename too* under Traps).

**`Centricity_June_Refresh.js` used to stamp `DATA_DATES.analytics = "30th June 2026"` on every
page load**, silently reverting any later analytics bake. Removed 13-Aug-2026. If an as-on date
ever refuses to stick, check the siblings before the embedded block.

---

## Layout (13-Aug-2026)

Three-column workspace inside `.layout`: a collapsible **left rail** holding Section 7 Data
Refresh, `main.col-main` with sections 1-6 plus the Master Editor, and a right-hand
**`SectionNav`** jump list. `SectionCard` emits `id="sec-<num>"`; the Master Editor shell is
`sec-master`. The nav is navigation only — it renders no proposal data.

- The two in-flow Section 7 cards are still in the App tree but guarded by `false &&`. The panel
  itself is rendered once, inside the rail. Delete the dead branches only after confirming the
  rail covers both the live and the shared/frozen case.
- **Nav scrolling is animated by hand, not `behavior:"smooth"`.** Chrome ignores the smooth flag
  on a hidden or throttled page, and a hidden page also gets zero `requestAnimationFrame`
  callbacks — the link would then do nothing at all. There is a `document.hidden` short-circuit
  and a `setTimeout` safety net that lands on the target if frames never arrive. The Browser
  pane in this harness reports `visibilityState: "hidden"`, so it exercises exactly that path;
  do not "simplify" it back to `scrollIntoView({behavior:"smooth"})`.
- Scroll target clears the sticky header by measuring `.app-header` at click time rather than
  trusting a fixed `scroll-margin-top`.
- The skin is a liquid-glass layer appended at the end of the stylesheet: ambient wash on
  `body::before`, grain on `body::after`, `backdrop-filter` on cards, rails and KPI tiles.
  **No palette token changed** — the glass tints are alpha mixes of `--gold`/`--gold-deep`/`--tan`.
  `backdrop-filter` needs something behind it, which is why the ambient wash exists.
- **Collapsing the rail drops the grid to TWO tracks.** The rail becomes `position:fixed` (a slim
  re-open tab on the viewport edge), which takes it out of the grid flow — leaving three tracks
  would place `<main>` into the now-zero-width first one and the content column measures 0.
  `.layout.left-collapsed` therefore sets `grid-template-columns: minmax(0,1fr) var(--nav-w)`.
- **`.tab` must not carry `margin-bottom:-2px`.** The Live Output strip wraps to two rows in a
  narrow column, and the negative margin pulled the second row up into the first — the tabs
  literally overlapped. Verify with a rect-intersection sweep over `.tabs`, `.kpi-row`,
  `thead tr` and `.dl-bar`, not by eye.
- Content column: ~1,120px with the rail open at 1680px wide, ~1,430px (85% of viewport) with it
  closed — at which point the tab strip fits on one row and the Master table stops scrolling.
- Do not put `overflow:hidden` on `.section-card`: the Centricity Select and Switch popovers
  overflow their card by design.
- Fixed while here: the stylesheet used to end on a truncated `.shared-ba` selector.

---
## Traps

**A taxonomy name may contain "/" — never rebuild the filter by splitting the tree path.**
`TreeNode` keys itself by `currentPath + "/" + node.name`, and `onSelect` used to recover the
(asset class, product class, sub-category) triple with `path.split("/")`. Two live names break
that: **`REIT/InvIT`** and **`Value / Contra`**. Selecting the REIT/InvIT leaf produced
`ac="REIT", pc="InvIT", sc="REIT"`, a filter matching nothing, and the pane read *"No funds match"*
under a node whose own count said 1 — the breadcrumb showing `REIT › InvIT › REIT` is the tell.
`Value / Contra` (26 funds) was hit the same way.

`TreeNode` now carries a `names` array down the recursion and hands `onSelect` the real ancestor
chain; the slash-joined path stays, but only as the React key and the expand/collapse key. Adding
any instrument whose asset class contains a slash exercises this — that is how it surfaced.


**SIF is split by strategy into TWO product classes** (21-Aug-2026): `Equity SIF` (15, asset_class
Equity — Equity Long-Short, Equity Ex-Top 100, Sector Rotation) and `Hybrid SIF` (13, asset_class
Hybrid — Hybrid Long-Short, Active Asset Allocator). The strategy exists only in the scheme name,
so `split_sif_add_mld.js` reads it from there and refuses to guess.

**Direct SIF figures live in the SIF sibling (`SIF_DIRECT`), never in the inline `DIRECT_PERF` block (D130).** The MF bake
rebuilds the inline block from the Direct MF Monitor without siblings, so a SIF key put there would vanish next month. Change
them only with `merge_sif_direct.js` (step 8b); a month without a Direct SIF file: `--clear`, so a dash shows instead of last
month's figure under the new Regular date (`verify_page` fails when `DATA_DATES.sifDirect` differs from `DATA_DATES.sif`).

**The split lives in `Centricity_SIF_Refresh.js`, not the embedded block.** The sibling deletes
every SIF row and concatenates its own hard-coded array of 28 on each load, so that array is the
one that matters. The 12 legacy `product_class: SIF` rows still in `index.html` are deliberately
left unclassified — they share no name with the sibling's 28 (three are not even SIFs: the two
Kotak Optimus hybrid AIFs and ASK Absolute Return), and the sibling's delete filter finds them by
that exact class. Reclassify them and they escape the filter and duplicate the whole bucket.

`H.isHybridScheme` now accepts `Hybrid SIF`; `H.isEquitySIF` sends the equity ones down the
equity path instead. Both scope gates and both aggregators go through those two predicates —
keep it that way. The sibling's delete filter and `parseSif`, plus `rekey_sif_analytics.js`,
all match `/SIF$/` so they cover both classes and anything predating the split.

**MLD is a Debt product class** with one instrument (Neo Market Services Limited, IRR 10-12%,
close ended to Aug-2029). Tenure resolves via an explicit `pc === 'MLD'` case that must come
*before* the asset-class branches in the tenure function.

**Credit rating is a fixed six-bucket vocabulary** (03-Sep-2026), in this display order:
`SOV`, `AAA/A1+`, `AA+`, `AA & Below`, `Cash & Equivalents`, `Unrated`, `Others`. The holdings data carries
**27 distinct rating strings**; `H.creditBucket` maps every one to exactly one bucket, so the
distribution can never sprout an unexpected slice:

| bucket | raw strings it absorbs |
|---|---|
| SOV | `SOV` |
| AAA/A1+ | `AAA`, `A1+`, `AAA(SO)`, `AAA(IND)`, `AAA(CE)`, `AAA & Equiv` |
| AA+ | `AA+`, `AA+(SO)` |
| AA & Below | `AA`, `AA-`, `AA(CE)`, `AA(SO)`, `AA-(IND)`, `A`, `A+`, `A-`, `A(CE)`, `A+(CE)`, `BBB+`, `D` |
| Cash & Equivalents | `Cash & Equivalent`, `Deposits`, **`Mutual Fund Units`**, TREPS / Repo / Net Current Asset |
| Unrated | `UNRATED`, `NOT RATED`, `NR`, and a blank rating |
| Others | the non-ratings that appear in a hybrid's debt sleeve — `Equity`, `Derivatives`, `REITs & InvITs` — plus any new string the source starts sending |

The `(SO)` / `(CE)` / `(IND)` suffixes are stripped before matching — they say how a rating was
arrived at, not which rung it sits on. **`AAA` and `A1+` must be tested before the `AA|A|…`
catch-all**, or every AAA falls into "AA & Below". Note "mutual fund units" arrives as a *rating*
value, not an issuer-name pattern — matching on the issuer name finds nothing.

**`Unrated` and `Others` mean different things and must not be merged.** Unrated is debt that
carries credit risk but has no rating; Others is not debt at all (equity, derivatives,
REITs/InvITs), where a credit rating is not a meaningful idea. An unrecognised new string falls to
Others, not Unrated, so `Unrated` keeps meaning what it says. A *blank* rating still means Unrated.

Both `aggDebtScoped` and the legacy `aggDebt` call the same helper. `aggDebt` sits in the pre-`H`
closure so it reaches it via `window.H`; keep them in step rather than re-inlining the mapping.

**The rating chart reads the FULL rating map, never the top-20 holdings** (fixed 14-Oct-2026).
The store keeps only each fund's top 20 `holdings`, so bucketing those left a diversified fund's
chart at ~43%. But `parseAnalytics` also keeps a per-fund `rating` (debt) / `db_rating` (hybrid)
map over **every** holding (sums to 100 / to `db_total`). `H.fundRatingBuckets` reads that map
(falls back to holdings only for a record without one), and `H.normaliseRatings` rescales the
result so the distribution is exactly 100% in `CREDIT_BUCKETS` order. Colours are fixed per
bucket (`H.CREDIT_COLORS`) for the screen chart and the PPT. The on-screen legend carries each
bucket's %, since slivers are too thin for a slice label. Verified: all 771 in-scope debt/hybrid
funds sum to 100. `A2+(SO)`-style short-term grades now land in AA & Below, not Others. The
Top 20 Issuers table is still from the top-20 holdings, which is correct for that table.

**Holdings overlap is symmetric — compute it from two weight maps, never rows-vs-map**
(08-Sep-2026). `computeOverlap` walked fund A's raw holding rows against an aggregated map of B,
so a negative row A held and B did not (the "Net Current Asset" balancing line at `-0.46%`)
contributed `min(-0.46, 0) = -0.46` to the total. Only the *row-side* fund's negatives were
subtracted, so A-vs-B and B-vs-A disagreed — 11.94% one way, 12.40% the other. **342 of 1,398
funds carry negative rows**, some as large as `-98%`.

Both funds now go through one `weightMap` (`normCo` keys, duplicates summed, non-positive weights
dropped) and overlap is the sum of `min` over shared keys. Canonical argument order keeps the two
directions bitwise identical rather than merely close. **The result is capped at 100** — dropping
the negatives alone pushed 26 ETF/index-fund twins past it, DSP Nifty IT ETF against its own index
fund reading 107.59%.

Rows that are not stocks are stripped, or they score as holdings overlap: the net-current-asset
line (present in 1,088 funds), "Other Assets", dated treasury bills, GOI gilts, bare index exposure
and single-stock options. **Every pattern is anchored so listed companies survive** — BSE Ltd. (298
funds) must not be eaten by a "BSE"/index rule, nor Crowdstrike Holdings by "Holdings", nor Quadrant
Future Tek by a T-Bill rule, and index-tracking ETFs are kept as funds. Verify across all pairs
(124,750 of them): 0 asymmetric, none outside [0,100], and no fund left without usable stock rows.

**An MLD is its own holding, like a bond.** `H.isSelfDescribingDebt` (Bonds + MLD) is what both
the debt scope gate and the debt aggregator test, so the chip list can never disagree with what is
aggregated. The look-through reads `bond_issuer` / `bond_rating` straight off the record — Neo is
stored as issuer "Neo", rating "Unrated" — and MLDs get their own `MLD` sector bucket rather than
being folded into "Direct Bonds". **A missing rating on an MLD defaults to "Unrated", not to the
bond desk's "AAA & Equiv"**, which would otherwise overstate portfolio credit quality.

**Index Fund is a SUB-CATEGORY of Mutual Fund, not a product class** (21-Aug-2026). The 522
index funds carry `product_class: "Mutual Fund"`, `sub_category: "Index Fund"`, so they sit beside
Flexi Cap and Mid Cap in the taxonomy tree, the proposal table, the Portfolio Roll-Up, the exports
and the allocation sheet alike. Before this they were their own `product_class` and only
`H.displayPC` nested them — which fixed the tree and nothing else.

Three places make it stick; miss any one and it half-reverts:

| | |
|---|---|
| `SHEET_MAP['Index']` | `['Equity', 'Mutual Fund', 'Index Fund']` — a new fund off the Monitor's *Index* sheet must be filed like one off *Flexi Cap Fund*, or the next upload re-creates the old bucket. (Updated 19-Oct-2026: a `SHEET_MAP` entry is also what lets a sheet *create* records; the four mixed-class sheets are refresh-only and must never be added here — *Data-hygiene traps*, D80.) |
| `H.fofUnderlyingName` | its candidate pool matches index funds on **`sub_category`**; testing `product_class` would empty it of all 522. (Updated 23-Nov-2026, TASK-086, D111: the match is now strict - same asset class, same AMC word, every candidate token in the FoF name, at least 2 tokens, a tie returns null - and owner pins in `H.FOF_UNDERLYING` come first; see the trap "FoF pins are keyed by MASTER name") |
| `PC_ORDER` | "Index Fund" removed |

`H.displayPC` is now a plain accessor. `DEFAULT_STRATEGIES`, `LIQUIDITY_MAP` and the scope gates
still carry harmless `'Index Fund'` keys whose values are identical to the `'Mutual Fund'` ones —
left as defensive fallbacks, not live paths. The monthly tools all test
`['Mutual Fund','Index Fund','ETF'].includes(...)`, which still matches. Rerun
`node tools/fold_index_funds.js --apply` (idempotent) if a stray record ever reappears.

**ETF remains a separate product class** (252 records) and was not touched. 257 of the folded
records are named "…ETF" but were filed as index funds upstream — that pre-dates this change.

**`product_class: "Mutual Funds"` (plural) is deliberate — do not "fix" it.** All 67 such records are
`asset_class: "Global Funds", sub_category: "International"`. It is a real marker for international
feeder funds, listed separately in `PC_ORDER` (L1082) and explicitly filtered out of the main product
list at L4509. Singular `"Mutual Fund"` (1,200) is the domestic MF bucket. Merging them breaks the
Global Funds tab.

**Two spellings of one fund — `rename_schemes.js` structurally cannot catch this** (17-Sep-2026).
Five funds sat in `MASTER` twice under two spellings, each copy carrying *different* returns, so a
proposal picked up whichever row the user clicked. The rename tool pairs a MASTER name against a
monitor name the monitor **still carries**; here *both* spellings were already in MASTER, so every
name-keyed gate saw two distinct funds and passed — including the 0-duplicates gate, which tests
for an identical string. They pre-dated the Aug-2026 SEBI rename (all ten names are in
`index.html.bak_aug_20260917`).

**The Monitor decides which row wins — it is not a judgement call.** Whatever the monitor quotes
is what next month's bake keeps re-creating, so the other spelling can only ever be an orphan
freezing last month's returns. In all five cases the monitor carried the post-SEBI spelling, and
the survivor's stored inception matched the monitor's to the day while the orphan sat one day
later — that one-day offset is the same artefact seen elsewhere, and it is why the inception-keyed
tie-breaks never paired them either.

```bash
node tools/fold_duplicate_names.js --monitor "<Daily MF Monitor ....xlsx>" --apply
```

| dropped (orphan) | kept (survivor, = the Monitor's spelling) |
|---|---|
| `ITI Multi-Cap Fund-Reg(G)` | `ITI Multi Cap Fund-Reg(G)` |
| `Quantum Nifty 50 ETF FoF-Reg(G)` | `Quantum Nifty 50 ETF FOF-Reg(G)` |
| `ITI Ultra Short Duration Fund-Reg(G)` | `ITI Ultra Short Term Fund-Reg(G)` |
| `ITI Dynamic Bond Fund-Reg(G)` | `ITI Dynamic Term Fund-Reg(G)` |
| `Quantum Dynamic Bond Fund-Reg(G)` | `Quantum Dynamic Term Fund-Reg(G)` |

`FOF` all-caps and `Multi Cap` unhyphenated read worse than the spellings they replaced. Leave
them: re-prettifying a name the monitor does not use re-creates the orphan on the next bake.

The orphan is folded, not just deleted, and only **house/static** fields move across — never a
return, AUM, TER, YTM, duration, or the m-cap split (atomic, and the survivor's is current), nor
`inception` (the survivor's is the monitor's, which is what `rename_schemes.js` matches on).

- **All five Expected-IRR bands lived in `Centricity_IRR_Offshore.js` under the ORPHAN name**, and
  that sibling re-applies `IRR[f.name] → irr_low/irr_high` on every page load. Un-rekeyed, the
  five survivors would have shown no IRR band and so no FV projection — none of them carried one
  of their own. The tool re-keys the sibling and gates that it agrees with MASTER afterwards.
- **`Quantum Nifty 50 ETF FoF-Reg(G)` held the only `DIRECT_PERF` overlay** and the survivor had
  none, so the Direct toggle silently fell back to Regular on the row users actually pick. Moved.
- Where *both* names held a store entry (two `DEBT_ANALYTICS` records) the survivor's is this
  month's bake and the orphan's is last month's under a name the source dropped — stale one goes.
- `prev_name` on the survivor records the dropped spelling, so an allocation sheet or proposal
  saved against the old name still resolves through `H.buildFundIndex`'s second pass.

**OneDrive / bash-mount staleness.** The Linux sandbox's view of large files here lags edits made
through the Edit tool, in both directions. Never trust a bash-side `node --check` or `grep` on
`index.html`. Verify by reading the specific changed line ranges, or via PowerShell/Node on the
Windows path. (Updated 16-Oct-2026: the repo still lives under OneDrive on the new owner's
machine. In the transfer session the Bash tool was Git Bash on the same Windows path, not a Linux
mount. The lag has not been re-tested there, so keep verifying with Node or Grep on the Windows path.)

**Multi-megabyte lines.** `EQUITY_ANALYTICS` is a single 6.7 MB line; `MASTER` is 2.4 MB. PowerShell
`-match`/`-replace` on these hangs for minutes. Use Node (`fs.readFileSync` + index arithmetic) or
`Grep` with `-o`. Never `Read` the whole file.

**FoF pins are keyed by MASTER name** (23-Nov-2026, TASK-086, D111, KNOWN_ISSUES C88). A FoF borrows
its look-through from one underlying ETF or index fund. `H.fofUnderlyingName` finds it by a strict
name rule, or by an owner pin in `H.FOF_UNDERLYING` (page code, next to the function: the four BHARAT
Bond FoFs and ICICI Pru Bharat 22 FOF). Both the key and the target of a pin are MASTER names, and
`rename_schemes.js` does not know about them: **a rename of a pin key or target needs a pin update
(owner, code PR)**. `tools/test/lookthrough.test.js` fails with that remedy when a pin no longer applies;
a refresh that trips it is no longer routine. A FoF that matches nothing (multi-asset, allocator,
income-plus-arbitrage FoFs) shows "Not included" rather than another fund's holdings.

**One test for "not a stock"** (23-Nov-2026, TASK-086, D111, KNOWN_ISSUES C74). `H.isNonStockName`
decides which holdings rows are not stocks (cash, TREPS, repo, CCIL, net current assets, T-bills, GOI
gilts, index and stock options, "Others", "Other Derivaties", state SDLs, money-market fund units).
The Overlap Matrix and the equity look-through's top-20 both call it; never re-inline the patterns.
It filters the stock list only: m-cap, sector and exposure shares are unchanged. Liquid-fund units are
deliberately kept (the owner's choice, C85).

**One rule for expected figures** (24-Nov-2026, TASK-087, D112, D114, KNOWN_ISSUES C59). Where a proposal shows
1Y/3Y/5Y and no return is published for the period, every output shows the IRR band mid-point
(`H.effectiveReturn`) and marks it "*" by `H.isExpectedReturn` (D83): Section 4, the Live Output "Investment
Proposal" tab, the deck and the Excel "Investment Proposal" sheet (a number with the format `General"*"`, plus a
note row; C91: the star shows in Excel only). Young mutual funds are included (D114). Every 1Y/3Y/5Y total comes from
`H.weightedReturns`. The fund performance tables (screen, Excel sheets 3-8, deck) show published figures only and
keep "-" (in the code since TASK-093: `H.perfValue`, see the next section). The note behind "*" stands in three places that must say the same: the
deck's `STAR_NOTE`, the last note row of Excel sheet 1, and the tooltip on the screen cells. It says "Not past performance" and "no after-fee rupee return
of the fund itself", never that no return is published: the performance tables may show a labelled record for the same period. `H.computeKPIs` still has its own copy of the mid-point rule (C92): change both together.

**Hand-kept fund terms and records** (3-Dec-2026, TASK-093 groups A and B). No tool refreshes these stores. Re-read them every month (monthly
process, step 15a), and write them only through `tools/lib/blocklib.js` or a reviewed edit:
- **`track` and `ret_note` on a record** (8: ICICI Prudential PIPE Fund, Motilal Oswal Alternative Investment
  (Inbound), Alchemy India Long Term Fund (Inbound), DSP Global Equity Fund (Outbound), Abans Multi Asset Fund, and since group B JioBlackRock Advantage World,
  Aditya Birla Emerging Market and Edelweiss Greater China Fund). Use `track` when a
  document prints returns that must not enter the rupee totals: a US dollar record, another strategy's or a master fund's record. The label must say whose record it is, the currency and the as-on date. Never put such a
  figure in `r1y`, `si` and so on, and never fill both. **A GIFT City record is stored twice** (`NEW_GIFT` and MASTER); an Offshore
  record only in `var OFFSHORE`. `applyPmsPerformance` skips a record that has `track` or `ret_note`, so the vendor file cannot bring an older basis back.
- **Own printed returns with a label** (the owner, 3-Dec-2026): Neo Yield Enhancer (before fees), Sundaram F.I.R.S.T. (Moderate variant) and Inquant Debt Plus (both not confirmed as after fees), and Northern Arc (after fees): plain figures from the one-pager with a dated `ret_note`, no `track`. They stand in the proposal and count in every total. The words "before fees" or "not confirmed as after fees" in `ret_note` drive the sentence under the tables (`H.feeLabel`, `H.returnFeesNote`): keep them exactly. **A `ret_note` stops the vendor file for that fund, so a person must refresh its figures and date each Reckoner month;** deleting the label hands the fund back to the vendor file.
- **`LIQ_OVERRIDE`** (51 funds): the word and its note go together, and each needs a printed source. The word moves the Portfolio
  Liquidity percentages that clients see, also when an old proposal is opened again.
- **`window.PMS_EXIT_LOAD_DESK`** (2 PMS): it wins over the vendor text for good, so a later real change of the load stays hidden until
  someone re-reads the Reckoner.
- **`tenure`** on a record wins over the class text.
- **Four lists in the page code** (group B): `H.BEFORE_PERF_FEE` (debt funds whose range is before a performance fee: Inquant, UTI Structured Debt IV, Neo Infra Income II, InCred Credit III),
  `H.CLOSED_FUNDS` (Stallion Asset Core Fund), `H.RESTRICTED_INTL` (pinned list of 64 rupee international mutual funds; a tag, the Moderator's proposal, to be confirmed by the owner) and
  `H.FOCUSED_LIST` (10 funds, the desk's Focused List; picker, switch list and Select card only, never Section 4, Live Output, Excel or the deck). Change one only when the Reckoner,
  the fund house or the desk says so. `H.MIN_BY_NAME` holds four PMS/AIF minimums (Singularity Equity Fund I 5 Cr, Carnelian Bharat Amritkaal 5 Cr, InCred Growth Partners II 2 Cr, SageOne Core 2 Cr);
  every SIF is Rs 10 lakh per investor and fund house, the SIFs of one fund house (`getAMC`) counting together (`H.minNeeded`, `H.minText`; the desk is to confirm the rule). Below the
  minimum the downloads are disabled, as for PMS and AIF.
- **The 44 Centricity Select cards** corrected from the November 2026 Reckoner one-pagers carry "Updated from: Investment Reckoner, November 2026". `merge_reckoner.js` keeps retained cards
  byte for byte, so nothing refreshes them (C110): read the one-pagers each Reckoner month.
`fund_terms.test.js` checks their consistency and names a fund that was renamed or removed. `status_notes.test.js` compares every list of the page with the page: it fails with the name when an international mutual fund comes, goes or is renamed (so the pinned `H.RESTRICTED_INTL` is read again), and names C108 as known. Neither can know that a document changed.

**The index rows under the PMS and AIF tables** (C41, 3-Dec-2026, TASK-093) come from `PMS_PERFORMANCE.benchmarks`, which step 15 refreshes
from the deck. They stand under the date `DATA_DATES.pms`, which that step does not set (C57): refresh both in the same run.

**Return-basis notes and `DATA_DATES.debtYtm`** (27-Nov-2026, TASK-089, D118). The client-facing range is the
"Indicative Return Range". Every proposal carries `H.RETURN_BASIS_NOTE` ("Indicative returns are post-expense and
pre-tax.") under Section 4's table, under the Live Output Investment Proposal tab, under Excel sheet 1 and on every deck
Investment Option slide (through `footerBlock`, measured). Since group B the page calls `H.returnBasisNote(selected)`: when a held fund is in `H.BEFORE_PERF_FEE` it reads "Indicative returns are post-expense and pre-tax, and before the performance fee for <names>." (the constant `H.RETURN_BASIS_NOTE` is unchanged); the deck's written fallback disclaimer says the same. `H.statusNote(selected)` adds one line under the tables (screen, Excel, Investment Option slides) for a closed fund, a restricted international fund or an Inbound GIFT City fund. The fee words do not stand on the KPI tiles, the weighted rows or the Master export (C111). When the proposal holds a debt mutual fund, `H.debtYtmNote`
adds "Indicative ranges for debt mutual funds are based on the category average YTM as on <DATA_DATES.debtYtm>."
- **The single gate is `H.isDebtMutualFund`:** asset class Debt, product class Mutual Fund or ETF, minus the
  closure-private `DEBT_YTM_EXCLUDED` (11 records whose band the D117 YTM rule does not set: 4 Quantum Liquid
  "Unclaimed" plans, 4 segregated portfolios, the ABSL Income Plus Arbitrage FOF, 2 equity / G-Sec blends). It equals
  the set the monthly YTM band tool sets (488 on 27-Nov-2026, the operator's TASK-090 list). The tool evaluates the
  predicate from the page; never copy it. A fund that leaves or joins the YTM rule changes the list in a code PR, with
  the operator's list. `labels_notes.test.js` fails, with the remedy, when an excluded name is renamed or removed.
- **The date:** `DATA_DATES.debtYtm` ("31st October 2026") is the as-on date of the YTM data behind the debt bands. The
  monthly tool stamps it with `blocklib.setDataDate(html, 'debtYtm', label)` in the same run as the bands, so the two
  never disagree (`tools/debt_ytm_bands.js`, step 14b). An empty value shows no note.
- **The ranges in two places:** the tool writes `var IRR` in the IRR sibling, and MASTER only for a debt fund without an entry there (19 in
  November 2026). A hand edit of one fund's range breaks "one range per category", and the next run stops at check D.
- **Stale YTMs:** a fund house can be missing from a month's update while its returns are fresh (November 2026: Canara Robeco, Shriram). Check S
  finds it; the answer for one month goes into `oneMonth` of `tools/data/debt_ytm_map.json` and changes the averages only, never a fund's stored YTM.

**The deck's logo lives in the slide masters; four accepted risks** (16-Dec-2026, TASK-104, D131; see *The deck logo goes on
EVERY slide*):
- **The divider mask depends on the art.** `CTY_DIVIDER` paints a white strip (x 12.27-12.44, y 0-0.76) over the top of the
  divider images' black vertical line (x 12.31-12.40) so the line starts below the logo. A new divider image that is not white
  at the top right, or moves its line, shows a white patch or a line through the logo: look at the three dividers in every
  render after replacing one (`tools/dev/render_pptx.ps1`).
- **The logo lives in the slide layouts**, not on the slides: a script or a test that looks for it among a slide's shapes
  finds nothing (read `CustomLayout.Shapes`, or the recorder's `defineSlideMaster` objects). A desk user changes it under
  View > Slide Master. An image slide must carry its picture as the slide background; an `addImage` would cover the logo.
- **The Thank You is outside the masters**: its picture and its large closing mark stay on the slide (`closingSlide`), so
  `check_pptx_bounds.js` excepts a slide with a full-bleed picture and no layout logo.
- **The 1.5 pt frame reaches about 0.01 in past each table edge** (PowerPoint centres a border on the cell edge). The layout
  log and `check_pptx_bounds.js` measure the cells, not the line; nothing is planned that close to the footer.

**Excel styling goes only through `centreXlsx`** (TASK-104, D131). SheetJS 0.18.5 community writes no alignment, borders or
fills; `saveXlsx` writes the workbook, centres the named sheets with SheetJS's own zip engine (`XLSX.CFB`) and downloads it,
or falls back to `XLSX.writeFile` with the same workbook. Do not add a styling library or upgrade xlsx (pinned); to centre
another sheet, add its name to the `saveXlsx` call. `xlsx_centre.test.js` checks every value against a plain export.

**The portal's data-dates line reads six DATA_DATES keys** (`window.dataDatesLine`: performance, analytics, stocks, sif, pms,
riskMatrix; debtYtm and sifDirect are not shown). A new date key appears there only when it is added to that list.

### Data-hygiene traps on every refresh

- **Issuer names carry the instrument, not just the issuer**, and the layout changed with the
  July file. `H.parseIssuer` collapses them for the Top Issuers table; it must strip coupon,
  series and maturity from **both ends** — the older files wrote `7.85% Muthoot Finance Ltd.`,
  July writes `Muthoot Finance Ltd. 7.85%`, `… OP I 08.52%`, `… -362D`, `… -SR-XXV 07.35%`.
  Miss the trailing form and one issuer fragments into a row per instrument. Special cases that
  must stay: Treasury Bills (one row per maturity, and the leading `91`/`182`/`364` looks exactly
  like a coupon), State Development Loans (646 raw strings → 34, one per state), TREPS, GOI,
  Net Current Asset. Truncated dates in the source (`(13-Dec-28`, `(06-Febr-2030`) leave an
  unclosed bracket, so strip the trailing parenthetical *before* the coupon.
  Whole-universe check: **2,617 raw issuer strings → 555 distinct**, none retaining a `%`.
- Non-breaking spaces and doubled internal spaces in security / sector / scheme names (seen in
  Direct Equity and PMS sources) — normalise before matching or you get large numbers of fake
  adds and fake changes. Trailing spaces exist in live data (`"Kotak Optimus Fund (Moderate 50:50) "`).
- Footer rows in MF Monitor sheets (`Average`, `BenchMark`, bare index names) must not parse as funds.
- **Four Monitor fund sheets are refresh-only** (added 19-Oct-2026; `KNOWN_ISSUES.md` C19, D80).
  `Debt Oriented34`, `Solution Oriented,ETFs,FOFs`, `Solution Oriented - Childrens ` (trailing space)
  and `Hybrid` each mix several MASTER classes, so they sit in `REFRESH_ONLY_SHEETS`, not
  `SHEET_MAP`: their rows refresh existing records by exact name and never create one or change a
  class. Never add them to `SHEET_MAP` (record creation with one guessed taxonomy per sheet; the
  pending renames would come back as duplicates) or to `rename_schemes.js` `SHEET_SUB` (tier 3 then
  invents renames). Until 19-Oct-2026 the parser skipped them, so 215 funds kept 30-Jun-2026 figures
  under the September label without any gate noticing (still live until the September re-run is
  published). Now a fund sheet in neither list fails the bake, and a new fund on these sheets is
  added by hand with the owner.
- Exit-load text cells (`Nil`, `.`, `No Option`, `NA`) mean *missing*, not zero. Only a numeric
  `0.00%` run becomes the word "Nil".
- Bond maturity dates have a recurring century typo (2030 stored as 1930) — parse the date from the
  issuer-name string, not the date cell. (`merge_bond_list.js` does this and reports any
  name-vs-cell disagreement. The 06-Aug-2026 workbook arrived with the typo already corrected,
  but an earlier copy of the same file still had it — always re-check.)
- The Bond List repeats the same bond in two formats within one sheet
  (`7.7942 L&T FINANCE LIMITED 27JUN2031` and `7.7942% L& T Finance 2031`), and sometimes drops
  the coupon entirely (`NAVI FINSERV 31.08.2029`). Dedupe on issuer + maturity, not on the name.
- **A new GIFT City record must go into `Centricity_June_Refresh.js`, not just the embedded block.**
  Sibling #3 runs
  `window.MASTER = window.MASTER.filter(f => f.product_class !== "GIFT City").concat(NEW_GIFT)`
  on every page load — it drops the entire baseline GIFT City bucket and substitutes its own
  list. A fund added only to L1031 is present in the file, parses fine, passes a baseline count
  check, and is simply gone in the browser. `add_reckoner_funds.js` writes both and re-runs
  idempotently to repair drift; the giveaway is a `CENTRICITY_SELECT` key that no longer
  resolves once the siblings have run, which is why `verify_page.js` prints that count.
- Reclassifying a fund without checking for an existing same-named record silently creates a
  duplicate. There are currently **0 duplicate names** in the effective MASTER — keep it that way.
- `sebi_mcap` must be joined **by company name, not row position** (this bug shipped for ~8 months,
  fixed 28-Jul-2026). Regression gate: after any Direct Equity refresh, the top 10 stocks by market
  cap must all read "Large Cap".
- **Listed companies rename too, and the Direct Equity file has no ISIN** (Sep-2026).
  `merge_de_universe.js` matches by name only, so a renamed company arrives as a "new listing"
  while its old record lingers with a stale mcap. Always set the tool's *new listings* against its
  *in MASTER but not in this month's file* list. Sep-2026 renamed three in place (with `prev_name`)
  on same sector + mcap within 3% + the old name contained in the new one:
  `ICICI Prudential Life Insurance Company Ltd.` → `ICICI Life Insurance Ltd.`,
  `Virat Industries Ltd.` → `Brahm Virat Industries Corporation Ltd.`,
  `Shree Marutinandan Tubes Ltd.` → `Shree Marutinandan Industries Ltd.`. The other 10 new names
  had no name evidence and went in as new listings. Same-sector pairs on mcap alone, such as
  PVP Ventures → Evervie Health and Max Alert Systems → Max Earth Resources, were reported, not
  guessed.
- **`Expense Ratio_` / `Exit Load_` gained a ` >>CTB Output` banner** above the header (Sep-2026),
  and the merge read row 1 as the header and silently joined nothing (0 updated, 0 unchanged).
  `merge_expense_exitload.js` now finds the `Scheme Name` row and refuses to write on 0 joins.
- **`Daily MF monitor_<date>`** (underscore) slipped past `bake_month.js`'s `\bmonitor\b`:
  `_` is a word character. Its existence check then passed on the bare folder path. Both fixed.
- **The Direct Equity returns file (`Listed Direct Equity_30th Sep 2026.xlsx`) arrived twice.**
  Both copies have three blank rows above the header, and `merge_direct_equity_returns.js` now finds
  the `Company Name` row. The 13:52 copy dated its 5Y column `30Oct2026`, a future date, and it was
  **completely empty**. The join *deletes* any return the file lacks, so applying it would have
  wiped 5Y from all 3,517 stocks. The 14:05 re-issue fixed it. The script now refuses to run when
  any return column is wholly empty. Coverage on 30 Sep: 4,615 of 5,380 matched (ISIN 4,263 /
  name 352). Stocks with 1Y/3Y went 4,379 → 4,448 and with 5Y 3,517 → 3,542. Note the
  script's *"Direct Equity with returns"* gate counts `r1y || r3y` only, so compare like with like.

---

## Running it locally

```bash
node .claude/serve.js
```

Serves `site/` only, on http://127.0.0.1:8080/ (updated 16-Oct-2026; it used to serve the whole
project folder). `npm run serve` runs the same server. It is also wired as the `playbook` preview config in
`.claude/launch.json`. Use http, not `file://` — the siblings load fine either way but the export
paths and uploaders don't. Confirm on load: the header reads **Universe — 7652 instruments** and
the console is clean. Needs internet for the five CDN libraries.

---

## The deck logo goes on EVERY slide

Whatever the user picks in the header switcher (Centricity / OneDigital / an uploaded
file) reaches the export as `window.__SELECTED_LOGO`, and every slide shows it — native *and*
full-bleed image ones. Since 16-Dec-2026 (TASK-104, D131) the logo lives in **slide masters**, in one
place: `buildDeck` defines four masters on every export, single-tab ones included, each holding the
logo once (`logoParts`: the plate, if any, then the picture), in the ink its ground needs:

| Master | Objects | Used by |
|---|---|---|
| `CTY_BAND` | black header band, gold strip, logo (dark ground) | every native content slide (`contentSlide`) |
| `CTY_DARK` | logo (dark ground) | an image slide measured or known as dark (Market Update, Disclaimer) |
| `CTY_LIGHT` | logo (light ground) | the cover, the native dividers, a light non-divider image slide |
| `CTY_DIVIDER` | a white mask `x 12.27, y 0, 0.17 x 0.76`, then the logo (light ground) | the three divider images |

Two boxes, defined once:

| | |
|---|---|
| `LOGO_HEADER` | `x 11.21, y 0.22, w 2.02, h 0.44` — the one place, used by all four masters; a logo with a line below may pass the height by up to 40%, centred (`H.logoFit`, D140) |
| `LOGO_CLOSING` | `x 8.47, y 4.33, w 4.06, h 0.89` — the larger slot the Thank You slide's own design uses; same 4.6:1 aspect, so one image serves both |

`LINE_TOP` (0.76 = the header box's bottom + 0.10) is where the vertical line of the cover and the
dividers starts; it runs down to the black bar (6.60). `LOGO_DIVIDER` (x 10.10, TASK-092) is gone.

**Master objects lie behind the slide's own objects.** So an image slide carries its picture as the
slide background (`slide.background = { data, path: 'bg.png' | 'bg.jpg' }`, by the data's type), never as
an `addImage`, or the picture would hide the logo; and nothing a slide draws may cover the header box
(`check_pptx_bounds.js` reports a slide shape over the logo). The Thank You is the one slide outside
the masters: its picture and its large closing mark are drawn on the slide (`closingSlide`, `stampLogo`
at `LOGO_CLOSING`). A desk user moves or deletes the logo under View > Slide Master.

**No slide image may carry a baked-in logo any more**, or the deck shows two. The Disclaimer
and Thank You renders have their logo picture shape deleted before export (see below); the
dividers and Market Update slides never had one — their top-right is empty by design.

**The logo is measured, never stretched** (27-Nov-2026, TASK-089, D118). When a logo is picked, `trimLogo` (beside
`LogoSwitcher`) trims its fully transparent margins once on a canvas and records the mark's aspect
(`window.__SELECTED_LOGO_ASPECT`). An SVG and an image above about 25 megapixels are not trimmed: their aspect is the
picture's own width / height, and their ink is measured on a copy whose longer side is 1600 px; they keep their own source where
their own ink is used, and reach the deck as a PNG where they are redrawn in the other ink (corrected 3-Dec-2026, Gate B of PR #81). The trimmed view is keyed by its source, so a previous logo never shows. `logoParts` then
places the mark by `H.logoFit` (D140): the full width of its box while its height stays within 1.4 x the box, else the box height; right-aligned in
`LOGO_HEADER`, centred in `LOGO_CLOSING`. The screen header uses the same rule on 200 x 40 px. Without a measured aspect
(a vm, no canvas) the box is used as before. Why: a logo file can carry wide transparent margins, and the whole-image
stretch made such a mark look half the size of the Centricity one.

**The surface decides the ink** (2-Dec-2026, TASK-092, D119; closes C68). The same logo is drawn in white on a dark ground and in
black on a light one; only one picture is stored, and the other ink is made from it at run time.
- **What lies behind the box.** Native slides know it: `CTY_BAND` draws its own black band ('dark'); the cover and the
  native dividers are white ('light'). Image slides are measured: `imageGround` takes the median tone under `LOGO_HEADER`
  (`LOGO_CLOSING` for the Thank You) in each image of the deck, because the artwork is replaced month by month, and the
  ground picks the master. If an image cannot be measured, its known ground is used (a divider 'light', any other 'dark'). The page header runs from black to gold, and white shows on all of it.
- **What the logo is made of** (`logoInk`, a pure function). A mark is redrawn only if every solid pixel has the same neutral
  tone, near white or near black, on a transparent ground. One letter or dot of another tone or colour is enough to leave
  it alone; only faint edge pixels may stray, up to 2%.
- **Any other mark keeps its own pixels.** Where more than 5% of it would not show (contrast under about 2:1), it stands on a plate of the
  other colour; a filled badge (70% or more of its box) only where 95% or more would not show; a picture with no transparent
  part, such as a JPEG card, never. Marks between 2:1 and 3:1 get no plate: a 3:1 limit would put Centricity's own gold on
  a black plate.
- **The export never trusts a leftover.** `loadLogoData` uses the header's measurement (`window.__SELECTED_LOGO_VIEW`) only if it
  was made from the picked logo and holds both inks; otherwise it measures the logo itself. An export clicked after a
  switch is therefore right; only a script that exports within about 15 milliseconds of the change, before the page has taken
  over an uploaded logo, can still carry the previous one (as before TASK-092).
- A new preset is one white or black PNG with transparency, trimmed, about 1300 px wide, in `window.LOGO_PRESETS`. Do not add
  a second picture for the other ink.
- The default "Centricity" logo reads "Invictus Private Wealth" and is only 446 px wide, so it is a little soft on the Thank You slide
  (C100: a larger original from the desk).

**The Market Update slides are the desk's own when `EXTRA_SLIDES.marketDeck` exists** (TASK-108, D135):
- The full deck is first written with a stand-in per market slide (the picture as the background, the logo stamped on
  the slide with the alternative text "Logo (Market Update slide)"), then `spliceMarket` swaps in the desk slides after
  `pptx.write`. The mark is how the splice, `check_pptx_bounds.js` and `logo_ink.test.js` find a market slide: never
  rename it in one place only. A slide added outside the wrapped `pptx.addSlide` shifts the numbering; the splice then
  refuses (no mark) and the deck ships pictures with one console warning.
- The pictures and `marketDeck` must come from the same desk deck: `update_market_slides.js` writes both with `--deck`
  and removes `marketDeck` without it. A `--slides`-only run after the native slides were stored is not an error,
  but the deck loses its editable slides (a loud WARN).
- The splice rewrites the whole zip with SheetJS's engine, like `centreXlsx`; it re-reads its output and throws unless
  every part is typed and every relationship resolves, so a failure costs the editable slides, never the deck.
- **Export a pptxgenjs deck once.** pptxgenjs changes its tables while it writes: a second `write`/`writeFile` of the
  same deck adds grid columns and merged cells (Gate B of TASK-108 found it on slides 13, 17 and 18 of the fallback). A failed
  splice therefore saves the bytes `write()` already gave; any later post-processing must do the same.
- Fonts a recipient lacks are substituted by PowerPoint (C157). Edit Data opens a workbook of the plotted values only.

**`forEach(imgSlide)` is a trap.** `forEach` passes *(value, index, array)*, and `imgSlide`'s
second parameter is the divider flag, so the index would turn every market slide after the first into a divider
(the white mask on its art). Always wrap: `(ES.market || []).forEach(img => imgSlide(img))`.

Verify by geometry, not by data: PptxGenJS rewrites `obj.image` to `"preencoded.png"`, so compare
each master's image object (`defineSlideMaster` objects) and the closing slide's image against the two boxes. Intercept `PptxGenJS.prototype.writeFile`
to capture the built deck — do **not** wait on `write('base64')`, which stalls forever on a hidden
page. `window.EXPORTS.exportPpt(selected, corpus, unit)` drives a build directly, which avoids
needing 100% allocated to enable the toolbar button.

## The deck is laid out by measurement, never by fixed positions (22-Oct-2026, D82)

Every native slide goes through the design system at the top of the PowerPoint export
(`DS`, `TXT`, `applyMaster`, `footerBlock`, `planTable`): the table is measured and fitted, or
continued on numbered slides; notes sit in the footer block above the gold rule; the page number is
the slide-number field. The old code broke on real portfolios because it assumed things the data
does not promise — 21 rows per slide, 0.24" rows, notes at y 7.02 — and one 8-instrument debt
proposal lost its GRAND TOTAL off the bottom of the slide. Traps when you touch the export:

- **No fixed rows per slide, row heights or note positions.** Build rows with `build(pt)` and hand
  them to `planTable`; place content between `DS.TOP` and the `bottom` that `contentSlide` returns.
- **pptxgenjs gives a cell without `margin` its own 0.1" / 0.05" margins**, and the engine measures
  with `DS.CELL_M`; `drawTable` writes the margin into every cell, so draw tables only with it.
- **Every table is framed** (TASK-104, D131): `drawTable` passes its rows through `frameRows`, which gives each cell its own
  `[top, right, bottom, left]` border, `DS.FRAME` (1.5 pt black) on the table's outside edges, `DS.BORDER` inside. A table
  drawn with a direct `addTable` must call `frameRows` too (the allocation grid and the Net Asset Allocation breakdown do).
  pptxgenjs writes into the options it is given and the header rows are shared by the pages of a split table, so
  `frameRows` always returns new cells and new border objects; never set a border on a shared cell.
- **Figures are centred** in the Fund Performance, Portfolio Matrix, analytics and liquidity tables (names and group rows
  left; `pptx_layout.test.js` checks it). The Net Asset Allocation amounts stay right-aligned.
- **Table width is the sum of `colW`**, whatever `w` says. Cell `margin` is in inches
  `[top, right, bottom, left]`; a text box's `margin` is in **points**.
- **Never `autoPage`** (its added slides skip `applyMaster` and the `CTY_BAND` master, so no header and no logo) and never rely
  on `fit: 'shrink'` (PowerPoint applies it only when the text is edited).
- **New characters in slide text:** the width table covers ASCII and — – ₹ † • ’ “ ”; anything else
  is measured at 0.55 em, which errs wide (taller rows), never clipped.
- **After a change:** `npm test` (`pptx_layout.test.js`), `window.__PPTX_LAYOUT.warnings` empty after a
  real export, and for anything visual a PowerPoint render with `tools/dev/render_pptx.ps1` +
  `tools/dev/check_pptx_bounds.js` (`docs/TESTING.md` §3).

## Refreshing the closing slides (Disclaimer / Thank You)

Same story as the Market Update deck — native shapes, `ppt/media` holds only the photo, so the
slides must be **rendered**:

```powershell
$sh.Delete()   # every type-13 picture narrower than 400pt = the logo; and the slide-number placeholder
$pres.Slides.Item($i).Export($path, "PNG", 2001, 1125)
```

```bash
node tools/update_closing_slides.js --dir "<render dir>" --apply
```

- **2001 x 1125**, like every other image in `EXTRA_SLIDES`; the tool gates on it.
- **PNG for the Disclaimer** (text-heavy — crisper *and* smaller here: 288 KB vs 343 KB JPEG),
  **JPEG for the Thank You** (photographic — 96 KB vs 250 KB PNG).
- Delete the source deck's own slide-number placeholder too, or a stray "1" shows mid-proposal.
- The tool refuses to write unless `marketDivider`, `portfolioDivider`, `annexureDivider` and all
  five `market` images come through untouched.

## Refreshing the Market Update slides

The deck's slides are native PowerPoint shapes — **there are no embedded images to extract**
(`ppt/media/` is empty). They have to be *rendered*. PowerPoint COM does it faithfully; there is
no LibreOffice on this machine. (Updated 16-Oct-2026: the same holds on the new owner's machine.
`PowerPoint.Application` is registered, so the COM route below works there, and LibreOffice is not installed.)

```powershell
$app  = New-Object -ComObject PowerPoint.Application
$pres = $app.Presentations.Open($src, -1, 0, 0)          # ReadOnly, no window
1..$pres.Slides.Count | % { $pres.Slides.Item($_).Export("slide$_.jpg", "JPG", 2001, 1125) }
$pres.Close(); $app.Quit()
```

```bash
node tools/update_market_slides.js --slides "<dir of slide1..N.jpg>" --deck "<desk deck>.pptx"          # dry-run: read the gates and the alt texts
node tools/update_market_slides.js --slides "<dir of slide1..N.jpg>" --deck "<desk deck>.pptx" --apply
powershell -File tools\dev\compare_market.ps1 -Deck <a downloaded full deck> -Pictures "<dir of slide1..N.jpg>"
```

`--slides` alone is the fallback only (the deck refused, or the comparison exits 1): it removes `EXTRA_SLIDES.marketDeck`
and the deck ships pictures (D135, MONTHLY_UPDATE_PROCESS B5).

- **2001 × 1125** — every image in `EXTRA_SLIDES` is this size; the tool gates on it.
- PowerPoint's own JPEG quality is heavy (1,743 KB for 5 slides in August). Re-encoding at
  quality 82 via `System.Drawing` gives 1,284 KB with no visible loss on chart text. Always eyeball
  the densest slide after re-encoding — it is a second lossy pass.
- Only `market` is replaced. `marketDivider`, `portfolioDivider`, `annexureDivider` and
  `thankyou` are separate keys and must survive; the tool prints them as a gate.
- Verify by decoding all 9 images in the browser (`new Image()` per data URI), not by file size.

The source deck was renamed from `Monthly Outlook Pagers- <Month Year>.pptx` to
`Market Update Slide_<Month Year>.pptx` with the August 2026 edition — **and back again for
September 2026**. Take whichever 5-slide market deck is in the month folder; don't match the name.

September 2026 export: 1,768 KB raw → 1,308 KB at quality 82, 5 slides, all 2001×1125.

**October 2026 deck (`Monthly Outlook Pagers_Oct 2026.pptx`, Sep-2026 data) broke two assumptions:**
- **6 slides, not 5** (a second Commodity slide). The export iterates `ES.market`, so any count
  works; `update_market_slides.js` flags the count change as a gate to confirm, not a failure.
- **Slides 1-5 shipped with a baked-in Centricity logo** (a ~123x27pt picture at top-right) and
  slides 1-3 + 6 with a slide-number placeholder. Delete both before exporting, exactly as for the
  closing slides: every type-13 picture narrower than 400pt, and every placeholder of type 13.
  Otherwise the deck shows two logos (the master's and the baked one). (The 5-slide set live before this had a stray "5" baked in.)
- PowerPoint's `Slide.Export` fails on the long scratchpad path; export to a short temp dir.
- The first copy (11:28) carried September's "OVERALL MARKET UPDATE" slide over word for word,
  titled "– August 2026". The desk re-issued the deck at 17:14 with a rewritten "– September 2026"
  outlook, which is what is live. Slides 1-5 were pixel-identical between the two copies. **A
  re-issued deck keeps the same file name**, so check `LastWriteTime` and pixel-diff the renders.

---

## Monthly source files

These arrive each cycle. **Where they live now (updated 16-Oct-2026):** new files are dropped in
`monthly-updates/00_INBOX/`, then filed under `monthly-updates/<YYYY-MM_Mon-YYYY>/`, named for the
*data* month (e.g. `monthly-updates/2026-09_Sep-2026/`), with the analytics workbooks in its
`Analytics/` subfolder. Paths written below as "the month folder" mean that folder. It is local
only: `.gitignore` excludes everything under `monthly-updates/` except the README files.
Until the transfer the outgoing owner dropped them, and the June 2026 set lived at:

`Desktop\AI Dashboard Updates\For Centricity Proposal Playbook Portal\<Month Year>\`

| File | Feeds |
|---|---|
| `Daily MF Monitor as on <date>.xlsx` | `MASTER` performance — **and the rename map**, `rename_schemes.js` |
| `Daily MF Monitor_Direct_<date>.xlsx` | `DIRECT_PERF` overlay |
| `Analytics\Equity Analytics_<Month>.xlsx` | `EQUITY_ANALYTICS` |
| `Analytics\Hybrid Analytics_<Month>.xlsx` | `HYBRID_ANALYTICS` |
| `Analytics\Debt Analytics_<Month>.xlsx` | `DEBT_ANALYTICS` |
| `Analytics\Listed Direct Equity_<Month>.xlsx` | Direct Equity sector / mcap / ISIN (**join `sebi_mcap` by name**) |
| `Listed Direct Equity_<date>.xlsx` | Direct Equity **returns** → `merge_direct_equity_returns.js` |
| `NAV Data as on <date>.xlsx` | `RISK_MATRIX` via `build_risk_matrix.py` — **needs Python, which this machine does not have** (updated 16-Oct-2026: the new owner's machine has it; see *Two routes into `RISK_MATRIX`*) |
| `Fund Risk Ratios & 3Y Rolling - All Funds (as on <date>).xlsx` | `RISK_MATRIX` via `merge_risk_matrix.js` (Sep-2026 on). Was a spot-check sample under the old name `3Y Rolling + Risk Ratios - MF`; now ships the full 1,088-fund universe plus a `Data Flags` tab |
| `SIF Master List_<Month Year>.xlsx` | SIF **universe** → `Centricity_SIF_Refresh.js` |
| `SIF Monitor_<date>.xlsx` | SIF **performance** → `merge_sif_monitor.js` (Aug-2026 on) |
| `Fund Manager Data_<date>.xlsx` | `MASTER.fund_mgr` → `merge_fund_managers.js` (Aug-2026 on) |
| `Expense Ratio_<Month>.xlsx` + `Exit Load_<Month>.xlsx` | `expense` / `exit_load` → `merge_expense_exitload.js` |
| `Market Update Slide_<Month Year>.pptx` | `EXTRA_SLIDES.market` → `update_market_slides.js` |

**The file names drift.** Aug-2026 alone moved the monitor to `Daily MF Monitor as on <date>`, put
the Direct Equity returns file *inside* the month folder rather than at the Desktop root, dropped
the `_MF` from `Exit Load`, and reverted the market deck to `Monthly Outlook Pagers- <Month>`.
Match on the stem, not the separator, and check the folder listing before assuming a path.

**Two files share the "Listed Direct Equity" name and are not interchangeable.** The one in
`Analytics\` carries sector / industry / market cap / ISIN (~5,300 rows). The one at the top of the
month folder (updated 16-Oct-2026; the outgoing owner kept it at the Desktop root) carries the
price returns (~8,400 rows) and nothing else. Only the second one feeds returns.

**Expense ratio and exit load ARE wired** (corrected 13-Aug-2026 — an earlier note here said they
weren't). `MASTER.expense` and `MASTER.exit_load` both exist and are ~99% populated. Refresh with:

```bash
node tools/merge_expense_exitload.js --expense "<Expense ratio_<Month>.xlsx>" --exitload "<Exit Load_MF_<Month>.xlsx>"
```

Until Nov-2026 the expense workbook's **`Ratio`** column, the total TER, was what `expense` held. **Since TASK-103
(15-Dec-2026, the owner's rule) `expense` holds the base expense ratio (BER) of both plans**: `--ratio base --month-end
<YYYY-MM-DD>` (MONTHLY_UPDATE_PROCESS step 7; the month-end workbook needs both flags, an old-layout workbook without
`--ratio` still writes the total). The bake writes the Monitor's total back, so step 7 follows every bake. The
**Regular row also carries the Direct figure**, so one row feeds both plans — `MASTER.expense` and
`DIRECT_PERF[].expense`. Records on the old basis: KNOWN_ISSUES C151. Sanity bound is 8%, not the usual 2.25% MF
cap: SIF / long-short schemes in this universe genuinely run 4–6%+.

**Fund managers ARE wired** (Aug-2026). The Monitor's `[Fund Manager 1]` column only ever gave one
name; `Fund Manager Data_<date>.xlsx` is one row per manager per stint and names the whole team:

```bash
node tools/merge_fund_managers.js "<Fund Manager Data_<date>.xlsx>" --apply
```

"Current" is decided **per scheme**, not against one global date — AMCs report to different
month-ends in the same file (Aug-2026 had 1,123 rows at 30-Aug and 3,317 at 30-Jul). A manager is
current when their `To Date` is the latest that scheme has, provided that date is within 90 days of
the file's own latest; a roster that stopped updating keeps whatever the Monitor gave it. Aug-2026:
2,009 schemes matched, 1,451 rewritten, 1,438 of them simply gaining the rest of the team.
`fund_mgr` is internal — the Master Editor column and the Section 3 search box, never client-facing
— so a multi-name string is safe there.

**Not wired to anything yet** — no field exists in `MASTER`: `AMFI CODE.xlsx`. Adding it is a
feature, not a refresh.

### Changes shipped 31-Jul-2026

1. **MF Monitor as-on date** — Section 7's MF Monitor card now has an "As on date" picker
   mirroring SIF's. `REFRESH.parseMfMonitor(file, {asOn})`; precedence is picker → file name →
   in-file date. Worth having: the 30-Jun workbook's *internal* date is 29 June.
2. **Direct Equity returns** — `r3m/r6m/r1y/r2y/r3y/r5y` baked onto Direct Equity records, shown
   as pills in the pick list and as a new **"Listed Direct Equity"** bucket in the Performance
   Sheet (on-screen, Excel and PPT). Re-run each month (dry run first, always read the gates):

   ```bash
   node tools/merge_direct_equity_returns.js "monthly-updates/<YYYY-MM_Mon-YYYY>/Listed Direct Equity_<date>.xlsx"
   # source path updated 16-Oct-2026 (was "<Desktop>/Listed Direct equity_<date>.xlsx")
   ```

   Add `--apply` to write. `--html <path>` overrides the target; it defaults to `site/index.html`
   (updated 16-Oct-2026). Needs `npm ci` in the repo root (updated 16-Oct-2026: `package-lock.json`
   pins `xlsx` 0.18.5 and `npm ci` installs exactly that version).
3. **No-holdings funds excluded from analytics** — `H.hasEqHoldings` / `H.hasDbHoldings` gate both
   the chip list and the aggregation. Removed two fallbacks that fabricated data: an equity
   fund-level mcap guess that added exposure but no sectors/stocks (diluting every percentage),
   and a debt "80% AAA / 20% SOV" profile that put invented numbers in a client-facing credit
   chart. Excluded names are listed under the chips rather than dropped silently.
4. **Allocation sheet round-trip** — "⬇ Allocation Sheet" / "⬆ Upload Allocation" in the Section 4
   download bar. Five columns only (Asset Class, Product Class, Instrument Name, % Total,
   Amount (Cr.)). The reader takes any column order, derives % from Amount when there's no %
   column, rescales 0–1 fractions (Excel percent formatting) and reports unmatched names.
6. **Editable past returns** — 1Y / 3Y / 5Y in Section 4 are `PctInput`s like the IRR range,
   stored as `r1yOv` / `r3yOv` / `r5yOv` on the *selection entry*, never on the shared MASTER
   record, so an edit belongs to one proposal and cannot leak into the base data.

   **`H.applyOverrides` must run AFTER `H.applyPlanSelected`** (see the `planSelected` memo).
   `H.toDirect` substitutes `r1y/r3y/r5y` wholesale, so with the old order flipping to Direct
   silently discarded a hand-edited return. An explicit edit outranks the plan overlay.
   IRR overrides were unaffected either way — `toDirect` does not touch `irr_low/irr_high`.

5. **Closest-name matching on re-upload** — `H.resolveFundName(name, H.buildFundIndex(master))`,
   tiered: exact → case/space-normalised → **plan-suffix stripped** → unique prefix → token
   similarity. Hand-typed names usually omit the plan suffix ("ICICI Pru Equity Savings Fund"
   for `…Fund-Reg(G)`).

   **`H.planBaseName` strips a whitelist only** — `(G)`, `(IDCW)`, `(D)`, `(Growth)`,
   `(Dividend)`, `-Reg`, `-Dir`. Do NOT widen it to generic parentheses: `(Inbound)`,
   `(Outbound)`, `(OneDigital)`, `(Invictus)`, `(Lock in)`, `(SFoF II)` distinguish genuinely
   different instruments. As written only 5 of 7,455 base groups collide, all benign.

   The similarity tier requires **every** meaningful typed word to be present in the candidate,
   so "HDFC Mid Cap Fund" can never land on "HDFC Small Cap Fund", and it returns *ambiguous*
   rather than picking when two candidates tie (e.g. a bond offered by both desks). Ties prefer
   Growth over IDCW and Regular over Direct. Anything not matched verbatim is listed in the
   status line — this allocates real money, so substitutions must stay visible.

---

## Deploying to GitHub

**Now (updated 16-Oct-2026; details in `docs/DEPLOYMENT.md`):**

- Repo: `https://github.com/productsteamcentricity/Centricity-Proposal-Playbook` (remote `origin`,
  branch `main`). The outgoing owner's repo is kept as remote `upstream`, a read-only reference
  with its push URL disabled.
- Live site: `https://productsteamcentricity.github.io/Centricity-Proposal-Playbook/`. GitHub
  Actions (`.github/workflows/pages.yml`) builds it from `site/` on every push to `main`, but only
  after a `verify` job passes (all six deploy files present, then the `tools/verify_page.js` parity
  gate). The outgoing owner's site was `https://magazineishita1108-boop.github.io/Centricity-Proposal-Playbook/`.
- This folder **is** the git working copy; there is no clone-and-copy step. Work on a branch
  (`data/<YYYY-MM>`, `feat/…`, `fix/…`, `docs/…`, `chore/…`) and open a PR. The `verify` check
  runs on the PR, and merging to `main` publishes. The `gh` CLI is installed, `core.autocrlf` is
  `false` and `.gitattributes` keeps LF, so `git status` no longer shows CRLF noise.

The outgoing owner's route, kept for history (no longer applies):

Repo: `https://github.com/magazineishita1108-boop/Centricity-Proposal-Playbook` (branch `main`).
The project folder has **no `.git`** — it is not a working copy. How to push (13-Oct-2026): clone
`main` to a temp dir, copy every *tracked* file over it from the project folder
(`git ls-files | while read f; do cp -p "$P/$f" "$f"; done`), check `git diff --stat` shows only
this cycle's files, then commit and push. Git for Windows' credential manager holds the login;
there is no `gh` CLI. `git status` lists every file as modified (CRLF noise from `autocrlf`) —
trust `git diff --stat`, not `status`.

**⚠ The repo is PUBLIC.** README asks that the tool not be shared beyond the Products team, and
`robots.txt` only stops search engines — it does nothing about GitHub. The whole fund universe,
Centricity Select rationales, PMS/AIF terms and house IRR bands are world-readable. Raise this
before pushing. (Updated 16-Oct-2026: raised and decided. The owner chose a PUBLIC repo with free
GitHub Pages, the same exposure as the old repo; see D60 in `docs/DECISIONS.md`. Source workbooks
and decks stay out of git.)

The two former pre-push blockers are resolved (verified 13-Oct-2026): `Centricity_SIF_Refresh.js`
is tracked, so all six deploy files are on `main`, and `.gitignore` carries `*.bak_*` /
`*.bak[0-9]*`, so the dated backups stay local. `*.xlsx`, `*.pptx` and `.claude/` are ignored too.
(Updated 16-Oct-2026: `.claude/` is ignored except `agents/`, `skills/`, `serve.js` and
`launch.json`, which are shared project config; see D67 in `docs/DECISIONS.md`.)
`Centricity_Risk_Matrix.js` is still tracked; it is unused, so that is harmless.

---

## The monthly bake

`bake_month.js` runs **index.html's own parsers** (`REFRESH.parseAnalytics`, `parseMfMonitor`) over
the month's workbooks inside a Node `vm` sandbox, then writes the resulting globals back into the
embedded blocks — so a bake produces exactly what the Section 7 uploader would.

(Updated 19-Oct-2026.) `parseMfMonitor` knows two sheet lists, and only it holds them: `SHEET_MAP`
sheets refresh and create records; the four `REFRESH_ONLY_SHEETS` only refresh existing ones (D80).
The bake prints the refresh-only rows it did not merge, a `WARN` for each expected sheet that is
missing or empty, and a `CHECK` of MASTER funds on no sheet, and it fails on any fund row on a sheet
in neither list. What to do with each: `tools/README.md` §6.

(Added 3-Dec-2026, TASK-091B; D116 point 4 and D123.) **Since-inception figures: yearly or absolute.** The MF monitors give a *yearly*
rate for every fund, also after two weeks; the SIF monitor gives the *absolute* return for every fund, also after two years. The page shows
an absolute figure with "#" and one note below the table, and leaves it out of the Portfolio Weighted since-inception return.
- `si_abs` beside `si` says which one it is: `true` = absolute, `false` = yearly. Without it: MF, ETF and Direct plans are yearly, SIF is
  absolute, PMS and AIF are absolute below one year on `DATA_DATES.pms`. One reader: `H.isAbsoluteSi` (for a `track` record pass `H.perfRow(fund)`).
- MF and ETF under one year: the bake stores (1 + rate)^(days/365) - 1, marked. SIF from one year on: `parseSif` stores
  (1 + absolute)^(365/days) - 1, `si_abs: false`. Both need the **real NAV date**: a wrong date gives wrong published figures, so the dates
  are required and tested against the file's own funds.
- `si` and `si_abs` are always written in the same step. Never set one alone.
- A Direct figure brings its own mark and launch date (`H.toDirect`); some Direct plans are older than their Regular plan.
- **Trap: an upload in Section 7** has no reliable NAV date for the MF files, so funds under one year show "—" since inception for that session.
- **Trap: a rollback.** See `docs/DEPLOYMENT.md`, "Rollback": the code that labels the figures must not be removed while the data hold marks.

(Added 18-Nov-2026, TASK-067; owner decision D94.) **The young-fund rule runs inside the bake,
not in the page.** After the Regular merge, `bake_month.js` applies `tools/lib/fund_life.js` to every
MF record (`Mutual Fund`, `Mutual Funds`, `ETF`, `Index Fund`) that this Monitor refreshed:
- a return for a period longer than the fund's life is set to null. A period's start is the NAV date
  minus N calendar months, the day clamped to the month end (`mtd`: the last day of the previous
  month); the field is cleared when the inception is after that start, kept when it equals it;
- `si` is not touched by this rule (until 3-Dec-2026 a young fund lost it beyond ±300%, D103; see above).

Why it is needed: the Monitor itself leaves such cells blank, but the parser's non-null merge (D81)
never clears a stored value, so a Regular plan renamed from its older Direct plan kept the Direct
plan's 3-, 6- and 12-month returns (C20, C16), and a two-week-old ETF showed an annualised
since-inception return of 297,765% (C43). `tools/lib/direct_perf.js` applies the same rule to
DIRECT_PERF, per key after its rows merge, against the Direct row's own inception; a cleared Direct
field is deleted, so Direct mode shows the Regular value (`H.toDirect`). On the page a cleared
`r1y`/`r3y`/`r5y` of a record with an IRR band shows the band mid-point marked "*"
(`H.effectiveReturn`) in Section 4, the Live Output tab, the deck and, since TASK-087 (D114), the Excel
"Investment Proposal" sheet; that mid-point also enters the weighted 1Y/3Y/5Y totals (`H.weightedReturns`, the one
rule for all of them); any other cleared field shows "-", and the fund performance tables show "-" for it. A cleared period value that
the Monitor itself published (the merge changed it) is listed under `WARN period values this Monitor
published and the rule cleared`: the Monitor's inception and its own figure disagree, so ask the owner. Fund life is measured to the monitors'
**real NAV dates**: `--nav-date` (Regular) and `--nav-date-direct` (Direct), both required
and limited to 7 days from the as-on date (D91, D99; October 2026: 2026-11-02 and 2026-10-30).
`rebuild_directperf.js` requires `--nav-date`. New gates fail the bake on a refreshed MF record with a
missing or non-ISO inception, or an inception after the NAV date, that carries a return (without a
return it is a WARN: the August 2026 monitors list funds before their allotment), a Direct key
whose rows disagree on inception, and any return beyond ±300% left on a refreshed MF record or in
DIRECT_PERF. **Trap:** the page's Section 7 uploader does not apply this rule to the period returns
(KNOWN_ISSUES C51): an upload in the browser can bring the cleared values back until the next bake.

The full monthly order, as run for Aug-2026. **`rename_schemes.js` comes first** — see the next
section for why. Every step is dry-run by default; read the gates before adding `--apply`.

(Historical record of the Aug-2026 run. For a new run use `tools/README.md` §2 and
`docs/MONTHLY_UPDATE_PROCESS.md` B4: dry-run each step first.)

```bash
npm ci                               # updated 16-Oct-2026: installs xlsx 0.18.5 exactly from package-lock.json; node_modules/ is gitignored
                                     # (was: npm install xlsx@0.18.5 - the folder shipped with no node_modules)
node tools/rename_schemes.js --monitor "<Month folder>/Daily MF Monitor ....xlsx" --apply
node tools/bake_month.js --dir "<Month folder>" --as-on "31st August 2026" --apply
node tools/fill_variant_analytics.js --dir "<Month folder>" --apply
node tools/rekey_sif_analytics.js --apply
node tools/merge_de_universe.js "<Analytics/Listed Direct Equity_<Month>.xlsx>" --apply
node tools/merge_direct_equity_returns.js "<Listed Direct Equity_<date>.xlsx>" --apply
node tools/merge_expense_exitload.js --expense "<Expense Ratio_<Month>.xlsx>" --exitload "<Exit Load_<Month>.xlsx>" --apply
node tools/merge_sif_monitor.js "<SIF Monitor_<date>.xlsx>" --as-on "31st August 2026" --apply # --as-on added 16-Oct-2026
node tools/merge_fund_managers.js "<Fund Manager Data_<date>.xlsx>" --apply
node tools/merge_risk_matrix.js "<Fund Risk Ratios & 3Y Rolling ....xlsx>" --as-on "31 Aug 2026" --apply
node tools/verify_page.js site
```

### Two routes into `RISK_MATRIX` — and this machine can only take one (updated 16-Oct-2026: the new owner's machine has Python)

**Since 17-Dec-2026 (TASK-022, D86, D92, D93, D136)** the workbook below is made from the MF Screener's data pack by
`tools/datapack_risk_workbook.js` (step 10a) and merged by `merge_risk_matrix.js` (10b). Definitions of record from
then on: the trailing 3 years to the pack's cycle date (the 15th), each fund against its own benchmark, risk-free 4.5%
p.a. (D84), Sortino as the pack defines it (mean daily excess over the deviation of the negative days, D92), Alpha =
Jensen derived from the 3Y fund and benchmark returns and Beta (TRI benchmarks only), Correlation = sign(Beta) x
sqrt(R-squared), 3Y Rolling = the average of 3-year windows over 5 years; only funds with a full three-year record get
ratios; no reliability flag (the pack adjusts for NAV splits). The text below describes the routes before that.

The Portfolio Matrix tab (6.4) reads `window.RISK_MATRIX`, baked inline. There are two ways to fill it:

| | |
|---|---|
| `build_risk_matrix.py` | **The authority.** Derives every metric from the raw `NAV Data` workbook, and is the only route that produces `c` (3Y CAGR) and `RISK_MATRIX_BENCH_SD`. Needs Python + pandas/numpy/openpyxl. |
| `merge_risk_matrix.js` | Ingests the **pre-computed** `Fund Risk Ratios & 3Y Rolling` workbook. Sets every field the UI actually renders. Node only. |

**There is no Python on this machine** — not `python`, not `python3`, not the `py` launcher, and no
interpreter anywhere on disk (the `python` you get is the Microsoft Store alias stub). That is why
Sep-2026 went through the Node tool. Install Python 3 + `pandas numpy openpyxl` if you want the
canonical derivation back; the runbook in `docs/runbooks/Risk_Matrix_Update_Prompt.md` still describes it.

**(Updated 16-Oct-2026)** That was the outgoing owner's machine. The new owner's machine has Python
3.14.4 with pandas 3.0.2, numpy 2.4.4, openpyxl 3.1.5 and python-dateutil; there is still no `py`
launcher. The command takes four positional arguments (`tools/build_risk_matrix.py:16`):
`python -I tools/build_risk_matrix.py "<NAV Data as on <date>.xlsx>" site/index.html "<AS_ON>" <out.js>`.
It has not been run on this machine yet, and it has not been validated against pandas 3.x, so compare its
output with the Node route before trusting it.

**`c` is dropped, not carried forward.** The risk-ratios workbook has no CAGR column. `c` is read by
*nothing*: the tab's `COLS` and the PowerPoint export's `MCOLS` are the same nine keys
(`rr be sd al so sh co ir dc`), and `c` appears only inside the data literal itself. Carrying June's
CAGR under an August as-on date would be stale data wearing a fresh label for no visible benefit.
`RISK_MATRIX_BENCH_SD` is likewise unread — left in place, but it is now stale by the same argument.

**The workbook is generated against PRE-rename names.** Sep-2026's file still said
`360 ONE Flexicap Fund-Reg(G)` and `Axis ELSS Tax Saver Fund-Reg(G)`. 32 of 1,088 rows joined *only*
through the `prev_name` stamped by `rename_schemes.js` — without that they would have silently
dropped out of the matrix. A further 29 joined through the runbook's plan-base rule
(`(IDCW)` / `-Direct Plan` → the unique Growth/Regular MASTER row). Join tiers are printed on every
run; **ambiguous matches are reported, never guessed**, and the gates refuse to write on one.

`DATA_DATES.riskMatrix` is **not** a key of the pretty-printed `window.DATA_DATES = {…}` object — it
is assigned on its own line just after the matrix block. `merge_risk_matrix.js` rewrites that line
directly rather than splicing with `blocklib`, which parses JSON and would not round-trip that
hand-formatted object.

**The `Data Flags` tab is not wired into the UI.** Of 175 flagged funds, the 130 with `<250 days in
3Y window` correctly render `—` (they carry no metrics at all). The other **45 display numbers with
no warning**: 29 flagged `split in NAV (3Y) — risk stats unreliable`, 5 flagged
`low correlation to mapped benchmark (β<0.30)`, and 11 flagged for 5Y Max Drawdown only — those last
11 are harmless, since Max Drawdown is not a displayed column. So **34 funds show risk stats the
source itself calls unreliable.** See open item 11.

**30-Sep-2026 file:** 167 flagged — 122 `<250 days` (render `—`), **40 NAV-split + 5 low-correlation
= 45 funds showing unreliable stats**, and no Max-Drawdown-only flags any more. The Data Flags tab has
a title row above its header (`Fund Name | Category | Benchmark Used | NAV Days in 3Y Window | Data
Flag`), so read it by finding that row. Join tiers were unchanged from August (exact 1,027 /
prev_name 32 / plan-base 29, 0 unmatched). The 19 Sep-2026 MF launches are not in the workbook;
they are too young for 3Y stats anyway.

### Scheme names are not stable — rename BEFORE you bake

**Aug-2026: SEBI's scheme-name standardisation renamed 217 live schemes at once.** The monitor's
file name also drifted (`Daily MF monitor_<date>` → `Daily MF Monitor as on <date>`; `bake_month.js`
now matches the stem and excludes `_Direct`).

Every parser here matches by name, so a renamed scheme reads as a *new* fund: the bake appends a
second record under the new name and leaves the old one carrying last month's returns. Baking
Aug-2026 without renaming first put MASTER at 7,847 instead of 7,633 — ~215 duplicate funds in a
client-facing pick list, half of them stale — and dropped 218 Direct overlays instead of 15.

`rename_schemes.js` identifies a scheme by **inception date + AMC, never by name**, in three tiers:

| Tier | How | Aug-2026 |
|---|---|---|
| name | identical once plan suffixes, `&` and "and" are normalised away | 35 |
| inception+AMC | same AMC, same inception; ties broken by the monitor sheet's own taxonomy | 180 |
| AMC+category 1-to-1 | exactly one unmatched scheme on each side of an (AMC, category) cell | 2 |

Anything still ambiguous is **reported, never guessed**. It renames every store keyed by fund name
— MASTER, EQUITY/HYBRID/DEBT_ANALYTICS, DIRECT_PERF, RISK_MATRIX, CENTRICITY_SELECT — plus
`Centricity_IRR_Offshore.js`'s `IRR` map, which is keyed by exact MASTER name and would otherwise
silently stop matching, costing 215 funds their Expected-IRR band and so their FV projection.

It stamps the old name on the record as **`prev_name`**, which `H.buildFundIndex` indexes in a
second pass (behind the live name, so a current name always wins). An allocation sheet or proposal
saved before the rename therefore still resolves — `"HDFC Low Duration Fund(G)"` lands on
`HDFC Ultra Short to Short Term Fund(G)`. Re-running is a no-op and it reads `prev_name` back, so
a second run still reaches a sibling the first one missed.

The Aug-2026 mapping, for recognising the next one: `Low Duration → Ultra Short to Short Term`,
`Short Duration → Short Term`, `Ultra Short Duration → Ultra Short Term`, `Medium/Long Duration →
Medium/Long Term`, `Dynamic Bond → Dynamic Term`, `Floater / Floating Rate → Floating Interest
Rates`, `Banking & PSU → Banking and PSU Debt`, `Flexicap/Midcap/Multicap/Smallcap → Flexi Cap/Mid
Cap/…`, `Equity & Debt / Equity Hybrid → Aggressive Hybrid`, `Savings/Money Manager → Money Market`,
`ELSS Tax Saver → ELSS-Tax Saver`. Index names are NOT categories — "Nifty Midcap 150 Index Fund"
must never be rewritten.

**JioBlackRock renamed and moved from direct-only to a Regular plan in the same month**, so its
monitor "Inception Date" is the *Regular plan's* launch (2026-08-16 for nearly every scheme), not
the fund's. That is what tier 3 exists for. Do not trust that column as an identity for an AMC
that has just opened a Regular plan.

**It deliberately does not execute the five siblings.** They mutate `MASTER` on every page load, so
the baseline block must stay pre-sibling — otherwise their edits get baked in *and* re-applied.

Two things to know:

- **`parseAnalytics` MERGES, it does not replace.** A scheme in last month's block but absent from
  this month's workbook keeps its old holdings under the new date. Always run the variant fill
  below afterwards, then chase whatever is still missing upstream.

### SIF is a hybrid scheme — `H.isHybridScheme` decides, nothing else

A SIF has an equity leg and a debt leg in one vehicle, exactly like a hybrid MF; it is a separate
`product_class` only because SEBI registers it separately. Four gates each carried their own copy
of `asset_class === 'Hybrid' && product_class === 'Mutual Fund'`:

| | |
|---|---|
| `H.inEquityScope` | which selected funds the Equity Analytics tab lists |
| `H.inDebtScope` | same for Debt Analytics |
| `H.aggEquityScoped` | the equity look-through itself |
| `H.aggDebtScoped` | the debt look-through |

All four excluded SIF, so a SIF fund was dropped from the analytics **even with its holdings
present and correctly keyed** — `H.hasEqHoldings` returned true and nothing downstream cared.
Fixing only the key names (see above) is not enough; both halves were needed. All four now call
the single predicate `H.isHybridScheme(f)` — keep it that way rather than re-inlining the test.

**An equity-only long-short SIF is filed as Hybrid but its holdings land in `EQUITY_ANALYTICS`,**
where the fields are unprefixed (`mcap`/`sector`/`stocks`/`total`) rather than the `eq_*` set a
hybrid record carries. `aggEquityScoped` therefore tries the hybrid store first and falls back to
the equity store for a hybrid-class fund — the order matters, so a fund present in both is still
read from its hybrid record.

Verify with the aggregators, not the store: `H.aggEquityScoped([{fund, pct:100}], 100, new Set())`
should return a non-zero `exposure_cr` plus real sectors and stocks. Live result for a 100 Cr
single-fund selection: Edelweiss Altiva Hybrid 45.21 Cr equity / 45.91 Cr debt, Tata Titanium
Hybrid 49.20 / 39.90, Edelweiss Altiva Equity Ex-Top 100 100.00 equity and correctly *skipped* on
the debt side. Currently 23 of 28 SIF funds reach equity analytics and 11 of 28 reach debt.

### PMS/AIF look-through is written in TWO places

```bash
node tools/merge_pms_aif_analytics.js "<PMS & AIF Analytics <Month Year>.xlsx>" --as-on "31st July 2026" --apply
```

The workbook is one row per holding — `Product Category | Scheme Name | Company Name | Corrected
Name | Holding(%) | Sector | ISIN | SEBI Mcap`. Two things to get right:

- **`Holding(%)` is a FRACTION**, not a percent: each scheme sums to ~1.0, so everything is
  scaled by 100 to reach the store's percent scale. Check the per-scheme sum before trusting it.
- **`Corrected Name` is the security name to key on**, not `Company Name`.

**`Centricity_June_Refresh.js` carries its own `EQ` object of 12 PMS/AIF records from the
May-2026 file and re-assigns them on every page load** (`window.EQUITY_ANALYTICS[k] = EQ[k]`).
Baking a newer month into the embedded block alone leaves those schemes silently reverting to May
— the same trap as the GIFT City bucket. The tool updates the sibling's `EQ` for every scheme it
shares (9 in the July run) and leaves the sibling-only ones untouched (Vedartha, Carnelian Bharat
Amritkaal and Motilal Oswal Founders still carry May data).

Scheme names need pinning by hand — `Abakkus All Cap Approach` → `Abakkus All Cap PMS`,
`Stallion Asset Core Fund Portfolio` → `Stallion Asset Core Fund`, and so on. `Product Category`
is what separates the PMS `Buoyant Capital- Opportunities Strategy` from the AIF
`Buoyant Capital – Opportunities Strategy` (they differ only by dash character).

July mapped 13 of 15 schemes; `3P INDIA EQUITY FUND 1` and `AlfAccurate India Equity Fund Scheme 1`
have no MASTER instrument and are reported, not invented. Effective PMS/AIF with look-through:
**17 of 55**.

**This file has been re-issued mid-cycle (by the outgoing owner, Aug-2026).** The 20-Aug morning copy had 10 schemes; the 11:22 copy had
15, adding the five ICICI strategies. Re-check the scheme count before assuming a re-run is a no-op.

**`blocklib.writeBlocks` derives its `</html>` guard from the input**, so it keeps the guarantee
for `index.html` and still works on the `.js` siblings. It refused rather than corrupting the
sibling when the guard was unconditional — do not weaken it to a caller-supplied flag.

### SIF performance is baked in — `merge_sif_monitor.js`

Until Aug-2026 the 28 SIF rows shipped with every return `null` and `DATA_DATES.sif` reading `—`;
the numbers only appeared if someone remembered to upload a sheet. The SIF Monitor is now baked
into `Centricity_SIF_Refresh.js`'s `var SIF` block the same way the MF Monitor is baked into
`MASTER`:

```bash
node tools/merge_sif_monitor.js "<SIF monitor, Regular plans>.xlsx" --as-on "30th November 2026" --nav-date 2026-11-30 --apply
```

(3-Dec-2026, TASK-091B, D123.) `--nav-date` is required: from one year after launch the since-inception figure becomes a yearly rate on that
date. Use the Regular file only (the desk also sends a Direct file with the same scheme names; the tool stops on it), and the NAV date, not the day
the file was made. A blank launch date in the file never overwrites a stored one. An upload uses the date of the picker, the file name or the
banner in the same way; without any date every figure stays absolute ("#"). A heading with "CAGR" and a scheme name with "Direct" or "Dir" as a word are refused; all sheets are
checked before anything is written, and a file without a matching scheme changes nothing, the SIF date included (C127, C128).

It runs **the sibling's own `REFRESH.parseSif`** in a `vm` sandbox — the same parser the Section 7
card calls — so a bake and an upload of one file produce byte-identical data. There is no second
parser to drift. Verified: re-uploading the baked file changes 0 values and appends 0 rows.

The tool also rewrites the sibling's `DATA_DATES.sif` line. That line is assigned
**unconditionally**, not behind a `!DATA_DATES.sif` guard: index.html's embedded placeholder is
the truthy string `"—"`, which would otherwise win. This is safe — the sibling *is* the source of
the SIF data, so it owns the date, and an upload still wins because `parseSif` runs later.

`parseSif` mirrors `parseMfMonitor` on purpose, so the two cards behave alike:

- **As-on precedence: picker → file name → the workbook's own "As on" banner.** Leaving the picker
  blank is the normal case; `SIF Monitor_31st August 2026.xlsx` dates itself.
- **Every return in the MF and SIF Monitors is in percent — always ÷100, never guess.** `0.90`
  means 0.90%, not 90%. `parseSif` used to treat anything under 1 as already a decimal, so a
  return between −1% and +1% landed 100× too large (iSIF Ex-Top 100: SI 0.90% shown as 90.00%,
  3M 0.598% as 59.82%; 19 values across the Sep-2026 bake). Fixed 13-Oct-2026. The ±300% gate
  in `merge_sif_monitor.js` cannot catch this, so spot-check small returns against the workbook.
- A scheme in the monitor but not in MASTER is **appended**, filed from the workbook's own
  `Asset Type` column as `Equity SIF` / `Hybrid SIF`. Nothing is invented: no AMC prefix and no IRR
  band, since the workbook carries neither.
- It reads `Inception Date` and `Remark` (exit load) as well as the returns. Those go through
  `metaKind()`, kept separate from `colKind()` — a date column reaching `si` through `/incept/`
  would store an epoch as a percentage.
- Accord's disclaimer paragraph sits in the name column below the data; rows over 120 characters
  are skipped as prose.

**Aug-2026 left one scheme without an AMC prefix.** `Prism Hybrid Long-Short Fund` is new and the
monitor gives no house name, so it reads without one while every sibling reads `<AMC> <Scheme>`.
Pin it by hand in the `var SIF` block when the desk confirms the AMC.

### SIF analytics are keyed by the scheme name, not the fund name

The analytics workbooks name a SIF by its scheme alone — `Altiva Hybrid Long-Short Fund-Reg(G)`
— while MASTER names it with the AMC in front: `Edelweiss Altiva Hybrid Long-Short Fund`. Every
other analytics key is the MASTER name, so the holdings parse fine, land in the store, and are
then simply unreachable: the fund shows no sectors, no stocks and no credit profile, and
`H.hasEqHoldings` / `H.hasDbHoldings` drop it from the analytics and overlap sections. Nothing
errors and no count looks wrong — the store size is right, the keys are not.

```bash
node tools/rekey_sif_analytics.js --apply
```

No fuzzy matching is involved: `Centricity_SIF_Refresh.js` records the workbook name on each
record as **`sif_raw`**, so the join is exact. The tool moves the entry and deletes the old key,
and re-running is a no-op. **`parseAnalytics` re-creates the workbook-named keys, so this must
be re-run after every bake** — same standing requirement as `fill_variant_analytics.js`.

Currently 23 of 28 SIF funds resolve. The other five are absent from the July workbooks
altogether and need chasing upstream, not re-keying: Kotak Infinity Hybrid, Mirae Asset Platinum
Hybrid, Quants Qsif Sector Rotation, Franklin Sapphire Equity, **Tata Titanium Equity**.

**Equity and hybrid records have different field names.** An `EQUITY_ANALYTICS` record is
`{mcap, sector, stocks, total}`; a `HYBRID_ANALYTICS` one is
`{eq_mcap, eq_sector, eq_stocks, eq_total, db_sector, db_holdings, db_rating, db_total}`.
Probing a hybrid field on an equity record returns undefined and reads as "no holdings".

**Always follow a bake with `fill_variant_analytics.js`:**

```bash
node tools/fill_variant_analytics.js --dir "<Month folder>" --apply
```

A fund missing from the workbook under its Growth name is usually **present under another option
of the same scheme** — `SBI Contra Fund-Reg(G)` is absent but `SBI Contra Fund-Reg(IDCW)` is there.
Options of one scheme share a single portfolio, so the sibling row is a valid source. The July run
recovered **29 equity + 3 debt** funds this way (SBI Contra, DSP Flexi Cap, Aditya Birla SL ELSS,
SBI ELSS, the whole SBI/UTI sector-fund block…), all of which would otherwise have carried June
holdings under a July label.

It parses the month's file into an empty store first, so it can tell "this month covers it under
another name" from "this month does not cover it at all", and it prefers a Growth/Regular sibling
when several options exist. What remains unmatched is mostly FoFs (resolved via their underlying
anyway), direct-only AMCs (JioBlackRock, Zerodha) and Quantum unclaimed plans — all legitimately
absent from an MF holdings workbook.
- **`DIRECT_PERF` is rebuilt, not merged**, so a fund absent from this month's Direct monitor loses
  its overlay and falls back to Regular values. July dropped 29 (mostly SIF long-short and GIFT
  City feeders that arguably should never have had MF Direct data).

### `DIRECT_PERF` must sit on MASTER's scale

`H.toDirect` substitutes these fields wholesale, so a scale mismatch shows up directly in the
client-facing Performance Sheet — a 39% m-cap slice rendered as **3935%**. Match `parseMfMonitor`
exactly:

| Field | Source column | Scale |
|---|---|---|
| returns, `ytm` | `MTD`…`SINCE INCEPTION`, `YTM (%)` | `pctToDec` (÷100) |
| `mcap_large/mid/small/other` | `Large Cap`, `Mid Cap`, `Small Cap`, **`Others`** | `mcapDec` (÷100) |
| `expense` | **`Ratio`** | `pctToDec` (÷100) |
| `aum`, `avg_maturity`, `mod_duration` | `AUM (Cr.)`, `Average Maturity Years`, `Modified Duration Years` | **raw** |

Header spellings differ from what you'd guess — it is `YTM (%)` not `YTM`, `Average Maturity Years`
not `Average Maturity`, and the expense ratio lives in a column called `Ratio`. Getting a name
wrong fails silently: the field is simply never set and the Direct view quietly shows Regular data.

**The four m-cap buckets are one split — take them atomically**, treating a blank cell as zero.
Merging a partial Direct split onto the Regular one produced a set summing to 108%. Equity-style
sheets carry the m-cap columns, pure debt sheets carry the debt stats, and hybrid sheets carry both
but must be treated as equity so the two plans agree.

Regular and Direct hold the *same portfolio*, so a correct m-cap split is identical across plans —
if the two differ, the scale or the merge is wrong. Only returns, TER and AUM should differ.

---

## Refresh workflows

| Domain | Source file | Cadence | As-on now |
|---|---|---|---|
| MASTER performance | `Daily MF monitor_<date>.xlsx` (48 sheets) | ~15 days | 30 Sep 2026 |
| Direct-plan overlay | `Daily MF Monitor_Direct_<date>.xlsx` | with above | 30 Sep 2026 |
| Equity/Hybrid/Debt Analytics | `<Class> Analytics_<Month>.xlsx` | monthly | 30 Sep 2026 (SIF look-through still 31 Aug — Sep workbooks carry no SIFs) |
| PMS/AIF look-through | `PMS & AIF Analytics <Month Year>.xlsx` (Desktop root; updated 16-Oct-2026: the month folder — the July copy is in its `Analytics/`) | monthly | 31 Jul 2026 |
| PMS scheme performance | `PMS_Scheme_Performance_<Month Year>.xlsx` *(Desktop root; updated 16-Oct-2026: the month folder)* | monthly | 31 Aug 2026 |
| AIF performance + benchmarks | the Reckoner deck itself → `merge_aif_performance.js` | monthly | 31 Aug 2026 |
| Direct Equity | `Listed Direct Equity_<Month>.xlsx` (universe + returns) | monthly | universe + returns 30 Sep 2026 |
| Bonds | `Bond List_<date>.xlsx` → `merge_bond_list.js` | periodic | Invictus 6 Aug 2026; OneDigital older |
| GIFT City / Offshore | `Gift City Master List.xlsx` | periodic | Jun 2026 (sibling) |
| SIF universe | `SIF Master List_<Month Year>.xlsx` | monthly | Jul 2026 (29 schemes incl. Prism, added Aug) |
| SIF performance | `SIF Monitor_<date>.xlsx` -> `merge_sif_monitor.js` | monthly | 30 Sep 2026 (30 schemes) |
| Fund managers | `Fund Manager Data_<date>.xlsx` -> `merge_fund_managers.js` | monthly | 31 Aug 2026 |
| Expense / exit load | `Expense Ratio_<Month>.xlsx` + `Exit Load_<Month>.xlsx` | monthly | Sep 2026 |
| Expected IRR | Exit Load & Expected IRR file (**format changed** — verify columns each run) | monthly | — |
| Portfolio Matrix | MF Screener data pack -> `datapack_risk_workbook.js` -> `Fund Risk Ratios & 3Y Rolling ....xlsx` -> `merge_risk_matrix.js` | monthly (the pack's mid-month cycle) | 15 Oct 2026 (1,088 funds; 602 with Beta, 645 with SD; 460 with 3Y rolling; 0 flags; D136); withheld from the page until a newer pack is merged (D137: no tab, no slide, no header date; the figures stay in the page source) |
| Market Update slides | `Monthly Outlook Pagers_<Month Year>.pptx` | monthly | October 2026 deck = Sep-2026 data (6 slides) |
| Centricity Select | `Monthly Investment Reckoner - <Month Year>.pptx` *(Desktop root; updated 16-Oct-2026: the month folder)* | monthly | Sep-2026 deck = as on 31 Aug 2026 |

**Procedure for any refresh:**
1. Identify which embedded block *or* which sibling the source file drives.
2. Back up first: `index.html.bak_<tag>_<yyyymmdd>`.
3. Replace only that block.
4. Verify by reading the changed line ranges directly, plus the checks below.
5. Confirm the file still ends with `</html>`.

---

## The monthly Reckoner (Centricity Select + PMS performance)

Two separate refreshes, both driven by files in the month folder (updated 16-Oct-2026: dropped
in `monthly-updates/00_INBOX/` and then filed; until the transfer the outgoing owner dropped them). Run PMS first — the
Reckoner's own index is the tie-breaker for the alias pins.

```bash
node tools/merge_pms_performance.js "<PMS_Scheme_Performance_<Month Year>.xlsx>" --as-on "31st August 2026" --html site/index.html
node tools/pin_pms_alias.js --html site/index.html
node tools/merge_reckoner.js "<Monthly Investment Reckoner - <Month Year>.pptx>" --html site/index.html
node tools/verify_page.js site
```

All four are dry-run by default; add `--apply` to write. Gates refuse to write on a regression.

### October 2026: PMS and AIF from the Reckoner, APMI and factsheets (TASK-020, D95, D102, D105)

No vendor `PMS_Scheme_Performance` file came for 30-Sep-2026. The October 2026 Reckoner run (branch `data/2026-09-5`,
update log `docs/update-log/2026-09_Sep-2026.md`) wrote the PMS figures as on 30-Sep-2026 with a reviewed one-off
script kept in the month's `_review/` (its SHA-256 is in the update log): the deck's PMS grid (slides 18-19), the deck's
debt PMS slides, APMI (30-Sep since-inception points, period returns derived from APMI's monthly series) and the
managers' factsheets; `DATA_DATES.pms` = "30th September 2026". The repeatable tool is TASK-082. Effects on later runs:
- `merge_pms_performance.js` replaces `PMS_PERFORMANCE.pms` wholesale from the vendor file: it would drop the four
  Reckoner-only keys (Equinova Edge PMS, Burman Capital Management PMS, Julius Baer Premier Focused Portfolio, Phillip
  Conservative Credit Portfolio), and it would bring back the vendor's SageOne Core row, frozen at about 30-Nov-2023.
  Its repin gate stops on pinned names only; read the pms_alias pins before any vendor run.
- `merge_aif_performance.js` rebuilds the `aif` block from the deck only: next month it drops Karma Capital Jasmine Fund
  again unless the deck lists it (its row came from the September factsheet), and it never sets `DATA_DATES.pms`.
- The page comment above `window.PMS_PERFORMANCE` (~index.html 2962-2965) still names the vendor file as the source.
- `merge_reckoner.js` `NARRATIVE` carries the owner's keep list (D102); the rest of `NARRATIVE` was not refreshed from
  the deck index (owner's waiver, D104). Known items: KNOWN_ISSUES C54 to C59.

### PMS performance

`PMS_PERFORMANCE.pms` is **replaced wholesale**; `aif` and `benchmarks` are carried forward
verbatim — **this file is PMS-only and cannot update AIF**. AIF comes from the deck instead; see
*AIF performance* below.

- **The sheet is found by its HEADER, not its name.** The same 33-column layout has shipped as
  `PMS Performance` and as a bare `Sheet1`; keying on the tab name yielded zero schemes and the
  coverage gate was the only thing that stopped a 690-scheme wipe. `pickSheet` looks for the sheet
  carrying `Scheme Name` + `Scheme Return 1 Year`.
- **A scheme can appear twice — take the richer row, not the last.** The 03-Sep file lists
  `Axis Pure Contra Portfolio` complete (21 fields, 1Y −3.39%) and again as a stub (6 fields, a
  different AUM, no returns). Plain last-wins let the stub blank out real performance. The merge
  now keeps whichever row has more populated fields and prints every collision it resolved.
- **The vendor renames schemes.** July 2026 arrived with only 118 of 314 old keys intact
  (`ICICI - Value Strategy` → `ICICI Prudential - Value Portfolio`). That silently broke 9 alias
  pins. `PMS_PERF_ALIAS` is **maintained by hand, never guessed** — a wrong pin puts another
  manager's numbers on a client's fund. The `REPIN` map at the top of `merge_pms_performance.js`
  is where renames go; the gate is *MASTER PMS funds with performance must not fall*. (Updated
  19-Oct-2026: the map moved to `tools/data/pins.json`, section `pms_alias`, entries marked `repin`;
  edit it there, with the owner.)
- **AUM units are decided per column, not per row.** The old ">10 lakh means rupees" rule turned a
  genuine 7-lakh-rupee scheme into 700,000 Cr. `const inRupees = Math.max(...aums) > 1e8`.
- AUM values arrive as comma-formatted **strings** (`"20,41,79,00,000.00"`), so `parseFloat` after
  stripping commas — not `Number()`.
- The m-cap columns and the `Top Sector` sheet were **entirely empty** in July, so `top_sector_pct`
  could not be derived. Check before assuming the runbook's shape still holds.

**The deck is named for the month it SHIPS, not the month it reports.** `Monthly Investment
Reckoner - September 2026.pptx` carries performance as on **31 Aug 2026** — both the AIF grid and
the PMS – EQUITY benchmark grid print "Performance as on August 31st, 2026". Read the date off the
slide before merging; do not infer it from the file name.

**`pin_pms_alias.js` refuses to write ALL its pins if any one key is missing** (`fail` is sticky and
gates the single `writeBlocks` at the end). Sep-2026 hit this: the vendor dropped the doubled
apostrophe it used to write, `Emkay Investments - India''s Golden Decade of Growth` became
`…- Indias Golden Decade of Growth`, and the stale pin silently blocked the other four
(Negen, Karma, TCG, Motilal Oswal Founders) as well. The tell is
`*** key not in PMS_PERFORMANCE.pms` in the dry run — never `--apply` past it. `merge_pms_performance.js`'s
`REPIN` map and this `PINS` map both name the same scheme, so **when the vendor renames, both need
the edit**; check they agree before assuming one is right. (Updated 19-Oct-2026: both maps are now
one file, `tools/data/pins.json` (`pms_alias`): an entry marked `repin` and `pin` serves both tools,
so a rename is one edit there. `trailing_space` lists the names that end in a space on purpose.)

Four pins are still `null` because the file genuinely has no counterpart: Burman Capital,
Phillip Conservative Credit, Sundaram F.I.R.S.T. Debt, Julius Baer Premier Focused.

### AIF performance

AIF had no recurring workbook and sat frozen at May 2026. It does have a source: the deck's own
**"AIF PERFORMANCE (CAT III) – LISTED EQUITY"** slide, which is a full performance grid —
`Strategy | Inception Date | AUM (Cr) | 1M | 3M | 6M | 1Y | 3Y | 5Y | SI | Large | Mid | Small |
Cash & Others` — on the deck's own as-on date.

```bash
node tools/merge_aif_performance.js "<Monthly Investment Reckoner - <Month Year>.pptx>" --apply
```

- `pms` is carried forward untouched; `merge_pms_performance.js` owns that half.
- **The AIF grid has no 2Y column**, so `benchmarks` is taken from the **PMS – EQUITY** grid, which
  carries all four indices *with* 2Y on the same as-on date and agrees with the AIF grid's other
  columns to the rounding the deck prints. Do not source benchmarks from the AIF slide alone.
- The deck writes 2-digit years (`03-Dec-25`); all are 20xx. `inception` is stored as `"Dec, 2025"`
  with `inception_full` as an ISO first-of-month, matching the existing records.
- Deck rows are footnoted with `*` when a different series is being shown — `Motilal Oswal Founders
  Fund*` is Series VII (inception Dec-25), not the Series I that the May block carried. The numbers
  are *supposed* to move a long way.
- **A market-allocation bucket left blank does not get back-filled.** Singularity Equity Fund I has
  an empty `Small` cell and sums to 93.8%; spreading the residual into Cash & Others would put a
  fabricated number on a client-facing allocation. The gate fails only when a split exceeds 100%
  (which means the columns were misread) and merely reports a shortfall.

**Where the deck prints "-", MASTER keeps the IRR-band midpoint** that the embedded record already
carried (17-19% → 18.0%, 20-22% → 21.0%). That is the pre-existing convention for AIF and unlisted
records, not a value this tool writes — it only touches `PMS_PERFORMANCE`, never a MASTER record.

### Centricity Select

`merge_reckoner.js` rebuilds `CENTRICITY_SELECT` from the deck's **performance grids** — a table
whose first header cell reads `Scheme Name` / `Strategy` and that has ≥8 columns. Everything else
on a slide is narrative (fee ladders, "About the strategy" boxes) and must not parse as a fund;
an earlier looser parser turned `Fixed` / `Hybrid` / `Variable` into 300 phantom funds.

**The deck lags the SEBI renames — `resolve()` MUST consult `prev_name`** (Sep-2026). Run against
the September deck without it, `CENTRICITY_SELECT` went **178 -> 160**, losing 20 funds and two
whole categories. The giveaway: the DROPPED list and the DECK NAMES WITH NO MASTER MATCH list
pair up one-for-one — they are the *same funds*, the deck still on `Kotak Multicap Fund-Reg(G)`,
`ICICI Pru Banking & PSU Debt Fund(G)`, `HDFC Credit Risk Debt Fund-(G)` and so on. **If those two
lists mirror each other, stop — it is a join failure, not an editorial change.** `resolve()` now
tries exact name → `prev_name` → normalised name → normalised `prev_name`, a live name always
winning, and prints every prev_name hit under *RESOLVED VIA prev_name* so the bridge is visible.

**A `PIN` target can itself have been renamed.** `HDFC Multi-Asset Allocation Fund(G)` and
`SBI Constant Maturity 10 Year Gilt Fund-Reg(G)` are now the `prev_name` of the live records, and
the `exact.has(PIN[name])` guard silently skipped both — a stale pin fails *closed*, so it reads as
"no MASTER record" rather than erroring. The resolver follows a renamed pin target now. (Updated
19-Oct-2026: `PIN` is now the `reckoner` section of `tools/data/pins.json`.)

**Sep-2026 renamed the scheme ON TOP of the old name** instead of replacing it, stranding the old
qualifier mid-name: `HDFC Low Duration` → `HDFC **Low** Ultra Short to Short Term`,
`Axis Treasury Advantage` → `Axis **Treasury** Ultra Short to Short Term`. Both are pinned by hand.
Each has a near-twin that is a genuinely different fund, so **pin on `sub_category`, never on name
similarity** — the targets are `Low Duration`, while HDFC/Axis "Ultra Short Term Fund" are
`Ultra Short Duration`.

**`NARRATIVE` is hand-copied from the deck's index pages (slides 2-4) and must be re-read every
month** — carrying last month's forward silently drops funds. Sep-2026 moved two:
`Carnelian Private Growth & Innovation Fund` appeared under a renamed heading
("EQUITY AIFs- Unlisted Equities" → "Private Equity/ Venture Capital Fund"), and
`Inquant Debt Plus Fund` moved to a brand-new "Long - Short AIF" heading the dashboard has no
bucket for. Both are still recommended, so both stay in their existing categories —
**anchor the bucket on MASTER's own taxonomy, not the deck heading.** Deck headings move; the
dashboard's 33 categories do not.

- **Membership comes from the deck; the dashboard's 33 categories do not change.** `GRID` maps a
  deck heading to an existing `sheet`/`category`. Deck buckets the dashboard has no Select bucket
  for (Overnight, Liquid, Floater, target-maturity FoF, plain index trackers, ETF, International,
  Aggressive Hybrid, Equity Savings, Conservative Hybrid, Dynamic Asset Allocation) are **reported,
  never auto-added** — a Select badge is a house recommendation, not a data point.
- **The deck merged Sectoral and Thematic into one heading** in August. The split is taken from
  MASTER's own `sub_category`, not from a judgement call in the script.
- **Smart Beta is a factor tilt, not a cap-weighted tracker.** Only momentum / low-vol / value-20 /
  alpha-50 / equal-weight / quality names come out of the deck's `Index Funds` heading.
- `reckonerName`, `category` and `sheet` are **metadata only** — the UI reads `rationale`, the five
  risk ratios, `benchmark` and `details`. `category` is the one shown, as the popover's sub-head.
- **Retained funds keep their rationale and ratios.** New PMS / AIF / Unlisted / Gift entries take
  both from their own narrative slide. New **MF** entries get neither: the deck's MF pages are
  performance grids with no per-fund rationale, and no risk-ratio workbook shipped in July. The
  script lists them at the end — they render with `—` until someone writes the text.
- Two traps in the narrative extractor, both fixed, both easy to reintroduce:
  the unlisted-equity slides carry a ~900-character risk **disclaimer that is longer than the real
  "About" text**, so longest-paragraph picks the wrong one (`BOILERPLATE` filters it); and every
  product slide has 2-column **Top Holdings / Top Sectors** tables, so taking all 2-column tables
  turned an 11-row fact card into a 35-row dump of stock weights (only the table headed
  `Particulars` / `Fund Structure` / `Details` counts).
- Every key must exist in `MASTER` or the badge can never render — that is the write gate. The
  August run also cleared the two pre-existing orphans (`Alchemy India Long Term Fund` was missing
  its ` (Inbound)` suffix; `Motilal Oswal Alternative Investment` has no MASTER record at all).

**Deck products with no MASTER instrument** — the badge has nothing to attach to, so they are
skipped and reported. Adding them is a universe change, not a refresh:
`Alf Accurate Budding Beasts PMS` (MASTER has AlfAccurate *India Opportunities*, a different
strategy), `Motilal Oswal Gift City India Equity Fund`, `Carnelian Private Growth & Innovation
Fund`, `Inquant Debt Plus Fund`.

---

## Verifying

Re-derive the counts rather than trusting any document (including this one). A faithful check runs
the page's scripts in document order in a Node `vm` sandbox with a `window`/`document` shim — that
reproduces the true browser state including all five sibling mutations. Expected results:

```
MASTER baseline 7672  →  effective 7682
EQUITY_ANALYTICS 1203 →  effective 1205      RISK_MATRIX 1088
CENTRICITY_SELECT 178 (all 178 still present in MASTER; 133 with rationale, 33 categories)
PMS_AIF_TERMS 73
EXTRA_SLIDES 6 keys / 11 images (3 dividers + 6 market + disclaimer + thankyou)
PMS_PERFORMANCE.pms 692   PMS_PERF_ALIAS 27 (4 null)   MASTER PMS with perf 23 of 27
HYBRID_ANALYTICS 264      DEBT_ANALYTICS 511
RISK_MATRIX 1088 keys / 966 with metrics / 433 with rolling / 1088 with benchmark / 0 with `c`
DATA_DATES sif = "30th September 2026"   (NOT "—" — if it reads "—" the SIF sibling did not load)
DATA_DATES riskMatrix = "30 Sep 2026"   DATA_DATES pms = "31st August 2026"
0 duplicate names         file ends </body></html>
```

**`CENTRICITY_SELECT` keys present in MASTER is the rename canary.** It was 178 of 178 before and
after the Aug-2026 rename. A drop there means a rename moved a fund the Reckoner recommends and
the Select block did not follow — re-run `rename_schemes.js`, which re-keys it.

Skip the `React is not defined` errors from the UI blocks — expected without a DOM.

---

## Open items

1. Fold siblings 3–5 into the embedded blocks and retire them (six-file deploy → one).
2. Reconcile or rewrite `docs/archive/README_original_2026-05.md` — confirm where, or whether, the git repo and build scripts live.
3. Decide `Centricity_Dashboard.html`'s fate: retire it or resume syncing.
4. Archive `*.bak_*` older than ~60 days out of OneDrive.
5. ~~Re-establish a recurring AIF performance + benchmarks source.~~ Done 20-Aug-2026 — the
   Reckoner deck carries it; see *AIF performance*.
6. ~~Set the SIF performance as-on date (`DATA_DATES.sif` is `—`).~~ Done 17-Sep-2026 — the SIF
   Monitor is baked in; see *SIF performance is baked in*.
8. ~~**Pre-existing duplicate pairs in the base data** — five funds are in `MASTER` twice under
   two spellings, each pair carrying *different* returns.~~ Done 17-Sep-2026 — folded by
   `fold_duplicate_names.js`; see *Two spellings of one fund* under Traps. No desk decision was
   needed in the end: the Aug-2026 Monitor quotes exactly one spelling of each pair, and that
   settles which row is the live instrument.
9. `Prism Hybrid Long-Short Fund` (new SIF, Aug-2026) has no AMC prefix — the monitor gives none.
10. `360 ONE Balanced Hybrid Fund-Reg(G)` is in the analytics and fund-manager workbooks but in no
    Monitor, so it is not in `MASTER` at all. Upstream gap, pre-dates this cycle.
13. **`Mosaic Multiyield Fund Series I` carries a Select badge the deck no longer gives it.** The
    Sep-2026 deck lists **Series II**; MASTER has only Series I, so the badge sits on an instrument
    that is no longer recommended. Adding Series II is a universe change — `add_reckoner_funds.js`
    plus a desk call on whether Series I is retired or merely closed to new money.
14. **`Motilal Oswal Gift City India Equity Fund – Inbound`** is the Sep-2026 deck's replacement for
    `Motilal Oswal Alternative Investment (Inbound)` (dropped this cycle). It has no MASTER record,
    so the GIFT CITY bucket is one fund short of what the deck recommends.
11. **45 funds show risk stats their own source calls unreliable** (30-Sep-2026 file; was 34). The
    workbook's `Data Flags` tab is parsed for the benchmark name but its warnings reach no one: 40
    funds flagged `split in NAV (3Y) — risk stats unreliable` and 5 flagged `low correlation to
    benchmark (β<0.30)` render ordinary-looking numbers in a client-facing tab. Needs a UI
    marker (a flag on `RISK_MATRIX` records plus a footnote), which is a feature, not a refresh.
12. **No Python on this machine**, so `build_risk_matrix.py` — the authoritative RISK_MATRIX
    route — cannot run. `merge_risk_matrix.js` covers everything rendered, but installing
    Python 3 + pandas/numpy/openpyxl would restore the canonical derivation and the `c` field.
    (Updated 16-Oct-2026: Python is now installed. What remains is a first validated run; see
    *Two routes into `RISK_MATRIX`*.)
7. `docs/runbooks/Risk_Matrix_Update_Prompt.md` flags: re-confirm Rf = 4.5% is still the desk convention
   (91-day T-Bill is ~5.26%).

## Related projects — do not confuse

- **Portfolio Review** — sister dashboard (reviews *existing* holdings, 6-slide deck). Separate
  deliverable; its build prompt lives here. Shares this project's analytics/AMC/overlap engine, so a
  refresh here should prompt a check there.
- **Centricity MF Screener** — entirely separate repo, AMFI-scheme-code keyed, no shared code. Its
  known-issues catalogue (the `centricity-dashboard-issues` skill) **does not apply here.**

---

## Errata (16-Oct-2026)

Each row is a statement above that was stale, or that the code contradicted, when the project was
transferred. The original lines are left as written so the history stays readable. Rows marked
"corrected in place" were also fixed above, with an "(updated 16-Oct-2026)" note.

- `CL:n` is line n of the original `CLAUDE.md` (`git show handover-baseline:CLAUDE.md`). The same
  text appears above, a few lines lower because of the header and the dated updates.
- `site/index.html:n` and the counts are as of 16-Oct-2026.
- "vm run" means the page's scripts were run in Node exactly as `tools/verify_page.js` runs them.
  On 16-Oct-2026 `node tools/verify_page.js site` printed the same values as *Verifying* above for
  every figure it reports.

| # | Original line(s) and claim | Correct value (16-Oct-2026) | Evidence |
|---|---|---|---|
| 1 | CL:7. The authoritative spec is `Centricity_Dashboard_PRD.docx`. | It was not transferred, and the handover PRD (now `docs/PRD.md`) supersedes it. Corrected in place. | PRD §2 lists the .docx as superseded and not needed. |
| 2 | CL:11-12. Verified against the live files on 13-Oct-2026. | The last upstream change is the 14-Oct-2026 credit-rating fix (CL:240): upstream commit `72e1f1e`, which is our `862e40b` (tag `handover-baseline`). On 16-Oct-2026 `tools/verify_page.js` printed the same values as *Verifying* for every figure it reports, including "MASTER PMS with perf 23 of 27". | PRD header (State line); `git log`; `tools/verify_page.js` output. |
| 3 | CL:34-38. The siblings load at L836, L837 and L4189-4191. | `site/index.html:1232-1233` (siblings 1-2) and `:5083-5085` (siblings 3-5). | Grep `<script src="Centricity_`. |
| 4 | CL:36-38. MASTER goes 7452 → 7456 → 7456 → 7460, and SIF goes 12 → 28. | MASTER goes 7672 → 7676 → 7676 → 7682. The SIF sibling removes 24 rows: the 12 legacy `SIF` rows plus 12 SIFs mis-filed as `Mutual Fund`, matched by normalised name. It then appends 30 (Equity SIF 16 + Hybrid SIF 14). | `site/Centricity_SIF_Refresh.js:38-54`; vm run (`__SIF_REFRESH_APPLIED`: removed 24, dupRemoved 12, added 30). |
| 5 | CL:36. The June sibling mutates `DATA_DATES`. | It no longer does. The stamp was removed on 13-Aug-2026, as CL:133-135 says. | `site/Centricity_June_Refresh.js:14-17`. |
| 6 | CL:38. The SIF sibling mutates MASTER, DATA_DATES, REFRESH and BENCHMARKS. | It also sets `RATIONALE` and `LIQUIDITY_MAP` entries when they are missing. | `site/Centricity_SIF_Refresh.js:62-65`. |
| 7 | CL:47, CL:109. The risk matrix is baked at L4192. | It is at `site/index.html:5086-5094`, with `RISK_MATRIX` at `:5091` and `DATA_DATES.riskMatrix = '30 Sep 2026'` at `:5093`. The block comment at `:5087` still says "as on 30 Jun 2026". The date line is the one that counts. | Grep. |
| 8 | CL:59, CL:82, CL:648. "Zero subfolders (no `tools/`, no `.git`)"; "74 files, ~298 MB, flat"; "no `.git`". | The folder is the git working copy, laid out as `site/`, `tools/`, `tools/lib/` and `docs/`, plus the local-only `monthly-updates/`, `backups/` and `handover-archive/`. `tools/` exists now, but the old README's `tools/build_*.py` scripts (`build_basedata.py`, `build_pms_analytics.py`, `build_centricity_select_v3.py`) still do not. `tools/build_risk_matrix.py` is a different script. The deploy route at CL:647-653 is corrected in place (a dated block above it; the old text is kept as history). | `git ls-files`; `docs/archive/README_original_2026-05.md:48-50`. |
| 9 | CL:58, CL:80. `Centricity_Dashboard.html` (deprecated) and 49 `.bak` snapshots. | Neither was transferred and neither exists, so open items 3 and 4 (CL:1192-1193) no longer apply. Snapshots now go in `backups/`. | PRD §2; `git ls-files`. |
| 10 | CL:88. `index.html` is 10,404,383 bytes and 7,853 lines. | It is 12,827,311 bytes and 9,097 lines, with LF line endings. | `site/index.html`. |
| 11 | CL:91-112. The line map and its counts. | `MASTER` is at `:1434` (baseline 7,672, not 7,599). `EQUITY/HYBRID/DEBT_ANALYTICS` are at `:1435-1437` (1,203 / 264 / 511, not 1,110 / 199 / 490). `MF_BENCHMARK_PERF` is at `:1444` (47 categories, not 26). `DATA_DATES` `:1448`, `PMS_PERFORMANCE` `:2932`, `REFRESH` `:3837`, `EXPORTS` `:5077`, `createRoot` `:9096`. | Grep; vm run. The current map is in `docs/ARCHITECTURE.md` and PRD §3.4. |
| 12 | CL:114. Runtime `window.MASTER` assignments at L2629, L2829, L2949, L7593-94 and L7629-30. | They are at `site/index.html:3375, 3698, 3818, 8795-8796, 8831-8832`. The only baseline is `:1434`. | Grep `window.MASTER =`. |
| 13 | CL:123. `EQUITY_ANALYTICS` 1,205 is listed among the baseline sizes. | The baseline block holds 1,203. 1,205 is the effective count after the June sibling (CL:1168 has it right). | vm run. |
| 14 | CL:129-131. The 225 `prev_name` records are 217 MF + 5 MF + 3 Direct Equity. | The total of 225 is right. By `product_class` it is Mutual Fund 218, ETF 4, Direct Equity 3, so "MF" there included ETFs [inference]. | vm run. |
| 15 | CL:191-192, 197, 816-817, 915. Equity SIF 15, Hybrid SIF 13, "array of 28", "of 28". | There are 30 rows: Equity SIF 16 and Hybrid SIF 14 (CL:119 has it right). The sibling's own comments are stale too: `:13` says 29 rows and `:39` says 28 names, and `:3-4` name the June universe and the 31-Aug Monitor while `:61` sets 30-Sep. | `site/Centricity_SIF_Refresh.js`; vm run. |
| 16 | CL:205-206. The sibling's delete filter matches `/SIF$/`. | The delete filter tests the three class names explicitly. It also drops any row whose normalised name matches a SIF (`:48-49`), which is what removes the 12 mis-filed MF rows (Mutual Fund 1,782 baseline → 1,770 effective). Of the three named, only `parseSif` (`:108`) and `tools/rekey_sif_analytics.js:59` use `/SIF$/` (as do `tools/merge_sif_monitor.js:65` and `tools/split_sif_add_mld.js:109-122`). | `site/Centricity_SIF_Refresh.js`; vm run. |
| 17 | CL:212. "A fixed six-bucket vocabulary". | Seven buckets, as the list on the next line shows. | `H.CREDIT_BUCKETS`, `site/index.html:2144`. |
| 18 | CL:278, CL:289. 522 index funds. | 543 (CL:120 has it right). | vm run. |
| 19 | CL:298. ETF has 252 records. | 259. | vm run. |
| 20 | CL:303-305. `PC_ORDER` is at L1082; the plural class is filtered out of the "main product list" at L4509; singular Mutual Fund has 1,200. | `PC_ORDER` is at `site/index.html:1486`. The filter is at `:5410`, in `AddFundForm`'s product-class list (`:5408`). Singular Mutual Fund has 1,782 baseline and 1,770 effective. | Grep; vm run. |
| 21 | CL:357. `EQUITY_ANALYTICS` is a 6.7 MB line and `MASTER` 2.4 MB. | 5.80 MB (`:1435`) and 2.86 MB (`:1434`). The advice (use Node or Grep, never Read the whole file) stands. | Line lengths. |
| 22 | CL:434. "The header reads **Universe — 7652 instruments**". | The text is Section 3's description, `` `Universe — ${master.length} instruments.` ``, and with the Sep-2026 data it reads 7682. | `site/index.html:8981`; PRD §7. |
| 23 | CL:540, 555, 740. The Monitor is named `Daily MF Monitor as on <date>`. | The name drifts monthly. The Sep-2026 file is `Daily MF monitor_30th Sep 2026.xlsx`, with lower-case `monitor` as CL:977 has it. `tools/bake_month.js:30` matches both forms. | `monthly-updates/2026-09_Sep-2026/`. |
| 24 | CL:561-562, CL:604. The Direct Equity returns file sits at the Desktop root. | It sits at the top of the month folder, e.g. `monthly-updates/2026-09_Sep-2026/Listed Direct Equity_30th Sep 2026.xlsx`. CL:555-556 already said it had moved. Corrected in place. | Folder listing. |
| 25 | CL:568. The exit-load file is `Exit Load_MF_<Month>.xlsx`. | `_MF` was dropped from Aug-2026 (CL:557), and the Sep file is `Exit Load_Sep 2026.xlsx`. The CL:568 command also has no `--apply`, so as written it is only a dry run. | Folder listing. |
| 26 | CL:980, CL:993. PMS & AIF Analytics and the Reckoner deck sit at the "(Desktop root)". | They go in the month folder. The handover set has the July copies at `monthly-updates/2026-07_Jul-2026/Analytics/PMS & AIF Analytics July 2026.xlsx` and `monthly-updates/2026-07_Jul-2026/Monthly Investment Reckoner - August 2026.pptx`. Corrected in place. These are missing from the handover set altogether: every `PMS_Scheme_Performance_*`, the September 2026 Reckoner and the August PMS & AIF Analytics (see `docs/INPUT_FILES.md`). | `monthly-updates/_handover_manifest.json`. |
| 27 | CL:986. The SIF universe is "Jul 2026 (29 schemes incl. Prism)". | The sibling has 30 schemes (CL:987 agrees). Its header names `SIF Master List_June 2026.xlsx` (`:3`), and that is the only SIF Master List in the handover set (`monthly-updates/2026-06_Jun-2026/`). | `site/Centricity_SIF_Refresh.js:3`; manifest. |
| 28 | CL:608, CL:677. There is no `node_modules`; run `npm install xlsx@0.18.5`. | `package.json` (with `package-lock.json`) pins `xlsx` 0.18.5, and `npm ci` creates `node_modules/`, which is gitignored. Corrected in place. | `package.json`. |
| 29 | CL:656. `robots.txt` "only stops search engines". | On a project Pages site the file is served at `/Centricity-Proposal-Playbook/robots.txt`, not at the host root where crawlers look, so it probably stops nothing [inference, not tested]. There is no `<meta name="robots">` in `site/index.html:1-3`. D60 accepts this. | `site/robots.txt`; `docs/DECISIONS.md` D60. |
| 30 | CL:547, CL:700-703, CL:1218-1220. There is no Python. | True only of the outgoing owner's machine. The new one has Python 3.14.4 with pandas, numpy, openpyxl and dateutil, and no `py` launcher. Corrected in place. `tools/build_risk_matrix.py` has not been run here yet. | `python --version` and an import check, 16-Oct-2026. |
| 31 | CL:915-917. The five SIFs without look-through include Mirae Asset Platinum Hybrid. | Mirae now has an analytics key. The five with no key in any analytics store are Kotak Infinity Hybrid, Quants Qsif Sector Rotation, Franklin Sapphire Equity, Tata Titanium Equity and SBI Magnum Equity Ex-Top 100, all Long-Short funds. PRD §14 item 8 repeats the old list. | vm run (key check). |
| 32 | CL:816-817. "23 of 28 SIF funds reach equity analytics and 11 of 28 reach debt". | 25 of 30 have an equity or hybrid analytics key, 13 have a `HYBRID_ANALYTICS` key and none has a `DEBT_ANALYTICS` key. Debt reach is therefore at most 13 of 30 [inference: the aggregators were not run]. | vm run (key check). |
| 33 | CL:77. Every `merge_*.js` tool requires `blocklib`. | 16 tools require `tools/lib/blocklib.js`. Four merge tools do not (`merge_bond_list`, `merge_de_universe`, `merge_direct_equity_returns`, `merge_expense_exitload`), and eight non-merge tools do. | Grep `lib/blocklib` in `tools/`. |
| 34 | CL:52-80. The files table. | It omits `bake_month.js`, `fill_variant_analytics.js`, `merge_de_universe.js`, `merge_direct_equity_returns.js`, `merge_expense_exitload.js`, `merge_bond_list.js`, `update_market_slides.js`, `robots.txt` and `.gitignore`. `rebuild_directperf.js` rebuilds `DIRECT_PERF` from the Direct monitor with the page's own parser, and this file never mentions it. The full tool list is in PRD §13 and `docs/ARCHITECTURE.md`. | `tools/`; `tools/rebuild_directperf.js:1-4`. |
| 35 | CL:1190-1222. Open items numbered 1-6, 8, 9, 10, 13, 14, 11, 12, 7. | PRD §14 renumbers them: CL 11 → 3, 13 → 4, 14 → 5, 9 → 6, 10 → 7, 12 → 10, 7 → 11. CL 3 and 4 are dropped (row 9). For CL 2, the old README is archived at `docs/archive/README_original_2026-05.md`, and a new root `README.md` replaces it. The current list is `docs/KNOWN_ISSUES.md`. | PRD §14. |
| 36 | CL:191, CL:278. The SIF split and the Index Fund fold are dated 21-Aug-2026. | Their commits are dated 25-Aug-2026 ("SIF splits by strategy…", "Index Fund becomes a sub-category…"). 21-Aug is probably when the change was made [inference]. | `git log`; PRD §1 changelog. |
| 37 | PRD only. "`merge_*.js` (15 scripts)" (PRD §2); the tools "all default to `index.html` beside the script" (PRD §11, §13); Pages served from "`main` / `(root)`" (PRD §5). | There are 12 `merge_*.js` files and 25 Node tools in all, plus `build_risk_matrix.py`. 18 tools default `--html` to `site/index.html`, and 3 default their sibling file into `site/`. `merge_pms_performance.js`, `pin_pms_alias.js` and `merge_reckoner.js` have no default and need `--html site/index.html`. `verify_page.js` takes the folder (`site`). GitHub Actions builds Pages from `site/` (D63). This file makes the same "beside the script" claim at CL:607-608: `merge_direct_equity_returns.js` now defaults to `site/index.html`. | `tools/merge_direct_equity_returns.js:37` and the other tools' default-path lines; `.github/workflows/pages.yml`. |

## Errata (19-Oct-2026)

Statements above made stale by the tool and page fixes of 16–19-Oct-2026 (PRs #3–#15 and the C19
parser change). They are left as written; the issue IDs are in `docs/KNOWN_ISSUES.md` and the
decisions in `docs/DECISIONS.md`.

| # | Statement above | Correct value (19-Oct-2026) | Evidence |
|---|---|---|---|
| 38 | *Two routes into `RISK_MATRIX`*: `build_risk_matrix.py` is "the authority". | The Node route (`merge_risk_matrix.js`) is the production route (D43); the Python route is guarded but not validated for production (A22). It writes only a `.js` outside `site/`, takes `--rf`, and has a `prev_name` tier. | `tools/build_risk_matrix.py:1-49`; `tools/README.md` §5. |
| 39 | *Two routes*: "The `Data Flags` tab is not wired into the UI"; the 30-Sep file has "no Max-Drawdown-only flags any more"; open item 11. | The 30-Sep file has 28 "split … risk stats unreliable", 12 split notes for Max Drawdown only, 5 low correlation and 122 short-history flags. `merge_risk_matrix.js` now carries the first and third kinds as `fl` (28 `split`, 5 `lowcorr`, live since PR #13), and the Portfolio Matrix tab and slide mark them with a dagger and footnote (D74, C3). | `node tools/merge_risk_matrix.js … --as-on "30 Sep 2026"` dry run; `H.riskFlagged`. |
| 40 | *Files: what to touch* and *Deploying*: `Centricity_Risk_Matrix.js` "survives only as `build_risk_matrix.py`'s output" and "is still tracked". | Moved unchanged to `docs/archive/Centricity_Risk_Matrix_2026-06-30.js`; no longer published (D78, R5). | PR #12 (`3a75afb`). |
| 41 | *Layout* / *Index Fund*: "Rerun `node tools/fold_index_funds.js --apply` if a stray record ever reappears." | A stray "Index Fund" row in the embedded MASTER is still folded by `--apply`; one a sibling brings back at load is only reported, and must be fixed in that sibling (PRD §11.5). | `tools/fold_index_funds.js:10-13`, `:36-73`. |
| 42 | *Scheme names are not stable*: the tool "stamps the old name on the record as `prev_name`"; identity is inception + AMC. | A record renamed again keeps `prev_name` and gains `prev_names` (full history), which `H.buildFundIndex` also indexes; stale old-name keys are dropped and listed (D79). Inception is compared on the exact calendar day: dates are read with `isoDay`, and MASTER inception dates were corrected +1 day on 19-Oct-2026 (D73). | `tools/rename_schemes.js:19-23`, `:128-130`. |
| 43 | *The monthly bake* and *The monthly Reckoner*: "Every step is dry-run by default; read the gates before adding `--apply`" and "Gates refuse to write on a regression", with nothing on exit codes, how files are written or flag checking. | Every data tool exits 1 when a gate fails (the dry run too) and 2 on a usage error (unknown flag, stray word, missing value), writes atomically after all gates pass, and refuses unknown flags (D72). A missing input file or `--html` page also exits 2, in every tool (21-Oct-2026, PR #19; before that the Reckoner-cycle tools and several `--html` tools crashed with `ENOENT`, exit 1). `verify_page.js` checks only that its folder holds an `index.html` (exit 2), then exits 1 on a hard failure. Still read every gate. | `tools/README.md` §1; a dry run of each tool with an unknown flag and with a missing file (19-Oct-2026); every tool with a missing source and a bad `--html` (21-Oct-2026). |
| 44 | *Centricity Select*: "If those two lists mirror each other, stop", left to the operator. | The tool now refuses this itself, within one category (D71), as well as more than 5% dropped and an emptied category (waivable with `--accept-drops <n>`), and a dropped fund still listed under a deck heading `GRID` does not map (D76, never waived). | `tools/merge_reckoner.js:282-318`. |
| 45 | *Scheme names are not stable*: "a renamed scheme reads as a *new* fund: the bake appends a second record under the new name and leaves the old one carrying last month's returns." | True on `SHEET_MAP` sheets. On the four refresh-only sheets the bake appends nothing: it lists the new name as `not in MASTER`, and the old record keeps its figures until the rename is applied (C19, D80). | `site/index.html:3397-3403`; Sep-2026 bake dry run (the 8 pending renames). |
