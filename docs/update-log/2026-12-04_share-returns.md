# Update log - the listed shares as on 30-Nov-2026 (4-Dec-2026, corrected 6-Dec-2026)

**Run:** 4-Dec-2026, branch `data/2026-11-shares`; corrected 6-Dec-2026 after the financial review of 4-Dec-2026 ("FIX FIRST"). Operator: Claude Code, chat OPS-05, Moderator MOD-04.
**Waits for the owner (D125 point 3). No PR, not published.**
**`site/` on this branch = `main`:** the rebuilt returns fail the coverage gate of `merge_direct_equity_returns.js` (at most 5% of the shares may lose a tenor: 3Y loses 207 of 3,859 = 5.4%, 5Y 202 of 3,542 = 5.7%). `--allow-coverage-drop` is the owner's decision, so the live figures of 30-Sep-2026 stay on the branch. The returns workbook (`2abaab47...`) stays local.

## Method (D89)
Prices: Excel's `STOCKHISTORY`, daily closes; BSE where the BSE knows the share, else NSE. Method of the owner's calculator: the price on the day, or of the last trading day before it.
Which share is which: the NSE lists of securities by ISIN (`EQUITY_L.csv` `3dd29ba7...`, `SME_EQUITY_L.csv` `4c815a7b...`, read 4-Dec-2026), then the company name through Excel; BSE codes by unambiguous name only.
Proof file: `Listed Direct Equity_30th Sep 2026.xlsx` (`a8885ed1...`).

**Corrections (since 6-Dec-2026).** The exchanges allow about 20% a day, so a split, bonus or consolidation that the series missed or counted twice leaves a one-day break. `fetch_stock_returns.js` asks Excel for every break (`breaks_*.csv`) and compares each return's past price with the proof file:
- the file differs by a factor, and a break of that size lies after our past date: corrected by the factor (134 returns of 90 shares);
- the break lies before our past date, or the factor is 1.6 times or more and the series has no break: Excel's figure stays (the file misses a consolidation, bonus or demerger: Keto Motors, Sical 5Y, 3i Infotech 5Y, Ujaas Energy 1Y);
- Excel is lower by a factor that is no bonus ratio, without a break: Excel's figure stays (a demerger or a large dividend);
- everything else is a dash: a break that nothing explains (Sumeet Industries, NDL Ventures 5Y), a factor without a break that could be either (PNB Housing 5Y: a rights issue), only a part of the factor in our period (Swiss Military 5Y), factors up and down (Dharan Infra-EPC), a factor above 20 times (Kesoram 2Y to 5Y), and after 30-Sep-2026 a large break or one after a halt (166 returns of 87 shares).
Checked by hand: Sar Auto fell from 8,578 to 1,591 in two months by daily 5% limits, a real fall; APL Apollo fell 21% on 23-Nov-2026 on both exchanges, a market move (reported news), so its figures stay.

## The September proof (the same calculation as on 30-Sep-2026 against the September file; within 1 point)

| | 3M | 6M | 1Y | 2Y | 3Y | 5Y | By figure | By share |
|---|---|---|---|---|---|---|---|---|
| Raw calculation, before any correction (the owner's test) | 99.0% | 98.5% | 98.3% | 97.3% | 95.4% | 91.8% | 96.9% | 91.6% |
| With the rules, only Excel's figures or a dash (no correction from the file) | 99.1% | 98.6% | 98.5% | 97.9% | 97.4% | 96.1% | 98.0% | 94.9% |

4,615 shares have a September return; 4,534 are compared. The second line leaves out the corrections, because those take the file's own factor; 303 returns become a dash.

## Coverage as on 30-Nov-2026 (returns on the page / in the workbook / lost)
3M 4,605 / 4,607 / 174; 6M 4,562 / 4,549 / 189; 1Y 4,388 / 4,446 / 181; 2Y 4,115 / 4,122 / 192; 3Y 3,859 / 3,869 / 207 (5.4%); 5Y 3,542 / 3,568 / 202 (5.7%).
Large shares that would lose figures: JB Chemicals & Pharmaceuticals, Gujarat Energy and HEG Advanced Materials all; RRP Semiconductor four, IDream Film three; PNB Housing, Diamond Power and Swan Defence only 5Y.

## Open points for the owner
- Allow the coverage drop (`--allow-coverage-drop`) or keep the September figures.
- Large dividends: Excel adjusts for some of them. 73 returns of 35 shares, where Excel's past price is lower than the file's without a break, differ by more than 5 points from the pure price return (Federal-Mogul 3M -20.4% as Excel gives it, -31.4% price only; Indo Borax 1Y 75.7% and 64.8%). The data cannot tell a dividend from a small demerger. Price only, or as Excel gives it?
- Two names for one company, no record changed: Hind Rectifiers and Hirect (one ISIN, both get a dash); HEG Ltd. and HEG Advanced Materials (one price line; HEG Ltd. gets the figures, the other a dash); JB Chemicals & Pharmaceuticals ("Amalgamated" in the September file; a dash).
- Already wrong on the live page today: the long periods of Keto Motors (2Y 707.5%, rebuilt 39.3%), Sical Logistics (5Y 49.6%, rebuilt -16.6%) and Sumeet Industries (2Y 290.4%, 3Y 173.1%, 5Y 55.1%; rebuilt: dashes).

## Checks
- `npm test`: 17 of 17 files (`stock_returns.test.js` 70 checks; the seven tests of the review's patterns fail on `421696f`). `verify_page`: as `main`.
- Against `421696f`: `site/` returns to `main`, so every share figure of that commit is replaced by the live one; no other figure changes.
- Not done: Gate B, a new financial review of the rebuilt workbook.

## If the owner says yes
Merge `main` into this branch, run the merge with `--blank-missing` (and `--allow-coverage-drop` if the owner allows it), set `DATA_DATES.stocks`, check that only the shares and their date differ, run Gate C and Gate B, open the PR.
