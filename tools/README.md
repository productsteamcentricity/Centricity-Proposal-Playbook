# tools/ — operator's index

Every tool that changes or checks the dashboard data: what it reads, what it writes, what to read
before you let it write, and the exact command. Checked against the code in `tools/` on 19-Oct-2026
(`main` `1e48781`, after the tool fixes of PRs #3–#15); `bake_month.js`, `rename_schemes.js` and the
tests re-checked the same day with the C19 parser change (refresh-only Monitor sheets, D80).

- The full monthly procedure, with the checks around the tools: `docs/MONTHLY_UPDATE_PROCESS.md`.
- What each input file looks like: `docs/INPUT_FILES.md`.
- Background and history behind each rule: `docs/OPERATING_MANUAL.md`.
- Defects in the tools themselves: [`docs/KNOWN_ISSUES.md`](../docs/KNOWN_ISSUES.md).

---

## 1. Rules that apply to every tool

1. **Run from the repository root.** Every path you pass is resolved against the current directory:
   a workbook, `--dir`, `--html site/index.html`, and `site` for `verify_page.js`. Install the one
   dependency once per machine with `npm ci`. It puts SheetJS `xlsx` 0.18.5 into the root
   `node_modules/`, and the tools find it from `tools/`. You need Node 18 or later (`package.json`);
   CI uses Node 24.
2. **Dry run is the default.** A tool writes only when `--apply` is on the command line. There are
   three exceptions:
   - `verify_page.js` never writes.
   - `build_risk_matrix.py` has no dry run. It always writes the file named by its 4th argument,
     which must be a `.js` path outside `site/` (it refuses anything else, exit 2).
   - `tools/lib/reck_parse.js`, run as a command, always writes its 2nd argument, which must end `.json`.
3. **Exit codes (D72).** Every tool exits:
   - **0** — every gate passed (a dry run would write; `--apply` wrote);
   - **1** — a gate failed. This holds for the dry run too, and `--apply` then writes nothing.
     **A dry run that exits 1 means stop and read the gates;**
   - **2** — a usage or input error: an unknown flag, an extra argument, a missing value, a bad
     `--as-on` label, two files competing for one input, a missing input file or folder, or a
     missing `--html` page (or `--sibling` / `--js` file).

   Every tool checks its input paths before it reads anything, so a typo or an invisible character
   in a path prints `*** source not found: …` or `*** page not found: …` and the usage line, and
   exits 2 (since 21-Oct-2026, PR #19; before that, a missing input in the Reckoner-cycle tools and
   a missing `--html` page in several others crashed with `ENOENT` and exited 1).

   Gate lines read `GATE <name>: PASS` or `GATE <name>: *** FAIL …` (a few print `***` and a reason
   without the word FAIL). Lines marked `CHECK` or `WARN`, and gates that only print counts, never
   fail a run, so read the whole dry run even when it exits 0. Any `*** AMBIGUOUS` is a stop for the
   owner. Override flags exist for owner decisions only: `--accept-drops <n>` (Reckoner),
   `--allow-coverage-drop` (DE returns), `--allow-shrink` (SIF re-key), `--allow-layout-change` and `--accept-missing <n>` (AIF),
   `--range-monitor`, `--accept-old-house` and `--accept-band-move` (debt ranges), `--accept-nav-date <date>` (MF bake and SIF:
   a NAV date that is not the date of the label, B10).
4. **Back up the six deploy files before the first `--apply` of a run.** They go to
   `backups/<YYYY-MM-DD>_pre-<YYYY-MM>-refresh/` (§2 step 0; `backups/README.md`). Every write to the
   deploy files goes through `tools/lib/blocklib.js`: a temp file beside the target, then a rename,
   so a crash cannot truncate a file. A tool that writes two files (`rename_schemes`, `fold_duplicate_names`,
   `split_sif_add_mld`, `add_reckoner_funds`, `merge_pms_aif_analytics`) checks both outputs first
   and then renames one after the other; that is not one transaction. A rename blocked by a OneDrive
   sync is retried for up to 6.3 s. If a write still fails (for example `EPERM` while OneDrive syncs, `docs/KNOWN_ISSUES.md` R6), check the files against the backup and
   re-run the step; to undo, `cp backups/<snapshot>/* site/`. Do not patch forward.
5. **Default targets are in `site/`.**
   - 18 tools default `--html` to `site/index.html` (`path.join(__dirname,'..','site','index.html')`)
     and find the sibling files they touch beside it.
   - Three tools default their own file in `site/`: `merge_sif_monitor.js` (`--sibling`),
     `update_market_slides.js` (`--js`) and `update_closing_slides.js` (`--sibling`).
   - **Three tools have no default and must be given `--html site/index.html`:**
     `merge_pms_performance.js`, `pin_pms_alias.js` and `merge_reckoner.js`.
6. **Verify with `node tools/verify_page.js site`** (or `npm run verify`). Run it at the end of
   every run, and after any single `--apply` you are unsure of. It exits 1 (`*** VERIFY FAILED`) on
   any of the hard checks below; of the dates it checks only that `DATA_DATES.sif` is one:
   - `duplicate MASTER names    0`
   - `file ends </html>         yes`
   - `script errors (excluding the CDN globals): 0` (a `console.error` while the page loads counts: a sibling logs its own exception, A30)
   - `top-10 Direct Equity      all Large Cap` (A31)
   - `blocks below 95%          0`: no block lost more than 5% against `BASELINE` in the tool (A23; update it only when a block really shrinks)
   - no `MISSING SIBLING` line
   - `CENTRICITY_SELECT  N   (keys present in MASTER: N)`, with both numbers equal (the rename canary)
   - `DATA_DATES` showing this month's dates

   Explain every count that moved. The GitHub Actions `verify` job enforces every check above
   except the dates before it publishes (`.github/workflows/pages.yml`).
7. **`--as-on` labels must be plain dates** (`blocklib.checkAsOn`); anything else exits 2:
   - `31st October 2026` for performance, analytics, pms, sif and the PMS/AIF look-through;
   - `31 Oct 2026` for riskMatrix (and `build_risk_matrix.py`).

   `merge_sif_monitor.js` requires `--as-on` and `--nav-date`. Dates are set only inside `window.DATA_DATES = {…}`
   (or on the anchored `DATA_DATES.riskMatrix` / `DATA_DATES.sif` line), exactly once.
8. **Stop and ask the owner (D61)** when you meet:
   - an ambiguous rename, or a rename that is not obviously the same fund;
   - a PMS pin (performance and Reckoner pins are edited only in `tools/data/pins.json`; the
     look-through name map is `PIN` in `merge_pms_aif_analytics.js`);
   - a Reckoner mismatch;
   - a universe change (for example `add_reckoner_funds.js`);
   - an input that cannot be identified, competes with another file for one slot, is older than
     the live data or belongs to another month;
   - any gate failure (a dry run that exits 1), or a reason to use an override flag.

   Never `--apply` past one. An input that is simply absent is not a stop: skip its steps, its
   domain keeps its previous date, and the report lists it. Everything else is published
   automatically once all checks pass, through the `data/<YYYY-MM>` branch, then a PR, the
   `verify` check and a merge (D68, `docs/DEPLOYMENT.md`).
9. **Strict command lines.** Every tool at the top of `tools/` except `verify_page.js` refuses an
   unknown flag, an extra positional argument and a value flag given no value (exit 2), so a typo
   such as `--aply` can no longer turn into a silent dry run. PR #15 added the last two checks to
   `rename_schemes`, `bake_month`, `fill_variant_analytics`, `merge_analytics`, `rebuild_directperf`
   and `rekey_sif_analytics`. `verify_page.js` takes one optional folder and checks only that it
   holds an `index.html` (`--bogus` is read as a folder: `*** page not found`, exit 2). An exit 2 prints the usage text
   (`node tools/<tool>.js …`) or a `***` reason. `merge_analytics` and `merge_expense_exitload`
   need only one of their workbook flags, whatever their usage line suggests.
10. **To rehearse an `--apply` without touching `site/`,** copy the six deploy files to a scratch
    folder and pass `--html <scratch>/index.html`. The tools find the siblings beside it. Three
    tools take a different flag: `merge_sif_monitor.js` (`--sibling`), `update_market_slides.js`
    (`--js`) and `update_closing_slides.js` (`--sibling`). To compare a tool change old against
    new on whole chains, use `npm run rehearse` (`docs/TESTING.md` §2). For a change to page code
    (a parser in `site/index.html`), add `--old-site <old checkout>/site` so the old side starts
    from the old page (`docs/KNOWN_ISSUES.md` A27, closed).

---

## 2. Standard monthly order

Paths follow `monthly-updates/README.md`:

- There is one folder per **data** month, named `YYYY-MM_Mon-YYYY`.
- The monitors and most workbooks sit at the top of that folder.
- The Equity, Hybrid and Debt Analytics workbooks and the Direct Equity universe sit in `Analytics/`.

The values below are examples for the Oct-2026 data month; replace them. File names drift every
month, so match the stem and copy the real name from the folder listing. **Set the folder in the
same command as each tool call.** Claude Code's Bash and PowerShell tools do not keep variables or
functions between calls, so an `M` set in an earlier call is empty in the next one. With `M` set in
the same command, every command below works the same in Git Bash and PowerShell:

```bash
M="monthly-updates/2026-10_Oct-2026"; node tools/…        # Git Bash
```
```powershell
$M = "monthly-updates/2026-10_Oct-2026"; node tools/…      # PowerShell
```

**Run each step as shown, which is a dry run. Read the gates listed for it in §3 and §6. Then run
the same line again with `--apply` added. Apply each step before you dry-run the next one, because
later steps read what earlier steps wrote.** Keep the dry-run printouts in `$M/_review/`.

These step numbers are the canonical monthly order. `docs/MONTHLY_UPDATE_PROCESS.md` B4 uses the
same numbering, so "step 12" means the same tool in both.

0. **Prepare.**
   - Move the files from `monthly-updates/00_INBOX/` into `$M` (see `monthly-updates/README.md`).
   - Work on branch `data/2026-10`.
   - Back up the six deploy files to `backups/<YYYY-MM-DD>_pre-<YYYY-MM>-refresh/`:

     ```bash
     B="backups/$(date +%F)_pre-2026-10-refresh"; mkdir -p "$B"; cp site/index.html site/Centricity_ExtraSlides.js site/Centricity_PMS_AIF_Terms.js site/Centricity_June_Refresh.js site/Centricity_IRR_Offshore.js site/Centricity_SIF_Refresh.js site/Centricity_OnePagers.js "$B/"
     ```
     ```powershell
     $B = "backups/$(Get-Date -Format yyyy-MM-dd)_pre-2026-10-refresh"; New-Item -ItemType Directory -Force $B | Out-Null; Copy-Item site/index.html, site/Centricity_ExtraSlides.js, site/Centricity_PMS_AIF_Terms.js, site/Centricity_June_Refresh.js, site/Centricity_IRR_Offshore.js, site/Centricity_SIF_Refresh.js, site/Centricity_OnePagers.js $B
     ```

**MF cycle (after month-end):**

1. **Renames: always first.** If you bake without this step, about 200 renamed schemes are
   duplicated. Inception is compared on the exact day. The 8 renames the owner confirmed on
   9-Nov-2026 (D96) were applied on 18-Nov-2026 (the October analytics run); later runs re-apply them
   from `prev_name`. A new pair that is not obviously the same fund still needs the owner before `--apply`.
   `node tools/rename_schemes.js --monitor "$M/Daily MF monitor_<date>.xlsx"`
2. **Bake.** This step needs the Regular and Direct monitors at the top of `$M` and the three
   Analytics workbooks in `$M/Analytics/`.
   `node tools/bake_month.js --dir "$M" --as-on "30th November 2026" --nav-date 2026-11-30 --nav-date-direct 2026-11-30`
   (both NAV dates are required. The basis gate proves each from the workbook's own figures and names the real date when it is
   another one; a date that is not the label's, or the Friday before a weekend, stops the run. After the owner's answer only:
   `--accept-nav-date <that date>`; October 2026 would have been `--accept-nav-date 2026-11-02`, D99.)
3. **Fill the variant analytics.** Run this after every bake.
   `node tools/fill_variant_analytics.js --dir "$M"`
4. **Re-key the SIF analytics.** Run this after every bake. If its store-size gate fails because a
   SIF changed analytics class, re-run with `--allow-shrink` only after checking that fund.
   `node tools/rekey_sif_analytics.js`
5. **Refresh the Direct Equity universe** (sector, market cap and SEBI market-cap bucket).
   `node tools/merge_de_universe.js "$M/Analytics/Listed Direct Equity_<Month>.xlsx"`
6. **Refresh the Direct Equity returns.** Since November 2026 calculate them first (D125; Windows with Excel, online):
   `node tools/fetch_stock_returns.js --as-on <YYYY-MM-DD> --nse-list "$M/EQUITY_L.csv" --nse-list "$M/SME_EQUITY_L.csv" --work "$M/_shares" --out "$M/_shares/returns_<date>.xlsx"`
   and merge that workbook with `--blank-missing`. With a vendor file: use the returns file at the top of `$M`, not the
   `Analytics/` file. If the tenor-coverage gate fails, re-request the file; `--allow-coverage-drop`
   only if the owner accepts the loss.
   `node tools/merge_direct_equity_returns.js "$M/Listed Direct Equity_<date>.xlsx"`
7. **Refresh the expense ratio and exit load.** Since Nov-2026 the page shows the base expense ratio (BER) of both plans
   (TASK-103): `--ratio base`, and `--month-end` = the data month-end. Always after the bake (step 2 writes the total back).
   `node tools/merge_expense_exitload.js --expense "$M/<expense workbook>.xlsx" --ratio base --month-end 2026-11-30 --report "$M/_expense_report.tsv"`
   `node tools/merge_expense_exitload.js --exitload "$M/Exit Load_<Month>.xlsx"`
8. **Bake the SIF performance** into `site/Centricity_SIF_Refresh.js`. `--as-on` is required. If
   the run prints `NEW schemes added`, run step 4 again afterwards. Step 4 is idempotent, and new rows
   carry `sif_raw`.
   `node tools/merge_sif_monitor.js "$M/<SIF monitor, Regular plans>.xlsx" --as-on "30th November 2026" --nav-date 2026-11-30`
   8b. **Bake the Direct SIF figures** (D130) into the same sibling's `SIF_DIRECT`, after step 8:
   `node tools/merge_sif_direct.js "$M/<SIF Direct>.xlsx" --regular "$M/<SIF Regular, all SIFs>.xlsx" --as-on "30th November 2026" --nav-date 2026-11-30`
   (no Direct file this month: `node tools/merge_sif_direct.js --clear`).
9. **Refresh the fund managers.** This must come after step 2, because the bake overwrites
   `fund_mgr`.
   `node tools/merge_fund_managers.js "$M/Fund Manager Data_<date>.xlsx"`
10. **Refresh the risk matrix** from the MF Screener data pack (D86, D136): 10a turns the extracted pack into the
    risk-ratios workbook, 10b merges it. For the Python alternative, see §5.
    `node tools/datapack_risk_workbook.js "<extracted pack folder>" [--cycle <YYYY-MM-DD>] --out "$M/Fund Risk Ratios & 3Y Rolling - All Funds (as on <dd-Mon-YYYY>).xlsx"`
    `node tools/merge_risk_matrix.js "$M/Fund Risk Ratios & 3Y Rolling - All Funds (as on <dd-Mon-YYYY>).xlsx" --as-on "15 Oct 2026"`
11. **Refresh the Market Update slides.** Render the deck first (§4).
    `node tools/update_market_slides.js --slides "C:/t/q82" --deck "$M/<desk deck>.pptx"` (D135; then `tools/dev/compare_market.ps1`, MONTHLY_UPDATE_PROCESS B5)

**Reckoner cycle (usually mid-month, when the Reckoner and PMS files arrive).** If you run it as a
separate session, take a fresh backup first. The deck is named for the month it *ships*: the
November 2026 deck carries October data. Read the as-on date off the deck's "Performance as on …"
line, never off the file name.

12. **PMS performance.** A vendor rename stops the run (`*** REPIN key not in this file`): fix the
    pin in `tools/data/pins.json` (`pms_alias`) with the owner. This tool has no override flag.
    `node tools/merge_pms_performance.js "$M/PMS_Scheme_Performance_<Month Year>.xlsx" --as-on "31st October 2026" --html site/index.html`
13. **PMS alias pins.** Apply step 12 first: this tool checks the `pin` entries of
    `tools/data/pins.json` against the PMS block already written into the page.
    `node tools/pin_pms_alias.js --html site/index.html`
14. **Centricity Select.**
    `node tools/merge_reckoner.js "$M/Monthly Investment Reckoner - <Month Year>.pptx" --html site/index.html`
    If a drop gate fails because of the count or an emptied category, and the owner confirms the
    DROPPED list is the desk's own change, re-run with `--accept-drops <that many>`. Never waived: a
    dropped fund whose category also lists an unmatched deck name (pin it in `tools/data/pins.json`
    `reckoner`, or use step 14a), and a dropped fund still listed under a deck heading `GRID` does
    not map (map the heading in `merge_reckoner.js`, a reviewed code change).
    - **14a. `add_reckoner_funds.js` (on demand).** Only if step 14 lists deck funds with no MASTER
      record (`DECK NAMES WITH NO MASTER MATCH`). This is a universe change, so confirm with the
      owner first. The funds it adds are the ones hard-coded in its `ADD` list (§6). A fact-card AUM
      in USD mn is converted at `--usd-inr` (default 88).
      `node tools/add_reckoner_funds.js "$M/Monthly Investment Reckoner - <Month Year>.pptx"`
      An `ADD` entry may carry the owner's own expected range, `irr: { low, high, src }`, which replaces the
      peer band (printed as "owner range <src>"; October 2026: D102).
    - **14b. Debt mutual fund ranges** (`debt_ytm_bands.js`; D117). Always in the MF cycle, after the last step that changes a debt fund:
      `node tools/debt_ytm_bands.js --monitor "$M/<Regular monitor>.xlsx" --as-on "30th November 2026" --nav-date 2026-11-30 --ytm-as-on "31st October 2026" --prev-site "<backup of site/ from before this month's bake>" --prev-monitor "<last month's Regular monitor>.xlsx" --prev-monitor "<the one before>.xlsx"`
      The run prints checks A to S and leaves a workbook for the owner. Which files to give in which run: `docs/MONTHLY_UPDATE_PROCESS.md`, "Debt mutual fund ranges".
15. **AIF performance and benchmarks.** This uses the same deck as step 14. If the layout gate fails,
    check the slides by hand; `--allow-layout-change` only with the owner. If the coverage gate lists
    MASTER AIF funds that would lose their row (the deck no longer carries them), re-run with
    `--accept-missing <that many>` only after the owner has read the names (October 2026: 3, D105).
    `node tools/merge_aif_performance.js "$M/Monthly Investment Reckoner - <Month Year>.pptx"`
    - **15a. Hand-kept records (no tool; 3-Dec-2026, TASK-093).** Re-read the 8 `track` records (slides 103 JioBlackRock and 104 Aditya Birla of the November 2026 deck are the new ones; Edelweiss Greater China Fund: October Offshore deck, slide 65),
      the two desk exit loads, the own printed returns with a dated label (74 Neo, 76 Sundaram, 97 Inquant, 79 Northern Arc), the four hand-kept lists (`BEFORE_PERF_FEE`, `CLOSED_FUNDS`, `RESTRICTED_INTL`, `FOCUSED_LIST`), the minimums and the Select cards
      against the new deck (`docs/OPERATING_MANUAL.md`, "Hand-kept fund terms and records"). Step 15 also refreshes the index rows
      under the PMS and AIF tables, which clients see under `DATA_DATES.pms`.
16. **PMS/AIF look-through** (only when the file is supplied). Record the `look-through as on` line
    in the update log; the page has no label for it (D70). If two sheets carry the holdings header,
    name one with `--sheet "<name>"`.
    `node tools/merge_pms_aif_analytics.js "$M/PMS & AIF Analytics <Month Year>.xlsx" --as-on "<that file's as-on>"`

**Finish:**

17. `node tools/verify_page.js site`, and check it against rule 6. Then run the browser checks in
    `docs/TESTING.md` with `npm run serve`, which serves http://127.0.0.1:8080/.

Not in the monthly order are the tools that run only when the desk sends a file: Bond List, closing
slides, and the hand-edited GIFT City, SIF universe and IRR lists. They are listed under *Periodic*
in §3.

---

## 3. Every tool, by cadence

All commands are dry runs; add `--apply` to write. `<…>` marks a placeholder. Each tool listed as
writing `site/index.html` writes only the blocks named.

### Monthly core

| Tool | Reads | Writes (only with `--apply`) | Gates to read in the dry run | CLI |
|---|---|---|---|---|
| `rename_schemes.js` | The Regular Daily MF Monitor: every sheet that has `Scheme Name` in column A (dates read with `isoDay`). Also MASTER, the six name-keyed stores, and `var IRR` in `site/Centricity_IRR_Offshore.js`. | Only the blocks that change, in one `writeFilesAtomic` call: MASTER (`name`, `prev_name`, `prev_names`), EQUITY/HYBRID/DEBT_ANALYTICS, DIRECT_PERF, RISK_MATRIX, CENTRICITY_SELECT, and `var IRR` in `Centricity_IRR_Offshore.js`. Nothing new: nothing written. | Every `old -> new [… · how]` line: check each `inception` and `category` pairing (inception must match on the exact day). The `*** AMBIGUOUS — not renamed` list. `new to MASTER`, where a jump means renames were missed. It counts every Monitor row not in MASTER and not renamed, including rows the bake never adds: rows on the four refresh-only sheets (C19, D80) and segregated / unclaimed rows the parser filters out (Sep-2026 Monitor against today's MASTER: 14 = 5 + 9; the bake adds none). `stale old-name keys dropped`. Gates (exit 1): unique from/to, no collision, no duplicate names, every name-keyed store readable. | `node tools/rename_schemes.js --monitor "<Regular monitor>.xlsx" [--html <p>] [--apply]` |
| `bake_month.js` | In `--dir`: exactly one Regular monitor (`Daily MF monitor…`, not `_Direct`) and one `Daily MF Monitor_Direct…`. In `--dir/Analytics/`: one each of `Equity Analytics_…`, `Hybrid Analytics_…`, `Debt Analytics_…` (a duplicate or a missing file exits 2). It parses them with the page's own `REFRESH` parsers; DIRECT_PERF comes from `tools/lib/direct_perf.js`. | `site/index.html`: MASTER, EQUITY/HYBRID/DEBT_ANALYTICS, MF_BENCHMARK_PERF, DIRECT_PERF (replaced in full), `DATA_DATES.performance` and `.analytics`. | The five `<- file` lines. `NEW funds added to MASTER`: about 200 means step 1 was skipped. The STALE list: these funds keep last month's holdings. `refresh-only rows not merged` (Sep-2026: 19): each is a pending rename, a new fund (added by hand with the owner, never by the bake) or a fund also on a mapped sheet (§6). Any `WARN expected Monitor sheet missing or with no fund rows`. `CHECK MASTER MF/ETF funds on no sheet of this Monitor` (report only; Sep-2026: 42). DIRECT_PERF matched/unmatched. Gates (exit 1): sandbox inline blocks, duplicate names, no block shrank, DIRECT_PERF within 95% of the current block, fund rows on unrecognised Monitor sheets (also FAILs when `index.html` predates the C19 fix). **Since inception (D116, D123; `tools/lib/si_basis.js`, TASK-091B):** the monitors give a yearly rate for every fund. For a fund under one year on the NAV date the bake stores the absolute return, (1 + rate)^(days/365) - 1, with `si_abs: true`; in DIRECT_PERF also the Direct launch date where it differs and a plan is under one year. Read `SINCE INCEPTION … converted / left annualised / blank / kept`, `source beyond 300%`, `LOOK Commodity funds` and the two `WARN kept …` lists (Nov-2026 trial: Regular 243 converted, Direct 168, 1 blank, 11 kept yearly figures of young funds that are not in the file). Gates (exit 1): the basis and NAV date test on funds around one year and on full periods, the headings, plausibility against the fund's other returns (score limit 3.5, Commodity 10), a source at or below -100%, and a page that does not label absolute figures (`page_guard.js`). Recorded answers: `tools/data/si_checks.json`. **Young-fund rule (D94; `tools/lib/fund_life.js`, TASK-067):** on every MF record this Monitor refreshed, a return for a period longer than the fund's life (to `--nav-date`) is set to null; the same rule runs on DIRECT_PERF (to `--nav-date-direct`, each key's own Direct inception; the field is deleted). Read the `YOUNG-FUND RULE` lists (Sep-2026: 28 fields on 14 records = the 13 JioBlackRock Regular records of C20 and the C43 ETF; DIRECT_PERF 0) and `Direct field cleared while the Regular value is non-null` (Direct mode then shows the Regular value). `WARN period values this Monitor published and the rule cleared` (Sep-2026: 0; the June-2026 Monitor would have listed 3 DSP ETFs with a 3-year return and a younger inception): the Monitor's inception and its own figure disagree, so ask the owner before publishing (rule 5). Further gates (exit 1): monitorNames reported; a refreshed MF record with a missing or non-ISO inception, or an inception after the NAV date, that carries a return (no return: WARN, e.g. a fund listed before its allotment); a Direct key with the same problems and a return, or whose rows disagree on inception; any return beyond ±300% left on a refreshed MF record or in DIRECT_PERF (MF records on no sheet of this Monitor are listed, not failed). | `node tools/bake_month.js --dir "<month folder>" --as-on "<label>" [--as-on-analytics "<label>"] --nav-date YYYY-MM-DD --nav-date-direct YYYY-MM-DD [--html <p>] [--apply]`. `--nav-date` is the Regular monitor's real NAV date, `--nav-date-direct` the Direct monitor's; both are required since TASK-091B (they set published figures) and each must be a real date within 7 days of the as-on date (D91, D99), otherwise exit 2. Oct-2026: `--nav-date 2026-11-02 --nav-date-direct 2026-10-30`. |
| `fill_variant_analytics.js` | The three `Analytics/` workbooks (exactly one each, else exit 2), through `REFRESH.parseAnalytics`, and MASTER's Equity/Hybrid/Debt Mutual Fund, Index Fund and ETF records. | EQUITY/HYBRID/DEBT_ANALYTICS. It adds missing names **and replaces** last month's entries. | `eligible · covered by name · missing` per class. Each `name <- sibling` pair must be the same scheme. `ambiguous … not filled` (equally ranked siblings: resolve by hand). `still no entry anywhere`. Gate (exit 1): sandbox inline blocks. | `node tools/fill_variant_analytics.js --dir "<month folder>" [--html <p>] [--apply]` |
| `rekey_sif_analytics.js` | The three analytics stores. MASTER after the June, IRR and SIF siblings have run in a vm (for the `sif_raw` join key); the siblings' warnings and errors are shown. | The three analytics stores, with SIF keys moved from `sif_raw` to the MASTER name. | The `re-keyed` list. `no analytics anywhere … chase upstream`. Gates (exit 1): siblings ran without a console error; store sizes (a store never loses a fund; lost keys are listed), which `--allow-shrink` overrides after you check the fund changed class; no workbook-named SIF keys left behind. | `node tools/rekey_sif_analytics.js [--html <p>] [--allow-shrink] [--apply]` |
| `merge_de_universe.js` | `Analytics/Listed Direct Equity_<Month>.xlsx`, about 5,300 rows: first sheet. The header row is found by its exact column names (`Company Name`, `CD_Sector`, `SC_Latest Market Cap`, `Mcap Allocation`) in the first 30 rows; a repeated column exits 1. | MASTER Direct Equity: `sub_category` (= sector), `mktcap`, `sebi_mcap`. It appends new listings. | `! listed under a renamed record's earlier name, NOT added and not used` (ask the owner). Reconcile `in MASTER but not in this month's file` against `new listings`. Gates (exit 1): `top-10 … Large Cap`, duplicate names. | `node tools/merge_de_universe.js "<Analytics/Listed Direct Equity_<Month>.xlsx>" [--html <p>] [--apply]` |
| `fetch_stock_returns.js` (with `fetch_stock_returns.ps1`) | The Direct Equity records of MASTER (read only), the NSE lists of securities, Excel's Stocks data type and `STOCKHISTORY` through a new Excel instance. Optional: a vendor returns file as a proof. | Only local files: the returns workbook, `tickers.csv`, `unclear.csv`, `prices_*.csv`, `breaks_*.csv` (the one-day breaks of each series), `corrections.csv` (each corrected or dashed return and why), `proof_outliers.csv`. Never the dashboard. | `not used`: shares without a certain ticker (no return, never a guess). The proof table (share within 0.1 and 1 point). `would lose it`: above 15% for 1Y, ask. Exit 3: not complete, run it again; it asks only for what is missing. | `node tools/fetch_stock_returns.js --as-on YYYY-MM-DD --nse-list <csv> [--nse-list <csv>] --work <folder> --out <xlsx> [--proof <xlsx> --proof-as-on YYYY-MM-DD] [--no-fetch]` |
| `merge_direct_equity_returns.js` | `Listed Direct Equity_<date>.xlsx` (returns, about 8,400 rows). It finds the header row by `Company Name`. Values are percent and are divided by 100. | MASTER Direct Equity `r3m r6m r1y r2y r3y r5y`. Each is set, or **deleted** when the file lacks it. | A wholly empty return column stops the run (exit 1): never force it, re-request the file. Matched by ISIN / by name / unmatched, and repeated ISINs or names (first row wins). The tenor table's `lost` column. The return min/max must look like decimals. Gates (exit 1): top-10 Large Cap; tenor coverage (more than 5% of the matched stocks carrying a tenor would lose it), which `--allow-coverage-drop` overrides on the owner's call. | `node tools/merge_direct_equity_returns.js "<Listed Direct Equity_<date>.xlsx>" [--html <p>] [--blank-missing] [--allow-coverage-drop] [--apply]` (`--blank-missing`: a share without a return in the file gets a dash, and the gate counts it) |
| `merge_expense_exitload.js` | `Expense Ratio_…` and `Exit Load_…`: `Sheet1`, or else the first sheet. It finds the `Scheme Name` header below any banner, reading from the sheet's used range. | MASTER `expense` and `exit_load` (`Remark` text); DIRECT_PERF `expense`, for existing keys only. Without `--ratio` (old layout only): `Ratio`/100 and `Direct Plan Ratio`/100. With `--ratio base`: the Regular and Direct BER/100 (`--ratio total`: the total ratios), only rows dated `--month-end`. One atomic write. | `updated N (unchanged M)` counts, values outside 0-8% (rejected and listed) and `placeholder cells skipped`. With `--ratio`: a count per outcome for each plan (written, unchanged, other month-end, blank BER, no MASTER match, conflicting duplicate, sibling-owned, no DIRECT_PERF key, outside 0-3%), the BER outliers by name, and the `mixed basis` count (MF/Index/ETF records keeping a figure not from this file); `--report` writes them all to a TSV. Gates (exit 1): expense above 8%, duplicate names, MASTER count unchanged, `source rows joined to MASTER` (fails at 0); with `--ratio` also the columns present, `rows dated <month-end>` (fails at 0), `--accept-high` names that are not outliers, and a sibling that is missing or fails in the sandbox. A month-end (`EXR_`) workbook without `--ratio` or `--month-end` exits 2. | `node tools/merge_expense_exitload.js --expense "<xlsx>" --exitload "<xlsx>" [--html <p>] [--apply]` (at least one of the two); `--expense "<xlsx>" --ratio base\|total --month-end <YYYY-MM-DD> [--accept-high "<name>"]... [--report <tsv>]` |
| `merge_sif_monitor.js` | The SIF Monitor, parsed by the sibling's own `REFRESH.parseSif` in a vm, and `site/Centricity_SIF_Refresh.js`. | `site/Centricity_SIF_Refresh.js` only: the `var SIF` block and the `DATA_DATES.sif` line, in one atomic write. | Coverage, `NEW schemes added`, and a `WARN` for a row with no return. The list of SIFs over one year, whose since-inception figure becomes a yearly rate on `--nav-date` (D123; Oct-2026: 4, Nov-2026: 5). Gates (exit 1): the source (no Direct plan rows, heading "Absolute", each 1M, 3M and 6M cell filled exactly when the launch date allows it, the NAV date fits the sheet); yearly exactly from one year on and equal to the file's figure; returns within ±300%, duplicate names, SIF block did not shrink, `DATA_DATES.sif equals --as-on`, fallback line found exactly once, the NAV date is the date of the label (B10). | `node tools/merge_sif_monitor.js "<SIF Monitor_<date>.xlsx>" --as-on "<label>" --nav-date YYYY-MM-DD [--sibling <p>] [--apply]` (both dates required; `--nav-date` within 7 days of the as-on date; one workbook only, the Regular file) Optional `--skip-new` (D133): existing SIFs are updated, schemes not on the page are listed as SKIPPED, not added. |
| `merge_sif_direct.js` | The Direct SIF file and the Regular SIF file of the same day (all SIFs; `--regular`), `site/Centricity_SIF_Refresh.js`. Library `tools/lib/sif_direct.js`. | `site/Centricity_SIF_Refresh.js` only: the `var SIF_DIRECT` block and the `DATA_DATES.sifDirect` line, in one atomic write; a new store each run. | The full pair table (every page SIF x 1M/3M/6M/SI, and 1Y to 5Y once a file has them; a period the Regular row has and the Direct file lacks is stored as null, a dash), Direct rows not on the page, `WARN` launch dates that differ and Direct figures held (no Regular figure on the page). Gates (exit 1): plan of every row, heading "Absolute", launch-date cells (`checkSifMonitor` with a plan), benchmark rows equal, one Direct and one Regular row per page SIF, Regular file = the page, pair test (band 0.05 + k x years x (1 + Regular return), k = 2.5, D130; a Direct row of another Month End is only listed as a NOTE: Month End is the AUM date, D133), a Month End column, as-on = `DATA_DATES.sif`, the store well formed (every period of the Regular row has its key), the new sibling run in a sandbox. | `node tools/merge_sif_direct.js "<Direct.xlsx>" --regular "<Regular.xlsx>" --as-on "<label>" --nav-date YYYY-MM-DD [--k <pp a year>] [--sibling <p>] [--apply]`; `node tools/merge_sif_direct.js --clear [--sibling <p>] [--apply]` |
| `merge_fund_managers.js` | `Fund Manager Data_<date>.xlsx`: first sheet; the header row is found by its column names in the first 30 rows; one row per manager stint; dates read with `isoDay`. | MASTER `fund_mgr` (the full current team, longest-serving first). | The latest To Date and the cutoff. Rosters that are too stale. Matched exact / prev_name / normalised / unmatched, and `ambiguous, not written`. The `was/now` samples. Gates (exit 1): no blank `fund_mgr`, duplicate names. | `node tools/merge_fund_managers.js "<Fund Manager Data_<date>.xlsx>" [--html <p>] [--apply]` |
| `merge_risk_matrix.js` | `Fund Risk Ratios & 3Y Rolling - All Funds (as on <date>).xlsx`: the `Risk Ratios` sheet, plus the optional `Data Flags` sheet (benchmarks and reliability notes; `WARN` if absent). Also MASTER (`prev_name`) and the current RISK_MATRIX (for `bm`). | RISK_MATRIX, replaced in full (`c` dropped, `bm` kept, `fl` on flagged funds), and the `window.DATA_DATES.riskMatrix = '…';` line, in one atomic write. It does not touch RISK_MATRIX_BENCH_SD. | The join tiers (exact / prev_name / plan-base) and the unmatched list. `reliability: split=… lowcorr=…` and `flagged … -> …` (Sep-2026: 28 + 5; the 12 Max-Drawdown-only notes are not carried). Gates (exit 1): every key in MASTER, no ambiguous joins, no collisions, no shrink (funds, metrics), benchmark coverage, date line found exactly once, page ends `</html>`. OWNER-ONLY `--accept-metrics-drop <N>` waives only the metrics gate, only when N equals the keys that lose their Beta (the gross set), and prints each (D136). | `node tools/merge_risk_matrix.js "<Fund Risk Ratios … .xlsx>" --as-on "<short label>" [--html <p>] [--accept-metrics-drop <N>] [--apply]` |
| `datapack_risk_workbook.js` | An EXTRACTED MF Screener data pack folder (contract `pr-datapack-v1`): `manifest.json`, `definitions.json`, `[cycle_<date>/]funds.json`; the page's RISK_MATRIX keys and MASTER (`prev_name`); `tools/data/pins.json` `risk_pack`. | Only `--out` (the risk-ratios workbook in the #12 layout, keys = the RISK_MATRIX keys) and a `... - review.tsv` beside it (lost, gained, unmatched keys with proposals). Never the page. | Identity tiers (pin / exact / prev_name), plan mismatches, unmatched keys with proposals, per-column counts live -> new, the scale medians, "Beta lost by N" (the N for the merge's override). Gates (exit 1): contract and exporter major, final validation (or D138's owner override), SHA-256 and bytes of every file read, the definition tripwires (Rf 4.5%, sqrt(252), the Sortino form, excess alpha), cycle and returns date, required fields, pins, duplicate names and double claims, finite numbers, the benchmark-label whitelist, the scale tripwire. | `node tools/datapack_risk_workbook.js "<pack folder>" --out "<xlsx>" [--cycle <date>] [--html <p>] [--accept-provisional-stock-prices] [--apply]` (the flag OWNER-ONLY, D138) |
| `update_market_slides.js` | `slide<N>.jpg` or `.png` in `--slides`, sorted by N; with `--deck` (needs `--slides`) the desk's `.pptx` itself. Also the `EXTRA_SLIDES` literal (read with blocklib, not run). | `site/Centricity_ExtraSlides.js`: `EXTRA_SLIDES.market`, and `EXTRA_SLIDES.marketDeck` (the desk's slides as a zip, D135) with `--deck`; without `--deck` a stored `marketDeck` is removed (a loud WARN). Every other byte is kept (blocklib splice). | `GATE slide count … *** CHANGED` is not a failure: confirm it. With `--deck`: what was removed (corner logo, slide numbers, hidden and off-slide shapes), desk layout/master shapes not carried, every alt text. Refusals (exit 1, nothing written): SmartArt, placeholders, a picture or theme background on the layout/master, animations, hidden slides, outside links, a drawing in a chart, literal chart data, file paths, server or e-mail addresses, a package over 1 MB. Gates (exit 1): every slide 2001×1125, native slides = pictures, untouched keys byte-identical, written market and marketDeck equal the new ones, bytes outside `EXTRA_SLIDES` unchanged. | `node tools/update_market_slides.js --slides "C:/t/q82" --deck "<desk>.pptx"` |

### Reckoner cycle

| Tool | Reads | Writes (only with `--apply`) | Gates to read in the dry run | CLI |
|---|---|---|---|---|
| `merge_pms_performance.js` | `PMS_Scheme_Performance_<Month Year>.xlsx`. The sheet is found by its header (`Scheme Name` + `Scheme Return 1 Year`), and 25 columns are required. Also PMS_PERFORMANCE, PMS_PERF_ALIAS, MASTER and the `pms_alias` entries marked `repin` in `tools/data/pins.json`. | `PMS_PERFORMANCE.pms`, **replaced wholesale** (`aif` and `benchmarks` are carried over). The `repin` entries in PMS_PERF_ALIAS. `DATA_DATES.pms`. One atomic write. | `AUM column treated as …` (rupees or crore). The duplicate-row list. `pms N -> M`. A `repin` key missing from the file stops the run (exit 1). The re-pointed pins table: check each 1Y/AUM. `still pinned null` (from the live alias map; its "file offers" names are hints, never applied). Gates (exit 1): no MASTER PMS fund may lose its performance (by name), values in range, `DATA_DATES.pms` set. No override flag. | `node tools/merge_pms_performance.js "<PMS_Scheme_Performance_<Month Year>.xlsx>" --as-on "<label>" --html site/index.html [--apply]` |
| `pin_pms_alias.js` | PMS_PERF_ALIAS, `PMS_PERFORMANCE.pms` as baked, the MASTER PMS records, and the `pms_alias` entries marked `pin` in `tools/data/pins.json`. | PMS_PERF_ALIAS. | Any `*** not in the alias map` or `*** key not in PMS_PERFORMANCE.pms` line: one blocks **all** pins. The per-pin 1Y/3Y/AUM lines. `GATE still pinned null`. Gates (exit 1): every pin resolves against the PMS block on disk; MASTER PMS funds with performance must not fall. | `node tools/pin_pms_alias.js --html site/index.html [--apply]` |
| `merge_reckoner.js` | The Reckoner `.pptx`: its performance grids (8+ columns, presentation order) and its narrative slides. Also CENTRICITY_SELECT, MASTER (`name`, `prev_name`, `sub_category`) and the `reckoner` pins in `tools/data/pins.json`. | CENTRICITY_SELECT. | `N -> M (+added, -dropped)`. `GATE categories` must be 33. `RESOLVED VIA prev_name`. `NEW ENTRIES WITH NO RATIONALE`. Write gates (exit 1): every key in MASTER; no dropped fund whose category also holds an unmatched deck name; at most 5% dropped; no category emptied (D71); no dropped fund still listed under a deck heading `GRID` does not map (D76). `--accept-drops <n>` waives only the 5% and emptied-category gates, and only when the run drops exactly n. | `node tools/merge_reckoner.js "<Monthly Investment Reckoner - <Month Year>.pptx>" --html site/index.html [--accept-drops <n>] [--apply]` |
| `merge_aif_performance.js` | Two grids in the same `.pptx`: the `AIF PERFORMANCE` grid, and the `PMS – EQUITY` grid (benchmarks with 2Y). Also PMS_PERFORMANCE, the MASTER AIF records and the `aif_performance` pins in `tools/data/pins.json`. | `PMS_PERFORMANCE.aif`, rebuilt wholesale. `.benchmarks`, only if the count matches (benchmark SI is set to null). `pms` is left untouched. | The benchmark slide. The per-fund old→new table. `deck rows with no MASTER AIF record`. Gates (exit 1): returns within ±100%, m-cap sum ≤ 102% (under 98% is only noted), no MASTER AIF fund may lose its row (by name; `--accept-missing <n>` accepts exactly n, listed), deck layout as expected (m-cap sub-header in the last four columns, a PMS – EQUITY grid with 2Y, the stored benchmark count), which `--allow-layout-change` overrides after a hand check. | `node tools/merge_aif_performance.js "<Reckoner .pptx>" [--html <p>] [--allow-layout-change] [--apply]` |
| `merge_pms_aif_analytics.js` | `PMS & AIF Analytics <Month Year>.xlsx`: the sheet whose header carries the look-through columns (two such sheets need `--sheet`); `Holding(%)` is a fraction. Also MASTER, EQUITY_ANALYTICS and `var EQ` in `site/Centricity_June_Refresh.js`. | EQUITY_ANALYTICS (the schemes it builds are replaced). Also `var EQ` in `Centricity_June_Refresh.js`, for shared keys; both in one `writeFilesAtomic` call. Never `DATA_DATES` (D70). | The `mapped N of M` table (total %). `no MASTER instrument — holdings skipped`. `stale look-through` (listed, kept). The `look-through as on` line, for the update log. Gates (exit 1): totals ~100 and reconcile, MASTER PMS/AIF with look-through must not fall. | `node tools/merge_pms_aif_analytics.js "<PMS & AIF Analytics <Month Year>.xlsx>" --as-on "<label>" [--sheet "<name>"] [--html <p>] [--apply]` |
| `add_reckoner_funds.js` (on demand) | The Reckoner `.pptx`, at the slide numbers hard-coded in `ADD`; the slide of each fund not yet in MASTER must name it or the run refuses. Also MASTER, CENTRICITY_SELECT, PMS_PERF_ALIAS, PMS_PERFORMANCE, and `NEW_GIFT` in the June sibling. | MASTER (new records), CENTRICITY_SELECT, PMS_PERF_ALIAS. A GIFT City add also goes into `NEW_GIFT` in `Centricity_June_Refresh.js`, only while this deck names the fund; both files in one `writeFilesAtomic` call. | `already in MASTER — skipping` (all four today; a skipped fund gets no slide check). `slide N names the fund: PASS`. Each `=== <fund> ===` block: IRR band and peers, AUM conversion (the USD/INR line), rationale. `MASTER baseline N -> M`. Gates (exit 1): no duplicate names, full field set, IRR bands sane, `NEW_GIFT` readable. A new GIFT City fund stops with "peer band not unanimous" (C112), because GIFT City ranges now differ by fund: give `peer: { names: [...] }` or the owner's `irr` in its `ADD` entry. | `node tools/add_reckoner_funds.js "<Reckoner .pptx>" [--html <p>] [--usd-inr 88] [--apply]` (`--pms` is accepted and ignored) |
| `debt_ytm_bands.js` | This month's Regular monitor (through the page's own parser), the two before it, the Direct monitor only with a `oneMonth` answer; the six files of `--site` and `--prev-site`; `tools/data/debt_ytm_map.json` (settings, category map, approved new funds, `oneMonth`); the decision table of `docs/DECISIONS.md`. | `var IRR` in `Centricity_IRR_Offshore.js`; MASTER `irr_low`, `irr_high` of debt funds without an entry there; `DATA_DATES.debtYtm`. Always a workbook in `--out` (default `_review/debt_ytm_<month>/` beside the monitor; never replaced) and, before a write, copies in `prewrite_<n>/`. | Checks A to S, each one stops (exit 1). 2 = bad input or settings. 3 = the write failed and both files were restored. An undecided setting refuses `--apply` on a page in a repository. | `--monitor`, `--as-on`, `--nav-date`, `--ytm-as-on`, `--prev-site`, `--prev-monitor` (once or twice) `[--direct-monitor] [--site] [--out] [--compare <json>] [--apply]`; overrides `[--range-monitor <xlsx>] [--accept-old-house "<category>=<low>-<high>@<decision>:<house>[,<house>]"] [--accept-band-move "<category>=<low>-<high>@<decision>"]`; tests only `[--map <json>]` |

### Periodic and alternative routes

| Tool | Reads | Writes (only with `--apply`) | Gates to read in the dry run | CLI |
|---|---|---|---|---|
| `merge_bond_list.js` | `Bond List_<date>.xlsx`: one sheet, chosen by `--sheet`, else the only sheet, else the one tab named for the desk; fixed columns B–F and H (row 1 checked), data from row 3. Also MASTER (`B.locate`). | MASTER Bonds rows of the `--desk` named (`Invictus` or `OneDigital`); every other desk is left as it is. One atomic write. | The `desk … sheet …` line. `! row N has no IRR`, name-vs-cell year mismatches, duplicate blocks with differing IRR or rating, the maturity range, and the full new list. `CHECK new <desk> bonds already listed under <other desk>` (report only; `*** every bond` means confirm with the desk). Gates (exit 1): at least one bond parsed, duplicate names, other desks untouched, IRR 0–30% with high ≥ low, maturity present and not before today, written MASTER re-reads. | `node tools/merge_bond_list.js "<Bond List_<date>.xlsx>" --desk <Invictus\|OneDigital> [--sheet "<tab>"] [--html <p>] [--apply]` |
| `build_onepagers.js` | The month's Investment Reckoner; `tools/onepagers_map.json`; MASTER in the page with its siblings (read only). | `site/Centricity_OnePagers.js`, whole (D146). | The funds without a one-pager and the titles mapped but absent this month. Gates (exit 1): a title outside the map, a mapped name not in MASTER, two slides for one fund, the converter's refusals, over 3 MB. | `node tools/build_onepagers.js --deck "<Reckoner>.pptx" --month "<Month YYYY>" [--site <dir>] [--apply]` |
| `update_closing_slides.js` | `<dir>/disclaimer.png` (a PNG) and `<dir>/thankyou.jpg` (a JPEG), both 2001×1125. Also `EXTRA_SLIDES`. | `site/Centricity_ExtraSlides.js`: the `disclaimer` and `thankyou` keys only (blocklib splice). | The per-key dimension lines, old KB → new KB, and the payload size. Gates (exit 1): renders 2001×1125 in the expected format; other keys and every byte outside `EXTRA_SLIDES` unchanged. | `node tools/update_closing_slides.js --dir "<render dir>" [--sibling <p>] [--apply]` |
| `combine_analytics_parts.js` | Two or more parts of one analytics workbook (first sheet each; the "Scheme Name" header in the first 25 rows; one "Accord Fintech" disclaimer row per part), and `site/index.html` for its `REFRESH.parseAnalytics`. | Only with `--apply`: the one combined workbook `--out`, which must not exist (the class comes from its stem `Equity/Hybrid/Debt Analytics_`). No page file. | Per part: SHA-256, data rows, schemes, footer rows dropped. GATEs (exit 1): one sheet; same header and title rows; one disclaimer; no blank scheme inside the data; no scheme in two parts; combined rows = the parts' rows in order; the page parser's output = the union of the parts; every scheme's holdings total within 30-130% (no `Holding(%)` column, or more than 5% of the schemes without a total, fails). After `--apply` the file on disk is parsed again. | `node tools/combine_analytics_parts.js --out "<M>/Analytics/Equity Analytics_<date>.xlsx" <part1> <part2> [...] [--html <p>] [--apply]` |
| `merge_analytics.js` | One to three Analytics workbooks, through `REFRESH.parseAnalytics`. | The given analytics stores and `DATA_DATES.analytics` (one label for all three classes). | `before -> after`, refreshed/added, the STALE list, and `refreshed nothing — wrong file or wrong kind?`. Gates (exit 1): sandbox inline blocks, holdings total in 30–130% for every scheme of the workbook (its own rows, all three classes). | `node tools/merge_analytics.js [--equity "<xlsx>"] [--hybrid "<xlsx>"] [--debt "<xlsx>"] --as-on "<label>" [--html <p>] [--apply]` |
| `rebuild_directperf.js` | The Direct monitor, through `tools/lib/direct_perf.js` (the same builder as `bake_month.js`). MASTER and DIRECT_PERF are read with `B.locate`; either missing or duplicated stops the run. | DIRECT_PERF, replaced in full. | `expense present after rebuild`. `DIRECT_PERF old -> new`. `CHECK Direct rows without a single return`. Gates (exit 1): the ten return columns on every fund sheet, every scale line (decimals; m-cap sums to 1 ± 0.05), DIRECT_PERF within 95% of the current block; the since-inception gates and the young-fund rule's gates as in `bake_month.js` (Direct inception; returns within ±300%), after its `YOUNG-FUND RULE` and `Direct field cleared while the Regular value is non-null` lists. | `node tools/rebuild_directperf.js "<Daily MF Monitor_Direct_<date>.xlsx>" --nav-date YYYY-MM-DD [--html <p>] [--apply]`. `--nav-date` (the Direct monitor's real NAV date, D91) is required since TASK-067: exit 2 when it is missing or not a real date. |
| `build_risk_matrix.py` | `NAV Data as on <date>.xlsx` (three sheets) and the MASTER in the page (read only). | The `.js` you name, **always** (it has no dry run); only outside `site/`, through a temp file. | `joined … unjoined` (explain each unjoined fund), the join tiers, records with metrics and with `rr`. | See §5 |

Some inputs have no tool and are edited by hand, each through a PR:

| Input | Where to edit |
|---|---|
| SIF Master List | `var SIF` in `site/Centricity_SIF_Refresh.js` |
| Gift City Master List | `NEW_GIFT` in `site/Centricity_June_Refresh.js` **and** the embedded MASTER block (D24; the block only through `tools/lib/blocklib.js`); Off Shore funds (`var OFFSHORE`) in `site/Centricity_IRR_Offshore.js` |
| Expected IRR ranges | `var IRR` in `site/Centricity_IRR_Offshore.js`, keyed by exact MASTER name |

### One-off / idempotent (all already applied; a dry run today reports nothing to do)

| Tool | Reads | Writes (only with `--apply`) | Gates to read in the dry run | CLI |
|---|---|---|---|---|
| `fold_duplicate_names.js` | The Regular monitor (dates read with `isoDay`) and the five hand-listed `PAIRS`. MASTER, the six stores and the IRR sibling (required: missing or unparsable exits 1). `Centricity_Risk_Matrix.js` beside the page, if present, for a note only (archived since 19-Oct-2026, so the check is skipped). | Only when a fold exists: MASTER, the six stores and `var IRR`, in one `writeFilesAtomic` call. | Today: `already folded` ×5, then `nothing to fold`. | `node tools/fold_duplicate_names.js --monitor "<Regular monitor>.xlsx" [--html <p>] [--apply]` |
| `fold_index_funds.js` | MASTER; and, for a report only, the effective MASTER after the June → IRR → SIF siblings run in a vm. | MASTER: `product_class` `Index Fund` becomes `Mutual Fund`. | Today: `effective MASTER after the siblings run: 7682 records; product_class "Index Fund": 0`, then `nothing to fold — already done`. A hit there comes from a sibling: fix it in that sibling. | `node tools/fold_index_funds.js [--html <p>] [--apply]` |
| `split_sif_add_mld.js` | MASTER and `var SIF` in the SIF sibling (missing exits 2). | MASTER (the MLD record, inserted only when missing) and `var SIF` (SIF split by strategy), in one `writeFilesAtomic` call. | `*** FAIL` on an unrecognised strategy. A reported MLD difference: the existing record is kept. | `node tools/split_sif_add_mld.js [--html <p>] [--apply]` |

### Verification

| Tool | Reads | Writes | What to read | CLI |
|---|---|---|---|---|
| `verify_page.js` | `<dir>/index.html` (default `site/`) and the five local `<script src>` siblings, in document order, in a vm. It skips the CDN scripts. | Nothing. | Rule 6 in §1. Exit 1 on a hard failure. | `node tools/verify_page.js site` or `npm run verify` |
| `.claude/serve.js` (not in `tools/`) | `site/` only, on 127.0.0.1 only. | Nothing. | The browser checks in `docs/TESTING.md`. | `npm run serve` (http://127.0.0.1:8080/) |
| `tools/test/run.js` | Every `tools/test/*.test.js` (today `blocklib.test.js`, 34 checks; `dates.test.js`, 10; `parser_refresh_only.test.js`, 18, on the page's own `REFRESH` block with synthetic workbooks; `tool_inputs.test.js`, 55, every tool with a missing source, a bad `--html` and, where required, no NAV date; `absolute_si.test.js`, 133, since-inception figures from the monitor to the screen, Excel and deck, D116 and D123; `pptx_layout.test.js`, about 800, the PowerPoint export's layout invariants on portfolios picked by rule, D82; `lookthrough.test.js`, about 290, the look-through predicates and the strict FoF rule, C72/C74; `expected_returns.test.js`, 58, the expected-figure rule and Excel stars on synthetic records, D112/D114; `small_fixes.test.js`, 41, TASK-095; `names_labels_split.test.js`, 45, TASK-100 and TASK-101; see `docs/TESTING.md` for the full list). | Nothing. | `PASS`/`FAIL` per file; exit 1 if any fails. CI runs it after `npm ci`. | `npm test` |
| `tools/dev/render_pptx.ps1` (Windows + PowerPoint) | One `.pptx` on a short path (< 255 characters). | A PNG per slide and `bounds.jsonl` (every shape's laid-out box; tables with PowerPoint's own row heights) in `-OutDir`. Never the deck. The renders carry slide text, so `-OutDir` must be outside the repository or under `_testdata/` (else exit 2). A PowerPoint already open is left running. | The images; then `check_pptx_bounds.js`. See `docs/TESTING.md` §3. | `powershell -File tools\dev\render_pptx.ps1 -Deck <deck> -OutDir <dir>` |
| `tools/dev/check_pptx_bounds.js` | `bounds.jsonl` from `render_pptx.ps1`. | Nothing. | Exit 1 with `***` lines for a table below the footer line or into a note, text past the footer rule or taller than its box, or a shape off the slide (the cover's decoration is reported, not failed). | `node tools/dev/check_pptx_bounds.js <dir>/bounds.jsonl` |
| `tools/dev/rehearse.js` | `tools/dev/rehearsal_cases.js` (12 cases), the inputs in `monthly-updates/`, and two tool trees. | Disposable copies of `site/` in the OS temp folder, plus `report.json`. Never the real `site/`. | Old-versus-new differences, block by block; with `--old-site`, a data verdict that ignores the seeded page-code difference (see `docs/TESTING.md` §2). | `npm run rehearse -- --old <old repo root> [--old-site <dir>] [--new <root>] [--case a,b] [--list] [--keep]`; `--old-site <dir>` alone runs this checkout's tools on both sides |

### Libraries (`tools/lib/`) and data (`tools/data/`)

| Library | Reads | Writes | Fails on | API |
|---|---|---|---|---|
| `blocklib.js` | The file the caller names. `locate` finds a prefix such as `window.MASTER = ` and parses the JSON literal after it, and refuses when the prefix has more than one literal assignment. Every Node tool except `verify_page.js` uses it. | `writeFileAtomic`: a `.tmp` file beside the target, then a rename; a rename that fails with `EPERM`, `EBUSY` or `EACCES` (a OneDrive sync, R6) is retried six times over 6.3 s, and the temp file is removed on any failure. `writeFilesAtomic`: checks every output (non-empty; `</html>` kept if the input had it), then writes each atomically. `writeBlocks`: one splice and one atomic write. | `not found`, `is not followed by a literal`, `N literal occurrences`, `unbalanced literal`, a JSON parse error, duplicate or overlapping prefixes in one splice, a lost `</html>`, a bad as-on label, and a replacement that does not match exactly once. | `locate`, `read`, `spliceBlocks`, `writeBlocks`, `writeFileAtomic`, `writeFilesAtomic`, `checkAsOn(label,'long'\|'short')`, `replaceOnce`, `setDataDate(html,key,label)`, `matchEnd`, `literalOffsets` |
| `dates.js` | A Date from a SheetJS cell, or a raw Excel serial. | Nothing. | Returns `null` for anything else. | `isoDay(date)`: the nearest local calendar day as `YYYY-MM-DD` (SheetJS 0.18.5 returns 23:59:50 of the previous day in IST; A6). `isoDayFromSerial(XLSX, n)` |
| `direct_perf.js` | The Direct-plan Monitor (including each row's `Inception Date`), and the MASTER array it pairs against. | Nothing; returns a new store. The young-fund rule (`fund_life.js`) runs per key after all its rows have merged. A plan with any return stores null for every return without a figure (blank or cleared): a dash in Direct mode. Since TASK-091B the since-inception figure of a plan under one year is stored as the absolute return with `si_abs: true`, and the Direct launch date is stored as `inception` wherever it differs from the Regular one (C121). | Throws when `opts.navDate` is missing or not a real `YYYY-MM-DD` date. Reports (does not throw) a key whose rows disagree on inception (`fail`), and a missing or non-ISO inception or an inception after the NAV date (`fail` with a return, `warn` without: Aug-2026 lists 9 Direct rows before allotment). | `buildDirectPerf(src, master, { navDate, checks })` → `{ store, blankRows, si, basis, matched, unmatched, sampleUnmatched, cleared: [{key, field, value, inception}], inceptionIssues: {fail, warn} }`; used by `bake_month.js` and `rebuild_directperf.js` |
| `fund_life.js` | Nothing (pure functions). | Nothing. | `periodStart` and `lifeClears` throw on a date that is not a real `YYYY-MM-DD` date. | The young-fund rule (D94, TASK-067); `si` is left alone since TASK-091B (`si_basis.js`). `lifeClears(rec, inception, navIso)` → the fields to clear: each non-null period whose start (NAV date minus N calendar months, day clamped to the month end; `mtd` from the last day of the previous month) is before the inception. Also `BOUND` (3.0, the ±300% gate), `MF_CLASSES` (incl. `Mutual Funds`), `PERIODS`, `RETURN_KEYS`, `isIsoDate`, `periodStart`, `asOnToIso("30th September 2026")`, `checkNavDate(nav, asOn, 7)`, `labelIssue(nav, asOn)` and `labelGate` (the NAV date is the date of the label or the Friday before a weekend, B10), `isYoung`, `hasReturn`, `outlierKeys`. Tested by `tools/test/fund_life.test.js`. |
| `si_basis.js` | The monitors (headings and the figures used for the basis test), `tools/data/si_checks.json`. | Nothing. | Reports; the tools turn its lists into gates. | Since-inception figures (D116, D123, TASK-091B). `siAbsolute(rate, launch, nav)`, `jumpScore`, `LIMIT`, `resolveChecks`, `settleOne`, `settleMaster`, `takeSi`, `readBasis`, `checkBasis`, `report`, `readSifMonitor`, `checkSifMonitor`. Days are counted in UTC from `YYYY-MM-DD` texts. Required directly, not through `fund_life.js`. Tested by `tools/test/absolute_si.test.js`. |
| `page_guard.js` | `site/index.html` in a vm. | Nothing. | Returns what is missing. | `evalPage(html)`, `labelsAbsoluteSi(window)`: the bake and `rebuild_directperf.js` refuse to write absolute figures into a page that would show them without "#". |
| `data/pins.json` | — (a data file) | Edited by hand, through a reviewed PR, with the owner (D61, D75). | The four tools that load it exit 1 when a name's edge spaces disagree with `trailing_space`. | `pms_alias` (MASTER PMS name → `key`; `repin` read by `merge_pms_performance.js`, `pin` by `pin_pms_alias.js`), `reckoner` (deck name → MASTER name, `merge_reckoner.js`), `aif_performance` (deck names `merge_aif_performance.js` looks up in `reckoner`), `pms_hand_rows` (PMS rows entered by hand that `merge_pms_performance.js` carries over), `reckoner_notes`, `trailing_space`, `_about` |
| `holding_totals.js` | The header and rows of one analytics sheet. | Nothing. | Nothing; returns `ok` and the text of the gate line. | `holdingTotals(header, rows, col)`, for `merge_analytics.js` and `combine_analytics_parts.js` (C147, C150) |
| `pptx.js` | A `.pptx` (zip) file, with no dependencies; sizes come from its central directory. | Nothing. | A missing entry, and a file that is not complete (a truncated download), throw. | `entries(file)`, `slideText(xml)`, `slideTables(xml)` |
| `reck_parse.js` | The Reckoner's performance grids, in presentation order. Benchmark rows are skipped. | As a library, nothing. Run as a command, it writes `<out.json>` unconditionally (a name that does not end `.json` is refused). | Nothing; it only filters by structure. | `parse(pptx)`. Debug: `node tools/lib/reck_parse.js "<Reckoner .pptx>" <out.json>` |
| `reck_narrative.js` | The narrative slides: the "About" paragraph and the `Particulars` fact table. | Nothing. | Nothing; it relies on heuristics. | `slides(pptx)`, `about(slide)`, `details(slide)` |

---

## 4. Slide refresh via PowerPoint COM (PRD §11.6)

The Market Update deck and the closing-slides deck are native PowerPoint shapes. `ppt/media` has
nothing to extract, so the slides must be **rendered**. PowerPoint 16 COM is registered on this
machine (`PowerPoint.Application.16`, checked 16-Oct-2026).

- Every image in `EXTRA_SLIDES` is **2001×1125**.
- Export to a **short** path such as `C:\t`, because `Slide.Export` fails on long paths such as the
  scratchpad or the OneDrive folder.

The script below combines PRD §11.6 with the operating manual's logo and placeholder rule. The
re-encode and decode checks were run on 16-Oct-2026. The COM loop itself was **not** run during the
transfer.

**1. Render (Windows PowerShell).** First take whichever 5- or 6-slide market deck is in `$M`. Its
name flips between `Monthly Outlook Pagers…` and `Market Update Slide_…`. A re-issued deck keeps
the same name, so check `LastWriteTime`.

```powershell
$M = "monthly-updates/2026-10_Oct-2026"   # set in this same block: variables do not survive between calls
function Clear-Slide($s) {   # remove baked-in logos and slide numbers (the page stamps its own logo)
  for ($i = $s.Shapes.Count; $i -ge 1; $i--) {
    $sh = $s.Shapes.Item($i)
    if ($sh.Type -eq 13 -and $sh.Width -lt 400) { $sh.Delete() }                     # picture < 400pt wide = logo
    elseif ($sh.Type -eq 14 -and $sh.PlaceholderFormat.Type -eq 13) { $sh.Delete() } # slide-number placeholder
  }
}
Remove-Item C:\t -Recurse -Force -ErrorAction SilentlyContinue   # start empty: stale slideN.jpg files would be baked
New-Item -ItemType Directory -Force C:\t\q82 | Out-Null
$app  = New-Object -ComObject PowerPoint.Application
$pres = $app.Presentations.Open((Resolve-Path -LiteralPath "$M/<market deck>.pptx").Path, -1, 0, 0)  # read-only, no window
foreach ($s in $pres.Slides) { Clear-Slide $s; $s.Export("C:\t\slide$($s.SlideIndex).jpg", "JPG", 2001, 1125) }
$pres.Close(); $app.Quit()
```

**2. Re-encode the JPEGs at quality 82.** PowerPoint's own JPEGs are heavy: 1,743 KB for five
slides in Aug-2026, against 1,284 KB at q82.

```powershell
Add-Type -AssemblyName System.Drawing
$jpeg = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters 1
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]82)
Get-ChildItem C:\t\slide*.jpg | ForEach-Object { $img = [System.Drawing.Image]::FromFile($_.FullName); $img.Save("C:\t\q82\$($_.Name)", $jpeg, $ep); $img.Dispose() }
```

Then check the renders by eye:

- Look at the densest slide after re-encoding; it is a second lossy pass.
- Confirm that no content picture narrower than 400pt was removed as a "logo".
- Confirm that no logo or slide number remains. The page stamps its own logo, so a baked-in one
  shows twice.

**3. Bake.**
`node tools/update_market_slides.js --slides "C:/t/q82" --deck "<desk deck>.pptx"`, read the gates, what was removed
and the alt texts, then add `--apply`. Only `market` and `marketDeck` are replaced. Then compare the native slides with
the pictures on an exported full deck: `powershell -File tools\dev\compare_market.ps1 -Deck <deck> -Pictures C:\t\q82`
(exit 1: rerun with `--slides` only, the month ships pictures).

**Closing slides** (only when the source deck `Topic Slides, Disclaimer & Thank You Slide.pptx`
changes). Paste the `Clear-Slide` function from step 1 at the top of this same PowerShell block (a
function defined in an earlier call no longer exists), then export the two slides by their number
in that deck. Export the Disclaimer as **PNG** (text: crisper and smaller) and the Thank You as
**JPEG** (photographic). The tool accepts exactly these two file names.

```powershell
# <paste the whole Clear-Slide function from step 1 here>
New-Item -ItemType Directory -Force C:\t\closing | Out-Null
$app  = New-Object -ComObject PowerPoint.Application
$pres = $app.Presentations.Open((Resolve-Path -LiteralPath "<closing deck>.pptx").Path, -1, 0, 0)
$d = $pres.Slides.Item(<disclaimer slide no>); Clear-Slide $d; $d.Export("C:\t\closing\disclaimer.png", "PNG", 2001, 1125)
$t = $pres.Slides.Item(<thank-you slide no>);  Clear-Slide $t; $t.Export("C:\t\closing\thankyou.jpg",  "JPG", 2001, 1125)
$pres.Close(); $app.Quit()
```

Then run `node tools/update_closing_slides.js --dir "C:/t/closing"`, read the output, and add
`--apply`.

**4. Check by decoding every image**, not by file size. With `npm run serve` running, paste this
into the browser console at http://127.0.0.1:8080/. Every line should read `2001x1125`:

```js
Promise.all(Object.entries(EXTRA_SLIDES).flatMap(([k, v]) => [].concat(v).map((u, i) => new Promise(r => { const im = new Image(); im.onload = () => r(`${k}[${i}] ${im.naturalWidth}x${im.naturalHeight}`); im.onerror = () => r(`${k}[${i}] *** BROKEN`); im.src = u; })))).then(a => console.log(a.join('\n')))
```

Delete `C:\t` afterwards.

---

## 5. Risk matrix, Python route (not validated for production)

`build_risk_matrix.py` derives every metric from the raw `NAV Data as on <date>.xlsx`. It is the only
route that produces `c` (3Y CAGR) and `RISK_MATRIX_BENCH_SD`, but the UI reads neither, and it does
not produce the `fl` reliability flag. The production route is the Node one (`merge_risk_matrix.js`,
step 10; D43). Use **one** route per month.

**Status, 19-Oct-2026.** This machine has Python 3.14.4 with pandas 3.0.2, numpy 2.4.4, openpyxl
3.1.5 and python-dateutil. Since PR #9 the script is guarded (`KNOWN_ISSUES.md` A22). A run on the
Sep-2026 NAV workbook joined 1,086 of 1,088 funds (exact 1,027, prev_name 32, IDCW→(G) 24, base 3)
and agrees with the live matrix on most fields, but it is not validated for production.

1. **Generate.** There is no dry run: the 4th argument is always written.

   ```bash
   M="monthly-updates/2026-10_Oct-2026"   # in the same call: variables do not survive between calls
   mkdir -p "$M/_review"
   python -I tools/build_risk_matrix.py "$M/NAV Data as on <date>.xlsx" site/index.html "31 Oct 2026" "$M/_review/Centricity_Risk_Matrix.js"
   ```

   - The arguments are, in order: NAV workbook, page (read only), label, output. `--rf <decimal>`
     sets the risk-free rate (default 0.045 = 4.5%; D58, C11). Any misuse exits 2 before anything
     is read.
   - The output must be a `.js` path outside `site/`, in a folder that exists, and not one of the
     inputs; anything else is refused (exit 2). It is written to a temp file and renamed.
   - The label must be a plain short date (`31 Oct 2026`).
   - It stops (exit 1) on two `window.MASTER` literals, duplicate dates, a missing benchmark column,
     or less than 5 years of NAV history.
   - `-I` stops Python importing modules from the current folder and also ignores user
     site-packages. Install pandas, numpy, openpyxl and python-dateutil for all users (not
     `pip install --user`), or the import fails.
2. **Read the printout.**
   - `joined … unjoined`: explain every unjoined fund (Sep-2026: 2 ELSS IDCW names that the Node
     route joins by plan-base). The script prints the first 20.
   - The join tiers: exact, `prev_name`, `IDCW` → `(G)`, then a unique base name.
   - Check `records with metrics` and `with rr`, and `fields omitted as non-finite`.
3. **Bake it into `site/index.html`.** Back up first; no tool does this step.
   - The output is six lines: a two-line header comment, `window.RISK_MATRIX = …;`,
     `window.DATA_DATES = …;`, `window.DATA_DATES.riskMatrix = '…';` and
     `window.RISK_MATRIX_BENCH_SD = …;`. Only the last four go into the page; the page keeps its
     own comment above them.
   - The lines are megabytes long, so do it with Node in Git Bash, from the repository root, not an
     editor. This snippet refuses if the block has moved and writes atomically through blocklib. It
     accepts LF or CRLF output. It was tested on a scratch copy of `site/` on 19-Oct-2026:

   ```bash
   M="monthly-updates/2026-10_Oct-2026"   # in the same call, as above
   node - site/index.html "$M/_review/Centricity_Risk_Matrix.js" <<'EOF'
   const fs = require('fs');
   const B = require('./tools/lib/blocklib');
   const [htmlPath, jsPath] = process.argv.slice(2);
   const html = fs.readFileSync(htmlPath, 'utf8').split('\n');
   const gen = fs.readFileSync(jsPath, 'utf8').replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n').slice(-4);
   const at = html.map((l, i) => l.startsWith('window.RISK_MATRIX = ') ? i : -1).filter(i => i >= 0);
   const ok = gen.length === 4 && gen[0].startsWith('window.RISK_MATRIX = ') && gen[3].startsWith('window.RISK_MATRIX_BENCH_SD = ')
     && at.length === 1 && (html[at[0] + 3] || '').startsWith('window.RISK_MATRIX_BENCH_SD = ');
   if (!ok) { console.error('*** block layout changed - stop'); process.exit(1); }
   html.splice(at[0], 4, ...gen);
   const out = html.join('\n');
   if (!out.trimEnd().endsWith('</html>')) { console.error('*** output does not end with </html>'); process.exit(1); }
   B.writeFileAtomic(htmlPath, out);
   console.log('baked lines ' + (at[0] + 1) + '-' + (at[0] + 4));
   EOF
   ```

   - A Python-route matrix carries no `fl`, so the page shows no reliability marks that month.
4. **Verify.**
   - Run `node tools/verify_page.js site`. Check the `RISK_MATRIX` count, the new
     `DATA_DATES.riskMatrix` and 0 script errors.
   - Spot-check two funds against the workbook, and confirm Rf = 4.5% is still the desk convention
     (D58). The runbook `docs/runbooks/Risk_Matrix_Update_Prompt.md` is out of date (E3): use it for
     its verification ideas only.

**Parity run (suggested; not yet done).**

1. Run step 1 on `monthly-updates/2026-06_Jun-2026/NAV Data as on 30th June 2026.xlsx` with the
   label `30 Jun 2026`, into a scratch file.
2. Compare the values with `docs/archive/Centricity_Risk_Matrix_2026-06-30.js`, which is this
   script's 30-Jun output from the outgoing owner's machine (archived from `site/` on 19-Oct-2026,
   D78).

The 30-Jun output is keyed by the names of that time: compare renamed funds through `prev_name`.
Every fund should match to the stored rounding.

---

## 6. Per-tool traps

Only what an operator must know before running each tool. Line references are to the files in
`tools/`. Defects are tracked in [`docs/KNOWN_ISSUES.md`](../docs/KNOWN_ISSUES.md).

**rename_schemes.js**
- It renames only what it can prove: inception date + AMC (the exact calendar day since PR #14),
  then a 1-to-1 match inside an (AMC, category) cell. Ambiguous pairs are listed and never applied,
  so resolve them by hand (a D61 stop). Every run re-applies earlier renames from `prev_name` and
  `prev_names`, but writes only the blocks that change.
- A stale old-name entry is dropped and listed when the live name already has one (D79); about 15
  per run, most of them re-created by the bake under old workbook names. Harmless.
- The 8 renames it found in the Sep-2026 Monitor were confirmed by the owner (D96) and applied on
  18-Nov-2026 (`docs/update-log/2026-10_Oct-2026.md`).
- The four refresh-only Monitor sheets are left out of `SHEET_SUB` on purpose (`:50-52`): they mix
  classes, and giving them a sub-category lets tier 3 invent a rename. Do not add them.
- The NUL key separator is now the `'\u0000'` escape; `.gitattributes` still forces textual diffs
  for the file, which does no harm.

**bake_month.js**
- Exactly one file per input: a second copy (`… (1).xlsx`) or a missing file exits 2 and lists the
  names.
- It rewrites `fund_mgr` with the Monitor's single name, so step 9 must follow it. Funds missing
  from this month's analytics keep last month's holdings; they are listed as STALE.
- It also rewrites expense ratios (the Monitor's total `Ratio`, both plans) and exit loads from the Monitor; step 7
  restores them in the same run, so step 7 must follow every bake (since TASK-103 it writes the BER back).
- Four Monitor sheets are **refresh-only** (`REFRESH_ONLY_SHEETS` in `site/index.html`; C19, D80):
  `Debt Oriented34`, `Solution Oriented,ETFs,FOFs`, `Solution Oriented - Childrens ` and `Hybrid`.
  Their rows refresh existing records by exact name and never create one or change a class. Read
  `refresh-only rows not merged`:
  - `(not in MASTER)` is a pending rename (it refreshes once the rename is applied) or a new fund.
    A new fund is added to MASTER by hand with the owner, with a class the owner confirms; never
    by moving the sheet into `SHEET_MAP`.
  - `(listed on a mapped sheet)` is expected: the mapped sheet's figures win.
- `GATE fund rows on unrecognised Monitor sheets` FAILs when the desk adds or renames a fund sheet,
  or when the `index.html` predates the C19 fix. Classify the sheet in `SHEET_MAP` or
  `REFRESH_ONLY_SHEETS` in `site/index.html` (a reviewed code change, D80); there is no override.
  A `WARN expected Monitor sheet missing or with no fund rows` is the reverse case: an expected
  sheet was renamed or lost its header; check the Monitor before applying.
- `CHECK MASTER MF/ETF funds on no sheet of this Monitor` is report only. It includes records whose
  Monitor rows the parser filters (segregated / unclaimed plans) and funds absent from the Monitor
  (Sep-2026: 42, with 11 Debt ETFs, 7 of them matured); they keep their figures. A jump from last
  month means a block of funds was missed.
- **Blank cells.** A fund for which the Monitor gives any return keeps only the returns it gives: an older figure under a blank
  cell is dropped and listed (`older returns dropped`), as in the page's upload (D144). A fund without any return in the file keeps
  its figures under the new date; `CHECK funds this Monitor lists without a single return` names them. In DIRECT_PERF a blank beside filled cells is null, so
  Direct mode shows a dash and never the Regular figure; `CHECK Direct rows without a single return` names the plans for which Direct mode shows the Regular
  figures. In either workbook a fund sheet without one of the ten return columns stops the run. Debt figures and market caps follow the page's parser.

**fill_variant_analytics.js**
- It replaces existing entries (last month's holdings) for funds the workbook does not cover by
  name. Check every `name <- sibling` pair, and resolve every `ambiguous` line by hand.

**rekey_sif_analytics.js**
- A store that would lose a fund fails the run and lists it. That happens only when a SIF changes
  analytics class between months; check it, then re-run with `--allow-shrink`.
- SIF funds under `no analytics anywhere` are absent from the source workbooks. Chase the desk; do
  not invent holdings.

**merge_de_universe.js**
- It joins by company name only (there is no ISIN). A renamed company therefore appears once in
  each of the two lists, and a new listing equal to an existing record's `prev_name` is flagged with
  `!`. Rename it in place, with `prev_name`, only when the sector matches, the market cap is within
  3% and the old name is contained in the new one (D26). Otherwise report it.

**merge_direct_equity_returns.js**
- It deletes every return the file lacks, for every matched stock. A wholly empty column stops the
  run; a partly empty one fails the tenor-coverage gate above 5% lost. Never use the `Analytics/`
  universe file here, and never pass `--allow-coverage-drop` without the owner.

**merge_expense_exitload.js**
- It joins by exact name, so it must run after `rename_schemes.js`, and after every bake (the bake writes the total ratio).
- The month-end (`EXR_`) workbook (Nov-2026: `Updated Expense Ratio Sheet.xlsx`, sheet named after its first fund, title rows above
  the header) needs `--ratio base|total` and `--month-end`; there is no silent default. The old layout without `--ratio` writes the
  total exactly as before (the rehearsal stays identical). With `--ratio` a blank ratio is skipped, never replaced by the other one.
- With `--ratio` it skips and lists, never writes: rows of another month-end, conflicting duplicates, records a sibling rebuilds on
  load (GIFT City, Offshore and SIF classes, and any record a sibling removes when the page and its siblings are run in a vm), a
  Direct figure with no DIRECT_PERF key, and a BER above 3%. A BER above 3% is written only with `--accept-high "<Scheme Name>"`
  after the owner agrees. Read the `mixed basis` line: those records keep a figure not from this file (KNOWN_ISSUES C151).
- The gate that matters is `GATE source rows joined to MASTER`. The `Aditya Birla SL Large Cap`
  sample line is skipped if that fund is absent.

**merge_sif_monitor.js**
- Give it the **Regular** file. The desk also sends a Direct file with the same scheme names; the tool stops on Direct plan rows.
- `--nav-date` is the NAV date in the sheet, not the as-on label and not the day the file was made (November 2026: 2026-11-30, although
  the sheet also shows 1-Dec). From one year after launch the since-inception figure becomes a yearly rate on that date (D123).
- `--as-on` is required and must equal the date `parseSif` stamps, or the run fails. It does not
  check the month in the file name, so type the date carefully.
- The ±300% gate cannot catch a missed ÷100, so spot-check returns between −1% and +1% against the
  workbook. Appended schemes have no AMC prefix and no IRR band.

**merge_fund_managers.js**
- Run it after `bake_month.js`.
- A scheme whose latest To Date is more than 90 days older than the file's latest keeps its
  current value.

**datapack_risk_workbook.js** (step 10a, D136)
- Extract the pack zip into a NEW empty folder outside the repository (PowerShell `Expand-Archive`); the tool refuses
  a `.zip`, the repository root and any folder that git does not ignore. It reads the pack, never runs anything from it.
- Run it after the renames (step 1): it keys the workbook by the page's current RISK_MATRIX keys.
- A backfill pack holds several cycles: give `--cycle`. A provisional pack is refused, except with the OWNER-ONLY
  `--accept-provisional-stock-prices` (D138): it passes only when the sole blocking failure, in the manifest, in
  `VALIDATION_FAILED.md` and in `VALIDATION_REPORT.md`'s "## Blocking (1)" (both files hash-checked), is the
  `stock_prices_month_end.json` 95% rule. Its use prints an OWNER OVERRIDE line, is named in the workbook's methodology
  row and makes the refresh High risk. On a final pack it has no effect.
- `definitions.json` of exporter 1.2.2 is wrapped (`records`); the tripwires read the records only when the wrapper's
  contract and cycle equal the pack's.
- Mapping (fixed, no scaling): Beta, SD, Sharpe, Sortino (the pack's form, D92), Info Ratio, Down Capture as published;
  Correlation = sign(Beta) x sqrt(R-squared); Alpha = Jensen from the 3Y fund and benchmark returns and Beta at 4.5%,
  TRI benchmarks only; 3Y Rolling = the "3-year windows over 5 years" average. 2 decimals (Down Capture 1).
- Pins (`risk_pack` in `tools/data/pins.json`, key -> the pack's scheme code) only with the owner's yes; the tool
  stops if a pinned key is not a current RISK_MATRIX key or its code is not exactly one pack row.
- A spelling it cannot match is listed with proposals (same inception date, shared words); it is never applied.

**merge_risk_matrix.js**
- The workbook uses names from before the renames, and joins through `prev_name`. Step 1 must
  therefore be applied first. (A workbook from `datapack_risk_workbook.js` carries the current keys: every row joins exact.)
- `--accept-metrics-drop <N>` is OWNER-ONLY (D93, D136): use it only after the owner has read the lost list, with N =
  the count the dry run prints; any other N leaves the gate failing. Using it in a later refresh makes that refresh
  High risk.
- It carries the Data Flags as `fl` (`split`, `lowcorr`); the page marks those funds (D74). Read the
  `reliability` line: a big change in the counts means the sheet's wording changed.
- The matrix and its date are written together or not at all.

**update_market_slides.js**
- Only `EXTRA_SLIDES.market` and `EXTRA_SLIDES.marketDeck` change; every other byte of `site/Centricity_ExtraSlides.js` is kept.
- `--deck` stores the desk's slides (D135): the chart data become new small workbooks of the plotted values (never the
  desk's working books); the manifest keeps the deck's SHA-256, not its name. The output is deterministic (the
  rehearsal case `slides` rebuilds it byte for byte). Without `--deck` a stored `marketDeck` is removed.
- A change in the slide count is only flagged, so confirm it.

**update_closing_slides.js**
- It accepts only `disclaimer.png` (a PNG) and `thankyou.jpg` (a JPEG), both 2001×1125.

**merge_pms_performance.js**
- Every `repin` entry in `tools/data/pins.json` must be in the alias map and point to a scheme in
  *this* file, or the run exits 1. When the vendor renames a scheme, edit that entry (the same entry
  serves `pin_pms_alias.js` when it is also marked `pin`). Pins are never guessed (a D61 stop).
- `pms` is replaced wholesale. A MASTER fund whose performance the file does not carry (the four Reckoner-only keys, C57) stops
  the run by name, without an override flag. A row entered by hand (`pms_hand_rows` in `tools/data/pins.json`) is carried over
  UNCHANGED with a `WARN`: update its figures by hand in the same month, or an older month stands under the new date. Schemes that no MASTER fund uses are not checked: compare `pms N -> M` yourself.
- The exit-load parser reads a year digit only when it stands alone (since PR #10). The file has
  not been seen since (B1), so read the `exit_load` changes on the next run.

**pin_pms_alias.js**
- Apply step 12 first. One bad pin blocks every pin.
- The `pms_alias` key `'Karma Capital Wealth Builder '` ends with a space on purpose; it is listed in
  `trailing_space`, and the tools refuse to run if it is lost.

**merge_reckoner.js**
- A join failure (the deck still lists a fund under a spelling `resolve()` cannot place) drops its
  Select entry and puts the deck name under `DECK NAMES WITH NO MASTER MATCH`; in Sep-2026 it took
  the list from 178 to 160. The tool refuses when a dropped entry's category also holds an
  unmatched deck name, when more than 5% of the list drops, when a category is emptied (D71), or
  when a dropped entry is still listed under a deck heading `GRID` does not map (D76).
- `--accept-drops <n>` waives only the 5% and emptied-category gates, and only when the run drops
  exactly n: use it after the owner has read the DROPPED list. The mirror gate is never waived; fix
  it with a `reckoner` pin in `tools/data/pins.json`, `add_reckoner_funds.js`, or a `NO_MASTER_NOTE`
  entry (exact deck name) for a fund the owner has decided not to add. The unmapped-heading gate is
  never waived either: map the heading in `GRID` (`:63`).
- Both gates pair names heuristically. Still read DROPPED against `DECK NAMES WITH NO MASTER MATCH`
  yourself: a renamed fund filed under a different heading can pass. The tool does not check that
  the deck is newer than the live Select list.
- `NARRATIVE` (`:110`) is hand-copied from the deck's index slides 2–4 and must be re-read every
  month. Since October 2026 it also carries the owner's keep list (D102): Select entries the deck no
  longer lists but the owner keeps; they block those drops every month until removed. The October 2026 run
  did not refresh the rest of `NARRATIVE` from the deck's index (owner's waiver, D104). The trailing spaces in `'DEBT AIF '` and `'Unlisted Equity '` are deliberate.

**merge_aif_performance.js**
- No as-on date is stored for AIF anywhere. Read it off the slide and record it in
  `docs/update-log/<YYYY-MM>_<Mon-YYYY>.md`.
- It reads the slides in deck order. A layout change fails the run; use
  `--allow-layout-change` only after checking the slides. If the issue was the benchmark grid or its
  count, the stored benchmarks are kept. Never run it at the same time as `merge_pms_performance.js`,
  because both rewrite PMS_PERFORMANCE.
- It stores the launch day the deck prints (C125). A cell without a day gives the first of the month, unless a day of that month is stored.
- It rebuilds the `aif` block from the deck grid only. A fund the deck leaves out loses its row, so the
  coverage gate lists it by name and fails; `--accept-missing <n>` (owner only) accepts exactly n. A row
  from another source (October 2026: Karma Capital Jasmine Fund from its factsheet) is written afterwards,
  and the next run drops it again unless the deck lists the fund. It never sets `DATA_DATES.pms`.

**merge_pms_aif_analytics.js**
- It never writes `DATA_DATES.analytics` (the MF analytics label; D70). `--as-on` is still
  required: it is printed for the update log, since no page label shows the look-through date.
- It also writes `var EQ` in the June sibling. Schemes that are absent keep their old look-through
  and are listed as stale. The desk re-issues this file mid-cycle, so re-check the scheme count.

**add_reckoner_funds.js**
- Its data lives in the code. The `ADD` list (`:57`) carries slide numbers from the Aug-2026 deck;
  the slide of a fund not yet in MASTER must name that fund, or the run refuses. Adding a fund from
  a newer deck means updating its slide in `ADD` (a reviewed change). Since the October 2026 run all eight
  funds are in MASTER and are skipped before the slide check.
- `irr: { low, high, src }` on an entry replaces the peer band before the 1Y/3Y/5Y mid-point is set. The peer
  band reads MASTER's stored irr_low/irr_high, which the IRR sibling overrides at page load for some peers.
- `--pms` is ignored. The PMS figures come from the PMS_PERFORMANCE already in the page, so apply
  step 12 first. A GIFT City fund goes back into `NEW_GIFT` only while the deck still names it.

**merge_bond_list.js**
- `--desk` is required: it names the desk whose rows are replaced and the `(<desk>)` suffix on each
  name. The June-2026 workbook has both desks, OneDigital first. With `--desk` alone the tool takes
  the one tab named for that desk; it refuses a workbook where that is ambiguous (pass `--sheet`),
  and a tab named for the other desk. Confirm with the owner which sheet is which desk anyway.
- The `CHECK … already listed under <other desk>` line never fails. In the June-2026 file the two
  sheets hold the same 14 bonds; applying the Invictus sheet would replace today's 36 Invictus
  bonds, which came from the newer 06-Aug-2026 list.

**merge_analytics.js**
- One `DATA_DATES.analytics` label covers all three classes, so re-baking one class re-dates the
  other two.
- Follow it with steps 3 and 4.

**rebuild_directperf.js**
- It replaces DIRECT_PERF in full with the same builder as step 2. The page's Section 7 Direct
  uploader is a different parser (`KNOWN_ISSUES.md` A7). Prefer step 2 in the normal cycle.

**fold_duplicate_names.js, fold_index_funds.js, split_sif_add_mld.js**
- All three are already applied and are no-ops today. `split_sif_add_mld.js` never overwrites an
  existing MLD record. A stray "Index Fund" that a sibling brings back is reported by
  `fold_index_funds.js`; fix it in that sibling.

**verify_page.js**
- It defaults to `site/`. It hides only the CDN globals' exact "is not defined" errors, so a real
  ReferenceError counts. Its `BASELINE` only catches a block that lost more than 5%: compare the counts with
  `docs/PROJECT_STATE.md` yourself, and load the page in the browser as well.

**lib/ and data/**
- `blocklib` refuses a prefix that has two literal assignments. Never add code containing
  `window.MASTER = {` or `window.MASTER = [` anywhere in the page.
- `reck_parse.js` run as a command overwrites its second argument (a `.json` file) without asking.
- `data/pins.json` is data: edit it only with the owner, and never trim or re-space a name.
