# Update log - TASK-093 group B: ranges, labelled records, notes, liquidity, Select cards (3-Dec-2026)

**Run:** 3-Dec-2026, branch `data/2026-12-task093-group-b` from `origin/main` `1150517`; code commits `52c4a45`, `21a5e5c` (the tags wrap in Section 4) and `8ed02ed` (the owner's corrections and the review fixes). Operator: Claude Code, chat OPS-03 (workstream OPS), Moderator MOD-04.
**Request:** REQ-097 (the owner, 2-Dec-2026). **Decision used:** D121 (points 2 and 3). **Risk:** High (client-facing figures, texts and the picker).
**Status: merged 3-Dec-2026 as PR #86 (merge `d40724f`, head `b25486c`) after Gate B and the owner's yes; live 7 of 7 equal `site/`. Site content S22.**

## Sources

The November 2026 Investment Reckoner (as on 31-Oct-2026) one-pagers, the October 2026 Offshore Investment Options deck (Edelweiss Greater China, slide 65), the desk's "Global Fund List" and
Focused List, printed exit loads and terms. Every row of the change list names its slide or cell. The list and its scripts stay outside the repository:
- `list.csv` sha256 `92dd6422330ce4a407786919932cc60bd042bb67b9b716ab5f3a0622495a31c8` (604 rows)
- `apply.js` sha256 `2fb87cb6249729c97649e1c182869c6f79f497e65671ac6d06146f28b3e981d2`
- `code.js` sha256 `ce1e4ff791e18a19e0d9091c213579f1be510e06ba1fd8ed792302a68c00fff8`

## What changed

| Part | Change |
|---|---|
| Debt PMS and AIF ranges | The printed target less the fixed fee only, in every stored copy (MASTER, `var IRR`, `PMS_AIF_TERMS`): Vivriti Short Term 12-12.5, Sundaram F.I.R.S.T. 9-9.5, Northern Arc Money Market Alpha 9-9.5, Phillip 9.5-10, Inquant 11.5-13.5, UTI Structured Debt IV 14.5-16.5, Neo Infra Income II 16-18, InCred Credit III 14.5-15.5, Vivriti Diversified Bond III 13-14.5 (the manager's expected XIRR, October Reckoner slide 83). Mosaic II and Neo Yield Enhancer stay |
| Fee words | Inquant, UTI IV, Neo Infra II and InCred III are before a performance fee (`H.BEFORE_PERF_FEE`): "before performance fee" beside the range in the picker and the switch list (`H.rangeWords`); the note under the tables names them (`H.returnBasisNote`; screen, Excel, deck) and so does the deck's written fallback disclaimer. `H.RETURN_BASIS_NOTE` is unchanged. Not on the KPI tiles, the weighted rows or the Master export (C111) |
| International ranges | Rupee terms: Ashoka WhiteOak Emerging and Aditya Birla Emerging 15-17; both Parag Parikh feeders, JioBlackRock, Ionic, DSP, Demeter 13-15; Abans 9-11; Newport 9-10 |
| Six new GIFT City funds | BeeGlobal Partners FoF 25-30 (Close Ended, 12 years), Edelweiss Greater China Fund 15-17, Marcellus Global Equity 13-15, HDFC International Developed 13-15, HDFC International Emerging 15-17, Franklin US Equity IFSC 14-16; all "(Outbound)", the last five Open Ended from printed exit loads. `prev_names` "Edelweiss Greater China" on the rupee fund |
| Own printed returns, in the proposal and its totals (the owner's corrections, 3-Dec-2026 evening) | Neo Yield Enhancer (slide 74): 1Y in a proposal 10.73% -> **11.25%**, label "Before fees; as on 31-Oct-2026". Sundaram F.I.R.S.T. (slide 76, Moderate variant): 10.00%* -> **8.26%**. Inquant Debt Plus (slide 97): 12.50%* -> **11.09%**, no longer in `track`. The last two are labelled "not confirmed as after fees". Plain figures with a `ret_note`: they count in the weighted rows and the totals; 3Y and 5Y are not printed, so the range mid-point with "*" stays there. One sentence under the tables names them (`H.returnFeesNote`, `H.feeLabel`): Section 4, Live Output, Excel sheet 1, and the deck's Fund Performance slides that hold such a fund (the deck's Investment Option tables show 3Y and 5Y only). `applyPmsPerformance` skips a record with `track` or with `ret_note`. Northern Arc: its own after-fee returns (Class A3: 1Y 9.21%, since inception 9.31%, as on 30-Sep-2026); 2Y blank. `PERF_KEEP_NAME` is empty |
| Records in `track` | Outside the proposal and the totals: US dollar, master fund or other strategy records only. New: JioBlackRock Advantage World, Aditya Birla Emerging Market (master fund records, US dollar), Edelweiss Greater China Fund. 8 in all (Inquant left). `H.TRACK_NOTE` now says "Records in US dollars or of another fund or strategy are left out of the Portfolio Weighted row." |
| Tags and notes | `H.RESTRICTED_INTL` (64 rupee international mutual funds, pinned list) "Fresh investment restricted"; `H.CLOSED_FUNDS` (Stallion Asset Core Fund) "Closed to new investments"; 39 "(Inbound)" GIFT City funds "Not for resident Indians". Tags in the picker, switch list and Section 4 (closed and Inbound also on the Select card). One note under the tables when such a fund is held (`H.statusNote`). Nothing is blocked. The restricted tag is the Moderator's proposal, to be confirmed by the owner |
| Lock-in | 23 of 24 retirement and children's funds read "5-year lock-in or until retirement age / until the child turns 18, whichever is earlier" (`H.exitLoadFor`) |
| Liquidity | All 31 SIFs Open Ended, "Redemption as per the scheme's terms" (`LIQUIDITY_MAP`), four with their printed redemption days. 13 GIFT City funds and Inquant Open Ended with printed terms (the 13th: Valuequest Gift City Fund - Listed (Inbound), exit load "1% within 24 months", October 2026 Offshore deck, slide 84); exit loads of Renaissance, Edelweiss Multi Manager and Tata Gift City filled. `LIQ_OVERRIDE` 27 -> 51 |
| Select cards | 44 corrected from the November one-pagers; undated returns and targets no longer printed removed; each has "Updated from: Investment Reckoner, November 2026". `merge_reckoner.js` keeps retained cards byte for byte: nothing refreshes them (C110) |
| Minimums | `H.MIN_BY_NAME`: Singularity Equity Fund I 5 Cr, Carnelian Bharat Amritkaal 5 Cr, InCred Growth Partners II 2 Cr, SageOne Core 2 Cr. Every SIF Rs 10 lakh per investor and fund house; the SIFs of one fund house (`getAMC`) count together (`H.minNeeded`, `H.minText`). Below it the downloads are disabled, and the message above the buttons names the funds. The desk is to confirm the per-fund-house rule |
| Focused List | `H.FOCUSED_LIST` (10 funds): tag in the picker, switch list and Select card only; never in Section 4, Live Output, Excel or the deck |
| `window.H` | 80 -> 97: `BEFORE_PERF_FEE`, `CLOSED_FUNDS`, `DESK_SOURCE`, `FOCUSED_LIST`, `MIN_BY_NAME`, `RESTRICTED_INTL`, `beforePerfFeeNames`, `feeLabel`, `fundTags`, `isInbound`, `isSIF`, `minNeeded`, `minText`, `rangeWords`, `returnBasisNote`, `returnFeesNote`, `statusNote`. New component `FundTags` |

TASK-091B: Northern Arc has a plain `si` without `si_abs`. The age rule treats a PMS/AIF as absolute only when it is under one year old, or has no date and no 1-year return. Northern Arc has no launch
date but has a 1-year return, so it stays annualised, which is right.

## Apply

- Backup: the six deploy files in `backups/2026-12-03_pre-task-093b/` of the main checkout, with `SHA256SUMS`.

| File | Before | After |
|---|---|---|
| `index.html` | `b75fd9ec...` | **640bb3418690f4c6a772558da35f00ebf85b3186bc4769b6b12a21d7568cc24a** |
| `Centricity_June_Refresh.js` | `d70e0d07...` | **e6ba23e621b67d83f8bee8c042421b267d9369f8dbd1837e2529cd96f48daa2c** |
| `Centricity_IRR_Offshore.js` | `602e3a5d...` | **2036bdfdde2a9d43cae3b142012ddccd048ff58406e9ed035d8f507be33c722c** |
| `Centricity_PMS_AIF_Terms.js` | `8ed1c0df...` | **4ba0a0ba92bfa9ab941ee7c3d95deef4f5f4ccab7186014540e82b23493fca90** |

`Centricity_ExtraSlides.js`, `Centricity_SIF_Refresh.js` and `robots.txt` are unchanged.

## Counts (`node tools/verify_page.js site`)

| Line | Before | After | Why it moved |
|---|---|---|---|
| MASTER effective (raw) | 7,715 (7,703) | 7,721 (7,709) | six new GIFT City funds |
| `NEW_GIFT` | 60 | 66 | the same six |
| Centricity Select / with details | 184 / 53 | 184 / 53 | none |
| PMS / AIF | 696 / 10 | 696 / 10 | none |
| Duplicates, script errors | 0, 0 | 0, 0 | none |
| `window.H` keys | 80 | 97 | 17 new (list above) |
| `npm test` | 12 files | 13 files | `status_notes.test.js`; `fund_terms.test.js` 154 -> 210 checks |

## Tests (OPS-03)

- `tools/test/status_notes.test.js` (new): 87 checks; 64 one-line breaks tried on a copy, 64 caught. It compares every hand-kept list with the page and fails with the name when an international mutual
  fund comes, goes or is renamed. `npm test`: 13 of 13 files.
- **Unlisted changes, after load:** every global, record, card, liquidity word, minimum, tenure, exit-load text and tag compared with the base: 0 unlisted differences; 25 existing records, 6 new ones, 44 cards.
- **Rehearsed November refresh** on temporary copies of the base and the branch: `rename_schemes`, `bake_month` (30-Nov-2026 Regular and Direct monitors, October analytics), `merge_sif_monitor` (30-Nov),
  `merge_pms_performance`, `merge_reckoner` (November deck). After it: 0 listed values lost, 0 unlisted differences between the two. The PMS tool refused the only vendor file available (the old July one,
  "fewer funds would have performance"), on base and branch alike; in the scratch copies that one gate was lifted to see a written run. Neo keeps the one-pager's figures although its vendor row exists.
- The November rename of the Zerodha funds still makes `labels_notes.test.js` fail (C97, known). None of the hand-kept lists of this change is touched by the November renames.

## Gate C: independent runs

- **security-reviewer** (on `a6381dc`): PASS WITH NOTES, no blocker: no secret, client name or new network call. The later diff was scanned with a script.
- **financial-data-reviewer** (on `a6381dc`): GO WITH CONDITIONS. No wrong range, return, AUM, exit load or liquidity figure; every MASTER record compared with the base, all 44 cards read against their slides.
  Done after it: the InCred Growth Partners II description, the AUM words of three cards (firm-wide, both series, all strategies), the core and satellite words of the Buoyant AIF card, two targets no longer
  printed (Motilal Oswal Founders Fund, Vedartha), and the message above the download buttons, which now names the funds below their minimum. For the owner: BeeGlobal's 25-30% (C113) and Vivriti Diversified Bond III
  at 13-14.5%, where D121 point 2 says 14-15%. Small gaps: C114. Delta check on `8ed02ed`: **GO**; no wrong value; a false vendor row changes none of the labelled funds. D121 points 2 and 4 are to be updated by the Moderator.
- **qa-verifier, first round** (on `a6381dc`): nothing failed (tests, picker, tags, Section 4, share link, 22 cards, SIF minimum in seven cases, both exports).
- **qa-verifier, second round** (on `8ed02ed`, the final page): nothing failed. The three funds, the sentence about fees, the deck rendered (28 slides, no problem found), Excel opened, the nine Live Output tabs, Regular and Direct,
  the allocation sheet out and back in, the old name "Edelweiss Greater China" on upload; a plain proposal of funds not in the list equals the base in Section 4, the 13 Excel sheets and all 25 slides. Not done: an export in Direct mode.
- **Rehearsal and breaks repeated on the final page** (OPS-03): 0 unlisted differences; 64 of 64 breaks caught.

## Gate B and release

- **Gate B:** one `integration-guardian` DIFF REVIEW: GO WITH CONDITIONS, all conditions met before the merge.
- **Owner:** "Yes, keep 25-30%" (BeeGlobal, C113). The owner was then told of a mistake in the summary: Northern Arc's own 9.21% counts in proposals and totals, not only in the performance tables (D121). Answer: "Yes, publish".
- **Checks:** PR runs 47084261299 (`310d4e7`) and 47085867073 (`b25486c`) success; push run 47088511114 (`d40724f`) success. PR #87 (D121 update, D122; `9ab4e52`), push run 47088714605 success.
- **Live:** 7 of 7 published files equal `site/` (MOD-04). `verify_page` on the downloaded live files: MASTER 7,721; Select 184 (184 in MASTER), with details 53; PMS 696 / AIF 10 / benchmarks 4; aliases 29 (1 null); RISK_MATRIX 1,088; EQUITY_ANALYTICS 1,231; PMS_AIF_TERMS 73; 0 duplicates; 0 script errors. `npm test` 13 files.
- **Recovery:** `git revert -m 1 d40724f` while nothing is on top; afterwards fix forward. The backup folder above is for a rollback on the day only (see Rollback).

## Rollback

- **Nothing merged on top:** `git revert -m 1` of the merge, in a PR.
- **Anything on top:** fix forward (each data block is one line).
- Never restore the backup as a whole after a later data run.

## For the next refresh

- **Step 15a** of the monthly process now names the 8 `track` records, the four funds with their own printed returns (Neo, Sundaram, Inquant, Northern Arc), the four hand-kept lists (`BEFORE_PERF_FEE`, `CLOSED_FUNDS`, `RESTRICTED_INTL`, `FOCUSED_LIST`),
  the minimums and the Select cards. No tool refreshes them (C110).
- `add_reckoner_funds.js` stops for a new GIFT City fund until `peer: { names: [...] }` or the owner's `irr` is given (C112).

## Open issues

C108 to C114 (new); C115 to C120 (added with the release record: SIF fund house by `getAMC`, % rounding, category texts, 1Y labels, status_notes section 8, APMI not named); C105 extended (Inquant and the 13 GIFT City funds keep a class-default tenure).
