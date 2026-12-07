# Update log - TASK-098: the three two-name share records (7-Dec-2026)

**Run:** 7-Dec-2026, branch `data/2026-12-two-names` from `origin/main` `477bb0d` (PR #100). Operator: Claude Code, OPS-05, Moderator MOD-04. **Decision:** D127 (the owner's answer of 7-Dec-2026, "Use the three choices"). **Risk:** Material.
**Backup:** `backups/2026-12-07_two-names/` in the main checkout (six files, `robots.txt`, SHA256SUMS of `477bb0d`). `index.html` `6d659878...`; the five siblings and `robots.txt` unchanged.

## What changed in MASTER
| Record | Before | After |
|---|---|---|
| Hind Rectifiers Ltd. | ISIN INE835D01023, every return a dash | removed |
| HEG Ltd. | ISIN INE545A01024, every return a dash | removed |
| JB Chemicals & Pharmaceuticals Ltd. | ISIN INE572A01036, every return a dash | removed (amalgamated into Torrent Pharmaceuticals, which is on the page) |
| Hirect Ltd. | no ISIN, no return | ISIN INE835D01023; 3M -30.49%, 6M -23.78%, 1Y +11.17%, 2Y +15.91%, 3Y +40.60%, 5Y +58.81% a year |
| HEG Advanced Materials Ltd. | no ISIN, no return | ISIN INE545A01024; 3M +4.89%, 6M +34.76%, 1Y +44.71%, 2Y +31.44%, 3Y +32.59%, 5Y +16.13% a year |

The record type holds no exchange codes, only the ISIN. Market caps, sub-category and SEBI class stay as they were. No `prev_name` (C146). HEG Limited (INE0Y9J01020) is not added (C145).

## How the returns were made
1. A one-off blocklib script removed the three records and moved the two ISINs (dry run first).
2. `fetch_stock_returns.js` ran again for the new MASTER with the rules and inputs of PR #98: the 4-Dec prices, the same NSE lists and the 30-Sep proof file, on a copy of the work folder. It asked Excel only for what was missing: the break checks of the two BSE price lines (XBOM:504036, XBOM:509631), both without a break. Every other row of the workbook equals the PR #98 workbook (5,375 rows). The three removed rows are gone.
3. `merge_direct_equity_returns.js --blank-missing --allow-coverage-drop` (dry run, then `--apply`): coverage +2 per tenor, 0 lost, top-10 Large Cap PASS.

Hirect: matched by ISIN, BSE prices; the proof file agrees (no correction, no outlier). HEG Advanced Materials: matched by ISIN, BSE prices. All six returns are "kept: the price series has no break, so the proof file misses an action" (factor 0.363, the demerger of the graphite business; C139), as for "HEG Ltd." in PR #98.
The PR #98 workbook gave "HEG Ltd." NSE prices (its name did not match the BSE name). The BSE and NSE series were adjusted for the demerger about 1.8% apart. So on BSE prices 3M, 6M and 1Y are 1.7, 2.3 and 2.5 points lower (1Y 44.71% against 47.22%), and 2Y, 3Y and 5Y are 1.1, 0.75 and 0.4 points lower. The tool's rule prefers BSE prices; noted in C144.

## Checks (Gate C)
- Script proof against `origin/main`: exactly the three records removed; the two kept records change only in ISIN and `r3m` to `r5y`; 0 other records changed, order kept; outside MASTER `index.html` unchanged; the siblings and `robots.txt` unchanged. The three removed names are named nowhere else (no block, no sibling). Top-10 Direct Equity by market cap unchanged and Large Cap. The file ends with `</body></html>`.
- `verify_page`: MASTER effective 7,740 -> 7,737; Centricity Select 184 (184 in MASTER); every other line unchanged; 0 duplicates, 0 script errors.
- `npm test`: 17 of 17 files.
- Financial review (financial-data-reviewer): GO WITH CONDITIONS. The 12 values equal the workbook / 100. They were recomputed from the prices with no difference. The price-break rule is consistent with PR #98. The conditions are met in KNOWN_ISSUES: the BSE/NSE gap and the market caps (C144), and JB Chemicals with no successor record (C144).
- Security scan of the diff: no local paths, no personal data.
