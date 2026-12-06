# Update log - the listed shares as on 30-Nov-2026 (4-Dec-2026, corrected and built 6-Dec-2026, TASK-085)

**Run:** 4-Dec-2026, branch `data/2026-11-shares`; corrected 6-Dec-2026 after the financial review of 4-Dec-2026 ("FIX FIRST"). Operator: Claude Code, chat OPS-05, Moderator MOD-04.
**Approved by the owner on 6-Dec-2026 (D126):** dashes allowed, 94.9% by share accepted, the 3Y and 5Y coverage drop accepted, dividends as Excel's price history gives them.
**Built 6-Dec-2026** on `origin/main` `d3aa835`: the workbook rebuilt with the final tool code (`--no-fetch` on the prices of 4-Dec; `2abaab47...`, equal to the one of 6-Dec), then `merge_direct_equity_returns.js --blank-missing --allow-coverage-drop --apply` and `DATA_DATES.stocks` = 30th November 2026. `index.html` `c427c472...`; the five siblings and `robots.txt` unchanged. Backup: `backups/2026-12-06_shares/` in the main checkout.
**What changed against `main`:** 26,261 figures of 4,826 shares (1,235 gain a figure, 1,121 become a dash, 23,905 new values), all in Direct Equity `r3m` to `r5y`, and the date. Nothing else.
**The two-name companies stay unchanged** (Hind Rectifiers and Hirect, HEG Ltd. and HEG Advanced Materials, JB Chemicals & Pharmaceuticals): the owner sees the three choices first. The merge had changed them (the tool gives a shared price line to no share, then `--blank-missing`); Gate B found it, and the five records were set back to their values on `main` with a blocklib script (`9430a96` to the next commit). They keep their figures of 30-Sep-2026 under the new date until the owner decides.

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

## Coverage as on 30-Nov-2026 (figures on `main` that the page loses)
3M 170 of 4,605; 6M 185 of 4,562; 1Y 177 of 4,388; 2Y 188 of 4,115; 3Y 203 of 3,859 (5.3%); 5Y 198 of 3,542 (5.6%). (The workbook alone: 3Y 207, 5Y 202; the difference is the five two-name records, kept.)
Large shares that lose figures: Gujarat Energy all; RRP Semiconductor four, IDream Film three; PNB Housing, Diamond Power and Swan Defence only 5Y.

## Open points for the owner
- Answered on 6-Dec-2026 (D126): the coverage drop is allowed; dividends stay as Excel gives them.
- Large dividends (answered: as Excel gives them): Excel adjusts for some of them. 73 returns of 35 shares, where Excel's past price is lower than the file's without a break, differ by more than 5 points from the pure price return (Federal-Mogul 3M -20.4% as Excel gives it, -31.4% price only; Indo Borax 1Y 75.7% and 64.8%). The data cannot tell a dividend from a small demerger. Price only, or as Excel gives it?
- **Open: the two-name choices wait for the owner** (OPS-05_two_names.md in the shared notes of MOD-04): Hind Rectifiers and Hirect (one ISIN); HEG Ltd. and HEG Advanced Materials (one ISIN, the current exchange name is HEG Advanced Materials); JB Chemicals & Pharmaceuticals (amalgamated into Torrent Pharmaceuticals, which is on the page). No record changed: the five keep their figures of 30-Sep-2026.
- Already wrong on the live page today: the long periods of Keto Motors (2Y 707.5%, rebuilt 39.3%), Sical Logistics (5Y 49.6%, rebuilt -16.6%) and Sumeet Industries (2Y 290.4%, 3Y 173.1%, 5Y 55.1%; rebuilt: dashes).

## Checks
- `npm test`: 17 of 17 files (`stock_returns.test.js` 70 checks; the seven tests of the review's patterns fail on `421696f`).
- `verify_page`: every line as on `main` except the stocks date (30th November 2026); MASTER 7,741, 0 duplicates, 0 script errors.
- Against `main`, record by record: only Direct Equity `r3m` to `r5y` and `DATA_DATES.stocks` differ.
- Gate B and the financial review of the built page follow (MOD-04).
