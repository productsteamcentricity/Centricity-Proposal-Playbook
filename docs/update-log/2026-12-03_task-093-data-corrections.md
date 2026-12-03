# Update log - TASK-093 group A: lock-ins, exit loads, one-pager returns, index rows (3-Dec-2026)

**Run:** 3-Dec-2026, branch `data/2026-12-task093-corrections` from `origin/main` `f66fe36` (PR #82; `site/` as on `1e01a66`). Operator: Claude Code, chat
OPS-02 (workstream OPS), Moderator MOD-03. **Request:** REQ-097 (the owner, 2-Dec-2026). **Decisions used:** D112, D113, D114 point 2.
**Risk:** High (client-facing figures and texts; a change outside the monthly tools). Contract v2 with v2.1; the claim: `docs/project-control/ACTIVE_CHANGE_REGISTER.md`.
Pre-check and delta check (Guardian, financial, adversarial): GO WITH CONDITIONS, all met before the claim. **Merged 3-Dec-2026 as PR #83 (`6c3e3a5`) after Gate B and the owner's yes; live 7 of 7 equal `site/`.**

## Sources

The November 2026 Investment Reckoner (as on 31-Oct-2026), and the April, May, August, September and October 2026 ones where a fund has left the deck; the October 2026
Offshore Investment Options deck; the desk's global fund list; the Daily MF Monitor of 30-Nov-2026; the funds' own Centricity Select cards. Every row of the change list
names its slide, sheet row or column. The list and its script stay outside the repository, like earlier one-off scripts:
- `list.csv` sha256 `09de05c400b6982a1fcca12c87200d35e7e7c74e4828ade278831ab822a5fb43` (402 rows; 206 in group A)
- `apply.js` sha256 `0961d1af39d7c703f30d1c4086d4d91d64ad59be6d273b0abab8c6e7f9c0b05c`

## What changed (207 rows, 90 operations, and three text changes by hand)

| Part | Change |
|---|---|
| Exit loads | 70 funds read differently. 30 records corrected: 2 PMS through the new desk map `PMS_EXIT_LOAD_DESK` (Neo Yield Enhancer, TCG Transformative Growth Portfolio), 22 AIF, PMS, GIFT City and offshore records, 6 mutual funds and ETFs from the Monitor. 40 ELSS funds: "Nil" reads "3-year lock-in; Nil exit load thereafter" (`H.exitLoadFor`) |
| Portfolio Liquidity | 25 existing funds and the new one take their printed terms, word and note together (`LIQ_OVERRIDE` 2 -> 27). 13 words change from Close Ended to Open Ended: Buoyant Opportunities, Alchemy Leaders of Tomorrow, SageOne Flagship Growth, Aionios Alpha Fund I, Karma Capital Jasmine, ICICI Prudential Alpha Opportunities, Kotak Iconic Fund II, Northern Arc Money Market Alpha, Vivriti Short Term Debt, Ionic Global Innovation, Abans Multi Asset, Demeter IntelliFund, Silverdale Bond. Three of them rest on the September or August Reckoner only (ICICI Alpha Opportunities, Kotak Iconic II, Silverdale Bond). **Vedartha India Opportunities Fund - Series 1 moves to Close Ended** (November Reckoner slides 44 and 53: 5 years, +1 +1; its own card says Close Ended): list rows A008, A263, B006 and B007, added on the Moderator's ruling after the first commit |
| The note behind "*" | Deck and Excel sheet 1: "* Not past performance: the expected return (mid-point of the indicative return range, or yield or rate of a bond or FD), where no after-fee rupee return of the fund itself is available for this period." The six screen tooltips say the same. Before, they said that no return is published. The words are shorter than first ruled, because a second line gave 19 of 116 test proposals one more Investment Option slide; on one line, as before, no slide moves |
| The deck's note about left-out records | Only on a Fund Performance slide that holds such a record. The room under the tables is measured as before, so no layout moves |
| Returns in the performance tables only | `track` and `ret_note` on six records: Inquant Debt Plus, ICICI Prudential PIPE (the PMS strategy's record), Motilal Oswal Alternative Investment (Inbound), Alchemy India Long Term (Inbound), DSP Global Equity (Outbound), Abans Multi Asset. They never enter a total. Two records lose the range mid-points stored as 1Y, 3Y and 5Y; two take the printed AUM; four a launch date |
| Range mid-points | A dash in the fund performance tables (screen, Excel sheets 3-8, deck), by D114 point 2. Bonds, fixed deposits, Sundaram F.I.R.S.T. and Northern Arc keep theirs until the owner decides |
| Index rows (C41) | `pmsBenchmarkPerfFor` reads `PMS_PERFORMANCE.benchmarks` (31-Oct-2026), all seven periods; before: a static table of May 2026 |
| Parser (C98) | The exit load is also read under "Remark" |
| Texts | LRS corrections in GIFT City (two places) and Offshore Funds; Debt AIF: Category II or III, "limited liquidity" instead of "a multi-year lock-in" |
| Other | Silverdale Target Return Fund Jun 2030 added (Offshore Funds, range 11-13%, not a Select fund); tenure of 5 funds; 9 rows on 8 Select cards; 5 accepted names for uploads |

**Not in this change (the owner has not answered):** every range change; HDFC Developed Markets, HDFC Emerging Markets and Franklin US Equity (GIFT City, list rows A251, A253, A255); the SIF
words, the inferred words and the GIFT City funds without printed terms; the rest of group B.

## Apply

- Backup: the six deploy files in `backups/2026-12-03_pre-task-093/` of the main checkout, with `SHA256SUMS`.
- Command: `node apply.js --site site --csv list.csv --lib tools/lib --rows A,A008,A263,B006,B007 --except A251,A253,A255 --backup <new dir> --apply` on the base, after a clean dry run.
  Result for `index.html`: `62e28c77...`. The three text changes then make it `b75fd9ec...`.
- The first commit (`4b906ec`) had `--rows A --except A251,A253,A255` and `index.html` `c739bd90...`.

| File | Before | After |
|---|---|---|
| `index.html` | `4cc68ab4...` | **b75fd9ecab73c922b7e9a51ad361eb67e24037596f24b223847c15df63f8fd91** |
| `Centricity_June_Refresh.js` | `246f1582...` | **d70e0d0789979327b58847c3756a3fd5dea4ea4221bb196af6fa4723497e5256** |
| `Centricity_IRR_Offshore.js` | `e55c569f...` | **602e3a5d236dd90a2541408c5032bfec9528f36b17c6b35ba7fa47051f6c47f3** |

The two siblings equal the files MOD-03 reproduced before the claim, and so did `index.html` in the first commit. The other three siblings and `robots.txt` are unchanged.

## Tests (OPS-02)

- `npm test`: 12 of 12 files. `fund_terms.test.js` (new): 154 checks; 48 deliberate breaks, 48 caught, and 1 of 1 in `expected_returns.test.js` (the note row of the Excel sheet). `parser_refresh_only.test.js` 18 -> 22: with "Remark" removed from the parser, 2 of
  the 4 new checks fail. `pptx_layout.test.js`: one line, because the name cell now carries the label.
- `verify_page`: MASTER effective 7,714 -> 7,715, "with details" 52 -> 53; every other line the same; 0 duplicates, 0 script errors.
- **Unlisted changes, after load:** every global of the page and every record compared with the base. 35 records differ (34 and the new one), 8 Select cards, 3 category texts, 25 liquidity entries,
  each in the list. `PMS_PERFORMANCE`, `DIRECT_PERF`, the analytics stores, `RISK_MATRIX`, `DATA_DATES` and every range are the same. **0 of the 1Y, 3Y and 5Y figures of Section 4 and the
  Live Output change.**
- **Rehearsed November refresh** on scratch copies of the base and of the branch: `rename_schemes`, then `bake_month` with the 30-Nov Regular monitor. The November Direct monitor has not arrived, so
  the October one was used with a wider date window in the scratch copy of the tool. 94 of 94 record values of this change are still there after it; 0 liquidity entries change. The bake with and
  without this change differs in the listed values and in one exit load that the parser now refreshes ("Nil" to "NIL"). `fund_terms.test.js` passes on the baked page.
- **Sample proposal** (10 funds, headless Edge, the branch files): clean console, deck of 28 slides with 0 layout warnings, rendered in PowerPoint, `check_pptx_bounds` clean. It is in the owner's review folder.

## Gate C: independent runs

**qa-verifier: PASS, no blocking fault.** On copies of the branch files and of the backup, in headless Edge on its own ports, with a portfolio of 22 funds and one of all 92 existing funds of the list.
- `npm test` 12 of 12; `verify_page` as above. Console clean. Every fund compared on the loaded pages in Regular and Direct mode: 0 changes outside the list, 0 changes of a 1Y, 3Y, 5Y or range figure.
- Section 4, KPIs, risk, future value, Matrix, analytics, overlap and net allocation identical. Performance Sheet: labels, no "*" on a `track` figure, the weighted rows recomputed by hand, the note only under tables
  that hold such a fund. The 7 cards, the new fund, an edited ELSS exit load, a shared link, the Allocation Sheet round trip (22 of 22) and the five new upload names work.
- Excel opened in Excel: 13 sheets, no repair, 0 formula errors, only listed differences from the base. PowerPoint: two full decks (32 slides) and the nine single-tab decks, 0 layout warnings, bounds clean.

**financial-data-reviewer: GO WITH CONDITIONS; no wrong figure found.** Checked against the decks, chart data, Monitors, fund list and cards.
- All values of the six `track` records, the 28 index values, 29 exit loads, 24 liquidity entries and the new one, 5 tenures, 8 card rows, the texts and the six Monitor exit loads are as in their source. "Open Ended" is printed for all 13 funds.
- **The same index twice under one date:** the mutual fund tables show Nifty 50 TRI at 2-Nov-2026 (D99), the PMS and AIF tables at 30-Oct-2026. The index rose 1.68% on 2-Nov, which explains the difference; both are the total return
  index. It ends when both sources use month-end prices.
- Its conditions on the owner's summary are met (decisions first, the two Nifty rows, the Debt AIF text, the new sentence under the tables, the source of the Silverdale range, the funds that left the deck).

**security-reviewer: PASS WITH NOTES, no blocker.** 20 files, no workbook or deck. The name in the title row of the desk's list is absent from every tracked and new file. New labels are rendered as text; no new network
call; no formula injection. Note: the merge makes dated records of six private, GIFT City or offshore funds public (D60 covers terms and ranges; the owner's summary says it).

**Second commit, on the Moderator's rulings** (Vedartha, the note behind "*", the note about left-out records only where it belongs; KNOWN_ISSUES C101). Re-check of these changes only:
- **qa-verifier: PASS with one finding.** `npm test`, `verify_page`, data after load in both modes, screen, Excel and 12 decks against the first commit: only the intended texts and Vedartha differ. Finding: the note as first
  ruled took a second line, which gave 19 of 116 test portfolios one more Investment Option slide. **The wording was then shortened to one line (this is the state of the second commit).** OPS-02 checked that last step: 120 random proposals
  (4,221 slides) against the first commit, 0 tables moved, 0 layout warnings; the sample deck rendered in PowerPoint, bounds clean. qa-verifier has not seen the shortened words.
- **financial-data-reviewer: GO.** Vedartha agrees with slides 44 and 53 and its card. The sentence behind "*" was checked against every starred figure. It is true except for two funds, for which the old sentence was untrue as well:
  Northern Arc Money Market Alpha Fund (the Reckoner, slide 79, prints its own post-expense rupee returns; the correction waits in group B) and Helios Overnight Fund (3Y; the October bake skipped it, C64).
- Rehearsed November refresh repeated: 94 of 94 values kept. Unlisted changes repeated: 35 records, 8 Select cards, 3 texts, 25 liquidity entries, 0 proposal figures.

## Rollback

- **Nothing merged on top:** `git revert -m 1` of the merge, in a PR.
- **Group B or a bake on top:** this change cannot be reverted alone, because each data block is one line. Fix forward with the script and a corrected row list, or revert everything above it and rebuild.
- Never restore the backup as a whole after a later data run.

## For the next refresh

- **New step 15a** of the monthly process: re-read the six `track` records and the two desk exit loads against the new Reckoner. No tool does it.
- The index rows move with step 15 and stand under `DATA_DATES.pms`, which that step does not set (C57).
