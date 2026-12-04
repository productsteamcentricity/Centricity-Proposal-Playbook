# Update log - the listed shares as on 30-Nov-2026 (4-Dec-2026)

**Run:** 4-Dec-2026, branch `data/2026-11-shares` on top of `data/2026-11`. Operator: Claude Code, chat OPS-05, Moderator MOD-04.
**Waits for the owner (D125 point 3). No PR, not published.** The owner asked for 95% of the shares within 1 point in the September proof. Counted by return it is 97.0%, counted by share 91.6%, 5Y alone 92.1%.
**Changes on top of November:** the six returns of the listed shares and `DATA_DATES.stocks` = 30th November 2026; nothing else in `site/`. `index.html` is `01bdee61...`.

## Method (D89)
Prices: Excel's `STOCKHISTORY`, daily closes; BSE where the BSE knows the share, else NSE. Method of the owner's calculator: the price on the day, or of the last trading day before it.
Which share is which: the NSE lists of securities by ISIN (`EQUITY_L.csv` `3dd29ba7...`, `SME_EQUITY_L.csv` `4c815a7b...`, read 4-Dec-2026), then the company name through Excel; BSE codes by unambiguous name only.
The proof file is `Listed Direct Equity_30th Sep 2026.xlsx` (`a8885ed1...`). The returns workbook stays local.

**The September proof**, as measured: the same calculation as on 30-Sep-2026, before any correction, against the September file. The page holds 5,380 shares; 4,336 have a return in that file.

| Tenor | In the file | Compared | Not compared | Within 0.1 point | Within 1 point |
|---|---|---|---|---|---|
| 3M | 4,276 | 4,210 | 66 | 97.4% | 99.0% |
| 6M | 4,275 | 4,200 | 75 | 96.9% | 98.5% |
| 1Y | 4,210 | 4,145 | 65 | 96.6% | 98.3% |
| 2Y | 3,948 | 3,887 | 61 | 92.4% | 97.5% |
| 3Y | 3,705 | 3,644 | 61 | 82.4% | 95.6% |
| 5Y | 3,398 | 3,339 | 59 | 86.0% | 92.1% |
| **All together** | 23,812 | 23,425 | 387 | | **97.0%** |

- 4,264 shares were compared, 72 were not found or have no price. With the 13 shares that the tool leaves out because they disagree with the file, the figure is 96.8%. Counted by share, 91.6% agree in every tenor.
- The limits of the run: at least 95% within 1 point over all tenors together, and at most 15% of the shares losing their 1Y return. Both are met; 5Y alone is below 95%.
- **Why 5Y differs more:** Excel's series misses some share splits (Bajaj Finserv, 360 One, Cupid), counts some bonuses twice (VST Industries, Inox Wind, Power Mech), and adjusts for demergers that the file did not adjust for (Vedanta, Siemens, Tata Motors Passenger Vehicles, Triveni, SKF India).
- **What the page shows:** 134 returns corrected for a missed split and 30 for a double count, both with the past price of the September file; 85 returns that cannot be settled show a dash; 145 returns of demerged shares keep Excel's figure, so they differ clearly from September (Vedanta 1Y -44% to +24%).
- **Coverage:** shares with a 1Y return 4,388 to 4,451. 176 (4.0%) lose theirs: no recent trade, no listing found, or no certain ticker. The largest share lost per tenor is 5Y with 4.9%.
- Sector and market-cap bucket stay as on 30-Sep.

## Checks
- `merge_direct_equity_returns.js --blank-missing`: top 10 Large Cap PASS; tenor coverage PASS without an override.
- `npm test`: 16 of 16 files (`stock_returns.test.js` is new, 58 checks). `verify_page`: the same lines as November, only the stocks date differs.
- The QA of 4-Dec-2026 saw these returns on screen, in Excel and in the deck (HDFC Bank 1Y -13.30%, Bajaj Finserv 5Y 1.79%, Vedanta 1Y 24.04%).
- Not done: a `financial-data-reviewer` run on the shares, and Gate B.

## If the owner says yes
Merge `main` into this branch, check that only the shares and their date differ, run Gate C and Gate B, open the PR.
