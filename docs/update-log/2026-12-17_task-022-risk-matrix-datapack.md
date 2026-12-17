# TASK-022 - the Portfolio Matrix fed from the MF Screener data pack, risk ratios as on 15-Oct-2026 (17-Dec-2026)

Worker OPS-16 for the Moderator MOD-06 (Vega); risk class HIGH; branch `feat/risk-matrix-datapack` from `47d8c6a`
(the claim, PR #128). Decisions D86, D92, D93 and D136 (the owner's answers of 17-Dec-2026). Not merged by the worker
(the Moderator runs Gate B and the merge). Only counts, dates and short hashes are recorded here; no fund-level pack values.

## Input

| File | Where | sha256 | Notes |
|---|---|---|---|
| `pr-datapack-backfill_2026-11-15_v2.zip` | `monthly-updates/2026-12_Dec-2026/` (local only) | `02987ad98f18eb44...` | sent by the owner 17-Dec-2026; 31 of 31 files match the manifest (Moderator); extracted outside the repository |
| `definitions.json` (in the zip) | - | `312bec274035...` | read by the adapter (definition tripwires) |
| `cycle_2026-10-15/funds.json` (in the zip) | - | `d3baca8963c3...` | the cycle used; 2,090 records |

Contract `pr-datapack-v1`, exporter 1.2.1 (1.0.0 on 2-Nov), kind backfill (cycles 15-Apr to 15-Oct-2026, anchor
15-Nov-2026), generated 7-Dec-2026, validation final with 0 blocking checks. The owner chose (17-Dec-2026) "Build and
publish 15-Oct": the next monthly pack refreshes the table.

## What changed in the pack since the 2-Nov-2026 analysis

None of it breaks the thin-bridge design of `2026-11-02_datapack-feasibility.md`:
- one folder per cycle (`cycle_<date>/`), so the adapter takes `--cycle`; `definitions.json` now ships in the backfill pack;
- plan and option sit in `extras.plan` / `extras.option`; a Direct overlay adds Direct codes and returns but no Direct
  risk block, so the matrix stays a Regular-plan table;
- the definitions agree with D84, D92 and D93 (risk-free 4.5% p.a., population SD x sqrt(252), the pack's Sortino form,
  alpha = excess return, so Jensen is derived); the pack now withholds its excess-return alpha for passive funds, which
  the derivation does not need;
- two rolling fields: the "3-year windows over 5 years" average agrees with the live table far better than the scored
  field (84% against 59% of 404 clean funds within 0.25) and is the mapped field;
- the alternative-names field is filled for most funds (AMFI names): used for proposals only.

## Runs (15-Oct-2026 cycle)

| Step | Command (paths shortened) | Result |
|---|---|---|
| 10a dry run | `node tools/datapack_risk_workbook.js <pack> --cycle 2026-10-15 --out "<M>/Fund Risk Ratios & 3Y Rolling - All Funds (as on 15-Oct-2026).xlsx"` | 19 of 19 gates PASS; identity pin 10, exact 1,033, prev_name 36, plan mismatch 7, unmatched 2; Beta lost by 364 keys, gained by 0 |
| 10a apply | the same with `--apply` | the workbook (1,088 rows) and its review TSV (368 rows), local only |
| 10b dry run, no flag | `node tools/merge_risk_matrix.js "<workbook>" --as-on "15 Oct 2026"` | gate 5 FAILS (exit 1), as designed |
| 10b dry run, override | the same with `--accept-metrics-drop 364` | 8 of 8 gates PASS; the 364 printed keys equal the owner's preview list (diff 0) |
| 10b apply | the same with `--apply` | `RISK_MATRIX` replaced; `DATA_DATES.riskMatrix` "30 Sep 2026" -> "15 Oct 2026" |

Merge join tiers: exact 1,088 (the adapter writes the keys themselves). Backup of the six deploy files:
`backups/2026-12-17_task-022/` (index.html sha256 `cab015b1c6a8...` = `origin/main`).

## Counts

| | 30-Sep-2026 (live) | 15-Oct-2026 |
|---|---|---|
| RISK_MATRIX keys | 1,088 | 1,088 |
| Beta, Info Ratio, Down Capture | 966 | 602 |
| SD, Sharpe, Sortino | 966 | 645 |
| Alpha (Jensen, TRI benchmarks) | 966 | 592 |
| Correlation | 966 | 596 |
| 3Y Rolling | 433 | 460 |
| Reliability flags (daggers) | 33 (28 split, 5 lowcorr) | 0 |
| Benchmark label from the pack | - | 1,032 (the rest keep their label) |

The 364 keys that lose Beta, by the pack's reason: 307 too short a record, 39 a stale benchmark series (all BSE TRI
indices: SENSEX 22, the rest 17), 9 not applicable, 4 not available in the source, 4 JioBlackRock Regular keys with live
ratios whose pack row is the Direct plan (7 such keys in all), 1 not in the pack (UTI Nifty 50 Index Fund). Scale
tripwire (median new/live): Beta 1.000, SD 1.005, Corr 1.000, Down Capture 1.000, 3Y Rolling 0.992.

## Agreement with the live table (L3, the 15-Sep cycle as the bracket; clean = no flag, same benchmark for relative metrics)

Beta 99.7% within 0.05 (n 330); Corr 97.9% within 0.02 (threshold 99%: the 7 misses are funds whose live SD is 1.5 to 2.5
points above the pack's, the IDCW-fed keys of the 2-Nov finding 9, which that analysis excluded from "clean"); SD 98.8%
within 0.25 (n 606); Sharpe 88.9% within 0.05; Down Capture 97.0% within 1.0; Info Ratio 67.6% within 0.10 and 91.8%
within 0.20; Jensen alpha 77.8% within 0.5; 3Y Rolling 78.5% within 0.25 (n 410); Sortino mean absolute difference
0.054, bias -0.027 (not an agreement test, D92). No percent/decimal slip.

## Verification

- `node tools/verify_page.js site`: before and after differ only in `DATA_DATES.riskMatrix` (30 Sep 2026 -> 15 Oct
  2026); RISK_MATRIX 1,088; 0 duplicates; 0 script errors.
- Page diff against `origin/main`: five lines only: the `RISK_MATRIX` block, the `riskMatrix` date line, the deck note
  and the two lines of the tab hint; the page ends `</body></html>`.
- Merge non-regression: the old and new `merge_risk_matrix.js` without the flag give identical pages and stdout on the
  September workbook (and that re-run equals the current page byte for byte) and identical stdout on a failing run.
- `npm test`: 24 of 24 files (new `datapack_risk.test.js`, 60 checks; `tool_inputs` 62; `pptx_layout` 978 with a
  synthetic flagged record, because the live table has no dagger any more).
- Headless Edge (own profile), a 30-fund shared proposal: the portal line reads "risk ratios as on 15th October 2026",
  the tab description "Risk data as on 15 Oct 2026", the tab hint is the owner's text word for word, 0 console errors;
  the Excel export opens in Excel (13 sheets, no repair); the deck (28 slides, 0 layout warnings) rendered in PowerPoint:
  the two matrix slides show the new note in full, no dagger, dashes for the JioBlackRock and too-young funds, Alpha a
  dash on the price-index fund; `check_pptx_bounds.js`: no problem found.
- `financial-data-reviewer`: PASS WITH NOTES. The 10 funds (2 former split ETFs, the former lowcorr fund, a price-index fund, a pinned fund, a JioBlackRock Regular key, a young pinned fund, a thematic, an ELSS index fund, a large cap) and a recompute of all 1,088 keys from the pack: 0 differences; scale and plan mapping right. Notes for the owner: 56 keys with no pack benchmark keep their old label in the row tooltip (the merge carries `bm`; e.g. an international fund and the JioBlackRock index funds show "NIFTY 500 TRI"); 44 funds older than 3 years lose ratios because the pack withholds them (stale BSE series, a BSE 500 not in the source, no comparable benchmark); the 7 JioBlackRock Regular MASTER `prev_name` values point at Direct plans; one ELSS index fund is measured against NIFTY 500 - TRI by the pack.

## Owner's answers (17-Dec-2026, through the Moderator; D136)

A "Accept the dashes": the coverage override at the dry run's count if it equals the 364-key preview (it did).
B "Link all 10": the 10 spelling pairs as `risk_pack` pins in `tools/data/pins.json`. C the tab hint and the deck note
as worded in the page (the owner's corrected note of 17-Dec-2026).

## Asks to the Screener team (TASK-078)

- The BSE TRI benchmark series end before the cycle date (39 funds lose their ratios for that reason alone).
- UTI Nifty 50 Index Fund (Regular) is not in the pack.
- The JioBlackRock Regular plans have no Regular row (only the Direct plan), so 7 keys show dashes.
