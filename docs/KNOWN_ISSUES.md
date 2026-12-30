# Known issues

This is the single register of confirmed defects, risks and gaps that the owner (Centricity Products
team, GitHub account `productsteamcentricity`) inherited at handover on 16-Oct-2026. **Apart from C2
(the stale README, replaced by the transfer's docs), none of them was fixed during the transfer.** Fix
each one as its own task on a `fix/…` branch (D68), never inside a data refresh. The tool, page and
data fixes of 16–19-Oct-2026 (PRs #3–#15) and the small fixes of 21-Oct-2026 (PRs #19–#23)
closed or narrowed most A, C, R, E and F items; each item's
status and section say which PR and what is left. A29–A31, C41–C45, R9–R11 and E6–E16 were found on
28-Oct-2026 during the MOD-01 handover reconstruction (fact sheets checked against the code at
`2b2a397`, re-checked 30-Oct-2026); the same pass corrected several older entries, each correction
marked "corrected 28-Oct-2026" (C20, C40 and E5 carry a dated note instead). A32, E17 and R12 were
found on 2-Nov-2026 in the TASK-016 audit of the handover registers; C46 was found the same day in the
analysis of the MF Screener data pack (D86). C47 to C50 are the four new findings of EX-01's browser acceptance of 2-Nov-2026 (EX01-N1 to N4; the id mapping is MOD-02's and is INFERRED here). B10 and R13 were found on 9-Nov-2026 during the October preparation (a monitor's "As on" date is not its NAV date; a path over 400 characters stalled the OneDrive provider). Entries marked "effective at the merge" took effect when PR #35 merged (`ddd0304`, 9-Nov-2026 12:16 UTC).

**How to use this file**

- Before every monthly refresh, read the items whose *Next refresh* column says **Blocks** or
  **Affects** (summary table below).
- Issue IDs are a group letter and a number (A, B, C, R, E, F). `D<n>` always means a decision in
  `docs/DECISIONS.md`; the repository, security and hosting issues were numbered D1–D7 before
  16-Oct-2026 and are now R1–R7.
- New defect: add a row and a section, using the next free ID in its group. Fixed: set *Status* to
  `Closed <date> (<commit or PR>)`, keep the section and add one line saying what changed. Partly
  fixed: `Partly fixed <date> (<PR>)`, with a line saying what is left.
- Line numbers were checked on 16-Oct-2026 against the files as they were then (`site/`, `tools/`).
  The reorganisation commit `cd05c97` edited tool lines in place, so tool line numbers match the
  pre-move audit. For items fixed or partly fixed since, the evidence lines describe the code
  **before** the fix; the dated *Fixed* line gives the current state. Re-find a line with Grep before
  editing; never Read `site/index.html` whole.
- **[inference]** marks a claim that was reasoned from code, not tested.

**Severity:** **P1** data-integrity risk (wrong or misleading data could reach a client-facing page,
deck or workbook) · **P2** operational (a step can fail, be blocked or need manual care; or a latent
defect) · **P3** cosmetic or documentation only.

**Next refresh** means the Oct-2026 data cycle (as on 31-Oct-2026), including the PMS and Reckoner
catch-up (`docs/PRD.md` §11.3). **Blocks**: a step cannot be completed until the item is handled.
**Affects**: the step runs, but needs the workaround. **—**: not involved.

## Before the next refresh

1. Ask the desk for the missing inputs: the PMS performance file (B1), the October Reckoner deck
   (B2), analytics workbooks that include SIFs (B4), Fund Manager Data (B5, C15) and PMS & AIF
   Analytics (B6); and why four unmatured Debt ETFs are absent from the Sep-2026 Monitor (C19).
2. **Owner decision (answered 9-Nov-2026, D96: all 8 confirmed) before the next MF cycle's rename `--apply`:** with dates now read correctly
   (A6), `rename_schemes.js` finds 8 renames in the Sep-2026 (and Aug-2026) Monitor that it used to
   miss: HDFC Retirement Savings Fund-Hybrid-Debt Plan → HDFC Retirement Fund-Hybrid-Debt Plan; four
   Kotak overseas FoFs, Omni → Active; two Axis FoFs, Active → Omni; and Motilal Oswal Asset
   Allocation Passive FoF-Aggressive → Motilal Oswal Multi Asset Passive FoF. All 8 match on the exact
   inception date. The Motilal one looks suspicious (MASTER files it as Equity ETF, the Monitor lists
   it on its Hybrid sheet, and the name changes more than a rename usually does): confirm it with the
   owner. The handover export found no AMC notice. Its new name first appears on the 30-Jun Monitor,
   and the record has carried the 15-Jun-2026 figures since then, longer than the other seven. Its
   Conservative sister plan, with the same inception, kept its name. The owner confirmed all 8 on 9-Nov-2026 (D96, the Motilal Oswal pair included); none is applied yet: TASK-021 step 1 re-checks all eight pairs against that day's dry run, the Motilal Oswal pair first, and stops and asks if any pair differs. The new names sit on two of the four refresh-only Monitor sheets
   (`Solution Oriented,ETFs,FOFs` and `Hybrid`; C19, D80), so the bake lists these 8 rows as `not in
   MASTER` and leaves the old-name records with older figures. With the C19 parser fix, once a rename
   is approved and applied, the next bake refreshes that record by exact name (its class stays as
   MASTER has it: the refresh-only path never changes taxonomy). The list is also in
   `docs/update-log/2026-09_Sep-2026.md` (Run 2, corrected 19-Oct-2026).
3. A dry run that **exits 1 failed a gate**: stop and read the `GATE` lines. Exit 2 is a usage or
   input error (unknown flag, extra argument, bad `--as-on`, a duplicate input file, a missing source
   or a wrong `--html` path; the last two in every tool since PR #19); every tool except
   `verify_page.js` refuses an unknown flag or an extra argument (PR #15). Exit 0 still needs a read: count, `CHECK` and `WARN` lines
   never fail a run (A2, closed). Override flags (`--accept-drops`, `--allow-coverage-drop`,
   `--allow-shrink`, `--allow-layout-change`) are owner decisions.
4. Start from a clean git tree, snapshot the six deploy files into the main checkout's `backups/` (an
   absolute path), and keep OneDrive from syncing mid-run (R6). Writes are atomic now (A8) and a rename
   blocked by a sync is retried for about 6 s (PR #20), but a multi-file write is not one transaction. Run
   the refresh in its own worktree on a `data/<YYYY-MM>` branch (E7, fixed, effective at the merge: the skill and the
   process doc B1 say how); no `git checkout`, `git switch`, `git merge` or `git pull` in this folder
   (CLAUDE.md, "Project control"). (Added 28-Oct-2026; updated 9-Nov-2026.)
5. A Bond List run names its desk (`--desk Invictus` or `--desk OneDigital`); the tool refuses an
   ambiguous sheet (A1, closed).
6. If a PMS & AIF Analytics file arrives, record the look-through as-on the tool prints in the update
   log; it never changes the MF analytics date (A3, closed).
7. Reckoner cycle: the tool refuses a DROPPED list that mirrors NO MASTER MATCH, more than 5% of the
   list dropped, an emptied category, or a dropped fund still listed under a deck heading `GRID`
   does not map (A4, closed); `--accept-drops <n>` waives only the 5% and emptied-category gates,
   after the owner has read the DROPPED list. PMS alias and Reckoner pins are edited in
   `tools/data/pins.json` only, with the owner (A18). Decide the Mosaic and Motilal GIFT City items
   with the desk (C4, C5).
8. **Owner decision C20 answered 9-Nov-2026 (D94: clear the returns; not yet applied).** The C19 fix is complete: the parser (PR #17) and the
   September re-run (Run 3, PR #18, published 21-Oct-2026 on the owner's approval) give 214 of the
   215 stale funds their 30-Sep-2026 figures. The owner kept values from blank Monitor cells under the
   existing rule (D81) and held the JioBlackRock G-Sec record (C16) at its earlier values. The owner decided on 9-Nov-2026 (D94, "Yes, clear them") how to treat
   returns quoted for periods longer than a fund has existed (C20, 13 records): they are cleared;
   apply the decision to all 13 together and release the held record in the same change (TASK-023; with TASK-067, the since-inception bound in the MF bake, C43). Not yet applied on 17-Nov-2026: the `site/` data is unchanged since PR #26. **Applied 19-Nov-2026** by the October MF bake (`docs/update-log/2026-10_Oct-2026.md`, Run 2): 28 fields cleared on 14 records (the 13 C20 records and the C43 `si`), the G-Sec record released.
9. The bake (step 2) has new lines to read every month (C19, D80): `refresh-only rows not merged`,
   `WARN expected Monitor sheet missing or with no fund rows`, `CHECK MASTER MF/ETF funds on no sheet
   of this Monitor` (Sep-2026: 19 rows, no WARN, 42), and a FAIL gate for fund rows on unrecognised
   sheets. A new fund on a refresh-only sheet is added to MASTER by hand with the owner, never by the
   bake. What to do with each line: `tools/README.md` §6.
10. **From the outgoing owner's handover export (ingested 25-Oct-2026,
    `docs/update-log/2026-10-23_handover-export.md`):**
    - Owner decisions:
      - the PMS label (B1: 31-Jul data under "31st August 2026"; D95, 9-Nov-2026: PMS performance may come from the Reckoner, so the label changes with the data; DEC-OPEN-04 stays open until the first Reckoner-fed PMS update);
      - who builds NAV Data and Fund Risk Ratios from October (B8; this blocks the Oct-2026 Portfolio Matrix) (answered 2-Nov-2026, D86);
      - the held April monitor (B9);
      - the client items found in the export (R8, with compliance);
      - the Sortino definition (C35) (answered 9-Nov-2026: D92, the dashboard's Sortino from October with a note, for the Portfolio Matrix only);
      - the bond 3Y/5Y rule (C37);
      - the segregated side-pocket records (C39).
    - Desk requests: a current Exit Load & Expected IRR file (C24: 99 records have no band); the
      Reckoner label for the Motilal GIFT City fund (C5); the AMCs of Prism and of the Magnum Equity
      Ex-Top 100 SIF (C6, C38); the unit and period of the Select alpha (C23); and the Rf house rate
      (C11).
11. **From the MOD-01 handover reconstruction (28-Oct-2026):**
    - after the MF bake, scan `si` for outliers: the bake has no bound, and one ETF shows ~297,765%
      (C43, P1; decide with C20);
    - check by hand the two invariants that `verify_page.js` and CI do not enforce: the top-10 Direct
      Equity by market cap are "Large Cap", and `DATA_DATES.sif` is not "—" (A31);
    - after any change to a sibling, load the page and check the console for "override failed": a
      failing sibling does not fail `verify_page.js` or CI (A30);
    - do not ask the desk for Fund Risk Ratios (#12) or NAV Data (#17): they are not desk files (B8; E8
      fixed, effective at the merge), and from the October cycle they come from the MF dashboard's data pack (D86; the
      build is TASK-022);
    - the AIF step's benchmark refresh reaches no page: PMS/AIF benchmark rows stay static until the
      owner decides their source (C41).
12. E17 (the widened TASK-018 docs PR): when it has merged and local `main` has been advanced (an empty
    `git diff --stat origin/main -- CLAUDE.md .claude docs`), the ARC-01 condition on starting OPS or NB
    sub-chats lifts. A `/monthly-update` run and any tool `--apply` on the real `site/` still wait for
    TASK-017: the owner pins the OneDrive folder, the cloud-only `.git` files hydrate and the Moderator
    records the pass (CLAUDE.md "Project control"). The October MF cycle (about 13-17 Nov 2026) cannot
    start before that: owner action, well before 13-Nov. **Update 17-Nov-2026:** TASK-018 merged on 9-Nov-2026
    (PR #35, `ddd0304`; local `main` is advanced and the diff check above was empty on 17-Nov-2026) and TASK-017
    passed on 9-Nov-2026 (R13). Neither blocks the October cycle now: it waits for the owner's inputs (the Regular
    and SIF monitor re-exports as on 31-Oct-2026, B10; the answers on the Bond file; the four desk labels,
    DEC-OPEN-11; DEC-OPEN-33).
13. **Hybrid Solution Oriented funds (added 22-Nov-2026, D109).** 23 hybrid children's and retirement funds are not in the
    monthly Hybrid Analytics workbook. They were refreshed to 31-Oct-2026 from "Other Funds Analytics.xlsx" (update log 2026-10
    Run 5) and go stale again at the next monthly analytics run. Ask the desk for a Hybrid export that includes them, or repeat
    the step (`merge_analytics.js --hybrid` on a faithful re-cut of the existing keys, with both value checks).

## Summary

| ID | Title | Area | Sev | Status | Next refresh | Where |
|---|---|---|---|---|---|---|
| A1 | Bond List tool loads the first sheet and labels it Invictus | Tools: bonds | P1 | Closed 16-Oct-2026 (`d48620e`); more gates 19-Oct-2026 (PR #11) | — | `tools/merge_bond_list.js:66-92` |
| A2 | Eight tools exit 0 from a dry run when a gate failed | Tools | P2 | Closed 19-Oct-2026 (PRs #3, #7–#11) | — | every tool's `process.exit(fail ? 1 : 0)` |
| A3 | PMS/AIF look-through tool re-dates the MF analytics | Tools: PMS/AIF | P1 | Closed 16-Oct-2026 (`71fa58a`); hardened 19-Oct-2026 (PR #10) | — | `tools/merge_pms_aif_analytics.js:200-205` |
| A4 | Reckoner merge has no gate against dropped funds | Tools: Reckoner | P1 | Closed 16-Oct-2026 (`2ad7f61`); fourth gate 19-Oct-2026 (PR #10) | — | `tools/merge_reckoner.js:283-317` |
| A5 | Rename tool keeps orphan keys and loses earliest names | Tools: rename | P2 | Closed 19-Oct-2026 (PR #7; page lookup PR #12) | — | `tools/rename_schemes.js:225-281` |
| A6 | Excel dates read one day early on an IST machine | Tools + page | P2 | Closed 19-Oct-2026 (PRs #7, #8, #11, #12, #13, #14) | — (8 renames confirmed 9-Nov-2026, D96; applied 18-Nov-2026, October analytics run) | `tools/lib/dates.js`; `isoDay` in `site/index.html` |
| A7 | Two DIRECT_PERF builders; unchecked splice in `rebuild_directperf.js` | Tools: Direct | P2 | Partly fixed 19-Oct-2026 (PR #7); since TASK-091B the upload also leaves the since-inception figure of a plan under one year empty, the bake stores the absolute one | — | `tools/lib/direct_perf.js`; `REFRESH.parseMfMonitorDirect` in `site/index.html` |
| A8 | Writes are in place, non-atomic and without backup | Tools | P2 | Closed 19-Oct-2026 (PRs #3, #7–#11) | — | `tools/lib/blocklib.js:60-82` |
| A9 | Date labels spliced in unescaped, by first match | Tools | P2 | Closed 19-Oct-2026 (PRs #3, #7, #9, #10) | — | `tools/lib/blocklib.js:115-151` |
| A10 | Two tools find MASTER by physical line | Tools | P2 | Closed 19-Oct-2026 (PRs #8, #11) | — | `B.locate` in both tools |
| A11 | DE returns join deletes returns the file lacks | Tools: DE | P2 | Closed 19-Oct-2026 (PR #8) | — | `tools/merge_direct_equity_returns.js:189-205` |
| A12 | Expense tool: hard-coded sample fund, gate that cannot fail | Tools: expense | P2 | Closed 19-Oct-2026 (PR #8) | — | `tools/merge_expense_exitload.js:129-146` |
| A13 | Header assumed on row 1 (DE universe, fund managers) | Tools | P2 | Closed 19-Oct-2026 (PR #8) | — | `tools/merge_de_universe.js:50-69`; `tools/merge_fund_managers.js:51-73` |
| A14 | DE universe joins by name only; industry never written | Tools: DE | P2 | Partly fixed 30-Dec-2026 (TASK-120, PR #150): A listing under a renamed share's earlier name is listed and not added. The name-only join stays until the desk's file carries an ISIN. | **Affects** (name-only join) | `tools/merge_de_universe.js:115-122` |
| A15 | Risk-matrix name normaliser strips "(Debt)" and similar | Tools: risk | P2 | Closed 19-Oct-2026 (PR #9) | — | `tools/merge_risk_matrix.js` `baseName` |
| A16 | SIF Monitor merge can keep an old as-on date | Tools: SIF | P2 | Closed 19-Oct-2026 (PR #9) | — | `tools/merge_sif_monitor.js:27-49`, `:125-149` |
| A17 | Post-bake analytics tools: heuristic fill, weak gates, file picking | Tools: analytics | P2 | Closed 19-Oct-2026 (PR #7) | — | `tools/fill_variant_analytics.js:33-46`, `:136`; `tools/rekey_sif_analytics.js:142` |
| A18 | PMS/Reckoner pin maps duplicated and partly stale | Tools: PMS | P2 | Closed 19-Oct-2026 (PR #10) | **Affects** (pins still by hand) | `tools/data/pins.json` |
| A19 | AIF performance merge carries data forward silently | Tools: AIF | P2 | Partly fixed 30-Dec-2026 (TASK-120, PR #150): Slides are read in deck order. No as-on date is stored for AIFs (owner's decision). | **Affects** | `tools/merge_aif_performance.js:227-229` |
| A20 | `add_reckoner_funds.js`: hard-coded deck facts; re-adds a dropped GIFT City fund | Tools: Reckoner | P2 | Partly fixed 19-Oct-2026 (PR #10) | **Affects** (universe change only) | `tools/add_reckoner_funds.js:57-105`, `:150-161` |
| A21 | Slide tools' gates are weaker than documented | Tools: slides | P2 | Closed 19-Oct-2026 (PR #11) | — | `tools/update_market_slides.js:34`, `:82-104` |
| A22 | Python risk-matrix route unvalidated and unguarded | Tools: risk | P2 | Partly fixed 19-Oct-2026 (PR #9) | — | `tools/build_risk_matrix.py:21-49` |
| A23 | `verify_page.js` and the vm tools hide real errors | Verification | P2 | Closed 30-Dec-2026 (TASK-120, PR #150): The CDN exception is anchored to the start of the message, and a block below 95% of `BASELINE` fails. The baseline (24-Dec-2026) needs an edit only when a block really shrinks by 5%. Left: the lazy script pattern in `verify_page.js`. | — | `tools/verify_page.js:83-94` |
| A24 | Shared libraries: latent parsing hazards | `tools/lib` | P2 | Partly fixed 30-Dec-2026 (TASK-120, PR #150): Hexadecimal entities are decoded and `reck_parse.js` writes only to a `.json` file. Left: the `BENCH` pattern and `details()` reading only the first table. | — | `tools/lib/reck_parse.js:45-47`; `tools/lib/pptx.js:8-24` |
| A25 | Invisible characters that must survive any edit | Tools | P2 | Partly fixed 19-Oct-2026 (PRs #7, #9–#11, #15) | — | `.gitattributes` |
| A26 | One-off tools are not safe to re-run blindly | Tools | P3 | Closed 19-Oct-2026 (PR #11) | — | `tools/split_sif_add_mld.js`, `fold_duplicate_names.js`, `fold_index_funds.js` |
| A27 | Rehearsal harness cannot compare page-code changes | Tools: rehearsal | P3 | Closed 21-Oct-2026 (PR #23) | — | `tools/dev/rehearse.js` `--old-site` |
| A28 | `tools/lib/pptx.js` fails on some decks (data-descriptor entries; a truncated zip reads as 0 slides) | `tools/lib` | P3 | Closed 30-Dec-2026 (TASK-120, PR #150): Sizes come from the zip directory; an incomplete file is refused. December Reckoner: 982 parts byte-equal to the old reader. | — | `tools/lib/pptx.js:19-26` |
| A29 | Two PMS/AIF holdings parsers (the page's Section 7 upload and the look-through tool); whether they agree is unknown | Tools: PMS/AIF | P2 | Open (needs investigation) | — | `REFRESH.parsePMSHoldings`, `site/index.html:3824`; `tools/merge_pms_aif_analytics.js:95-140` |
| A30 | A sibling that fails is invisible to `verify_page.js` and CI (try/catch with `console.error` only) | Verification | P2 | Closed 30-Dec-2026 (TASK-120, PR #150): A `console.error` while the page loads now counts as a script error in `verify_page.js`, so CI fails on it. | **Affects** (check the console when a sibling changes) | sibling `try`/`catch`; `tools/verify_page.js:28-32`, `:90-96` |
| A31 | Two CLAUDE.md invariants (top-10 Direct Equity "Large Cap"; `DATA_DATES.sif` not "—") are not enforced by `verify_page.js` or CI | Verification | P2 | Closed 30-Dec-2026 (TASK-120, PR #150): `verify_page.js` fails when a top-10 Direct Equity by market cap is not "Large Cap" or `DATA_DATES.sif` has no year. | **Affects** (check both by hand) | `tools/verify_page.js:90-96`; `.github/workflows/pages.yml:47-61` |
| A32 | `tool_inputs.test.js` covers only part of the tool CLI contract | Verification | P3 | Closed 30-Dec-2026 (TASK-120, PR #150): Unknown flag, value flag without a value, stray word, missing `--html` and impossible `--as-on` are covered. | - | `tools/test/tool_inputs.test.js` |
| B1 | No PMS performance file transferred; PMS is 31-Jul-2026 data under a 31-Aug-2026 label (since 20-Nov-2026: 27 of 29 PMS as on 31-Oct under "31st October 2026"; Neo Yield Enhancer still shows its 31-Jul net row under that label, D108 item 6) | Inputs | P2 | Closed 30-Dec-2026 (the PMS figures are as on 30-Nov-2026 under that date, TASK-110) | **Blocks** PMS step | `site/index.html:1451` |
| B2 | Live Sep-2026 Reckoner deck not in the pack | Inputs | P2 | Closed 30-Dec-2026 (the December Reckoner is applied, TASK-110) | **Blocks** Reckoner and AIF steps until the owner decides | `monthly-updates/2026-08_Aug-2026/` |
| B3 | Sep market deck in the pack is the superseded first issue | Inputs | P2 | Closed 25-Oct-2026 (handover export: final issue filed) | — | `monthly-updates/2026-09_Sep-2026/` |
| B4 | Sep analytics workbooks carry no SIF holdings | Inputs | P2 | Open (desk) | **Affects** | `monthly-updates/2026-09_Sep-2026/Analytics/` |
| B5 | Fund-manager data stops at 31-Aug-2026 | Inputs | P2 | Open (desk) | **Affects** | `monthly-updates/2026-08_Aug-2026/` |
| B6 | PMS/AIF look-through stops at 31-Jul-2026 | Inputs | P2 | Open (desk) | **Affects** | `monthly-updates/2026-07_Jul-2026/Analytics/` |
| B7 | Periodic inputs missing from the pack | Inputs | P3 | Partly fixed 25-Oct-2026 (handover export: 06-Aug Bond List filed); rest open (desk) | — | `monthly-updates/` |
| B8 | NAV Data (#17) and Fund Risk Ratios (#12) were made in-house; nobody builds them now | Inputs | P1 | Open (bridge built 17-Dec-2026, TASK-022, D136: #12 is now made from the MF Screener pack; closes after one verified monthly pack) | No longer blocks (the matrix is fed from the data pack since 17-Dec-2026) | `docs/INPUT_FILES.md` #12, #12a, #17; export `_nav_risk_toolchain/` |
| B9 | April folder holds a mid-May monitor; a true 30-Apr monitor is held | Inputs | P3 | Open (owner decision) | — | `monthly-updates/2026-04_Apr-2026/` |
| B10 | A monitor's "As on" cell is not its NAV date: test the real NAV date of the Regular, Direct and SIF monitors before every bake | Inputs | P2 | Partly fixed 30-Dec-2026 (TASK-120, PR #150): For the Regular and Direct mutual fund files the bake proves the NAV date from the file's own figures and stops a date that is not the label's. For a SIF file the tool only compares it with the date printed in the workbook. | **Affects** (test before the bake) | `docs/MONTHLY_UPDATE_PROCESS.md` stop list (proposed); D91 |
| C1 | Siblings 3–5 not folded into the page (six-file deploy) | Architecture | P2 | Open | — | `site/index.html:5525-5527` (was `:5083-5085`; corrected 28-Oct-2026) |
| C2 | README stale | Docs | — | Closed 16-Oct-2026 | — | `docs/archive/README_original_2026-05.md` |
| C3 | Risk stats flagged unreliable by the source are shown as normal | UI/data | P1 | Closed 19-Oct-2026 (PRs #9, #12, #13) | — | `tools/merge_risk_matrix.js:129-136`; `H.riskFlagged` |
| C4 | Mosaic Multiyield Series I keeps a Select badge | Data | P2 | Closed 30-Dec-2026 (D102) | **Affects** | `CENTRICITY_SELECT` |
| C5 | Motilal Oswal Gift City India Equity Fund – Inbound: very likely our existing record under a new deck label | Data | P2 | Closed 30-Dec-2026 (D101) | **Affects** | `tools/data/pins.json`; `CENTRICITY_SELECT` |
| C6 | Prism Hybrid Long-Short Fund has no AMC prefix | Data | P3 | Open | — | `site/Centricity_SIF_Refresh.js` |
| C7 | 360 ONE Balanced Hybrid Fund not in MASTER | Data | P3 | Open (upstream) | — | — |
| C8 | Five SIFs have no look-through (PRD list corrected) | Data | P2 | Open (desk) | **Affects** | analytics stores |
| C9 | Debt rating chart covered only the top 20 holdings | UI | — | Closed 14-Oct-2026 (`862e40b`) | — | — |
| C10 | `RISK_MATRIX` has no `c`; `RISK_MATRIX_BENCH_SD` stale | Data | P3 | Open | — | `site/index.html:5533-5536` (was `:5091-5094`; corrected 28-Oct-2026) |
| C11 | Rf = 4.5% to re-confirm with the desk; it drives the live risk matrix | Data | P2 | Open (desk) | — | export `_nav_risk_toolchain/navwork/Metrics.cs:27`; `tools/build_risk_matrix.py:28` |
| C12 | Dead code kept for parity (`parseAnalytics` is not dead) | Code | P3 | Accepted | — | `site/index.html:7145-7146`, `:7246-7294` (was `:6700`, `:6796-6807`; corrected 28-Oct-2026) |
| C13 | Cosmetic UI inconsistencies kept for parity | UI | P3 | Closed 19-Oct-2026 (PR #12), frozen-pane classes kept | — | `site/index.html` Master Editor heading; tab `num` 6.1–6.9 |
| C14 | Shared links drop funds renamed since the link was made | UI | P2 | Closed 19-Oct-2026 (PR #12) | — | `hashPick` in `site/index.html` |
| C15 | Fund-manager roster overwritten by the Sep bake | Data | P2 | Open (desk) | **Affects** | MASTER `fund_mgr`; `tools/merge_fund_managers.js` |
| C16 | JioBlackRock Nifty 8-13 yr G-Sec Index Fund: the Regular record carries the Direct plan's inception | Data | P3 | Fixed 19-Nov-2026 by the October MF bake (update log 2026-10 Run 2): the hold is released and the inception is 2026-08-17 from the Regular monitor; `prev_name` still names the Direct plan (harmless) | — | MASTER `inception`, `prev_name`; Sep-2026 Monitor |
| C17 | Risk-flag footnote overlaps a long Portfolio Matrix slide | UI | P3 | Closed 21-Oct-2026 (PR #21) | — | `planTable` / `footerBlock` in `buildDeck`, `site/index.html` (corrected 28-Oct-2026: `NOTE_Y` and `mk` were removed by PR #26) |
| C18 | Select popover ratios are never marked unreliable | UI | P3 | Closed 21-Oct-2026 (PR #22) | — | `CentricitySelectPopover`, `site/index.html` |
| C19 | 215 funds on four unmapped Monitor sheets carry pre-September performance | Data | P1 | Fixed: code 19-Oct-2026 (PR #17), data 21-Oct-2026 (PR #18, 214 funds; 1 held for C20) | **Affects** (read the new bake lines) | `REFRESH_ONLY_SHEETS`, `site/index.html:3248-3250`, `:3420-3426`; `tools/bake_month.js:152-169`, `:212-220` |
| C20 | JioBlackRock Regular records show Direct-plan returns from before their launch | Data | P1 | Fixed 19-Nov-2026 by the October MF bake (TASK-021 part B + TASK-023; update log 2026-10 Run 2): the young-fund rule cleared 27 fields on the 13 records, so the page shows the band mid-point * at 1Y/3Y/5Y and "-" at 3M/6M; the G-Sec hold is released | — | MASTER returns; non-null merge `site/index.html:3437-3438` |
| C21 | Taxonomy oddities on the Monitor's ETF and FoF sheets. **Update 22-Nov-2026 (Other Funds Analytics, D109):** Mirae Asset Hang Seng TECH ETF and Nippon India ETF Hang Seng BeES are filed Debt / ETF in MASTER but hold equity (100% / 99.8%); as a debt look-through their stocks would get the parser's default "AAA & Equiv" rating, so they were left out of that run. Reclassification is a separate item. **Partly fixed 23-Nov-2026 (D110; update log 2026-10 Run 6):** part (a) done: the two ETFs and Mirae Asset Hang Seng TECH ETF FoF-Reg(G) are filed Global Funds / Mutual Funds / International. Part (b), the 27 records' stale debt stats, stays open | Data | P3 | Partly fixed | — | `SHEET_MAP['Debt Oriented']`, `site/index.html:3198`; MASTER |
| C22 | A long Portfolio Matrix slide without a flagged fund runs past its notes and the slide | UI | P3 | Closed 22-Oct-2026 (PR #26, D82) | — | `planTable` in `buildDeck`, `site/index.html` |
| C23 | Select popover Alpha shown 100 times too large (source-confirmed) | UI/data | P2 | Open (desk: confirm the period) | — | `fmtPctRaw(info.alpha)` in `CentricitySelectPopover`; `CENTRICITY_SELECT[].alpha` |
| C24 | Headline weighted IRR counts instruments with no IRR band as 0% (Direct Equity and 99 MF/ETF/SIF records; since TASK-088, D113, only the 2 UTI segregated portfolios besides Direct Equity) | UI/data | P2 | Closed 30-Dec-2026 (TASK-125: one rule everywhere, D147) | — | `computeKPIs`, `site/index.html:1609-1626`; `ProposalTab` `:7435` (corrected 28-Oct-2026) |
| C25 | Debt Analytics fund picker and its hint disagree | UI | P3 | Open | — | Debt Analytics picker |
| C26 | Centricity Select popover gaps (empty HDFC FoF entry; PMS popover dates differ) | Data | P3 | Open (desk) | — | `CENTRICITY_SELECT` |
| C27 | BHARAT Bond FoF Apr-2030: Direct figures equal Regular | Data | P3 | Open (desk) | — | `DIRECT_PERF` |
| C28 | Expected returns are stored as track record (bond yields, AIF/PMS band mid-points) | Data | P2 | Partly fixed 3-Dec-2026 (TASK-093): the fund performance tables show a dash for a mid-point; bonds, fixed deposits and two funds wait for the owner. Marked `*` in the deck since 22-Oct-2026 (PR #26, D83) | — | MASTER r1y/r3y/r5y; `tools/merge_bond_list.js:198`; `tools/add_reckoner_funds.js:197`; `H.isExpectedReturn` |
| C29 | Performance buckets are defined three times and disagree on Debt PMS | Code | P3 | Open: the three definitions; the disagreement ended with TASK-094 (screen and Excel "PMS", deck "PMS - Debt") | — | `bucketOf` (screen), `bof` (Excel), `buildDeck` (PowerPoint) in `site/index.html` |
| C30 | The screen's Performance tab dates PMS/AIF figures with the MF date | UI | P3 | Closed 4-Dec-2026 (TASK-094: the tables of PMS, AIF and listed shares carry their own date on screen, in Excel and in the deck, `window.perfDateOf`; every PMS, also a debt PMS, is in the PMS table; the index rows of an unlisted share under "Other" carry the date in their name, `pmsBenchmarkPerfFor`) | — | `PerformanceTab` `asOn`, `site/index.html` |
| C31 | AMC name falls back to the scheme name's first word for 354 MF/ETF records | Data | P3 | Open | — | `window.getAMC`, `site/index.html:1427` |
| C32 | Debt look-through: an issuer's bucket is set by the first instrument seen; an unrated bond would default to "AAA & Equiv" | UI/data | P3 | Open | — | `H.aggDebtScoped`, `site/index.html` |
| C33 | Commodity ETFs carry a market-cap split of about 100% "Others" | Data | P3 | Open (desk) | — | MASTER `mcap_other` |
| C34 | Disclaimer slide image: text block in the top half, header line in another colour | UI | P3 | Open (desk: source slide, B7) | — | `EXTRA_SLIDES.disclaimer`; `tools/update_closing_slides.js` |
| C35 | Sortino has two definitions: June workbook semi-deviation, Aug/Sep textbook (never approved) | Data | P2 | Open (answered 9-Nov-2026, D92: the dashboard's Sortino, with a note; in force 17-Dec-2026, TASK-022) | **Affects** the risk table (not comparable with Aug-Sep 2026) | export `Metrics.cs:168-174`; `tools/build_risk_matrix.py:117-118` |
| C36 | Select popover ratios are May-2026 values and carry no date | UI/data | P3 | Open (owner) | — | `CENTRICITY_SELECT[].sharpe/sortino/beta/sd/alpha` |
| C37 | Bonds store the top of the IRR band as 1Y/3Y/5Y; the owner asked for the band average (20-May) | Data | P2 | Open (owner decision) | — | `tools/merge_bond_list.js:198`; MASTER OneDigital bonds |
| C38 | The "SBI" AMC of the Magnum Equity Ex-Top 100 SIF was inferred, not sourced | Data | P3 | Closed 30-Dec-2026 (D101) | — | `site/Centricity_SIF_Refresh.js` |
| C39 | Four segregated side-pocket records are live and pickable; two UTI rows pass the parser's skip | Data | P3 | Open (owner) | — | MASTER; `site/index.html:3347`, `:3415` segregated skip (two places; corrected 28-Oct-2026) |
| C40 | `rename_schemes.js` "new to MASTER" counts rows the bake never adds | Tools | P3 | Closed 30-Dec-2026 (TASK-120, PR #150): The count line says that not every new row is added. | — | `tools/rename_schemes.js` (count line) |
| C41 | PMS/AIF benchmark rows (screen, Excel, deck) show static values held since 20-May-2026; the monthly `PMS_PERFORMANCE.benchmarks` is never read | UI/data | P2 | Closed 3-Dec-2026 (TASK-093, PR #83; D121): the rows read `PMS_PERFORMANCE.benchmarks` | - | `pmsBenchmarkPerfFor` |
| C42 | 12 RISK_MATRIX keys name rows the SIF sibling removes at load; no effective SIF has a risk row | Data | P2 | Open | **Affects** the next risk build (B8) | `tools/merge_risk_matrix.js:141-143`; `site/Centricity_SIF_Refresh.js:27-54` |
| C43 | `UTI BSE India Sector Leaders ETF` shows a since-inception return of ~297,765% (`si` 2977.646); the MF bake has no `si` bound | Data | P1 | Fixed 19-Nov-2026 by the October MF bake (update log 2026-10 Run 2): `si` 13.790453 cleared (bound D103); the bake's gate "returns within +-300%" passes | — | MASTER `si`; `tools/bake_month.js:194-228`; readers `site/index.html:4063-4072`, `:5151-5154`, `:7844` |
| C44 | Construct and Net Asset Allocation slides draw their tables with `slide.addTable` at fixed positions, not `drawTable` | UI | P3 | Open | — | `buildDeck`, `site/index.html:4720-4773`, `:4784-4825` |
| C45 | Analytics `listTable` tables (Top Underlying Holdings, Top Issuers) draw only their first page | UI | P2 | Open (latent) | — | `buildDeck`, `site/index.html:5055-5057`, `:5102-5104` |
| C46 | Portfolio Matrix definitions change from October when the MF Screener pack becomes the source | Data | P2 | Open (live 17-Dec-2026, TASK-022, D136, PR #129: table as on 15-Oct-2026; withheld from the page from 18-Dec-2026 until the next pack, TASK-111, D137; closes after one verified monthly pack; Screener asks open) | **Affects** the October risk table | `tools/merge_risk_matrix.js`; `RISK_MATRIX` block in `site/index.html` |
| C47 | Overlap Matrix image: the legend is cut off at the right edge for 2, 3 and 4 funds (EX-01 N1; id mapping INFERRED) | UI | P3 | Open | - | `H.buildOverlapPng` in `site/index.html` |
| C48 | Excel export has no number formats and no cached formula values (EX-01 N2) | UI | P3 | Open | - | `exportXlsx` in `site/index.html` |
| C49 | Net Asset Allocation counts every "Global Funds" record as equity, including a GIFT City G-Sec feeder, and REIT/InvIT as direct equity (EX-01 N3). The risk profile (`computeRiskProfile`) leaves REIT/InvIT out of equity, so a proposal wholly in NHIT or the Nippon REIT PMS is "Conservative" and 100% equity at once (Gate B of TASK-118) | UI/data | P3 | Open (owner rule) | - | Net Asset Allocation slide, `buildDeck` in `site/index.html` |
| C50 | Watch item: one unexplained, unreproduced misrouting of a Direct monitor file through the Regular parser in the Data Refresh upload (EX-01 N4) | UI | P3 | Open (watch; not reproduced in 4 further runs) | - | Section 7 upload, `REFRESH` in `site/index.html` |
| C51 | The young-fund rule (D94) for period returns runs only in the monthly bake: the page's Section 7 uploader does not apply it. (The since-inception part is fixed in TASK-091B: uploads, SIF, PMS and AIF follow D116 and D123) | Data | P2 | Open (TASK-039 must not start meanwhile) | - | `REFRESH.parseMfMonitor` / `parseMfMonitorDirect` in `site/index.html`; `tools/lib/fund_life.js`; SIF sibling, PMS/AIF tools |
| C52 | 17 Zerodha funds keep September analytics: the October workbooks spell them "Zerodha CASE ..." | Data | P2 | Closed 30-Dec-2026 (the renamed Zerodha funds match the November holdings files) | - | `tools/merge_analytics.js`, `REFRESH.parseAnalytics`, EQUITY/HYBRID/DEBT_ANALYTICS |
| C53 | Kotak Corporate Bond Fund(G) carries an older equity look-through entry | Data | P3 | Open | - | EQUITY_ANALYTICS |
| C54 | The owner's Select keep list lives in `merge_reckoner.js` `NARRATIVE` and blocks those drops every month until removed | Tools | P3 | Open (by design, D102) | **Affects** the Reckoner step | `tools/merge_reckoner.js` NARRATIVE |
| C55 | `NARRATIVE` was not refreshed from the October 2026 deck index (owner's waiver, D104): Vivriti Diversified Bond Fund III, PROMAFT Partners Fund I (Cat II AIF), ICICI Prudential PIPE Fund (Cat III AIF), Gift City list differences. **Update 20-Nov-2026 (November 2026 deck, D108):** Campus Fund III removed from NARRATIVE (no longer in the deck, item 4); Maverick Simulation Solutions (new unlisted equity) not added (item 5); the index also no longer lists Bandhan India Small Cap Fund (IFSC) - Inbound, which is in neither MASTER nor Select. **Update 23-Nov-2026 (D113, TASK-088):** Vivriti Diversified Bond Fund III, PROMAFT Partners Fund I, ICICI Prudential PIPE Fund (the Cat III AIF, separate from the ICICI Pru PIPE Strategy PMS), Maverick Simulation Solutions, API Holdings (PharmEasy) and two GIFT City funds (JioBlackRock Advantage World Equity, Aditya Birla Emerging Market Equity; also in NEW_GIFT) are now MASTER records with peer bands; no Select entry and no NARRATIVE yet | Data | P3 | Open (owner, D104, D108) | - | `tools/merge_reckoner.js` NARRATIVE |
| C56 | Stored MASTER IRR bands differ from the IRR sibling's runtime bands for some records; `add_reckoner_funds.js` peerBand reads MASTER | Data | P3 | Open | — | `site/Centricity_IRR_Offshore.js` `var IRR`; MASTER |
| C57 | Later runs can undo October's PMS/AIF data: a vendor `merge_pms_performance.js` run drops the 4 Reckoner-only keys; `merge_aif_performance.js` drops Karma's row and never sets `DATA_DATES.pms`. **Recurred 20-Nov-2026 (November 2026 Reckoner run):** step 15 again dropped Karma Jasmine's row (`--accept-missing 2`, with Alchemy Long Term Ventures), and the PMS rows, Karma's row and the label again needed the one-off script; every monthly run needs this until TASK-082. Since 30-Dec-2026 also Nippon REITs & InvITs Income Portfolio (TASK-119) | Tools | P2 | Partly fixed 30-Dec-2026 (TASK-120, PR #150): Losses are named one by one; the hand-entered row is carried over UNCHANGED with a warning, so its figures must be updated by hand in the same month. The four Reckoner-only keys, Karma Capital Jasmine (needs `--accept-missing` when the deck does not list it) and the PMS/AIF date stay with TASK-082. | **Affects** the next PMS/AIF run | `PMS_PERFORMANCE`; `tools/merge_pms_performance.js`, `tools/merge_aif_performance.js` |
| C58 | The vendor's SageOne Core Portfolio row was frozen at about 30-Nov-2023 and was live until the October 2026 Reckoner run | Data | P3 | Fixed 19-Nov-2026 (deck 30-Sep row); watch the next vendor run | — | `PMS_PERFORMANCE.pms` "SageOne - Core Portfolio" |
| C70 | Alchemy Long Term Ventures Fund keeps `aum` 630 and a market-cap split (0 / 0 / 0.513 / 0.342, 85.5%) in MASTER, from the AIF row removed on 20-Nov-2026 (it left the November 2026 deck); nothing refreshes them now. Its returns were nulled (D105); whether AUM and the split are blanked too is the owner's call | Data | P3 | Closed 23-Nov-2026 (D110; update log 2026-10 Run 6): `aum` and `mcap_*` set to null | - | MASTER `aum`, `mcap_*` |
| C72 | `H.fofUnderlyingName` (fuzzy token match, `site/index.html` ~L2039-2069) resolves several FoFs to unrelated funds: Aditya Birla SL Dynamic Asset Allocation / Aggressive Hybrid / Conservative Hybrid / Multi-Asset Omni FoFs, Global Excellence Equity FoF and US Treasury 1-3 Year Bonds ETFs Passive FOF all resolve to "Aditya Birla SL Nifty 50 ETF"; BHARAT Bond ETF FOF - April 2033 resolves to an SDL index fund. When such a FoF is selected, the look-through can show another fund's holdings (found in the Other Funds Analytics preparation, 21-Nov-2026). 68 of the 132 FoFs that resolved were wrong; 36 of them sat inside a look-through scope | Page (code) | P2 | Closed 23-Nov-2026 (TASK-086, D110, D111; update log `2026-11-23_task-086-lookthrough-fixes.md`): strict matching (same asset class, same AMC word, every candidate token in the FoF name, at least 2 tokens, a tie returns null, letters split from digits) plus 5 owner pins in `H.FOF_UNDERLYING`; 67 FoFs resolve, 34 in a look-through scope; the others show "Not included" | - | `H.fofUnderlyingName`, `H.FOF_UNDERLYING`, `H.holdingsLookupName` |
| C73 | `H.netAllocation` splits a hybrid fund into equity (`H.equityFraction`, the `eq_mcap` sum) and debt (the whole remainder), so the fund's cash and other assets are counted as debt in the client-facing asset-allocation split; the code comment calls the remainder "debt/cash", but the bucket is labelled debt (e.g. HDFC Children's Fund shows debt 29.04 against `db_total` 25.68). Predates the Other Funds Analytics run (found in its browser check, 22-Nov-2026) | Page (code) | P2 | Closed 30-Dec-2026 (TASK-127, D149: equity, debt, cash and other are separate) | **Affects** client-facing allocation split | `site/index.html` `H.netAllocation` (~L2694-2707), `H.equityFraction` (~L2677-2690) |
| C74 | The equity look-through top-20 (`H.aggEquityScoped`) sums every `EQUITY_ANALYTICS` stocks row with no cash or non-stock filter, so rows such as "Tri-Party Repo (TREPS)", "Net Current Asset" and "Cash & Cash Equivalent" can appear as stocks (e.g. HDFC Large Cap Fund, TREPS 3.48%); the Overlap Matrix already filters the same rows (`_CASH_RE`, `_NONSTOCK_RE`). Predates the Other Funds Analytics run (found in its browser check, 22-Nov-2026) | Page (code) | P2 | Closed 23-Nov-2026 (TASK-086, D110, D111; update log `2026-11-23_task-086-lookthrough-fixes.md`): one predicate `H.isNonStockName` (the Overlap Matrix's three patterns plus "Others", "Other Derivaties", state SDLs and money-market fund units) filters the stock list of `H.aggEquityScoped` and the Overlap Matrix; m-cap, sector and exposure shares unchanged; liquid-fund units stay (C85) | - | `site/index.html` `H.isNonStockName`, `H.aggEquityScoped`, `computeOverlap` |
| C75 | `site/Centricity_PMS_AIF_Terms.js` (exit load and expected range for new PMS/AIF additions through the Section 7 upload) carries older ranges than the IRR sibling for 17 of 54 shared funds, all 1-5 pp higher (e.g. Alchemy Long Term Ventures Fund 20-22% against the current 17-19%); a new upload would get the old range | Data (sibling) | P3 | Closed 30-Dec-2026 (the 50 funds on the page carry its own range and exit load; TASK-121, PR #148; `sif_direct.test.js` compares them) | - | `window.PMS_AIF_TERMS` |
| C76 | `_HYB_EQ_FALLBACK` gives a hybrid fund without analytics a fixed equity split by sub-category (e.g. 50/50) in the net asset allocation, a fabricated figure against D37. Most visible on the 24 "Income Plus Arbitrage" funds of funds (four in Centricity Select): shown as 50% equity although they hold debt and arbitrage funds (Gate B of TASK-126) | Page (code) | P2 | Open (owner: the rule for these 24 first) | - | `H.equityFraction` |
| C77 | Arbitrage and equity-savings funds read as 60-89% equity in the net asset allocation (`eq_total` is the gross long position; the holdings data carries no futures hedge), while the PRD's own fallback counts arbitrage as 0% equity | Page / data rule | P2 | Closed 30-Dec-2026 (TASK-126 and TASK-127, D148 and D149); funds without disclosed hedges: C171 | **Affects** client-facing net allocation | `H.equityFraction`, `H.netAllocation`; HYBRID_ANALYTICS |
| C78 | Navi Nifty REITs & Realty Index Fund shows a 60.59% "Cash & Cash Equivalent" row in EQUITY_ANALYTICS, implausible for a REIT index fund (possibly REIT units labelled as cash); check against the analytics source before the C74 filter. **Update 23-Nov-2026 (TASK-086):** the C74 filter now drops the row from the top-20 stock list; the m-cap "Others" and sector "Others" 60.59% remain | Data | P3 | Closed 30-Dec-2026 (gone from the November holdings) | - | EQUITY_ANALYTICS |
| C79 | The deck's equity analytics slide and Excel sheet 9 do not list the funds left out of the equity look-through (no holdings data); the screen and the debt slide do ("Not included"). After TASK-086, 34 FoFs that borrowed another fund's holdings sit out, so they vanish silently from those two outputs. The screen has the same gap when a tab has no exposure at all: the Equity and Debt tabs return early with "No equity / debt exposure in the current selection" before the "Not included" note, so a proposal whose only fund there sits out does not name it (found in the TASK-086 browser check, 23-Nov-2026) | Page (exports, UI) | P3 | Open (D111: a separate item; the owner sees a sample deck first) | **Affects** client-facing deck, Excel and screen | `buildDeck` equity analytics slide (~L5050), Excel sheet 9 (~L4165), `EquityTab` / `DebtTab` early returns (~L8196, ~L8320) |
| C80 | `_CASH_RE` matches its words as prefixes with no word end, so "repo" also matches "Repono Ltd." (a Direct Equity record); no fund holds it today. Adding `\b` would also stop dropping "Clearing Corporation Of India Ltd."; a targeted `repo\b` is the fix if wanted | Page (code) | P3 | Open (latent) | - | `_CASH_RE` (~L1809) |
| C81 | MASTER holds both "Quantum Gold Fund ETF" and "Quantum Gold ETF" (identical tokens; possibly one ETF under two spellings). The strict FoF rule returns null for "Quantum Gold ETF FOF" because of the tie (commodity: outside the look-through). November 2026: the same holds for "Quantum Gold Saving Fund-Reg(G)" and "Quantum Gold ETF FOF-Reg(G)". Both pairs have the same launch date (22-Feb-2008, 19-May-2011); only the second names are in the monitor. The old records show a dash since the November refresh (D125); the owner decides whether they are removed | Data | P3 | Closed 6-Dec-2026 (D126, TASK-096): both old records removed from MASTER and `var IRR`; the 31-May-2026 monitor still lists them under the old names, with the AUM the old records held, and every monitor from 30-Jun-2026 only the new names | - | MASTER |
| C82 | Motilal Oswal 5 Year G-Sec FoF: its underlying ETF is not in MASTER, so it can neither match nor be pinned and stays out of the look-through | Data | P3 | Open | - | MASTER |
| C83 | `H.aggEquityScoped` and `H.aggDebtScoped` repeat `H.holdingsLookupName`'s FoF lookup inline (two copies of one rule; they agree today) | Page (code) | P3 | Open (fold later) | - | `aggEquityScoped` (~L2353), `aggDebtScoped` (~L2438) |
| C84 | Withdrawn 23-Nov-2026: duplicate of C78 (allocated in error by MOD-03) | - | - | SUPERSEDED -> C78 | - | - |
| C85 | Non-stock rows that neither the C74 filter nor D111 removes stay in the equity top-20 and the Overlap Matrix: liquid-fund units (owner choice, D111: "money-market only"); units of other equity or debt schemes (e.g. index funds, debt funds, overseas funds); issuer-named NCDs (e.g. "Larsen & Toubro Ltd. SR-4 8.00% (23-Apr-2030)", REIT NCD series); REIT / InvIT units; foreign and gold ETFs; preference shares; rights entitlements | Data / page rule | P3 | Open (owner disclosure item) | **Affects** client-facing top-20 | `H.isNonStockName` |
| C86 | FoF and ETF records look labelled the other way round: the BHARAT Bond FoFs are "ETF / Debt ETF" and the BHARAT Bond ETFs are "Mutual Fund / Gilt" (why they need pins, C72) | Data | P3 | Open | - | MASTER `product_class`, `sub_category` |
| C87 | The BHARAT Bond ETFs carry the sub-category "Gilt" although they hold about 90% PSU AAA bonds | Data | P3 | Open | - | MASTER `sub_category` |
| C88 | `H.FOF_UNDERLYING` pins are keyed by MASTER name: a rename of a pin key or target (`rename_schemes.js`) breaks the pin silently in the page. `tools/test/lookthrough.test.js` fails with the remedy (the refresh is no longer routine; the owner approves a pin update in a code PR); a pin-hit report in `rename_schemes.js` is a later tool change | Page (code) / tools | P3 | Open | **Affects** the next rename of a pinned fund | `H.FOF_UNDERLYING`; `tools/rename_schemes.js` |
| C89 | Class consistency of rate-tracking and G-Sec blend index funds: the 17 "Nifty 1D Rate Liquid" ETFs are filed Debt / Mutual Fund / Gilt at 9-11% although they track an overnight rate (a liquid-type fund would sit with Liquid at 5.25-5.75%); UTI Nifty 1D Rate Liquid ETF got the same 9-11% in TASK-088 for consistency (D113). The G-Sec blend index funds differ too: HDFC Nifty LargeMidcap250 Plus 8-13 yr G-Sec 70:30 is Hybrid / Equity Savings 9-11% (D113, like its Edelweiss twin), the Zerodha 70:30 is Debt / ETF / Debt ETF 6-7.5%, the Mirae Nifty200 Momentum 30 Plus G-Sec 75:25 Index Fund is Equity / Index Fund 11-13% and its 50:50 ETF Debt / Gilt 9-11%. HDFC 70:30 also has only a DEBT_ANALYTICS record (equity about 74% in its mix) and no hybrid one, so `H.equityFraction` falls back to 0.35 (Equity Savings) and `H.aggDebtScoped` skips it while its debt chip shows (financial review, TASK-088, N1); a hybrid record in the next analytics run fixes it. **Update 26-Nov-2026 (D117, TASK-090):** the bands are settled by the category rule: the 20 overnight-rate ETFs take Overnight 5.25-5.75% by name, the Gilt-filed G-Sec and BHARAT Bond ETFs take Index Funds - Fixed Income 7.00-7.50%; their class labels are unchanged (still Gilt / Low Duration), so the monthly tool (TASK-091A) keeps a name rule for them. The two blends were left as they are | Data | P3 | Open (owner: one class and band per kind; the bands are settled) | **Affects** the expected figures of about 21 records | MASTER `asset_class` / `product_class` / `sub_category`; `var IRR` |
| C90 | `parseSif` (SIF sibling) matches a monitor row to a record by unique substring, so a category heading row ("Sector Rotation long short Fund" in the 2-Nov SIF Monitor) matches the qSIF Sector Rotation record. Harmless today: heading rows are empty and only non-null values are written. **Watch item (D113):** Titanium's `sif_raw` ("Titanium Active Asset Allocator Long-Short Fund-Reg(G)") is inferred from its peers; at the first SIF Monitor that lists Tata Titanium Active Asset Allocator, check that it matched the existing record and was not added a second time | Sibling (code) | P3 | Closed 30-Dec-2026 (TASK-121, PR #148: a row without figures matches no SIF; Titanium matched its own record in the 15-Dec file) | **Affects** the next SIF Monitor run | `site/Centricity_SIF_Refresh.js` `parseSif`, `_normSif`; `tools/merge_sif_monitor.js` |
| C71 | 12 AIF records (InCred Growth Partners II, 360 ONE Early-Stage I, Campus Fund III, Singularity FoF II, ValueQuest SCALE II, Bharat Value IV, Vivriti STD, UTI SD IV, Neo SCO II/IIA, Neo Infra II, InCred CO III, Sundaram PCO I) store r1y = r3y = r5y at the mid-point of an older stored band, not of the IRR sibling band the page applies; the page stars them as expected figures (`STAR_NOTE` calls them the band mid-point), e.g. InCred Growth Partners II 27.5%* against a 22-25% band. Predates the November run (financial review, 20-Nov-2026) | Data | P2 | Closed 23-Nov-2026 (D110; update log 2026-10 Run 6): r1y/r3y/r5y set to null on the 12, so the page shows the current band mid-point with * | - | MASTER r1y/r3y/r5y; `var IRR` |
| C69 | `tools/data/pins.json` keeps the D98 pins "Alchemy Long Term Ventures Fund 3" (reckoner and aif_performance) and "Alchemy Long Term Ventures Fund*" for a series the November 2026 deck no longer lists. They are harmless while unmatched (no deck name hits them), but would silently re-attach a reappearing series to the dropped record. No pins.json edit in this run (claim scope) | Tools | P3 | Open (review at the next pins.json change, with the owner) | - | `tools/data/pins.json` `reckoner`, `aif_performance`, `reckoner_notes` |
| C59 | The Live Output Investment Proposal tab's GRAND TOTAL leaves out the band mid-points its rows show with *, so it differs from Section 4 and the deck | Page (UI) | P2 | Closed 24-Nov-2026 (TASK-087, D112, D114; update log `2026-11-24_task-087-expected-figures.md`): one rule, `H.weightedReturns` (now with r1y), for the Live Output tab, Section 4 and the deck, so their 1Y/3Y/5Y totals are equal. The IRR range still differs: the tab keeps its `(irr_low \|\| 0)` loop, which counts a missing band as 0 (C24) | - | `site/index.html` `H.weightedReturns`, ProposalTab totals |
| C91 | The "*" on an expected figure in the Excel "Investment Proposal" sheet is a number format (`General"*"`), so it shows in Excel only: SheetJS reads the cell as w=0.12, CSV export and paste-as-values drop it (the value stays), and LibreOffice and Google Sheets were not checked (TASK-087). The note row under the table still explains "*" | Page (exports) | P3 | Open (known limitation) | - | `exportXlsx` sheet 1, `xrCell` |
| C92 | `H.computeKPIs` (the headline weighted IRR and 3Y/5Y) keeps its own inline copy of the band mid-point rule instead of calling `H.effectiveReturn` (~L1620). The two agree today; a later change to one would not reach the other | Page (code) | P3 | Closed 30-Dec-2026 (TASK-125: `computeKPIs` calls `H.weightedReturns`) | - | `site/index.html` `computeKPIs` |
| C93 | Tata CRISIL-IBX Financial Services 3-6 Months Debt Index Fund-Reg(G) carries a stored average maturity of 4.75 years (modified duration 4.71) from the 2-Nov monitor, which cannot be right for a 3-6 month index (perhaps months; the same figures as C65). Its band is the category's (Index Funds - Fixed Income 7.00-7.50%, D117), so the figure does not drive the band; it does show in the debt look-through | Data | P3 | Open (desk: confirm the figures) | - | MASTER `avg_maturity`, `mod_duration` |
| C94 | Baroda BNP Paribas NIFTY SDL Dec 2026 Index Fund-Reg(G) carries a stored average maturity of 0.53 years (2-Nov monitor) for a December-2026 target date (about 0.1 years). TASK-090 gave it the Overnight band 5.25-5.75% by the 3-month rule (D117 point 6), which reads the month in the name, not the stored maturity | Data | P3 | Open (desk: confirm the figures) | - | MASTER `avg_maturity` |
| C95 | Two leftovers of TASK-089 (Gate B of PR #78, minor): the internal MasterEditor table still heads its columns "IRR Low %" and "IRR High %" (not client-facing; PRD section 8 says "Indicative Return Range" wherever the desk sees it), and the `labels_notes.test.js` check "Excel header Indicative Return Range" always passes (it never reads the header cell; the Gate C Excel check covered it) | Page (code), tests | P3 | Open | - | `function MasterEditor`; `tools/test/labels_notes.test.js` |
| C96 | The debt note "Indicative ranges for debt mutual funds are based on the category average YTM as on ..." (D118 point 5) prints whenever the proposal holds a fund that passes `H.isDebtMutualFund`, also when the user has overridden that fund's range in Section 4, when the fund was added by hand as Debt + Mutual Fund with a typed range, and when its weight is 0%. The note can then describe a range that did not come from the YTM file | Page (code) | P3 | Open (owner: decide whether the note should follow overrides) | - | `H.debtYtmNote` (~L2126) and its callers (Excel ~L4095, deck ~L5094, ReturnBasisNotes ~L6678) |
| C97 | The list `DEBT_YTM_EXCLUDED` in the page holds scheme names, and no rename step updates it. The 30-Nov-2026 monitor renames every Zerodha fund to "Zerodha CASE ...", one of them an excluded 70:30 blend: after the rename it would pass `H.isDebtMutualFund`, take a debt range and the debt note. `labels_notes.test.js` fails, so it cannot merge unnoticed | Page (code) | P2 | Fixed (TASK-091B): the predicate also reads `prev_name` and `prev_names`, and the test wants exactly one debt fund per name | 2026-11 | `DEBT_YTM_EXCLUDED`, `H.isDebtMutualFund` (~L2120); `tools/test/labels_notes.test.js` |
| C98 | The page's MF Monitor parser looks for a column headed "Exit Load", but 31 of the monitor's 47 sheets head it "Remark", so the bake never refreshes the exit load of those funds. Six stored values are wrong or blank (for example HSBC Arbitrage: 1 month stored, 15 days in the monitor) | Page (parser) | P2 | Closed 3-Dec-2026 (TASK-093, PR #83): the parser also reads "Remark", and the six values are corrected | - | `REFRESH.parseMfMonitor`; `parser_refresh_only.test.js` |
| C99 | In Direct mode, 505 of the 1,718 Direct plans show their own annualised since-inception return beside the Regular plan's launch date, because `DIRECT_PERF` stores no launch date (for example Axis Large Cap: Regular 5-Jan-2010, Direct 1-Jan-2013). Another 13 plans, where either plan is under one year old, are handled by TASK-091B | Page (data) | P3 | Open (TASK-091B covers the 13 young cases; the rest is for a later task) | - | `DIRECT_PERF`, `H.toDirect` |
| C100 | The default "Centricity" logo is a small picture (446 x 97 px, about 110 dpi in the Thank You box). It could not be seen there before TASK-092; now it can, a little softer than the OneDigital mark (1330 px) | Deck | P3 | Open (desk: a larger original of the mark with "Invictus Private Wealth", white or black, transparent) | - | `window.CENTRICITY_LOGO` (~L1232) |
| C101 | The fund picker (Section 3) and the "Switch instrument" list show a stored range mid-point as 1Y, 3Y or 5Y without the "*" that marks it everywhere else (existed before TASK-093, where it was a non-goal) | UI | P3 | Open | - | the picker's fund rows; `H.isExpectedReturn` |
| C102 | Step 15a of the monthly order (hand-written `track` figures, read again each Reckoner month) sits against the routine-refresh rule of change-control section 7: a hand-kept figure changed by a refresh is a judgement, not a routine step | Process | P3 | Open (to be ruled before the next Reckoner run) | Reckoner run | `docs/MONTHLY_UPDATE_PROCESS.md` step 15a; `FILE_OWNERSHIP_AND_CHANGE_CONTROL.md` section 7 |
| C103 | The exit terms of a fund stand in up to five hand-aligned places (MASTER, the `LIQ_OVERRIDE` note, the Select card, the desk map, `PMS_AIF_TERMS`) and no test compares them | Data / tests | P3 | Open; since TASK-121 a test compares `PMS_AIF_TERMS` with MASTER; the other places are not compared | - | MASTER; `LIQ_OVERRIDE`; `CENTRICITY_SELECT`; `Centricity_PMS_AIF_Terms.js`; `tools/test/fund_terms.test.js` |
| C104 | On screen the PMS and AIF index rows stand under `DATA_DATES.performance`, so after the November MF bake the 31-Oct rows would read 30th November until the Reckoner run (with C30) | UI | P2 | Closed 4-Dec-2026 (TASK-094: the tables of PMS, AIF and listed shares carry their own date on screen, in Excel and in the deck, `window.perfDateOf`; every PMS, also a debt PMS, is in the PMS table; the index rows of an unlisted share under "Other" carry the date in their name, `pmsBenchmarkPerfFor`) | Nov bake | `PerformanceTab` `asOn`; `pmsBenchmarkPerfFor` |
| C105 | Nine funds that became Open Ended in TASK-093, and since TASK-093 group B Inquant and the 13 GIFT City funds that became Open Ended there, keep a class-default holding period (for example "> 60 Months") in Tenure | Data | P3 | Open | - | MASTER `tenure` of those funds |
| C106 | The "Benchmark:" row of the Offshore Funds table prints a description sentence, not an index | UI | P3 | Open | - | the Offshore Funds table; `var OFFSHORE` in `Centricity_IRR_Offshore.js` |
| C107 | SIFs in the Direct and Regular SIF files but not on the page (`var SIF` 31). In the re-issued 30-Nov-2026 files (15-Dec-2026; `merge_sif_direct.js` dry run of 15-Dec-2026, rows with a launch date or an AUM) 10: Altiva Equity Long-Short, Apex Equity Ex-Top 100, Apex Equity Long-Short, Eminence Hybrid, MSIF Equity, Select Equity Ex-Top 100, Summit Active Asset Allocator, Summit Equity (launched by 30-Nov), H-SIF Hybrid (30-Nov), Infinity Equity (9/10-Dec); 6 more rows carry no launch date and no AUM (Altiva Active Asset Allocator, H-SIF Equity Ex-Top 100, Infinity Active Asset Allocator, iSIF Sector Rotation, MSIF Hybrid, Numa SIF Equity). The Direct figures of TASK-102 cover only the 31 page SIFs (D130). Earlier text (3-Dec-2026): the 14-Dec Direct file was of another date (not used) | Data | P2 | Open (TASK-106, 16-Dec-2026: the 8 launched rows are in `SIF NOV 30 Reg Reg.xlsx` and were left out by `merge_sif_monitor.js --skip-new`, D133; they need the team's IRR bands. Owner Q5, 15-Dec-2026: add them separately through the Regular route, with the SIF Master List bands; a later task) | Dec bake | `var SIF` in `Centricity_SIF_Refresh.js`; the 30-Nov SIF files (local) |
| C108 | Neo Special Credit Opportunities Fund II/IIA (MASTER and the terms map 16-17%, `var IRR` and the page 15-17%) and Sundaram Performing Credit Opportunities Fund I (MASTER and terms 12-13%, `var IRR` and the page 11-12%) hold different ranges in their copies (since before D121). `status_notes.test.js` names them as known | Data | P3 | Open (ask the owner which range is right) | - | MASTER; `var IRR`; `Centricity_PMS_AIF_Terms.js`; `tools/test/status_notes.test.js` |
| C109 | ICICI Prudential Strategic Metal FoF sits in "Solution Oriented" and reads "Close Ended, 5-year lock-in" (existed before TASK-093 group B) | Data | P3 | Open | - | MASTER record of that fund |
| C110 | The corrected Select cards and the hand-kept lists (`BEFORE_PERF_FEE`, `CLOSED_FUNDS`, `RESTRICTED_INTL`, `FOCUSED_LIST`, `MIN_BY_NAME`, the `track` records, the own printed returns of Neo Yield Enhancer, Sundaram F.I.R.S.T., Inquant and Northern Arc) go stale: no tool refreshes them (`merge_reckoner.js` keeps retained cards byte for byte); step 15a reads them by hand | Process | P3 | Open | Reckoner run | `docs/MONTHLY_UPDATE_PROCESS.md` step 15a; `tools/test/status_notes.test.js` |
| C111 | The fee words ("before the performance fee") do not stand on the KPI tiles, the weighted rows or the Master export. "Post-expense" deducts the fixed management fee only, not GST and other costs (the owner's rule, D121 point 2). The deck's closing Disclaimer is a picture: it says nothing about the basis of the return ranges, although the slides say "Returns indicative, see final slide". The sentence about past returns before fees (`H.returnFeesNote`) stands under the proposal tables (screen, Excel sheet 1) and on the deck's Fund Performance slides; the on-screen Performance tab and Excel sheets 3-8 show only the label beside the name | UI / wording | P3 | Open | - | `H.returnBasisNote`; `H.returnFeesNote`; `H.rangeWords`; KPI tiles; weighted rows |
| C112 | `add_reckoner_funds.js` stops for a new GIFT City fund ("peer band not unanimous"), because GIFT City ranges now differ by fund. Give `peer: { names: [...] }` or the owner's `irr` in its `ADD` entry | Tools: Reckoner | P3 | Open | next new GIFT City fund | `tools/add_reckoner_funds.js` (`ADD`, peer band) |
| C113 | Fee basis that the papers do not settle (financial review of TASK-093 group B, 3-Dec-2026): BeeGlobal's 25-30% (the owner's range, D121 point 3) stands above the printed target (about 20% gross, US dollar, 10% carry; October 2026 Offshore deck, slide 70), yet the note says "post-expense"; nothing says whether the ranges of Ionic, Abans, Demeter, Neo Special Credit Opportunities II and Sundaram Performing Credit are after the performance fee | Data / wording | P2 | Open (the owner, with the group B pack) | - | `H.BEFORE_PERF_FEE`; `NEW_GIFT`; `var IRR` |
| C114 | Small gaps found by the same review: Northern Arc's 3Y and 5Y show the mid-point with "*" although the one-pager prints them for another class (A2, 9.70% and 9.57%); `PMS_AIF_TERMS` keeps an older Sundaram F.I.R.S.T. exit load (2% then 1%; used only for names added by upload; see C103); for the desk: Carnelian Amritkaal Fund 3 starts at 1 Cr, and ValueQuest S.C.A.L.E. II's fee table starts at 2 Cr while the page keeps 1 Cr; the new fund offer of Franklin US Equity IFSC runs to 11-Dec-2026 and the page does not say so; the international ETFs carry no restricted tag, although the November Reckoner (slide 17) counts two of them among the funds not open (Motilal Oswal Nasdaq 100, Mirae FANG+); does every retirement and children's fund still take new money? | Data | P3 | Open | - | MASTER; `Centricity_PMS_AIF_Terms.js`; `H.MIN_BY_NAME` |
| C115 | A SIF's fund house comes from `window.getAMC` (a prefix list, else the first word). A new SIF named by its brand (for example "Altiva ...") would count as another house than "Edelweiss", so the Rs 10 lakh per fund house sum (`H.minNeeded`) would be wrong | Code | P2 | Open: ready, waits for the owner (looked at in TASK-095, 4-Dec-2026; nobody sees a change today). The fix in one place, `H.minNeeded`: two SIFs count as one fund house when the first word of their monitor name (`sif_raw`: "Altiva Hybrid Long-Short Fund-Reg(G)") is the same, or when `getAMC` agrees as today. The 31 SIFs of today give the same groups; a new "Altiva ..." joins Edelweiss by itself | - | `window.getAMC`; `H.minNeeded`; `H.minText` |
| C116 | Add and the stepper round a percentage to 2 decimals (`addFund`, `StepperInput`): a fund at exactly its minimum can become a little less and block the downloads (5 Cr of 15 Cr = 33.33% = 4.9995 Cr). Way out: type the amount | Code | P3 | Closed 4-Dec-2026 (TASK-095, PR #94, live: both round as before but keep the exact minimum percentage when the result would be below it, `H.roundPct`; 5 Cr of 15 Cr shows 33.33% and 5.00 Cr) | - | `addFund`; `StepperInput` in `site/index.html` |
| C117 | The general category texts in the deck and Excel ("Rs 1 crore minimum" for AIFs, "Rs 50 lakh" for PMS, "daily-NAV operational comfort" for Hybrid SIF) do not fit the funds with higher minimums or weekly or monthly exit | Wording | P3 | Closed 30-Dec-2026 (every part done): Minimums closed 4-Dec-2026 (TASK-095, PR #94, live: Equity PMS and Debt PMS "from Rs 50 lakh; some strategies need more", AIF CAT III "minimum from Rs 1 crore (some funds need more)", AIF CAT II "(from Rs 1 crore; some funds need more)"; Debt AIF keeps its text, no debt AIF of the page needs more). Hybrid SIF text closed 14-Dec-2026 (TASK-101, branch `data/2026-11-2`, the owner's approval of 7-Dec; both places now end "previously restricted to AIFs. How often units can be redeemed depends on the scheme."). Was: "previously restricted to AIFs — with daily-NAV operational comfort."; proposed "previously restricted to AIFs. How often units can be redeemed depends on the scheme." | - | the category texts of the deck and Excel; `H.MIN_BY_NAME` |
| C118 | The Master Data download and the 1Y pills in the picker and the switch list print the Neo, Sundaram and Inquant 1Y returns without their labels ("before fees", "not confirmed as after fees"); a user's own 1Y override of Neo keeps "before fees" | UI / wording | P3 | Closed 30-Dec-2026 (every part done): Download closed 4-Dec-2026 (TASK-095, PR #94, live: last column `ret_note`, filled where `H.feeLabel` is set). (a) and (b) closed 14-Dec-2026 (TASK-101, branch `data/2026-11-2`, the owner's approval of 7-Dec): `H.feeWords` behind the 1Y pill; `H.applyOverrides` extends the label and sets `__ownLong`, which `H.returnFeesNote` reads; the note goes for any of the three once every 1Y/3Y/5Y figure it prints is the user's. Northern Arc's "Class A3; as on 30-Sep-2026" is no fee label and gets no "except" (left out as in TASK-095). Was: (a) Pills in the picker and the switch list: "1Y 11.25%" to "1Y 11.25% before fees" (Neo), "1Y 8.26%" to "1Y 8.26% not confirmed as after fees" (Sundaram), "1Y 11.09%" to "1Y 11.09% not confirmed as after fees" (Inquant). (b) With a user's own 1Y: the note "Past returns of Neo Yield Enhancer are before fees." goes, and the row label in the performance tables "(Before fees; as on 31-Oct-2026)" becomes "(Before fees; as on 31-Oct-2026, except 1Y)", because 1M to 6M and SI are still before fees; the same for Sundaram and Inquant, and own 3Y or 5Y figures are named too | - | `exportMaster`; the picker and switch-list pills; `H.feeLabel` |
| C119 | `tools/test/status_notes.test.js` section 8 needs Neo Yield Enhancer's vendor row to exist and to differ from the page: a PMS run that drops that row, or loads 11.25%, fails CI | Tests | P3 | Open (rewrite the check when the vendor file changes) | next PMS run | `tools/test/status_notes.test.js` section 8 |
| C120 | The page does not name APMI beside the PMS whose figures come from there (D122: ICICI Prudential Contra, AlfAccurate IOP, Julius Baer Premier Focused, Abakkus Diversified Alpha) | UI / wording | P3 | Closed 4-Dec-2026 (TASK-095, PR #94, live: the note "Source: APMI (www.apmiindia.org) for the returns of ..." with the names held, under the PMS performance table on screen, on the Excel sheet "PMS" and on that slide of the deck; the list is `H.APMI_SOURCED`, kept by hand in step 15b) | - | `H.apmiNote`; `H.APMI_SOURCED` |
| C121 | In Direct mode about 505 Direct plans over one year old show their own yearly since-inception rate beside the Regular launch date (Direct plans often started on another day). The rate is right for the Direct plan; only the date beside it is the Regular one. TASK-091B stores the Direct launch date only where a plan is under one year | Data / UI | P3 | Closed 30-Dec-2026 (TASK-120, PR #150): The builder stores the Direct launch date whenever it differs; on the 15-Dec file its 519 dates equal the page's. | - | `tools/lib/direct_perf.js`; `H.toDirect` |
| C122 | Eleven records under one year keep a yearly since-inception figure without "#", because they are not in the November monitors: 9 old long-short rows (the "12 unclassified legacy SIF rows" family, class Equity or Hybrid) and Zerodha Life Cycle Fund 2036 and 2041. The bake lists them under `WARN kept yearly figures`. Each of the 9 has the same fund on the page as a SIF under its fuller name | Data | P2 | Closed 30-Dec-2026 (D125) | November bake | MASTER; `bake_month.js` WARN list |
| C123 | Phillip Conservative Credit Portfolio has a since-inception figure, no 1Y return and no launch date, so nobody can say whether the figure is absolute; it is shown without "#" (`verify_page`: "PMS/AIF, basis unknown") | Data | P3 | Closed 30-Dec-2026 (Phillip has a 1 year return since December) | - | MASTER |
| C124 | Two wordings around "#" that a reader could take wrongly (financial review of TASK-091B): (1) the Portfolio Weighted since-inception return can rest on a small part of the portfolio (the weights of the remaining funds are scaled up to 100%, as in every column), and the note says only that "#" figures are left out; (2) on screen the group heading "CAGR (%)" also stands over the S.I. column | UI / wording | P3 | Open (the owner: add a few words, or accept) | - | `H.ABS_SI_WEIGHT_NOTE`; `PerfTable` |
| C125 | Three AIF launch dates are stored as the first day of the month, while the November 2026 Reckoner prints another day: Vedartha India Opportunities Fund Series 1 (30-Mar-2026), Motilal Oswal Founders Fund (5-Dec-2025 on slide 42, 3-Dec-2025 on slide 45), Emkay Emerging Stars Fund (17-Dec-2025). The "#" is not affected while the PMS date is a month end. Also not readable in the deck: whether the since-inception figure of DSP Global Equity Fund (Outbound) is a yearly rate (stored so) | Data | P3 | Partly fixed 30-Dec-2026 (TASK-120, PR #150): The printed day is stored. Open: whether the since-inception figure of DSP Global Equity Fund (Outbound) is a yearly rate. | next Reckoner run | MASTER `inception`; `track.si_abs` |
| C126 | In the Regular monitor of 30-Nov-2026 the debt and hybrid funds of Canara Robeco and Shriram still carry the YTM, average maturity and duration of the 2-Nov file. The debt ranges are corrected for this by the D121 answer (averages only); the funds' own stored figures will be the old ones after the November bake | Data | P3 | Open (they refresh when the desk's export does; ask the desk) | December bake | MASTER `ytm`, `avg_maturity`, `mod_duration`; `tools/data/debt_ytm_map.json` `oneMonth` |
| C127 | `parseSif` (the page's SIF upload) checks the "CAGR" heading sheet by sheet. An upload that ends with "nothing was changed" can leave the AUM, 1M and launch date of the earlier sheets in the session | Code | P3 | Closed 4-Dec-2026 (TASK-095, PR #94, live: all sheets are checked first, then the rows are written; a file without a matching scheme no longer changes the SIF date either) | - | `parseSif` in `site/Centricity_SIF_Refresh.js` |
| C128 | The page upload still accepts a SIF monitor of Direct plans; only the monthly tool `merge_sif_monitor.js` refuses it | Code | P3 | Closed 30-Dec-2026 (every part done): Since 21-Dec-2026 the card takes a Direct file with Direct chosen (D141). Closed 4-Dec-2026 (TASK-095, PR #94, live: `parseSif` refuses a file with "Direct" or "Dir" as a word in a scheme name, so the page and the tool do; tried with the real Direct file of 30-Nov-2026) | - | `parseSif`, `tools/merge_sif_monitor.js` |
| C129 | `tools/debt_ytm_bands.js`: for a `direct` entry of the settings file the plan's checks "the Direct file's heading fits" and "the Direct figure is itself old" are not built | Tools | P3 | Open (build both before a new `direct` entry is used) | before the next `direct` entry | `tools/debt_ytm_bands.js`, `tools/data/debt_ytm_map.json` |
| C130 | `oneMonth` in `tools/data/debt_ytm_map.json` must be emptied after November (a settings edit); and check H stops the December run anyway for the five funds with target month December 2026. Decide both together | Tools | P2 | Open | December cycle | `tools/data/debt_ytm_map.json`, `tools/debt_ytm_bands.js` |
| C131 | The Selected Funds table (Section 4) shows 0.00 in 1Y, 3Y and 5Y for a listed share without returns (for example Aadhaar Ventures India), while the proposal, Excel and the deck show a dash. The totals leave the share out | UI | P3 | Closed 30-Dec-2026 (TASK-119, D144): an empty cell with a dash | - | Section 4 return inputs, `site/index.html` |
| C132 | Funds of the group "Other" (gold and silver funds) stand beside the CRISIL Composite Bond and CRISIL Liquid Debt index rows in the performance table and in the deck | UI | P3 | Open (found by the QA of the November refresh; older than it) | - | benchmark choice of `PerformanceTab` and of the deck, `site/index.html` |
| C133 | 15 fund rows of the Regular monitor of 30-Nov-2026 have a NAV of about 26 or 27-Nov (their "MTD" differs from "1 Month" by 0.2 to 3.3 points; in the Direct file the two are equal), and the page dates them 30-Nov. Mostly overseas funds and funds of funds: DSP Value, Kotak Pioneer, Aditya Birla SL Global Emerging Opp and Global Excellence, DSP Global Innovation, HDFC Developed World, ICICI Global Advantage, Kotak Global Innovation, Sundaram Global Brand, DSP Multi Asset Omni, ICICI Diversified Equity All Cap (Active, Omni), Aggressive Hybrid, Dynamic Asset Allocation and Multi-Asset Active FOF. No Centricity Select fund | Data | P2 | Closed 30-Dec-2026 (replaced by the 15-Dec figures, TASK-110) | - | desk, Regular monitor |
| C134 | Zerodha CASE BSE Top 10 Banks ETF (launched 29-Oct-2026) is in the monitor of 30-Nov-2026 with a 1 month return, but not on the page and not among the 20 launches of November; no reason is recorded | Data | P3 | Closed 6-Dec-2026 (D126, TASK-096): added with the figures of the 30-Nov monitor | - | MASTER, monthly launches |
| C135 | Old figures under a newer date, all older than November 2026: the four unclaimed plans of Quantum Liquid (the desk does not report them; two show returns); Motilal Oswal Asset Allocation Passive FoF - Conservative (figures of 2-Nov, no Direct entry); the stored YTM of about 175 hybrid and 3 global funds, which the monthly bake does not refresh | Data | P3 | Closed 30-Dec-2026 (TASK-119, D144): figures refreshed or cleared, and the parser does so on every sheet; whether the four unclaimed plans stay in the list is with the owner (C39) | - | `tools/bake_month.js`, desk |
| C136 | 47 market-cap cells (47 funds) keep the value of the month before when the monitor cell is blank, so 14 funds and ETFs add up to more than 102% (Motilal Oswal Active Momentum 114.6%). Older than November 2026 (15 funds on the page of October) | Data | P3 | Closed 30-Dec-2026 (TASK-119, D144): a blank cell beside filled ones is zero | - | `tools/bake_month.js`, `mcap_*` |
| C137 | 11 of the 20 launches of November 2026 have no figures in the Regular view, but a since-inception figure with "#" in the Direct view: the Direct monitor has a return for them, the Regular monitor has none | Data | P3 | Closed 30-Dec-2026 (the 15-Dec monitor carries them) | Dec-2026 MF cycle | desk, `DIRECT_PERF` |
| C138 | Listed shares: Excel's price series misses some splits and counts some bonuses twice. Since 6-Dec-2026 `fetch_stock_returns.js` corrects a return only where the September 2026 vendor file differs by a factor and the series has a one-day break of that size after the past date of the return; where the file and Excel differ and no break shows who is right, or a break is unexplained, the return is a dash (the review of 4-Dec-2026). The file ages: after 30-Sep-2026 a large break, or one after a halt, gives a dash | Data | P2 | Open after PR #98 (live 6-Dec-2026: the dashes of the 30-Nov run follow this rule; ask the desk for a fresh vendor returns file now and then, and use it as `--proof`) | every run of step 6a | `tools/fetch_stock_returns.js`, `corrections.csv` in the work folder |
| C139 | Returns of demerged shares (Vedanta, Siemens, Tata Motors Passenger Vehicles, ...) are adjusted for the demerger since November 2026; the vendor files before were not. Their figures jump against October | Data | P3 | Open (for the owner's information; D125; the 30-Nov figures are live since PR #98) | - | MASTER Direct Equity `r3m` to `r5y` |
| C140 | The job `publish` of the push runs of PR #91 (47303854093) and PR #93 (47362110680) failed with "No artifacts named github-pages were found", although the upload had succeeded about one second before. No `site/` file was in either PR. Cause INFERRED: a timing race on GitHub's side | Hosting | P3 | Fixed in the workflow by TASK-097 (D126, PR #97, `b50fcae`, live 6-Dec-2026): `publish` waits 10 s after the upload, and if `deploy-pages` fails it waits 30 s and runs it once more with the same pin and inputs; the job takes the retry's result. Both logs showed the failure before any deployment was created, so a retry is safe. If both tries fail: `gh run rerun <run> --failed`, then compare the 7 live files with `site/` (the re-run of 47362110680, attempt 2, succeeded). Proven on the normal path by the push run 47676992900 of the merge (the wait ran, the deploy succeeded at the first try, the retry was skipped); the retry path is proven only when the race happens again | - | `.github/workflows/pages.yml` |
| C141 | The page's SIF upload does not read a two-digit year in the monitor's own file name ("... (30-November-26) - Regular.xlsx"): without a date in the picker the message says "no date given" and the since-inception figures stay absolute ("#") for that session | Code | P3 | Closed 23-Dec-2026 (TASK-117, D142): "15-December-26" in the file name is read; a file still without a date says which date the page keeps showing | - | `parseSif` in `site/Centricity_SIF_Refresh.js` |
| C142 | The Direct test in `parseSif` also reads footnotes of up to 120 characters: a footnote with the word "direct" would refuse a good Regular file. It fails safe (the message quotes the cell) and no real file does it today (since D141 the same holds for "regular" in a footnote of a Direct file) | Code | P3 | Closed 30-Dec-2026 (TASK-121, PR #148: the scheme rows decide) | - | `parseSif` in `site/Centricity_SIF_Refresh.js` |
| C143 | Two funds at exactly one third (33.33 shown) plus a typed 33.34 total 100.01% and stay blocked | UI | P3 | Open. Way out: type 33.33% or the amount (INFERRED) | - | `H.roundPct`; `addFund`; `StepperInput` in `site/index.html` |
| C144 | Five listed-share records have two names for one company and show a dash in every return until the owner chooses the names: HEG Ltd. and HEG Advanced Materials, Hind Rectifiers and Hirect, JB Chemicals & Pharmaceuticals (the 30-Sep figures would sit under the 30-Nov date; "HEG Limited" now names another, newly listed company). Moderator decision in PR #98 | Data | P3 | Closed 7-Dec-2026 (D127, TASK-098): Hind Rectifiers Ltd., HEG Ltd. and JB Chemicals & Pharmaceuticals Ltd. removed (JB Chemicals, Mid Cap, has no successor record: Torrent Pharmaceuticals is on the page); Hirect Ltd. and HEG Advanced Materials Ltd. carry the ISINs and the 30-Nov returns. HEG Advanced Materials uses BSE prices (the tool prefers BSE); the BSE and NSE series were adjusted for the demerger about 1.8% apart, so its 3M, 6M and 1Y are 1.7 to 2.5 points lower than on NSE prices (2Y to 5Y 0.4 to 1.1). The market caps of both are not refreshed (next market-cap run) | - | MASTER Direct Equity `r3m` to `r5y`; `tools/fetch_stock_returns.js` |
| C145 | HEG Limited, the demerged graphite business (ISIN INE0Y9J01020, newly listed), is not on the page | Data | P3 | Closed 14-Dec-2026 (TASK-101 B2, branch `data/2026-11-2`; the owner's choice of 14-Dec, "Add now, HEG Ltd.", after a stop under condition C4): MASTER record "HEG Ltd." with the vendor's November name, ISIN INE0Y9J01020, Capital Goods and SEBI class "Others" from the 62 vendor rows; no market cap and no returns (no file has them; null and absent keys, the page's convention). The share returns tool fills its returns once it has a price history long enough; the universe tool its market cap and class when the vendor lists it (C149) | - | MASTER Direct Equity |
| C146 | A saved or shared proposal that holds "Hind Rectifiers Ltd.", "HEG Ltd." or "JB Chemicals & Pharmaceuticals Ltd." drops the share on load (C14); a `prev_name` on Hirect Ltd. and HEG Advanced Materials Ltd. would carry the first two over | Data | P3 | Closed 14-Dec-2026 (TASK-101, branch `data/2026-11-2`). Hirect: `prev_name` "Hind Rectifiers Ltd.", a link or allocation sheet with the old name loads Hirect exactly (`names_labels_split.test.js`). HEG: by the owner's choice of 14-Dec "HEG Ltd." is the graphite company's own record (C145), so an old proposal holding "HEG Ltd." opens that company, not HEG Advanced Materials (the owner was told). JB Chemicals still drops (no successor record) | - | MASTER `prev_name`; saved proposals |
| C147 | `merge_analytics.js` gates the holdings total on `eq_total + db_total` of the first 400 refreshed entries: an equity entry carries `total` and a debt entry no total, so for equity and debt the gate cannot fail, and past 400 nothing is checked | Tool gate | P3 | Closed 30-Dec-2026 (TASK-120, PR #150): Both tools use `tools/lib/holding_totals.js`: all schemes, 30-130%, stop without the column or when more than 5% of the schemes have no total. | - | `tools/merge_analytics.js` |
| C150 | `combine_analytics_parts.js`: the holdings-total gate passes when no "Holding(%)" column is found (no totals, nothing outside 30-130%), and it does not check that the number of totals equals the number of schemes (Guardian, Gate B minor finding, 14-Dec-2026) | Tool gate | P3 | Closed 30-Dec-2026 (TASK-120, PR #150): Both tools use `tools/lib/holding_totals.js`: all schemes, 30-130%, stop without the column or when more than 5% of the schemes have no total. | - | `tools/combine_analytics_parts.js` |
| C148 | Look-through entries older than 30-Nov-2026 after the November Run 2: 41 mutual funds and ETFs of the page (equity 1, hybrid 28, debt 12; mostly children's, retirement and segregated portfolios that the November files do not hold), 24 SIFs whose workbook names are not in the November files (6 more SIFs have none), 15 PMS and AIF (own source). Three "LargeMidcap250 Plus 8-13 yr G-Sec 70:30" index funds (Edelweiss, HDFC, Zerodha) moved to the vendor's equity file and keep their October hybrid or debt entry beside the new one (Edelweiss is read from the hybrid store first, so it shows October). Two new keys have no MASTER record: "Baroda BNP Paribas Multi Asset Allocation Fund-Reg(G)" (probably the new name of "Baroda BNP Paribas Multi Asset Fund-Reg(G)"; only the monitor decides a rename, rule 7) and an IDCW plan used as a plan-variant source | Data | P3 | Open (report only; no guess made). Full list: the update log, November Run 2, and its evidence | - | EQUITY/HYBRID/DEBT_ANALYTICS |
| C149 | The vendor's November analytics name ISIN INE0Y9J01020 (the demerged graphite company) "HEG Ltd.", the old name of HEG Advanced Materials Ltd. that TASK-101 B1 had first set as its `prev_name` | Data | P3 | Closed 14-Dec-2026 by the owner's choice ("Add now, HEG Ltd."): "HEG Ltd." is the graphite company's record and no longer an alias. Watch: the September universe file names HEG Advanced Materials by its new name, so `merge_de_universe.js` joins both by name; a vendor file that still says "HEG Ltd." for INE545A01024 would land on the wrong record (the returns tool joins by ISIN and is safe) | - | MASTER; `merge_de_universe.js` |
| C151 | Mixed expense basis after TASK-103 (15-Dec-2026): the page shows the base expense ratio (BER) of 30-Nov-2026 for 2,058 Regular and 1,653 Direct figures, but 66 Regular and 69 Direct figures of mutual funds, index funds and ETFs keep the total expense ratio of an earlier source, because the expense workbook has no BER for them (its growth plan is missing, for example UTI and SBI funds where only IDCW rows are listed, and 13 JioBlackRock and 8 Quantum funds that the workbook lists only as "(G)-Direct Plan" rows, e.g. JioBlackRock Large Cap Fund-Reg(G) keeps 2.41% against a Direct BER of 0.50% (financial-data-reviewer, 15-Dec-2026); the workbook's "Zerodha CASE Life Cycle Fund 2036/2041" rows look like a rename of the page's "Zerodha Life Cycle Fund 2036/2041(G)-Direct Plan" (not pinned; the next monitor decides); an older month-end; a blank BER). The screen, the allocation table's weighted Expense and the Master Data download do not say which basis a figure has. The bake (step 2) and the page's own MF Monitor upload write the total back, so step 7 must follow every bake | Data | P3 | Open (the owner chose "Keep them as is" on 15-Dec-2026, D129; ask the desk for the missing BER rows with the next file; the full list is in the TASK-103 report, `--report`) | December MF cycle | MASTER `expense`; DIRECT_PERF `expense`; `tools/merge_expense_exitload.js` (`mixed basis` line) |
| C152 | The expense figure is the base expense ratio (BER, the owner's instruction of 15-Dec-2026), which leaves out GST and the other costs that the total expense ratio (TER) includes, while the funds' returns are net of the full TER. A client comparing the Expense column with the returns or with an AMC factsheet sees a lower figure (Nov-2026: the changed figures fell on average 0.35 points for Regular and 0.28 for Direct plans). The label still says "Expense" (the owner's choice, "No label change"); with C111 ("post-expense" basis, D121) | UI / wording | P3 | Open (for the owner) | - | the Expense columns (Selected Funds table, data editor), the weighted Expense total, the Master Data download |
| C153 | A Regular SIF Monitor uploaded on the page (Section 7, `REFRESH.parseSif`, this session only) changes the Regular SIF figures and `DATA_DATES.sif`, but the baked Direct figures (`SIF_DIRECT`, as on `DATA_DATES.sifDirect`) stay: in Direct mode the SIFs then show Direct figures of another date than the Regular ones (MOD-06 ruling, ticket condition 8: accepted; `parseSif` is not widened, C128) | UI / data | P3 | Closed 30-Dec-2026 (D141, D142) | - | `site/Centricity_SIF_Refresh.js` |
| C154 | Tata Titanium Active Asset Allocator Long-Short Fund had no Regular figure and launch 23-Sep-2026 on the page; Titanium Equity and Hybrid carry Month End 30-Sep-2026 (the AUM date) in the 30-Nov files | Data | P3 | Closed (TASK-106, D133, 16-Dec-2026): Regular 1M and SI added, launch 12-Oct-2026, Direct figures shown; the Month End rule of D130 is removed | Dec bake | `var SIF`, `SIF_DIRECT` in `Centricity_SIF_Refresh.js` |
| C155 | Follow-ups of TASK-102, not built: (1) `checkStore` could require that every return key a Regular SIF row carries is also present in its Direct entry; (2) the Month End column is the AUM date (D133), so a per-row Month End check of the returns is not possible from it; `checkSifMonitor` checks only that the NAV date appears above the header | Tools | P3 | Closed 30-Dec-2026 (TASK-120, PR #150): Point 1 is built: `checkStore` refuses an entry without a period of its Regular row. Point 2 cannot be built (Month End is the AUM date, D133). | - | `tools/lib/sif_direct.js`, `tools/lib/si_basis.js` |
| C156 | The Net Asset Allocation breakdown table of the deck is drawn by a direct `addTable` whose cells carry no margin, so pptxgenjs applies its own default (every other table gets `DS.CELL_M` through `drawTable`); its rows are measured with `DS.CELL_M` and kept at 0.34 in at least, so nothing overflows today. Noticed in TASK-104 (which gave it the 1.5 pt frame only); not changed (no unrelated change) | Exports | P4 | Open | - | `site/index.html` Net Asset Allocation slide (`rowsBk`) |
| C157 | The desk's Market Update slides (native in the full deck since TASK-108, D135) use fonts a standard PC lacks: "FSP DEMO - Volte Semibold", "Bw Modelica SS01", "Quire Sans", "Rotunda Light", "Mangal Pro". PowerPoint substitutes them on a PC without them (as it did when the pictures were rendered here; the owner kept the desk's fonts, 16-Dec-2026). "FSP DEMO" is a demo font: whether its licence allows client material is a question for the desk | Exports | P3 | Open (ask the desk) | - | the desk deck; `EXTRA_SLIDES.marketDeck` |
| C158 | The chart workbooks of the native Market Update slides are rebuilt from each chart's cached values (D135: plotted numbers only), so a chart whose desk workbook had formulas or other columns opens a plain table of its plotted values; two desk charts have no series at all (an empty Sheet1) | Exports | P4 | Open (by design) | - | `tools/update_market_slides.js` (`workbookFor`) |
| C159 | Step 14b cannot run on a mid-month Regular monitor: with the 15-Dec-2026 file (YTM heading 30-Nov) `debt_ytm_bands.js` stops on checks M (52% of target-date funds carry older data), H (the five December-2026 target-date funds), C (Nippon India, DSP, Mirae Asset and part of Aditya Birla Sun Life not updated) and S. TASK-110 left the debt ranges and `DATA_DATES.debtYtm` at YTM 31-Oct-2026, so on the page the MF figures are as on 15-Dec and the ranges on October's YTM | Data | P3 | Open | the next month-end monitor (31-Dec, YTM 30-Nov) runs 14b | `tools/debt_ytm_bands.js`; `docs/update-log/2026-12_Dec-2026.md` |
| C160 | `merge_sif_direct.js` compares the benchmark rows of the Direct and Regular files as whole arrays (`tools/lib/sif_direct.js` `sameBenchmarks`), so a Direct file with more columns (the 15-Dec-2026 one adds Asset Type, Class Name and Sub Category) fails "benchmark rows equal" on trailing empty cells although every value is equal | Tools | P3 | Fixed 17-Dec-2026 (TASK-110: trailing empty cells dropped before the exact comparison; a unit test) | - | `tools/lib/sif_direct.js` (`readBenchmarks`, `sameBenchmarks`) |
| C161 | Orphan look-through key: `DEBT_ANALYTICS` keeps "Aditya Birla SL CRISIL Liquid Overnight ETF(G)" although MASTER has only the "(IDCW)" record. The key is new in TASK-110 (at `0a2c6d4` the keys were the unsuffixed name and "(IDCW)"), written in the same run in which `rename_schemes.js` moved the MASTER record to "(IDCW)"; the (IDCW) key exists too. No instrument reads the orphan key (Gate B finding 5, 17-Dec-2026) | Data | P4 | Open (log only; no fix now) | - | `DEBT_ANALYTICS`; `tools/rename_schemes.js` |
| C162 | `tools/datapack_risk_workbook.js` `--accept-provisional-stock-prices` (D138): the stock-rule pattern is anchored at both ends but has `.*` in the middle, and the tests tamper only with VALIDATION_FAILED.md, not VALIDATION_REPORT.md. Low: both files are hash-checked against the manifest, must hold exactly one blocking bullet and must agree (TASK-113 Gate B, minor). Tighten the pattern and add the second tamper test with the next change to the tool. | Closed 30-Dec-2026 (TASK-120, PR #150): The stock-rule pattern accepts only the counted wording, and a test tampers with VALIDATION_REPORT.md.
| C163 | The "Global Private Client" line of the Centricity Global Private Client logo (D139) is drawn in Edwardian Script ITC, a font that ships with Microsoft Office. Whether its licence covers a brand mark is not checked; the brand team's own artwork, if it exists, would replace the drawn line (like C157 for the FSP DEMO font). | closed 21-Dec-2026: the owner confirmed that the font's licence allows the use in the logo (the licence text was not read by the Moderator) |
| C164 | A Direct SIF Monitor dropped on the **MF** Monitor card with Direct chosen is accepted (found at the TASK-116 pre-check): it matches a SIF by name, blanks its since-inception figure and moves the performance date, for that session. The SIF card is the right place | Code | P3 | Closed 30-Dec-2026 (TASK-119, D144): a SIF row is not taken on the mutual fund card | - | `REFRESH.parseMfMonitorDirect` |
| C165 | The performance tables, the deck and Excel print the mutual fund date for SIFs (`perfDateOf` has no SIF date). Correct while both have one date, as in every bake; after an upload of a SIF file of another date the label is wrong. The Direct SIF upload says so in its message; the Regular one does not | UI / data | P3 | Closed 23-Dec-2026 (TASK-117, D142): a SIF row carries its own date where it differs | - | `window.sifDateOf`, `window.perfDatesText`, `H.perfName` |
| C166 | A Regular SIF upload that adds a period the baked Direct entries do not carry (they hold 1M, 3M, 6M and SI; no real file has 1 Year yet) shows that Regular figure in Direct mode (Gate B of TASK-116). Way out until then: upload the Direct file too; before the first SIF file with a 1 Year column, `merge_sif_direct.js` must write it | Code / data | P3 | Closed 30-Dec-2026 (TASK-120, PR #150): `merge_sif_direct.js` stores 1, 2, 3 and 5 Years, or null where the Direct file has none; the page part came with TASK-121. No real file has 1 Year yet. | first SIF file with 1 Year | `tools/lib/sif_direct.js` `KEYS`, `H.toDirect` |
| C167 | Two gaps of a mutual fund upload that no current file triggers (Gate B of TASK-119, session only): a fund with returns on one sheet of the Regular monitor and a wholly blank row on a later sheet is tagged with the old date; a blank return in a Direct file shows the Regular figure when the plan had no figure of its own before | Code | P3 | Open; Page code. From the next bake the nulls of the Direct store cover the second gap for plans with a baked return. | - | `REFRESH.parseMfMonitor` (`noFigure`), `REFRESH.parseMfMonitorDirect` |
| C168 | Small points of the SIF upload (Gate B of TASK-121): after an upload that names only some SIFs, the refusal text gives one date for all; a heading "Direct" is counted under "not on the page" | UI / wording | P3 | Open | - | `REFRESH.parseSif` in `site/Centricity_SIF_Refresh.js` |
| C169 | One-pager and page differ (Gate B of TASK-124): Demeter IntelliFund lock-up (page 30 days, one-pager 12 months, Class B); Karma Wealth Builder AUM (page 295.65, Reckoner about 7,450 Cr); launch dates of Tata Titanium AAA and UNIFI Blended. Some one-pagers carry remarks for the desk ("please get in touch", "US NRI Cannot invest") | Data | P2 | Open (owner / desk) | - | `site/Centricity_OnePagers.js`; the December Reckoner |
| C170 | Two places still show an arbitrage or hedged fund's gross shares: the Large / Mid / Small / Others columns of the performance tables and the Overlap Matrix (found in TASK-126, D148 covers the analytics and the net allocation) | Page (code) | P3 | Open (owner: keep as the fund's holdings, or show as cash) | **Affects** client-facing tables | performance tables `mcap_*`, `eligibleOverlapFunds` |
| C171 | Hedges not disclosed in our files (TASK-127): 100 hybrid funds of the categories that may hedge (18 Equity Savings, 20 Balanced Advantage, 14 Dynamic Asset Allocation, 35 Multi Asset Allocation, 13 Hybrid SIF) show gross equity, named by a note. The 24 "Income Plus Arbitrage" funds of funds have no holdings at all (C76) | Data | P2 | Open (owner / desk: a monthly net equity figure per fund, or read from the fund houses' factsheets) | **Affects** client-facing net allocation | HYBRID_ANALYTICS `net` |
| C172 | Hybrid split (TASK-127, Gate B): units of other domestic funds inside a hybrid fund count as cash although some are equity ETFs or debt funds (Bandhan Conservative Hybrid: 13.4% in a Nifty 50 ETF; DSP Multi Asset: 5.6%), and futures bought are ignored (Samco Dynamic Asset Allocation 14.25%, Quant Dynamic 14.8%, DSP Multi Asset 9.2%). The note says fund units are cash | Data rule | P2 | Open (owner: should equity ETFs held count as equity and debt funds as debt?) | **Affects** client-facing net allocation | `parseAnalytics`, `H.hybridSplit` |
| C60 | Six MF records have no expected-return band: Lakshya Overnight Fund-Reg(G) (added by the October bake) and the five D80 hand-adds of D106 (SBI CRISIL - IBX SDL Index - June 2034 Index Fund, Tata CRISIL-IBX Financial Services 3-6 Months Debt Index Fund, ICICI Pru Dynamic Asset Allocation Passive FOF, Nippon India Income Plus Arbitrage Omni FOF, Quant Income Plus Arbitrage Active FoF). Their 1Y/3Y/5Y show "-" and the headline weighted IRR counts them as 0% (C24) | Data | P2 | Closed 23-Nov-2026 (D113, TASK-088): peer bands written as MASTER irr fields on these six and 95 more MF/ETF records (101 in all; the 2 UTI segregated portfolios stay without a band). A name later added to the owner's range workbook (`var IRR`) overrides the MASTER band at load. Record: `update-log/2026-11-23_d112-new-funds.md` | — | MASTER `irr_low` / `irr_high`; `var IRR` in `site/Centricity_IRR_Offshore.js` |
| C61 | HDFC Nifty SDL Oct 2026 Index Fund-Reg(G) is in neither October monitor (probably matured, October 2026): its Regular record keeps 30-Sep values (one of the bake's 38 "on no sheet" funds) and it lost its Direct overlay, so Direct mode shows the Regular values | Data | P2 | Closed 26-Nov-2026 (D116, TASK-090): removed with the other 8 matured target-maturity funds from MASTER, DEBT_ANALYTICS and `var IRR` (it had no DIRECT_PERF key). A later analytics merge can bring back a DEBT_ANALYTICS key for any of the 9 as an orphan; the November run lists and stops on any that returns as a key or as a new MASTER fund. Record: `update-log/2026-11-26_task090-debt-bands.md` | - | MASTER; DEBT_ANALYTICS; `var IRR` |
| C62 | JioBlackRock Nifty 8-13 yr G-Sec Index Fund-Reg(G) shows a since-inception return of -9.31% after 11 weeks (1M -0.27%; Regular monitor, NAV 2-Nov-2026): unusual for an 8-13 yr G-Sec index fund. It is the monitor's figure and inside the +-300% bound, so it is kept (owner, D106). If the monitor annualises a young fund's since-inception (C66, INFERRED), this is about -2.0% absolute, in line with the Direct plan's 3M -2.38% | Data | P2 | Closed 30-Dec-2026 (the actual return is shown, D116) | — | MASTER `si` |
| C63 | ICICI Pru Dynamic Asset Allocation Passive FOF(G) shows a since-inception return of -12.66% after 7 weeks (1M +0.87%; Regular monitor, NAV 2-Nov-2026): implausible for an asset-allocation FoF. Kept as the monitor's figure (owner, D106). If the monitor annualises a young fund's since-inception (C66, INFERRED), this is about -1.8% absolute | Data | P2 | Closed 30-Dec-2026 (the actual return is shown, D116) | — | MASTER `si` |
| C64 | Helios Overnight Fund-Reg(G) and NJ Overnight Fund-Reg(G) are not refreshed by the October bake and keep 30-Sep figures under the 31-Oct label: the 2-Nov monitor's Overnight Fund sheet has two AUM columns (30-Sep and 31-Oct), their 30-Sep cell is blank, and the parser drops a fund row without a numeric AUM in the first of them. The bake lists them under "on no sheet", which is wrong. The same rule keeps out 25 new launches with no 30-Sep AUM (most sheets date their AUM column 30-Sep-2026, so the stored AUM is the latest month-end disclosure, one month behind the performance label, as in September). **Update 23-Nov-2026 (D113, TASK-088):** the 23 October launches this rule kept out (22 on mapped sheets and HDFC 70:30 on a refresh-only sheet) were added by hand as stubs (class, band, inception, fund manager, exit load; figures from the November bake). The parser fix (refresh an existing record with a blank AUM; create a new fund on a mapped sheet when its row has returns) is D112 bundle 3 | Data | P2 | Open (the parser rule is page code; a fix is its own task) | **Affects** 2 funds | `REFRESH.parseMfMonitor` AUM rule, `site/index.html` (~L3417); `tools/bake_month.js` CHECK list |
| C65 | Tata CRISIL-IBX Financial Services 3-6 Months Debt Index Fund-Reg(G) carries an average maturity of 4.75 and a modified duration of 4.71 (years) from the 2-Nov monitor, which cannot be right for a 3-6 month index (perhaps months). Stored as published | Data | P3 | Open (desk: confirm the figures) | — | MASTER `avg_maturity`, `mod_duration` |
| C66 | The monitor's since-inception return for funds under a year old appears annualised (INFERRED: JioBlackRock Liquid si 5.64% over 77 days with 1M 0.44%). A very young fund can then show a large figure inside the +-300% bound, e.g. Mirae Asset BSE IT Index Fund-Reg(G) si +216.47% after 38 days (Direct +264%), which reads badly in a client deck | Data | P2 | Fixed in code (TASK-091B, D116, D123): absolute, marked "#"; the figures change with the November bake | **Affects** client-facing `si` | MASTER `si`; `tools/lib/fund_life.js` bound |
| C67 | The Performance Sheet tab shows a debt fund's average maturity as a percent, while the deck shows years (found in the October MF cycle, Gate B of PR #57) | UI | P3 | Closed 30-Dec-2026 (TASK-119): the tab printed 5.62 years as 562.00%; a test now compares every printed column with its heading, on screen, in the deck and in Excel | **Affects** the Performance Sheet tab | `site/index.html` Performance Sheet column format |
| C68 | In client decks the stamped logo is faint on the white divider slides, and the portfolio divider image has a stray "1" in its bottom band (seen in the November market-slides run; the dividers are unchanged by it). **Update 27-Nov-2026 (TASK-089):** the logo on the Thank You slide cannot be seen at all, before and after TASK-089, whichever logo is picked: a white mark on the white closing artwork. D118 makes the fix a separate item: dark logo variants from the desk (or a dark plate), not code. **Fixed 2-Dec-2026 (TASK-092, D119):** the logo is drawn in black on white surfaces, left of the line on the cover and dividers; the "1" is painted out of the divider image | Deck | P3 | Closed 3-Dec-2026 (TASK-092, PR #81, `1e01a66`) | **Affects** the PowerPoint export | `site/Centricity_ExtraSlides.js` divider images; the deck's logo stamp |
| R1 | Client PII still public in the outgoing owner's repo and site | Security | P1 | Open (outgoing owner) | — | upstream `Portfolio_Review_Build_Prompt.md` |
| R2 | Public repo and site; `robots.txt` ineffective | Security | P2 | Accepted (D60); `noindex` meta added 19-Oct-2026 (PR #12, D77) | — | `site/robots.txt`; `site/index.html:3` |
| R3 | CDN scripts load without integrity (SRI) | Security | P2 | Closed 19-Oct-2026 (PR #12, D77) | — | `site/index.html:1224-1228` |
| R4 | `xlsx` 0.18.5 has two high-severity advisories | Security | P2 | Accepted | — | `package.json`; `site/index.html:1227` |
| R5 | Stale `Centricity_Risk_Matrix.js` is published | Hosting | P3 | Closed 19-Oct-2026 (PR #12, D78) | — | `docs/archive/Centricity_Risk_Matrix_2026-06-30.js` |
| R6 | The git repository lives inside OneDrive | Repo | P2 | Open (owner decision); blocked rename retried since 21-Oct-2026 (PR #20) | **Affects** | repo root |
| R7 | Old site still live alongside the new one | Hosting | P2 | Open (owner: retire only after full testing of the new build; then outgoing owner; corrected 28-Oct-2026) | — | old Pages site |
| R8 | The handover export shipped two client items despite its README | Security | P1 | Open (owner + compliance) | — | `handover-archive/export_20261023/extracted/` (local, git-ignored) |
| R9 | `main` has no branch protection and no rulesets; "merge only after verify" is a convention | Repo | P2 | Open (owner decision) | — | GitHub settings (`gh api .../branches/main`: `protected` false) |
| R10 | A likely copy of the client reference deck sits in `%TEMP%\x\ref.pptx`, outside the repo | Security | P2 | Open (owner decision) | — | `%USERPROFILE%\AppData\Local\Temp\x\ref.pptx` (local only) |
| R11 | Single local copies with unknown cloud backup (B8 toolchain, deck evidence, `monthly-updates/`, `backups/`) | Repo | P2 | Open (owner) | — | `handover-archive/`, `_testdata/`, `%TEMP%\x\`, `monthly-updates/`, `backups/` |
| R12 | The public repository carries staff identities, one name and address in three lines, and a thin `.gitignore` guard rail | Security | P3 | Open (owner) | - | public commit metadata; `docs/PRD.md`; `docs/archive/README_original_2026-05.md`; `.gitignore` |
| R13 | A path over 400 characters stalled the OneDrive sync provider (9-Nov-2026); 34 folders renamed; TASK-017 passed | Repo | P2 | Partly fixed 9-Nov-2026 (cause removed; the path scan is not yet part of the routine check) | **Affects** | local-only `handover-archive/`; section 18 of `docs/project-control/REPOSITORY_AND_ENVIRONMENT_STATE.md` |
| E1 | Operating manual keeps stale statements as history | Docs | P3 | Accepted | — | `docs/OPERATING_MANUAL.md` → Errata |
| E2 | PRD contains wrong tool and hosting facts | Docs | P3 | Open | — | `docs/PRD.md` §2, §5, §11, §13, §14 |
| E3 | Runbooks and specs are out of date | Docs | P2 | Open | **Affects** (if followed) | `docs/runbooks/`, `docs/specs/` |
| E4 | Stale comments inside the deploy files | Docs/code | P3 | Closed 19-Oct-2026 (PR #12) | — | — |
| E5 | Tool comments that contradict the code | Docs/code | P3 | Closed 19-Oct-2026 (PRs #7–#11) | — | — |
| E6 | Docs call the siblings "idempotent-guarded" by `__..._APPLIED` flags that nothing reads | Docs | P3 | Closed (TASK-018, effective at the merge) | - | `docs/ARCHITECTURE.md:48`; `docs/OPERATING_MANUAL.md:72`; `docs/PRD.md:221` |
| E7 | The monthly skill and process doc told the operator to `git switch` and `git pull` (R6 hazard) | Docs | P2 | Closed (TASK-018, effective at the merge) | - | `.claude/skills/monthly-update/SKILL.md:20`, `:31`; `docs/MONTHLY_UPDATE_PROCESS.md:145`, `:171` |
| E8 | `docs/HANDOVER.md` (risk ratios) and the inbox README (Fund Risk Ratios, NAV Data) listed in-house files as files to send (B8) | Docs | P2 | Closed (TASK-018, effective at the merge) | - | `docs/HANDOVER.md` section 5; `monthly-updates/00_INBOX/README.md:58`, `:60` |
| E9 | The skill said Reckoner-cycle tools exit 1 on a missing file; every tool exits 2 | Docs | P3 | Closed (TASK-018, effective at the merge) | - | `.claude/skills/monthly-update/SKILL.md:39-40` |
| E10 | OneDrive guidance assumed "Always keep on this device" with OneDrive running, and omitted the checkout hazard | Docs | P3 | Closed (TASK-018, effective at the merge) | - | `docs/DEVELOPMENT_SETUP.md:46`; `docs/MONTHLY_UPDATE_PROCESS.md:28`; `docs/HANDOVER.md` section 8 |
| E11 | `docs/TESTING.md` names the rehearsal worktree `C:/t/cpp-old`; the real leftover is in `%TEMP%` | Docs | P3 | Partly fixed (TASK-018, effective at the merge) | - | `docs/TESTING.md:100-110` |
| E12 | Release docs prescribe `gh pr merge --delete-branch`; no merge after PR #3 used it | Docs | P3 | Open (owner decision; docs fixed, effective at the merge) | - | `.claude/agents/release-manager.md:24`; `SKILL.md:69`; `docs/MONTHLY_UPDATE_PROCESS.md:246` |
| E13 | Stale records in `docs/PROJECT_STATE.md` (PR #23 merge, latest merge, verification date, C24 and C28 wording) | Docs | P3 | Closed (TASK-018, effective at the merge) | - | `docs/PROJECT_STATE.md` at `2b2a397`: `:48`, `:119`, `:170`, `:240-246` |
| E14 | `docs/DEPLOYMENT.md`: live check hashed 6 of the 7 published files; diagram omitted the unit tests; retirement condition missing | Docs | P3 | Closed (TASK-018, effective at the merge) | - | `docs/DEPLOYMENT.md:10`, `:14-24`, `:44-49` |
| E15 | `docs/ARCHITECTURE.md`: stale line references; the bake's capture of load-time mutations was not described | Docs | P3 | Closed (TASK-018, effective at the merge) | - | `docs/ARCHITECTURE.md:31-32`, `:44-49` |
| E16 | Project knowledge held only outside the repo (memory notes, desktop-app side-session notes) | Docs | P2 | Open | — | `%USERPROFILE%\.claude\projects\<slug>\memory\`; side-session notes |
| E17 | The rule documents contradicted each other on gates, risk class, worktrees and git commands | Docs | P2 | Closed (TASK-018, effective at the merge) | - | `CLAUDE.md`; `.claude/skills/monthly-update/SKILL.md:20`, `:69`; `docs/MONTHLY_UPDATE_PROCESS.md:145`, `:246`; `docs/project-control/FILE_OWNERSHIP_AND_CHANGE_CONTROL.md`; `docs/handover/` |
| F1 | Usage text shows pre-move commands | Tools | P3 | Closed 19-Oct-2026 (PRs #7–#12) | — | every tool's usage string |
| F2 | Unused code in tools | Tools | P3 | Closed 30-Dec-2026 (TASK-120, PR #150): The unused tenor column and the reader's leftovers are gone. | — | `tools/merge_bond_list.js:114`; `tools/lib/pptx.js:9` |
| F3 | Browser request for `favicon.ico` returns 404 | Site | P3 | Partly fixed 19-Oct-2026 (PR #12, D77) | — | `site/index.html:3` |

---

## A. Data-integrity risks in tools

### A1. `merge_bond_list.js` loads the first sheet and labels it Invictus
**P1 · Closed 16-Oct-2026 (`d48620e`); more gates 19-Oct-2026 (PR #11) · —**

- **Fixed:** `--desk` is required and must be a Bonds desk already in MASTER; the sheet is `--sheet`,
  else the only sheet, else the one tab named for the desk, and anything else (or a tab named for
  the other desk) is refused. Row 1 must be the Bond List header, the maturity gate compares with
  today, and a dry run exits 1 on a failed gate. The evidence below is the code before the fix.
- **Fixed 19-Oct-2026 (PR #11), on top of that:** MASTER is found with `B.locate` and written
  atomically after a re-read gate (other records and every byte outside MASTER unchanged); an empty
  sheet is refused ("at least one bond parsed") instead of emptying the desk; the IRR gate also
  requires `irr_high` < 30%; bonds another desk already lists are printed as a `CHECK` (report only;
  the June workbook's two sheets overlap 14 of 14); unknown flags and extra arguments exit 2.

- **What:** The tool reads only the first worksheet and names every bond `<name> (Invictus)` with
  `sub_category` Invictus. The desk is a hard-coded constant, not a flag.
- **Evidence:** `tools/merge_bond_list.js:42` (`const DESK = 'Invictus'`), `:50` (first sheet),
  `:52` (fixed column positions), `:142-144` (name and `sub_category`). The only Bond List in the
  handover set, `monthly-updates/2026-06_Jun-2026/Bond List_08th June 2026.xlsx`, has two sheets:
  `OneDigital Bonds Options` first, `Invictus Bonds Options` second (checked 16-Oct-2026). The
  06-Aug-2026 file the tool was last run on (`:23`) was not transferred, so its layout is unknown.
- **Impact:** On a two-sheet workbook it would replace the Invictus bonds with the OneDigital bonds,
  labelled Invictus. No gate catches this: the IRR range, maturity, duplicate and "other desk
  untouched" gates all pass. Also, the "maturity not in the past" gate compares with the literal
  year 2026 (`:200`), so from 2027 it lets bonds that matured in 2026 through. Bond returns are
  synthetic by design: r1y = r3y = r5y = `irr_high` (`:146`).
- **Workaround:** Before any run, list the sheet names. If there is more than one, save the Invictus
  sheet alone as a one-sheet copy, run on that, and confirm with the owner which desk it is. Check
  the dry-run bond list against the desk's sheet.
- **Suggested fix:** Required `--sheet` and `--desk` flags; refuse a multi-sheet workbook without
  `--sheet`; compare maturities with today's date.

### A2. Eight tools exit 0 from a dry run when a gate failed
**P2 · Closed 19-Oct-2026 (PRs #3, #7–#11) · —**

- **Fixed 19-Oct-2026:** every tool now exits 1 from a dry run when a gate failed and refuses
  `--apply` on the same condition (for example `bake_month.js:198`, `rebuild_directperf.js:90`,
  `merge_de_universe.js:148`, `merge_direct_equity_returns.js:223`, `merge_expense_exitload.js:146`,
  `merge_pms_performance.js:214`, `pin_pms_alias.js:80`, `update_market_slides.js:104`).
  `verify_page.js` exits 1 on a hard failure (PR #3). Exit 2 means a usage or input error
  (corrected 28-Oct-2026: since PR #19, `699978b`, 21-Oct-2026, every tool exits 2 on a missing
  source or a wrong `--html` path; this sentence said until then that a missing source still
  crashed with exit 1 in five PMS, AIF and Reckoner tools). Lines marked `CHECK`, `WARN` or carrying only counts never fail a run, so the
  dry run is still read. The evidence below is the code before the fix.

- **What:** In a dry run these tools exit 0 before they check the failure flag, so a failed gate
  appears only as text.
- **Evidence:** the dry-run exit and the refusal on the next line: `tools/bake_month.js:146-147`,
  `merge_de_universe.js:109-110`, `merge_direct_equity_returns.js:182-183`,
  `merge_expense_exitload.js:134-135`, `merge_pms_performance.js:185-186`, `pin_pms_alias.js:60-61`,
  `rebuild_directperf.js:89-90`,
  `update_market_slides.js:68-69`. `verify_page.js` never exits non-zero on a failed check. By contrast,
  `merge_analytics.js:132`, `merge_risk_matrix.js:193` and `merge_aif_performance.js:183` do exit 1
  from a failed dry run.
- **Impact:** The `--apply` run still refuses, so nothing bad is written. But a reviewer or script
  that trusts exit codes would wrongly approve the step. This matters under D61 (automatic publish
  once every check passes).
- **Workaround:** Read every `GATE` line. Search each dry-run log for `***` and `FAIL` before
  applying.
- **Suggested fix:** Exit 1 from the dry run when any gate failed (one line per tool). Then let the
  monthly skill check exit codes.

### A3. `merge_pms_aif_analytics.js` re-dates the MF analytics
**P1 · Closed 16-Oct-2026 (`71fa58a`); hardened 19-Oct-2026 (PR #10) · —**

- **Fixed:** the tool no longer writes `DATA_DATES.analytics`; it writes EQUITY_ANALYTICS and the
  sibling `EQ` only. `--as-on` stays required and is printed, with the unchanged MF analytics date,
  for the update log (D70). Rehearsed with `--apply` on the July workbook: the old tool's only page
  change was the label (30th September -> 31st July 2026); the new one leaves all files identical.
  Not changed: `merge_analytics.js:138` still re-dates all three classes when it re-bakes one, and
  the "Also in this tool" points below stand. The evidence below is the code before the fix.
- **Fixed 19-Oct-2026 (PR #10), the "Also in this tool" points:** the holdings sheet is found by its
  header (`--sheet` picks one when several qualify; an empty or notes sheet first no longer crashes);
  stale look-through entries are listed, never deleted; the page and the June sibling are written in
  one `writeFilesAtomic` call after every gate passed; `--as-on` must be a plain label. Still no date
  is written (D70).

- **What:** The tool writes its `--as-on` into `DATA_DATES.analytics`. That key is the as-on date of
  the Equity, Hybrid and Debt **MF** analytics, shown on the page as "Analytics as on …".
- **Evidence:** `tools/merge_pms_aif_analytics.js:160` (first-match replace of `analytics: "…"`);
  `site/index.html:1450` (the key's own comment). The page shows the key in the footer (`:9094`), the
  analytics tabs (`:8876`, `:8883`), the Excel export (`:4037`, `:4059`) and the deck (`:4682`,
  `:5041`). `merge_analytics.js:138` does the same when it re-bakes a single class, re-dating all
  three.
- **Impact:** The look-through is overdue (B6). Run after the bake with the workbook's own date, the
  tool relabels the MF analytics date on the page and in both exports. The client-facing as-on date
  is then wrong. Whichever tool writes last wins.
- **Also in this tool:** it reads only the first sheet (`:55`). The merge is additive, so a scheme
  missing from a month keeps its old look-through indefinitely; sibling `EQ` keys not in the
  workbook keep May-2026 data (`:10-14`). An empty sheet crashes at `:58` (before any write). It
  makes three separate writes (`:158`, `:161`, `:167`).
- **Workaround:** Run it **before** `bake_month.js` in the same cycle. The bake then re-stamps
  `analytics`, and `parseAnalytics` merges, so the PMS/AIF entries survive [inference, not tested].
  Otherwise, pass `--as-on` equal to the current `DATA_DATES.analytics` and record the workbook's
  real as-on date in the update log. Either way, check the footer afterwards.
- **Suggested fix:** Give the look-through its own key (for example `DATA_DATES.pmsAnalytics`) and
  stop this tool touching `analytics`.

### A4. `merge_reckoner.js` has no gate against dropped funds
**P1 · Closed 16-Oct-2026 (`2ad7f61`); fourth gate 19-Oct-2026 (PR #10) · —**

- **Fixed:** three refusal gates before any write (D71): a dropped Select entry whose category also
  holds a deck name that matched nothing (never waived); more than 5% of the current list dropped;
  a Select category emptied. `--accept-drops <n>` waives the last two only when the run drops exactly
  n. `NO_MASTER_NOTE` names (exact) count as known gaps; the gate pairs within one category only. The dry run exits 1 on a failed gate, and the DROPPED
  banner no longer names the August deck. On the Aug-2026 deck with `prev_name` stripped (the
  Sep-2026 failure mode) the old tool wrote 178 -> 151 with every gate passing; the new one refuses.
  On the real deck both write identical output. The evidence below is the code before the fix.
- **Fixed 19-Oct-2026 (PR #10), a fourth gate (D76):** a dropped entry the deck still lists under a
  heading `GRID` does not map (a renamed heading such as "Focused Fund" for "Focused Funds") fails,
  and `--accept-drops` does not waive it. Rows under an unmapped heading never reach `resolve()`, so
  gate (1) could not see them. Pairing is heuristic: the same normalised name ignoring spaces, or at
  least 80% of words shared; a rename sharing less is not caught. `PIN` moved to
  `tools/data/pins.json` (A18). Not built: a check that the deck is newer than the live Select data
  (an older deck applied over a newer list passes every gate).

- **What:** Only one gate (`badKeys`) can block the write. Dropped funds and lost categories are
  printed, never checked, and the dry run exits 0.
- **Evidence:** `tools/merge_reckoner.js:255-276`. `NARRATIVE` (`:67-90`) and `PIN` (`:92-117`) are
  hand-maintained. The DROPPED banner hard-codes "not in the August Reckoner" (`:258`). Retained
  entries take category and sheet from the deck mapping (`:224`), and the first heading wins
  (`:192`). Rationale text is attached by fuzzy slide matching [inference].
- **Impact:** A join failure (renamed funds, a new deck layout) that drops many funds or whole
  categories would be written to `CENTRICITY_SELECT`. Select badges and rationale would disappear
  from client proposals. The CI rename canary does not catch this: it checks only that the
  remaining keys resolve to MASTER funds.
- **Workaround:** Refresh `NARRATIVE` from the deck's index slides first. In the dry run, compare
  DROPPED with "DECK NAMES WITH NO MASTER MATCH"; if they mirror each other, stop (a join failure,
  not an editorial change). Compare per-category counts with last month and read the ADDED
  rationale text. Stop for the owner on anything unexpected (D61).
- **Suggested fix:** Gates on the number of drops and on lost categories, relative to the current
  block; refuse when DROPPED and NO-MASTER-MATCH overlap by normalised name.

### A5. `rename_schemes.js` keeps orphan keys and loses earliest names
**P2 · Closed 19-Oct-2026 (PR #7; page lookup PR #12) · —**

- **Fixed 19-Oct-2026 (PR #7, D79):** when the live name already has an entry in a store, the stale
  old-name entry is dropped and listed; a record renamed again keeps `prev_name` (the immediate old
  name) and gains `prev_names` (every earlier name, oldest first); a key from two renames ago moves
  to the live name; a name live in MASTER is never mapped away. Only changed blocks are written, page
  and IRR sibling in one `writeFilesAtomic` call, and a re-run with nothing new writes nothing. A
  missing or unreadable store fails a gate. PR #12: `H.buildFundIndex` indexes `prev_names` too, so
  a name from two renames ago resolves in the page. Each Sep/Aug run reports about 15 dropped stale
  keys; most are re-created by the bake and dropped again next month (harmless). The evidence below
  is the code before the fix.

- **What:** (1) When a rename target already has an entry in a store, the old-name entry is
  **kept**, although the comment says it is dropped. (2) On a chain rename (A→B earlier, B→C now)
  `prev_name` is overwritten with B, so A is lost [inference]. (3) The page and the IRR sibling are
  written separately.
- **Evidence:** `tools/rename_schemes.js:211-213` (comment versus the `else out[k] = store[k]`
  branch); the same logic for the IRR map at `:239-241`; `:198` (`prev_name = name`); writes at
  `:248` then `:250`. Every run with `prev_name` history (225 records today) re-serialises all
  seven blocks under `--apply`, even with no change.
- **Impact:** Orphan analytics and IRR entries pile up under old names, unreachable by the live
  name. A new fund that later takes an old name would inherit them [inference]. Typed names and
  allocation sheets naming A stop resolving after a chain rename. If the second write fails, the
  page and the IRR map disagree until a re-run repairs it (through the `prev_name` map, `:164-166`).
- **Workaround:** In the dry run, compare "keys renamed per store" with the rename count and
  investigate any gap.
- **Suggested fix:** Decide the merge policy (drop and report the stale key); keep `prev_name` as a
  history list.

### A6. Excel dates read one day early on an IST machine
**P2 | Closed 19-Oct-2026 (PRs #7, #8, #11, #12, #13, #14) | The 8 renames confirmed 9-Nov-2026 (D96) were applied on 18-Nov-2026**

**Update 18-Nov-2026 (OPS-02, October analytics run, branch `data/2026-10-analytics`):** `rename_schemes.js` applied
exactly the 8 D96 pairs (all matched on the exact inception day and fund house, 0 ambiguous; the Motilal Oswal pair
checked first), with `prev_name` / `prev_names` kept (D79) and 8 keys of `var IRR` renamed in
`site/Centricity_IRR_Offshore.js`. The renamed records keep their older return figures until the October MF bake
(TASK-021 part B) refreshes them through the refresh-only sheets. The Motilal Oswal Multi Asset Passive FoF-Reg(G)
record keeps its "Equity ETF" class and has no analytics-store entry; it is not reclassified in this run. Record:
`docs/update-log/2026-10_Oct-2026.md`.

- **Fixed 19-Oct-2026 (D73):**
  - Tools: `tools/lib/dates.js` `isoDay` (round to the nearest local day) is used by
    `rename_schemes.js` (PR #7), `merge_fund_managers.js` (PR #8) and `fold_duplicate_names.js`
    (PR #11).
  - Page: `isoDay` in `parseMfMonitor` and `isoDayLite` in the SIF sibling's `parseSif` (PR #12).
  - Data (PR #13): MASTER `inception` +1 day on 1,851 records (Mutual Fund 1,689, Mutual Funds 12,
    ETF 150); SIF sibling 30 of 30 +1 day. Detail: `docs/update-log/2026-09_Sep-2026.md`, Run 2.
  - PR #14 removed the temporary one-day allowance from `rename_schemes.js`: inception is compared
    on the exact day. Since PR #13, 2,070 of the 2,072 Sep-2026 Monitor rows found in MASTER carry
    the Monitor's exact inception (219 before). The two exceptions: JioBlackRock Nifty 8-13 yr G-Sec
    Index Fund-Reg(G), a 364-day source conflict (C16), and DSP World Gold Mining Overseas Equity
    Omni FoF-Reg(G), a legacy "Mutual Funds" record the bake does not refresh, still one day early.
  - Side effect: reading the Monitor's true date, `rename_schemes.js` now finds 8 renames it used
    to miss, all on the exact inception date. They are not applied and wait for the owner ("Before
    the next refresh", item 2). Update 9-Nov-2026: the owner confirmed all 8 (D96); they are applied in TASK-021 step 1.
  - Left as is: `fold_duplicate_names.js` still labels a one-day difference "matches monitor
    (MASTER one day early, A6)" in an informational note (no data effect). The page's
    `parseMfMonitor` fallback as-on label uses local date getters on a SheetJS date; today's
    Monitors never reach it.
  - The evidence below is the code before the fix.

- **What:** SheetJS 0.18.5 with `cellDates` returns 23:59:50 local time on the previous day. The
  tools and the page then take `toISOString().slice(0,10)`.
- **Evidence:** Reproduced on 16-Oct-2026 (IST): serial 46264, which `XLSX.SSF` decodes as
  30-Aug-2026, came back as `2026-08-29T18:29:50Z`. The same conversion is used at
  `tools/rename_schemes.js:76` (tier-2 inception join), `tools/merge_fund_managers.js:45` and
  `site/index.html:3349` (`parseMfMonitor`, which writes `MASTER.inception`).
- **Impact:** Baked `inception` dates are probably one day early [inference]. Tier-2 rename joins
  work only while the bake and the rename run in the same timezone. Running the tools on a UTC
  machine (for example a cloud runner) against IST-baked data could break them [inference].
  Fund-manager cut-offs shift consistently, so roster selection is unaffected.
- **Workaround:** Run all tools on the IST desktop. Read dates with `XLSX.SSF` when you need the true
  date.
- **Suggested fix:** One coordinated change to the page parsers and the tools, converting serials
  with `XLSX.SSF.parse_date_code`; then re-bake and expect every inception date to move by a day.

### A7. Two DIRECT_PERF builders; unchecked splice in `rebuild_directperf.js`
**P2 · Partly fixed 19-Oct-2026 (PR #7) · —**

- **Fixed 19-Oct-2026 (PR #7):** the bake's builder moved verbatim into `tools/lib/direct_perf.js`
  and both `bake_month.js` and `rebuild_directperf.js` use it (Aug Direct monitor: 0 value
  differences, property order only). `rebuild_directperf.js` reads MASTER and DIRECT_PERF with
  `B.locate` and stops with nothing written if either is missing, duplicated or unbalanced; both
  tools refuse a DIRECT_PERF below 95% of the current block. **Still open:** the page's Section 7
  Direct uploader (`REFRESH.parseMfMonitorDirect`) is a separate parser and still differs (merges
  into the session store; `Number()` conversion; maturity only with a `YTM (%)` column). On the Aug
  and Sep files both give identical values. The evidence below is the code before the fix.

- **What:** `bake_month.js` builds `DIRECT_PERF` with its own private parser. `rebuild_directperf.js`
  and the page's Direct-plan upload use the page's `REFRESH.parseMfMonitorDirect`. They disagree.
- **Evidence:** `tools/bake_month.js:217-306`: it strips `%` and commas from text cells, takes the
  maturity fields on any non-equity sheet, and replaces the whole store (`:304`). The page parser
  uses `Number()` (so text such as "12%" is skipped), takes maturity only when a `YTM (%)` column
  exists, and merges into the store (around `site/index.html:3412-3520`, merge at `:3442`).
  `tools/rebuild_directperf.js:92` does not check that the prefix was found. If the braces never
  balance, `end` stays -1 and `:98` appends the whole document again; the `</html>` check at `:99`
  still passes.
- **Impact:** The same Direct monitor can give different Direct-plan figures depending on the route.
  A malformed literal could corrupt `index.html` through `rebuild_directperf.js` (latent; the
  prefix exists today at `site/index.html:1230`).
- **Workaround:** Use `bake_month.js` only, as in the standard order. If you must use
  `rebuild_directperf.js`, compare file sizes before and after and run `verify_page.js`.
- **Suggested fix:** Make the bake call `parseMfMonitorDirect` into an emptied store, diff one
  month's output, and retire the private parser. Move `rebuild_directperf.js` to
  `blocklib.writeBlocks`.

### A8. Writes are in place, non-atomic and without backup
**P2 · Closed 19-Oct-2026 (PRs #3, #7–#11) · —**

- **Fixed (D72):** `blocklib.writeFileAtomic` writes a `.tmp` file beside the target and renames it
  over the target (PR #3); `writeFilesAtomic` checks every output (non-empty, `</html>` kept) before
  writing any. Every tool now builds its outputs in memory and writes once, after every gate passed
  (PRs #7–#11); no tool calls `fs.writeFileSync` on a site file. `build_risk_matrix.py` writes a temp
  file and renames it. **Left as is:** a two-file write is two renames, not one transaction; tools
  make no backup (the process does, `docs/MONTHLY_UPDATE_PROCESS.md` B3); `tools/lib/reck_parse.js`
  run as a command still writes its argument directly (A24). Since 21-Oct-2026 (PR #20) a rename
  blocked by a OneDrive sync is retried for up to 6.3 s, and the temp file is also removed when the
  temp write itself fails (R6). The evidence below is the code before
  the fix.

- **What:** Every tool overwrites files in place with `fs.writeFileSync`: no temporary file and
  rename, and no backup. Several tools write two or three times per run.
- **Evidence:** `tools/lib/blocklib.js:47`. Multi-step writes: `rename_schemes.js:248,250`;
  `merge_analytics.js:136,139`; `merge_pms_performance.js:187-193`;
  `merge_pms_aif_analytics.js:168,174`; `merge_risk_matrix.js:197` then `:203-210` (if the
  `riskMatrix` line is missing it exits after writing the new matrix under the old date, `:206`);
  `merge_sif_monitor.js:108` then `:110-114` (same pattern for `DATA_DATES.sif`);
  `add_reckoner_funds.js:216,233`; `fold_duplicate_names.js:265,267`. `merge_bond_list.js:27` and the
  runbooks ask for a manual backup, but no tool makes one. blocklib's `</html>` guard applies only
  to HTML input (`:42`, `:46`), so writes to the sibling `.js` files have no end-of-file check.
- **Impact:** A crash, a full disk or a OneDrive sync clash mid-write can truncate the 12.8 MB page,
  or leave `index.html` and a sibling disagreeing.
- **Workaround:** Start each refresh from a clean tree and snapshot the six deploy files into
  `backups/` (`docs/MONTHLY_UPDATE_PROCESS.md` B3). Run `verify_page.js` after every `--apply`. Roll
  back with `git restore site/`.
- **Suggested fix:** Temp-file-and-rename in blocklib; gather a tool's writes before touching disk;
  have each tool snapshot what it changes.

### A9. Date labels spliced in unescaped, by first match
**P2 · Closed 19-Oct-2026 (PRs #3, #7, #9, #10) · —**

- **Fixed:** `blocklib.checkAsOn` accepts only "31st October 2026" (long) or "31 Oct 2026" (short)
  and every other label exits 2; `setDataDate` changes one key inside `window.DATA_DATES = {…}` only
  and refuses unless it matches exactly once; `replaceOnce` refuses zero or several matches and
  treats `$` literally (PR #3). Used by `bake_month.js`, `merge_analytics.js` (PR #7),
  `merge_risk_matrix.js` (line-anchored `DATA_DATES.riskMatrix`), `merge_sif_monitor.js` (PR #9) and
  `merge_pms_performance.js` (PR #10). `build_risk_matrix.py` applies the same short-label rule. The
  evidence below is the code before the fix.

- **What:** `--as-on` values go into regex replacements and JS string literals without validation.
  The regexes take the first match anywhere in the 12.8 MB file.
- **Evidence:** `tools/bake_month.js:169-170`; `merge_analytics.js:138`; `merge_pms_performance.js:192`.
  The last two do not check that the pattern matched, and log
  success regardless. `merge_risk_matrix.js:208` escapes only single quotes.
  `build_risk_matrix.py:150` puts the label inside single quotes unescaped. Today each pattern
  matches exactly once (`site/index.html:1449-1451`).
- **Impact:** A `"`, `$&`, `$1`, backslash or apostrophe in a label corrupts a literal. CI's
  script-error check should then catch the broken page. If a `performance: "…"`, `analytics: "…"` or
  `pms: "…"` string ever appears earlier in the file, it would be rewritten instead of `DATA_DATES`,
  silently.
- **Workaround:** Use plain labels in the house style ("31st October 2026"; "31 Oct 2026" for the
  risk matrix). Check the `DATA_DATES` line of `verify_page.js` after each step.
- **Suggested fix:** Validate `--as-on` against a strict pattern; anchor the replacement inside the
  `DATA_DATES` block; assert exactly one match.

### A10. Two tools find MASTER by physical line
**P2 · Closed 19-Oct-2026 (PRs #8, #11) · —**

- **Fixed:** both tools find MASTER with `B.locate`, which refuses a second `window.MASTER = [`
  literal, and write it with blocklib (`merge_direct_equity_returns.js`, PR #8;
  `merge_bond_list.js`, PR #11, with a re-read gate). The evidence below is the code before the fix.

- **What and evidence:** `tools/merge_direct_equity_returns.js:131-135`, `:184` and
  `tools/merge_bond_list.js:56-61`, `:259` look for a line starting `<script>window.MASTER = ` and
  slice from its first `[` to its last `]`. That holds today (`site/index.html:1434`).
- **Impact:** Reformatting `index.html` (MASTER no longer on its own line, or anything containing `]`
  after the array on that line) breaks these tools or corrupts MASTER.
- **Workaround:** Never reformat or pretty-print `index.html`.
- **Suggested fix:** Use `blocklib.read` and `writeBlocks`, like the other tools.

### A11. DE returns join deletes returns the file lacks
**P2 · Closed 19-Oct-2026 (PR #8) · —**

- **Fixed:** a per-tenor coverage gate counts, among matched stocks carrying a tenor, the ones that
  would **lose** it (gains elsewhere cannot hide losses) and fails above 5%, printing a before /
  after / lost table (`merge_direct_equity_returns.js:189-205`). `--allow-coverage-drop` lets
  `--apply` through after the owner accepts it. Repeated ISINs and names: the first row wins for
  both, and repeats are reported. Up to 5% of a tenor can still be lost with exit 0, by design; read
  the `lost` column. The evidence below is the code before the fix.

- **What:** For every matched stock, any return the file lacks is deleted from MASTER.
- **Evidence:** `tools/merge_direct_equity_returns.js:152-155`. The refusal at `:118-125` catches
  only a wholly empty column. Duplicates are handled inconsistently: the ISIN map keeps the last
  row (`:113`), the name map the first (`:115`). Only the top-10 Large Cap gate can block the write
  (`:183`).
- **Impact:** A partly populated tenor column (a vendor glitch) silently blanks that return for many
  stocks in proposals.
- **Workaround:** In the dry run, compare "Direct Equity with returns" and the return range with
  last month; re-request the file if coverage drops. Never force a refusal.
- **Suggested fix:** A per-tenor coverage gate relative to the current block.

### A12. Expense tool: hard-coded sample fund, gate that cannot fail
**P2 · Closed 19-Oct-2026 (PR #8) · —**

- **Fixed:** a missing sample fund prints "SAMPLE skipped"; the count gate compares with the count
  read before the run; Direct-plan writes are counted only when the value changes ("updated N
  (unchanged M)"); the text says "outside 0-8%"; the unused `MISSING` regex is gone. MASTER and
  DIRECT_PERF are written in one atomic write. The read range starts at the sheet's used range, so a
  sheet that does not start at A1 is read correctly. The evidence below is the code before the fix.

- **What:** The tool looks up one named fund for a sample line and dereferences it unguarded. Its
  "MASTER count unchanged" gate compares an array with itself.
- **Evidence:** `tools/merge_expense_exitload.js:131-132` (`Aditya Birla SL Large Cap Fund-Reg(G)`,
  present in MASTER today); `:128` compares `master.length` with `mB.value.length`, the same array
  (`:57`). The log says "(>4%)" (`:94`) but the bound is 8% (`:77`). The `MISSING` regex (`:31`) is
  never used. "DIRECT_PERF.expense updated" (`:92`) counts every write, changed or not (`:84-86`);
  only the MASTER count separates unchanged values (`:80`).
- **Impact:** If SEBI renames that fund or it leaves MASTER, the tool throws a TypeError before
  writing. The step is blocked until the code is edited. The Direct-plan count overstates the
  changes, even on a re-run with the same file.
- **Workaround:** If it throws at `SAMPLE`, change the name to a fund that exists, in a small reviewed
  change.
- **Suggested fix:** Skip the sample when absent; compare the count with the pre-run value; count
  Direct-plan writes only when the value changes.

### A13. Header assumed on row 1 (DE universe, fund managers)
**P2 · Closed 19-Oct-2026 (PR #8) · —**

- **Fixed:** both tools find the header row by its exact column names (case and spaces ignored)
  within the first 30 rows, and refuse a column that appears twice. `merge_fund_managers.js` joins
  exact name, then `prev_name` (a live name always wins), then normalised name; a `prev_name` or
  normalised name shared by two records is reported as ambiguous and not written. The evidence below
  is the code before the fix.

- **What:** Two tools read the first row as the header. In Sep-2026 the expense and exit-load files
  arrived with a "CTB Output" banner above the header, and the DE returns file with three blank rows
  above it (`tools/merge_expense_exitload.js:34`, `tools/merge_direct_equity_returns.js:60`).
  Those tools were changed to search for the header (for example
  `tools/merge_direct_equity_returns.js:60-64`); these two were not.
- **Evidence:** `tools/merge_de_universe.js:29-36`; `tools/merge_fund_managers.js:38-43`.
- **Impact:** A banner row aborts the run with "column layout changed". The failure is safe, but it
  blocks the step.
- **Also:** `merge_fund_managers.js` must run after `bake_month.js`, which rewrites `fund_mgr` from
  the Monitor (see C15). Its normalised-name map keeps the first match (`:86`), so two MASTER names that
  normalise alike could share one roster [inference].
- **Workaround:** Delete the banner rows in a copy of the workbook, keep the original, and note it in
  the update log.
- **Suggested fix:** Find the header by content in both tools.

### A14. DE universe joins by name only; industry never written
**Partly fixed 30-Dec-2026 (TASK-120, PR #150).** Before: P2 · Partly fixed 19-Oct-2026 (PR #8) · Affects the DE universe step

- **Fixed:** exact header names (a new "Sector Code" column can no longer be picked up), the workbook
  is read once, and the dead industry parsing and its header claim are gone (MASTER has no industry
  field). A new listing that equals an existing record's `prev_name` is flagged with `!` before
  `--apply`. **Still open:** the join is by normalised name only (the file has no ISIN), the tool
  never renames or stamps `prev_name`, and the `prev_name` warning does not fail the run. Keep the
  workaround below. The evidence below is the code before the fix.

- **What and evidence:** `tools/merge_de_universe.js` joins on a normalised company name only
  (`:26-27`, `:67`), with no ISIN and no `prev_name`. It parses `industry` (`:32`, `:48`) but never
  writes it (`:66-73`), although its header (`:1`) says it does. The first header matching
  `/sector/` or `/market cap/` wins (`:31-33`). It reads the workbook twice (`:29`).
- **Impact:** A company rename arrives as a new listing plus a stale old record unless reconciled by
  hand. A new column such as "Sector Code" placed earlier would be used silently.
- **Workaround:** Reconcile "in MASTER but not in this month's file" against "new listings"
  (`docs/OPERATING_MANUAL.md` → Data-hygiene traps).
- **Suggested fix:** Join on ISIN if the desk adds it to this file; stamp `prev_name`; match exact
  header names; drop or wire `industry`.

### A15. Risk-matrix name normaliser strips "(Debt)" and similar
**P2 · Closed 19-Oct-2026 (PR #9) · —**

- **Fixed:** `baseName` strips exactly `(G)`, `(D)`, `(Growth)`, `(IDCW…)` and `(Dividend…)`. Only
  the four MASTER names with `(Debt)`, `(Delhi)` or `(Gujarat)` change base name; Sep join tiers are
  unchanged (exact 1,027 / prev_name 32 / plan-base 29). The evidence below is the code before the fix.

- **What and evidence:** `baseName` in `tools/merge_risk_matrix.js:107-113` removes any parenthetical
  that starts with G or D, such as "(Debt)", "(Delhi)" or "(Gujarat)". This contradicts its own
  "whitelist ONLY" comment (`:105-106`). The archaeology pass found four MASTER names affected and
  no collisions today.
- **Impact:** Two future funds that differ only by such a parenthetical could be joined to the wrong
  risk stats [inference].
- **Workaround:** Read the tier-3 joins in the dry run.
- **Suggested fix:** Match the real plan markers exactly.

### A16. SIF Monitor merge can keep an old as-on date
**P2 · Closed 19-Oct-2026 (PR #9) · —**

- **Fixed:** `--as-on` is required (missing → exit 2) and must be a long label; exactly one
  positional workbook, and an unknown flag such as `--html` exits 2. The date the sibling stamps on
  load is cleared before parsing; new gates check that `DATA_DATES.sif` equals `--as-on` and that the
  fallback line exists exactly once. The SIF block and its date land in one atomic write after every
  gate passed. Not checked: that `--as-on` matches the month in the file name. The evidence below is
  the code before the fix.

- **What and evidence:** The source is the first argument that is neither `--as-on` nor `--sibling`
  (`tools/merge_sif_monitor.js:24`), so an unsupported flag such as `--html site/index.html` placed
  before the workbook makes `index.html` the "source". The date comes from the parser (`:61`, `:66`):
  `--as-on`, else a date in the file name, else the workbook's own "as on" cell. If none is found,
  `parseSif` leaves the previous `DATA_DATES.sif` in place (`site/Centricity_SIF_Refresh.js:231-243`)
  and the tool re-stamps it with a fresh "baked from <new file>" comment (`:113`). The
  SIF block is written (`:108`) before the date line is checked (`:112`).
- **Impact:** New SIF numbers can sit under an old as-on date.
- **Workaround:** Always pass `--as-on`; check the "DATA_DATES.sif" line in the dry run.
- **Suggested fix:** Require `--as-on`; check the date line before writing.

### A17. Post-bake analytics tools: heuristic fill, weak gates, file picking
**P2 · Closed 19-Oct-2026 (PR #7) · —**

- **Fixed:** `fill_variant_analytics.js` lists a tie for best sibling as ambiguous and does not fill
  it (no ties in the Sep or Aug workbooks); its header now says entries are replaced. `bake_month.js`
  and `fill_variant_analytics.js` refuse two files for one stem or a missing file or folder (exit 2).
  The DIRECT_PERF gate is relative: below 95% of the current block, or 0 matched, fails (bake and
  rebuild). `rekey_sif_analytics.js` fails and lists any key a store would lose unless
  `--allow-shrink`, skips a SIF whose `sif_raw` equals its name, and shows the siblings' console
  (an error fails the run). `bake_month.js` and `fill_variant_analytics.js` (and `merge_analytics.js`)
  fail a gate on an inline-script error (A23). The evidence below is the code before the fix.

- **`fill_variant_analytics.js`:** picks a plan-variant sibling by rank, then by shortest name
  (`:105`), with no ambiguity report. It crashes with a TypeError if one of the three analytics files
  is missing (`:22`). It replaces last month's entries (`:136-146`) although its header says nothing
  is overwritten (`:6-7`). It swallows inline-script errors (`:45`).
- **`rekey_sif_analytics.js`:** "GATE store sizes unchanged" only prints counts (`:96-97`), while
  `:75` can delete an entry. It needs `sif_raw` on every SIF record (`:66`), so SIFs added by
  `merge_sif_monitor.js` need it too. The sandbox console is muted (`:39`).
- **File picking:** `bake_month.js:23-31` and `fill_variant_analytics.js:22-23` take the first file
  whose name matches, so a duplicate download such as "… (1).xlsx" can be used silently. A missing
  `Analytics/` folder throws an uncaught ENOENT. The `DIRECT_PERF` shrink gate is an absolute floor
  of 1,000 (`bake_month.js:138`), not relative to the current count.
- **Impact:** Two different schemes sharing a plan base could share a look-through [inference]; the
  wrong file can be baked when duplicates sit in the folder.
- **Workaround:** Keep exactly one file per stem in the month folder. Read the five "<- file" lines
  of the bake's dry run, the "filled from a plan-variant sibling" list, and the SIFs reported with no
  analytics.
- **Suggested fix:** Ambiguity reports; refuse duplicate matches; relative shrink gates.

### A18. PMS/Reckoner pin maps duplicated and partly stale
**P2 · Closed 19-Oct-2026 (PR #10) · Affects the PMS step (pins are still set by hand)**

- **Fixed (D75):** `tools/data/pins.json` holds the PMS alias, Reckoner and AIF-performance pins
  (`merge_pms_aif_analytics.js` keeps its own look-through `PIN` map and `add_reckoner_funds.js` its
  `ADD` list, both edited in code with the owner): `pms_alias` (MASTER PMS name →
  scheme key; `repin` entries are re-pointed by `merge_pms_performance.js`, `pin` entries by
  `pin_pms_alias.js`), `reckoner` (deck name → MASTER name, read by `merge_reckoner.js`), and
  `aif_performance` (deck names `merge_aif_performance.js` looks up in `reckoner`). The four maps
  were moved unchanged (12 repin, 5 pin, 12 reckoner, 3 AIF). `trailing_space` lists the names that
  end in a space on purpose; all four tools exit 1 if that list and the data disagree (A25).
  "Still pinned null" is built from the live alias map (4 today). The exit-load year digit must
  stand alone (`(?<![0-9.])1(?![0-9])`), so "12 months: 1%" no longer reads as year 1 or 2.
  **Left as is:** the PMS block is still replaced wholesale, guarded by the MASTER-coverage and
  value-range gates only (there is no drop or category gate and no override flag); the exit-load
  change could not be checked against a real PMS file (B1), so read the `exit_load` changes on the
  next PMS run. The evidence below is the code before the fix.

- **What and evidence:** `REPIN` in `tools/merge_pms_performance.js:20-37` and `PINS` in
  `tools/pin_pms_alias.js:13-31` both pin Emkay and must change together. Every `REPIN` key must
  exist in the new file or the run stops (`:153-154`). `STILL_NULL_NOTES` (`:39-50`) is static and
  stale: it is printed as "still pinned null" whatever the live state, and Emkay is in both `REPIN`
  (`:36`) and the notes (`:43`). The PMS block is replaced wholesale (`:188`), guarded only by the
  MASTER-coverage gate (`:164-166`). The exit-load regex has no word boundary (`:81`)
  [inference: "12 months: 1%" could read as year 2]. `PIN` in `tools/merge_aif_performance.js:26-30`
  duplicates three `merge_reckoner.js` pins. `pin_pms_alias.js` validates against whatever PMS block
  is on disk, so it must run straight after `merge_pms_performance.js --apply`. `PINS` has a
  deliberate trailing space in `'Karma Capital Wealth Builder '` (`:20`); see A25.
- **Impact:** A vendor rename blocks the PMS step until the code is edited. A stale note can mislead
  the reviewer. A wrong pin puts another manager's numbers on a fund (`docs/PRD.md` §12).
- **Workaround:** Expect to edit `REPIN` and `PINS` together each PMS cycle; stop for the owner on
  every pin (D61). Ignore `STILL_NULL_NOTES`; read the "GATE still pinned null" line of
  `pin_pms_alias.js` (`:57`).
- **Suggested fix:** One shared data file for `REPIN`, `PINS` and `PIN`; build the null report from
  live data.

### A19. AIF performance merge carries data forward silently
**Partly fixed 30-Dec-2026 (TASK-120, PR #150).** Before: P2 · Partly fixed 19-Oct-2026 (PR #10) · Affects the Reckoner step

- **Fixed:** "GATE deck layout as expected" fails when the market-cap sub-header is not in the last
  four columns, when no PMS – EQUITY grid with a 2Y column is found, or when the benchmark count
  differs from the stored block. `--allow-layout-change` accepts it after the slides were checked by
  hand; the stored benchmarks are then carried forward. The run prints that benchmark SI is set to
  null. **Still open:** slides are scanned by XML file number, not deck order; no AIF as-on date is
  stored; "GATE every key is a MASTER AIF record" prints but cannot fail. The evidence below is the
  code before the fix.

- **What and evidence:** In `tools/merge_aif_performance.js`, benchmarks are replaced only if their
  count matches; otherwise the old block is kept with a note (`:139-141`). Benchmark SI is forced to
  null (`:136`). The market-cap columns are the last four by position; a mismatch only prints a note
  (`:88-91`). Slides are scanned by XML file number 1–200, not visible order (`:63-64`). The AIF
  block is rebuilt wholesale and no AIF as-on date is stored, so the UI cannot show one. The tool
  rewrites `PMS_PERFORMANCE`, carrying the PMS half from disk (`:185-187`); `merge_pms_performance.js`
  does the reverse (`:187-190`).
- **Impact:** Stale benchmarks or misplaced market-cap splits without a failure. Running the two
  `PMS_PERFORMANCE` writers at the same time would lose one half.
- **Workaround:** Read the "benchmark count differs" and market-allocation notes. Run the two writers
  one after the other.
- **Suggested fix:** Fail on layout notes; record an AIF as-on date.

### A20. `add_reckoner_funds.js`: hard-coded deck facts; re-adds a dropped GIFT City fund
**P2 · Partly fixed 19-Oct-2026 (PR #10) · Affects the refresh only if the deck adds funds (see C4, C5)**

- **Fixed:** before an `ADD` slide number is used, that slide must name the fund, or the run
  refuses and says which slides do; a GIFT City fund is written to `NEW_GIFT` only while this deck
  still names it, with an exact-name presence test; the page and the June sibling are written in one
  `writeFilesAtomic` call after every gate; `--usd-inr` (default 88) sets the USD mn → ₹ crore rate;
  `--pms` is accepted, ignored and reported as deprecated; the dry run exits 1 on a failed gate.
  **Still open:** `ADD` is still hard-coded (slides are not found from the deck index), and PMS
  additions keep their non-schema keys (not removed, to avoid a data change). The evidence below is
  the code before the fix.

- **What and evidence:** `ADD` hard-codes slide numbers per fund (`:30`, `:41`, `:51`, `:65`).
  `--pms` is parsed (`:20`) but never used: the data comes from the baked PMS block. PMS additions get
  non-schema keys (`pe`, `sd*`, `sharpe*`, `sortino*`, `alpha*`, `beta*`, `_pms_source`; `:134-139`)
  despite the "same shape" comment (`:79`). USD mn are converted at a fixed 88 per USD (`:159`). Every
  `--apply` re-adds each GIFT City `ADD` entry to `NEW_GIFT` in `site/Centricity_June_Refresh.js` if
  it is missing (`:199-200`, `:223-234`). One of them, `Motilal Oswal Alternative Investment
  (Inbound)`, was dropped by the Sep-2026 deck; it is still in MASTER and `NEW_GIFT` but is no longer
  a Select key. `NEW_GIFT` is spliced with `indexOf('}];')` (`:206`, `:226`) and the
  "already present" test is a substring match (`:227`). The page is written before the sibling
  (`:216`, `:233`).
- **Impact:** Removing the dropped fund by hand would be undone by the next `--apply`. An `ADD` entry
  copied for a new deck would read the wrong slide.
- **Workaround:** Before any run, update `ADD` for the current deck and remove entries the deck
  dropped. This is a universe change: always confirm with the owner.
- **Suggested fix:** Find slides from the deck index; remove the dead flag; schema-check new records;
  make the FX rate an input.

### A21. Slide tools' gates are weaker than documented
**P2 · Closed 19-Oct-2026 (PR #11) · —**

- **Fixed:** every slide must be 2001×1125 (a fixed size, not the current first image); the
  `EXTRA_SLIDES` literal is found and spliced with blocklib, with no vm; gates re-read the result
  (untouched keys byte-identical, market equals the new slides, every byte outside `EXTRA_SLIDES`
  unchanged). The closing tool also checks that `disclaimer.png` is a PNG and `thankyou.jpg` a JPEG.
  The re-read gates catch splice faults only, which is what was asked. The evidence below is the code
  before the fix.

- **`update_market_slides.js`:** rewrites the whole sibling as line 1 plus
  `window.EXTRA_SLIDES = …` (`:65`), discarding anything else in the file. The reference size is the
  current first market image (`:41`), not 2001×1125. "GATE untouched keys" only prints (`:60-61`).
  The dry run exits 0 on failure (`:68`). It executes the sibling in a vm (`:36`).
- **`update_closing_slides.js`:** the "untouched keys" and "market still N images" gates cannot fail,
  because `next` starts as a copy of the store (`:50`, `:69-74`). File names are fixed
  (`disclaimer.png`, `thankyou.jpg`).
- **Impact:** A wrong-size render passes if the current images are also wrong. A hand edit in
  `Centricity_ExtraSlides.js` outside `EXTRA_SLIDES` is lost.
- **Workaround:** Render at 2001×1125 as documented; look at every slide in the preview.
- **Suggested fix:** Fixed expected dimensions; real before/after comparisons; splice with blocklib.

### A22. Python risk-matrix route unvalidated and unguarded
**P2 · Partly fixed 19-Oct-2026 (PR #9) · —**

- **Fixed:** argparse takes exactly four positionals plus `--rf` (decimal, default 0.045); any misuse
  exits 2 before anything is read. The output must be a `.js` path outside `site/`, not one of the
  inputs, in an existing folder; it is written to a temp file and renamed. The label must be a plain
  short date. A `prev_name` tier joins renamed funds. NAV and benchmark values ≤ 0 count as missing,
  near-zero dispersions are guarded, non-finite values are dropped, and the run stops (exit 1) on two
  MASTER literals, duplicate dates, a missing benchmark column or less than 5 years of history.
  Sep-2026 run (scratch output): 1,086 of 1,088 joined. **Still open:** not validated for
  production (it agrees with the live matrix on most fields, `co` least); Rf to confirm (C11); it
  reads only the inline MASTER. The evidence below is the code before the fix.

- **What and evidence:** `tools/build_risk_matrix.py` has no dry run and writes its fourth argument
  unconditionally (`:16`, `:152`), so swapped arguments could overwrite `site/index.html`. The label
  is quoted unescaped (`:150`). Rf is hard-coded at 4.5% (`:17`, see C11). `raw.iloc[1:]` drops the
  first data row (`:25`), which assumes a second header row [inference]. The name join has exact,
  IDCW→(G) and single-base tiers (`:108-114`) but no `prev_name` tier; per the operating manual, 32
  funds joined only through `prev_name` in Sep (via `merge_risk_matrix.js`). It reads only the
  baseline MASTER (`:96`). Edge data (zero tracking error, no down days) can crash it. It has never
  run against pandas 3.x, which is what is installed.
- **Workaround:** Keep using `merge_risk_matrix.js`, the route used for Aug and Sep. To try Python,
  write the output to a scratch path, never into `site/`.
- **Suggested fix:** A validated run, argument checks and a `prev_name` tier.
- **Update 2-Nov-2026:** MOD-02 proposal (not decided): retire `tools/build_risk_matrix.py` and the Python runbook after one verified month on the pack route (TASK-057).

### A23. `verify_page.js` and the vm tools hide real errors
**Closed 30-Dec-2026 (TASK-120, PR #150).** Before: P2 · Partly fixed 19-Oct-2026 (PRs #3, #7) · —

- **Fixed:** `verify_page.js` hides only the exact "React / ReactDOM / Chart / XLSX / PptxGenJS is
  not defined" messages, so a typo's ReferenceError counts; it defaults to `site/` and exits 1 on a
  missing sibling, duplicate names, a page not ending `</html>`, a script error or a Select key
  missing from MASTER (PR #3). `bake_month.js`, `fill_variant_analytics.js` and `merge_analytics.js`
  fail "GATE sandbox inline blocks" on any other inline-script error; `rekey_sif_analytics.js` shows
  the siblings' warnings and errors and fails on an error (PR #7). **Still open:** no count is
  compared with a baseline (compare with `docs/PROJECT_STATE.md` by hand); a protocol-relative
  `src` would still count as a missing sibling; the script regex is still lazy. The evidence below
  is the code before the fix.

- **What and evidence:** `tools/verify_page.js:78` drops every error whose message contains
  " is not defined", or mentions React, ReactDOM, Chart, XLSX or PptxGenJS. The script never exits
  non-zero on a failed check (CI greps its output instead). It has no default folder (`:7-8`: no argument gives a TypeError). Only `/^https?:/` counts
  as a CDN (`:37`), so a protocol-relative `src` would show as a missing sibling. The script regex is
  lazy (`:30`). In the bake tools, `bake_month.js:69` logs and ignores inline-block errors,
  `fill_variant_analytics.js:45` swallows them, and `rekey_sif_analytics.js:39` mutes the sibling
  console.
- **Impact:** CI's parity gate (`.github/workflows/pages.yml`) would pass a page with a genuine
  ReferenceError from a typo, and automatic publishing (D61) would ship it. The gate checks
  structure (siblings present, duplicates, `</html>`, script errors, Select canary), not counts, so
  data regressions rely on the tool gates and human review.
- **Workaround:** After every change, load the page with `npm run serve` and check the console
  (`docs/TESTING.md`). Compare the counts with `docs/PROJECT_STATE.md`.
- **Suggested fix:** Filter only the exact "React is not defined" family of messages; exit non-zero
  on failure; compare counts against a committed baseline.

### A24. Shared libraries: latent parsing hazards
**Partly fixed 30-Dec-2026 (TASK-120, PR #150).** Before: P2 · Partly fixed 16-Oct-2026 (PR #3) · —

- **Fixed (blocklib):** `locate` refuses a prefix with more than one literal assignment, and
  `spliceBlocks` refuses duplicate or overlapping prefixes in one write. **Still open:** the
  `pptx.js`, `reck_parse.js` and `reck_narrative.js` points below are unchanged. The evidence below
  is the code before the fix.

- **`tools/lib/blocklib.js`:** finds the first occurrence of a prefix (`:25`). A JSON-looking literal
  inserted above a data block would be targeted silently. Overlapping prefixes in one call are not
  detected (`:43-45`).
- **`tools/lib/pptx.js`:** scans the whole file for central-directory signatures (`:8`) and estimates
  compressed sizes when the local header has none (`:18-24`) [inference: a false signature or a
  zip64 descriptor could mis-read an entry]. It decodes only decimal entities (`:39`).
- **`tools/lib/reck_parse.js`:** run directly, it writes to `argv[3]` with no guard (`:45-47`), so a
  mistyped `site/index.html` would be overwritten. The `BENCH` regex (`:8`) skips any row named like
  a benchmark (for example one ending in "Index").
- **`tools/lib/reck_narrative.js`:** `details()` returns only the first qualifying table (`:60`).
- **Workaround:** Never run `reck_parse.js` with an output path inside `site/`; read the ADDED
  rationale in Reckoner dry runs.
- **Suggested fix:** As listed; low priority.

### A25. Invisible characters that must survive any edit
**P2 · Partly fixed 19-Oct-2026 (PRs #7, #9–#11, #15) · —**

- **Fixed:** the NUL separator in `rename_schemes.js` is now `'\u0000'`, and the no-break spaces in
  `rename_schemes.js`, `tools/lib/direct_perf.js` (the bake's old parser), `merge_risk_matrix.js` and
  `merge_bond_list.js` are `\u00A0` escapes. The trailing-space pin names moved to
  `tools/data/pins.json`, whose `trailing_space` list the four pin tools check (A18). `'DEBT AIF '`
  and `'Unlisted Equity '` stay in `merge_reckoner.js`, commented as data. PR #15 replaced the last
  two literal no-break spaces (`tools/merge_fund_managers.js:112`,
  `tools/merge_pms_aif_analytics.js:70`) with escapes; no literal U+00A0 or NUL is left in `tools/`.
  **Still open:** the `.gitattributes` comment still says `rename_schemes.js` holds a NUL (harmless).
  The evidence below is the code before the fix.

- **What and evidence:** A NUL byte is the tier-3 key separator in `tools/rename_schemes.js:146`.
  Literal no-break spaces (U+00A0) sit inside regexes at `rename_schemes.js:86`, `:95`,
  `bake_month.js:271`, `merge_risk_matrix.js:108`, `merge_pms_aif_analytics.js:53` and
  `merge_bond_list.js:50`. Trailing spaces are deliberate in keys that match live data:
  `pin_pms_alias.js:20` (`'Karma Capital Wealth Builder '`), `merge_reckoner.js:83` (`'DEBT AIF '`),
  `:95` (`'Unlisted Equity '`), `add_reckoner_funds.js:57-58`. `.gitattributes` forces text diffs for
  `rename_schemes.js`, which git would otherwise treat as binary.
- **Impact:** An editor, formatter or "trim trailing whitespace" setting silently changes join keys,
  so renames, pins and Select sheets stop matching.
- **Workaround:** Edit these files with a tool that preserves bytes; check that `git diff` shows only
  the intended change.
- **Suggested fix:** Replace NUL and NBSP with `\u0000` and `\u00A0` escapes (same behaviour);
  comment the trailing-space keys, which are data.

### A26. One-off tools are not safe to re-run blindly
**P3 · Closed 19-Oct-2026 (PR #11) · —**

- **Fixed:** `split_sif_add_mld.js` inserts the MLD record only when it is missing and reports any
  difference from its values (comments now say 30 SIFs); `fold_duplicate_names.js` stops (exit 1)
  when the IRR sibling is missing or does not parse, and treats `Centricity_Risk_Matrix.js` as
  optional (R5); `fold_index_funds.js` reports, never fixes, a product_class "Index Fund" that a
  sibling brings back at load (live: 7,682 records, 0). The 12 legacy SIF rows remain for C1. The
  evidence below is the code before the fix.

- `tools/split_sif_add_mld.js` upserts the Neo MLD record from hard-coded values on every `--apply`
  (`:86-93`), reverting later desk edits to it. Its comments say 28 SIFs (`:13`, `:75`); the sibling
  has 30. The 12 legacy `SIF` rows are still in the embedded MASTER, so folding the SIF sibling (C1)
  must handle them.
- `tools/fold_duplicate_names.js` skips the IRR sibling, and its gates, with only a log line if the
  file is missing or unparsable (`:220-222`).
- `tools/fold_index_funds.js` inspects only the embedded MASTER, not what siblings add at load
  [inference].
- All three are already applied and are no-ops today. Run them only for the problem they fix
  (`docs/OPERATING_MANUAL.md` → Traps), dry run first.

### A27. Rehearsal harness cannot compare page-code changes
**P3 · Closed 21-Oct-2026 (PR #23) · —**

- **Fixed:** `--old-site <dir>` seeds the old side from another site folder (normally the old
  checkout's `site/`); without `--old`, this checkout's tools run on both sides. Because the two
  outputs then always differ in the seeded page code, the harness prints a data verdict (`OLD and
  NEW data: IDENTICAL` / `DIFFER`): blocks and `DATA_DATES` compared, page code outside the blocks
  required to equal each side's seed, siblings required unwritten or equal. A step that cannot start
  now logs `*** spawn failed` instead of a bare `exit=null`. Checked (21-Oct-2026): a page-code-only change (C17/C18) gives data IDENTICAL on three cases;
  the C19 parser change gives MASTER only, 223 records (the 215 plus the 8 pending renames the case
  applies first; `docs/TESTING.md` §2.3). The evidence below is the state before the fix.

- **What and evidence:** `tools/dev/rehearse.js` seeds both the old and the new side from
  `<new root>/site` (`:9`, `:21`, `:38-39`). `bake_month.js` and the other vm tools run the parsers
  of the `index.html` they are given, so both sides run the **new** page parser, and a change to
  page code (such as the C19 parser fix) shows as `IDENTICAL`.
- **Impact:** a page-parser change cannot be proven behaviour-preserving with `npm run rehearse`.
  The C19 change was checked by hand instead: the September chain run on two scratch copies, one
  with `main`'s `index.html` (C19, *Verification*).
- **Suggested fix:** an `--old-site <dir>` option that seeds the old side from the old checkout's
  `site/`.

### A28. `tools/lib/pptx.js` fails on some decks
**Closed 30-Dec-2026 (TASK-120, PR #150).** Before: P3 · Open · —

- **What (found 25-Oct-2026 while filing the handover export):** for an entry stored with a data
  descriptor, `entries().get()` estimates the compressed size from the next local header
  (`tools/lib/pptx.js:19-26`). On the Oct-2026 and June-2026 market-pager decks this throws
  `Z_DATA_ERROR` on media and chart entries. A reader that takes sizes from the central directory
  works. Separately, a truncated download (the 17-Sep copy of the September Reckoner has no zip
  central directory) reads as 0 slides instead of failing loudly.
- **Impact:** none found in production. Slide XML reads, which `merge_reckoner.js` and
  `merge_aif_performance.js` use, worked on every deck tested. A truncated deck would give a dry run
  with 0 rows rather than a clear refusal.
- **Suggested fix:** read sizes from the central directory, and refuse a file without one.

### A29. Two PMS/AIF holdings parsers: the page's Section 7 upload and `merge_pms_aif_analytics.js`
**P2 · Open (needs investigation) · —**

- **What (found 28-Oct-2026 during the MOD-01 handover reconstruction):** PMS/AIF holdings are parsed
  by two independent pieces of code.
  - `REFRESH.parsePMSHoldings` (`site/index.html:3824`, grep `parsePMSHoldings = async`) runs when a
    user uploads a statement in Section 7 (`:7146`, `:7172`). It matches schemes within the chosen
    product class, and for a scheme it cannot match it creates a new MASTER PMS/AIF row: the IRR band
    comes from `PMS_AIF_TERMS`, else a default of 15–17% (PMS) or 16–18% (AIF), and 1Y = 3Y = 5Y =
    the band mid-point (`:3911-3923`).
  - `tools/merge_pms_aif_analytics.js:95-140` has its own parser for the monthly "PMS & AIF
    Analytics" workbook: it resolves names through its own `PIN` map, never creates MASTER rows
    (unmatched schemes are only listed), scales the fraction column by 100 and rounds with `r2`.
- **Evidence:** both read on 30-Oct-2026 at `2b2a397`. No entry named `parsePMSHoldings` before this
  one. Nobody has run both on the same workbook, so whether they give the same look-through (or
  even accept the same layout) is **unknown: needs investigation**.
- **Impact:** latent drift. A fix or a format change made in one parser does not reach the other, so a
  session upload and the monthly tool can disagree on a fund's holdings. The upload path also writes
  expected returns as track record (C28), for the session only.
- **Who sees it:** the Products team (Equity Analytics look-through of an uploaded PMS/AIF); clients
  only if such a proposal is exported in that session.
- **Suggested fix:** run both on one month's file (the July-2026 workbook, B6) and compare; then keep
  one parser (the tool could run the page's, as the bake does for the MF Monitor) or document why
  they differ.
- **Related:** A3, B6, C28, D49; TASK-068 (`docs/project-control/TASK_REGISTER.md`).

### A30. A sibling that fails is invisible to `verify_page.js` and CI
**Closed 30-Dec-2026 (TASK-120, PR #150).** Before: P2 · Open · Affects any refresh that changes a sibling

- **What (found 28-Oct-2026 during the MOD-01 handover reconstruction):** siblings 3–5 wrap their
  whole body in `try { … } catch (e) { console.error(…) }`: `site/Centricity_June_Refresh.js:6`,
  `:19`; `site/Centricity_IRR_Offshore.js:8`, `:31`; `site/Centricity_SIF_Refresh.js:27`, `:260-261`.
  An exception inside a sibling is caught and logged, never thrown. `tools/verify_page.js` counts
  only thrown errors (`:28-32`) and fails only on a missing sibling, duplicate names, a missing
  `</html>`, a thrown script error or a Select key missing from MASTER (`:90-96`); the CI parity gate
  greps the same output (`.github/workflows/pages.yml:47-61`).
- **Evidence:** code read on 30-Oct-2026. Not reproduced with a deliberately broken sibling
  [inference from code].
- **Impact:** a deploy whose sibling throws part-way would pass CI and publish automatically (D61)
  while the page silently loses sibling-owned data: the GIFT City bucket and 12 PMS/AIF
  look-throughs (June), the IRR bands and offshore funds (IRR/Offshore), the 30 SIF rows and
  `DATA_DATES.sif` (SIF). Only the counts `verify_page.js` prints would change, and nothing compares
  them with a baseline (A23). The one tool that surfaces a sibling's `console.error` and fails is
  `tools/rekey_sif_analytics.js` (`:52-80`, `:126`).
- **Who sees it:** every user of the live site and every client deck or workbook exported from it,
  until someone notices the missing data.
- **Workaround:** after any change to a sibling, compare the `verify_page.js` counts with
  `docs/PROJECT_STATE.md` (MASTER effective 7,682; `DATA_DATES.sif`) and load the page to check the
  console for "override failed".
- **Suggested fix:** let `verify_page.js` capture `console.error` from the sibling scripts (or have
  each sibling set a failure flag) and fail on it; change the `pages.yml` greps in the same PR.
- **Related:** A23, A31, C1, D57, D61, D63; TASK-042.

### A31. Two CLAUDE.md invariants are not enforced by `verify_page.js` or CI
**Closed 30-Dec-2026 (TASK-120, PR #150).** Before: P2 · Open · Affects every refresh (check both by hand)

- **What (found 28-Oct-2026 during the MOD-01 handover reconstruction):** CLAUDE.md rule 9 names four
  invariants. `verify_page.js` and the CI parity gate enforce two of them: 0 duplicate MASTER names
  and every Centricity Select key in MASTER (`tools/verify_page.js:90-96`;
  `.github/workflows/pages.yml:47-61`). The other two are checked only inside single tools:
  - "the top-10 Direct Equity by market cap are Large Cap": `tools/merge_de_universe.js:134-139` and
    `tools/merge_direct_equity_returns.js:185-188` (exit 1);
  - "`DATA_DATES.sif` is not —": the `tools/merge_sif_monitor.js` gates (`:146-147`).
  `verify_page.js` only prints `DATA_DATES` (`:72`).
- **Evidence:** code read on 30-Oct-2026. Both invariants hold today: the 10 largest Direct Equity
  rows by `mktcap` are "Large Cap" and the effective `DATA_DATES.sif` is "30th September 2026"
  (`verify_page.js`, 28-Oct-2026).
- **Impact:** a hand edit, a failing sibling (A30) or a run that skips those tools could break either
  invariant and still pass CI and publish (D61). A mislabelled top-10 misstates the market-cap split
  of proposals holding those stocks. The page reads `DATA_DATES.sif` only in the SIF upload card's
  hint (`site/index.html:7232`), so "—" there is mainly a sign that the SIF sibling did not apply.
- **Who sees it:** clients and the Products team, only if a break happens.
- **Workaround:** after every refresh, read `DATA_DATES` in the `verify_page.js` output and check the
  top-10 Direct Equity by `mktcap` with a short Node query.
- **Suggested fix:** add both checks to the `verify_page.js` hard failures and the matching
  `pages.yml` greps in one PR.
- **Related:** A23, A30, D57, D63; TASK-042.

### A32. tool_inputs.test.js covers only part of the tool CLI contract
**Closed 30-Dec-2026 (TASK-120, PR #150).** Before: P3 | Open (engineering) | -

- **What (found 2-Nov-2026, TASK-016 audit, interfaces-architecture D-01):**
  `tools/test/tool_inputs.test.js` holds 43 cases over all 25 tools: 18 "missing source", 21 "bad
  `--html`", 1 "bad `--sibling`", 2 "missing folder" and 1 "bad folder". None exercises an unknown
  flag, a stray word, a flag without a value, a bad or missing `--as-on`, or a missing `--html` on
  `merge_pms_performance.js`, `pin_pms_alias.js` and `merge_reckoner.js`.
- **Evidence:** all 25 tools behave correctly today (checked by hand, 2-Nov-2026).
- **Impact:** a regression in the strict CLI parsing would not fail `npm test` or CI.
  INTERFACE_CONTRACTS section 5.1 and ARCHITECTURE section 9 named the test as the guard for these
  rules; their wording is corrected.
- **Suggested fix:** extend the test (TASK-076).
- **Related:** A23, A30, A31; TASK-076.

---

## B. Monthly-cycle gaps at handover

### B1. No PMS performance file transferred; PMS is 31-Jul-2026 data under a 31-Aug-2026 label
**Closed 30-Dec-2026 (TASK-110: PMS as on 30-Nov-2026).** Before: P2 · Open (desk) · Blocks the PMS step

**Update 3-Dec-2026 (TASK-093 group B, not merged):** the owner chose the November one-pager's October returns for Neo Yield Enhancer (1Y 11.25%, labelled before fees; slide 74) and Sundaram F.I.R.S.T. (1Y 8.26%, Moderate variant, not confirmed as after fees; slide 76); the 31-Jul row is no longer shown.

**Update 20-Nov-2026 (November 2026 Reckoner run, D108):** PMS performance now as on 31-Oct-2026 for 27 of 29 MASTER PMS (deck slides 18-19 and 75; APMI's reported figures for four) under `DATA_DATES.pms` "31st October 2026". Neo Yield Enhancer keeps its 31-Jul net row under that label (the deck gives gross figures only; the desk is asked for net figures), and Sundaram F.I.R.S.T. has no source. Update log 2026-10, Run 4.

**Update 19-Nov-2026 (October 2026 Reckoner run, D95, D105):** PMS performance now as on 30-Sep-2026 for 27 of 29 MASTER PMS (Neo Yield Enhancer keeps its 31-Jul net row until net 30-Sep figures come; Sundaram F.I.R.S.T. has no source) under `DATA_DATES.pms` "30th September 2026", with the AIF rows. Closes when the repeatable route (TASK-082) exists; later-run risks: C57.

**Update 18-Nov-2026 (D105).** The owner approved the label "30th September 2026" (DEC-OPEN-04 answered). B1 closes when the October Reckoner run (TASK-020) is merged.

**Update 18-Nov-2026 (D102).** The owner chose one date for the PMS and AIF tables: performance as on 30-Sep-2026 (the deck, and APMI where the deck has no 30-Sep row). The label (DEC-OPEN-04) is to be confirmed; if it becomes "30th September 2026", B1 closes with the October Reckoner run.

- **Evidence:** No `PMS_Scheme_Performance_*` file is in any `monthly-updates/` folder. The
  "PMS & AIF Performance <Month>" files of Apr and May are a different format and are not
  substitutes. `site/index.html:1451` has `pms: "31st August 2026"`; `docs/PRD.md` §11.3 marks PMS as
  one cycle behind. The template named in `docs/runbooks/PMS_Performance_Update_Prompt.md:3` is also
  absent.
- **25-Oct-2026 (handover export):** the export's earlier `PMS_Scheme_Performance` files are now
  filed in the month folders (`docs/update-log/2026-10-23_handover-export.md`); none holds 31-Aug or
  later data. The live block equals `2026-07_Jul-2026/PMS_Scheme_Performance_31st August 2026.xlsx`,
  whose content is **31-Jul-2026** data: its newest Risk Ratios Date is 31-Jul, and its returns match
  the August-2026 Reckoner ("as on July 31st"), not the September deck. Commit `ac4347b` (28-Sep-2026)
  moved the label from "31st July 2026". AIF performance (from the September deck) really is 31-Aug.
  Relabelling `DATA_DATES.pms` is a data change for the owner.
- **Impact:** `merge_pms_performance.js` and `pin_pms_alias.js` cannot run; PMS returns stay at
  31-Jul-2026 data.
- **Action:** Ask the desk for the Sep-2026 and Oct-2026 files and file them in the month folders.
- **Severity (corrected 28-Oct-2026):** P2, as here; this register is authoritative for severity.
  `docs/PROJECT_STATE.md` lists B1 under "Owner decisions from the handover export (P1)"; there the
  "(P1)" reads as the urgency of that group of decisions, not B1's severity [inference]. The owner
  may raise it.
- **Update 9-Nov-2026 (D95):** the owner's October task list says the PMS and AIF performance can be taken from the Monthly Investment Reckoner. A desk PMS file is no longer the only route, but no tool reads the PMS grid of the Reckoner yet (`merge_pms_performance.js` reads the vendor file, which is not coming), and the PMS label then changes together with the data (option (b) of DEC-OPEN-04; MOD-02's reading, INFERRED). B1 closes with the first Reckoner-fed PMS update, which folds TASK-025 into it. Until then the live PMS block stays 31-Jul-2026 data under the "31st August 2026" label (`verify_page` prints `DATA_DATES.pms` = "31st August 2026" on 17-Nov-2026). OPS-01's local report of 9-Nov-2026 says the PMS slide of the "October 2026" deck is dated "Aug 31st, 2026" (NOT RUN against the deck in the 17-Nov-2026 sweep): a PMS update from that deck would then move PMS to 31-Aug-2026 data, not 30-Sep-2026.

### B2. Live Sep-2026 Reckoner deck not in the pack
**Closed 30-Dec-2026 (TASK-110: the December Reckoner is applied).** Before: P2 · Partly fixed 25-Oct-2026 (handover export) · Open (desk) for the Oct-2026 deck · Blocks the Reckoner and AIF steps

**Update 19-Nov-2026:** the "October 2026" deck (data as on 30-Sep-2026) was applied in the October 2026 Reckoner run (branch `data/2026-09-5`; D98, D101, D102, D105).

- **Evidence:** Only `monthly-updates/2026-07_Jul-2026/Monthly Investment Reckoner - August 2026.pptx`
  (as on 31-Jul) was transferred. The Sep-2026 deck (as on 31-Aug), which produced today's
  `CENTRICITY_SELECT` and AIF performance, stayed on the outgoing owner's Desktop.
- **Impact:** The Reckoner steps need the Oct-2026 deck (as on 30-Sep). Today's Select block cannot
  be reproduced from archived inputs.
- **Action:** Request the Oct-2026 deck. Ask the outgoing owner for the Sep-2026 deck for the archive.
- **Partly fixed 25-Oct-2026:** the Sep-2026 deck (31-Aug data) came with the handover export and is
  filed as `monthly-updates/2026-08_Aug-2026/Monthly Investment Reckoner - September 2026 (re-issue
  2026-10-08 1652).pptx`. Dry runs on a scratch copy reproduce the live AIF block (12 → 12, values
  unchanged) and the Select membership (178 → 178, 33 categories); retained entries keep their text by
  design, so this is not a field-by-field match. The Oct-2026 deck was still missing then.
- **Update 9-Nov-2026 (OPS-01 dry runs; nothing applied; read from its local reports):** the "October 2026" deck (data as on 30-Sep-2026) arrived and is filed in `monthly-updates/2026-09_Sep-2026/`. Step 14 (`merge_reckoner.js`) exited 1: the Centricity Select block would go 178 -> 171 (+5 added, -12 dropped); the gate "dropped versus no master match in the same category" and the gate "drops within 5%" FAIL (the first needs a pin or a universe change, the second an owner-only `--accept-drops 12`); 5 deck names have no MASTER match (3 AIFs, 2 PMS names; `add_reckoner_funds.js` is HIGH risk). Step 15 (`merge_aif_performance.js`) exited 1: the gate "MASTER AIF funds with performance" FAIL (12 -> 7). Pins, additions and drops are owner decisions (DEC-OPEN-11 neighbourhood); none is approved on 17-Nov-2026. Local-only report: `monthly-updates/2026-09_Sep-2026/_review/14-15_runA_dry_gates_2026-11-09.md`.

### B3. Sep market deck in the pack is the superseded first issue
**P2 · Closed 25-Oct-2026 (handover export) · —**

- **Evidence:** `monthly-updates/2026-09_Sep-2026/Monthly Outlook Pagers_Oct 2026.pptx` was saved at
  11:28 IST on 13-Oct-2026, and its slide 6 is titled "OVERALL MARKET UPDATE – August 2026". The six
  live `EXTRA_SLIDES.market` images came from the 17:14 re-issue (`docs/OPERATING_MANUAL.md` →
  Refreshing the Market Update slides), which is not in the pack.
- **Impact:** Re-rendering from this copy would publish outdated slides.
- **Action:** Do not render from it. Ask for the final issue every month; re-issues keep the same
  file name.
- **Closed 25-Oct-2026:** the 17:14 re-issue came with the handover export and is filed as
  `monthly-updates/2026-09_Sep-2026/Monthly Outlook Pagers_Oct 2026 (re-issue 2026-10-13 1714).pptx`
  (slide 6 "– September 2026"; the export's renders of it equal the six live images). The 11:28 first
  issue moved to `2026-09_Sep-2026/_superseded/`.

### B4. Sep analytics workbooks carry no SIF holdings
**P2 · Open (desk) · Affects the analytics step**

- **Evidence:** Checked on 16-Oct-2026: none of the 30 SIF workbook names (`sif_raw`) appears in the
  Sep Equity or Hybrid Analytics. The Aug workbooks carry 13 and 13 by exact name (the archaeology
  pass counted 16 equity and 13 hybrid). `DATA_DATES.analytics` still reads 30th September 2026.
- **Impact:** SIF look-through is Aug data under a 30-Sep label, and it ages every month the desk
  leaves SIFs out. See also C8.
- **Action:** Ask the desk to keep SIF schemes in the analytics workbooks.

### B5. Fund-manager data stops at 31-Aug-2026
**P2 · Open (desk) · Affects the fund-manager step**

- **Evidence:** No Fund Manager Data file in the Sep folder. The newest is
  `monthly-updates/2026-08_Aug-2026/Fund Manager Data_31st Aug 2026.xlsx` (`docs/PRD.md` §11.3).
  The live `fund_mgr` values are no longer that roster (C15).
- **Action:** Request Fund Manager Data, in the stints layout, every month.

### B6. PMS/AIF look-through stops at 31-Jul-2026
**P2 · Open (desk) · Affects the refresh when the file arrives**

- **Evidence:** The newest look-through workbook is
  `monthly-updates/2026-07_Jul-2026/Analytics/PMS & AIF Analytics July 2026.xlsx`; none exists for Aug
  or Sep.
- **Action:** Request it. When it arrives, see A3.

### B7. Periodic inputs missing from the pack
**P3 · Partly fixed 25-Oct-2026 (handover export) · Open (desk) · —**

- Never transferred: `Topic Slides, Disclaimer & Thank You Slide.pptx`; the Bond List of 06-Aug-2026
  (only 08-Jun is present; see A1); `SIF Master List_Jul 2026` (only June, with 28 schemes; the live
  sibling has 30).
- `Exit Load & Expected IRR Return Range.xlsx` exists only as the April copy. It is the source of the
  hand-maintained IRR map in `site/Centricity_IRR_Offshore.js`, and `docs/PRD.md` §11.1 omits it
  from the monthly inputs.
- Until the desk resends them, these refreshes cannot be repeated or audited.
- **Partly fixed 25-Oct-2026:** the Bond List of 06-Aug-2026 came with the handover export and is
  filed in `monthly-updates/2026-08_Aug-2026/` (a dry run reproduces the 36 live Invictus bonds). The
  closing-slides decks are in the export (`04_slides/source_decks/`) but are not filed until the
  owner decides (`docs/INPUT_FILES.md` P5). The April-folder IRR file is not an April issue: it is the
  23-Jun-2026 file, the source of the live IRR map. Still missing: a SIF Master List after June and a
  current IRR file.

### B8. NAV Data and Fund Risk Ratios were made in-house; nobody builds them now
**P1 | Open (bridge live 17-Dec-2026, TASK-022, D136; closes after one verified monthly pack) | No longer blocks: the Portfolio Matrix is fed from the data pack**

**Update 17-Dec-2026 (TASK-022, D136; PR #129, merge `7b019b3`, live 17-Dec-2026, site content S40):** #12 is now made by `tools/datapack_risk_workbook.js` from the MF
Screener's data pack and merged by `tools/merge_risk_matrix.js`; the table is as on 15-Oct-2026. #17 (NAV Data) is no
longer needed by the production route. This entry closes after one verified monthly pack.

- **What:** `docs/INPUT_FILES.md` lists #12 (`Fund Risk Ratios & 3Y Rolling`) and #17 (`NAV Data`)
  as desk or vendor files (corrected 28-Oct-2026: it did until `11d5c0a`, PR #28, which now marks
  both "made in-house"). The handover export shows the outgoing owner made both with Claude. The
  toolchain is in `05_project_working_folder/_nav_risk_toolchain/` (PowerShell + C#):
  - `AmfiFetch.ps1` downloads AMFI NAV history;
  - five Nifty index files are downloaded by hand from niftyindices.com;
  - `Calc.cs` / `Metrics.cs` and the month scripts write both workbooks.

  Its outputs are byte-identical to the Aug and Sep workbooks we hold.
- **Impact:** the desk will not send these files, so the Oct-2026 risk matrix has no producer.
  The repo's only alternative, `tools/build_risk_matrix.py`, is unvalidated (A22), and it differs on
  Sortino (C35) and on the start of the 3-year window. Rf 4.5% is the default of the `--rf` argument
  in `build_risk_matrix.py` and is hard-coded in the in-house C# toolchain (C11; corrected
  2-Nov-2026).
- **Options (owner):**
  - port the core of the toolchain (about 12 scripts) to Node in `tools/`, with a Sep-2026 regression
    test that must reproduce the live workbook;
  - validate and align `build_risk_matrix.py` instead;
  - or ask the desk to take it on.

  Decide C35 and C11 first.
- Also correct `docs/INPUT_FILES.md` (#12, #17) and `docs/MONTHLY_UPDATE_PROCESS.md`, which still
  list both among the desk's files. **Corrected 28-Oct-2026:** both were corrected in `11d5c0a`
  (PR #28). The stale lists that remain are `docs/HANDOVER.md` §5 and
  `monthly-updates/00_INBOX/README.md` rows 12 and 17 (E8); the same stale sentence is in
  `docs/update-log/2026-10-23_handover-export.md:207-209`.

**Answered 2-Nov-2026 (D86):** the owner answered DEC-OPEN-01 in chat: get the data from the Centricity MF
Screener (a sign-in-only page; its address is not recorded here), and the owner will share the files every
month like the two packs attached. The packs are zips of JSON and CSV (export contract `pr-datapack-v1`),
not Excel, and the October pack is PROVISIONAL. This is none of the three options above. MOD-02's reading
(INFERRED): the two workbooks are not rebuilt in-house; from the October 2026 cycle the Portfolio Matrix
(the `RISK_MATRIX` block) is fed from the Screener's monthly data pack. TASK-022 is re-scoped to that
bridge (risk class HIGH). The pack defines several ratios differently from the live table (C46;
DEC-OPEN-30 to DEC-OPEN-33 are open). If the build is not merged when step 10 of the October cycle is
reached, the cycle runs without that step and the page keeps '30 Sep 2026'. This entry stays open and
closes after one verified month on the pack route (T8 of the plan; analysis record
`docs/update-log/2026-11-02_datapack-feasibility.md`).

**Update 9-Nov-2026 (D92, D93):** the owner answered DEC-OPEN-30, -31 and -32 (see C46): the October Portfolio Matrix shows the dashboard's Sortino with a note (D92), accepts the four other changes of the pack's definitions (D93; the one-time waiver of the coverage gate is used only after the owner has read the list of the funds that lose their ratios), and the computed ratios may appear on the public page and in client decks (a note on D86). DEC-OPEN-33 (the PROVISIONAL pack) is still open. No bridge tool is on `main` on 17-Nov-2026 (the `tools/` tree is unchanged since PR #26) and the page keeps '30 Sep 2026' (`verify_page`: `DATA_DATES.riskMatrix`). If the bridge is not merged when step 10 of the October cycle is reached, the cycle runs without it (D86, D93).

**Corrected (TASK-018, E8; effective at the merge):** the stale lists named above (`docs/HANDOVER.md` section 5 and rows 12
and 17 of the inbox README) now say that the two inputs are not desk files, and the export log carries a
dated correction note.

### B9. April folder holds a mid-May monitor; a true 30-Apr monitor is held
**P3 · Open (owner decision) · —**

`monthly-updates/2026-04_Apr-2026/` holds `Daily MF monitor_15th May 2026.xlsx` as the April
Regular monitor (returns as on 17-May). The handover export has a true month-end
`MF Monitor_30th April 2026.xlsx` (A3 and B12 read 30-Apr; 2,079 fund rows). It was **held**, not
filed. Decide whether it becomes the April file, with the 15-May copy moved to `_superseded/`.
History only: no live data depends on April.

### B10. A monitor's "As on" cell is not its NAV date
**Partly fixed 30-Dec-2026 (TASK-120, PR #150).** Before: P2 | Open (process: test the NAV date before every bake; re-exports as on 31-Oct-2026 requested) | Affects every MF and SIF cycle

**Update 18-Nov-2026 (D99).** The owner chose to keep the 2-Nov Regular and SIF files for October under the label "31st October 2026" (no re-export); D91's stop is waived for October only. The process rule stays for later months.

- **What (found 9-Nov-2026 in the October preparation, MOD-02 and OPS-01):** the "As on" text of a monitor (cell A2 of
  the Regular and Direct monitors; an Excel serial in cell A2 of the SIF monitor) is the export setting, not the date of
  the NAVs. A Regular monitor exported "as on 2-Nov-2026" carried 2-Nov NAVs, not 30-Oct as believed; the Direct monitor
  exported "as on 31-Oct-2026" carries 30-Oct NAVs (the last working day of October; 31-Oct-2026 was a Saturday). The
  Regular and SIF files supplied as on 29-Oct and 2-Nov-2026 are therefore superseded (filed in the `_superseded/`
  folder of the October month folder), and a re-export as on 31-Oct-2026 was requested. It had not arrived on
  17-Nov-2026: the October folder holds only the Direct monitor, the Bond file and the Offshore deck.
- **Tests that need no extra data (read-only, on the workbook cells; the script and results are local-only in
  `monthly-updates/2026-10_Oct-2026/_review/`):**
  - MTD test (Regular and Direct): when the latest NAV is the first trading day of a new month the MTD column equals the
    1 Day column on about 92 to 94 percent of rows (the 2-Nov Regular file: 2,296 of 2,505 rows in one count, 2,024 of
    2,144 in another); inside a month it differs on nearly every row (the Direct file as on 31-Oct: 1 of 2,140 rows
    equal; the 29-Oct Regular file: 2 of 2,480).
  - Same-scheme pair test: the Regular and the Direct plan of one scheme have near-identical daily returns; on the same
    NAV date about 90 percent or more of the pairs agree within 0.05 point on 1 Day; about 15 percent means different
    dates.
  - Three-way identity: with an older Regular file A, a newer Regular file B and a Direct file D,
    (1 + YTD_B) / ((1 + YTD_A) x (1 + Day_B)) - 1 equals Day_D within 0.06 point for about 91 percent of the triples
    when D is dated between A and B (the 31-Oct Direct file: 91.4 percent of 1,376 triples; 512 of 520 matched schemes
    within 0.15 point in the other cross-check).
  - The SIF monitor has no MTD column: its as-on is an Excel serial in cell A2 (46324 = 29-Oct-2026); date it against the
    Regular file, and ask when in doubt.
- **Impact:** a wrong NAV date puts another day's move under "Performance as on 31st October" (D91 keeps the label at the
  calendar month-end while the figures are the last working day's), and inputs with different NAV dates would show two
  days in one page.
- **Rule (D91):** a refresh whose performance inputs (the Regular, Direct and SIF monitors) carry different NAV dates stops
  and asks the owner; an absent input is not a stop (D61).
- **Action:** test the real NAV date of each monitor before any bake and record it in the update log; ask the desk for a
  re-export "as on" the month-end (a Saturday month-end gives the Friday NAV); add the check to the stop list of
  `docs/MONTHLY_UPDATE_PROCESS.md` (a proposed change, not made here).
- **Related:** D91; A16 (the SIF merge can keep an old as-on date); C19; TASK-021.

---

## C. Product and UI known gaps (`docs/PRD.md` §14)

C1–C13 are PRD §14 items 1–13, re-checked on 16-Oct-2026. C14–C18 are not in the PRD.

### C1. Siblings 3–5 not folded into the page
**P2 · Open · —**

The page still loads `Centricity_June_Refresh.js`, `Centricity_IRR_Offshore.js` and
`Centricity_SIF_Refresh.js` (`site/index.html:5083-5085` on 16-Oct; `:5525-5527` at `2b2a397`,
corrected 28-Oct-2026), which re-apply their data on every load.
Deploys therefore need all six files (CI checks they are present). This is standing intent, not
urgent. Folding them touches every tool that reads or writes a sibling (`rename_schemes`,
`rekey_sif_analytics`, `merge_sif_monitor`, `merge_pms_aif_analytics`, `add_reckoner_funds`,
`fold_duplicate_names`, `split_sif_add_mld`) and the 12 legacy SIF rows (A26).

### C2. README stale
**Closed 16-Oct-2026**

The original README is archived as `docs/archive/README_original_2026-05.md`; the transfer's docs
commit adds a new root `README.md`.

### C3. Risk stats flagged unreliable by the source are shown as normal
**P1 · Closed 19-Oct-2026 (PRs #9, #12, #13) · —**

- **Fixed (D74):** `merge_risk_matrix.js` carries the source's reliability flag as `fl` on the
  RISK_MATRIX entry: `split` when the note says the risk stats are unreliable after a NAV split
  (split outranks low correlation), `lowcorr` for low correlation to the benchmark (PR #9). Not
  carried: the 12 Sep-2026 notes that a split affects Max Drawdown only (the page never shows it)
  and the 122 short-history flags (those funds already show "—"). `H.riskFlagged(entry)` (it takes a
  RISK_MATRIX entry, not a name) puts a dagger on the fund and adds `H.RISK_FLAG_NOTE` as a footnote
  on the Portfolio Matrix tab and its PowerPoint slide; the Excel export has no RISK_MATRIX sheet
  (PR #12). The Sep-2026 data carries 33 flags: 28 `split`, 5 `lowcorr` (PR #13). Follow-ups: C17,
  C18. The evidence below is the state before the fix.

- **What:** The risk workbook's `Data Flags` sheet marks funds whose figures need care. The flags
  never reach the page.
- **Evidence:** In the 30-Sep-2026 workbook, 45 rows carry a reliability warning: 40 "split in NAV"
  (Max Drawdown and/or risk stats unreliable) and 5 "low correlation to mapped benchmark (β<0.30)".
  A further 122 are flagged for a short NAV history. `tools/merge_risk_matrix.js` reads the flags
  (`:88-93`) but only counts them (`:96`); `RISK_MATRIX` carries no flag.
- **Impact:** Client-facing Portfolio Matrix figures look ordinary for funds their own source calls
  unreliable.
- **Workaround:** When a proposal includes a fund listed on the `Data Flags` sheet, tell the desk.
- **Suggested fix:** Carry the flag onto `RISK_MATRIX` records, then mark it in the tab and in the
  PPT/Excel exports with a footnote.

### C4. Mosaic Multiyield Series I keeps a Select badge
**Closed 30-Dec-2026 (D102).** Before: P2 · Open (desk) · Affects the Reckoner step

**Update 19-Nov-2026:** applied. Mosaic Multiyield Fund Series II was added (13-14%, exit load "Close Ended; Avg 5 years") and holds the Select badge; Series I lost it (D102).

**Update 18-Nov-2026 (D102).** Series I loses its Select entry in the October Reckoner run.

**Update 18-Nov-2026 (D101).** The desk via the owner: Mosaic Multiyield is close-ended; Series I has closed subscriptions and Series II is open with the same return expectation and terms: add Series II in the Reckoner run. Whether Series I keeps its badge: to be confirmed (INFERRED: no).

MASTER has `Mosaic Multiyield Fund Series I`, which is a `CENTRICITY_SELECT` key; Series II, which
the Sep-2026 deck recommends, is not in MASTER (checked 16-Oct-2026). The badge therefore sits on an
instrument the deck no longer recommends. Adding Series II is a universe change
(`add_reckoner_funds.js`, A20) and needs a desk call on whether Series I is retired or only closed to
new money.

### C5. Motilal Oswal Gift City India Equity Fund – Inbound: very likely our existing record under a new deck label
**Closed 30-Dec-2026 (D101).** Before: P2 · Open (desk to confirm, then a pin) · Affects the Reckoner step

**Update 19-Nov-2026:** applied. Gift City Select membership comes only from `NARRATIVE['Gift City Funds']`, not from a pin, so the record was added there; Motilal Oswal Alternative Investment (Inbound) holds the Select badge again.

**Update 18-Nov-2026 (D101).** Confirmed ("Yes"): one product under two labels. Add the Reckoner pin in the October Reckoner run.

The Sep-2026 deck's replacement fund appears nowhere in `site/index.html` or the siblings. The fund
it replaced, `Motilal Oswal Alternative Investment (Inbound)`, is still in MASTER and in `NEW_GIFT`,
but is no longer a Select key. The GIFT City bucket is one fund short of the deck. Note that
`add_reckoner_funds.js` re-adds the dropped fund to `NEW_GIFT` (A20).

**Corrected 25-Oct-2026 (handover export):** this is very likely one product under two labels, not
a missing fund [inference, strong].
- `tools/add_reckoner_funds.js:97-100` created our record from deck slide 105 with the Reckoner
  name `Motilal Oswal Gift City India Equity Fund`.
- Both the August deck and the September re-issue index `Motilal Oswal Gift City India Equity Fund
  – Inbound | 105`. Slide 105 is titled "Gift City AIF – Inbound | Motilal Oswal Alternative
  Investment".
- `tools/data/pins.json` maps only the old deck label, which is why the record lost its badge.

Once the desk confirms, add a Reckoner pin and re-run the Reckoner step. That restores the badge
without adding a fund.

### C6. Prism Hybrid Long-Short Fund has no AMC prefix
**P3 · Open · —**

**Update 19-Nov-2026:** the band (9-11%) is applied in the SIF sibling. The AMC is not: setting `sif_amc` without renaming the record would create a wrong match key (the sibling strips the AMC prefix from the name); the rename is an open owner question (Q9).

**Update 18-Nov-2026 (D101).** Prism Hybrid Long-Short Fund is run by JioBlackRock Mutual Fund; expected range 9%-11%. Applied in the October run (SIF sibling).

The record exists only in `site/Centricity_SIF_Refresh.js`; the Monitor gives no AMC. New SIFs
appended by `merge_sif_monitor.js` arrive without an AMC prefix or IRR band
(`tools/merge_sif_monitor.js:91`). Add the AMC when the desk confirms it. The handover export
(25-Oct-2026) confirms that no desk answer exists anywhere. The record also has no IRR band (C24);
ask for both, together with C38.

### C7. 360 ONE Balanced Hybrid Fund not in MASTER
**P3 · Open (upstream) · —**

`360 ONE Balanced Hybrid Fund-Reg(G)` has an analytics entry but no MASTER record, because it is in
no Monitor. This is an upstream gap that pre-dates the handover.

### C8. Five SIFs have no look-through
**P2 · Open (desk) · Affects the analytics step**

Checked 16-Oct-2026 against the analytics stores, by name and by `sif_raw`. The five without any
entry are Kotak Infinity Hybrid, Quants Qsif Sector Rotation, Franklin Sapphire Equity, Tata Titanium
Equity and SBI Magnum Equity Ex-Top 100 Long-Short. The PRD's list is stale: Mirae Asset Platinum
Hybrid now has a `HYBRID_ANALYTICS` entry. The Sep workbooks carry no SIFs at all (B4).

### C9. Debt rating chart covered only the top 20 holdings
**Closed 14-Oct-2026** (upstream `72e1f1e`, which is our `862e40b`)

By design, debt holdings are still capped at the top 20 per fund in the parser
(`site/index.html:3636`, `:3646`), and the Top 20 Issuers table stays top-20.

### C10. `RISK_MATRIX` has no `c`; `RISK_MATRIX_BENCH_SD` stale
**P3 · Open · —**

Only `build_risk_matrix.py` produces them, and the UI reads neither. Python is now installed; see
A22 for the remaining validation. (Corrected 28-Oct-2026: the RISK_MATRIX block and
`RISK_MATRIX_BENCH_SD` are at `site/index.html:5533-5536` at `2b2a397`; the summary cited
`:5091-5094`.)

**Update 2-Nov-2026 (D86):** the producer of the risk-matrix input changes from October (the MF Screener
data pack; B8).

### C11. Rf = 4.5% to re-confirm with the desk
**P2 · Open (desk) · —**

Since 19-Oct-2026 (PR #9) it is the `--rf` argument of `tools/build_risk_matrix.py` (default 0.045,
printed on every run). **Corrected 25-Oct-2026 (handover export):** it does not matter only for the
Python route. There is no vendor: the live `Fund Risk Ratios & 3Y Rolling` workbook is computed
in-house (B8), and Rf = 0.045 is hard-coded there too (export `Metrics.cs:27`, `Calc.cs:21`). It feeds
Sharpe, Sortino, Treynor and Jensen alpha, so Rf shapes the live RISK_MATRIX. The outgoing owner's
notes call it a "standing desk convention", not taken from any file; its source is unverified.
Re-ask the desk for the house rate before the next risk build.

**Update 2-Nov-2026:** the owner kept Rf = 4.5% for now (D84, the answer to DEC-OPEN-02), so the planned
bridge tool (TASK-022) checks that the pack states Rf 4.5%. Where 4.5% comes from, and whether the
desk uses another house rate (DESK-15), is still unconfirmed, so D58 and this entry stay open.

**Update 2-Nov-2026 (D86):** the MF Screener data pack states Rf 4.5%, equal to D84; D58 stays open for
the desk.

### C12. Dead code kept for parity
**P3 · Accepted · —**

`PortfolioRollup`, `SharePanel_REMOVED`, the `false &&` Section 7 cards (`site/index.html:9052`,
`:9058`), the dead `BENCHMARKS` description map (`:1238`), legacy `aggEquity`/`aggDebt`, and the
empty `BONDS`/`PMS_HOLDINGS` globals. **Correction to the PRD:** `parseAnalytics` is not dead.
`bake_month.js`, `merge_analytics.js` and `fill_variant_analytics.js` run it offline. Only its upload
card is gone: the rail renders the MF Monitor card plus the PMS/AIF holdings and SIF Monitor cards
(`:6796-6807`, `:6848`), so the analytics and bonds branches of the upload handler (`:6700`) are
unreachable. Do not delete `parseAnalytics`.

**Line references (corrected 28-Oct-2026):** the lines above are as on 16-Oct-2026. At `2b2a397`
the Section 7 cards are at `site/index.html:9529` and `:9535` (grep `false && /*#__PURE__*/`), the
rail cards at ~L7246-7294 and the upload handler's analytics and bonds branches at ~L7145-7146
(grep `kind === 'equity'`).

### C13. Cosmetic UI inconsistencies kept for parity
**P3 · Closed 19-Oct-2026 (PR #12), except the frozen-pane classes · —**

- **Fixed:** the heading reads "Master Data Editor", and the Live Output tab numbers run 6.1–6.9
  with no repeat (they are not displayed). The frozen-pane classes still have no CSS and are left
  alone: there is no design to apply. The text below is the state before the fix.

The Master Editor heading reads "Section 6 · Master Data Editor" (`site/index.html:8335`). Portfolio
Matrix and Equity Analytics share tab number 6.4 (`:8867`, `:8874`); the number is not rendered.
The frozen-pane classes (`frozen-pane`, `frozen-lock`, `frozen-title`, `frozen-sub`) have no CSS
rule (checked 16-Oct-2026).

### C14. Shared links drop funds renamed since the link was made
**P2 · Closed 19-Oct-2026 (PR #12) · —**

- **Fixed:** the `#p=` loader (`hashPick`) resolves each name not in MASTER verbatim through
  `H.resolveFundName`, so an old (`prev_name` / `prev_names`) name loads the live fund and an old and
  current name for one fund are folded together. A banner lists the names it could not find
  (unknown, empty or ambiguous), and a second line lists names matched only to a similar name (plan,
  prefix or close tier: "check before exporting"). The banner has no dismiss control. More funds now
  load than before: the old loader dropped every non-exact name silently, renamed or similar. The
  evidence below is the code before the fix.

- **What and evidence:** The `#p=` share-link loader matches fund names exactly against MASTER and
  silently drops any it cannot find (`site/index.html:8695-8706`). It does not consult `prev_name`.
- **Impact:** After a SEBI rename, an older shared link opens with that fund missing. The allocation
  no longer sums to 100% and downloads stay blocked, so the loss is visible but unexplained.
- **Workaround:** Rebuild old proposals from their allocation sheet; that upload path resolves
  through `prev_name`.
- **Suggested fix:** Resolve hash names through `H.resolveFundName`, and report any that fail.

### C15. Fund-manager roster overwritten by the Sep bake
**P2 · Open (desk) · Affects the fund-manager step**

- **What:** The Sep-2026 bake (`52217ec`) rewrote MASTER `fund_mgr` from the 30-Sep Monitor's
  `[Fund Manager 1]` column, which gives only the first-named manager. `merge_fund_managers.js` was
  not re-run afterwards, so the 31-Aug full-team roster is gone from MASTER. `docs/PRD.md` §11.3
  still dates fund managers 31-Aug-2026.
- **Evidence:** A dry run on 16-Oct-2026 of `tools/merge_fund_managers.js` with
  `monthly-updates/2026-08_Aug-2026/Fund Manager Data_31st Aug 2026.xlsx` reports "fund_mgr
  rewritten: 1310 (of which 1278 just gained the rest of the team)" (`:107`). The tool's header
  (`:3-4`) explains why: the Monitor names one manager per scheme.
- **Impact:** Internal only: `fund_mgr` feeds the search box and the Master Editor, not
  client-facing output. A search for a co-manager misses every scheme where that person is not
  named first.
- **Fix:** In the next MF cycle, run `merge_fund_managers.js` after the bake (process step 9). It
  needs Fund Manager Data as on the same month-end (B5).
- **Widened by the C19 fix (19-Oct-2026):** the bake now also writes `fund_mgr` for the 215 funds on
  the refresh-only sheets. In the published September re-run (Run 3, PR #18; the held C16 record
  excluded) 129 change: 119 shorten a roster to one name already on it (in 36 of them not the
  first-listed name), and 10 name a different person. For
  those 10 the Aug-2026 Fund Manager Data shows the previous managers' tenures ending 31-Jul or
  31-Aug-2026 (e.g. Aditya Birla SL Aggressive Hybrid Omni FOF: Vinod Narayan Bhat → Kartikeya
  Singh), so they are real updates. Step 9 still restores the full teams.

### C16. JioBlackRock Nifty 8-13 yr G-Sec Index Fund: the Regular record carries the Direct plan's inception
**P3 | Open (decided 9-Nov-2026 with C20, D94; rule merged (TASK-067); data applied by the October bake (TASK-021)) | -**

- **Corrected 19-Oct-2026 (financial-data review): not a source conflict.** MASTER gives
  `JioBlackRock Nifty 8-13 yr G-Sec Index Fund-Reg(G)` an inception of 2025-08-18; the 30-Sep-2026
  Monitor says 2026-08-17. The May–Jul-2026 Monitors list only the fund's `(G)-Direct Plan` row
  (inception 2025-08-18); from Aug-2026 they list the `-Reg(G)` row (inception 2026-08-17). The
  MASTER record was renamed from the Direct-plan name (its `prev_name`), so the Monitor's 2026-08-17
  is right for the Regular record and MASTER's date is the Direct plan's launch. It is one of two Sep
  Monitor rows in MASTER whose inception differs (2,070 of 2,072 agree; the other is the A6 "Mutual
  Funds" leftover). It sits on `Debt Oriented34`, so no bake refreshed it (C19).
- **Held in the C19 re-run (Run 3, PR #18, owner 21-Oct-2026):** refreshed alone, the record would
  get the Regular inception, r1m and since-inception (−12.77% over 44 days) but keep r3m 3.476% and
  r6m 2.4055% — the Direct plan's June figures from before the Regular plan existed, because a blank
  Monitor cell never overwrites a value. So it was restored to its live values after the bake and
  still carries the Direct plan's inception and June figures. Release it together with the C20
  decision. `rename_schemes.js` has nothing to rename here.
- **Update 9-Nov-2026 (D94):** the owner chose to clear returns shown for periods before a fund existed, and to release this held record in the same change as the other 12 (TASK-023). Not yet applied: the `site/` data is unchanged since PR #26.
- **Update 18-Nov-2026 (TASK-067, NB-04):** rule merged (TASK-067); data applied by the October bake (TASK-021). `bake_month.js` now applies `tools/lib/fund_life.js` after the Regular merge: on each MF record the Monitor refreshed, every return for a period longer than the fund's life (to the Regular monitor's real NAV date, `--nav-date`) is set to null, and a fund younger than one year loses an `si` beyond +-300% (D103; every other young-fund `si` stays); DIRECT_PERF gets the same rule against each Direct row's own inception. No tool holds this record: the Run 3 hold was a restore by hand, so the October bake refreshes it (inception 2026-08-17 from the Monitor) and the rule clears its r3m 3.476% and r6m 2.4055% (seen in the rehearsal of the September inputs and in a dry run of the October inputs). TASK-023 is folded into TASK-021. Close this item when the October bake is published and checked.

### C17. Risk-flag footnote overlaps a long Portfolio Matrix slide
**P3 · Closed 21-Oct-2026 (PR #21) · —**

- **Fixed:** when a selected fund is flagged, the slide estimates the table height (header, average
  row and one row per fund; a name wraps in the 3.0" column at about 0.5 em a character) and shrinks
  row height, fonts and cell margins by one factor `mk` (steps of 0.02, floor 0.6) until the table
  ends above the footnote at `NOTE_Y` 6.72. Without a flagged fund `mk` is 1 and the slide is byte
  for byte as before (checked: 25 funds unflagged and 10 funds flagged give the same `slide1.xml`
  as `main`). Measured in PowerPoint (rendered row heights, through COM), with a simulated
  `RISK_MATRIX[name].fl = 'split'`: 25 funds including the three longest names, `main` table
  bottom 7.87" (footnote overlapped by 1.15"), now 6.64" (`mk` 0.82, fonts 7.4 / 6.6 pt); 22 funds
  6.65"; 35 funds 6.51" (`mk` 0.62). The unflagged overflow is C22. The text below is the state
  before the fix.
- **22-Oct-2026 (PR #26, D82):** the `mk` shrink and `NOTE_Y` are gone. Every matrix slide, flagged
  or not, now goes through the design system's table engine: the largest type that fits above the
  footer block, else continuation slides; the dagger note is a paragraph of that block.

The C3 footnote on the Portfolio Matrix slide is placed at y 6.72 (`site/index.html:5029`). With
about 22 or more selected funds the matrix table reaches that height and the footnote overlaps it
(QA, 19-Oct-2026; without a flagged fund the slide is unchanged). Suggested fix: move the footnote
below the table's computed height, or shrink the table font when a flagged fund is present.

### C18. Select popover ratios are never marked unreliable
**P3 · Closed 21-Oct-2026 (PR #22) · —**

- **Fixed:** for an MF fund the popover looks up `RISK_MATRIX[fund.name]`; when `H.riskFlagged` is
  true it adds the dagger after the fund name in the header and `H.RISK_FLAG_NOTE` (italic) under
  the ratio tiles. The ratios themselves still come from `CENTRICITY_SELECT`. Checked in the browser
  (21-Oct-2026): the one flagged Select fund in the data (ICICI Pru Nifty 100 Low Volatility 30 ETF)
  shows both; HDFC Large Cap Fund(G) with a simulated `fl = 'split'` shows both, and neither once
  the flag is removed; ICICI Pru Large Cap Fund(G), unflagged, shows neither. The text below is the
  state before the fix.

The Centricity Select popover shows Sharpe, Sortino, Beta, Std Dev and Alpha from the
`CENTRICITY_SELECT` entry (`CentricitySelectPopover`, `site/index.html:5383-5399`), not from
RISK_MATRIX, and it has no dagger: a fund flagged under C3 shows plain numbers there (QA,
19-Oct-2026). Suggested fix: look the fund up in RISK_MATRIX and add the same dagger and note when
`H.riskFlagged` is true.

### C19. 215 funds on four unmapped Monitor sheets carry pre-September performance
**P1 · Fixed: code 19-Oct-2026 (PR #17), data 21-Oct-2026 (PR #18) · Affects every MF cycle (read
the new bake lines)**

- **Fixed (data, PR #18, Sep-2026 Run 3, owner's approval 21-Oct-2026):** 214 of the 215 funds now
  carry 30-Sep-2026 figures (Debt ETF 94, International 51, Hybrid Other 44, Solution Oriented 25).
  Fields changed: aum / mtd / r1m / r3m / si 214 · r6m 208 · r1y 198 · r2y 168 · r3y 158 · r5y 80 ·
  r10y 52 · fund_mgr 129 (C15) · avg_maturity 87 · ytm 86 · mod_duration 78 · mcap_large / mid /
  small 21 · mcap_other 105 · inception 1 (DSP World Gold) · expense 1 (Quantum). The JioBlackRock
  G-Sec record (C16) was held at its live values for C20. Every other block, `DATA_DATES` and the five
  siblings are byte-identical; financial-data review: 3,758 field checks against the Monitor, 0
  mismatches. Record: `docs/update-log/2026-09_Sep-2026.md`, Run 3.
- **Fixed (code, PR #17; D80):** `parseMfMonitor` treats the four sheets as **refresh-only**
  (`REFRESH_ONLY_SHEETS`, `site/index.html:3225-3227`; row rule `:3397-3403`). A row there refreshes
  an existing MASTER record by exact name, with the same fields as a mapped sheet, and never creates
  a record or changes `asset_class`, `product_class`, `sub_category`, `name`, `prev_name` or the IRR
  bands. A name also on a mapped sheet keeps the mapped sheet's figures, whatever the sheet order
  (pre-pass `:3304-3329`); between refresh-only sheets the last row wins. Rows not in MASTER or on a
  mapped sheet come back in `skipped` with a reason. `Debt Oriented34` is read debt-style (`:3215`:
  YTM, maturity, duration; no m-cap split). The parser also returns `unclassified`, `emptySheets`,
  `sheetRows` and `monitorNames` (`:3464-3480`), and its message adds `· N rows not merged` and
  `· N rows on unrecognised sheets`. `bake_month.js` prints the not-merged list (`:152-158`), a WARN
  per missing or empty expected sheet (`:159-160`) and a CHECK of MASTER MF/ETF funds on no sheet
  (`:161-169`), and FAILs on any fund row on an unrecognised sheet, or on a page without this fix
  (`:212-220`). The Section-7 upload uses the same parser.
- **Verification of the code (19-Oct-2026; counts before the G-Sec hold):**
  - `npm test`: `tools/test/parser_refresh_only.test.js`, 18 synthetic checks; it fails on `main`'s
    parser.
  - Byte control on scratch copies, September chain (bake → `fill_variant_analytics` →
    `rekey_sif_analytics` → `merge_expense_exitload`): `main`'s chain reproduces the live site byte for
    byte, every block and sibling; the fixed chain changes exactly 215 MASTER records (same order,
    7,672 records), and every other block, `DATA_DATES` and all five siblings are identical.
  - Fields changed: aum / mtd / r1m / si 215 · r3m 214 · r6m 208 · r1y 198 (records carrying r1y
    6,339 → 6,348) · r2y 168 · r3y 158 · r5y 80 · r10y 52 · fund_mgr 130 (C15) · ytm 87 ·
    avg_maturity 87 · mod_duration 79 · mcap_large / mid / small 21 · mcap_other 105 · inception 2 ·
    expense 1 (after step 7).
  - The six Monitors dated 15-May to 30-Sep-2026 through the parser in a vm: only names on the four
    sheets change; 0 taxonomy or IRR changes; 0 unclassified rows; 0 empty expected sheets. Rows not
    merged per month: 7, 7, 8, 9, 15, 19.
  - Sep not-merged list (19): 13 not in MASTER (8 pending renames, 5 new launches) and 6 also listed
    on the mapped `Debt Oriented` sheet. Bake dry run: `GATE fund rows on unrecognised Monitor
    sheets: PASS (0)`, no WARN, CHECK 42 (report only). `verify_page.js` counts unchanged; browser
    load clean.
- **What (the code before the fix):** the Regular MF Monitor has four fund sheets that `SHEET_MAP`
  (`site/index.html:3162-3209`) does not list: `Debt Oriented34` (97 rows), `Solution
  Oriented,ETFs,FOFs` (87), `Solution Oriented - Childrens ` (12, trailing space) and `Hybrid` (50).
  `parseMfMonitor` skipped every row on them (`if (!map) continue;`, `main` `site/index.html:3350`),
  so `bake_month.js` never refreshed those funds.
- **Impact (measured 19-Oct-2026 against the 30-Sep-2026 Monitor, counts corrected by the
  financial-data review):** the 246 rows are 234 distinct names. 221 are in MASTER; 6 of those are also
  on the mapped `Debt Oriented` sheet and are refreshed there, so **215 funds are stale**: Debt ETF 95
  (target-maturity index funds), International 51, Hybrid Other 44, Solution Oriented 25. 214 carry
  the 30-Jun-2026 Monitor's values (one through its pre-rename Direct-plan row) and 1 July's (DSP
  World Gold). The page labels all performance "30th September 2026", so these funds show
  three-month-old returns under a current date in the app, the Excel and the deck. 13 names have no
  MASTER record. (The first count, 225 of 233, counted rows, not funds.) Control: on mapped sheets
  1,880 of 1,906 MASTER funds equal September's figure.
- **Blank cells keep old values** (non-null merge, `:3437-3438`; mapped debt sheets already do this:
  Sep-2026 kept 43 `mod_duration`, 13 `avg_maturity` and 1 `ytm`). After the re-run, 10
  `mod_duration` values (7 Edelweiss and 3 Tata Debt ETFs), 2 `avg_maturity` values (DSP SDL Plus
  G-Sec Jun 2028 and Sep 2027) and the C16 fund's r3m / r6m stay at pre-September values, and 7
  records show `mod_duration` above `avg_maturity` (e.g. Tata Nifty G-Sec Dec 2026: Avg M 0.14, Mod D
  0.44; across MASTER such records go from 17 to 24). They are not September figures. The owner kept
  them under the existing rule on 21-Oct-2026 (D81); the G-Sec fund's r3m / r6m are covered by its
  hold (C16, C20). (The non-null merge cite was `:3414-3415`; corrected 2-Nov-2026.)
- **Debt ETFs absent from the Sep Monitor** (in the bake's CHECK, kept as they are): 7 matured by
  their name date (Jul / Sep 2026); 4 are absent though not matured: Baroda BNP Paribas NIFTY SDL
  Dec 2026, Axis NBFC-HFC Jun 2027, Axis Fin Svcs Sep 2027, Bandhan 10:90 Gilt+SDL Dec 2029. Ask the
  desk about the four.
- **Why June:** the figures stopped moving after the 30-Jun-2026 data; from July the bakes ran the
  page's own parser through `bake_month.js` [inference from the dates; the earlier Python route is in
  the outgoing owner's export — `docs/handover/DATA_EXTRACTION_PROMPT.md`].
- **Left to do:** read the bake's new lines every month (`docs/MONTHLY_UPDATE_PROCESS.md` B4); ask
  the desk about the four absent Debt ETFs; release the held G-Sec record with the C20 decision.

### C20. JioBlackRock Regular records show Direct-plan returns from before their launch
**P1 | Open (decided 9-Nov-2026, D94: clear the returns; rule merged (TASK-067); data applied by the October bake (TASK-021)) | -** (on 21-Oct-2026 the owner published the C19 re-run without
waiting for this decision and held the G-Sec record instead)

- **What:** 12 JioBlackRock `-Reg(G)` records on mapped sheets were renamed from Direct-plan names in
  Aug-2026 (`prev_name` = the `(G)-Direct Plan` name). Their Regular plans launched in Aug-2026
  (inception 2026-08-17 for 11 of them, 2026-08-27 for Short Duration), but they still carry the
  Direct plan's r3m / r6m / r1y from before that launch, because a blank Monitor cell never overwrites
  a value (non-null merge, `site/index.html:3437-3438`, corrected 2-Nov-2026). Live today, e.g.
  JioBlackRock Liquid Fund-Reg(G) r1y 6.458%, Overnight r1y 5.334%, Nifty Smallcap 250 r6m 13.969%
  (checked in the embedded MASTER, 19-Oct-2026).
- The bake also stores the Monitor's annualised since-inception return for funds about six weeks old
  (JioBlackRock Large Cap si −45.35%).
- The C16 G-Sec fund would join the same pattern once refreshed, so it is held at its earlier values
  (Run 3) until this is decided. The C19 blank-cell debt values raised a similar question; the owner
  kept them under the existing rule (D81).
- **Impact:** client-facing pages, the Excel and the deck quote a period return for a plan that did
  not exist for that period, which conflicts with `CLAUDE.md` rule 6 (no fabricated data).
- **Options for the owner:** clear every return period longer than the fund's life; or keep the
  values, labelled. Apply the decision to all 13 records in one reviewed change and release the held
  G-Sec record with it.
- **Related (added 28-Oct-2026):** C43 is the same young-fund family: `UTI BSE India Sector Leaders
  ETF`, launched 15-Sep-2026, carries `si` = 2977.646195, which the screen and the deck print as
  297764.62% (wording corrected 2-Nov-2026). Decide it with this item.
- **Decision 9-Nov-2026 (D94):** the owner chose "Yes, clear them": show "-" for every return period longer than the fund's life, release the held G-Sec record in the same change, and add a limit in the monthly bake so that a very young fund cannot show an absurd annualised figure (the last part is MOD-02's reading of the click, INFERRED). TASK-023 (the 13 records: one reviewed data PR written through `tools/lib/blocklib.js`, with `financial-data-reviewer` sign-off) and TASK-067 (the since-inception bound) ship before or with the October bake. Status: decided, not applied. Some cells will show "-" for new funds, and proposal totals that include these funds can change.
- **Update 18-Nov-2026 (TASK-067, NB-04):** rule merged (TASK-067); data applied by the October bake (TASK-021). `bake_month.js` now applies `tools/lib/fund_life.js` after the Regular merge: on each MF record the Monitor refreshed, every return for a period longer than the fund's life (to the Regular monitor's real NAV date, `--nav-date`) is set to null, and a fund younger than one year loses an `si` beyond +-300% (D103; every other young-fund `si` stays); DIRECT_PERF gets the same rule against each Direct row's own inception. On the September inputs it clears 27 fields on the 13 Regular records (r3m on 13, r6m on 11, r1y on Overnight, Liquid and Money Market); the October dry run (NAV 2026-11-02) clears the same 27. A cleared r1y of a record with an IRR band (the three debt funds) shows the band mid-point marked "*" (`H.effectiveReturn`); r3m and r6m show "-". The 44-day `si` values (e.g. Large Cap -45.35%) are within +-300% and stay (D103). Close this item when the October bake is published and checked.

### C21. Taxonomy oddities on the Monitor's ETF and FoF sheets
**P3 · Partly fixed 23-Nov-2026 (part (a), the Hang Seng records, by PR #68, D110); part (b) open · —**

- `Mirae Asset Hang Seng TECH ETF` and `Nippon India ETF Hang Seng BeES` are filed in MASTER as Debt /
  ETF / Debt ETF. Both are listed on the mapped `Debt Oriented` sheet (and on `Solution
  Oriented,ETFs,FOFs`).
- The mapped `Debt Oriented` sheet is really an FoF / ETF sheet, but `SHEET_MAP` files it as Debt /
  ETF / Debt ETF (`site/index.html:3198`) and reads it debt-style (`:3211-3216`), so a new fund there
  is created as a Debt ETF unless its name matches the international pattern (`INTL_RE`, `:3336`,
  `:3409`).
- 27 Hybrid Other / Solution Oriented records on the refresh-only sheets carry `ytm`,
  `avg_maturity` and `mod_duration` (29 carry at least one) that no sheet refreshes, because those
  sheets are not read debt-style. The values only age.
- **Suggested fix:** reclassify the two ETFs and decide what to do with the 27 records' debt stats,
  with the owner, through a reviewed data change.
- **Update 23-Nov-2026 (D110, update log 2026-10 Run 6):** (a) fixed: Mirae Asset Hang Seng TECH ETF, Nippon India ETF
  Hang Seng BeES and Mirae Asset Hang Seng TECH ETF FoF-Reg(G) are filed Global Funds / Mutual Funds / International, like
  their peers. The bake keeps the class of an existing record. (b) open: the 27 records' debt stats.

### C22. A long Portfolio Matrix slide without a flagged fund runs past its notes and the slide
**P3 · Closed 22-Oct-2026 (PR #26, D82) · —**

- **Fixed:** the matrix table is measured and fitted like every table in the deck (D82): the largest
  size from 11pt down to 8pt that fits above the notes, otherwise continuation slides at 9pt with the
  header and the PORTFOLIO AVERAGE row on each page. Rendered in PowerPoint (22-Oct-2026): 30 funds
  with risk data, two of them flagged, give two matrix slides, table bottoms 6.80" and above; 45
  instruments give three. The text below is the state before the fix.

- The matrix table starts at y 1.0 with rows of 0.24" (taller when a name wraps). With no flagged
  fund, about 24 or more selected funds reach the notes at y 7.02 ("Portfolio Average …", "Risk
  data as on …"), and more run off the 7.5" slide: 25 funds including three long names end at
  7.87" when rendered in PowerPoint (21-Oct-2026). The C17 fix shrinks the table only when a fund is
  flagged, so this case is unchanged on purpose (parity). The Performance Sheet slide uses the same
  fixed 0.24" rows from y 1.0 [inference].
- **Suggested fix:** apply the C17 fit (`mk`) to every matrix slide with the notes' y as the limit,
  or continue a long table on a second slide; decide with the owner, since it changes slides that
  have no flag.

### C23. Select popover Alpha shown 100 times too large (source-confirmed)
**P2 · Open (desk: confirm the period) · —**

- **Confirmed 25-Oct-2026 (handover export):** the source workbook, `OneDigital Reckoner_May
  2026.xlsx`, labels the row `Alpha (%) (3 Yrs)`, next to `SD (%) (3 Yrs)`. So the stored alpha is
  in percent units. Live has **46** Select entries with alpha, not 37. In the popover, 34 of them show
  |alpha| ≥ 10%. Still unknown: whether the alpha is monthly or annual. The ratios themselves are
  May-2026 values (C36).
- The popover formats `CENTRICITY_SELECT[].alpha` with `fmtPctRaw` (value × 100, then `%`). The
  stored values look like percentages already: entries range from -0.447 to 1.2644, so the
  popover shows ICICI Pru Large Cap Fund(G) at 25.18% (stored 0.2518), Nippon India Large Cap
  Fund(G) at 37.40% and one fund at 126.44%. For the same funds RISK_MATRIX's Jensen alpha (`al`,
  percent) is 1.47 and 1.05. Sharpe and Beta in the two stores agree in scale (0.30 vs 0.41; 0.92 vs
  0.90). Seen 21-Oct-2026 while fixing C18.
- Alpha is used only in this popover (internal UI); no export reads it. No tool writes it: the
  Reckoner merge keeps a retained fund's risk ratios (`tools/merge_reckoner.js`).
- **Suggested fix:** confirm with the desk what unit and period the source alpha has (percent, and
  monthly or annual), then either show it as stored with `%` or convert it once in the data; never
  auto-detect the scale (CLAUDE.md rule 4).

### C24. Headline weighted IRR counts instruments with no IRR band as 0%
**Closed 30-Dec-2026 (TASK-125: one rule everywhere, D147).** Before: P2 · Open (owner decision) · —

- **What:** `computeKPIs` (`site/index.html:1609-1626`) weights every selected instrument by its IRR
  band, using `(irr_low || 0)` and `(irr_high || 0)`, and divides by the total allocation. An
  instrument with no band (Direct Equity, for example) therefore counts as 0% and pulls the result
  down. The Section 4 table's GRAND TOTAL leaves such instruments out. Found by the live acceptance
  check on 21-Oct-2026: with a Direct Equity stock in a 7-instrument proposal, the Section 1 tile and
  the Live Output GRAND TOTAL showed 9.51–11.13% while Section 4 showed 10.57–12.37%.
- **Impact:** client-facing. The tile feeds Future Value (corrected 28-Oct-2026: not the
  PowerPoint; this sentence said until then that it also fed the PowerPoint's "Expected Pre-Tax
  Return", which the export does not contain). The code is the same at `handover-baseline`, so this
  is inherited, not a regression.
- **Corrected 28-Oct-2026 (MOD-01 handover reconstruction), where the rule applies:**
  - counts no-band instruments as 0%: the Section 1 tile (`computeKPIs`, `site/index.html:1609-1632`,
    `(irr_low || 0)` at `:1617`); Section 5 Future Value, which takes the tile's mid-point (`:7052`)
    and is labelled "Expected Pre-Tax Return (p.a.)" (`:7090`, the only occurrence of that phrase in
    the page); the Section 6.1 Live Output Proposal tab (`ProposalTab`, its own
    `(s.fund.irr_low || 0)` weighting at `:7435`, totals `:7418-7464`);
  - leaves them out: the Section 4 table (`H.weightedReturns`, `:6900`) and the PowerPoint
    Investment Option GRAND TOTAL (`H.rollupReturns` → `H.weightedReturns`, `:4925`, `:2078-2097`).

  The decision below must name these five places; `docs/PROJECT_STATE.md` step 3a repeated the
  PowerPoint error (E13).
- **Wider than Direct Equity (25-Oct-2026, handover export):** live MASTER has **99** MF/ETF/SIF
  records with no band, all treated the same way:
  - Equity MF 64, Debt MF 11, Hybrid MF 7, Equity ETF 7, Commodity ETF 5, Debt ETF 3, SIF 2.
  - 95 are 2026 launches (the last IRR file is the 23-Jun-2026 one, B7).
  - 4 are older: two Quantum gold funds, and the two UTI side pockets of C39.
- **Decision needed (owner):** exclude instruments without a band from the weighting (and say so on
  the slide), or give them an expected return. Then make every table use the same rule. **Desk:** a
  current `Exit Load & Expected IRR Return Range` file would give most of the 99 a band.

### C25. Debt Analytics fund picker and its hint disagree
**P3 · Open · —**

In the live acceptance check (21-Oct-2026) the Debt Analytics picker showed "2 of 2 included" with
HDFC Income Plus Arbitrage FoF ticked, while the hint below it said that fund is not included (no
holdings); BHARAT Bond FoF Apr-2030 was missing from the picker. Analytics view only; not exported
as such. Investigate the picker's inclusion rule against `H.hasDbHoldings`.

### C26. Centricity Select popover gaps
**P3 · Open (desk / data) · —**

From the same check: the popover for HDFC Income Plus Arbitrage Active FoF (a Select fund) shows "—"
for every ratio and the rationale (its `CENTRICITY_SELECT` entry has none); the Abakkus All Cap PMS
popover (1Y 13.33%, 3Y 18.33%, AUM about 7,541 Cr) disagrees with its fund row (8.42%, 12.68%,
7,768.91 Cr) because the two come from sources of different dates (B1, B2). Both refresh with the next
Reckoner deck and PMS file; fill the rationale gap with the desk.

### C27. BHARAT Bond FoF Apr-2030: Direct figures equal Regular
**P3 · Open (desk) · —**

`DIRECT_PERF` holds the same returns and the same 0.04% expense for the Direct plan as MASTER has for
the Regular plan (live check, 21-Oct-2026). Possibly true for this fund; ask the desk to confirm.

The items C28–C34 were found by the PowerPoint format audit of 22-Oct-2026
(`docs/proposal-output-format-audit.md`), with a financial-data review of the display rules.

### C28. Expected returns are stored as track record (bond yields, AIF/PMS band mid-points)
**P2 · Partly fixed 3-Dec-2026 (TASK-093); marked in the deck since 22-Oct-2026 (PR #26, D83) · —**

- **Update 3-Dec-2026 (TASK-093, D114 point 2):** the fund performance tables (screen, Excel sheets 3-8, deck) show a dash where the stored figure is a range mid-point.
  Inquant Debt Plus Fund and Motilal Oswal Alternative Investment (Inbound) lost their stored mid-points and show a dated record instead (`track`).
  Open: bonds and fixed deposits still show theirs. Since TASK-093 group B (not merged) Sundaram F.I.R.S.T., Northern Arc and Inquant show their own printed returns as plain figures instead.

- **What:** `tools/merge_bond_list.js:198` writes every desk bond with r1y = r3y = r5y = its yield, and
  `tools/add_reckoner_funds.js:197` writes AIF/PMS peers that publish no return series with r1y = r3y
  = r5y = the IRR band mid-point. For a PMS/AIF matched to a performance record, a period the source
  leaves blank keeps the stored mid-point (`applyPmsPerformance`, D55). The screen, the Excel and the
  deck then show these as past performance: e.g. Inquant Debt Plus Fund, launched January 2024, at
  12.50% for 3Y and 5Y; Neo Yield Enhancer's real 1Y next to a mid-point 3Y/5Y. 83 records carry the
  "1Y = 3Y = 5Y, no other series" pattern (50 bonds, 16 AIF, 6 FD, 5 unlisted equity, 4 PMS, 1 REIT,
  1 GIFT City) and 31 cells on 16 PMS/AIF records come from blank source periods.
- **Bonds (25-Oct-2026):** the "yield" stored for desk bonds is the top of the IRR band, while the
  owner asked on 20-May for the band average (C37).
- **Also:** 14 AIF mid-points no longer match the fund's current band, because a later band change
  did not touch the returns. Examples: InCred Growth Partners II at 27.50% against 22–25%; Neo Infra
  Income Opportunities Fund II at 16.00% against 14–16%.

  This entry first counted 12. The handover export (25-Oct-2026) found two more:
  - Vedartha India Opportunities – Series 1, at 18% against 16–18;
  - Emkay Emerging Stars, at 21% against 16–18.

  Both have performance records with no 1Y/3Y/5Y, so the old mid-points stay. Alchemy Long Term Ventures (inception
  1-Feb-2026) shows an 18.30% 1Y the source no longer publishes: stale, not an expected figure.
- **Now (D83):** the deck marks such a figure `*` with a note saying it is the expected return held in
  the data (`H.isExpectedReturn`), on the Investment Option and Fund Performance slides. The screen
  still marks only the runtime fallback (`H.isFallbackReturn`); the Excel marks nothing.
- **Suggested fix (owner/desk):** carry the basis in the data (e.g. a per-period `ret_basis` of
  "expected"), or clear the periods a fund has no history for, and let the screen and Excel use
  `H.isExpectedReturn` too. Decide what to do with the 14 stale mid-points (corrected 28-Oct-2026:
  this sentence said 12; the entry counts 14 since 25-Oct) and the Alchemy 1Y.

### C29. Performance buckets are defined three times and disagree on Debt PMS
**P3 · Open · —**

The screen (`bucketOf`), the Excel export (`bof` in sheet 6) and the PowerPoint export each define the
Fund Performance buckets. Screen and Excel put a Debt PMS under "Other" (shown with the equity column
set, so its 1M and 2Y returns were not shown) until TASK-094; since then both show it under PMS; the deck shows it under "PMS — Debt" with the PMS
columns (D82; before, under "PMS — Equity"). Suggested fix: one shared bucket function in `H`.

### C30. The screen's Performance tab dates PMS/AIF figures with the MF date
**P3 · Open · —**

`PerformanceTab` heads every bucket "Performance as on" `DATA_DATES.performance` (30-Sep-2026), while
the PMS and AIF figures are as on `DATA_DATES.pms` (31-Aug-2026). The deck dates each table by its own
source since PR #26 (D82). Suggested fix: the same per-bucket date on the screen.

### C31. AMC name falls back to the scheme name's first word for 354 MF/ETF records
**P3 · Open · —**

`window.getAMC` (`site/index.html:1427`) returns the first word of the scheme name when no AMC prefix
matches: 354 of 2,029 MF/ETF records (financial review, 22-Oct-2026), e.g. "Bank of India Large Cap
Fund" counts under "Bank". The AMC chart, its "Other AMCs (n)" count and the Excel AMC sheet use these
labels. Suggested fix: complete the AMC prefix list with the desk.

### C32. Debt look-through: issuer bucket set by the first instrument seen; unrated-bond default
**P3 · Open · —**

In `H.aggDebtScoped` an issuer's rating bucket is taken from the first holding seen, so for the 49 of
571 issuers whose holdings sit in more than one bucket the issuer table can depend on the order of
the selection. A direct bond with no `bond_rating` would be bucketed "AAA & Equiv" (no live effect:
all 50 bonds are rated); an MLD already defaults to "Unrated". The issuer table's "Rating" column
shows the bucket, not the bond's own grade (deliberate: one vocabulary with the doughnut).

### C33. Commodity ETFs carry a market-cap split of about 100% "Others"
**P3 · Open (desk) · —**

Commodity ETFs hold `mcap_other` of about 0.95–1.002, some above 100%. Since PR #26 the deck shows
market-cap columns only where the bucket's data carry a split, so an "Other" bucket with a commodity
ETF shows them. Suggested fix: clear the market-cap split for commodity funds with the desk.

### C34. Disclaimer slide image: text block in the top half, header line in another colour
**P3 · Open (desk: source slide, B7) · —**

The Disclaimer slide is a full-slide image (`EXTRA_SLIDES.disclaimer`, made by
`tools/update_closing_slides.js` from the desk's "Topic Slides, Disclaimer & Thank You" deck, which
did not come with the handover, B7). Its text block fills the top half and its header rule is a
different colour from the native slides. The wording is compliance text, so the deck does not crop or
re-set it. Suggested fix: re-lay the source slide (text vertically balanced, gold rule), render it and
run `update_closing_slides.js`. The source decks did arrive with the handover export on
25-Oct-2026 (`04_slides/source_decks/`, archive only until the owner decides P5).

### C35. Sortino has two definitions in the live history, and a third route uses another
**P2 | Open (answered 9-Nov-2026, D92; in force 17-Dec-2026, TASK-022) | Affects the risk table (the D92 note)**

**Update 17-Dec-2026 (TASK-022, D92, D136; PR #129, merge `7b019b3`, live 17-Dec-2026, site content S40):** the Portfolio Matrix shows the pack's Sortino (the June form)
from the 15-Oct-2026 table, with the owner's note on the tab and the deck; the column is not comparable with
August-September 2026.

Checked 25-Oct-2026 by recomputing both definitions from our NAV Data files and matching to 2 dp:
- **June 2026 workbook:** semi-deviation (standard deviation of negative excess returns), matching
  917 of 917 funds.
- **August 2026:** the textbook form (root-mean-square of negative excess over all days), matching
  958 of 958.
- **Live September RISK_MATRIX:** the textbook form, matching 908 of 908.

The in-house calculator says "Sortino: textbook definition" (export `Metrics.cs:168-174`). The
desk never approved the change (export KT-4; no approval found in the owner's messages). On
September data the two forms differ by 0.04 on average and 0.27 at most.

`tools/build_risk_matrix.py` implements the June form (`:117-118`). It also starts the 3-year window
at the last trading day on or before AS_ON − 3Y (`:101`), where the in-house build starts on or after.
In September that changes SD at 2 dp for 477 of 908 funds. So A22's "agrees with the live matrix on
most fields" does not hold for Sortino, or for SD in such months.

**Decision (owner/desk):** accept the textbook Sortino or return to June's. Align whichever builder
is adopted (B8) before it is used.

**Update 2-Nov-2026:** the owner chose the textbook formula (D85, the answer to DEC-OPEN-03). D85 cannot be
carried out from the pack: the textbook form needs the daily series (C46, DEC-OPEN-30); TASK-022 is a bridge
from the pack, not a builder.
`tools/build_risk_matrix.py` still implements June's form (and the different 3-year start) and must be changed
before it is ever used. June's Sortino values are not comparable with later months.
This entry stays open until one month has been verified on the pack route (update-log T8) and DEC-OPEN-30 is answered.

**Update 2-Nov-2026 (D86):** the MF Screener pack's Sortino is June's form, not the textbook form; see
C46 and DEC-OPEN-30.

**Update 9-Nov-2026 (D92):** the owner chose "Dashboard's, with note": the Portfolio Matrix shows the MF dashboard's Sortino (June's form) from the October cycle, with a one-line note under the table, and a textbook field is asked from the dashboard team for a later pack (TASK-078). D92 supersedes D85 for the Portfolio Matrix only; the October column is not comparable with August and September. The bridge (TASK-022) maps the pack's Sortino and is not built (no bridge tool on `main`, 17-Nov-2026). This entry stays open until one month has been verified on the pack route (update-log T8).

### C36. Select popover ratios are May-2026 values and carry no date
**P3 · Open (owner) · —**

All 46 Centricity Select entries that carry ratios equal the May-2026 `OneDigital Reckoner_May
2026.xlsx` exactly (Sharpe, SD, alpha; 46 of 46). `tools/merge_reckoner.js` keeps a retained fund's
ratios and gives a new MF entry none, because the decks carry no ratio columns. The popover shows
them beside 30-Sep Portfolio Matrix figures with no as-on date. `docs/INPUT_FILES.md` calls that
workbook superseded, but it is still the only source of these ratios.

**Decision (owner):** date them "as on 31-May-2026", replace them with RISK_MATRIX values, or hide
them. C23 (the alpha unit) is part of the same decision.

### C37. Bonds store the top of the IRR band as 1Y/3Y/5Y; the owner asked for the band average
**P2 · Open (owner decision) · —**

On 20-May-2026 the owner asked that the 3Y and 5Y past performance used for bonds in a proposal be
"the average of the expected pre tax irr range" (owner message in the export's Cowork audit log).
`tools/merge_bond_list.js:198` writes r1y = r3y = r5y = `irr_high`. All 14 live OneDigital bonds
hold the top of their band, e.g. OXYZO 9.95% where 9.75–9.95 averages 9.85%. The 36 Invictus bonds
have `irr_low = irr_high`, so they are unaffected today.

**Decision (owner):** confirm the average. If confirmed, change the tool and the 14 records in a
reviewed data change, and record it in DECISIONS. Related: C28.

### C38. The "SBI" AMC of the Magnum Equity Ex-Top 100 SIF was inferred, not sourced
**Closed 30-Dec-2026 (D101).** Before: P3 · Open (desk) · —

**Update 19-Nov-2026:** the AMC "SBI" is now sourced (owner D101) and the band 14-16% is applied in the SIF sibling.

**Update 18-Nov-2026 (D101).** Confirmed: Magnum Equity Ex-Top 100 Long-Short SIF is run by SBI Mutual Fund; expected range 14%-16%. Applied in the October run (SIF sibling).

The SIF Monitor's raw name is `Magnum Equity Ex-Top 100 Long-Short Fund-Reg(G)`, with no AMC. The
outgoing owner's Claude chose `sif_amc` "SBI" from the Magnum brand (export KT-3.8). That is plausible,
since SBI Magnum Hybrid Long-Short is an SBI SIF in the same sibling, but unconfirmed. The record also
has no IRR band (C24). Confirm the AMC with the desk, together with C6.

### C39. Four segregated side-pocket records are live and pickable
**P3 · Open (owner) · —**

MASTER holds four segregated portfolios, all with AUM 0 (or 9e-9), no returns and no IRR band, and
each can be picked into a proposal:
- Franklin India Short Term Income Plan-Segregated Portfolio 3;
- Franklin India Credit Risk Fund-Segregated Portfolio 3;
- UTI Medium Term Fund (Segregated - 06032020);
- UTI Credit Risk Fund (Segregated - 06032020).

The parser skips only names containing "segregated portfolio" (`site/index.html:3415`), so the two
UTI rows are parsed every month. The outgoing owner's notes flagged this trap. (Corrected
28-Oct-2026: the same test sits at two places in `REFRESH.parseMfMonitor`, `site/index.html:3347`
and `:3415`; a fix must change both.)

**Correction 2-Nov-2026 (TASK-016 audit, finding F-04 on DEC-OPEN-10):** the two Franklin side
pockets carry IRR bands; only the two UTI records have none, so "no IRR band" above is right for the
two UTI rows only.

**Decision (owner):** drop the four records, and tighten the skip to any "segregated" name (at both
places), in a `fix/` branch.

### C40. `rename_schemes.js` "new to MASTER" counts rows the bake never adds
**Closed 30-Dec-2026 (TASK-120, PR #150).** Before: P3 · Open · —

The Sep-2026 dry run (25-Oct-2026) prints `new to MASTER: 14 (left for bake_month.js to add)`. None
of the 14 is added by the bake:
- 5 are new launches on the refresh-only sheets. The bake lists them as `not merged`, and they are
  added by hand with the owner (D80).
- 9 are segregated or unclaimed rows that the page parser filters out.

The count overstates what the bake will do. Suggested fix: split the count into "added by the bake",
"refresh-only (add by hand)" and "filtered by the parser", or drop the hint.

The items C41–C45 were found on 28-Oct-2026 during the MOD-01 handover reconstruction (fact sheets
checked against the code at `2b2a397`; re-checked 30-Oct-2026). `site/index.html` line numbers are
as at `2b2a397`; re-find them with the grep pattern given.

### C41. PMS/AIF benchmark rows show static values; the monthly benchmark refresh reaches no page
**P2 · Closed 3-Dec-2026 (TASK-093, PR #83, D121)**

**Update 3-Dec-2026 (TASK-093):** `pmsBenchmarkPerfFor` reads `PMS_PERFORMANCE.benchmarks`, all seven periods, and keeps the static literal only as a
fallback. The rows now move with step 15 of the monthly order and stand under `DATA_DATES.pms`. `fund_terms.test.js` guards it. The text below is the finding
as it was recorded.

**Update 19-Nov-2026:** the static PMS/AIF benchmark rows (May-2026 values) now sit under the "30th September 2026" label; the owner was told (MOD-03).

- **What (found 28-Oct-2026 during the MOD-01 handover reconstruction):** the benchmark rows under the
  PMS and AIF buckets on the screen's Performance tab (`site/index.html:7934`), in the Excel export
  (`:4099`) and on the PowerPoint Fund Performance slides (`:5200`) come from
  `window.pmsBenchmarkPerfFor` (`:3069-3072`), which reads the literal `window.PMS_BENCHMARK_PERF`
  (`:3057`; grep `PMS_BENCHMARK_PERF = `). No tool writes that literal. The monthly tools write
  `PMS_PERFORMANCE.benchmarks` instead (`tools/merge_aif_performance.js:168-189`, `:237`; carried by
  `tools/merge_pms_performance.js:184`, `:191`), and nothing in the page reads it: only
  `tools/verify_page.js:66` counts it.
- **Evidence (re-checked 30-Oct-2026):** both stores hold the same four indices with different values,
  e.g. NIFTY 50 - TRI 1M 7.5% static against -1.1% in the block, 3Y 11.2% against 9.0%; Nifty Midcap
  150 - TRI 1M 13.2% against 1.8%. The literal is identical at `handover-baseline` and `main`.
  Extracted commit by commit from the upstream history, it has held these values since upstream
  `23f40e5` (20-May-2026). (The handover fact sheets date its last change to 02-Jun-2026, upstream
  `8f5c97e`; `8f5c97e` holds the same literal as its parent.) Which month the values describe is not
  recorded [inference: about April or May 2026].
- **Impact:** client-facing. Every PMS/AIF benchmark row on the screen, in the Excel and in the deck
  shows figures about five months old under the tables' current as-on labels, so a PMS or AIF is
  compared with the wrong benchmark returns. The AIF step's monthly benchmark refresh is lost.
- **Who sees it:** clients (deck and Excel) and the Products team (screen), for any proposal with a
  PMS or AIF.
- **Decision (owner):** which source the rows should use (read `PMS_PERFORMANCE.benchmarks`, whose
  four index names match, or keep a separately refreshed literal) and with what as-on date; then one
  reviewed change. Both stores are decimals today; never auto-detect the scale (CLAUDE.md rule 4).
- **Related:** A19, B1, B2, D55; DEC-OPEN-27, TASK-065 (`docs/project-control/`).

### C42. 12 RISK_MATRIX keys are unreachable, and no SIF has a risk row
**P2 · Open · Affects the next risk build (B8)**

- **What (found 28-Oct-2026 during the MOD-01 handover reconstruction):** 12 of the 1,088
  RISK_MATRIX keys name MASTER records that the SIF sibling removes at load:
  - 9 Mutual Fund rows that are really SIFs (6 Large Cap, 3 Mid Cap), dropped by the sibling's
    normalised-name duplicate filter (`site/Centricity_SIF_Refresh.js:27-54`);
  - 3 legacy `SIF` rows (A26).

  In the effective MASTER 1,076 keys are reachable, and none of the 30 effective SIF funds has a
  RISK_MATRIX entry under its effective name. `tools/merge_risk_matrix.js:141-143` matches keys
  against the embedded (baseline) MASTER, so its "every key in MASTER" gate passes.
- **Evidence (re-checked 30-Oct-2026):** a read-only vm probe that runs June → IRR/Offshore → SIF on
  a copy of the baseline MASTER: "RISK_MATRIX keys 1088: in baseline MASTER 1088, in effective 1076
  … removed at load 12"; "effective SIF funds with a RISK_MATRIX entry under their effective name: 0".
- **Impact:** a SIF in a proposal has no Portfolio Matrix figures on the screen or in the deck
  [inference: shown as missing], although the risk workbook carries 9 of them under their old Mutual
  Fund names. Whether the workbook has the other SIFs under other names is not known.
- **Who sees it:** clients (Portfolio Matrix slide) and the Products team, for any proposal with a
  SIF.
- **Suggested fix:** check keys against the effective (post-sibling) MASTER in
  `merge_risk_matrix.js`, and decide with the owner how SIF risk rows are keyed; coordinate with the
  B8 producer.
- **Related:** A15, A26, B8, C1, D43, D74; TASK-066.

### C43. A two-week-old ETF shows a since-inception return of ~297,765%
**Update 3-Dec-2026 (TASK-091B, D123): the November monitor again gives a figure that cannot be right (55.88% since launch, an index fund on the same index 9.49%); the fund stays blank through `tools/data/si_checks.json` until the desk answers. Any such figure now stops the bake.**

**P1 | Open (decided with C20, D94 and D103; rule merged (TASK-067); data applied by the October bake (TASK-021)) | Affects the live page until the October bake**

**Update 18-Nov-2026 (D103).** The owner chose the +-300% rule for funds younger than one year: the MF bake will clear this ETF's `si` (TASK-067, NB-04); other young-fund figures stay.

- **What (found 28-Oct-2026 during the MOD-01 handover reconstruction):** the MASTER record
  `UTI BSE India Sector Leaders ETF` (Mutual Fund / Index Fund, inception 15-Sep-2026) carries
  `si` = 2977.646195, which the screen and the deck print as 297764.62% (the Excel cell holds the raw
  decimal 2977.646195; MASTER returns are decimals; wording corrected 2-Nov-2026). It is the only
  record outside Direct Equity with |`si`| above 300%. The MF bake has no bound on `si` (its gates,
  `tools/bake_month.js:194-228`: sandbox errors, duplicates, shrinking blocks, Direct coverage,
  unrecognised sheets), while the SIF Monitor merge refuses any return beyond ±300%
  (`tools/merge_sif_monitor.js:135`, `:141`).
- **Evidence (re-checked 30-Oct-2026):** a read-only scan of the baseline MASTER for |`si`| > 3
  outside Direct Equity finds this one record. `si` is printed on the screen's Performance tab
  (`site/index.html:7844`, `:7945-7948`), in the Excel performance sheets (`:4063-4072`) and in the
  deck's Fund Performance tables (`:5151-5154`).
- **Impact:** client-facing: an absurd since-inception figure on the screen, in the Excel and in the
  deck for any proposal with this ETF. It is the C20 pattern: the Monitor's annualised
  since-inception return for a fund a few weeks old.
- **Who sees it:** clients (deck, Excel) and the Products team (screen).
- **Workaround:** keep this ETF out of client proposals until it is fixed; after every MF bake, scan
  `si` for outliers.
- **Decision (owner) and fix:** treat very young funds' since-inception values with the C20 rule
  (DEC-OPEN-07: answered 9-Nov-2026, D94, "Yes, clear them"), then add an `si` bound to the MF bake's gates (TASK-067). Not yet applied; the owner's click is read as covering the bound (INFERRED, D94).
- **Related:** C16, C20, D81; DEC-OPEN-07, TASK-067.
- **Update 18-Nov-2026 (TASK-067, NB-04):** rule merged (TASK-067); data applied by the October bake (TASK-021). `bake_month.js` now applies `tools/lib/fund_life.js` after the Regular merge: on each MF record the Monitor refreshed, every return for a period longer than the fund's life (to the Regular monitor's real NAV date, `--nav-date`) is set to null, and a fund younger than one year loses an `si` beyond +-300% (D103; every other young-fund `si` stays); DIRECT_PERF gets the same rule against each Direct row's own inception. On the September inputs it clears this ETF's `si` 2977.646195 (the only MF record beyond +-300%); in the October dry run its `si` is 13.790453 (1,379%) and is cleared too. Shriram Gold ETF Passive FOF (107%) and Mirae Asset BSE IT Index Fund (-69%) stay under D103. A new bake gate fails on any return beyond +-300% left on a refreshed MF record or in DIRECT_PERF; MF records on no sheet of the Monitor are listed, not failed. The uploader gap is C51. Close this item when the October bake is published and checked.
- **EX-01 (2-Nov-2026, report local-only):** reproduced on the live build: S.I. 297764.62% on the Performance Sheet tab, on the deck's Fund Performance slide and in Excel (raw 2977.646); the "Portfolio Weighted (by % allocation)" row then reads S.I. 14198.19% at a 1% weight, so every client deck that holds this ETF carries both figures.
- **Update 2-Nov-2026 (TASK-016 audit, issues-code):** the screen and the deck print 297764.62% (the
  Excel cell holds the raw 2977.646195), so "297,765%" is a rounded figure; two other very young
  funds also carry absurd annualised since-inception values below any +-300% bound: Shriram Gold ETF
  Passive FOF-Reg(G) (inception 2026-09-28, `si` 107.21%) and Mirae Asset BSE Information Technology
  Index Fund-Reg(G) (inception 2026-09-25, `si` -68.94%), so a +-300% bound in the bake would not
  catch them (the young-fund rule of C20 / DEC-OPEN-07 would); the Portfolio Weighted row averages
  `si` across the bucket (`site/index.html:7949-7953`, deck `:5204-5208`): with the ETF at 5% and five
  normal funds at 19% each the page's formula gives 14897.14% instead of 9.37%, so hiding the ETF's
  own row would not remove the distortion; other `si` consumers: `exportMaster`
  (`Centricity_Master_Data.xlsx`, ~`:4235`), the Regular/Direct field list (~`:2619`, `:3545`) and the
  benchmark rows (~`:4086-4105`, `:7783`, `:7804`); the record is `product_class` "Mutual Fund"
  (`sub_category` "Index Fund"), not "ETF", and lands in the "Equity MF" sheet. Re-derive line numbers
  with Grep before relying on them.

### C44. Construct and Net Asset Allocation slides draw their tables outside the design system
**P3 · Open · —**

- **What (found 28-Oct-2026 during the MOD-01 handover reconstruction):** D82 and
  `docs/OPERATING_MANUAL.md:520` ("draw tables only with it") send every deck table through
  `planTable` / `drawTable`. Two tables in `buildDeck` do not:
  - the Asset Allocation Summary on the Construct slide (`site/index.html:4720-4773`; fixed
    `tableTopY = 4.05`; `s.addTable` at `:4769`);
  - the breakdown table on the Net Asset Allocation slide (`:4784-4825`; cards at y 1.2, table at
    x 0.4, y 3.8; `s.addTable` at `:4824`).

  Their rows are sized with `rowHeights` and floored (Net Asset Allocation at 0.34"; Construct at
  0.34" or the space left), and both are logged with `place`. The Net Asset Allocation cells set no
  `margin`, so pptxgenjs adds its default margins, which the row measurement does not assume (the
  trap `drawTable` exists to avoid, `:4592-4593`); the Construct cells set their own margin.
- **Evidence:** code read on 30-Oct-2026. `npm test` (28-Oct-2026, `pptx_layout`) and the 22-Oct
  PowerPoint renders show no overflow.
- **Impact:** none visible today. Latent: a long label could make a row taller than measured, and
  neither table can continue onto another slide.
- **Who sees it:** clients, only if the latent case occurs.
- **Suggested fix:** draw both tables through `planTable` / `drawTable` (or at least give the Net
  Asset Allocation cells `DS.CELL_M`); re-render and run `tools/dev/check_pptx_bounds.js`.
- **Related:** C22, C45, D82; REQ-PPT-99; TASK-069.

### C45. Analytics list tables draw only their first page
**P2 · Open (latent) · —**

- **What (found 28-Oct-2026 during the MOD-01 handover reconstruction):** the Top Underlying Holdings
  and Top Issuers tables on the analytics slides are planned with `listTable`
  (`site/index.html:5020-5021`, a `planTable` wrapper that can split a table into pages), but both
  callers draw and log only `tp.pages[0]` (`:5055-5057`, `:5102-5104`; grep `tp.pages[0]`). The
  layout log (`place`, `window.__PPTX_LAYOUT.warnings`) records only that page, so a second page
  would be dropped from the deck without a warning.
- **Evidence:** code read on 30-Oct-2026. Today the inputs are capped (top 20 holdings, top 18
  issuers) and fit; the layout tests pass. The drop is latent, not observed.
- **Impact:** if a table ever needs a second page (longer names, a long "not in the look-through"
  note), rows vanish from a client deck, against D82's rule that the engine never drops a row.
- **Who sees it:** clients, only in that case.
- **Suggested fix:** draw every page (a continuation slide, as the other tables do) or fail loudly
  when `pages.length > 1`.
- **Related:** C44, D82; REQ-PPT-110, REQ-PPT-120; TASK-069.

### C46. Portfolio Matrix definitions change from October when the MF Screener pack becomes the source
**P2 | Open (in force 17-Dec-2026, TASK-022, D136; closes after one verified monthly pack) | Affects the risk table**

- **Update 17-Dec-2026 (TASK-022, D136):** the bridge is built and the table is published as on 15-Oct-2026 from the
  backfill pack (exporter 1.2.1): Beta 966 -> 602, SD/Sharpe/Sortino 966 -> 645, Jensen alpha 592, Correlation 596,
  3Y Rolling 433 -> 460, flags 33 -> 0; 364 keys lose Beta (307 short record, 39 stale BSE TRI benchmark series, 9 not
  applicable, 4 not in the source, 4 JioBlackRock Regular keys whose pack row is the Direct plan, 1 not in the pack);
  the owner-only override was used at exactly 364 after the owner read the list; the tab hint and the deck note carry
  the owner's wording. Asks to the Screener team (TASK-078): the BSE TRI series end before the cycle date; UTI Nifty 50
  Index Fund (Regular) is missing; the JioBlackRock Regular plans have no Regular row. The tab is not comparable with
  30-Sep-2026 in Sortino, the five relative columns and coverage (as D92/D93 say).

- **What (found 2-Nov-2026 in the analysis of the MF Screener data pack, D86; record
  `docs/update-log/2026-11-02_datapack-feasibility.md`):** from the October 2026 cycle the Portfolio
  Matrix is fed from the Screener's monthly data pack (B8; MOD-02's reading of D86, INFERRED), and the pack does not define the ratios as
  the live 30-Sep-2026 table does:
  - Sortino: the pack's is the mean excess return over the standard deviation of the negative-excess
    days (June 2026's form, which `tools/build_risk_matrix.py` also uses), not the textbook form of D85
    (tested on the 15-Aug and 15-Sep-2026 packs; the 15-Oct daily series was not available; the 15-Oct
    definitions file states the same formula); the textbook form cannot be built from the pack (C35).
  - Alpha: the pack's is excess return, not Jensen; Jensen alpha has to be derived from the fund and
    benchmark 3-year returns, the beta and Rf that the pack carries.
  - Benchmark: each fund is measured against its own benchmark, not one of four broad indices chosen by
    category. About 554 of 1,029 labels change, and Beta, Correlation, Information Ratio, Down Capture
    and Alpha change meaning (not only date) for about 264 of the 593 funds that have them.
  - Window and date: the trailing 3 years to the pack date (15-Oct-2026 for the October cycle), not to
    month-end; no risk block carries an as-on field.
  - Coverage: only funds with a full 3-year record get ratios. Beta 966 -> 593 (311 with too short a
    history, 39 with a stale benchmark, 9 with no benchmark,
    4 (reason to be confirmed: PROXY benchmark or no source), 10 not matched); SD, Sharpe and Sortino
    966 -> 636; 3Y Rolling 433 -> 451.
  - Flags: 33 -> 0. The pack handles NAV splits itself and carries no reliability flag, so the 33
    flagged funds (28 NAV split, 5 low correlation) lose their dagger.
  - Rf: unchanged. The pack states 4.5%, equal to D84 (confirmed against the pack's own Sharpe values).
- **Impact:** the October table is not comparable with September's in Sortino, Alpha, the five relative
  columns and coverage. The merge gate "funds with metrics did not shrink" (966 funds today) would stop
  the merge without an owner-approved override.
- **Who sees it:** the owner, clients (decks) and advisers.
- **Suggested fix:** the owner answers DEC-OPEN-30 (the Sortino form) and DEC-OPEN-31 (the other
  changes); the TASK-022 build, with an owner-only override of the coverage gate in
  `tools/merge_risk_matrix.js`; a note on the tab or in the deck saying how the October figures are
  defined.
- **Decisions 9-Nov-2026:** DEC-OPEN-30 was answered "Dashboard's, with note" (D92: the Portfolio Matrix shows the dashboard's Sortino from October, with a one-line note under the table; October is not comparable with August and September in this column; a textbook field is asked from the dashboard team, TASK-078). DEC-OPEN-31 was answered "Accept all four" (D93): (a) the table carries the pack's date (15-Oct-2026 for the pack in hand), (b) only funds with a full 3-year record get ratios (the merge gate "funds with metrics did not shrink" is waived once, by the owner, after the owner has read the list of the funds affected; that approval is still to come), (c) each fund is compared with its own benchmark and Alpha is derived as Jensen's alpha, (d) the 33 warning daggers go and the tab's hint text changes to "funds without a full three-year record" (one small `site/index.html` change that ships with the first pack-fed table). DEC-OPEN-32 was answered "Yes, they may" (a note on D86). DEC-OPEN-33 (the PROVISIONAL October pack) is still open. No bridge tool is on `main` and the page keeps '30 Sep 2026' (17-Nov-2026).
- **Related:** B8, C10, C11, C35, D84, D85, D86, D92, D93; DEC-OPEN-30 to DEC-OPEN-33, TASK-022
  (`docs/project-control/`).

### C47. Overlap Matrix image: the legend is cut off at the right edge for 2, 3 and 4 funds
**P3 | Open | -**

- **What (found 2-Nov-2026 by EX-01, TASK-064, report local-only; EX01-N1, mapped to this id by MOD-02: INFERRED here):** the PNG built by `H.buildOverlapPng` is 576, 636 and 696 px wide for 2, 3 and 4 funds, and its fifth legend item ("> 50% very high") is cropped; it is complete from 5 funds (756 px). The slide stretches the PNG without a crop, so the deck's Overlap slide is affected, and by construction "Download Overlap as PNG" (the same builder; EX-01 did not click it).
- **Evidence (local-only, `_testdata/acceptance-2026-11/`):** non-background pixels in the legend band at the right edge: 30, 72 and 14 for 2, 3 and 4 funds; 0 from 5 funds.
- **Impact:** client-facing and cosmetic: a deck with 2 to 4 funds shows a cut-off legend.

### C48. The Excel export has no number formats and no cached formula values
**P3 | Open | -**

- **What (EX-01, 2-Nov-2026; EX01-N2):** every cell is "General": IRR and returns read 0.11 and -0.050199 (not percentages), % Alloc reads 40, the analytics sheets read 76.31066774256688. The Amount and GRAND TOTAL cells are formulas (`B2*B8/100`, `SUMIFS(...)`) with no stored result: Microsoft Excel calculates them on open (checked), but a viewer that does not calculate (a preview pane, some phone viewers, a script) shows them blank.
- **Impact:** cosmetic and compatibility; the numbers are right.

### C49. Net Asset Allocation counts every "Global Funds" record as equity
**P3 | Open (owner rule needed) | -**

- **What (EX-01, 2-Nov-2026; EX01-N3):** in the 20-instrument test the Net Asset Allocation slide counted a GIFT City G-Sec feeder (3%) as equity, and REIT/InvIT as "Equity - direct" (net equity 57.11%, of which 50.00% direct = 42 equity-class + 6 Global + 2 REIT). It may be the intended rule ("equity caps include Global"), but a G-Sec feeder is a debt fund.
- **Decision needed:** the owner states the rule for Global Funds and REIT/InvIT in the equity exposure.

### C50. Watch item: a Direct monitor file went through the Regular parser once
**P3 | Open (watch item; not reproduced) | -**

- **What (EX-01, 2-Nov-2026; EX01-N4):** in the first Data Refresh run the Regular upload showed no status in 60 s; after choosing "Direct" and loading the Direct workbook the status read "Updated 12 schemes (+1542 new)" with "49 rows not merged" and "213 rows on unrecognised sheets", and MASTER grew from 7,682 to 9,224 (session only), so the status text was the Regular parser's. Four further runs on fresh loads (Regular only; Direct only; Regular then Direct; the same script again) were correct. The cause is unknown (a harness timing effect is possible; not shown). The "unrecognised sheets" guard worked as designed.
- **Workaround:** if a user ever sees "(+N new)" after a Direct upload, reload the page: the data are session-only.

### C51. The young-fund rule runs only in the monthly bake
**P2 | Partly fixed 3-Dec-2026 (TASK-091B); open for period returns in uploads (TASK-039 must not start meanwhile) | -**

- **Update 3-Dec-2026 (TASK-091B, D116, D123):** the since-inception part is settled everywhere: uploads leave the figure of a fund under one year empty for the session, the bake stores the absolute return, SIF, PMS and AIF figures under one year carry "#". Only the period returns in uploads stay open. The D103 bound below is gone.

- **What (TASK-067, 18-Nov-2026):** the D94 / D103 rule (`tools/lib/fund_life.js`: returns for periods longer than a fund's life are cleared; a young fund's `si` beyond +-300% is cleared) is applied by `tools/bake_month.js` after the page parser runs, and by `tools/lib/direct_perf.js` (so also by `rebuild_directperf.js`). Two gaps remain. (1) The page's Section 7 uploader (`REFRESH.parseMfMonitor`, `parseMfMonitorDirect` in `site/index.html`) does not apply it, so a browser upload can bring cleared values back for that session; the bake and the uploader no longer produce the same MASTER, against the "one parser for both" of D42 and D80. (2) SIF, PMS and AIF young funds keep their `si` whatever its size (live MASTER, 18-Nov-2026: 6 SIF and 4 AIF records under one year carry `si`; 14 SIF-type long-short funds filed as "Mutual Fund" are on no Monitor sheet, so the bake lists them rather than ruling them). The SIF merge keeps its own +-300% gate (`merge_sif_monitor.js`). (3) Funds added to MASTER by hand or by another tool are not ruled until the next bake: the October 2026 Regular Monitor carries four funds not in MASTER with `si` above 300% (ICICI Pru Nifty Pharma ETF, Kotak Nifty 500 Index, Quant Nifty 100 Index, Quant Nifty 50 Index; financial-data review of 18-Nov-2026); added by hand, they would show those figures until the November bake.
- **Impact:** low today: the uploader is a fallback route and its changes last only for the session; SIF, PMS and AIF figures come from their own tools.
- **Suggested fix:** move the rule into the page parsers together with TASK-039 (one Direct-plan parser for the bake and the upload), with the owner deciding whether D94 / D103 extend to SIF, PMS and AIF. TASK-039 must not start until this item is planned with it.
- **Related:** C16, C20, C43; D94, D103, D42, D80; TASK-067, TASK-039.

### C52. 17 Zerodha funds keep September analytics under the October label
**Closed 30-Dec-2026 (the renamed funds match the November holdings files).** Before: P2 | Open (an alias is its own task) | -

- **What (October analytics run, PR #52, 19-Nov-2026):** the October Equity, Hybrid and Debt Analytics workbooks name the Zerodha schemes "Zerodha CASE ...", which match no MASTER name, so `merge_analytics.js` adds them as orphan keys and the 17 Zerodha MF/ETF records keep their September holdings under "Analytics as on 31st October 2026". The owner accepted this for October ("Yes, publish", 19-Nov-2026, after MOD-03 named the 17 funds).
- **Impact:** on screen, in Excel and in the deck those funds show September look-through dated October (not fabricated: stale, disclosed in `docs/update-log/2026-10_Oct-2026.md`).
- **Suggested fix:** a reviewed analytics-name alias (a tool change with its own contract), then re-run the analytics steps.
- **Related:** D70, D100; C51; the residual-stale list in the October update log.

### C53. Kotak Corporate Bond Fund(G) carries an older equity look-through entry
**P3 | Open | -**

- **What (found in the October analytics run, 19-Nov-2026):** a debt fund has an entry in EQUITY_ANALYTICS that predates the run (the run did not change it), so the fund can show an equity look-through.
- **Suggested fix:** check the entry against the debt workbook and remove it in a reviewed data change.
- **Related:** C52; the October update log.

### C54. The owner's Select keep list lives in `NARRATIVE`
**P3 | Open (by design, D102) | Affects the Reckoner step**

- **What (October 2026 Reckoner run, 19-Nov-2026):** the owner keeps Karma Capital Jasmine Fund, the five gold ETFs (HDFC, ICICI Pru, Mirae Asset, Nippon India BeES, SBI), 360 ONE Focused Fund and Tata Large & Mid Cap Fund in Centricity Select although the deck no longer lists them ("Keep tracking them", D102). `merge_reckoner.js` has no keep mechanism, so they are listed in `NARRATIVE` with a D102 comment. They stay every month until removed there.
- **Suggested fix:** ask the owner each Reckoner cycle whether the list still holds; a `select_keep` section in `tools/data/pins.json` would be cleaner (a tool change).

### C55. `NARRATIVE` not refreshed from the October 2026 deck index (waiver)
**P3 | Open (owner, D104) | -**

- **What:** MONTHLY_UPDATE_PROCESS B4 row 14 asks for `NARRATIVE` to be re-read from the deck's index every month. The October 2026 run changed only the decided items (keep list, Mosaic Series II for Series I, the Motilal Gift City entry, C5). Not taken, on the owner's word (D104): Vivriti Diversified Bond Fund III and PROMAFT Partners Fund I (Cat II AIFs), ICICI Prudential PIPE Fund (Cat III AIF), and the Gift City list differences (JioBlackRock Advantage World Equity, ABSL Emerging Market Equity (IFSC), Bandhan India Small Cap (IFSC); Mirae Global Asset Allocation no longer in the deck). None of the three AIFs is a GIFT City fund.
- **Suggested fix:** decide them with the owner; the Gift City list belongs to TASK-083.

### C56. Stored IRR bands differ from the IRR sibling's runtime bands
**P3 | Open | -**

- **What:** `Centricity_IRR_Offshore.js` overwrites irr_low/irr_high at page load for 2,065 names, so the expected figure the page shows (the band mid-point, marked *) can differ from MASTER's stored band and from a stored mid-point. `add_reckoner_funds.js` derives a new fund's band from the stored MASTER bands of its peers. Found in the October 2026 Reckoner run: e.g. AIF CAT III peers store 17-19% or 20-22% while their runtime bands are 16-18%. The run nulled the stored mid-points of the PMS/AIF records it touched (owner's one-figure rule, D105), so each of them now shows its runtime mid-point.
- **Suggested fix:** fold the IRR sibling into MASTER (TASK-045) or make peerBand read the runtime band.

### C57. Later runs can undo the October PMS/AIF data
**Partly fixed 30-Dec-2026 (TASK-120, PR #150).** Before: P2 | Open (TASK-082) | Affects the next PMS/AIF run

- **What:** the October 2026 Reckoner run wrote the PMS figures as on 30-Sep-2026 with a one-off script, including four keys no vendor file has (Equinova Edge PMS, Burman Capital Management PMS, Julius Baer Premier Focused Portfolio, Phillip Conservative Credit Portfolio), and Karma Capital Jasmine Fund's AIF row from its factsheet. `merge_pms_performance.js` replaces the pms block wholesale (it would drop the four keys; its repin gate stops on pinned names only) and would restore the vendor's frozen SageOne row (C58). `merge_aif_performance.js` rebuilds the aif block from the deck (Karma's row goes unless the deck lists it) and never sets `DATA_DATES.pms`. The page comment above `window.PMS_PERFORMANCE` still names the vendor file.
- **Suggested fix:** the repeatable PMS/AIF tool, TASK-082; until then read OPERATING_MANUAL "The monthly Reckoner" before any PMS/AIF run.

### C58. SageOne Core Portfolio: a frozen vendor row was live
**P3 | Fixed 19-Nov-2026 | watch the next vendor run**

- **What:** the vendor entry "SageOne - Core Portfolio" had a Risk Ratios Date of 30-Nov-2023 in all three vendor workbooks and showed those figures (1Y 37.21%, SI 19.33%, AUM 2,975 Cr) on the live page. The October 2026 run replaced them with the deck's 30-Sep row (financial-data-reviewer, 18-Nov-2026). A vendor merge would bring the old row back (C57).

### C59. The Live Output Investment Proposal tab's GRAND TOTAL leaves out the * mid-points
**P2 | Closed 24-Nov-2026 (TASK-087, D112, D114) | was: Affects client-facing totals**

- **Fixed 24-Nov-2026:** `H.weightedReturns` weights 1Y as well as 3Y/5Y through `H.effectiveReturn`; the tab's GRAND TOTAL
  and Section 4's 1Y total call it, so Section 4, the tab and the deck show the same 1Y/3Y/5Y totals. The IRR range is not
  part of this: the tab still counts a missing band as 0 (C24).
- **What (browser check of the October 2026 Reckoner run, 19-Nov-2026):** the Investment Proposal tab of Section 6.1 weights the raw `fund.r1y/r3y/r5y` and skips nulls, while Section 4 and the deck weight `H.effectiveReturn` (the band mid-point when a period is missing, shown with *). For a 10-fund test proposal the tab read 1Y 9.52 / 3Y 13.63 / 5Y 11.81 while Section 4 and the deck read 11.81 / 14.61 / 14.74; averaging without the starred cells gives exactly the tab's figures. The code is unchanged; the gap shows more since the run nulled stored PMS/AIF mid-points (owner's one-figure rule, D105; C56), which turns them into runtime fallbacks. Related to C24 and C28, not the same item.
- **Suggested fix:** one weighting rule for all three places (a reviewed page-code change, D82 area); the owner decides whether totals include expected figures (C24).

---

## R. Repository, security and hosting

### R1. Client PII still public in the outgoing owner's repo and site
**P1 · Open (outgoing owner) · —**

- **What:** The Portfolio Review build spec originally named two clients and gave their portfolio
  values. Our history was rewritten to redact the two names and the sample file name, in every
  commit (D64). The sample portfolio's figures (per-client CMV totals and one holding's value and
  weight) were kept in that history, de-identified. On 16-Oct-2026 they were replaced with
  placeholders in the current `docs/specs/Portfolio_Review_Build_Prompt.md`; that is a forward edit,
  so pushed history still holds them. The outgoing owner's public repository and its Pages site,
  which serves the repository root, still carry the names and the figures together.
- **Evidence:** Checked on 16-Oct-2026 by count, without printing the text: the names are present in
  `upstream/main:Portfolio_Review_Build_Prompt.md` and absent from `handover-baseline` and
  `docs/specs/Portfolio_Review_Build_Prompt.md`. The old Pages site returned HTTP 200 for
  `/Centricity-Proposal-Playbook/Portfolio_Review_Build_Prompt.md` and its rendered `.html` (status
  code only; content not fetched). This local clone also holds the original objects through the
  `upstream/main` remote-tracking ref.
- **Impact:** Client personal and financial data stays publicly readable, and indexable, under the
  outgoing owner's account. While it does, the de-identified figures in our history can be linked
  back to the names.
- **Action:** The owner asks the outgoing owner to (1) make the old repository private, or delete
  it, or remove the file and purge it from its history; (2) retire the old Pages site (with R7);
  (3) ask GitHub Support to clear cached views. The owner decides with compliance whether any
  notification is needed and, optionally, whether the spec needs anything more. Locally, never
  `git push --mirror` and never push `refs/remotes/upstream/*` to `origin`. After the purge, remove
  or re-fetch the `upstream` remote.
- **25-Oct-2026:** the same unredacted file also reached us inside the handover export, in a clone's
  git pack (R8). The repo zip at the root of `handover-archive/`, received 14-Oct, is the unredacted
  GitHub download too. Both are local and git-ignored. Whether to delete them from this machine is the
  owner's call, with compliance (R8).
- **Update 2-Nov-2026:** unchanged. The upstream repository is still public and not archived, its
  last push is 14-Oct-2026, the file is still in its tree and the old Pages site still answers HTTP
  200 for it. Our own public documents carry the exact locators (the upstream address on 23 lines in
  13 files, the commit id on 46 lines in 21 files, the file name on 21 lines in 10 files, counted at
  `f5c2431`; PR #29 added 14, 23 and 6 of those lines): see DEC-OPEN-29 and R12.

### R2. Public repo and site; `robots.txt` ineffective
**P2 · Accepted (D60); `noindex` meta added 19-Oct-2026 (PR #12, D77) · —**

- **19-Oct-2026 (PR #12, D77):** `site/index.html:3` now carries
  `<meta name="robots" content="noindex, nofollow">`, which asks crawlers not to index the page. The
  site and repository stay public (D60); the text below is the state before that change.

- Everything in `site/` is public at the Pages URL, including the whole fund universe and the unused
  `Centricity_Risk_Matrix.js`. The repository itself is public on GitHub.
- `site/robots.txt` is served under the project path, but crawlers read `robots.txt` only at the host
  root. On the old site (16-Oct-2026) the host-root `/robots.txt` returned 404 and the project-path
  copy 200. `site/index.html:1-3` has no `<meta name="robots">`. The archived README's claim that the
  URL stays "effectively private" is false.
- Option for later (changes page bytes): add `<meta name="robots" content="noindex">`, or move to
  hosting with access control.

### R3. CDN scripts load without integrity (SRI)
**P2 · Closed 19-Oct-2026 (PR #12, D77) · —**

- **Fixed:** all five CDN tags carry `integrity="sha384-…"` and `crossorigin="anonymous"`; each hash
  was computed from the served file and all five CDNs allow cross-origin loading. Chart.js now loads
  `dist/chart.umd.js` (same 4.4.0): jsDelivr's `chart.umd.min.js` is generated on the fly and says
  not to use SRI with it. Versions are unchanged. The text below is the state before the fix.

`site/index.html:1224-1228` load React, ReactDOM, Chart.js, SheetJS and PptxGenJS from unpkg and
jsDelivr, pinned to exact versions, with no `integrity` attribute; `crossorigin` is set only on the
two unpkg scripts. A compromised or hijacked CDN response would run arbitrary code in every user's
page, which handles client allocations and exports. **Suggested fix:** add `integrity` hashes and
`crossorigin="anonymous"`, or vendor the five libraries into `site/`. Either changes deploy bytes, so
test in a browser.

### R4. `xlsx` 0.18.5 has two high-severity advisories
**P2 · Accepted · —**

- `npm audit` on 16-Oct-2026 reported one high-severity package: `xlsx`, with GHSA-4r6h-8v6p-xvw6
  (prototype pollution, fixed in 0.19.3) and GHSA-5pgg-2g8v-p4x9 (ReDoS, fixed in 0.20.2). No fix is
  available on the npm registry; SheetJS publishes newer versions only on its own CDN.
- **Accepted because** the tools run the page's own parsers and must use the same SheetJS as the page
  (`site/index.html:1227` loads `xlsx@0.18.5`), and all inputs are trusted desk workbooks. The
  in-browser copy parses workbooks that users upload in the rail, under the same trust assumption.
- **Suggested fix:** Upgrade the page and the tools together to SheetJS 0.20.2 or later from
  `cdn.sheetjs.com`, then re-verify the parsers and date handling (A6) on a full month.

### R5. Stale `Centricity_Risk_Matrix.js` is published
**P3 · Closed 19-Oct-2026 (PR #12, D78) · —**

- **Fixed:** the file moved, unchanged, to `docs/archive/Centricity_Risk_Matrix_2026-06-30.js`, so it
  is no longer published (the live URL returned 404 on 19-Oct-2026). The page never loaded it, so the
  six-file deploy set is unchanged. `fold_duplicate_names.js` skips its check when the file is not
  beside `index.html`, `build_risk_matrix.py` refuses to write into `site/`, and the comment that said
  the tab reads it is gone. D78 supersedes D69. The text below is the state before the fix.

`site/Centricity_Risk_Matrix.js` is as on 30-Jun-2026 (its line 1) and carries `c` on 917 records.
The page does not load it (its sibling `<script src>` tags are only at `site/index.html:1232-1233`
and `:5083-5085`; `:5525-5527` at `2b2a397`, corrected 28-Oct-2026); the live matrix is inline (`:5086-5094`, 30-Sep-2026). The file is still
downloadable from the Pages site, and the comment at `site/index.html:7184` wrongly says the tab
reads it. It stays for parity: `fold_duplicate_names.js:255-262` checks it and `build_risk_matrix.py`
writes it. **Suggested fix:** move it out of `site/` (updating the Risk runbook and that note), or
regenerate it outside `site/`.

### R6. The git repository lives inside OneDrive
**P2 · Open (owner decision) · Affects every refresh**

- The repo sits under `OneDrive - CENTRICITY FINANCIAL DISTRIBUTION PRIVATE LIMITED\Desktop`, so
  `.git`, `node_modules/` and the 12.8 MB `index.html` sync continuously. Tool writes are atomic since 19-Oct-2026 (A8), but a sync can still
  block a rename or leave a conflict copy.
- Risks: sync-conflict copies or a half-synced file during a tool run; Files-On-Demand placeholders;
  a bash-side view of large files that lags the real file (`docs/OPERATING_MANUAL.md` → Traps,
  "OneDrive / bash-mount staleness"); damage to `.git` if OneDrive restores an older version of its
  files [inference].
- **Seen 19-Oct-2026:** in the Sep-2026 corrections run (PR #13), the first
  `merge_risk_matrix.js --apply` failed after its gates with `EPERM` on the rename of its temp file,
  because OneDrive was syncing `index.html`. The atomic write (A8) left the page untouched and the
  retry wrote (`docs/update-log/2026-09_Sep-2026.md`, Run 2).
- **Mitigated 21-Oct-2026 (PR #20):** `writeFileAtomic` retries a rename that fails with `EPERM`,
  `EBUSY` or `EACCES` six times, after 100, 200, 400, 800, 1,600 and 3,200 ms (6.3 s in all), printing
  one `(rename of … blocked …)` line per retry, and removes its temp file on any failure. Checked
  with a real lock: a process holding `index.html` open without sharing for 1.5 s gives `EPERM`;
  the write succeeds after four retries (`main` before the change threw after 18 ms). A sync that
  holds the file longer still fails the write, leaving the target untouched. The folder itself stays
  in OneDrive (owner decision below).
- **Seen 25–27-Oct-2026:** switching branches with `git checkout` aborted with "fatal: mmap failed:
  Invalid argument" and left tracked files truncated or deleted. They were restored from git, and
  nothing was lost. The cause: several files in `.git/objects/pack/` had become OneDrive cloud-only
  placeholders (attributes Offline + RecallOnDataAccess) while OneDrive was **not running**, so
  Windows could not recall them (`Permission denied` on read). Git memory-maps pack files, which
  fails on a placeholder. `git fsck --connectivity-only` still passed, and everything committed is on
  `origin`. Branch switches in this folder were then done without `checkout` (rewrite the files from
  `git cat-file`; `git update-ref` + `git symbolic-ref`).
- **Seen again 28-Oct-2026 (corrected 28-Oct-2026; unchanged on 30-Oct-2026):** OneDrive.exe is not
  running and the repo folder is not pinned ("Always keep on this device" not set); 229 of the 519
  files under `.git` are cloud-only, 8 of them in `.git/objects/pack/` (4 `.pack` + 4 `.rev`). In
  git the failure shows as `fatal: mmap failed: Invalid argument`: reading historical blobs and the
  stash's blobs with `git cat-file` fails, while reads of the current tree and
  `git fsck --connectivity-only` work, and `git stash show -p --include-untracked stash@{0}` still
  exports the whole stash. Until OneDrive is running and the folder is pinned,
  never `git checkout` or `git switch`, merge or pull here (see E17; CLAUDE.md, "Project control";
  E7, E10) (CLAUDE.md is changed by TASK-018).
- **Seen again 2-Nov-2026 (MOD-02):** OneDrive.exe is running since 11:47 IST but the folder is not
  pinned; 228 of 568 `.git` files are cloud-only (8 pack files, 219 loose objects, 1 other; 229 at
  13:29 IST); historical blob reads still fail with mmap (5 of 11 tested);
  `git fsck --connectivity-only` exit 0. TASK-017 acceptance is not met (only "OneDrive running" and
  "fsck exit 0" hold); the no-checkout, no-switch, no-merge, no-pull rule stays.
- **Update 9-Nov-2026 (R13):** a path over 400 characters stalled the OneDrive provider; after 34 folders were renamed all `.git` files hydrated and TASK-017 passed (OneDrive running, folder pinned, 0 online-only files, `git fsck` clean). Re-verified 17-Nov-2026: OneDrive running, Pinned attribute set, 0 of 5,274 files cloud-only, `git fsck --connectivity-only --no-dangling` exit 0, a read from `pack-631ec788` works. The ban on `git checkout`, `git switch`, `git merge` and `git pull` in the main checkout still applies whenever OneDrive is not running or any `.git` file is cloud-only (CLAUDE.md, "Project control"); R6 itself stays open (the clone is still inside OneDrive; DEC-OPEN-19).
- **Workaround:** Keep OneDrive running. Set the folder to "Always keep on this device"; pause OneDrive sync during tool runs
  and git operations; verify with Node on the real Windows path. If a write still fails with `EPERM`
  after its retries, check the file is unchanged and re-run the step. GitHub (`origin`) is the real backup.
- **Suggested fix (owner decision):** Move the clone outside OneDrive and keep only the
  `monthly-updates/` inputs there.

### R7. Old site still live alongside the new one
**P2 · Open (owner: retire only after full testing of the new build; then outgoing owner; corrected 28-Oct-2026) · —**

- The new site went live on 16-Oct-2026 (PR #1, merge `25e71a3`, Actions run 38866042211); all eight
  files at `https://productsteamcentricity.github.io/Centricity-Proposal-Playbook/` are byte-identical
  to `site/`. The outgoing owner's site still serves the same baseline.
- The old site will not receive monthly updates, and users' bookmarks and shared `#p=` links point to
  it.
- **Action:** Give users the new URL now. Ask the outgoing owner to replace the old site with a
  notice or redirect (together with R1).
- **Corrected 28-Oct-2026 (MOD-01 handover reconstruction):**
  - the owner's condition, given on 16-Oct-2026 and until now recorded in no repo document: the old
    site is retired only after full testing of the new build. What "full testing" means is still to
    be agreed (DEC-OPEN-24); the retirement itself is the owner's call (DEC-OPEN-14), and the
    outgoing owner then replaces the site;
  - "all eight files" was right on 16-Oct-2026; since PR #12 (D78) seven files are published (the
    six deploy files and `robots.txt`), all byte-identical to `site/` on 28-Oct-2026;
  - the old site (HTTP 200 on 30-Oct-2026) still serves the handover baseline, while the new site is
    seven site-changing merges ahead.

### R8. The handover export shipped two client items despite its README
**P1 · Open (owner + compliance) · —**

- **What (found 24-Oct-2026 by an independent scan):** the export's README says every client file
  was withheld. Two client items reached part02 nonetheless:
  - a PDF byte-identical to a withheld client review PDF, saved under a temp-file name at
    `06_claude_knowledge/cowork/sessions/2026-05-21_Portfolio_Review_Dashboard_Project_Setup_d96341ac/outputs/lu477p5yg.tmp`;
  - a clone's `.git` at `05_project_working_folder/_scratch_scripts/ovl/push/repo/.git/`, whose pack
    holds the unredacted Portfolio Review build prompt (the same content as R1).

  In addition, `01_manifest/manifest.csv` (2 rows) and `manifest.json` name the client family in
  the file names of two withheld uploads. The outgoing owner's screen read files by extension and
  skipped git packs. No secrets were found.
- **Where it is:** only under `handover-archive/export_20261023/` (and the zips beside it), which
  is git-ignored. Nothing was copied into `monthly-updates/` or the repo, and nothing was deleted.
- **Action (owner + compliance):**
  - decide whether to delete these items (and the repo zip of R1) from this machine;
  - tell the outgoing owner, so their own copies and any other recipient get the same treatment;
  - never push `refs/remotes/upstream/*`, and never push with `--mirror`.
- Record: `docs/update-log/2026-10-23_handover-export.md`.

### R9. `main` has no branch protection and no rulesets
**P2 · Open (owner decision) · —**

- **What (found 28-Oct-2026 during the MOD-01 handover reconstruction):**
  `gh api repos/productsteamcentricity/Centricity-Proposal-Playbook/branches/main` returns
  `protected: false`, and the repository has 0 rulesets (re-checked 30-Oct-2026). "Merge only after
  `verify` passes" (D68) is a convention. The `publish` job needs `verify` and re-runs it on every
  push to `main` (`.github/workflows/pages.yml:63-83`), so a failing gate blocks the publish; but
  nothing stops the merge of a PR whose `verify` failed or never ran, or a direct push, and `main`
  then holds the change.
- **Impact:** with D61, refreshes merge and publish without a human step; whatever passes the gate's
  narrow checks (A23, A30, A31) is live within minutes, and a change that fails it still lands on
  `main` unpublished.
- **Who sees it:** every user of the live site.
- **Decision (owner):** require the `verify` check on `main` (`docs/DEPLOYMENT.md:60-61` lists it as
  a recommended follow-up). It is a repository-settings change: only on the owner's explicit
  instruction.
- **Related:** A23, A30, A31, E12, D61, D63, D68; DEC-OPEN-17, TASK-036.

### R10. A likely copy of the client reference deck sits in `%TEMP%\x\`
**P2 · Open (owner decision) · —**

- **What (found 28-Oct-2026 during the MOD-01 handover reconstruction):**
  `%USERPROFILE%\AppData\Local\Temp\x\ref.pptx` (12,479,153 bytes, 22-Oct-2026 16:02 IST) is
  INFERRED to be a copy of the client reference deck used for the PowerPoint work of 22-Oct (PR #26)
  [inference from its name, date and folder; the file was not opened]. It is outside the
  repository, so no ignore rule applies to it, and it sits in a temp folder Windows may clean at any
  time.
- **Impact:** possible client data held outside any controlled location. It must never be committed,
  quoted or uploaded.
- **Who sees it:** nobody today (local only).
- **Decision (owner):** keep it in a controlled local place or delete it; deletion is the owner's own
  act.
- **Related:** R8, R11; TASK-070.

### R11. Single local copies with unknown cloud backup
**P2 · Open (owner) · —**

- **What (found 28-Oct-2026 during the MOD-01 handover reconstruction):** these exist only on this
  machine, outside git, and whether OneDrive holds cloud copies is unknown while OneDrive.exe is not
  running (R6):
  - `handover-archive/export_20261023/extracted/05_project_working_folder/_nav_risk_toolchain/`
    (221 files): the only source for a B8 port;
  - `_testdata/pptx-design-system/` (the renders and sample deck of PR #26) and `%TEMP%\x\` (82 files:
    the raw PowerPoint bounds files, the deck authoring source `pptx_section.js`, and R10);
  - the stash snapshot `wt_snapshot` in session `7628c9ae`'s scratchpad under `%TEMP%\claude\`;
  - `monthly-updates/` (about 447 MB of desk inputs) and `backups/`.
- **Evidence:** listings on 30-Oct-2026. `handover-archive/*`, `monthly-updates/*`, `backups/*` and
  `_testdata/` are git-ignored (only the README files of the first three are tracked); `%TEMP%` is
  outside the repo.
- **Impact:** a disk failure, a temp clean-up or a profile reset would lose the B8 toolchain and the
  deck evidence; `monthly-updates/` holds the only archive of past inputs.
- **Who sees it:** the owner and maintainers.
- **Suggested fix:** once OneDrive runs (TASK-017), confirm the cloud copies; otherwise copy the B8
  toolchain and the deck evidence to a controlled, backed-up place (never into git: they may hold
  client or vendor data).
- **Related:** B8, R6, R8, R10; TASK-070.

### R12. The public repository carries staff identities, one name and address in three lines, and a thin .gitignore guard rail
**P3 | Open (owner) | -**

- **What (found 2-Nov-2026, security review of PR #29; none of it was added by PR #29):**
  - (SEC-02) The public history exposes author and committer addresses: the GitHub noreply form plus
    three other mailboxes (two personal or team Gmail accounts and one staff member's full name with a
    company address).
  - (SEC-03) One person's full name appears twice in `docs/PRD.md` and a name-based company address
    once in `docs/archive/README_original_2026-05.md` (three lines in all; the exact lines are in the
    local-only note `handover-archive/SEC-03_positions_2026-11-02.txt`).
  - (SEC-04) `.gitignore` has no rule for
    `*.tar *.gz *.tgz *.bz2 *.xz *.docm *.pem *.key *.p12 *.pfx *.sqlite *.db *.env id_rsa* credentials*.json .npmrc`;
    a file at `docs/handover/archive.tar.gz` would not be ignored (none exists today); nothing of
    those types is tracked.
  - (SEC-05) The public registers carry session ids, local tool paths and exact detail of open
    weaknesses (R8, R9, R10): none is a secret, but together they map the weakest controls.
- **Decision and fix:** DEC-OPEN-29; fix TASK-075. No history rewrite without the owner's explicit
  instruction.
- **Related:** R1, R2, R8, R9, R10; DEC-OPEN-29, TASK-075.

### R13. A path over 400 characters stalled the OneDrive sync provider (9-Nov-2026)
**P2 | Partly fixed 9-Nov-2026 (the cause was removed and TASK-017 passed; the path-length scan is not yet part of the routine check) | Affects every git operation in the main checkout**

- **What (found 9-Nov-2026 by MOD-02 while carrying out TASK-017; MOD-02's record, not re-measurable):** after OneDrive was
  started and the folder pinned, every read of the 228 online-only `.git` files failed with "The cloud file provider is not
  running", and OneDrive restarted itself every few minutes, for about 90 minutes. The cause, read from the sync client's
  error window: "We can't sync this item because the path is too long" (the limit is 400 characters, counted from the
  OneDrive root). 108 items inside the git-ignored local `handover-archive/` (34 folders with 197-character names; the
  longest path was 491 characters) were over it.
- **Fix (9-Nov-2026):** the 34 folders were renamed (the old-to-new mapping is kept in a local note beside the archive;
  nothing was deleted); the longest path was 298 characters afterwards. Within minutes the provider answered, and the last
  online-only files downloaded in about 25 minutes. TASK-017 passed on 9-Nov-2026 15:10 IST: OneDrive running, folder
  pinned, 0 online-only files in the whole project folder (5,216 files then), a full `git fsck --no-dangling` clean.
- **Re-verified 17-Nov-2026 (register sweep, read-only):** `OneDrive.exe` running; the Pinned attribute set on the
  repository root; 0 of 5,274 files (all folders: `.git`, worktrees and the local-only folders) with the Offline,
  RecallOnDataAccess or RecallOnOpen attribute; the longest path from the OneDrive root 298 characters, 0 files over 300;
  `git fsck --connectivity-only --no-dangling` exit 0; a `git cat-file` of the first object listed in `pack-631ec788`
  succeeded.
- **Impact:** while the provider stalls, git cannot read cloud-only pack files (`mmap failed`, R6) and a checkout, switch,
  merge or pull in the main checkout can truncate tracked files (INC-16). Any new deep path under the project folder (for
  example an extracted archive of agent session data) can bring it back.
- **Workaround:** if "cloud file provider is not running" returns, look at the OneDrive window or icon first (an error
  dialog can be the cause) and run a path-length scan (length from the OneDrive root, limit 400) before restarting anything;
  extract archives outside the project folder or into a shallow folder; count online-only files under `.git` (attributes
  0x1000, 0x400000, 0x40000): 0 before any `--apply`.
- **Suggested fix:** add the path-length count to the OneDrive state block of section 18 of
  `docs/project-control/REPOSITORY_AND_ENVIRONMENT_STATE.md` (proposed in the register sweep) and keep deep archives out
  of the folder; DEC-OPEN-19 (moving the clone out of OneDrive) stays with the owner.
- **Related:** R6, R8, R11, INC-16, INC-20; TASK-017, DEC-OPEN-19.

---

## E. Documentation drift

### E1. Operating manual keeps stale statements as history
**P3 · Accepted · —**

`docs/OPERATING_MANUAL.md` (the old `CLAUDE.md`) had its commands and paths rewritten on
16-Oct-2026. Other stale statements are deliberately left as written and corrected in its *Errata
(16-Oct-2026)* table (counts, line numbers, file names, SIF 28 versus 30, the blocklib claim, the
no-Python claim, `robots.txt` and more). Trust `node tools/verify_page.js site` and the code over any
number there.

### E2. PRD contains wrong tool and hosting facts
**P3 · Open · —**

`docs/PRD.md` is the handover PRD verbatim, under a header note about the new locations. Still
wrong: "`merge_*.js` (15 scripts)" (there are 12); tools "all default to `index.html` beside the
script" (§11.2, §13: 18 tools default to `../site/index.html`, three require `--html`, and
`verify_page.js` needs the folder); Pages from "main / (root)" (§5; superseded by D63); §11.1 omits
the Exit Load & Expected IRR file (B7); §13 lists `add_reckoner_funds.js --pms`, a dead flag (A20);
§14 item 8 (C8) and item 12 (C12). Since 19-Oct-2026 the PRD's tool facts have also moved on (exit
codes, `--as-on` required for the SIF tool, the new override flags, `tools/data/pins.json`, the
archived risk-matrix file); the header note lists the corrections and the §13 CLI table and §11.4
pin advice were updated in place. `tools/README.md` is the current CLI reference. Also wrong
(corrected 28-Oct-2026, this list was incomplete): `docs/PRD.md:405` gives the RISK_MATRIX shape as
`{be, sd, al, so, sh, co, ir, dc, rr, bm}`, without `fl`, the reliability flag added by D74 (33
entries carry it).

### E3. Runbooks and specs are out of date
**P2 · Open · Affects anyone who follows them**

- `docs/runbooks/Risk_Matrix_Update_Prompt.md`: describes only the Python route and omits
  `merge_risk_matrix.js`, which was used in Aug and Sep. Its command uses bare relative paths (`:15`)
  and its counts and dates are old. Since 19-Oct-2026 its command (`:20`, output
  `Centricity_Risk_Matrix.js` beside the page) is refused: `build_risk_matrix.py` writes only a `.js`
  outside `site/` (exit 2 otherwise), and the old output is archived (R5). Run it as
  `python -I tools/build_risk_matrix.py …` (`tools/README.md` §5).
- `docs/runbooks/PMS_Performance_Update_Prompt.md`: a pre-tool manual flow. It gives a per-row AUM
  rule (the tool decides per column, `tools/merge_pms_performance.js:109-113`), three exit-load
  columns (the tool needs one), and a Top Sector field (not parsed). It says to deploy by uploading
  `index.html` to the old repository (`:52`) and names a template that is missing (`:3`).
- `docs/specs/Equity_Debt_Analytics_Build_Prompt.md`: the engine has since diverged (fallbacks
  removed, seven rating buckets, wider scope, overlap rules, issuer parser, holdings caps).
- `docs/specs/Portfolio_Review_Build_Prompt.md`: describes this dashboard's matcher, overlap and
  issuer parser as they used to be.
- Follow `docs/MONTHLY_UPDATE_PROCESS.md`; use the runbooks only as reference (units, exit-load
  grammar).

### E4. Stale comments inside the deploy files
**P3 · Closed 19-Oct-2026 (PR #12) · —**

- **Fixed:** the comments now point to `DATA_DATES` instead of naming dates and counts, the risk-matrix
  comment no longer says the tab reads `Centricity_Risk_Matrix.js`, and the SIF sibling's header
  gives the current `node tools/merge_sif_monitor.js … --as-on "<date>" --apply` command. The code
  fallback `"30 Jun 2026"` is code, not a comment, and stays. The text below is the state before the
  fix.

`site/index.html:1235` and `:1442` say "15-Jun-2026". `:2928-2931` say PMS data is "as on 30th June
2026", with 314 schemes (it is 692, as on 31-Aug), and AIF data "as on 31st May 2026". `:5087-5090`
say the risk matrix is "as on 30 Jun 2026" and generated by `build_risk_matrix.py`, while `:5093`
sets `'30 Sep 2026'` (written by `merge_risk_matrix.js`). `:7184` says the tab reads
`Centricity_Risk_Matrix.js`. `site/Centricity_SIF_Refresh.js:3-4` name the June list and the Aug
monitor, `:13` says 29 rows and `:39` says 28 names, while there are 30 rows and the data is
30-Sep (`:61`). Fixing these changes deploy bytes, so do it in a deliberate code change, not a data
refresh.

### E5. Tool comments that contradict the code
**P3 · Closed 19-Oct-2026 (PRs #7–#11) · —**

- **Fixed:** every comment listed below was corrected with its tool, and the `merge_risk_matrix.js`
  header now names the Node route as production (D43) and the Python route as not validated. The
  text below is the state before the fix.

`tools/fill_variant_analytics.js:6-7` ("nothing … overwritten"; see A17); `merge_de_universe.js:1`
("industry"; A14); `rename_schemes.js:211-212` (A5); `merge_expense_exitload.js:94` (">4%" versus
8%) and `:136`; `pin_pms_alias.js:1` ("August Reckoner and the July PMS file");
`split_sif_add_mld.js:13`, `:75` (28 versus 30);
`fold_duplicate_names.js:211-214` (historical since the fold); `rekey_sif_analytics.js:97` (a "GATE"
that only prints).

E6–E16 were found on 28-Oct-2026 during the MOD-01 handover reconstruction (re-checked 30-Oct-2026).
Most are for one docs-consistency change (TASK-018 in `docs/project-control/TASK_REGISTER.md`): it fixes
E6-E10, E13-E15 and E17 and E11 in part (effective at the merge); E12 stays open for the owner's rule (DEC-OPEN-22).

### E6. Docs call the siblings "idempotent-guarded" by flags that nothing reads
**P3 | Closed (TASK-018, effective at the merge) | -**

- **What (found 28-Oct-2026 during the MOD-01 handover reconstruction):** `docs/ARCHITECTURE.md:48`,
  `docs/OPERATING_MANUAL.md:72` and `docs/PRD.md:221` say each sibling is "idempotent-guarded
  (`window.__JUNE_REFRESH_APPLIED` etc.)". The three flags are set
  (`site/Centricity_June_Refresh.js:18`, `site/Centricity_IRR_Offshore.js:25`,
  `site/Centricity_SIF_Refresh.js:54`) but no page code reads them; the only reader is
  `tools/merge_sif_monitor.js:76`, for a printout. Re-running a sibling is harmless because each one
  filters, then concatenates or assigns.
- **Impact:** a maintainer may rely on a guard that does not exist, for example when folding the
  siblings (C1).
- **Who sees it:** maintainers only.
- **Suggested fix:** reword the three docs: re-running is harmless by construction; the flags are
  markers.
- **Related:** C1, E1, E2, A30.
- **Fixed (TASK-018, effective at the merge):** `docs/ARCHITECTURE.md` (section 2), `docs/OPERATING_MANUAL.md` and
  `docs/PRD.md` (section 3.3) now say that each sibling sets a marker that no page code reads and that
  re-running one is harmless because it filters out what it owns, then concatenates or assigns
  (`site/Centricity_June_Refresh.js:9`, `:13`; `site/Centricity_IRR_Offshore.js:17`, `:22`, `:24`;
  `site/Centricity_SIF_Refresh.js:44-51`). Checked against the code on 3-Nov-2026.

### E7. The monthly skill and process doc still tell the operator to `git switch`
**P2 | Closed (TASK-018, effective at the merge) | -**

- **What (found 28-Oct-2026 during the MOD-01 handover reconstruction):**
  `.claude/skills/monthly-update/SKILL.md:20` (`git switch main`) and `:31`
  (`git switch -c data/<YYYY-MM>`), and `docs/MONTHLY_UPDATE_PROCESS.md:145` and `:171` (the same),
  still prescribe branch switches in the main checkout. On 25-Oct-2026 a `git checkout` there aborted
  with "mmap failed" and truncated tracked files (R6), and 229 `.git` files are still cloud-only.
- **Impact:** an operator or a Claude session that follows the skill could damage the working tree
  in the middle of a refresh.
- **Who sees it:** whoever runs the refresh.
- **Workaround:** CLAUDE.md "Project control" (added by the handover package) overrides these steps:
  create branches with `git branch <new> origin/main`, commit through a temporary index or work in a
  worktree; never `checkout` or `switch` in the OneDrive folder.
- **Suggested fix:** rewrite both docs with the OneDrive-safe branch procedure; decide again once
  OneDrive is healthy (TASK-017).
- **Related:** R6, E10; TASK-017.
- **Fixed (TASK-018, effective at the merge):** the skill (steps 0-3, 5, 6, 8, 9) and the process doc (B0-B3, B5, B6,
  B8, B9) no longer run `git switch` or `git pull`. A refresh runs in its own worktree on `data/<YYYY-MM>`
  (a later run of the same month on `data/<YYYY-MM>-<n>`); `<M>`, the inbox and backups are absolute paths
  in the main checkout; the ban (checkout, switch, merge and pull, with its trigger and check) is stated
  once in CLAUDE.md "Project control".

### E8. `docs/HANDOVER.md` and the inbox README still list Fund Risk Ratios and NAV Data as files to send
**P2 | Closed (TASK-018, effective at the merge) | -**

- **What (found 28-Oct-2026 during the MOD-01 handover reconstruction):** `docs/HANDOVER.md` §5
  (`:44`; the file is unchanged since `0afaf69`, 16-Oct-2026) lists "risk ratios" among the desk or
  vendor workbooks. `monthly-updates/00_INBOX/README.md:58` (row 12, `Fund Risk Ratios & 3Y
  Rolling`) and `:60` (row 17, `NAV Data`, optional) list both as files to drop, with no B8 caveat.
  B8 found that both were made in-house and now have no producer; `docs/INPUT_FILES.md` and
  `docs/MONTHLY_UPDATE_PROCESS.md` were corrected in `11d5c0a` (PR #28).
- **Impact:** the owner or a new maintainer could ask the desk for files the desk never made, and miss
  that the October risk matrix has no producer.
- **Who sees it:** the owner, maintainers and the desk.
- **Suggested fix:** mark rows 12 and 17 "made in-house; no producer (B8)" in both files, and leave
  them out of desk requests.
- **Related:** B8, C11, C35.
- **Fixed (TASK-018, effective at the merge):** rows 12 and 17 of `monthly-updates/00_INBOX/README.md` and
  `docs/HANDOVER.md` section 5 no longer present the two workbooks as desk files; they say where the
  inputs come from since D86 (the MF dashboard; the Moderator reads that as its monthly data pack,
  INFERRED; the build is TASK-022). The same stale sentence in
  `docs/update-log/2026-10-23_handover-export.md` carries a dated correction note. No address of the MF
  dashboard is written in any document (D86).

### E9. The skill says Reckoner-cycle tools exit 1 on a missing file
**P3 | Closed (TASK-018, effective at the merge) | -**

- **What (found 28-Oct-2026 during the MOD-01 handover reconstruction):**
  `.claude/skills/monthly-update/SKILL.md:39-40` says the Reckoner-cycle tools "crash with exit 1 on
  a missing file". Since PR #19 (`699978b`, 21-Oct-2026) every tool exits 2 on a missing source or
  `--html` path (`tools/merge_reckoner.js:29`, `:45-46`); re-run on 30-Oct-2026 with a missing deck:
  exit 2.
- **Impact:** an operator could read an exit 1 (a failed gate) as a missing file, or look for a
  `GATE` line after an exit 2.
- **Who sees it:** whoever runs the refresh.
- **Suggested fix:** a one-line correction in SKILL.md.
- **Related:** A2, D72.
- **Fixed (TASK-018, effective at the merge):** the skill says every tool exits 2 on a missing source or `--html`
  path and no longer says the Reckoner-cycle tools exit 1 (`tools/merge_reckoner.js:29`, `:45-46`;
  `tools/test/tool_inputs.test.js`, 43 cases, passes in `npm test`).

### E10. OneDrive guidance assumes a state that does not hold, and omits the checkout hazard
**P3 | Closed (TASK-018, effective at the merge) | -**

- **What (found 28-Oct-2026 during the MOD-01 handover reconstruction):**
  `docs/DEVELOPMENT_SETUP.md:46`, `docs/MONTHLY_UPDATE_PROCESS.md:28`, `docs/HANDOVER.md` §8 (`:70`)
  and `docs/PROJECT_STATE.md:234` (at `2b2a397`) present "Always keep on this device", with OneDrive
  running, as the working state. On 28-Oct and 30-Oct-2026 OneDrive.exe was not running, the folder
  was not pinned and 229 `.git` files were cloud-only (R6). None of these pages says that a
  `git checkout` can truncate tracked files.
- **Impact:** a reader assumes the folder is safe for git and tool runs.
- **Who sees it:** the owner and maintainers.
- **Suggested fix:** state the precondition (OneDrive running, folder pinned, no offline `.git`
  files) and the no-checkout rule, and check it before every refresh (TASK-017).
- **Related:** R6, R11, E7.
- **Fixed (TASK-018, effective at the merge):** `docs/DEVELOPMENT_SETUP.md`, `docs/MONTHLY_UPDATE_PROCESS.md` (Part A)
  and `docs/HANDOVER.md` section 8 state the precondition (OneDrive running, folder pinned, no cloud-only
  `.git` file: TASK-017) as the target, not the present state, and point to the ban in CLAUDE.md "Project
  control"; B1 of the process doc points to the same preconditions before every refresh.

### E11. `docs/TESTING.md` names the rehearsal worktree `C:/t/cpp-old`; the real one is in `%TEMP%`
**P3 | Partly fixed (TASK-018, effective at the merge) | -**

- **What (found 28-Oct-2026 during the MOD-01 handover reconstruction):** `docs/TESTING.md:100-110`
  documents `git worktree add --detach C:/t/cpp-old main` and its removal. The worktree actually left
  registered is `%USERPROFILE%\AppData\Local\Temp\cpp-old` (detached at `bf20c08`, created
  16-Oct-2026 for the PR #3 rehearsal; `git worktree list`, 30-Oct-2026).
- **Impact:** a maintainer following the doc removes a path that does not exist and leaves the real
  worktree behind.
- **Who sees it:** maintainers.
- **Suggested fix:** remove the real worktree with `git worktree remove` and `git worktree prune`
  (never `checkout`/`switch`); make TESTING.md tell the reader to note the path used.
- **Related:** E12; DEC-OPEN-22, TASK-061.
- **Fixed (TASK-018, effective at the merge), in part:** `docs/TESTING.md` section 2.3 tells the reader to note the
  path used, names the real leftover (`%USERPROFILE%/AppData/Local/Temp/cpp-old`) and says to remove only
  the worktree created in the same task (never `--force` or `rm -rf`). **Left:** the leftover worktree
  itself, which waits for the owner (DEC-OPEN-22, TASK-061).

### E12. Release docs prescribe `gh pr merge --delete-branch`; no merge after PR #3 used it
**P3 | Open (owner decision; docs fixed, effective at the merge) | -**

- **What (found 28-Oct-2026 during the MOD-01 handover reconstruction):**
  `.claude/agents/release-manager.md:24`, `.claude/skills/monthly-update/SKILL.md:69` and
  `docs/MONTHLY_UPDATE_PROCESS.md:246` say `gh pr merge <PR> --merge --delete-branch`. Only PRs
  #1–#3 were merged with it (PR #7 passed `--delete-branch=false`; later merges passed nothing;
  checked in the session transcripts), and the repository's `delete_branch_on_merge` is false, so
  the merged feature branches remain on `origin`: 25 on 28-Oct-2026, 26 after PR #29 and 27 after PR #30
  (28 branches with `main`, `gh api`, 2-Nov-2026).
- **Impact:** docs and practice disagree; the branch list keeps growing.
- **Who sees it:** maintainers.
- **Decision (owner):** which is the rule from now on, and whether to delete the merged branches (DEC-OPEN-22).
  Changing `delete_branch_on_merge` is a repository setting: only on the owner's explicit
  instruction.
- **Related:** R9, D68; DEC-OPEN-22, TASK-059.
- **Corrected 2-Nov-2026 (TASK-016 audit, issues-structure D-05):** the title said "practice since
  PR #7 does not use it", which left PRs #4-#6 open and rested on session transcripts. GitHub shows
  the head branches of PRs #1-#3 deleted and those of PRs #4-#30 all still present, so no merge after
  PR #3 used `--delete-branch`.
- **Changed (TASK-018, effective at the merge):** `.claude/agents/release-manager.md`, `.claude/skills/monthly-update/SKILL.md`
  and `docs/MONTHLY_UPDATE_PROCESS.md` no longer prescribe `--delete-branch`. Every release document gives
  one merge command, `gh pr merge <n> --merge --match-head-commit <sha>`, and CLAUDE.md "Never" bans
  deleting branches, worktrees, tags and the stash without the owner's explicit instruction. Open: the rule
  from now on and whether to delete the merged branches (DEC-OPEN-22).

### E13. Stale records in `docs/PROJECT_STATE.md`
**P3 | Closed (TASK-018, effective at the merge) | -**

- **What (found 28-Oct-2026 during the MOD-01 handover reconstruction), at `2b2a397`:**
  - the PR #23 row gives its merge as "—" (`:170`); it is `1523bbc`;
  - "Latest merge: PR #26" (`:119`); the latest is PR #28, `2b2a397` (docs only);
  - the "Latest verification" lead is dated 21-Oct-2026 (`:48`); `verify_page.js` and `npm test` were
    re-run on 28-Oct-2026 with the same counts;
  - step 3a says no-band instruments count as 0% "in the tile, Future Value and the deck"
    (`:240-242`); the deck leaves them out (C24, corrected);
  - step 3c says "the 12 stale mid-points" (`:246`); C28 counts 14.

  The handover package's own edit of `docs/PROJECT_STATE.md` rewrites step 3a; the others remain.
- **Impact:** a successor reads a wrong state.
- **Who sees it:** the owner, MOD-02 and maintainers.
- **Suggested fix:** correct them in the docs-consistency change.
- **Related:** A27, C24, C28.
- **Fixed (TASK-018, effective at the merge):** the PR #23 row of `docs/PROJECT_STATE.md` now gives its merge,
  `1523bbc` (`git log --merges --grep='pull request #23'`). The other items were corrected earlier
  (28-Oct to 2-Nov-2026).

### E14. `docs/DEPLOYMENT.md`: the live check covers 6 of the 7 published files; other gaps
**P3 | Closed (TASK-018, effective at the merge) | -**

- **What (found 28-Oct-2026 during the MOD-01 handover reconstruction):**
  - the live-check loop (`docs/DEPLOYMENT.md:44-49`) hashes the six deploy files, and so does the
    `release-manager` definition (`.claude/agents/release-manager.md:29`, "SHA-256 of all six", added
    2-Nov-2026), but seven are published (`robots.txt` too; `publish` uploads all of `site/`);
  - the release diagram (`:14-24`) shows `verify` as "six files present + verify_page parity gate";
    the job also runs `npm ci` and the unit tests (`.github/workflows/pages.yml:43-46`);
  - `:10` frames the old site's retirement as the outgoing owner's act and omits the owner's
    condition: retire it only after full testing of the new build (R7).
- **Impact:** a release can be "confirmed" with `robots.txt` unchecked; a reader underestimates the
  gate; the retirement condition is in no deployment document.
- **Who sees it:** whoever releases; the owner.
- **Suggested fix:** add `robots.txt` to the loop, complete the diagram, and record the retirement
  condition (with R7 and DEC-OPEN-24).
- **Related:** R7, D63, D78; TASK-074.
- **Fixed (TASK-018, effective at the merge):** the live-check loop in `docs/DEPLOYMENT.md` hashes all 7 published
  files (`robots.txt` added); the `release-manager` definition and the `verify-dashboard` `live` step say 7;
  the text under the release diagram lists the three steps of the `verify` job
  (`.github/workflows/pages.yml:37`, `:43-46`, `:47`) and says `publish` uploads all of `site/` (`:81`);
  the old site's retirement condition (the owner's full test first; R7, DEC-OPEN-24) is written under the
  table at the top. TASK-074's `docs/DEPLOYMENT.md` half is the same sentence.

### E15. `docs/ARCHITECTURE.md`: stale line references; the bake's capture of load-time mutations is not described
**P3 | Closed (TASK-018, effective at the merge) | -**

- **What (found 28-Oct-2026 during the MOD-01 handover reconstruction):**
  - `docs/ARCHITECTURE.md:44-46` place siblings 3–5 at L5167–5169 (now `site/index.html:5525-5527`)
    and `:49` the risk matrix at L5175 (now `:5533`); the region table (`:31-32`) gives `window.H` as
    ~L1446–2906 and `window.REFRESH` as ~L3154–3921 (now ~L1446–2928 and ~L3177–3944; the same
    document's line map at `:66-68` is right);
  - the document does not say that `tools/bake_month.js` runs every inline block, including
    `linkIdcwToGrowth()` and `applyPmsPerformance()`, and writes the resulting MASTER back, so 35
    baseline MASTER records carry `_pms_source` [inference, strong: the counts were re-checked on
    30-Oct-2026].
- **Impact:** navigation errors; a maintainer may not expect PMS/AIF overlay fields inside the baked
  MASTER.
- **Who sees it:** maintainers.
- **Suggested fix:** refresh the line references (with grep patterns) and add a short "what the bake
  captures" note.
- **Related:** C1, C28, E1, D55.
- **Fixed (TASK-018, effective at the merge):** `docs/ARCHITECTURE.md` has re-derived line references (siblings 3-5 at
  `site/index.html:5525-5527`, `window.RISK_MATRIX` at `:5533`, the `window.H` helper block ~L1446-2929,
  `window.REFRESH` ~L3177-3944) and a "What the bake captures" paragraph (`tools/bake_month.js:75-114` runs
  every inline block; `:233` writes MASTER back; 35 baseline MASTER records carry `_pms_source`, 34 Equity
  and 1 Debt, counted on `c0fb2dd`; that they come from the bake's capture stays an inference).

### E16. Project knowledge held only outside the repository
**P2 · Open · —**

- **What (found 28-Oct-2026 during the MOD-01 handover reconstruction):** procedures and traps that
  sessions relied on are recorded only outside the repo:
  - the Claude Code memory notes (`%USERPROFILE%\.claude\projects\<project slug>\memory\`, 5 files):
    the temporary-index commit method (`GIT_INDEX_FILE`), writing scripts to files instead of passing
    escapes through heredocs or `node -e`, `gh repo set-default` to `origin`, and "fetch first and
    list the sessions";
  - the desktop app's side-session notes for MOD-01
    (`%USERPROFILE%\AppData\Local\Claude-Data\<profile>\side-session-notes\local_11e29451-...\`,
    3 files): `tools/dev/rehearse.js` needs a root path shorter than 260 characters or every step
    returns `exit=null`; the deck code of PR #26 was written in `%TEMP%\x\pptx_section.js` and spliced
    in with `%TEMP%\x\splice.js`; a localhost receiver (`%TEMP%\x\receiver.js`, port 8099) got
    exported decks out of the browser pane.
- **Evidence:** file listings on 30-Oct-2026; on 28-Oct-2026 `git grep` found no `GIT_INDEX_FILE`,
  `set-default` or `8099` in the repo (the handover package now covers part of this).
- **Impact:** a new chat or maintainer without this Windows profile loses the procedures. Moving the
  clone out of OneDrive (DEC-OPEN-19) would also orphan the memory folder, which is keyed to the
  project path [inference].
- **Who sees it:** future chats and maintainers.
- **Suggested fix:** move the procedures into the repo docs (OPERATING_MANUAL, TESTING,
  DEVELOPMENT_SETUP).
- **Related:** E10, R6, R11; DEC-OPEN-19, TASK-071, TASK-037.

### E17. The rule documents contradict each other on gates, risk class, worktrees and git commands
**P2 | Closed (TASK-018, effective at the merge) | -**

OPS and NB = the operations and new-build sub-chats; ARC-01 = the integration-guardian reviewer (see
`docs/project-control/CHAT_REGISTRY.md`).

- **What (found 2-Nov-2026 by ARC-01, first review: the DIFF REVIEW of TASK-015, verdict GO WITH
  CONDITIONS):** the documents that tell a session how to work disagree with each other. The numbers
  are the update-log ids guardian-gate-b:D-01 to D-07 and D-14.
  - (1) CLAUDE.md "Project control" overrides only `git switch`, but the monthly-update skill
    (`SKILL.md:20`) and the process doc (`MONTHLY_UPDATE_PROCESS.md:145`) also run
    `git pull --ff-only`; the rule must cover checkout, switch, merge and pull (E7 and
    `docs/handover/README.md` repeat the gap).
  - (2) The Guardian pre-check is defined two ways: FILE_OWNERSHIP_AND_CHANGE_CONTROL says a pre-check
    of the contract for a high-risk change only; CLAUDE.md, the bootstrap, the agent text and others
    say for material or high-risk work.
  - (3) Bootstrap 7.2 says docs-only changes need no contract; the gate file makes CLAUDE.md, agents,
    skills and rule-changing documents material.
  - (4) A routine monthly refresh is HIGH in the agent text and the Guardian handover but Material in
    the gate file, and an owner-typed `/monthly-update` never meets Gate B.
  - (5) The TASK-017 "no `--apply`" hold exists only in the registers and NEW_BUILD_HANDOVER.
  - (6) `NEW_BUILD_HANDOVER:201` and `EXISTING_DASHBOARD_HANDOVER:406` say TASK-017 gates any
    worktree or branch, while CLAUDE.md and the others allow `git branch <new> origin/main` and a
    worktree at current `origin/main`.
  - (7) Bootstrap launch-packet field 12 tells every sub-chat to run `git switch -c <branch>`, which
    must never happen in the shared main checkout.
  - (14) `--delete-branch` is still prescribed by `release-manager.md:24`, `SKILL.md:69` and
    `MONTHLY_UPDATE_PROCESS.md:246` and is not overridden.
- **Condition (ARC-01):** no `/monthly-update` run, no tool `--apply` and no OPS or NB sub-chat launch
  until TASK-018 (widened) is merged.
- **Details:** `docs/update-log/2026-11-02_task-016-validation.md` (ids guardian-gate-b:D-01 to D-07
  and D-14). The minor items there go to TASK-018 or TASK-077.
- **Related:** E7, E12, R6; TASK-017, TASK-018, TASK-077.
- **Fixed (TASK-018), effective when the PR merges:** (1) the ban on `git checkout`,
  `git switch`, `git merge` and `git pull` in the main checkout, with its trigger and check, is stated in
  CLAUDE.md "Project control" and worded the same where a document repeats it; (2) one pre-check rule,
  "material or high-risk", everywhere; (3) bootstrap 7.2 defers to FILE_OWNERSHIP_AND_CHANGE_CONTROL
  section 7; (4) one criterion for a routine monthly refresh (R1) in FILE_OWNERSHIP section 7 and the agent
  text, Material, with Gate B every run, named in CLAUDE.md; (5) the TASK-017 hold is stated once, in
  CLAUDE.md, with its scope and check; (6) one worktree and branch rule; (7) launch-packet field 12
  reworded; (14) `--delete-branch` removed from release-manager, the skill and the process doc. Also the
  minor items D-09 to D-13 and D-15 to D-18 (D-08, the PR #29 gate records, was done in PR #30, INC-19).
  After the merge, local `main` is advanced and `CLAUDE.md`, `.claude` and `docs` show an empty diff
  against `origin/main` before any OPS or NB launch or refresh (Gate D); a `/monthly-update` run and any
  tool `--apply` on the real `site/` still wait for TASK-017.

---

## F. Cosmetic

### F1. Usage text shows pre-move commands
**P3 · Closed 19-Oct-2026 (PRs #7–#12) · —**

- **Fixed:** every tool's usage string and header example reads `node tools/<tool>.js …` (with
  `--html site/index.html` where required), or `python -I tools/build_risk_matrix.py …`; the SIF
  sibling's comment was fixed in PR #12. The text below is the state before the fix.

Every tool's usage string and header example still reads `node <tool>.js …` (except
`merge_bond_list.js` and `merge_reckoner.js`, rewritten with A1 and A4), for example
`tools/rename_schemes.js:13`, `:28`, `bake_month.js:20` and `merge_sif_monitor.js:9`, `:26`.
`merge_pms_performance.js:18` even names `pms_final.js`, and `site/Centricity_SIF_Refresh.js:17` shows
`node merge_sif_monitor.js`. The correct forms are `node tools/<tool>.js …`, with
`--html site/index.html` for the three tools that require it (`merge_pms_performance.js`,
`pin_pms_alias.js`, `merge_reckoner.js`).

### F2. Unused code in tools
**Closed 30-Dec-2026 (TASK-120, PR #150).** Before: P3 · Partly fixed 19-Oct-2026 (PRs #8, #10, #11, #15) · —

- **Fixed:** the unused requires in `merge_pms_performance.js`, `merge_aif_performance.js`,
  `merge_reckoner.js` (PR #15) and `fold_index_funds.js` (now uses `fs`), the `MISSING` regex, the
  hard-coded WROTE log, the `Math.min/max(...)` spreads in the DE returns and expense tools, and the
  bond tool's `Infinity` on an empty list. `--pms` is accepted and reported as deprecated (A20).
  **Still open:** the tenor column read but unused (`tools/merge_bond_list.js:114`), and `clen` in
  `tools/lib/pptx.js:9`. The text below is the state before the fix.

Unused requires: `path` in `merge_pms_performance.js:9`, and `fs` in `merge_reckoner.js:21`,
`merge_aif_performance.js:13` and `fold_index_funds.js:11`. Also: the dead `MISSING` regex
(`merge_expense_exitload.js:31`); the dead `--pms` flag (`add_reckoner_funds.js:20`); a hard-coded
"WROTE index.html" log whatever `--html` says (`merge_direct_equity_returns.js:188`);
`Math.min/max(...)` over about 30k values (`merge_direct_equity_returns.js:175`, which fails above
roughly 100k); a tenor column read but unused, and `Infinity` printed on an empty list
(`merge_bond_list.js:112`, `:247`); an ambiguous `clen` that holds the file-comment length, not a compressed length
(`tools/lib/pptx.js:9`).

### F3. Browser request for `favicon.ico` returns 404
**P3 · Partly fixed 19-Oct-2026 (PR #12, D77) · —**

- **Fixed:** `site/index.html:3` has `<link rel="icon" href="data:,">` and the page console is clean.
  **Not proven:** in review the in-app browser still requested `/favicon.ico` on 5 of 10 loads (its
  own tab-icon fetch). A 1×1 PNG data URI would probably stop it. The text below is the state before
  the fix.

`site/index.html` has no `<link rel="icon">`, so browsers request `/favicon.ico`. On the old site
(16-Oct-2026) both the project-path and the host-root requests returned 404. The only effect is a
console 404. Adding an icon changes page bytes.
