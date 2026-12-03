# Update log - TASK-091B: since-inception returns, absolute or yearly (3-Dec-2026)

**Run:** 3-Dec-2026, branch `data/2026-12-task091b-abs-si` from `origin/main` `7ff5708`. Operator: Claude Code, chat OPS-04, Moderator MOD-04.
Page code, the SIF parser and the monthly tools; **no data block changes**. **Decisions:** D116 point 4 (the owner), D123. **Request:** REQ-097.
**Risk:** High. Contract v2.1 with addendum v3; pre-check GO WITH CONDITIONS (15).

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
@@REVIEWS@@

## Open
- C121 (Direct launch dates of older plans), C122 (9 old long-short rows and 2 Zerodha Life Cycle funds keep yearly figures), C123 (Phillip Conservative Credit Portfolio).
- The desk: the since-inception figure of UTI BSE India Sector Leaders ETF (D123).
- The November rename has 4 ambiguous Zerodha pairs (two ETF pairs with the same launch date): the owner decides in the November cycle.
