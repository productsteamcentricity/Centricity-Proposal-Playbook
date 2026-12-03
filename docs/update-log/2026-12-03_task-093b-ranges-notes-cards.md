# Update log - TASK-093 group B: ranges, labelled records, notes, liquidity, Select cards (3-Dec-2026)

**Run:** 3-Dec-2026, branch `data/2026-12-task093-group-b` from `origin/main` `1150517`; code commits `52c4a45` and `21a5e5c` (the tags wrap in Section 4). Operator: Claude Code, chat OPS-03 (workstream OPS), Moderator MOD-04.
**Request:** REQ-097 (the owner, 2-Dec-2026). **Decision used:** D121 (points 2 and 3). **Risk:** High (client-facing figures, texts and the picker).
**Status: not merged and not live. Waiting for the Gate B review and the owner's yes.** The PR number is not known yet (written on the PR after the merge).

## Sources

The November 2026 Investment Reckoner (as on 31-Oct-2026) one-pagers, the October 2026 Offshore Investment Options deck (Edelweiss Greater China, slide 65), the desk's "Global Fund List" and
Focused List, printed exit loads and terms. Every row of the change list names its slide or cell. The list and its scripts stay outside the repository:
- `list.csv` sha256 `99257c22766393adadfdccb23f93d3aa15c819c07203e48df997b3cde96ecff9` (599 rows)
- `apply.js` sha256 `6b2563761a6f8a6af026b821f8c67ac3154f8610f89eb60e11938552090b31fd`
- `code.js` sha256 `0e3acc272a42e05ea80091da7f9b53793caf3d561ea59cc86718d29617139088`

## What changed

| Part | Change |
|---|---|
| Debt PMS and AIF ranges | The printed target less the fixed fee only, in every stored copy (MASTER, `var IRR`, `PMS_AIF_TERMS`): Vivriti Short Term 12-12.5, Sundaram F.I.R.S.T. 9-9.5, Northern Arc Money Market Alpha 9-9.5, Phillip 9.5-10, Inquant 11.5-13.5, UTI Structured Debt IV 14.5-16.5, Neo Infra Income II 16-18, InCred Credit III 14.5-15.5, Vivriti Diversified Bond III 13-14.5 (the manager's expected XIRR, October Reckoner slide 83). Mosaic II and Neo Yield Enhancer stay |
| Fee words | Inquant, UTI IV, Neo Infra II and InCred III are before a performance fee (`H.BEFORE_PERF_FEE`): "before performance fee" beside the range in the picker and the switch list (`H.rangeWords`); the note under the tables names them (`H.returnBasisNote`; screen, Excel, deck) and so does the deck's written fallback disclaimer. `H.RETURN_BASIS_NOTE` is unchanged. Not on the KPI tiles, the weighted rows or the Master export (C111) |
| International ranges | Rupee terms: Ashoka WhiteOak Emerging and Aditya Birla Emerging 15-17; both Parag Parikh feeders, JioBlackRock, Ionic, DSP, Demeter 13-15; Abans 9-11; Newport 9-10 |
| Six new GIFT City funds | BeeGlobal Partners FoF 25-30 (Close Ended, 12 years), Edelweiss Greater China Fund 15-17, Marcellus Global Equity 13-15, HDFC International Developed 13-15, HDFC International Emerging 15-17, Franklin US Equity IFSC 14-16; all "(Outbound)", the last five Open Ended from printed exit loads. `prev_names` "Edelweiss Greater China" on the rupee fund |
| Records in `track` | New: JioBlackRock Advantage World, Aditya Birla Emerging Market (master fund records, US dollar), Edelweiss Greater China Fund, Sundaram F.I.R.S.T. (Moderate variant; not confirmed as after fees), Neo Yield Enhancer (before fees, 31-Oct-2026). 11 in all. Neo's 1Y in a proposal 10.73% -> 9.50%*; Sundaram 10.00%* -> 9.25%*. Northern Arc: its own after-fee returns (Class A3: 1Y 9.21%, since inception 9.31%, as on 30-Sep-2026) as plain figures; 2Y blank. `applyPmsPerformance` skips a record with `track`; `PERF_KEEP_NAME` is empty |
| Tags and notes | `H.RESTRICTED_INTL` (64 rupee international mutual funds, pinned list) "Fresh investment restricted"; `H.CLOSED_FUNDS` (Stallion Asset Core Fund) "Closed to new investments"; 39 "(Inbound)" GIFT City funds "Not for resident Indians". Tags in the picker, switch list and Section 4 (closed and Inbound also on the Select card). One note under the tables when such a fund is held (`H.statusNote`). Nothing is blocked. The restricted tag is the Moderator's proposal, to be confirmed by the owner |
| Lock-in | 23 of 24 retirement and children's funds read "5-year lock-in or until retirement age / until the child turns 18, whichever is earlier" (`H.exitLoadFor`) |
| Liquidity | All 31 SIFs Open Ended, "Redemption as per the scheme's terms" (`LIQUIDITY_MAP`), four with their printed redemption days. 12 GIFT City funds and Inquant Open Ended with printed terms; exit loads of Renaissance, Edelweiss Multi Manager and Tata Gift City filled. `LIQ_OVERRIDE` 27 -> 50 |
| Select cards | 44 corrected from the November one-pagers; undated returns removed; each has "Updated from: Investment Reckoner, November 2026". `merge_reckoner.js` keeps retained cards byte for byte: nothing refreshes them (C110) |
| Minimums | `H.MIN_BY_NAME`: Singularity Equity Fund I 5 Cr, Carnelian Bharat Amritkaal 5 Cr, InCred Growth Partners II 2 Cr, SageOne Core 2 Cr. Every SIF Rs 10 lakh per investor and fund house; the SIFs of one fund house (`getAMC`) count together (`H.minNeeded`, `H.minText`). Below it the downloads are disabled. The desk is to confirm the per-fund-house rule |
| Focused List | `H.FOCUSED_LIST` (10 funds): tag in the picker, switch list and Select card only; never in Section 4, Live Output, Excel or the deck |
| `window.H` | 80 -> 95: `BEFORE_PERF_FEE`, `CLOSED_FUNDS`, `DESK_SOURCE`, `FOCUSED_LIST`, `MIN_BY_NAME`, `RESTRICTED_INTL`, `beforePerfFeeNames`, `fundTags`, `isInbound`, `isSIF`, `minNeeded`, `minText`, `rangeWords`, `returnBasisNote`, `statusNote`. New component `FundTags` |

TASK-091B: Northern Arc has a plain `si` without `si_abs`. The age rule treats a PMS/AIF as absolute only when it is under one year old, or has no date and no 1-year return. Northern Arc has no launch
date but has a 1-year return, so it stays annualised, which is right.

## Apply

- Backup: the six deploy files in `backups/2026-12-03_pre-task-093b/` of the main checkout, with `SHA256SUMS`.

| File | Before | After |
|---|---|---|
| `index.html` | `b75fd9ec...` | **c9872be4a9854c02bf199488919147adf0988d7f14110c4a24accdb3e443d250** |
| `Centricity_June_Refresh.js` | `d70e0d07...` | **eecf6ce57e6a18c5a558474a914021cdea92fd092a2049ddd79588f67ca9b5dc** |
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
| `window.H` keys | 80 | 95 | 15 new (list above) |
| `npm test` | 12 files | 13 files | `status_notes.test.js`; `fund_terms.test.js` 154 -> 220 checks |

## Tests (OPS-03)

- `tools/test/status_notes.test.js` (new): 73 checks; 55 one-line breaks tried on a copy, 55 caught. It compares every hand-kept list with the page and fails with the name when an international mutual
  fund comes, goes or is renamed. `npm test`: 13 of 13 files.
- **Unlisted changes, after load:** every global, record, card, liquidity word, minimum, tenure, exit-load text and tag compared with the base: 0 unlisted differences; 24 existing records, 6 new ones, 44 cards.
- **Rehearsed November refresh** on temporary copies of the base and the branch: `rename_schemes`, `bake_month` (30-Nov-2026 Regular and Direct monitors, October analytics), `merge_sif_monitor` (30-Nov),
  `merge_pms_performance`, `merge_reckoner` (November deck). After it: 0 listed values lost, 0 unlisted differences between the two. The PMS tool refused the only vendor file available (the old July one,
  "fewer funds would have performance"), on base and branch alike; in the scratch copies that one gate was lifted to see a written run. Neo keeps its record although its vendor row exists.
- The November rename of the Zerodha funds still makes `labels_notes.test.js` fail (C97, known). None of the hand-kept lists of this change is touched by the November renames.

## Gate C: independent runs

to be filled

## Rollback

- **Nothing merged on top:** `git revert -m 1` of the merge, in a PR.
- **Anything on top:** fix forward (each data block is one line).
- Never restore the backup as a whole after a later data run.

## For the next refresh

- **Step 15a** of the monthly process now names the 11 `track` records, Northern Arc's plain returns, the four hand-kept lists (`BEFORE_PERF_FEE`, `CLOSED_FUNDS`, `RESTRICTED_INTL`, `FOCUSED_LIST`),
  the minimums and the Select cards. No tool refreshes them (C110).
- `add_reckoner_funds.js` stops for a new GIFT City fund until `peer: { names: [...] }` or the owner's `irr` is given (C112).

## Open issues

C108 to C112 (new); C105 extended (Inquant and the 12 GIFT City funds keep a class-default tenure).
