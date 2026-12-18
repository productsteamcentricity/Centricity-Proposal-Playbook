# 18-Dec-2026 - TASK-113: the risk ratios as on 15-Dec-2026, from a PROVISIONAL data pack (D138)

Branch `data/2026-12-risk` from `origin/main` `e8be833`. High risk: the owner-only
`--accept-provisional-stock-prices` was used (D138). The owner's decisions of 18-Dec-2026: accept a provisional pack
for the risk ratios when the stock-price rule is its only blocking failure, and publish when every check passes.

## Inputs (extracted outside the repository; never committed)

| Input | SHA-256 (prefix) | Notes |
|---|---|---|
| `pr-datapack_2026-12-15_PROVISIONAL.zip` | `063125733b93` | contract `pr-datapack-v1`, exporter 1.2.2, cycle 2026-12-15, 2,133 funds (1,305 equity/hybrid scored) |
| `manifest.json` | `1103127172b0` | validation: provisional true, blocking_failures 1 |
| `funds.json` | `b20a88567a9a` | returns as on 2026-12-15 |
| `definitions.json` | `a8596ca64aab` | wrapped (`as_on`, `contract_version`, `cycle_date`, `records`, `source_files`) |
| `VALIDATION_FAILED.md` | `b31fd0b8df55` | one item: the `stock_prices_month_end.json` 95% rule (75.84% of domestic held ISINs) |
| `VALIDATION_REPORT.md` | `aa7ebc879fae` | "## Blocking (1)", the same item; 7 warnings |
| Workbook written by 10a | `df998b83354d` | `monthly-updates/2026-12_Dec-2026/Fund Risk Ratios & 3Y Rolling - All Funds (as on 15-Dec-2026).xlsx` (local) |

Backup of the six deploy files and `robots.txt`: `backups/2026-12-18_task-113/` (index.html sha256 `9a8740c6b068`
= `origin/main`).

## Tool change (D138)

`tools/datapack_risk_workbook.js`: the OWNER-ONLY flag `--accept-provisional-stock-prices` (the condition in D138;
fails closed on anything else), and `definitions.json` read from the 1.2.2 wrapper only when the wrapper's contract
and cycle equal the pack's (without it 5 of the 6 definition tripwires failed on this pack; no tripwire loosened).
Non-regression: on the 15-Oct-2026 pack (unwrapped, final) the old and new tool print byte-identical output; with the
flag the only difference is the "no effect" note. `tools/test/datapack_risk.test.js`: 60 -> 77 checks.

## Gates

| Step | Command | Result |
|---|---|---|
| 10a without the flag | `datapack_risk_workbook.js <pack> --out <xlsx>` | exit 1: "validation final (not provisional), 0 blocking: FAIL provisional=true blocking=1" |
| 10a with the flag | the same with `--accept-provisional-stock-prices` | OWNER OVERRIDE line; every gate PASS (contract, exporter major, SHA-256 of `definitions.json`, `funds.json`, both validation files, the D138 validation gate, the six definition tripwires on the wrapped records, cycle, required fields, A25, pins, no duplicates, finite numbers, label whitelist, scale tripwire) |
| 10a apply | the same with `--apply` | workbook 1,088 rows; review TSV 16 rows (15 gained, 1 unmatched) |
| 10b dry run | `merge_risk_matrix.js <xlsx> --as-on "15 Dec 2026"` | 8 of 8 gates PASS without `--accept-metrics-drop`; join exact 1,088 |
| 10b apply | the same with `--apply` | `RISK_MATRIX` replaced; `DATA_DATES.riskMatrix` "15 Oct 2026" -> "15 Dec 2026" |

Identity: pin 10, exact 1,041, prev_name 36, plan mismatch 0 (the 7 JioBlackRock Regular keys of October now have
Regular rows), unmatched 1 (UTI Nifty 50 Index Fund, Regular: also unmatched in October; no proposal). No pin proposed.
Scale tripwire (median new/live): Beta 1.000, SD 1.010, Corr 1.000, Down Capture 1.000, 3Y Rolling 0.973.

## Counts

| | 15-Oct-2026 (live) | 15-Dec-2026 |
|---|---|---|
| RISK_MATRIX keys | 1,088 | 1,088 |
| Beta, Info Ratio, Down Capture | 602 | 617 |
| SD, Sharpe, Sortino | 645 | 660 |
| Alpha (Jensen, TRI benchmarks) | 592 | 607 |
| Correlation | 596 | 611 |
| 3Y Rolling | 460 | 477 |
| Reliability flags | 0 | 0 |
| Benchmark label from the pack | 1,032 | 1,040 (48 keep their label) |

Beta lost by 0 keys, gained by 15 (funds that now have three years of history). Coverage moves are under 10%.

## Verification

- `node tools/verify_page.js site`: before and after differ only in `DATA_DATES.riskMatrix` ("15 Oct 2026" ->
  "15 Dec 2026"); RISK_MATRIX 1,088; 0 duplicates; 0 script errors.
- Page diff against `origin/main`: two lines, the `RISK_MATRIX` block and the `DATA_DATES.riskMatrix` line; the date
  regex did not touch `window.RISK_MATRIX_WITHHELD` (still "15 Oct 2026", inert); the page ends `</body></html>`.
- `H.riskRatiosShown()` (vm probe of the page's own predicate and date lines): false before, true after: the
  Portfolio Matrix tab, its deck slide and the header's risk date return.
- Page against the workbook: 0 differing cells over 1,088 keys x 9 columns. Five funds against the pack's raw values:
  2-decimal rounding (Down Capture 1), SD in percent points, no scaling.
- `npm test`: every file passes.

## Recurring notes (unchanged in kind from October)

- Information Ratio above 5 in absolute value: 98 keys, all index funds and ETFs (tiny tracking error), as in
  October (98).
- 48 keys have no pack benchmark label and keep their current one (October: 56); at least 14 matched keys are measured by the
  pack against a stand-in proxy benchmark (their Alpha is a dash: TRI and non-proxy only).
- `RISK_MATRIX_BENCH_SD` is unchanged and still stale (KNOWN_ISSUES C10); nothing on the page reads it.
