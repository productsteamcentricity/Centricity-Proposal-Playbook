# Update log - TASK-091A: the monthly debt range tool (4-Dec-2026)

**Run:** 4-Dec-2026, branch `data/2026-12-task091a-debt-ranges` on `origin/main` `abdfd72`. Operator: Claude Code, chat OPS-05, Moderator MOD-04.
**No file of `site/` changes, so nothing changes for a client.** **Decisions:** D117, D121 point 6; D124 (the method and its 17 settings) is pending.
**Risk:** High (a tool that will write client-facing ranges). Contract v5, delta note v5.1.

**Released:** PR #90, merge `30a9cbe`, 4-Dec-2026; push run 47302562360 success; live 7 of 7; site stays S23. **Gate B:** GO WITH CONDITIONS; the conditions apply to the November `--apply` only. The owner approved it in advance on 3-Dec-2026 ("Young-fund step + tool").

## What was added
- `tools/debt_ytm_bands.js`: step 14b of the monthly order. It sets the indicative range of every debt mutual fund from the month's category average YTM,
  and the date of the footnote. Checks A to S stop the run. It always leaves a workbook for the owner.
- `tools/data/debt_ytm_map.json`: the 17 settings, the category map, the approved new funds, and `oneMonth`.
- `tools/test/debt_ytm_bands.test.js`; two cases in `tool_inputs.test.js`; the documents of the monthly process.

## The answer for November 2026 (D121 point 6)
Canara Robeco and Shriram did not update in the Regular monitor of 30-Nov. `oneMonth` names the YTM date (31-Oct-2026), the Direct monitor by its sha256 and
the ranges the owner was told. Check N stops when the file is another one, a fund has no row or two rows in it, the house did update, or a range
differs from what the owner was told. A fund's stored YTM is not changed: the answer is for the averages only.

## Trial on a copy of the page with the November bake (never on the real `site/`)

| Input | sha256 |
|---|---|
| Regular monitor, 30-Nov-2026 | `b07e4af6...` |
| Direct monitor, 30-Nov-2026 | `eef740a3...` |
| Regular monitor, 2-Nov-2026 (last month) | `b22f079f...` |
| Regular monitor, 30-Sep-2026 (the one before) | `a771af07...` |

| Category | Funds | Average YTM % | New range | Range today |
|---|---|---|---|---|
| Overnight | 38 | 5.7753 | 5.50-6.00 | 5.25-5.75 |
| Liquid | 42 | 7.0362 | 6.75-7.25 | 6.25-6.75 |
| Ultra Short Term | 26 | 7.7496 | 7.50-8.00 | 7.00-7.25 |
| Low Duration | 25 | 7.8996 | 7.75-8.25 | 7.25-7.50 |
| Money Market | 26 | 7.5815 | 7.25-7.75 | 6.75-7.00 |
| Short Term | 27 | 8.0319 | 7.75-8.25 | 7.25-7.50 |
| Banking and PSU | 20 | 7.8760 | 7.75-8.25 | 7.25-7.50 |
| Corporate Bond | 21 | 8.0448 | 7.75-8.25 | 7.50-7.75 |
| Dynamic Bond | 22 | 7.6895 | 7.50-8.00 | 7.50-7.75 |
| Floating Rate | 12 | 7.9367 | 7.75-8.25 | 7.50-7.75 |
| Credit Risk | 13 | 8.8685 | 8.50-9.00 | 7.75-8.25 |
| Medium Term | 13 | 8.4162 | 8.25-8.75 | 8.00-8.50 |
| Long Term | 11 | 7.7064 | 7.50-8.00 | 7.25-7.75 |
| Government Securities | 23 | 7.1183 | 6.75-7.25 | 6.75-7.25 |
| Index Funds - FI | 105 | 7.4975 | 7.25-7.75 | 7.00-7.50 |

- 488 funds, 460 ranges change (441 in `var IRR`, 19 in MASTER); the footnote stays "31st October 2026". All checks pass with the D121 answer.
- Close to a step: Banking and PSU is 0.001 above 7.875. Without the two houses it would be 7.8732, so 7.50-8.00; with their old figures 7.8485, also 7.50-8.00.
- The trial page had neither the four confirmed Zerodha pairs nor the 20 launches (two of them debt funds without a YTM), so the real run selects a few more funds.
- `--apply` on the copy: only `var IRR` and the range fields of MASTER differ, 0 unexpected records; a second run changes nothing; a forced failure at either
  file is restored (exit 3).

## Tests
- `npm test`: 15 of 15 files, 0 failures. `debt_ytm_bands.test.js` (new): 104 checks; `tool_inputs.test.js`: 50.
- 40 one-line breaks of the tool on a copy: all caught (two only after the test value was made sharper: "too few funds", "a saved-again copy").
- `verify_page`: the same output as the base. `site/` and `tools/lib/` are byte-identical to `abdfd72`.

## Reviews (Gate C)
**financial-data-reviewer (4-Dec-2026): OK, no wrong figure and no wrong mapping.** Recomputed straight from the two monitors with its own script: Low Duration (25 funds, 7.8996),
Banking and PSU (20, 7.8760), Government Securities (23, 7.1183) and Index Funds (105, 7.4975): number, average and range equal the tool's. The whole map agrees with D117; the ranges on the copy are decimals.
- Remark: an `oneMonth` answer of another date is only noted, not a stop. Kept: it is how the answer expires, and check S then stops on the houses themselves (there is a test).
- For D124: the setting `Q5_crisilFs` = `month` gives the CRISIL-IBX Financial Services index funds the month's Index range (7.25-7.75), not the fixed 7.00-7.50 of D117 point 5.

**Security:** a scripted scan of every added line (secrets, e-mail addresses, local paths, session ids, network calls): no finding. The test uses made-up funds and fund houses; no workbook is committed.

## Open
- D124: the owner sees the method and its 17 settings with the November pack; then the settings file gets the number. Until then `--apply` refuses a page in a repository.
- C126: the Regular plans of Canara Robeco and Shriram keep old YTM, maturity and duration figures.
- The five funds with target month December 2026 stop the December run (check H).
