# Update log - TASK-091B: since-inception returns, absolute or yearly (3-Dec-2026)

**Run:** 3-Dec-2026, branch `data/2026-12-task091b-abs-si` from `origin/main` `7ff5708`. Operator: Claude Code, chat OPS-04, Moderator MOD-04.
Page code, the SIF parser and the monthly tools; **no data block changes**. **Decisions:** D116 point 4 (the owner), D123. **Request:** REQ-097.
**Risk:** High. Contract v2.1 with addendum v3; pre-check GO WITH CONDITIONS (15).

**Released:** PR #89, merge `abdfd72`, 4-Dec-2026; push run 47283613116 success; live 7 of 7; site S23 (index.html 1499840d..., SIF sibling da2775c2...). **Gate B:** one review, GO. The owner approved it on 3-Dec-2026 without a sample and was told on 4-Dec-2026 that 36 figures get "#" (30 SIF, 4 PMS/AIF, 2 labelled records).

## What a client sees from the merge on

| Where | Change |
|---|---|
| Fund performance tables (screen, Excel, deck) | 34 since-inception figures carry "#": 30 SIF, 4 PMS and AIF under one year. So do 2 records shown only there (`track`). The figures themselves do not change |
| Under those tables | "# Since-inception return is absolute (total return since launch), not a yearly rate. Figures marked # are left out of the Portfolio Weighted since-inception return." (Excel: the first sentence) |
| Portfolio Weighted row | the "#" figures leave the since-inception cell; all other cells stay |
| Master Data download | a column `si_abs` after `si` |
| Upload cards | a SIF upload gives a yearly rate from one year after launch; an MF upload leaves the cell of a fund under one year empty for that session |

With the November bake and SIF run (not part of this change): about 243 mutual funds and ETFs and 168 Direct plans get the absolute return with "#"
in place of a yearly rate, and 5 SIFs over one year get a yearly rate. UTI BSE India Sector Leaders ETF stays blank (D123).

## What changed in the code

| Item | Where |
|---|---|
| `H.isAbsoluteSi`, `H.perfWeighted`, two notes; `H.toDirect`, `H.perfRow`, `applyPmsPerformance` carry the mark | `site/index.html` |
| Excel, deck, screen, Master Data, the two MF uploads, the SIF card hint | `site/index.html` |
| The debt-fund exclusions follow a renamed fund (C97) | `H.isDebtMutualFund` |
| `parseSif`: launch dates, yearly from one year on, "CAGR" heading refused | `site/Centricity_SIF_Refresh.js` (`var SIF` and the date line unchanged) |
| `si_basis.js`, `page_guard.js`, `si_checks.json` (new) | `tools/lib/`, `tools/data/` |
| NAV dates required; basis, NAV date, plausibility and source gates | `bake_month.js`, `rebuild_directperf.js`, `direct_perf.js`, `merge_sif_monitor.js` |
| A young fund's `si` is no longer cleared beyond 300% | `fund_life.js` |
| Four new lines | `verify_page.js` |

## Files
- `site/index.html`: `1499840d...`; `site/Centricity_SIF_Refresh.js`: `da2775c2...`. The other four siblings and `robots.txt` are unchanged.
- Every data line of `index.html` is byte-identical to the base; after load MASTER and DIRECT_PERF are identical too.

## Trials on copies (never on the real `site/`)

| Trial | Result |
|---|---|
| October bake, NAV 2-Nov (Regular) and 30-Oct (Direct) | 244 Regular and 181 Direct converted, 1 blank; all gates PASS; the second run gives the same bytes |
| October bake with the wrong Direct NAV date (2-Nov) | exit 1 (basis gate), nothing written |
| November bake, NAV 30-Nov, the real Regular and Direct monitors | 243 Regular and 168 Direct converted, 1 blank; all gates PASS; the second run gives the same bytes |
| The same November bake with the old tools | the only differences: `si` and `si_abs` of those 243 and 168, and 13 Direct launch dates |
| SIF run, October and November, each twice | 4 and 5 yearly rates; the second run gives the same bytes. October: 8.82, 3.02, 8.17 and 23.50% a year |
| SIF run with the Direct file, and with the 29-Oct file | exit 1, nothing written |
| Rehearsal, August and September chains and the Direct rebuild (`--old-site` = the base) | `var SIF` identical; only `si`, `si_abs` (and Direct launch dates) differ; exit codes equal (the August risk step exits 1 on both sides, as before) |
| The tests on the November copy | `absolute_si`, `fund_life`, `labels_notes`, `status_notes`: all pass, also after the Zerodha renames |

## Tests
- `npm test`: 14 of 14 files, 0 failures. `absolute_si.test.js` (new): 132 checks. 52 one-line breaks on copies: all caught (one needed a better test value first).
- 48 random proposals (Regular and Direct) without a "#" or a `track` record, exported from the base and from this page: deck, Excel and screen are the same.
- `verify_page`: as the base, plus "since inception absolute 36 (PMS/AIF: 4, labelled records: 2, SIF: 30)", Direct plans 0, SIFs with a yearly rate 0, basis unknown 1.

## Reviews (Gate C)
**qa-verifier (3-Dec-2026): PASS on all 7 checks, no fault.** Headless Edge, Microsoft Excel and PowerPoint, on this page, on the base page and on the copy with the trial November data.
- Screen: "#" on exactly the marked figures, the note only under tables that hold one, the weighted cells checked by hand (Equity 16.89%; a table with only "#" figures shows a dash).
- Excel against the base: 11 cells differ (7 number formats, 4 note rows), no repair message. Deck against the base: only the 3 slides with a "#" differ; render and bounds check clean, 0 layout warnings.
- A proposal without "#": 0 differences in Excel and deck. Direct mode, the three uploads (SIF, Regular, Direct) and Master Data (31 columns, 34 TRUE): as designed.

**financial-data-reviewer (3-Dec-2026): PASS WITH REMARKS, no wrong figure.** Five funds recomputed from the source cells (JioBlackRock Large Cap and Nifty 50 Index, Regular and Direct; Quant Nifty 50 Index; Edelweiss Altiva Hybrid; Quants Qsif Equity Ex-Top 100), then the whole trial store: 2,102 Regular names and 1,669 Direct plans.
- Confirmed: the MF figure is a yearly rate on 365 days, also under one year; the SIF figure is absolute, also over one year; the four PMS and AIF marks; the blank for UTI BSE India Sector Leaders ETF (a constant wrong launch base of about 42%).
- Remarks, logged and not changed here: C124 (wording), C125 (launch dates of three AIFs). Until the November bake, mutual funds under one year keep the October yearly rate without "#", as today.

**security-reviewer (3-Dec-2026): GO**, no finding (a targeted scan of the added lines, the new files, the writes of the tools and tests, and the four commits).

## Open
- C121 (Direct launch dates of older plans), C122 (9 old long-short rows and 2 Zerodha Life Cycle funds keep yearly figures), C123 (Phillip Conservative Credit Portfolio), C124 (wording), C125 (AIF launch dates).
- The desk: the since-inception figure of UTI BSE India Sector Leaders ETF (D123), and its expense ratio of 3.12%, which looks high for an ETF.
- The November rename has 4 ambiguous Zerodha pairs (two ETF pairs with the same launch date): the owner decides in the November cycle.
