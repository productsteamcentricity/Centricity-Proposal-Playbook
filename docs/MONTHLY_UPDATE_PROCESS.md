# Monthly update process

How the dashboard's data is refreshed every month: who does what, which files are needed, and the
exact procedure. Part A is for the owner. Part B is the operator procedure Claude follows (started by
the owner with the `/monthly-update` skill, `.claude/skills/monthly-update/SKILL.md`).

---

## Part A — For the owner

### The whole process in one picture

```
 Desk / vendors ──► YOU drop files into ──► monthly-updates/00_INBOX/
                                                   │
                     YOU type in Claude Code:  /monthly-update October 2026
                                                   │
 CLAUDE: check files ─► back up ─► run each tool (dry-run, read checks, apply) ─► verify
         ─► document ─► publish to GitHub ─► confirm the live site ─► report to you
                                                   │
 YOU: answer any question Claude asked; 2-minute spot check of the live dashboard
```

### Your responsibilities

| # | What | When |
|---|---|---|
| 0 | **One-time:** right-click the project folder → OneDrive → *Always keep on this device* (the tools read large files; online-only placeholders break them). | Once |
| 1 | **Collect the source files** listed below from the desk / vendors. | After month-end, as they arrive |
| 2 | **Save them into `monthly-updates/00_INBOX/`** exactly as received (no renaming or sorting). | Same day |
| 3 | **Start the update**: open Claude Code on the project folder (the one containing `README.md`, `site/` and `monthly-updates/`) and type `/monthly-update <Month YYYY>`, naming the month the data is *as on* (end-October data → `October 2026`). Type it with the leading `/`. You can run it on a partial set: missing areas keep their previous dates. | When the files are in |
| 4 | **Answer judgement calls** if Claude asks. They are always about data identity, e.g. "the Monitor renamed fund X to Y — same fund?", "this PMS no longer matches any performance row — which one is it?", "two files both look like the Expense Ratio — which is final?", "a new fund appeared on one of the Monitor's mixed FoF / ETF sheets — add it, and in which category?". Expect some on Reckoner runs (new, dropped or renamed PMS/AIF funds). Claude never guesses these. Nothing is published while a question is open, and the live dashboard stays as it was. If you need to check with the desk, say so; when you have the answer, type `/monthly-update <same month>` and say "resume". | During the run |
| 5 | **Spot-check the live dashboard** after Claude reports it is published: open the link, check the footer date, build a small proposal, download the PowerPoint and Excel, glance at them. Tell Claude if anything looks wrong. | ~2 minutes |
| 6 | **Periodic lists** (P1–P5 below): when the desk changes one, drop it in the inbox and tell Claude what changed. It can go with the next run or on its own (`/monthly-update <latest data month>`). Claude confirms the changes with you before applying. | Occasionally |

That is all. You never need to run commands, use git, or edit files in `site/` or `tools/`.
Optional precaution: pause OneDrive syncing (tray icon → Pause syncing → 2 hours) while a run is in
progress, and resume it after Claude reports.

Step 0 above is the TASK-017 action. What must be true before a refresh can start, and the ban on
`git checkout`, `git switch`, `git merge` and `git pull` in this folder, are in CLAUDE.md "Project control";
Claude checks them (B1).

### When to run — two runs most months

Both runs are named for the **data** month (the month-end the figures are as on).

| Run | Start it when | Usually | For end-October data type |
|---|---|---|---|
| 1. MF cycle | files 1–13 are in the inbox | 13th–17th of the next month | `/monthly-update October 2026` |
| 2. Reckoner cycle | files 14–16 are in the inbox | 20th–28th of the next month | `/monthly-update October 2026` (even though the deck is titled "November 2026") |

If you type the wrong month, Claude sees that the dates inside the files disagree and asks you.
(At handover: Aug-2026 data was applied on 17-Sep and Sep-2026 data on 13-Oct; the Reckoner runs were
on 20-Aug and 28-Sep.)

### Late or corrected files

- **Re-issued before the run:** replace the old copy in the inbox and tell Claude "<file> was re-issued".
- **Re-issued after the run, or arriving late:** drop it in the inbox and run
  `/monthly-update <same month>` again, saying what it is. Only that area is updated.

### Files Claude needs from you

**Every month (the "MF cycle")**

| # | File (typical name) | What it updates on the dashboard |
|---|---|---|
| 1 | `Daily MF Monitor_<date>.xlsx` (Regular plans) | Returns, AUM and launches for ~2,000 funds; scheme renames |
| 2 | `Daily MF Monitor_Direct_<date>.xlsx` | The Regular/Direct toggle |
| 3–5 | `Equity Analytics_…`, `Hybrid Analytics_…`, `Debt Analytics_…` (.xlsx) | Holdings, sectors, market-cap split, credit ratings, issuers |
| 6 | `Listed Direct Equity_<Month>.xlsx` — the company list with sector and market-cap bucket (no returns) | Listed stocks universe |
| 7 | Nothing: Claude calculates the 3M…5Y returns itself (step 6a, since November 2026, D125). A vendor file `Listed Direct Equity_<date>.xlsx` (with ISINs) still works and is the check | Listed stock returns |
| 8 | `Expense Ratio_<Month>.xlsx` | Expense ratios |
| 9 | `Exit Load_<Month>.xlsx` | Exit loads |
| 10 | `SIF Monitor_<date>.xlsx` (Regular plans), and the Direct-plan SIF file when the desk sends it | SIF returns, Regular and Direct |
| 11 | `Fund Manager Data_<date>.xlsx` | Fund manager names |
| 12 | The MF Screener data pack: you share it, **the desk does not send it** (see below) | Portfolio Matrix (Beta, Sharpe, Sortino, …) |
| 13 | `Monthly Outlook Pagers_<Month>.pptx` — **the final issue** | The Market Update slides in every exported PowerPoint |
| 17 (opt.) | `NAV Data as on <date>.xlsx` — **not sent by the desk** (see below) | Alternative way to compute the risk matrix |

#12 and #17 were made in-house by the outgoing owner with a PowerShell + C# toolchain; nobody sends them.
Since 17-Dec-2026 (D86, D136) Claude makes the #12 risk-ratio workbook from the MF Screener data pack that
you share (steps 10a and 10b). Without a new pack the Portfolio Matrix keeps its date. Do not ask the desk
for either file.

**When the monthly Reckoner is released (the "Reckoner cycle"; the deck is titled one month ahead of
its data)**

The Investment Reckoner is the main source of the monthly update (D121): read the one-pager of every fund, not only the tables, and suggest useful improvements to the owner.

| # | File | What it updates |
|---|---|---|
| 14 | `PMS_Scheme_Performance_<Month Year>.xlsx` | PMS returns |
| 15 | `Monthly Investment Reckoner - <Month Year>.pptx` | Centricity Select picks and rationales, AIF returns |
| 16 | `PMS & AIF Analytics <Month Year>.xlsx` (when available) | PMS/AIF holdings look-through |

**Only when the desk changes them**: P1 `Bond List_<date>.xlsx` (say which sheet is Invictus and which
is OneDigital), P2 `Gift City Master List.xlsx`, P3 `SIF Master List_<Month>.xlsx`,
P4 `Exit Load & Expected IRR Return Range.xlsx`, P5 `Topic Slides, Disclaimer & Thank You Slide.pptx`.

The detailed specification of each file (sheets, columns, how Claude recognises it, known traps) is
in [`INPUT_FILES.md`](INPUT_FILES.md).

### What you get back

- A short report: what was updated (with the "as on" date of each area), what was missing and
  therefore still shows the previous date, anything that needs your decision, the pull-request
  link and the live link.
- The live dashboard updated within a few minutes of publishing:
  https://productsteamcentricity.github.io/Centricity-Proposal-Playbook/
- A permanent record on GitHub: `docs/update-log/<YYYY-MM>_<Mon-YYYY>.md` lists every input file
  (name, as-on date, fingerprint), every check that ran, and every number that changed and why.

### Publishing rule (owner decision, 16-Oct-2026)

Claude publishes automatically when **every** automated and manual check passes and no judgement
call is open (`DECISIONS.md` D61). A missing input is not a reason to stop (that area keeps its date
and the report says so); an input that cannot be identified, competes with another file, is older
than the live data or belongs to another month is. To pause auto-publishing for a month, just say so
when you start the run.

### Claude's responsibilities

Everything else: identifying and dating each file, flagging missing or stale ones, backups, running
every tool in the right order with dry-runs first, reading every safety gate, rendering the market
slides in PowerPoint, verifying the result (counts, page, exports), an independent review of the changes
by a second Claude agent (the Guardian) before anything is published, the financial spot-checks,
writing the update log and keeping all documentation current, git, GitHub, the pull request,
publishing, confirming the live site serves exactly the new files, archiving the inbox, and
reporting to you. Detail in Part B.

---

## Part B — Operator procedure (Claude)

Run from your own worktree root (B1). Every tool is dry-run unless `--apply` is passed; read the whole
output and every `GATE` line before applying. Claude Code's shells do not keep variables between
calls: set `M` in the same command as each tool call. `<MAIN>` is the main checkout: the first entry of
`git worktree list` (in the main checkout itself, the current folder). What lives only there is addressed
by ABSOLUTE path: `<M>` means `<MAIN>/monthly-updates/<YYYY-MM_Mon-YYYY>` (e.g.
`<MAIN>/monthly-updates/2026-10_Oct-2026`), the inbox is `<MAIN>/monthly-updates/00_INBOX/` and backups go
to `<MAIN>/backups/`. A worktree carries only the tracked README placeholders of those folders, so a
relative path would not fail: it would show an empty inbox. Tool details:
[`../tools/README.md`](../tools/README.md). Traps: [`OPERATING_MANUAL.md`](OPERATING_MANUAL.md) →
Traps. Open defects that affect a refresh: [`KNOWN_ISSUES.md`](KNOWN_ISSUES.md) ("Before the next
refresh").

### B0. Resume or second run
Branches: the first run of a data month is `data/<YYYY-MM>`; a later run uses `data/<YYYY-MM>-<n>` (n = 2,
3, ...). A `data/...` branch that is an ancestor of `origin/main` (`git merge-base --is-ancestor <branch>
origin/main` exits 0) is finished: take the next free name. An unfinished one (not an ancestor, or
`<M>/_review/` holds an unfinished run): report where it stopped and continue from there; find its
worktree with `git worktree list` and add one only if none exists (`git worktree add <short path>
<branch>`). In B2, inputs already applied in an earlier run of the same data month are
"applied in run N", not "missing". A correction re-runs only the steps that consume that file (and
their mandatory followers, e.g. steps 3–4 after a bake).

### B1. Preflight
1. Where you are decides what you do. `git rev-parse --git-dir` differs from `git rev-parse --git-common-dir`
   in a worktree and is equal in the main checkout (separate commands: `&&` does not parse in Windows
   PowerShell 5.1).
   - In a worktree (a Moderator-launched OPS chat, or an app chat): `git fetch origin`; `git status --porcelain`
     empty; `git diff --quiet HEAD origin/main -- site tools .github .claude package.json package-lock.json`
     exits 0, else `git merge origin/main`; then `git switch -c <branch>` at the starting commit (B0 names
     the branch; no file changes; a resumed run is already on its branch).
   - In the main checkout: do not run the refresh here. Create a worktree outside OneDrive and outside
     `C:/t/` (B5 empties that folder): `git worktree add "<short path>" -b <branch> origin/main`, and run
     every later command from it. If the session cannot work in the new folder, stop: the Moderator starts
     the refresh as an OPS chat with `use_worktree: true`.
   - No worktree possible: ask the Moderator (FILE_OWNERSHIP_AND_CHANGE_CONTROL.md section 2.2).

   Preconditions: CLAUDE.md "Project control".
2. The refresh owns all six deploy files: its claim must be on `origin/main`
   (`git show origin/main:docs/project-control/ACTIVE_CHANGE_REGISTER.md`; only the Moderator edits it). If
   CHAT_REGISTRY shows no active Moderator, stop and tell the owner.
3. `npm ci` if `node_modules/` is missing (a new worktree has none).
4. `node tools/verify_page.js site` equals "Latest verification" in [`PROJECT_STATE.md`](PROJECT_STATE.md).
   If not, stop: something changed outside the process.
5. No OneDrive sync-conflict copies (`*-<PCNAME>.*`) in `site/` or `.git`.

### B2. Intake (no writes yet)
1. List `<MAIN>/monthly-updates/00_INBOX/` (stop if the path you list is not under `<MAIN>`). For each
   file: identify its role **by content** (sheet names,
   header cells — `INPUT_FILES.md`), read the as-on date **from inside the file** (never infer it
   from the file or folder name: decks are named for the month they ship, and the April-2026 monitor
   was dated 15-May), compute SHA-256.
2. Report a table to the owner: input # → file → as-on → status (present / missing / stale /
   duplicate / unexpected / applied in an earlier run).
3. Stop and ask if: the data month disagrees with the requested month; a file cannot be identified;
   two files compete for one slot; a file's as-on date is older than what is already live. A merely
   absent input is not a stop.

### B3. File, back up, branch
1. Create `<M>/` with `Analytics/` and `_review/`. Move the inbox files in: the two MF Monitors and
   everything else at the top level; the Equity / Hybrid / Debt Analytics workbooks and the Listed
   Direct Equity **universe** list into `Analytics/` (`tools/bake_month.js` and
   `tools/fill_variant_analytics.js` look there). Strip invisible characters from names (e.g. the
   May-2026 soft hyphen) and record the original name in the log. If the month folder already holds a
   file for the same role (a re-issue), keep only the final one in place, move the superseded copy to
   `<M>/_superseded/`, and log both SHA-256s.
   **An analytics workbook sent in parts** (November 2026: `equity1/2/3_30nov26.xlsx`, one sheet each, the same
   24 columns): the tools read exactly one file per class, so first combine the parts with
   `node tools/combine_analytics_parts.js --out "<M>/Analytics/Equity Analytics_<date>.xlsx" <part1> <part2> ...`
   (dry run, read every GATE line, then `--apply`; it refuses a scheme in two parts, a header or title row that
   differs, a part without the "Accord Fintech" disclaimer, and any scheme whose holdings total is outside 30-130%,
   and proves that the page's parser gives the union of the parts). Name a single debt or hybrid file with its stem
   (`Debt Analytics_<date>.xlsx`, `Hybrid Analytics_<date>.xlsx`), then move every original to
   `<M>/_superseded/analytics_parts/` (never delete) so `Analytics/` holds one file per stem. Log the SHA-256 of
   every part and every output. A look-through refresh on its own (a second run, B0) takes the route of the
   October 2026 Run 1: `merge_analytics.js --as-on`, `fill_variant_analytics.js --dir`, `rekey_sif_analytics.js`,
   no bake (the November 2026 Run 2).
2. Copy the six deploy files and `Centricity_OnePagers.js` from your worktree's `site/` to `<MAIN>/backups/<YYYY-MM-DD>_pre-<YYYY-MM>-refresh/`.
3. The branch exists from B1 (named per B0).
4. `node tools/verify_page.js site > "<M>/_review/00_verify_before.txt"`.

### B4. Run the tools (dry-run → read → apply), skipping any whose input is absent

Same numbering as `tools/README.md` §2. Date labels are examples — replace them; only plain labels
are accepted ("31st October 2026"; "31 Oct 2026" for the risk matrix), anything else exits 2.

**Reading a dry run (D72).** Exit 0: every gate passed; still read the whole output (`CHECK`, `WARN`
and count lines never fail a run). **Exit 1: a gate failed — stop and read the `GATE` lines; never
`--apply`** (it would refuse anyway). Exit 2: a usage or input error (unknown flag, bad label, a
missing value, two files for one input, a missing input file or `--html` page) — fix the command or
the folder. Override flags are owner decisions, never Claude's: `--accept-drops <n>` (step 14),
`--allow-coverage-drop` (step 6), `--allow-shrink` (step 4), `--allow-layout-change` and `--accept-missing <n>` (step 15);
in step 14b `--range-monitor`, `--accept-old-house` and `--accept-band-move`, and every edit of `tools/data/debt_ytm_map.json`: each makes the refresh High risk.
`merge_pms_performance.js` (step 12) has no override.

| Step | Command (add `--apply` after a clean dry-run) | Stop and ask when |
|---|---|---|
| 1 | `node tools/rename_schemes.js --monitor "<M>/<Regular monitor>.xlsx"` — **always first** | any `*** AMBIGUOUS`; an `inception`/`category` pairing that is not obviously the same fund; "new to MASTER" near 200 (it also counts refresh-only and filtered rows the bake never adds: Sep-2026 14). The 8 renames pending since Sep-2026 (`PROJECT_STATE.md`) need the owner's answer before this `--apply` |
| 2 | `node tools/bake_month.js --dir "<M>" --as-on "31st October 2026" --nav-date <Regular NAV date> --nav-date-direct <Direct NAV date>` (YYYY-MM-DD, **both required**, each the real NAV date of that file and within 7 days of the as-on date: they set published since-inception figures. Since TASK-120 a NAV date that is not the label's date, or the Friday before a weekend, stops the bake; `--accept-nav-date <date>` only after the owner's answer. Read both CHECK lists, also when the tool ends well: returns cleared because the file is blank, and funds listed without a single return, which keep older figures. Oct-2026, D99: `--nav-date 2026-11-02 --nav-date-direct 2026-10-30`, today with `--accept-nav-date 2026-11-02`; Nov-2026: 2026-11-30 for both) | exit 1 (a FAIL gate) or exit 2 (two files for one input, or a NAV date that is not a real date within 7 days); MASTER count change you cannot explain. Read the `SINCE INCEPTION (D116)` lines (TASK-091B): funds under one year get the absolute return, marked "#" on the page. A FAIL of `since-inception basis and NAV date` means a wrong NAV date or a file that no longer gives a yearly rate. A FAIL of `since-inception plausibility` names a fund whose figure does not fit its other returns: ask the desk; an answer goes into `tools/data/si_checks.json` with its D-number, and **any change to that file makes the refresh High risk**. Read the two `WARN kept …` lists: funds that are not in this file keep their old figure. Read the `YOUNG-FUND RULE` lists (D94, TASK-067): every cleared field is a return for a period longer than the fund's life; a record you cannot explain (not newly launched, not renamed from an older plan) is a stop, and so is any line under `WARN period values this Monitor published and the rule cleared` and any FAIL of the inception or ±300% gates. Read the `refresh-only rows not merged` list every month (C19, D80): a `not in MASTER` row that is not a known pending rename is a new fund on a refresh-only sheet, which is added to MASTER by hand with the owner, never by the bake. Also stop on any `WARN expected Monitor sheet …`, on `GATE fund rows on unrecognised Monitor sheets` failing (the desk added or renamed a sheet: classifying it is a code change, D80), and on a `CHECK MASTER MF/ETF funds on no sheet` count well above last month's (Sep-2026: 42) |
| 3 | `node tools/fill_variant_analytics.js --dir "<M>"` | an `ambiguous … not filled` line (always after a bake) |
| 4 | `node tools/rekey_sif_analytics.js` | a store-size or leftover-key gate fails (always after a bake); `--allow-shrink` only once the owner agrees the fund changed class |
| 5 | `node tools/merge_de_universe.js "<M>/Analytics/Listed Direct Equity_<Month>.xlsx"` | no header row found; a `!` new listing that is a renamed record's `prev_name` |
| 6a | `node tools/fetch_stock_returns.js --as-on 2026-11-30 --nse-list "<M>/EQUITY_L.csv" --nse-list "<M>/SME_EQUITY_L.csv" --work "<M>/_shares" --out "<M>/_shares/returns_2026-11-30.xlsx"` (D125; Windows with Excel, online; it writes only local files. The two lists come from the NSE website, "Securities available for trading", equity and SME. Copy `names_1.csv` and `names_2.csv` of the last `_shares` folder to save the name questions. For the first run in a folder without `bse_names.csv` add `--scan-bse 500000-544999`. **Always add `--proof "<the newest vendor returns file>" --proof-as-on <its date>`**: a return is corrected only where the file differs by a factor and the price series has a one-day break of that size after our past date; a factor without such a break, or a break that nothing explains, gives a dash (C138). It also asks Excel for the one-day breaks of every series, `breaks_*.csv`) | fewer than 95% of the returns within 1 point in the proof, all tenors together (the owner still decides whether the 95% counts returns or shares, D125); more than 15% of the shares would lose their 1Y return; exit 3 only means: run it again |
| 6 | `node tools/merge_direct_equity_returns.js "<returns workbook of 6a>" --blank-missing` (a share without a price gets a dash; for a vendor file leave `--blank-missing` out), then set `DATA_DATES.stocks` in `site/index.html` by hand to that date | top-10 by market cap not all "Large Cap"; a wholly empty return column (never force); the tenor-coverage gate (`--allow-coverage-drop` only with the owner) |
| 7 | `node tools/merge_expense_exitload.js --expense "<M>/<expense workbook>.xlsx" --ratio base --month-end <data month-end, YYYY-MM-DD> --report "<M>/_review/expense_report.tsv"`, then `node tools/merge_expense_exitload.js --exitload "<M>/Exit Load_<Month>.xlsx"` (TASK-103: the base expense ratio, BER, for Regular and Direct, the owner's rule of 15-Dec-2026; Nov-2026: `--month-end 2026-11-30`). **Run it after every bake:** step 2 writes the Monitor's total ratio back into both plans each month. A workbook of the old layout without `--ratio` would write the total | 0 joins; exit 1 at `rows dated <month-end>` (wrong file or date); any BER listed `outside 0-3%` (written only with `--accept-high "<name>"` after the owner agrees); a `mixed basis` count far above Nov-2026 (66 Regular, 69 Direct; C151); `sibling-owned` or `no DIRECT_PERF key` lines you cannot explain |
| 8 | `node tools/merge_sif_monitor.js "<M>/<SIF monitor, Regular plans>.xlsx" --as-on "30th November 2026" --nav-date 2026-11-30` (both dates required; `--nav-date` is the real NAV date of the file. **The Regular file only**: the tool stops on Direct plan rows. When the sheet shows two dates, take the NAV date, not the day the file was made: November 2026 = 30-Nov, not 1-Dec; October 2026 = 2026-11-02) | a FAIL of the source gate (Direct rows, a heading that is not "Absolute", a 1M, 3M or 6M cell that does not fit the launch date: usually the wrong file or the wrong `--nav-date`); read the list of SIFs over one year, which now show a yearly rate (D123): the list may only grow with time; small returns not ÷100 (spot-check values between −1% and +1% against the workbook); if it prints `NEW schemes added`, re-run step 4 afterwards |
| 8b | `node tools/merge_sif_direct.js "<M>/<SIF Direct file>.xlsx" --regular "<M>/<SIF Regular file, all SIFs>.xlsx" --as-on "30th November 2026" --nav-date 2026-11-30` - **after** step 8 (`--as-on` must equal `DATA_DATES.sif`). Band scaled by return, k = 2.5 (D130; `--k` only with a new decision); a Direct row whose Month End is not the NAV date shows a dash (WARN, owner 16-Dec-2026). No Direct file this month: no stop (D61), but run `node tools/merge_sif_direct.js --clear` so Direct mode shows a dash, never last month's figure | a pair outside the band (stop, report; never force), benchmark rows that differ (files of another day), `Regular file = the page` FAIL (run step 8 with the same Regular file first), unmatched or held rows (list them) |
| 9 | `node tools/merge_fund_managers.js "<M>/Fund Manager Data_<date>.xlsx"` — **after** the bake (the bake overwrites `fund_mgr`) | no header row found; many `ambiguous, not written` |
| 10a | `node tools/datapack_risk_workbook.js "<extracted pack folder>" [--cycle <YYYY-MM-DD>] --out "<M>/Fund Risk Ratios & 3Y Rolling - All Funds (as on <dd-Mon-YYYY>).xlsx"` (D136; the owner's data pack, extracted outside the repository; then `--apply`). A PROVISIONAL pack passes only with `--accept-provisional-stock-prices`, OWNER-ONLY (D138): its sole blocking failure must be the `stock_prices_month_end.json` 95% rule; using it makes the refresh High risk (not routine) and the update log names it | any gate fails (a provisional pack without the owner's flag, a hash, a changed definition or contract, the scale tripwire); a new unmatched key or plan mismatch (proposals are never applied: ask the owner, a pin needs the owner's yes); coverage moves more than 10% from last month |
| 10b | `node tools/merge_risk_matrix.js "<M>/Fund Risk Ratios & 3Y Rolling - All Funds (as on <dd-Mon-YYYY>).xlsx" --as-on "<d Mon YYYY>"` (D137: the page shows the ratios only when this as-on differs from `window.RISK_MATRIX_WITHHELD`; a newer pack shows the tab, the slide and the header date again, a pack of the withheld date stays hidden) | ambiguous joins; counts shrink: the metrics gate stops when funds lose their Beta. `--accept-metrics-drop <N>` is OWNER-ONLY: only after the owner has read the lost list (the review TSV of 10a), N = the count printed; using it makes the refresh High risk (not routine) |
| 11 | Market slides: render (B5), then `node tools/update_market_slides.js --slides "C:/t/q82" --deck "<M>/<desk deck>.pptx"`, then `tools/dev/compare_market.ps1` on an exported full deck (B5 step 5) | dimension/size gate fails; the deck refused (exit 1: SmartArt, placeholders, animations, links, a picture background...); the comparison exits 1. Either way: `--slides` only, the month ships pictures |
| 12 | `node tools/merge_pms_performance.js "<M>/<PMS_Scheme_Performance….xlsx>" --as-on "31st October 2026" --html site/index.html` | a `repin` key missing from the new file (vendor rename: the owner confirms the new key, then edit `tools/data/pins.json`); `pms N -> M` falls for no reason |
| 13 | `node tools/pin_pms_alias.js --html site/index.html` (after step 12 is applied) | any `*** key not in PMS_PERFORMANCE.pms` (blocks all pins) |
| 14 | `node tools/merge_reckoner.js "<M>/<Monthly Investment Reckoner….pptx>" --html site/index.html` | a drop gate fails: a DROPPED fund whose category also lists an unmatched deck name (a join failure), more than 5% dropped, a category emptied, or a dropped fund still under an unmapped deck heading. Only the 5% and emptied-category gates can be waived, with `--accept-drops <n>` after the owner confirms the DROPPED list; `NARRATIVE` not refreshed from the deck's index slides |
| 14a | `node tools/add_reckoner_funds.js "<M>/<Monthly Investment Reckoner….pptx>" --html site/index.html` — only if step 14 lists deck funds with no MASTER record | always confirm with the owner: this changes the universe |
| 14b | `node tools/debt_ytm_bands.js --monitor "<M>/<Regular monitor>.xlsx" --as-on "30th November 2026" --nav-date 2026-11-30 --ytm-as-on "31st October 2026" --prev-site "<backup of site/ from before this month's bake>" --prev-monitor "<last month's Regular monitor>.xlsx" --prev-monitor "<the one before>.xlsx" --direct-monitor "<Direct monitor file>.xlsx"` (the last flag only when `tools/data/debt_ytm_map.json` holds a `direct` entry) — in the MF cycle **always**, after every step that adds, removes, renames or reclassifies a debt fund or bakes again; in the Reckoner cycle only if a debt fund changed; run it after the launches are added and after the last bake. See "Debt mutual fund ranges" below | any check A to S stops (exit 1): the whole list is a stop for the owner, and an answer is recorded with a decision number; every category's old and new range and every move above 0.50 go into the PR body, the update log and the report |
| 15 | `node tools/merge_aif_performance.js "<M>/<Monthly Investment Reckoner….pptx>"` | MASTER-coverage gate fails: it lists, by name, the MASTER AIF funds that would lose their row (`--accept-missing <n>` only after the owner has read the names); the deck-layout gate fails (`--allow-layout-change` only after the slides were checked with the owner) |
| 15a | **By hand, no tool** (3-Dec-2026, TASK-093): in the new deck re-read the 8 `track` records (November 2026 deck: slide 49 PIPE, 102 DSP, 105 Alchemy, 106 Motilal Oswal, 109 Abans, 103 JioBlackRock, 104 Aditya Birla; Edelweiss Greater China Fund: October 2026 Offshore deck, slide 65), the two desk exit loads (slide 41 TCG, 74 Neo), the four funds whose own printed returns stand in the proposal and the totals with a dated label (74 Neo Yield Enhancer before fees, 76 Sundaram F.I.R.S.T. and 97 Inquant not confirmed as after fees, 79 Northern Arc after fees; the label stops the vendor file for them, so nothing else refreshes them), the four hand-kept lists in the page code (`H.BEFORE_PERF_FEE`, `H.CLOSED_FUNDS`, `H.RESTRICTED_INTL`, `H.FOCUSED_LIST`), the minimums (`H.MIN_BY_NAME`, the SIF rule) and the 44 Select cards (C110). Changed figures go in with their new date in `ret_note`, through `blocklib`; GIFT City records in `NEW_GIFT` **and** MASTER. If a slide is gone, the record stays with its old date. A `track` record with a since-inception figure always says `si_abs` true (absolute, shown with "#") or false (a yearly rate); `absolute_si.test.js` fails without it. Store rules: OPERATING_MANUAL, "Hand-kept fund terms and records" | an exit load, lock-in or liquidity word in the deck differs from the page; a record changes its basis (currency, fees, whose record); `npm test` (`fund_terms.test.js`, `status_notes.test.js`) names a fund |
| 15b | **By hand, no tool, in every refresh that moves the PMS date** (D122, D145: skipped in December 2026, so four PMS stood under 30-Nov with their October returns): look up on the APMI website the month-end returns of the PMS that are not in the Reckoner (today ICICI Prudential Contra, AlfAccurate IOP, Julius Baer Premier Focused, Abakkus Diversified Alpha, and Nippon REITs & InvITs Income Portfolio: on APMI "REITs and InvITs Income Portfolio", Multi Asset, discretionary, https://www.apmiindia.org/apmi/IaInsight.htm?IAID=2347), only those; name APMI as the source in the update log; write MASTER and `PMS_PERFORMANCE.pms` together; a changed PMS/AIF range or exit load also goes into `site/Centricity_PMS_AIF_Terms.js` (`sif_direct.test.js` compares them); match strategy names by hand and report an unclear match, never guess; wait until the manager has reported the data month-end. The page names APMI under the PMS performance table from the list `H.APMI_SOURCED` in `site/index.html` (exact MASTER names): add a fund whose returns now come from APMI, take out a fund the Reckoner now covers | a month-end that is not the data month-end; an unclear match; a fund the Reckoner now covers (the Reckoner wins) |
| 15c | `node tools/build_onepagers.js --deck "<M>/<Monthly Investment Reckoner….pptx>" --month "<Month YYYY>"` (D146) | GATE FAILED: a one-pager title that is not in `tools/onepagers_map.json`, a mapped name that is not in MASTER, two slides for one fund. Read "no one-pager this month" and the lists of funds without one: add a new title to the map only when the fund is certain (launch date, AUM, exit load), else ask the owner. After `--apply` render a deck and compare some pages with the Reckoner |
| 16 | `node tools/merge_pms_aif_analytics.js "<M>/<PMS & AIF Analytics….xlsx>" --as-on "31st October 2026"` | a failed gate (totals, or `MASTER PMS/AIF with look-through` falling); a scheme listed under `no MASTER instrument`; two sheets qualify (pass `--sheet`). Record the printed `look-through as on` date in the update log: the tool leaves `DATA_DATES.analytics` alone (D70) |
| 17 | `node tools/verify_page.js site` | exit 1, or see B6 |

**Debt mutual fund ranges and `DATA_DATES.debtYtm` (step 14b; D117, D118, D121).** The debt mutual funds' indicative ranges are their
category average YTM, rounded half-up to 0.25, plus and minus 0.25; `tools/debt_ytm_bands.js` sets them and, in the same run, the
footnote's date `DATA_DATES.debtYtm`. `--ytm-as-on` is the only source of that date: the date above the AUM column of the debt sheets.
A run without step 14b leaves both alone, which is truthful. The method and its 17 settings are approved (D124). The set of funds is `H.isDebtMutualFund` (the page's single gate; see
OPERATING_MANUAL "Return-basis notes"). `--apply` refuses a page in a repository when a setting has no decision number.

| Run | 14b? | `--prev-site` | `--prev-monitor` (twice) | `--range-monitor` |
|---|---|---|---|---|
| Run 1, the MF cycle | always | the backup from before the bake | last month's file, then the one before | only after a skip with the same heading |
| Run 2, the Reckoner | only if it changed a debt fund | the same as run 1 | the same two | the same as run 1 |
| After a skipped month, headings one month apart | always | as run 1 | last month's file (the one that was baked), then the one before | no: refused |
| No usable monitor (a check stops) | no; ask the desk for another export first, then the owner | | | |

- **Keep the Regular monitors of the last two months** in their month folders. A replaced export goes to `_superseded/`.
- **One month's answer about fund houses that did not update** is the part `oneMonth` of `tools/data/debt_ytm_map.json` (November 2026: Canara Robeco from
  the Direct monitor, given with `--direct-monitor`, Shriram left out; D121). It counts only for the YTM date it names; set it back to `null` in the next refresh.
- **High risk:** any stop, any override, any edit of the settings file, and the first real run in November 2026.
- **December 2026:** check H stops for the five funds whose target month is December 2026, unless the owner has decided on them before.
- The update log records the sha256 of every input and of the workbook the owner said yes to; the table of the `--apply` run must equal it.
- **To the desk, every month:** "In the first three working days of every month, please export the Regular and Direct MF Monitors 'as on' the last day of the month just ended, check that the date above the AUM column on the debt sheets is the end of the month before that (for the 31 December file it must read 30 November), and send us that export without replacing it with a later one."

Periodic inputs (P1–P5) follow the "Periodic" section of `tools/README.md` and always need the
owner's confirmation of what changed. A Bond List run names its desk (`--desk Invictus` or
`--desk OneDigital`); the tool refuses a workbook where the sheet for that desk is ambiguous.

### B5. Market Update slides (PowerPoint on this machine)
Before step 1 empties C:/t/, check that `git worktree list` shows no worktree under C:/t/ (CLAUDE.md "Never"
bans deleting a worktree). The deck is read from `<M>` by absolute path.
The decks are native shapes, so they must be rendered (script in `tools/README.md` §4):
1. Empty `C:\t\` first (stale `slideN.jpg` files would be baked). Open a copy of the deck via
   PowerPoint COM; delete every picture narrower than 400 pt (baked-in logos — the dashboard stamps
   its own) and any slide-number placeholders.
2. Export each slide at **2001 × 1125** to `C:\t\` (`Slide.Export` fails on long paths).
3. Re-encode into `C:\t\q82\` at JPEG quality 82; eyeball the densest slide.
4. Dry-run `update_market_slides.js --slides "C:/t/q82" --deck "<M>/<desk deck>.pptx"`, read the gates, what was
   removed (corner logo, slide numbers, hidden or off-slide shapes), the desk layout/master shapes not carried and
   every alt text it prints (it travels with the deck), then apply (D135: the full deck carries the desk's slides as
   editable slides, the pictures stay as the fallback). If the tool refuses the deck (exit 1) or the native slides
   are not wanted this month, run with `--slides` only: it removes the stored native slides (a loud WARN) and the
   deck carries pictures.
5. With `--deck`: serve the page, download the full deck (any 100% selection), copy it to a short path and run
   `powershell -File tools\dev\compare_market.ps1 -Deck <deck> -Pictures C:\t\q82` (the native slides against the
   pictures, outside the logo box). Exit 1 = a slide differs beyond the threshold: rerun step 4 with `--slides` only.
   Then open the deck in PowerPoint and edit one text box and one chart's data by hand.

### B6. Verify
1. `node tools/verify_page.js site > "<M>/_review/99_verify_after.txt"`. Hard failures: missing
   sibling, duplicate MASTER names > 0, file not ending `</html>`, script errors > 0, Centricity Select
   keys in MASTER ≠ total. Explain every other moved count (launches, renames, closures).
2. Ask the `financial-data-reviewer` agent to trace 5–10 records across asset classes back to their
   workbook cells (returns, expense, ratios, ratings) and to check scales.
3. Run the `verify-dashboard` skill (browser: clean console, `Universe — N instruments.`, footer
   dates, core flow, Excel 13 sheets, PPT with logo on every slide, allocation round-trip, all nine
   tabs, credit rating = 100%). Run it against a preview served from YOUR worktree, not the main checkout's:
   `node <worktree>/.claude/serve.js` (set `PORT` if 8080 is busy). Do not use `preview_start playbook` from
   a session rooted in the main checkout: `.claude/launch.json` runs the relative `.claude/serve.js`, which
   serves that checkout's older page. Prove it is your page: the server's first line prints your worktree's
   `site/` path, and the MASTER count and `DATA_DATES` it shows equal `99_verify_after.txt`. Save exports
   under `<M>/_review/`, never in a tracked folder.

### B7. Document (same branch)
- `docs/update-log/<YYYY-MM>_<Mon-YYYY>.md` from the template in `docs/update-log/README.md`: inputs
  (file, role, as-on, SHA-256), steps with gate outcomes, verify before/after with the reason for each
  delta, owner decisions, issues found. Never copy workbook row values into it.
- `docs/PROJECT_STATE.md` (as-on per domain, latest verification block, next due), `CHANGELOG.md`,
  headline numbers in `CLAUDE.md`, and `docs/KNOWN_ISSUES.md` for anything new.

### B8. Publish
1. Stage explicitly: the changed `site/` files (all six if any sibling changed), `docs/…`,
   `CHANGELOG.md`, `CLAUDE.md`. `git status` must show nothing from `monthly-updates/`, `backups/`,
   `handover-archive/`, and no `.xlsx/.pptx/.zip/.bak*`.
2. Commit `Data refresh: <Month YYYY> (as on <date>)`, push, then
   `gh pr create --base main --title "Data refresh: <Month YYYY> (as on <date>)" --body-file <summary.md>`
   (summary + verify before/after; `gh` is non-interactive here, so title and body must be given).
3. Wait for the `verify` check (`gh pr checks <PR> --watch`).
4. **Gate B.** Run the `integration-guardian` agent, mode DIFF REVIEW. Pass it `git diff --name-status origin/main...HEAD`,
   the `<M>/_review` outputs, base and head SHAs and the time of your last `git fetch origin`, never a
   summary. Record the verdict, the conditions and the head SHA the Guardian reviewed in the PR body (no
   workbook values). Adding that record to the update log is the only commit allowed after Gate B (check:
   `git diff --name-only <reviewed-sha> HEAD` lists only that file). Any other new commit,
   `gh pr update-branch` or a merge makes a new head: re-run CI and Gate B.
   GO, or GO WITH CONDITIONS that you have met, clears it. A STOP verdict or an unmet condition counts as a
   failed check under D61: stop before merging and ask the owner. A Gate B run by you is weaker than one run
   by the Moderator: you review your own work.
5. Confirm the PR head contains `origin/main` (`gh pr view <PR> --json mergeStateStatus`); if
   `gh pr update-branch <PR>` or a merge is needed, that is a new head: re-run CI and Gate B. If every check is
   green, Gate B is clear and no judgement call is open, merge (D61):
   `gh pr merge <PR> --merge --match-head-commit <head-sha>`, with `<head-sha>` from
   `gh pr view <PR> --json headRefOid -q .headRefOid` (no `--delete-branch` until the owner decides
   DEC-OPEN-22). Otherwise stop and ask.
6. Watch the Pages run:
   `gh run watch "$(gh run list --workflow pages.yml --branch main --limit 1 --json databaseId -q '.[0].databaseId')" --exit-status`.
   The job `publish` retries `deploy-pages` once by itself when it fails (KNOWN_ISSUES C140, D126). If it
   still fails with "No artifacts named github-pages were found", run
   `gh run rerun <run-id> --failed` and watch again; then download the seven published files from the live URL and compare SHA-256 with `site/`
   (`docs/DEPLOYMENT.md`). Only then report "published", and note the PR, merge commit and live check
   in the PR and in the next run's log.

### B9. Close
The inbox holds only its README. Report to the owner (Part A, "What you get back"). The report also gives
the branch name, the worktree path and the merge SHA, so the Moderator can record them and release the
claim. Advancing local `main` after the merge is Gate D (the Moderator): do not run it yourself unless
`git status --porcelain` in the main checkout is empty.
