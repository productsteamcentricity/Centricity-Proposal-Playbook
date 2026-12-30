# Testing and verification

The project is verified at four levels: parity counts (§1), tool regression — unit tests, dry-run
comparison and the rehearsal harness (§2), browser checks (§3) and CI (§4). The first three were run
for the baseline on 16-Oct-2026 (results in [`REPLICATION_REPORT.md`](REPLICATION_REPORT.md)); the
unit tests and the rehearsal harness date from 16–19-Oct-2026 (PRs #3, #7).

## 1. Parity counts — `tools/verify_page.js` (seconds; run after every change)

```bash
node tools/verify_page.js site
```

Runs every `<script>` of `site/index.html` in document order inside a Node `vm` (CDN scripts skipped,
the five siblings loaded from disk) and prints the true in-browser state. Baseline output
(30-Sep-2026 data):

```
MASTER effective          7682
CENTRICITY_SELECT         178   (keys present in MASTER: 178)
  with rationale          133
  with risk ratios        46
  with details            51
PMS_PERFORMANCE.pms       692
PMS_PERFORMANCE.aif       12
PMS_PERFORMANCE.benchmark 4
PMS_PERF_ALIAS            27   (null pins: 4)
EQUITY_ANALYTICS          1205
RISK_MATRIX               1088
PMS_AIF_TERMS             73
EXTRA_SLIDES              6
DATA_DATES                {"performance":"30th September 2026","analytics":"30th September 2026","pms":"31st August 2026","sif":"30th September 2026","riskMatrix":"30 Sep 2026"}
duplicate MASTER names    0
file ends </html>         yes
MASTER PMS with perf      23 of 27
since inception absolute  36   (PMS/AIF: 4, labelled records: 2, SIF: 30)      <- these four lines: added 3-Dec-2026 (TASK-091B)
  Direct plans            0
  SIFs with a yearly rate 0
  PMS/AIF, basis unknown  1   (a figure, no 1Y and no launch date: Phillip Conservative Credit Portfolio)

script errors (excluding the CDN globals): 0
```

**Hard failures** (also enforced by CI): `MISSING SIBLING`, duplicate names > 0, file not ending
`</html>`, script errors > 0, Select keys in MASTER ≠ total. On any of them the script prints
`*** VERIFY FAILED` and exits 1 (since PR #3). Its error filter hides only the five CDN globals'
exact "X is not defined" messages, so a typo's ReferenceError counts. Every other count may
legitimately move in a refresh, but each move must be explained in the update log; the script
compares no counts (`KNOWN_ISSUES.md` A23), so compare them with `PROJECT_STATE.md` yourself.

The "since inception" lines (TASK-091B, D123) count the figures marked "#" on the page and the SIFs that show a yearly rate. After the
November bake: about 243 MF/ETF more and 168 Direct plans; after the November SIF run 25 SIF marked and 5 yearly.

## 2. Tool regression (run when tools change)

### 2.1 Unit tests (seconds)

```bash
npm test                     # = node tools/test/run.js
```

Runs every `tools/test/*.test.js` file and exits 1 if any fails. Today:

- `blocklib.test.js` (34 checks: locate, atomic writes, the rename retry on `EPERM`/`EBUSY`/`EACCES`
  with a simulated `fs.renameSync` (R6), temp-file clean-up, as-on labels, `setDataDate`, `replaceOnce`);
- `dates.test.js` (10 checks: `isoDay`, `isoDayFromSerial`);
- `parser_refresh_only.test.js` (22 checks, added 19-Oct-2026 with the C19 change, D80; 4 on 3-Dec-2026 for the exit load under "Remark", C98). It tests
  page code: it loads the `REFRESH` block of `site/index.html` in a vm and feeds `parseMfMonitor`
  small synthetic workbooks (no monthly or client data). It covers a refresh-only row refreshing an
  existing record without creating one or changing its class (an unmatched row is reported); a
  mapped sheet winning even when it comes after the refresh-only sheet; a sheet in neither list
  counted and never merged; missing or empty expected sheets listed; `Debt Oriented34` read
  debt-style; and a mapped sheet still creating a new fund. It fails on `main`'s parser from before
  the change.
- `fund_life.test.js` (63 checks, added 18-Nov-2026 with TASK-067, D94 and D103). The young-fund rule of
  `tools/lib/fund_life.js`: the period-start formula (a month-end NAV, 31-Mar minus one month, 29-Feb,
  January crossing the year, the October 2026 NAV 2026-11-02 with `mtd`), an inception equal to the start
  kept (the 1-year boundary), `si` never cleared by this rule (D116; `si_basis.js` settles it), the as-on label to ISO, the +-7-day NAV-date window and idempotence; the rule
  inside `buildDirectPerf` on a small synthetic Direct workbook (fields deleted, two rows collapsing to
  one key, rows disagreeing on inception, missing or text inception, an inception after the NAV date with and without a return,
  the Direct launch date stored only beside a figure of a young plan that differs); and the exit-2 cases of the required `--nav-date` and
  `--nav-date-direct` in `bake_month.js` and of the required `--nav-date` in `rebuild_directperf.js` (dry runs that stop before any workbook).
- `absolute_si.test.js` (133 checks, added 3-Dec-2026 with TASK-091B, D116 and D123; about 1 to 2 minutes). The since-inception figure from
  the monitor to the client: the formulas (365 days, the exact one-year day, three time zones), the basis, NAV date and plausibility gates of the
  bake, the recorded answers (`tools/data/si_checks.json`), DIRECT_PERF with its own launch dates; `parseSif` and `merge_sif_monitor.js` with
  real small workbooks (a Regular file, a Direct file, no date, a corrected launch date, a blank cell, a "CAGR" heading, a second run with the
  same bytes); the two MF uploads; `H.isAbsoluteSi`, `H.toDirect`, `H.perfWeighted` and the PMS rule; the "#" and its notes on screen, in Excel
  (still a number) and in the deck (per table); a `track` record with a since-inception figure always has `si_abs`; the debt-fund exclusions by
  earlier names (C97). 52 one-line breaks were tried on a copy; all 52 are caught. No figure of a month is pinned, and it also passes on a trial of the
  November bake.
- `stock_returns.test.js` (70 checks, added 4-Dec-2026 with TASK-094; the rule of corrections since 6-Dec-2026). Made-up companies and prices; Excel is never started (`--no-fetch`). The share returns:
  dates and month-ends, how old a price may be, which share is which (ISIN, name, BSE or NSE), missed and double-counted actions only with a matching break, the
  patterns of the review of 4-Dec-2026 (a consolidation before the past date, an action after it, a split counted twice, an unexplained break), demergers against a proof
  file, the whole command on files, `--blank-missing` and its 5% gate, and that no local file can land in the repository.
- `debt_ytm_bands.test.js` (104 checks, added 4-Dec-2026 with TASK-091A; about 25 seconds). Made-up funds, fund houses and monitors on the code of the
  real page: the rounding, every setting, each check A to S stopping and passing, the one-month answer (check N), the overrides, every refusal by its own
  reason, a failed write at each file restored, a second run without a change. On the real page it checks only that every debt sub-category has a category.
  40 one-line breaks were tried on a copy; all are caught.
- `sif_direct.test.js` (37 checks, added 15-Dec-2026 with TASK-102, D130; about 1 minute). `H.toDirect` against its code before D130
  on every MASTER record (inline `DIRECT_PERF` and an upload-shaped `{si: null}` entry: identical), the dash for an explicit null and
  `si_abs: false`, the sibling's copy (only SIF row names, clones, idempotent), `tools/lib/sif_direct.js` (join, settle, pair band, store),
  `merge_sif_direct.js` on synthetic workbooks (dry run, `--apply`, `--clear`, the gates, strict CLI) and the page upload still refusing a
  Direct SIF file.
- `xlsx_centre.test.js` (27 checks, added 16-Dec-2026 with TASK-104, D131). It loads the page in a vm with the real xlsx 0.18.5
  and a stubbed download (Blob, `URL.createObjectURL`, an `<a>` that records its click) and runs the whole Excel main path:
  `exportXlsx` -> `centreXlsx` -> one download under the same file name, no `XLSX.writeFile`, the object URL revoked after a
  delay. Every value of every sheet equals a plain `XLSX.writeFile` export of the same selection, cell by cell; columns B onward
  of Equity Analytics and Debt Analytics centred, column A and every other sheet as written; `centreXlsx` alone (a cloned style
  keeps its number format, a sheet name with "&", a missing sheet); the fallbacks (no zip engine, an unreadable workbook).
- `market_deck.test.js` (35 checks, added 17-Dec-2026 with TASK-108, D135). Builds small desk decks in memory and runs
  `buildMarketDeck` (`tools/update_market_slides.js`) and the page's own `spliceMarket` (`EXPORTS._mk`, the page in a vm with
  the real xlsx 0.18.5): the corner logo and slide number removed, hidden and off-slide shapes dropped, colours and fonts
  literal, a non-rIdN relationship id renamed, the master background carried, the chart workbook of the plotted values, a
  deterministic package; the refusals (SmartArt, a placeholder, a picture or theme background, animations, a hidden slide, a
  drawing in a chart, an outside link, an e-mail address); the splice (logo on top, unique shape ids, layout and notes kept,
  stand-in picture dropped, content types, untouched parts byte-identical) and its throws (a broken package, a missing mark,
  a count mismatch, a part already in the deck, a dangling relationship); the export's fallback (write() empty, a broken
  package: one warning and the written bytes saved, no second export, no alert).
- `tool_inputs.test.js` (60 checks, added 21-Oct-2026, D72; 5 on 3-Dec-2026 for the required NAV dates; 2 on 14-Dec-2026 for `combine_analytics_parts.js`; 2 on 17-Dec-2026 for `--deck`). Runs every tool at the top of `tools/`
  (dry run, no workbooks) with a source path that does not exist and with an `--html` page that does
  not exist: each must exit 2 with its usage line and no stack trace. A tool added without a case
  fails the test.
- `pptx_layout.test.js` (about 960 checks, added 22-Oct-2026 with the PowerPoint design system; since TASK-104 (D131) also the
  1.5 pt outside frame of every table, pages of split tables and repeated exports included (the recorder writes into the
  options it is given, as pptxgenjs does, so a shared border would show), the centred figures, the masters and `frameRows`;
  D82). It loads `site/index.html` and the siblings in a vm (as `verify_page.js` does), replaces
  `PptxGenJS` with a recorder and exports portfolios picked **by rule** from MASTER (a debt mix, 3
  instruments, 45 long-named instruments across ten classes, 30 equity funds with risk data incl.
  flagged ones, 6 bonds, 15 AMCs, the debt mix in Lakhs), plus all nine single-tab exports for two of
  them. It checks invariants only: every instrument once in each table family, the GRAND TOTAL closing
  every Investment Option page with the summed %, 10 columns kept, every table and chart inside the
  content frame, no layout warning, AMC bars summing to 100% in at most 12 bars, one rationale card per
  sub-category, numbered continuation titles; and a unit test of the table engine (a 90-row table
  paged without losing a row or ending a page on a group heading). The check count follows the data.
- `lookthrough.test.js` (about 290 checks, added 23-Nov-2026 with TASK-086, C72 and C74, D111). It loads the page in a vm:
  `H.isNonStockName` on named non-stock and stock labels and against the Overlap Matrix's old filter plus the D111 labels
  on every holding name; single-fund equity look-throughs (m-cap, sector, exposure and stock weights against a reference
  sum, no non-stock row); every FoF against an independent copy of the strict rule and the owner pins; synthetic FoF cases
  (AMC, coverage, short tokens such as "50", ties, no class fallback). A pin or label that the data no longer carries
  fails with the remedy (C88).
- `order_distribution.test.js` (22 checks, added 30-Dec-2026 with TASK-123, D145). The category order (`H.sortSelected`), the figures of the owner's distribution example,
  the slide's place, the sheet's formulas, coupons kept after an allocation upload.
- `expected_returns.test.js` (58 checks, added 24-Nov-2026 with TASK-087, D112 and D114). Seven synthetic records added to
  the vm's MASTER for the test (never to `site/`): `H.weightedReturns` weights 1Y/3Y/5Y through `H.effectiveReturn`; the
  Excel "Investment Proposal" sheet holds `H.effectiveReturn` in each 1Y/3Y/5Y cell, starred (`General"*"`) exactly when
  `H.isExpectedReturn`, empty when there is no figure and no band, an override unstarred, a note row only when something
  is starred; the Equity Analytics market-cap label.
- `labels_notes.test.js` (80 checks since TASK-104, 71 before; added 27-Nov-2026 with TASK-089, D118; the dates of PMS, AIF and shares, also under "Other", since TASK-094). It loads the page in a vm with a recording
  PptxGenJS. No user-facing "Expected Pre-Tax" / "Pre-tax IRR" / "IRR Range" string remains (code lines scanned, comments
  skipped). The return-basis note; `H.isDebtMutualFund` on synthetic records (Debt Mutual Fund / ETF in; bonds, FDs, AIFs,
  hybrids out), its 11 exclusions (each still a MASTER record, else it fails with the remedy), and the matched set = the
  class set minus them. `H.debtYtmNote` with and without a debt fund and with an empty date. The Excel and deck notes on
  synthetic proposals; the "contain" placement for no aspect, a wide and a tall mark (read from the slide masters since TASK-104);
  the pure `logoAlphaBox`; `window.dataDatesLine` (grouping, the dash, both date forms, a changed SIF date, another form).
- `logo_ink.test.js` (58 checks since TASK-108, 54 since TASK-104, 50 before; the Market Update stand-ins found by their logo's mark, D135; added 2-Dec-2026 with TASK-092, D119). It loads the page in a vm with a recording PptxGenJS
  and a small canvas made of pixel arrays. The presets (OneDigital only, trimmed, sharp enough for the Thank You box). Each kind
  of logo on both grounds: white, black, gold, several tones, badges with lettering and with cut-out letters, a soft shadow, an
  opaque card, an SVG, an unreadable file. The plate. `imageGround`. The header after a switch. The whole deck, a single-tab file
  and a deck without the image sibling: one logo per slide in the right ink, read from the slide's master (TASK-104), in the header box
  on every slide but the Thank You, the divider line starting below it (native: drawn from 0.76; image: the CTY_DIVIDER mask);
  image slides carry their picture as the background; every image measured under the box its logo is put in; an export with no view or a leftover one. It does not run the App itself: the few lines that pass
  `pickedLogo` on to the page need the browser check (section 3, row 12).
- `fund_terms.test.js` (210 checks since TASK-093 group B, 154 before; added 3-Dec-2026 with TASK-093; C41, C98, D114). It loads the page in a vm, renders the real
  Performance Sheet and proposal tab, and runs the real Excel and deck exports. Every name in `LIQ_OVERRIDE` and
  `PMS_EXIT_LOAD_DESK` is on the page (it names one that is gone); the desk load wins over a changed vendor text, for the named
  funds only; no Select card contradicts the liquidity word; a mid-point is a dash and a published figure is not; a `track` record has no plain return, has a dated label, shows
  its figures without "*" and stays out of both weighted rows, Section 4 and the totals; the deck's note about such records stands only on
  the slides that hold one; no text on the page says that no return is published, and the star note fits on one line; ELSS exit loads; the parser's three
  headings; the index rows equal `PMS_PERFORMANCE.benchmarks` in all seven periods; GIFT City records agree in `NEW_GIFT` and MASTER.
  After a rename or a Reckoner run a failure here usually means: correct the hand-kept entry it names, with the owner.
- `small_fixes.test.js` (41 checks, added 4-Dec-2026 with TASK-095). A stand-in for React that keeps state drives the real "+ Add" and the real % field at the minimum (C116). Also: the minimums in
  the category texts against `H.minInvestment` (C117), the column `ret_note` (C118), the APMI note on screen, in Excel and in the deck (C120), and the SIF upload with made-up workbooks (C127, C128).
  On the site of PR #92 (`e1fcec7`) 27 of the 41 fail. A failure after a Reckoner run usually means: a name of `H.APMI_SOURCED` was renamed, or the last fund of a category that needs more than the base minimum left.
- `names_labels_split.test.js` (45 checks, added 14-Dec-2026 with TASK-100 and TASK-101). The stand-in for React of `small_fixes.test.js` drives a real share
  link (`#p=`) and the real allocation upload with "Hind Rectifiers Ltd." (C146: loads Hirect Ltd.) and "HEG Ltd." (C145: loads the graphite company's own record), exactly, no banner;
  the "HEG Ltd." record as the vendor gives it (class pill "Others", no M-Cap or return pill, the "Others" look-through bucket); the
  Hybrid SIF text in the page and in the SIF file (C117); the 1Y pill words in the real picker and switch list (`H.feeWords`, C118); a user's own 1Y, 3Y or 5Y
  (", except 1Y" in the row label, the fees note without the fund once every printed 1Y/3Y/5Y is the user's) on screen, in Excel and in the deck with no layout
  warning; and `tools/combine_analytics_parts.js` on made-up parts (the page parser's union, the refusals). On `797d27d` 27 of the 36 checks it reaches fail.
- `status_notes.test.js` (87 checks, added 3-Dec-2026 with TASK-093 group B, D121). It loads the page and its siblings in a vm with a small stand-in for React, so the real picker, switch list, Section 4,
  Live Output and Select card are rendered, and it drives the real Excel, deck and upload code. It checks the tags, words and notes by fund (`H.fundTags`, `H.rangeWords`, `H.returnBasisNote`,
  `H.statusNote`), the minimums (`H.MIN_BY_NAME`, the SIF rule by fund house), the lock-in texts, and that every stored copy of a range agrees (C108 names the two known exceptions). Every hand-kept list
  is compared with the page: a pinned international mutual fund that comes, goes or is renamed fails with its name, and somebody reads its source before the list changes. No figure of a month is pinned.
  It also checks the funds with their own printed returns (label, 1Y in the proposal and totals without "*", the vendor file does not change them) and the sentence about fees (`H.returnFeesNote`) on screen, in Excel and on the right deck slides.
  64 one-line breaks were tried on a copy of the page; all 64 were caught. After a rename or a Reckoner run, a failure here means: read the source of the fund it names and correct the list, with the owner.

CI runs `npm ci` and then the tests on every PR. Add a `<name>.test.js` file beside them for any new
library function or parser rule.

### 2.2 Dry-run comparison (minutes)

Every tool is dry-run by default, so the whole suite can be run safely against a month's inputs and
its output compared before/after a code change. Used for the transfer: all 25 tool invocations
produced identical output before and after the reorganisation. To repeat, run each command of
`tools/README.md` §2 without `--apply` against `monthly-updates/2026-09_Sep-2026/`, save the outputs,
make the change, re-run, diff. The exit code is part of the result (0 pass, 1 gate failed, 2 usage;
D72). Re-running a month's own inputs on its baseline should report no data changes (Sep-2026 on
`main` `cd6317c`: risk matrix 1,088 → 1,088 with 28 + 5 flags unchanged; SIF 0 values changed;
`rename_schemes` lists the 8 pending renames, which wait for the owner). Exception until the C19
September re-run is published: the bake on today's page refreshes 215 MASTER records (records
carrying r1y 6,339 → 6,348; `KNOWN_ISSUES.md` C19). Confirm afterwards that `git status` shows no
modified files under `site/`.

### 2.3 Rehearsal harness — old versus new tools with `--apply` (minutes; needs `monthly-updates/`)

```bash
git worktree add --detach C:/t/cpp-old main          # the OLD tools: a short path outside OneDrive
npm run rehearse -- --old C:/t/cpp-old               # all cases
npm run rehearse -- --old C:/t/cpp-old --case mf-chain-sep,slides --keep
npm run rehearse -- --list                           # the cases (no --old needed)
npm run rehearse -- --old-site C:/t/cpp-old/site     # page-code change: this checkout's tools, old page on the old side
npm run rehearse -- --old C:/t/cpp-old --old-site C:/t/cpp-old/site   # tools and page both old on the old side
git worktree remove C:/t/cpp-old
```

Note the path you use (here `C:/t/cpp-old`). The worktree left from 16-Oct-2026 is registered at
`%USERPROFILE%/AppData/Local/Temp/cpp-old`, not at `C:/t/cpp-old` (KNOWN_ISSUES E11); removing it waits for
the owner (DEC-OPEN-22, TASK-061). Remove only the worktree you created in this task, in the same task, with
`git worktree remove <that path>` (never `--force` or `rm -rf`); if it fails (for example OneDrive "Permission
denied" on `.git/worktrees`), leave it and tell the Moderator (CLAUDE.md "Never").

`tools/dev/rehearse.js` copies the live `site/` twice into a new `rehearse-*` folder in the OS temp
directory and runs each case's tool chain with `--apply` on both copies: one with the tools under
`--old`, one with the tools of this checkout (or `--new <root>`). Both sides read the inputs from
`<new root>/monthly-updates/`. It then compares the two results block by block (MASTER per field,
each name-keyed store, `DATA_DATES`, the siblings, and any code outside the blocks) and prints
`IDENTICAL` or the differences, plus each step's exit code and the files changed against live. It
writes `report.json` and per-case `logs.json`; `--keep` keeps the two site copies. The real `site/`
is never touched. The 12 cases are in `tools/dev/rehearsal_cases.js` (MF chain Sep and Aug,
analytics one class, Direct rebuild, fund managers, Reckoner, alias pins, PMS/AIF look-through,
`add_reckoner_funds`, Bond List, slides, one-off tools); a case can pass flags to one side only
(`oldArgs` / `newArgs`). The `slides` case passes `--deck` on the new side (TASK-108): the native market slides are
rebuilt from the desk deck named in `rehearsal_cases.js` (`DESK`, moved on with each B5 that uses `--deck`), and the
result must be IDENTICAL to live (the package is deterministic); an old side without `--deck` support leaves
`marketDeck` as it is. A change is behaviour-preserving when every case is `IDENTICAL`, or when
every difference is the intended one, counted. The harness reports; it does not fail on a
difference (exit 2 only for a missing `--old` / `--old-site`, an `--old-site` folder without the
deploy files, or an unknown case). A step that cannot start prints `*** spawn failed` in its log
(on Windows, keep the roots on short paths).

**Page-code changes: `--old-site <dir>` (`KNOWN_ISSUES.md` A27, since 21-Oct-2026).** Without it
both sides start from the new `site/`, and the vm tools (`bake_month`, `merge_analytics`,
`fill_variant_analytics` and others) run the parsers of the page they are given, so a change to
`site/index.html` code would show as `IDENTICAL`. `--old-site` seeds the old side from another site
folder, normally the old checkout's `site/`; with no `--old`, this checkout's tools run on both
sides, so only the page differs. The two outputs then always differ in the page code the seeds
already differ in, so the harness prints a data verdict instead: `OLD and NEW data: IDENTICAL` when
every block and `DATA_DATES` match, each side's code outside the blocks is still its seed's, and no
sibling was written differently; otherwise `OLD and NEW data DIFFER` with the block counts. "Files
changed" are then counted against each side's own seed. The seeds should hold the same data (for
example `main` and a branch that changes only page code); seeds whose data already differs show that
difference too, in every block a chain does not rewrite.

Checked on 21-Oct-2026: `--old-site` = `main` before C17/C18 (page code only) on `direct-perf`,
`analytics-one-class` and `mf-chain-sep`: data IDENTICAL on all three. The C19 parser change
re-run: `--old` and `--old-site` = `6dc08ef` (before C19), `--new` = `8e187ae` (with it), case
`mf-chain-sep`: data DIFFER in MASTER only, 223 records (aum, returns, `fund_mgr` …); every other block, `DATA_DATES` and the siblings agree. That is the 215 records of the 19-Oct-2026 check plus the 8 pending renames: the case applies `rename_schemes --apply` first on both sides, and only the C19 bake then refreshes the renamed records (11 rows not merged instead of 19). On 19-Oct-2026 the same check was done by hand: `main`'s chain reproduced
the live site byte for byte; the fixed chain changed exactly 215 MASTER records and left every
other block, `DATA_DATES` and the five siblings identical.

## 3. Browser checks (10 minutes; after every refresh or UI change)

Run with the `/verify-dashboard` skill (or the `qa-verifier` agent) against `node .claude/serve.js`
(http://127.0.0.1:8080/), then against the live URL after publishing.

| # | Check | Expected |
|---|---|---|
| 1 | Load | Console clean (no CDN integrity error; a `/favicon.ico` 404 can still appear despite the PR #12 data-URI icon and is harmless, F3); header + logo; `Universe — N instruments.` with N = MASTER effective; footer "Performance as on … & Analytics as on …" = `DATA_DATES` |
| 2 | Rail and nav | Left rail collapses and reopens; nav links scroll each section to 84 px from the top |
| 3 | Add funds | Build the 4-fund selection used in checks 4–8: `HDFC Large Cap Fund(G)`, `HDFC Ultra Short Term Fund-Reg(G)`, `ICICI Pru Arbitrage Fund(G)` (5% each on add) and `Abakkus All Cap PMS` (raised to its ₹50 L minimum = 10% of ₹5 Cr). Separately confirm a bond and a Direct Equity stock can be added. Select popover shows Sharpe/Sortino/Beta/Std Dev/Alpha + benchmark + rationale |
| 4 | Allocate 100% | Status "✓ 100.00% allocated — downloads ready"; Section 4 "✓ Ready to export" |
| 5 | Regular/Direct | Returns change, IRR band does not; switching back restores |
| 6 | Excel | `Centricity_Investment_Proposal.xlsx`, 13 sheets: Investment Proposal, Rationale, Equity MF, Hybrid MF, Debt MF, PMS, AIF, Listed Direct Equity, Other, Equity Analytics, Debt Analytics, AMC & Liquidity, Overlap Matrix; corpus in B2 |
| 7 | PowerPoint | 23 slides for the 4-fund selection above (25 before PR #26: the Fund Performance buckets now share slides, D82); logo on every slide, in the header box from the slide master (the Thank You keeps its closing mark, TASK-104); every table framed 1.5 pt black, figures centred; a page number on every native slide; `window.__PPTX_LAYOUT.warnings` empty after the export; switching the logo to OneDigital stamps it on every slide; the logo is white on the black bands and black on the cover, the dividers and Thank You, where no line runs through it (TASK-092) |
| 8 | Allocation Sheet | Download → Clear All → upload restores the same funds and % ("Loaded 4 instrument(s) — 100.00% allocated") |
| 9 | Live Output tabs | All 9 render; "⬇ Download slide" works per tab (Performance Sheet = 2 slides since PR #26, 4 before; others 1) |
| 10 | Credit rating | Debt Analytics doughnut sums to 100%, colours fixed per bucket (`H.CREDIT_COLORS`), same colours in the PPT |
| 11 | MF Monitor upload | Section 7 card accepts the current monitor: "Updated N schemes · as on …" (session only); since the C19 change it may add "· N rows not merged" (the Sep-2026 Monitor gives 19 in the bake) and must never add "· N rows on unrecognised sheets" |
| 12 | Logo and notes (TASK-089, D118) | Each logo in the switcher (Centricity, OneDigital, an upload) shows its mark 200 px wide (the three presets the same size, D140; a taller upload 40 px high), clear of the switcher's links at 1440 and 1280 px, with no stale mark after switching; in the deck the mark fills its box width or height without stretching and can be read on every slide. Try uploads too (D119): a black one-tone mark, a mark with a colour, a badge with thin lettering, a JPEG. Section 4, the Live Output Investment Proposal tab, Excel sheet 1 and the deck Investment Option slides carry "Indicative returns are post-expense and pre-tax."; with a debt mutual fund in the proposal also the debt-YTM note with `DATA_DATES.debtYtm` |

### How to drive exports without downloading files (in-page JavaScript)

- **Excel:** the proposal workbook is saved through `saveXlsx` (TASK-104): in a browser it is a Blob download, not
  `XLSX.writeFile`. To record `wb.SheetNames`, replace `XLSX.write` (or hide `XLSX.CFB` for the click, which makes it fall back
  to `XLSX.writeFile`) and restore; a real download lands under the same file name.
- **PowerPoint:** subclass `window.PptxGenJS` so `addSlide` counts slides (and wraps
  `defineSlideMaster` to read the logo from the masters' objects at x 11.21 / y 0.22 (since TASK-104 every slide but the Thank You,
  whose `slide.addImage` puts it at 8.47 / 4.33) and
  `writeFile` records instead of saving; click "⬇ PowerPoint"; restore. Do not use
  `write('base64')` — it stalls on a hidden page.
- **PowerPoint layout (after a change to the export, D82):** after any export,
  `window.__PPTX_LAYOUT.warnings` lists every block the layout engine placed outside its frame (empty
  is a pass). To see the deck as PowerPoint lays it out, save the built deck (e.g. post
  `this.write({ outputType: 'base64' })` from the intercepted `writeFile` to a localhost-only
  receiver; slow but it completes on a background page), copy it to a short folder such as
  `%TEMP%\x\`, then run `powershell -File tools\dev\render_pptx.ps1 -Deck <deck> -OutDir <dir>`
  (PNG per slide + `bounds.jsonl`) and `node tools/dev/check_pptx_bounds.js <dir>\bounds.jsonl`:
  it fails on a table below the footer line or into a note, text past the footer rule or taller
  than its box, or anything off the slide other than the cover's decoration; and (TASK-104) on a slide
  without exactly one logo picture in its layout inside the header box (a closing slide with its own
  full-bleed picture excepted) or a slide shape over the logo. `bounds.jsonl` also carries a record per
  slide (layout name, background fill; a picture background counts as full-bleed) and the layout's own shapes. On the pre-D82 deck of
  22-Oct-2026 it reports the Investment Option table ending at 8.65" and the matrix note on the rule.
- **Steppers:** set the input value with the native setter + `input` event, then dispatch an
  `Enter` keydown (a background browser pane may not fire `blur`).
- **Upload:** build a `File` and assign it to the hidden input through a `DataTransfer`.

Useful selectors (verified 16-Oct-2026): fund search `#sec-3 input.fund-search`; result rows
`#sec-3 .fund-row` (name in `span.name`, add button `button.btn-add` — scope to the row, the Add Fund
form shares the class); selected rows `#sec-4 table.sel-table tbody tr` (name in `td b`, stepper
`span.stepper input`); download bar `#sec-4 .dl-bar` (buttons by text "⬇ Excel Proposal",
"⬇ PowerPoint", "⬇ Allocation Sheet", "Clear All"; upload = the bar's `input[type=file]`; status
`.refresh-status`); tabs `#sec-6 .tabs > button.tab`; tab band `#sec-6 .tab-band` ("⬇ Download
slide", "Regular"/"Direct"); rail toggle `aside.side-left .side-rail-head button.side-toggle`; nav
`nav.side-right button.nav-link[title="…"]`; Data Refresh inputs `aside.side-left input[type=file]`
(MF Monitor, PMS/AIF SOA, SIF Monitor). A URL hash `#p=…` opens a read-only shared view — avoid it
for testing unless that view is the subject.

## 4. Continuous integration

`.github/workflows/pages.yml` runs on every pull request, every push to `main` and every manual run: checks the six deploy files exist,
runs `npm ci` and the unit tests (§2.1), then parses `verify_page.js` output for the hard failures above. A failing `verify` job blocks
publishing. It does not run the browser checks — those remain manual (Claude) per release.
