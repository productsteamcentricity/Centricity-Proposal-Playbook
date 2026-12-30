# Changelog

This file lists the notable changes to the Centricity Proposal Playbook: the dashboard in `site/` and its
monthly tools in `tools/`. The newest changes come first. The format loosely follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) (Added, Changed, Removed, Fixed, Security).
Dates are commit dates in IST.

- **New entries.** Each published data update gets a dated entry at the top, for example
  `## 2026-11-14 — Oct-2026 data (data/2026-10)`. The full record for each month (input files, SHA-256
  hashes, tool output) goes in `docs/update-log/<YYYY-MM>_<Mon-YYYY>.md` (e.g. `2026-09_Sep-2026.md`).
- **SHAs.** Entries before the transfer cite the original SHA, labelled "upstream". Our SHAs are different
  because the history was migrated in sanitised form: client names were redacted, and authors, dates and
  messages were kept (see `docs/REPLICATION_REPORT.md`). Both histories hold 74 commits in the same order,
  so the Nth upstream commit is our Nth commit. Run `git log --reverse --oneline handover-baseline` to see
  ours. Every web upload has the subject "Add files via upload", so match those by date and position.
- **Paths.** Entries before the transfer use the paths of their time, when every file sat at the repo
  root. The path map is under the transfer entry below.

---

## 2026-12-30 - Records: Moderator handover MOD-07 to MOD-08 (handover/mod-07-to-mod-08-20261230)

- The successor prompt, the registers, and two owner decisions (D151: bond yields stay in the past-return columns; five debt funds maturing in December leave with
  the next update). No change to the dashboard.

## 2026-12-30 - Change: the Global Private Client line in the official lettering (TASK-129, D150; fix/gpc-script)

### Changed
- The "Global Private Client" line of the Centricity Global Private Client logo uses the script of the company's own GPC material instead of Edwardian Script.
  Colours, the size of "Centricity" and the width of the logo are unchanged.

## 2026-12-30 - Change: the arbitrage bucket is called "Cash" (TASK-127, TASK-128, D149; fix/arbitrage-only)

### Changed
- "Cash (arbitrage funds)" is now "Cash" on screen, on the slides and in Excel. The arbitrage rule itself is unchanged (D148): no equity, debt as held, the rest cash.

### Reverted before it was published
- TASK-127 (PR #155) applied net equity to every hybrid fund. The owner narrowed the rule to arbitrage funds minutes after the merge, the publish run was
  cancelled, and code and data are back at the S55 version. All other hybrid funds are shown as before.

## 2026-12-30 - Change: arbitrage funds count as cash and debt, not equity (TASK-126, D148; fix/arbitrage-cash)

### Changed
- Arbitrage funds (40): shares plus cash are shown as "Cash (arbitrage funds)" and only the debt papers as debt, in Equity Analytics (screen, slide,
  Excel) and in Net Asset Allocation (screen, slide). Their hedged shares no longer appear under market cap, sectors or top stocks. A note says so (C77).
- Net Asset Allocation has a fourth card and colour when the proposal holds an arbitrage fund. Every other proposal is unchanged.

## 2026-12-30 - Fix: the headline return follows the analyst's entries (TASK-125, D147; fix/headline-return)

### Fixed
- An investment without an expected return (every listed share) counted as 0% in the headline tile, the Future Value card and the Live Output total,
  while Section 4 and the deck left it out. All five now use one rule: it is left out until the analyst enters a return in Section 4, and then counts (C24, C92).
- The tile and the card name what is left out and where to enter it; the deck and the proposal tables say how much of the corpus it is.
- An uploaded allocation keeps the returns entered by hand. An emptied range field goes back to the fund's own range (or to blank), not to 0%.

## 2026-12-30 - Feature: the Reckoner's one-pagers in the PowerPoint (TASK-124, D146; feat/one-pagers)

### Added
- The full deck carries the one-pager of each PMS, AIF, SIF, GIFT City and offshore fund held, as an editable slide from the December 2026 Investment
  Reckoner, in the order of the proposal, after the annexure and before the disclaimer. 63 funds have one.
- A line under the selected funds says how many one-pagers will be attached and names the funds that have none.
- `tools/build_onepagers.js` and `tools/onepagers_map.json`; the new site file `Centricity_OnePagers.js` (1.8 MB), loaded only when it is needed.

## 2026-12-30 - Feature: funds in category order; debt distribution slide; November APMI figures (TASK-123, D145; feat/order-distribution)

### Added
- **Distribution** tab, slide and Excel sheet: a coupon per debt investment and one tax rate (39% to start) give the yearly and monthly payout before
  and after tax. The amounts come from the proposal. The slide follows the Investment Option slides and appears once a coupon is entered.

### Changed
- **Order.** The funds of a proposal stand together by category in the owner's order, on screen, in the deck, in Excel and in every analytics tab:
  equity from Large Cap to Sectoral, debt from the shortest to the longest, PMS and debt AIF in the order of the Reckoner.

### Fixed
- **PMS from APMI.** ICICI Prudential Contra, AlfAccurate IOP, Julius Baer Premier Focused and Abakkus Diversified Alpha showed their October returns
  under the November date: now 30-Nov-2026. Launch dates added for five PMS, AUM for two.

## 2026-12-30 - Tools: gates that could pass wrongly (TASK-120; PR #150; no change to `site/`)

### Fixed
- `verify_page.js` now fails on an error a sibling catches and only logs, on a top-10 share by market cap that is not "Large Cap", on `DATA_DATES.sif` without a date, and on a block below 95% of its recorded count (A30, A31, A23).
- `bake_month.js` and `merge_sif_monitor.js` stop when the NAV date is not the date of the label or the Friday before a weekend; `--accept-nav-date <date>` only after the owner's answer. A wrong date is answered with the file's real one (B10).
- `bake_month.js` drops an older return under a cell that is blank beside filled ones, lists it, and stops when a fund sheet lacks one of the ten return columns, in the Regular or the Direct workbook (D144). Funds listed without a single return keep their older figures and are named.
- The Direct store holds null for a return without a figure, so Direct mode shows a dash and never the Regular figure; nothing visible changes on the 15-Dec files. `merge_sif_direct.js` reads 1 to 5 Years once a SIF file has them (C155, C166).
- `direct_perf.js` stores the Direct launch date whenever it differs from the Regular one: 519 on the 15-Dec file, 14 before (C121). `merge_aif_performance.js` keeps the printed launch day (C125) and reads the slides in deck order (A19).
- `merge_pms_performance.js` carries over the hand-entered row of `pms_hand_rows` in `pins.json` with a warning, and names each fund that would lose its performance (C57).
- `merge_analytics.js` and `combine_analytics_parts.js` test the holdings total of every scheme and stop without a "Holding(%)" column (C147, C150).
- Smaller fixes: A14, A24, A28, A32, C40, C162, F2. New test file `tools/test/tool_gates.test.js`.

## 2026-12-30 - Fix: SIF Monitor upload and the terms file (TASK-121; PR #148)

### Fixed
- The SIF card names the plan a refused file holds and what to do; a category heading or a footnote no longer matches a fund or refuses a file (C90, C142).
- A period that only the Regular file brings is a dash in Direct mode (the upload half of C166).
- The ranges and exit loads for uploaded PMS/AIF names equal those of the page (C75).

## 2026-12-30 - Fix: dates and figures of the performance tables (TASK-119, D144; data/performance-check)

Every figure of the performance tables compared with its source: the 15-Dec-2026 MF monitors (2,126 Regular funds, 1,696 Direct plans, index rows),
the 15-Dec SIF files (31 SIFs, both plans) and the November PMS/AIF file. All mutual fund, ETF, SIF, PMS and AIF returns were equal to the files.

### Fixed
- **Average maturity** of a debt fund on the Performance Sheet tab: years, not a percentage (5.62 was printed as 562.00%; C67). The deck and Excel were right.
- **Dates.** One upload moved the performance date of both plans. Regular and Direct now keep their own date; a fund the file does not name, a fund
  without a Direct plan beside Direct figures, and the index rows of the Regular monitor carry their date on their row when it differs.
- **Wrong file.** The MF Monitor card refuses a Regular file under Direct and a Direct file under Regular; nothing is changed. A SIF row on that card is not taken (C164).
- **Hybrid, solution-oriented and fund-of-fund records:** YTM, average maturity and modified duration were those of an older month; now 15-Dec-2026. A blank
  cell clears the old figure (C135, 56 cells, and the yields of 8 funds no monitor gives any more). An upload also clears a return that is blank beside filled ones. **Market caps:** a blank cell beside filled ones is zero, never last month's figure (C136).
- **Launch dates:** 505 Direct plans carry their own (C121); 7 AIF have the full day, Neo Yield Enhancer has one (C125).
- Returns of an older file removed: four unclaimed plans of Quantum Liquid, Motilal Oswal Asset Allocation Passive FoF - Conservative (C135).
- Section 4: a missing return is an empty cell with a dash, not 0.00 (C131).

### Changed
- Nippon REITs & InvITs Income Portfolio: returns, AUM and launch date from APMI (30-Nov-2026), and it starts on Lump Sum (the owner).

## 2026-12-28 - Data: Nippon REITs & InvITs Income Portfolio (TASK-118, D143; data/nippon-reit-pms)

### Added
- Nippon REITs & InvITs Income Portfolio, a PMS in REIT/InvIT (new sub-category "REIT/InvIT PMS"), indicative range 10-12% (the owner), from the manager's
  October 2026 deck: minimum Rs 1 crore, 1% exit load within 12 months, redemption in about 7-15 business days, horizon 2-3 years. No returns:
  the deck and the November PMS file give none.
- MASTER 7,739 -> 7,740; `PMS_PERF_ALIAS` 29 -> 30 (2 null). `status_notes.test.js` 89 -> 92 checks; 24 of 24 test files pass; `verify_page` 0
  script errors, 0 duplicates. Browser run, deck and Excel with the fund; PowerPoint render, bounds check clean.

## 2026-12-23 - Fix: SIF figures print their own date (TASK-117, D142; feat/sif-date)

### Changed
- Performance tables on screen, in the deck and in Excel: a SIF row says "(as on <date>)" where the SIF date, Regular or Direct plan on
  show, is not the mutual fund date (`window.sifDateOf`, `H.perfName`). The tab texts and the native disclaimer name it too. With today's data
  (one date) deck and Excel are identical to before, for both plans and all 31 SIFs. Excel's name column is wider on a sheet with such a row.
- Regular SIF upload: a SIF without a return in the file keeps its figures and their date; the message lists these SIFs.

### Fixed
- The date in a SIF file name with a two-digit year, "(15-December-26)", is read (C141; after a month name, 24 to 39 only).
- Tests: `labels_notes.test.js` 89 -> 102 checks, `sif_direct.test.js` 50 -> 57; `npm test` 24 of 24; `verify_page` unchanged, 0 script errors.
  Browser run with the real 30-Nov Direct and 15-Dec Regular files; PowerPoint render, bounds check clean. C141 and C165 closed.

## 2026-12-21 - Feature: Regular and Direct plans on the SIF Monitor card (TASK-116, D141; feat/sif-upload-plan)

### Added
- Data Refresh, SIF Monitor card: Regular/Direct buttons like the MF Monitor card. Direct fills the Direct SIF returns used by the
  Regular/Direct switch (`REFRESH.parseSif`, `plan: 'Direct'`), for the session.
- The header's data-dates line names "SIF Direct plans" when their date differs from the Regular SIF date.

### Changed
- A SIF added by a Regular upload shows a dash in Direct mode (before: its Regular figures). The message for a file of the other plan
  says which button to choose.
- Tests: `sif_direct.test.js` 50 checks, `labels_notes.test.js` +1; `npm test` 24 of 24; `verify_page` unchanged. The real 15-Dec Direct file
  uploaded = the baked figures (155 of 155); both monthly SIF tools give the same output and data on the old and the new sibling.

## 2026-12-21 - Fix: the three logos at one size (TASK-115, D140; fix/logo-same-size)

### Changed
- `site/index.html`: `H.logoFit` (new) sizes the logo for the deck (`logoParts`) and the page header: full box width, height up to
  1.4 x the box. "Centricity" is now the same size in Centricity, OneDigital and Centricity Global Private Client.
- `LOGO_PRESETS["Centricity Global Private Client"]`: the gold line sits closer to the wordmark, and the tail of the "y",
  cut flat since 18-Dec-2026, is whole again (1330 x 366, was 1330 x 386).
- `tools/dev/check_pptx_bounds.js`: the logo may take 0.132 to 0.748 in (was 0.22 to 0.66) and must be centred on the box.
- Tests: `labels_notes.test.js` 84 -> 88 checks; `npm test` 24 of 24; `verify_page` unchanged, 0 script errors. Headless Edge: 200 px
  wide in the page header for all three, a full deck for each; PowerPoint render of the new logo's deck, bounds check clean.

## 2026-12-18 - Fix: the gold line of the Centricity Global Private Client logo larger (TASK-114 b, D139; fix/gpc-logo-larger)

### Changed
- `site/index.html` `LOGO_PRESETS["Centricity Global Private Client"]`: the owner asked for the gold "Global Private Client" to be
  easier to read: it now runs from under the mark to the end of the wordmark (about 25% larger) with its hairlines thickened
  by a 3 px gold outline (1330 x 386, was 1330 x 339). OneDigital and the code unchanged. `npm test` 24 of 24; `verify_page`
  unchanged, 0 script errors.

## 2026-12-18 - Feature: the "Centricity Global Private Client" logo (TASK-114, D139; feat/gpc-logo)

### Added
- `site/index.html` `LOGO_PRESETS`: "Centricity Global Private Client" (1330 x 339 PNG, 43 KB): the Centricity mark and wordmark
  of the OneDigital preset with "Global Private Client" in Edwardian Script ITC, gold #BD9568. Chosen in the header's Logo menu;
  used by the header and every slide like the other presets.

### Changed
- `logoInk` / `trimLogo` / `pickedLogo`: a white or black mark whose only colour is the Centricity gold takes the other ink on
  its neutral part and keeps the gold, with no plate (black + gold on the white slides, white + gold on the black band); in the
  page header it is drawn all white. Every other logo behaves as before (D119).
- Tests: `logo_ink.test.js` 58 -> 65 checks. `npm test` 24 of 24; `verify_page` unchanged, 0 script errors. Checked in headless
  Edge and a PowerPoint render of a full deck with the new preset (no layout warning, bounds check clean).

## 2026-12-18 - Data: the risk ratios as on 15-Dec-2026 from a provisional data pack (TASK-113; data/2026-12-risk)

### Added
- `tools/datapack_risk_workbook.js`: the OWNER-ONLY flag `--accept-provisional-stock-prices` (D138). A PROVISIONAL pack passes the validation
  gate only when its sole blocking failure is the `stock_prices_month_end.json` 95% rule, in the manifest (`blocking_failures` 1), in
  `VALIDATION_FAILED.md` and in `VALIDATION_REPORT.md`'s "## Blocking (1)" (both files checked against the manifest's SHA-256); anything
  else fails closed. It prints an OWNER OVERRIDE line and is named in the workbook's methodology row; on a final pack it has no effect.
  Without it the output is byte-identical (checked on the 15-Oct-2026 pack).

### Changed
- `tools/datapack_risk_workbook.js`: `definitions.json` of exporter 1.2.2 is wrapped (`records`); the tripwires read the records only when the
  wrapper's contract and cycle equal the pack's. No tripwire loosened. `tools/test/datapack_risk.test.js` 60 -> 77 checks.
- `site/index.html`: `RISK_MATRIX` from the 15-Dec-2026 pack (steps 10a and 10b, every gate PASS, 0 Beta lost, 15 gained) and
  `DATA_DATES.riskMatrix` "15 Oct 2026" -> "15 Dec 2026": `H.riskRatiosShown()` is true, so the Portfolio Matrix tab, its deck slide and
  the header's risk date return (D137). RISK_MATRIX 1,088 keys: Beta 602 -> 617, SD 645 -> 660, 3Y Rolling 460 -> 477, 0 flags.
- `verify_page`: only `DATA_DATES.riskMatrix` changed; 0 duplicates; 0 script errors. `npm test` 24 of 24. Backup:
  `backups/2026-12-18_task-113/` (local). Record: `docs/update-log/2026-12-18_task-113-risk-matrix-dec.md`.

## 2026-12-18 - Data: the two "Recent Market Updates" slides, native and editable (TASK-112; data/2026-12-market-recent)

### Changed
- `site/Centricity_ExtraSlides.js`: the Market Update section has 8 slides (was 6): the desk's six, then the owner's two "Recent Market
  Updates" slides (data as on 11-Dec-2026), rebuilt in PowerPoint as native shapes on a copy of the desk deck (a 9 x 6 table with coloured
  arrows and text boxes; a bulleted text box) and stored by `tools/update_market_slides.js --deck` (D135): every market slide is editable in
  the downloaded deck; the pictures stay as the fallback. 3,068,692 -> 4,128,756 bytes. The owner's choices of 18-Dec-2026: after the six;
  "6.09% in October 2026" where the picture said November. Other wording as supplied.
- `tools/dev/rehearsal_cases.js`: the desk deck of the live `marketDeck` is the 8-slide deck.
- `verify_page`: every count unchanged (EXTRA_SLIDES 7 keys); 0 script errors. `npm test` 24 of 24. Backup: `backups/2026-12-18_task-112/` (local).

## 2026-12-18 - Change: the risk ratios withheld until the next MF Screener data pack (TASK-111, D137; feat/risk-ratios-withheld)

Branch `feat/risk-ratios-withheld` from `origin/main` `5622630`; site content S41 at its merge. No data changed: `RISK_MATRIX`
(1,088 keys, 602 with Beta) and `DATA_DATES.riskMatrix` "15 Oct 2026" stay as they are.

### Changed
- `site/index.html`: one predicate, `H.riskRatiosShown()`, false while `DATA_DATES.riskMatrix` equals the new
  `window.RISK_MATRIX_WITHHELD` ("15 Oct 2026", set in the risk-matrix block). While it is false the Live Output has no
  Portfolio Matrix tab, the full deck has no Portfolio Matrix slide, the header's data-dates line leaves out "risk
  ratios" and a fund card shows no reliability dagger. The Reckoner ratio tiles on the fund cards and the PMS ratios
  are not affected (the owner's choice, D137).
- The next pack needs no new step: monthly step 10b (`merge_risk_matrix.js`, unchanged) writes a newer as-on date and
  the tab, the slide and the date come back by themselves. Rehearsed on temporary copies: the 15-Oct workbook merged
  as "15 Dec 2026" passed every gate and showed the tab again.

### Tests
- `pptx_layout.test.js` lays out the matrix slide with nothing withheld and checks the withheld deck has no matrix
  slide; `labels_notes.test.js` checks the dates line and the predicate; `status_notes.test.js` renders the app and
  checks the tab list both ways.

## 2026-12-17 - Feature + data: the Portfolio Matrix from the MF Screener data pack, risk ratios as on 15-Oct-2026 (TASK-022, D136; feat/risk-matrix-datapack)

PR #129, merge `7b019b3`, live 17-Dec-2026 (site content S40); records PR `docs/task-022-records`.

### Added
- `tools/datapack_risk_workbook.js` (step 10a): turns an extracted MF Screener data pack (`pr-datapack-v1`) into the
  risk-ratios workbook that `merge_risk_matrix.js` reads; gates on the contract, hashes, final validation, the
  definitions (Rf 4.5%, sqrt(252), the Sortino form, excess alpha), identity (pins, exact, `prev_name`, a plan guard),
  the benchmark-label whitelist and a scale tripwire; never writes the page.
- `tools/merge_risk_matrix.js`: the owner-only `--accept-metrics-drop <N>`, which waives only the metrics gate and only
  when N equals the keys that lose their Beta (each printed). Without it the tool is byte-identical to before.
- `tools/data/pins.json`: `risk_pack`, 10 owner-approved spelling pins (key -> the pack's scheme code).
- `tools/test/datapack_risk.test.js` (60 checks on a synthetic pack); cases in `tool_inputs.test.js`; a synthetic
  flagged record in `pptx_layout.test.js`; `.gitignore` keeps `pr-datapack*/` and `datapack/` out of git.

### Changed
- Portfolio Matrix as on 15-Oct-2026 (`DATA_DATES.riskMatrix` "15 Oct 2026", was "30 Sep 2026"), each fund against its own
  benchmark, Jensen alpha derived, the pack's Sortino (D92, D93): RISK_MATRIX 1,088 keys; Beta 966 -> 602, SD 966 -> 645,
  3Y Rolling 433 -> 460, daggers 33 -> 0; 364 keys lose their ratios (the owner read the list, D136).
- The tab hint and the deck's matrix note: the owner's wording of 17-Dec-2026 (how Alpha and Correlation are derived,
  the Sortino note, what a dash means).

## 2026-12-17 - Data: the December refresh, MF and SIF as on 15-Dec-2026, PMS and AIF as on 30-Nov-2026 (TASK-110; data/2026-12)

### Added
- UTI Multi Opportunities Fund II (Cat II debt AIF, December Reckoner slide 87), by the owner's answers of 17-Dec-2026: indicative range 15-20%, Centricity Select (not in the deck's Select grid), exit terms "Closed-ended; tenure 6 years from final close (expected Aug 2033)", no performance figures. MASTER 7,738 -> 7,739.
- `tools/add_reckoner_funds.js`: its ADD entry and a `noReturns` option (1Y/3Y/5Y left empty); `tools/merge_reckoner.js`: the fund in the "DEBT AIF " keep list.

### Changed
- MF and ETF performance (Regular and Direct) and the MF benchmarks as on 15-Dec-2026 (`DATA_DATES.performance` "15th December 2026", the owner's decision of 17-Dec-2026: the first mid-month date); since inception on the real NAV date (D116). Three renames (Baroda BNP Paribas Multi Asset Allocation Fund among them). Base expense ratios of 30-Nov re-applied after the bake (D129).
- SIF Regular as on 15-Dec-2026 (`DATA_DATES.sif`); 7 SIFs now show a yearly rate. The 10 new SIFs in the file are not added (C107).
- SIF Direct as on 15-Dec-2026 (`DATA_DATES.sifDirect`) from the owner's 15-Dec Direct SIF file: 31 of 31 SIFs with a figure.
- PMS and AIF as on 30-Nov-2026 (`DATA_DATES.pms`) from the owner's "PMS and AIF Performance - November 2026" workbook: 20 PMS, 10 AIF (+ Alchemy Long Term Ventures Fund), the four benchmarks, Neo Yield Enhancer and Sundaram F.I.R.S.T. labels. Three PMS marked as on 31-Oct in the workbook, four APMI PMS and Karma Capital Jasmine keep their 31-Oct figures.
- Centricity Select 184 -> 186 (+ Alchemy Long Term Ventures Fund, December Reckoner; + UTI Multi Opportunities Fund II, the owner). Four track records as on 30-Nov-2026 (ICICI Prudential PIPE Fund, JioBlackRock Advantage World Equity, Alchemy India Long Term, Motilal Oswal Alternative Investment).
- Fund managers: 5 changed from the 15-Dec monitor. Exit loads: 13 that the 15-Dec monitor set to "NIL" (12 DSP equity funds, Kotak CRISIL-IBX AAA Financial Services Index - Sep 2027) are kept at November's text by the owner's choice (Gate B finding 1).
- Not changed: debt fund ranges (step 14b stops on a mid-month monitor; YTM 31-Oct stays), look-through, listed shares, risk matrix.

### Fixed
- `tools/lib/sif_direct.js` (`sameBenchmarks`): benchmark rows are compared without trailing empty cells, so a Direct SIF file with extra columns no longer fails the gate on equal values (C160); a unit test covers it.
- `tools/test/sif_direct.test.js`: the shipped SIF figures are checked on the sibling's own `DATA_DATES.sif` date, not a fixed 30-Nov date.

Record: `docs/update-log/2026-12_Dec-2026.md`.

## 2026-12-17 - Feature: the Market Update slides editable in the downloaded deck (TASK-108, D135; feat/editable-market-slides-2)

### Added
- `tools/update_market_slides.js --deck <desk .pptx>` (needs `--slides`): stores the desk's slides as `EXTRA_SLIDES.marketDeck` (a zip, 240 KB): the corner logo and slide numbers removed, hidden and off-slide shapes dropped, theme colours and fonts made literal, the desk master's background on each slide, each chart with the desk theme as an override and a new small workbook of its plotted values (the desk's working books and links to its files are never carried); the manifest keeps the deck's SHA-256, never its name. Refuses (exit 1) SmartArt, placeholders, a picture or theme background on the layout/master, animations, hidden slides, outside links, drawings in charts, literal chart data, file paths and e-mail addresses; prints every alt text. Without `--deck` a stored `marketDeck` is removed (a loud WARN).
- `site/index.html`: with `marketDeck` the full deck's six Market Update slides are first stand-ins (the picture as the background, the logo stamped on the slide, marked "Logo (Market Update slide)"); `saveMarketDeck` / `spliceMarket` (SheetJS `XLSX.CFB`, as `centreXlsx`) swap in the desk's slides after `pptx.write` and re-read the result. Any failure: one console warning and the deck saved as written, with the stand-ins (the deck is exported once: a second pptxgenjs export of the same deck adds table columns; `pptx.writeFile` only when `write()` gives nothing), no alert. `EXPORTS._mk` for the tests.
- `tools/test/market_deck.test.js` (35 checks); `tools/dev/compare_market.ps1` (step B5: the native slides against the pictures).
- `site/Centricity_ExtraSlides.js`: `marketDeck` from the desk's "Monthly Outlook Pagers- Dec 2026" (sha256 `f3e29b68...`, 6 slides, 9 charts); 2,740,740 -> 3,068,692 bytes. The pictures are unchanged (they are the fallback).

### Changed
- The full deck: the Market Update slides are the desk's own (editable text and shapes; Edit Data opens the plotted values); the deck is about 1.3 MB instead of 3.6 MB. Without `marketDeck` the picture slides on the CTY_* masters exactly as before. Single-tab decks and the Excel proposal unchanged (part-by-part equal to main's).
- `saveXlsx` uses the shared `canPostProcess` / `saveBytes` (same behaviour); `stampLogo` takes an optional alternative text.
- `tools/dev/check_pptx_bounds.js` finds a market slide by its logo's mark (one marked logo in the header box, none in the layout; the desk's text heights and shapes past the edge are listed, not problems); `tools/dev/render_pptx.ps1` writes a picture's alternative text; `tools/dev/rehearsal_cases.js`: the `slides` case rebuilds `marketDeck` with `--deck` (IDENTICAL to live).
- `tools/test/logo_ink.test.js` (58 checks: the stand-ins, no stand-in without `marketDeck` or in a single-tab deck); `tools/test/tool_inputs.test.js` (`--deck` without `--slides`, a missing deck).

### Notes
- `verify_page`: EXTRA_SLIDES 6 -> 7 keys; every other count unchanged; 0 script errors. Backup: `backups/2026-12-17_task-108/` (local).
- Checked: PowerPoint (alerts on) opens the deck with no repair prompt; text edits on all six slides; the nine chart workbooks embedded (not linked) and every plotted value in them; the native slides within 0.4-0.9/255 of the pictures; the 17 other slides pixel-identical to main's deck; the three fallbacks (a broken package, a count mismatch, an uncounted slide) each one warning and the picture deck; the fallback deck equal to main's but for the six stand-ins (Gate B fix: it was a second export, with extra table columns on slides 13, 17 and 18). Fonts a PC lacks are substituted (C157); chart workbooks hold the plotted values only (C158).

---

## 2026-12-16 - Feature: hybrid fund YTM / Avg M / Mod D in the tables and the debt analytics (TASK-107, D134; feat/hybrid-ytm)

### Added
- `site/index.html`: the Hybrid MF table (Section 4 / Live Output, the deck, the Excel "Hybrid MF" sheet) has YTM, Avg M and Mod D columns after the market-cap split (a dash when missing; Hybrid SIFs have none).
- `H.aggDebtScoped` returns `stats` (portfolio YTM, Avg Maturity, Mod Duration weighted by debt exposure: a debt fund by its amount, a hybrid fund by its amount x its debt part, renormalised over the funds with a figure; the Debt tab's exclusion set applies; direct bonds and MLDs carry none). Shown on the Debt tab, on the Debt Analytics slide (a small table above Top Issuers, laid out by the design system) and on the Excel "Debt Analytics" sheet, each with one footnote naming what the figures cover. `H.debtStatsText` and `H.debtStatsNote` format them.
- `tools/test/hybrid_ytm.test.js` (17 checks).
- Debt Analytics slide: the Top Issuers table is kept to one page; if the statistics table and a long skipped-funds note leave too little room, the last issuers are dropped and the heading says "Top N Issuers" (worst case rendered: 45 funds, 13 skipped, 16 issuers shown, one slide, no bounds problem).

### Notes
- No data changed: `verify_page` counts identical. Scale: MASTER ytm is a decimal (shown x100); Avg Maturity and Mod Duration are years.

---

## 2026-12-16 - Data: Tata SIF figures, Month End is the AUM date, 30-Nov SIF AUM (TASK-106, D133; data/2026-11-sif-tata)

- **Changed:** `tools/merge_sif_direct.js` and `tools/lib/sif_direct.js` no longer give a Direct SIF row an all-null entry for its Month End (the column is the AUM date); a NOTE is printed. `tools/merge_sif_monitor.js` gets `--skip-new` (existing SIFs updated, schemes not on the page listed as SKIPPED, not added). `tools/test/sif_direct.test.js` updated.
- **Data:** `site/Centricity_SIF_Refresh.js` only: Tata Titanium Active Asset Allocator gets Regular 1M and SI and launch 12-Oct-2026; the 30-Nov AUM of 28 SIFs; `SIF_DIRECT` re-baked (31 of 31 entries with a figure; Titanium Equity, Hybrid and Active Asset Allocator now show Direct). No other return changed. The 8 new SIFs wait for their IRR bands (C107).
- **Checks:** `verify_page`: SIF Direct 31 of 31, MASTER 7,738, 0 duplicates, 0 script errors; `npm test` 21 of 21.

## 2026-12-16 - Data: Market Update slides from the desk's updated December pager (TASK-109; data/2026-12-market-slides-2)

### Changed
- `site/Centricity_ExtraSlides.js`, `EXTRA_SLIDES.market` only: the six Market Update pictures re-rendered from the desk's 15-Dec-2026 pager (step B5, as TASK-099). Only the Debt slide differs from the 9-Dec pager: CPI inflation 6.17% in Nov-26 vs 6.09% in Oct-26 (was the October reading). File 2,741,256 -> 2,740,740 bytes; all gates PASS; `verify_page` counts unchanged, 0 script errors; `npm test` 21 of 21. Record: `docs/update-log/2026-12-16_task-109-market-slides.md`.

---

## 2026-12-16 - Fix: header subtitle kept whole at 1180 px (TASK-105; fix/header-subtitle)

### Fixed
- `site/index.html`, portal header: below 1280 px the title is 18 px (22 px above), so "Products Team · HNI / UHNI / Family Office" is no longer cut with "..." at 1180-1279 px (Guardian finding 2 of TASK-104). Measured at 1180/1280/1366/1920 px: header 72 px, subtitle and data-dates line whole, no overlap, nav tops unchanged, 0 console errors. No data change.

---

## 2026-12-16 - Feature: deck design (one logo place, table frame, centred figures), Excel analytics centred, portal data-dates line (TASK-104, D131; feat/output-design-dates)

### Added
- `site/index.html`, deck: four slide masters defined on every export (`pptx.defineSlideMaster`, single-tab exports included): `CTY_BAND` (black header band, gold strip, logo), `CTY_DARK` and `CTY_LIGHT` (logo only), `CTY_DIVIDER` (a white mask over the top of the divider art's vertical line, then the logo). The logo is drawn once per master in `LOGO_HEADER` (x 11.21, y 0.22, 2.02 x 0.44), in the ink its ground needs, plate included (`logoParts`). Image slides (Market Update, dividers, Disclaimer) carry their picture as the slide background (`slide.background = { data }`) so the master's logo shows above it.
- `site/index.html`, deck: `DS.FRAME` (1.5 pt black) and `frameRows(rows, nCols)`: every deck table gets a 1.5 pt black outside frame, inside lines unchanged (0.5 pt grey); spans honoured, new cell and options objects per draw. Used by `drawTable` and the two direct `addTable` calls (allocation grid, Net Asset Allocation breakdown).
- `site/index.html`, Excel: `centreXlsx(bytes, sheets)` and `saveXlsx(wb, name, sheets)`: the proposal workbook is written with `XLSX.write`, then the Equity Analytics and Debt Analytics sheets are centred from column B onward with SheetJS's own zip engine (`XLSX.CFB`, part of xlsx 0.18.5; no new library, no upgrade) and downloaded under the same file name. Without the zip engine, a Blob download or a text codec, or on any error, it saves through `XLSX.writeFile` exactly as before. `window.EXPORTS._xl.centreXlsx` (read-only, for tests); `window.EXPORTS._ds.frameRows`.
- `site/index.html`, portal: `window.dataDatesLine()` and a small italic line under the header title: every DATA_DATES date the dashboard shows, equal dates grouped ("Performance, analytics, shares and SIF as on 30th November 2026 · PMS/AIF as on 31st October 2026 · risk ratios as on 30th September 2026"); read at render, so a Section 7 upload updates it. The footer line is unchanged.
- `tools/test/xlsx_centre.test.js` (27 checks; 21 test files): the whole Excel main path with a stubbed download, values cell by cell equal to a plain export, B onward of the two sheets centred, column A and other sheets as written, the fallbacks.

### Changed
- Deck cover and native dividers (`applyDividerMaster`): the vertical line is black and runs from just below the logo (y 0.76) to the black bar (6.60), as on the image dividers; the beige circles are kept. The cover and native dividers use `CTY_LIGHT`; the image dividers `CTY_DIVIDER`. `LOGO_DIVIDER` (x 10.10) is gone: one logo place on every slide but the Thank You, which keeps its large closing mark (`LOGO_CLOSING`, picture + logo on the slide, no master).
- Deck alignment: Fund Performance figures (returns, Inc., AUM, market-cap split, YTM, Avg M, Mod D; benchmark and weighted rows), Portfolio Matrix figures (both tables), the Equity Analytics "% Eq" and Debt Analytics "%" columns and the Portfolio Liquidity "%" column are centred (names, group and benchmark label rows stay left). Net Asset Allocation amounts stay right-aligned.
- `applyMaster` draws the title, footer rule and page number only (band, strip and logo come from `CTY_BAND`). The ground of an image slide is measured under `LOGO_HEADER`.
- Portal header: the title and subtitle stay on one line (`.title-block`, `.title-row`); on a narrow screen the subtitle, then the date line, is cut with an ellipsis; the header stays 72 px.
- `tools/dev/render_pptx.ps1` writes a record per slide (layout name, background fill) and the layout's own shapes; `tools/dev/check_pptx_bounds.js` treats a picture background as full-bleed and checks one layout logo per slide inside the header box (a closing slide excepted) with no slide shape over it.
- Tests: the 8 recording PptxGenJS stubs get `defineSlideMaster` (and `addSlide(opts)` where masters are read); `pptx_layout.test.js` checks the frame of every table (pages of split tables and repeated exports included), the centred figures and the masters; `logo_ink.test.js` reads the logo from the slide's master and checks the divider line starts below it; `labels_notes.test.js` reads the logo box from the masters and has the date-line cases.
- Docs: OPERATING_MANUAL (deck section, traps), PRD, ARCHITECTURE, TESTING, INTERFACE_CONTRACTS, ARCHITECTURE_AND_DEPENDENCY_MAP, KNOWN_ISSUES_AND_REGRESSION_RISKS, DECISIONS D131, KNOWN_ISSUES C156, update log `docs/update-log/2026-12-16_task-104-output-design-dates.md`.

No data block and no sibling changed: `verify_page` output identical to the base (MASTER 7,738, Centricity Select 184, RISK_MATRIX 1,088, EQUITY_ANALYTICS 1,236, SIF Direct 28 of 31, 0 duplicates, 0 script errors).

## 2026-12-15 - Feature and data: Direct plans of SIFs in the Regular/Direct switch, as on 30-Nov-2026 (TASK-102; feat/sif-direct-plans)

### Added
- `site/Centricity_SIF_Refresh.js`: `var SIF_DIRECT`, the Direct figures of the 31 page SIFs (r1m, r3m, r6m, si, si_abs; an explicit null = no figure), copied into `window.DIRECT_PERF` on every load (only keys that are SIF row names, each entry cloned, in a try of its own), and the line `DATA_DATES.sifDirect`.
- `tools/merge_sif_direct.js` + `tools/lib/sif_direct.js` (monthly step 8b, dry run by default): the Direct and the Regular SIF file of one day; gates: plan of every row, heading "Absolute", launch-date cells, benchmark rows equal, one Direct and one Regular row per page SIF, Regular file = the page's Regular figures, the pair test (Direct minus Regular within [-0.05 pp, +0.05 pp + k x years x (1 + the Regular return of the period)], k = 2.5, D130), a Direct row whose Month End is not the NAV date held all null with a WARN, as-on = `DATA_DATES.sif`, the new sibling run in a sandbox. `--k` overrides k; `--clear` writes an all-null entry for every page SIF (a month without a Direct file).
- `tools/test/sif_direct.test.js` (37 checks; 20 test files): `H.toDirect` base-vs-head parity on every MASTER record, the two new rules, the sibling copy, the library, the tool on synthetic workbooks, the page upload still refusing a Direct SIF file.

### Changed
- `site/index.html` `H.toDirect`: an explicit null for a return (mtd, r1m to r10y, si) shows a dash in Direct mode; `si_abs` true or false comes with a Direct figure (a Direct SIF one year old or more shows a yearly rate, no "#"). No change for mutual funds (parity on all 7,738 records). The Direct button's tooltip names the Direct MF and SIF Monitors.
- `tools/lib/si_basis.js` `checkSifMonitor(m, nav, plan)`: plan 'Regular' (default, unchanged) or 'Direct'.
- `tools/verify_page.js`: the line "SIF Direct N of 31 with a figure, as on X" and its invariants (exit 1).
- Data: Direct SIF figures as on 30-Nov-2026 from `SIF 30 Nov Direct.xlsx` with `All SIF Reg_30 Nov 2026.xlsx` (re-issued 15-Dec-2026): 31 entries, 28 with figures; Tata Titanium Active Asset Allocator, Titanium Equity and Titanium Hybrid all null (C154; the last two: Month End 30-Sep-2026, the owner's "Dash in Direct only" of 16-Dec-2026). 103 of 103 tested pairs pass (smallest margin 0.046 pp, WSIF Equity Ex-Top 100 6M). Regular mode unchanged; the Regular AUM shows in both views (owner).
- Docs: PRD, ARCHITECTURE, OPERATING_MANUAL, MONTHLY_UPDATE_PROCESS (step 8b), INPUT_FILES, tools/README, TESTING, DEPLOYMENT, INTERFACE_CONTRACTS, ARCHITECTURE_AND_DEPENDENCY_MAP, the monthly-update skill, DECISIONS D130, KNOWN_ISSUES C107, C153, C154, C155, update log `docs/update-log/2026-12-15_task-102-sif-direct.md`.

## 2026-12-15 - Data: expense ratios as on 30-Nov-2026, base expense ratio for both plans (TASK-103; data/2026-11-3)

### Added
- `tools/merge_expense_exitload.js`: reads the month-end ("EXR_") expense workbook (title rows, `EXR_Expense Ratio Month End Date`, total and base ratio for both plans). New flags `--ratio base|total` (required for that layout, no silent default), `--month-end <YYYY-MM-DD>` (only rows of that month-end; required for that layout), `--accept-high "<Scheme Name>"` (a BER above 3% is written only with the owner's yes) and `--report <tsv>`. With `--ratio`, rows are skipped and listed, never written, for: another month-end, a blank ratio (never a fallback to the other ratio), no MASTER name, conflicting duplicates, records a sibling rebuilds on load (GIFT City, Offshore, SIF classes, and records a sibling removes, found by running the page and its siblings in a vm), a Direct figure with no DIRECT_PERF key. It counts the records left on another basis (`mixed basis`). New gates: the columns present, `rows dated <month-end>` (exit 1 at 0), unknown `--accept-high` names, a sibling missing or failing in the sandbox. The old layout without `--ratio` behaves exactly as before (old and new tool byte-identical on the Sep and Aug 2026 files, dry run and `--apply`).
- `tools/test/expense_ber.test.js` (40 checks): both layouts, the usage exits, the date filter (serial, Date, text), blank BER, duplicates, sibling-owned records, the 0-3% rule and `--accept-high`, no row of the month-end, `--exitload` alone.

### Changed
- Data: `MASTER.expense` <- the Regular base expense ratio (BER) / 100 and `DIRECT_PERF[].expense` <- the Direct BER / 100 from `Updated Expense Ratio Sheet.xlsx`, rows of 30-Nov-2026 only (the owner's instruction of 15-Dec-2026; the label stays "Expense"): 2,053 Regular and 1,648 Direct figures change (5 and 5 already equal; 21 and 20 had no figure before), on average 0.35 and 0.28 points lower where a figure existed; written range 0.01% to 2.10%. Nothing else in `index.html` changes; the siblings are untouched. Shown in the Section 6 Expense column and its weighted total, the data editor and the Master Data download (the deck and the proposal Excel carry no expense).
- Docs: MONTHLY_UPDATE_PROCESS step 7 (`--ratio base --month-end`; after every bake), INPUT_FILES 8 (the new layout, the BER rule), tools/README, OPERATING_MANUAL, KNOWN_ISSUES C151 (66 Regular and 69 Direct MF/Index/ETF figures keep an earlier total: the workbook has no BER row for them) and C152 (BER against returns net of the full TER).

## 2026-12-14 - Data: November look-through; old share names, fee words, Hybrid SIF text (TASK-100, TASK-101; data/2026-11-2)

### Added
- `tools/combine_analytics_parts.js`: joins an analytics workbook sent in parts into the one file per class the tools read (header once, footers dropped, rows unchanged; gates: same header, no scheme in two parts, the page parser's union, every scheme's holdings total in 30-130%). Dry run by default.
- `tools/test/names_labels_split.test.js` (45 checks) and two `tool_inputs.test.js` cases.
- C145: MASTER record "HEG Ltd." (Direct Equity), the demerged graphite company, ISIN INE0Y9J01020, the November vendor name (the owner's choice of 14-Dec-2026): Capital Goods, SEBI class "Others" as the vendor gives it, no market cap and no returns (no source). MASTER 7,737 -> 7,738.

### Changed
- Look-through (EQUITY/HYBRID/DEBT_ANALYTICS) as on 30-Nov-2026 from the owner's files of 14-Dec (equity in three parts, combined): `merge_analytics.js`, `fill_variant_analytics.js`, `rekey_sif_analytics.js`, no bake. `DATA_DATES.analytics` "30th November 2026". EQUITY_ANALYTICS 1,222 -> 1,236 (the new entry of the HDFC 70:30 G-Sec index fund removed on the owner's choice: it would have counted as 100% equity). Residual older entries: KNOWN_ISSUES C148.
- C146: `prev_name` "Hind Rectifiers Ltd." on Hirect Ltd.: saved and shared proposals and allocation sheets with the old name load Hirect. "HEG Ltd." is now the graphite company's own record, so a saved proposal holding "HEG Ltd." opens that company, not HEG Advanced Materials (the owner's choice).
- C118: the 1Y pill in the picker and the switch list says "before fees" (Neo Yield Enhancer) or "not confirmed as after fees" (Sundaram F.I.R.S.T. Debt PMS, Inquant Debt Plus Fund); with the user's own 1Y/3Y/5Y the row label reads "(Before fees; as on 31-Oct-2026, except 1Y)" and the fees note leaves the fund out once every 1Y/3Y/5Y it prints is the user's.
- C117: the Hybrid SIF category text (page and SIF file fallback) ends "previously restricted to AIFs. How often units can be redeemed depends on the scheme."

### Scope
- Nothing of the contract left out (C115 was out of scope).

Record: `docs/update-log/2026-11_Nov-2026.md`, Run 2. Not merged: Gate B and the release record by the Moderator (D128).

---

## 2026-12-10 - Market Update slides December 2026, November data (TASK-099)

### Changed
- `EXTRA_SLIDES.market` in `site/Centricity_ExtraSlides.js`: the six slides of the desk's "Monthly Outlook Pagers- Dec 2026" (November 2026 data: two equity, debt, gold, Brent crude, overall outlook) replace the eight of November (the one-off of D107). Written by `tools/update_market_slides.js` from PowerPoint renders at 2001 x 1125, baked-in logos and slide numbers removed; the dividers, the disclaimer and the thank-you slide are byte-identical. No other deploy file changed.

Record: `docs/update-log/2026-12-10_task-099-market-slides.md`. Live 10-Dec-2026 (PR #105, `2b45d3f`; site S29).

---

## 2026-12-07 - Moderator handover MOD-04 -> MOD-05 (docs only)

### Added
- `docs/handover/continuations/MOD-04_TO_MOD-05_SUCCESSOR_PROMPT_2026-12-07.md`: the successor prompt for Moderator Altair (M5), short form of D120 (OPERATING_SYSTEM section 8). MOD-04 hands over at its third compaction.

### Changed
- `docs/handover/continuations/README.md` section 10: the index row. `CHAT_REGISTRY.md`: MOD-04 handing over, MOD-05 starting. `docs/PROJECT_STATE.md`: the handover line. No `site/`, `tools/` or workflow file changed.

---

## 2026-12-07 - Data: the three two-name share records (TASK-098, D127)

### Removed
- `window.MASTER`: "Hind Rectifiers Ltd." and "HEG Ltd." (the old names of the ISINs that "Hirect Ltd." and "HEG Advanced Materials Ltd." now carry) and "JB Chemicals & Pharmaceuticals Ltd." (amalgamated into Torrent Pharmaceuticals, which is on the page; no successor record). MASTER effective 7,740 -> 7,737.

### Changed
- Hirect Ltd. (ISIN INE835D01023): 3M -30.49%, 6M -23.78%, 1Y +11.17%, 2Y +15.91%, 3Y +40.60%, 5Y +58.81% a year; HEG Advanced Materials Ltd. (ISIN INE545A01024): 3M +4.89%, 6M +34.76%, 1Y +44.71%, 2Y +31.44%, 3Y +32.59%, 5Y +16.13% a year. The returns as on 30-Nov-2026 come from `fetch_stock_returns.js` with the rules of PR #98 (the 4-Dec prices; only the break checks of the two BSE price lines were asked, both without a break), merged with `merge_direct_equity_returns.js`. HEG Advanced Materials keeps Excel's demerger-adjusted figures (C139). Market caps unchanged. No `prev_name` (C146). C144 closed.

Record: `docs/update-log/2026-12-07_task-098-two-names.md`.

## 2026-12-07 - Release record of PR #101 (TASK-098, D127) (docs only)

### Changed
- Registers: TASK-098 DONE (PR #101, merge `b15b109`, push run 47741704652 success, verify and publish at the first try); the claim recorded now; INTEGRATION_AND_REGRESSION_LOG row #101 with Gate B and the incident; DECISION_LOG; CHAT_REGISTRY (OPS-05 finished TASK-098, holds nothing); project-control README numbers; `docs/PROJECT_STATE.md`, the CLAUDE.md headline.
- PR #101 (OPS-05, branch `data/2026-12-two-names` from `477bb0d`; heads `7af489f`, then `7426996`, the D127 index row's Area cell, added after Gate B): the owner's answer of 7-Dec-2026, "Use the three choices". Site content S28: index.html 6d659878..., the other six files unchanged; live 7 of 7 equal `site/` at `b15b109`. `verify_page`: MASTER 7,737, Select 184/184, PMS 696 / AIF 10 / benchmarks 4, PMS_PERF_ALIAS 29 (1 null), RISK_MATRIX 1,088, EQUITY_ANALYTICS 1,222, 0 duplicates, 0 script errors; `npm test` 17 files.
- Gate B (ARC-01) GO WITH CONDITIONS: (1) the D127 index row's Area cell, fixed in `7426996` (DECISIONS.md only; CI verify passed on it); (2) TASK-098 had no claim row on `origin/main`: claim on MOD-04's word, single writer, recorded now; (3) ARC-01 rates the risk High (an applied owner decision, records removed); MOD-04 accepts High as the label for the record. No contract was written: the owner's approval was verbatim and narrow, and Gate B ran on the diff. Gate C: `npm test`, `verify_page`, financial-data-reviewer GO WITH CONDITIONS (in C144), scripted scan PASS.
- Open for the owner: C145 (the new HEG Limited is not added), C146 (no `prev_name`; a saved proposal with a removed name drops it).

### Fixed
- C144 closed by D127.

### Incident (recorded as it happened)
- While making fix (1), a script of MOD-04's failed at every git step and then pushed an empty ref. That deleted the remote branch `data/2026-12-two-names` and closed PR #101. MOD-04 restored the branch at the same head `7af489f` within about a minute and reopened the PR. No commit was lost. Cause: Git Bash path conversion was off while the paths were in /c/... form, and the script did not stop on errors. Lesson: check each step's output before any push; never push a ref built from a variable without testing that it is not empty.

---

## 2026-12-06 - Release record of PR #97, #98 and #99 (TASK-097, TASK-085, TASK-096) (docs only)

### Changed
- Registers: TASK-097 DONE (PR #97, `b50fcae`, push run 47676992900 success), TASK-085 DONE except the two-name choices (PR #98, `9f1eb3e`, push run 47678413281 success), TASK-096 DONE (PR #99, `247f16f`, push run 47680583996 success); the three claims released; INTEGRATION_AND_REGRESSION_LOG rows #95 to #99; DECISION_LOG; CHAT_REGISTRY (OPS-05 and OPS-06 hold nothing); project-control README numbers; `docs/PROJECT_STATE.md`, the CLAUDE.md headline.
- Site content S26 after #98 (index.html 63175a40) and S27 after #99 (index.html 4e5170b3, Centricity_IRR_Offshore.js d2db086d; SIF 4519653b, June e6ba23e6, PMS_AIF_Terms 4ba0a0ba, ExtraSlides fc355f0a, robots d6add17b unchanged). PR #97 changed no `site/` file (site stayed S25). Live 7 of 7 equal `site/` after each merge. `verify_page`: MASTER 7,740, Select 184/184, 0 duplicates, 0 script errors; `npm test` 17 files.
- Gate B: #97 GO (High risk, workflow); #98 first STOP (five two-name records changed), fixed, then GO; #99 GO WITH CONDITIONS (the claim named only index.html and was extended to the IRR sibling on MOD-04's word before the merge; stale headline documents, fixed here).
- PR #96 (`d3aa835`) was the record of D126 and the claims.

### Fixed
- C140 (the publish race): in the push run of #97 the new wait ran, the deploy succeeded at the first try and the retry was skipped. The manual re-run stays as the fallback.

### Added
- `docs/KNOWN_ISSUES.md` C144 (P3): the five two-name share records show a dash until the owner chooses the names.

### Notes
- Shares as on 30-Nov-2026 (#98): 26,291 figures of 4,831 shares change (1,235 gain a figure, 1,151 become a dash, 23,905 new values); losses 3Y 208 of 3,859 (5.4%), 5Y 203 of 3,542 (5.7%); the 30-Sep proof 94.9% by share (D126 accepts it). The financial review found the figures equal the workbook (27,857 of 27,858; Mrugesh Trading 1Y is over the gate and shows a dash). Five records (HEG Ltd., HEG Advanced Materials, Hind Rectifiers, Hirect, JB Chemicals & Pharmaceuticals) show a dash until the owner chooses (Moderator decision: their 30-Sep figures would sit under the 30-Nov date, and "HEG Limited" now names another, newly listed company).

## 2026-12-06 - Data: two old Quantum gold records out, Zerodha CASE BSE Top 10 Banks ETF in (TASK-096, D126)

### Removed
- `window.MASTER`: "Quantum Gold Fund ETF" and "Quantum Gold Saving Fund-Reg(G)", the names of "Quantum Gold ETF" and "Quantum Gold ETF FOF-Reg(G)" until May 2026 (same launch dates and manager; the monitors list only the new names since 30-Jun-2026; the old records showed a dash since D125). Their two keys in `site/Centricity_IRR_Offshore.js` `var IRR` go with them (as for the matured funds of TASK-090; header count 2056 -> 2054). C81 closed.

### Added
- `window.MASTER`: Zerodha CASE BSE Top 10 Banks ETF (launched 29-Oct-2026), Equity / Index Fund, 11-13% like every bank ETF, manager from the Regular monitor of 30-Nov-2026; 1M and month-to-date 19.39%, since launch 19.39% absolute with "#" (the monitor's yearly rate settled as the bake does). AUM, expense, exit load and market-cap split are not in the monitor and stay empty. C134 closed.
- MASTER effective 7,741 -> 7,740; 0 duplicates.

Record: `docs/update-log/2026-12-06_task-096-mf-small.md`.

## 2026-12-06 - Data: listed shares as on 30-Nov-2026 (TASK-085, D125, D126)

- The returns of the listed shares (3M to 5Y) as on 30-Nov-2026, calculated from Excel's price history with the owner's method; a share without a price, or with a doubtful figure, shows a dash. `DATA_DATES.stocks` 30th November 2026. 26,291 figures of 4,831 shares change; 3Y and 5Y lose 5.4% and 5.7% (`--allow-coverage-drop`, D126).
- Three companies with two names (Hind Rectifiers / Hirect, HEG Ltd. / HEG Advanced Materials, JB Chemicals & Pharmaceuticals): the five two-name records show a dash until the owner chooses the names; no record removed or renamed.
- 6-Dec-2026, after the financial review of 4-Dec-2026: a return is corrected only where a one-day break in the price series matches the vendor file; every doubtful return is a dash. The workbook stays local.
- New: `tools/fetch_stock_returns.js` with `fetch_stock_returns.ps1`, `tools/test/stock_returns.test.js`; `--blank-missing` in `merge_direct_equity_returns.js`. C138, C139.

Record: `docs/update-log/2026-12-04_share-returns.md`.

## 2026-12-06 - Fix: the publish step waits and retries once (TASK-097, C140, D126)

### Fixed
- `.github/workflows/pages.yml`, job `publish` only: a 10 s wait after `upload-pages-artifact`; the first `deploy-pages` (`id: deployment`) has `continue-on-error: true`; if it failed, a 30 s wait and one more `deploy-pages` (`id: deployment_retry`, same pin, same inputs). The job takes the retry's result, so two failures still turn it red. The environment URL comes from whichever step deployed. The `verify` job, triggers, permissions, concurrency, environment, pins and the uploaded folder (`site`) are unchanged; no new action.

### Changed
- `docs/KNOWN_ISSUES.md` C140 (fixed in the workflow; the manual re-run stays as the fallback), `docs/MONTHLY_UPDATE_PROCESS.md` step 6, `docs/DEPLOYMENT.md` flow. No `site/` or `tools/` file changed.

## 2026-12-06 - Docs: the owner's decisions of 6-Dec-2026 (D126); claims of TASK-085, TASK-096, TASK-097 (docs only)

### Added
- `docs/DECISIONS.md`, `docs/project-control/DECISION_LOG.md`: D126 (publish the share returns as on 30-Nov with dashes allowed, widening D125 for this release; remove two old Quantum gold records; add Zerodha CASE BSE Top 10 Banks ETF; wait and retry in the publish step).
- `TASK_REGISTER`: TASK-096 and TASK-097 (next free TASK-098); TASK-085 IN PROGRESS. `ACTIVE_CHANGE_REGISTER`: three claim rows (TASK-085, TASK-096, TASK-097), in force on MOD-04's word. `CHAT_REGISTRY`: OPS-05 holds TASK-085 then TASK-096; OPS-06 holds TASK-097.

### Changed
- `docs/KNOWN_ISSUES.md` C140: fix approved (D126, TASK-097). `docs/PROJECT_STATE.md`, the CLAUDE.md headline, `docs/project-control/README.md` (next free D127, TASK-098). No `site/`, `tools/` or workflow file changed.

## 2026-12-04 - Release record of PR #94 (the small fixes, TASK-095) (docs only)

### Changed
- Registers: TASK-095 DONE (PR #94, `fa9bcd6`, push run 47365219703 success, site S25: index.html 04122187, Centricity_SIF_Refresh.js 4519653b; the other five files unchanged; live 7 of 7); EX-03 finished; the claim released; INTEGRATION_AND_REGRESSION_LOG rows #93 and #94; DECISION_LOG; project-control README numbers; `docs/PROJECT_STATE.md`, the CLAUDE.md headline.
- Checks of #94: `npm test` 16 of 16 files; `verify_page` counts unchanged; independent browser, Excel and PowerPoint check 6 of 6; Gate B GO (minor findings only).
- Documents made true after Gate B: Master Data has 32 columns (PRD, INTERFACE_CONTRACTS), `parseSif` refuses Direct plans, the new `H` keys `apmiNote`, `APMI_SOURCED`, `roundPct`, 104 `H` keys (ARCHITECTURE_AND_DEPENDENCY_MAP), the page names APMI (DECISIONS).

### Added
- `docs/KNOWN_ISSUES.md`: C140 (the publish race), C141 (a two-digit year in the SIF file name), C142 (the Direct test reads footnotes), C143 (one third and a typed 33.34); all P3.
- `docs/MONTHLY_UPDATE_PROCESS.md`: one sentence on re-running a failed publish job.

### Notes
- The publish job failed in the push runs of PR #91 and PR #93 (no "github-pages" artifact found, although the upload had just succeeded); no `site/` file was in either. Re-run attempt 2 of the run of #93 succeeded. Cause INFERRED: a timing race at GitHub.

## 2026-12-04 - Small fixes: minimums, a label, an exact minimum, the SIF upload, APMI as the source (TASK-095, `fix/small-fixes-dec`)

### Changed
- The category texts of Equity PMS, Debt PMS, AIF CAT III and AIF CAT II say "from Rs 50 lakh" or "from Rs 1 crore" and that some strategies or funds need more (C117, the minimums).

### Added
- Master Data download: a last column `ret_note` with the label of the returns that are before fees or not confirmed as after fees: Neo Yield Enhancer, Sundaram F.I.R.S.T. and Inquant (C118, the download).
- The note "Source: APMI (www.apmiindia.org) for the returns of ..." under the PMS performance table on screen, in Excel and in the deck, with the names held (C120, D122). The list `H.APMI_SOURCED` is kept in step 15b.
- `tools/test/small_fixes.test.js` (41 checks).

### Fixed
- "+ Add" and the % field no longer round a fund at exactly its minimum to just below it, which blocked the downloads (C116).
- SIF upload: a file of Direct plans is refused, every sheet is checked before anything is written, and a file without a matching scheme no longer changes the SIF date (C127, C128).

### Notes
- No data block changes. C115, the Hybrid SIF text (C117) and the 1Y pills and own 1Y figures (C118) are ready and wait for the owner; the exact words are in `docs/KNOWN_ISSUES.md`.

## 2026-12-04 - Release record of PR #92 (November 2026); claim of the small fixes, TASK-095 (docs only)

### Changed
- Registers: TASK-094 released (PR #92, `e1fcec7`, site S24, live 7 of 7); the share returns as their own row (branch `data/2026-11-shares`, waiting for the owner; TASK-085 IN PROGRESS); the claim of TASK-095 (EX-03, branch `fix/small-fixes-dec`, Material); CHAT_REGISTRY (EX-03 active, OPS-06 reserve), INTEGRATION_AND_REGRESSION_LOG rows #91 and #92, DECISION_LOG, project-control README numbers.
- `docs/PROJECT_STATE.md`, the November update log and the CLAUDE.md headline (shortened to today's dates and counts; older releases point to PROJECT_STATE).
- Recorded: the push run of PR #91 failed in its publish job (the next push published).

## 2026-12-04 - Nov-2026 data: mutual funds, ETFs and SIFs as on 30-Nov-2026 (TASK-094, `data/2026-11`)

### Changed
- Returns, AUM, expense ratios and managers of the mutual funds and ETFs (Regular and Direct), the benchmarks and the SIFs: 30-Nov-2026. 20 new funds; 21 Zerodha funds read "Zerodha CASE ...". MASTER 7,721 to 7,741.
- A fund under one year shows its absolute return since launch with "#" (243 funds, 179 Direct plans, 25 SIFs); five SIFs over one year show a yearly rate (D116, D123).
- Debt mutual fund ranges from the category average YTM of 31-Oct-2026: 462 of 490 change (D117, D121, D124). First run of step 14b.
- Ten funds whose names are in neither of the last two monitors show a dash instead of old returns (D125). One leftover look-through entry of a matured fund is deleted.

### Fixed
- PMS, AIF and listed shares carry their own date on screen, in Excel and in the deck: 31-Oct-2026, 31-Oct-2026 and 30-Sep-2026 (C30, C104). The three debt PMS are now in the PMS table on screen and in Excel, as in the deck. The index rows of an unlisted share (group "Other") carry "(as on 31st October 2026)" in their name.

### Added
- D124 (the debt range method and its settings), D125; D89 corrected: a script can read Excel's price history. C131 to C137. Checks of the dates in `labels_notes.test.js`.

Record: `docs/update-log/2026-11_Nov-2026.md`. Look-through stays 31-Oct-2026, PMS, AIF and Select 31-Oct-2026, listed shares and the Portfolio Matrix 30-Sep-2026. The share returns as on 30-Nov wait for the owner (branch `data/2026-11-shares`).

## 2026-12-04 - Release record of PR #89 and PR #90; claim of the November 2026 MF cycle (docs only)

### Changed
- Registers: TASK-091B (PR #89, `abdfd72`, site S23) and TASK-091A (PR #90, `30a9cbe`) released; TASK-091 VERIFIED COMPLETE; the claim of the November 2026 MF cycle (TASK-094, OPS-05, `data/2026-11`, High risk this once); CHAT_REGISTRY, INTEGRATION_AND_REGRESSION_LOG rows #88 to #90, DECISION_LOG, project-control README numbers.
- `docs/KNOWN_ISSUES.md`: C127 to C130 added.
- `FILE_OWNERSHIP_AND_CHANGE_CONTROL.md` section 7: a change of `si_checks.json` or `debt_ytm_map.json`, or an override flag of `debt_ytm_bands.js`, makes a refresh High risk.
- `MONTHLY_UPDATE_PROCESS.md` and the `monthly-update` skill, step 14b: the `--direct-monitor` flag, and that it runs after the launches and the last bake.
- `OPERATING_SYSTEM.md`: a fallback wake-up for work while the owner is away. PROJECT_STATE, the CLAUDE.md headline and both update logs say "merged".


## 2026-12-04 - The monthly debt range tool (TASK-091A, D117, D121 point 6; `data/2026-12-task091a-debt-ranges`)

No file of `site/` changes.

### Added
- `tools/debt_ytm_bands.js`, step 14b of the monthly order: the indicative ranges of the debt mutual funds from the month's category average YTM, and the date of their footnote. Checks A to S stop the run on old, incomplete or misdated data; a workbook for the owner each time.
- `tools/data/debt_ytm_map.json`: the 17 settings ("pending, D124"), the category map, the approved new funds, and one month's answer about fund houses that did not update (November 2026: Canara Robeco from the Direct monitor, Shriram left out).
- `tools/test/debt_ytm_bands.test.js` (104 checks); two cases in `tool_inputs.test.js`.

### Changed
- The monthly process, the skill, the tool index and the input guide describe step 14b, its overrides and what to ask the desk for.

## 2026-12-03 - Since-inception returns: absolute ones marked "#" (TASK-091B, D116 point 4, D123; `data/2026-12-task091b-abs-si`)

### Added
- The fund performance tables (screen, Excel, deck) mark an absolute since-inception return with "#" and explain it in one note. It stays out of the Portfolio Weighted since-inception return. At once: 30 SIF, 4 PMS and AIF figures and 2 labelled records; mutual funds and ETFs follow with the November bake.
- `H.isAbsoluteSi`, `H.perfWeighted`; `tools/lib/si_basis.js`, `tools/lib/page_guard.js`, `tools/data/si_checks.json`; `tools/test/absolute_si.test.js` (132 checks); four lines in `verify_page.js`; the column `si_abs` in Master Data.

### Changed
- `bake_month.js` converts the yearly rate of a fund under one year to the absolute return, and stops on a wrong NAV date, a changed heading or an implausible figure. `--nav-date` and `--nav-date-direct` are required.
- `merge_sif_monitor.js` requires `--nav-date`, accepts only the Regular file, and gives SIFs over one year a yearly rate.
- An MF upload in the page leaves the since-inception cell of a fund under one year empty for that session.
- A fund under one year no longer loses its since-inception figure beyond 300% (D103); UTI BSE India Sector Leaders ETF stays blank until the desk answers (D123).

### Fixed
- The debt-fund exclusions follow a renamed fund (C97). C66 fixed in code; C51 partly.

### Notes
- No data block changes. Rollback rule: `docs/DEPLOYMENT.md`. New in KNOWN_ISSUES: C121 to C125.

---

## 2026-12-03 - Release record of PR #86 (TASK-093 group B); C115 to C120; claim of TASK-091B (docs only)

### Changed
- `docs/project-control/ACTIVE_CHANGE_REGISTER.md`: TASK-093 group B released at the merge of PR #86 (`d40724f`, 3-Dec-2026; site content S22, live 7 of 7); the claim for TASK-091B (OPS-04, branch `data/2026-12-task091b-abs-si`).
- `docs/DECISIONS.md` D121: Northern Arc's own 9.21% also counts in proposals and totals; the owner's "Yes, publish". Status: groups A and B published.
- `docs/KNOWN_ISSUES.md`: C115 to C120 added.
- `docs/MONTHLY_UPDATE_PROCESS.md` and the `monthly-update` skill: step 15b, the APMI lookup (D122).
- Stale text corrected: `INTERFACE_CONTRACTS.md` (12 records carry `track` or `ret_note`) and `ARCHITECTURE.md` (`applyPmsPerformance` skips either).
- Registers (TASK, REQUIREMENTS REQ-097 DONE, CHAT_REGISTRY, INTEGRATION_AND_REGRESSION_LOG rows #85 to #87, DECISION_LOG, project-control README), the group B update log, PROJECT_STATE, CLAUDE.md headline.

---

## 2026-12-03 - Ranges, labelled records, notes, liquidity and Select cards (TASK-093 group B, REQ-097, D121; `data/2026-12-task093-group-b`, PR #86, merge `d40724f`)

### Added
- Six GIFT City funds (all "(Outbound)"): BeeGlobal Partners FoF, Edelweiss Greater China Fund, Marcellus Global Equity, HDFC International Developed, HDFC International Emerging,
  Franklin US Equity IFSC: MASTER effective 7,715 -> 7,721; `NEW_GIFT` 60 -> 66. `prev_names` "Edelweiss Greater China" keeps an upload of the rupee fund's old name.
- Three more records in `track` (performance tables only): JioBlackRock Advantage World, Aditya Birla Emerging Market (US dollar), Edelweiss Greater China Fund. Inquant left `track`: 8 in all (were 6).
- One sentence under the tables names the held funds whose past returns are before fees or not confirmed as after fees (`H.returnFeesNote`, `H.feeLabel`): screen, Excel, and the deck's Fund Performance slides that hold one.
- Tags: "Fresh investment restricted" (`H.RESTRICTED_INTL`, 64 rupee international mutual funds), "Closed to new investments" (`H.CLOSED_FUNDS`, Stallion Asset Core Fund),
  "Not for resident Indians" (every "(Inbound)" GIFT City fund, 39), "Focused List" (`H.FOCUSED_LIST`, 10 funds). One note under the tables on screen, in Excel and on the Investment Option slides
  when such a fund is held (`H.statusNote`). Nothing is blocked.
- `H.BEFORE_PERF_FEE`, `H.MIN_BY_NAME`; `window.H` 80 -> 97; component `FundTags`.
- `tools/test/status_notes.test.js` (87 checks; 64 deliberate breaks, 64 caught).

### Changed
- Ranges: nine debt PMS and AIF (printed target less the fixed fee only) and 10 existing international funds (rupee terms; the six new ones have their own). Four debt funds stand before a performance fee: "before performance fee"
  beside the range, and the note reads "Indicative returns are post-expense and pre-tax, and before the performance fee for <names>." (`H.returnBasisNote`, deck fallback disclaimer too).
- Own printed returns as on 31-Oct-2026 in the proposal and its totals (the owner's corrections, 3-Dec-2026): 1Y of Neo Yield Enhancer 10.73% -> 11.25% (before fees), Sundaram F.I.R.S.T. 10.00%* -> 8.26% and Inquant Debt Plus
  12.50%* -> 11.09% (both not confirmed as after fees). `applyPmsPerformance` skips a record with `track` or `ret_note`. Northern Arc shows its own after-fee returns. `H.TRACK_NOTE` names US dollar records and those of another fund or strategy only.
- Liquidity (`LIQ_OVERRIDE` 27 -> 51): all 31 SIFs Open Ended ("Redemption as per the scheme's terms"; `LIQUIDITY_MAP`), 13 GIFT City funds and Inquant Open Ended with their printed terms.
- 23 of 24 retirement and children's funds name the 5-year lock-in or the age limit (`H.exitLoadFor`).
- 44 Centricity Select cards corrected from the November 2026 Reckoner one-pagers, with the row "Updated from: Investment Reckoner, November 2026"; undated returns removed.
- Minimum investment: four PMS/AIF minimums by name (`H.MIN_BY_NAME`); every SIF Rs 10 lakh per investor and fund house, the SIFs of one fund house counted together
  (`H.minNeeded`, `H.minText`); below it the downloads are disabled, as for PMS and AIF.
- `fund_terms.test.js` 154 -> 210 checks. `npm test` 13 of 13 files. `PERF_KEEP_NAME` is empty.

### Notes
- Not published: waiting for the Gate B review and the owner's yes. New KNOWN_ISSUES C108 to C114; C105 extended. The "Fresh investment restricted" tag and the per-fund-house SIF rule are
  still to be confirmed by the owner. Record: `docs/update-log/2026-12-03_task-093b-ranges-notes-cards.md`.

## 2026-12-03 - Release record of PR #83 (TASK-093 group A); D121; C102 to C107 (docs only)

### Changed
- `docs/project-control/ACTIVE_CHANGE_REGISTER.md`: TASK-093 group A released at the merge of PR #83 (`6c3e3a5`, 3-Dec-2026, after Gate B and the owner's yes);
  the claim for group B (OPS-03).
- `docs/DECISIONS.md` D121: the owner's answers on TASK-093 (ranges, notes, liquidity words, records, the Reckoner one-pager rule). DEC-OPEN-27 answered;
  TASK-065 closed.
- `docs/KNOWN_ISSUES.md`: C41 and C98 closed; C102 to C107 added.
- `docs/MONTHLY_UPDATE_PROCESS.md` and the `monthly-update` skill: one line, the Reckoner is the main source and every one-pager is read.
- Registers: TASK_REGISTER, CHAT_REGISTRY (MOD-04 session, MOD-03 retired, OPS-02 completed, OPS-03 planned), INTEGRATION_AND_REGRESSION_LOG (baseline S21, rows
  #82 to #84), REQUIREMENTS_AND_CHANGE_REGISTER (REQ-097), DECISION_LOG, INTERFACE_CONTRACTS, project-control README, PROJECT_STATE, CLAUDE.md headline.

---

## 2026-12-03 - Lock-ins, exit loads, one-pager returns and index rows (TASK-093 group A, REQ-097; `data/2026-12-task093-corrections`, PR #83)

### Added
- Silverdale Target Return Fund Jun 2030 (Offshore Funds): MASTER effective 7,714 -> 7,715.
- `track` and `ret_note` on six records: returns that only the fund performance tables show, with a label that says whose record it is,
  the currency and the date. They never enter a total.
- `tools/test/fund_terms.test.js` (154 checks).

### Changed
- Exit loads of 70 funds read differently: 30 corrected from the Reckoner, the fund list and the MF Monitor, 40 ELSS funds now name the 3-year
  lock-in.
- Portfolio Liquidity: 25 existing funds take their printed terms. 13 of them move from Close Ended to Open Ended, and Vedartha Series 1 moves to Close Ended
  (5 years, +1 +1). These percentages change in proposals made earlier when they are opened again.
- The note behind "*" (deck, Excel, screen) reads "Not past performance: ... where no after-fee rupee return of the fund itself is available for this
  period". It said that no return is published, which is no longer true for the funds with a labelled record.
- The fund performance tables show a dash where the figure was only the middle of the expected range (D114 point 2).
- Category texts: GIFT City and Offshore Funds no longer say that they stay outside the LRS limit; Debt AIF no longer promises a multi-year lock-in.
- Tenure of 5 funds, 9 rows on 8 Centricity Select cards, 5 more accepted fund names for uploads.

### Fixed
- The four index rows under the PMS and AIF tables showed values of May 2026; they now follow the monthly figures (C41).
- The MF Monitor parser also reads the exit load under the heading "Remark" (31 of 47 sheets; C98).

## 2026-12-03 - How the project is run (D120); project history; MOD-03 hands over to MOD-04 (docs and agent settings)

### Added
- `docs/project-control/OPERATING_SYSTEM.md`: Moderator, workers, models, reviews, usage, memory, succession, transfer package.
- `docs/PROJECT_HISTORY.md`: the compact history, to be extended twice a month.
- `docs/handover/continuations/MOD-03_TO_MOD-04_SUCCESSOR_PROMPT_2026-12-03.md`.

### Changed
- `docs/DECISIONS.md` D120; `CLAUDE.md` (Project control) and the change-control file point to the new rules.
- `.claude/agents/`: `docs-keeper`, `qa-verifier`, `release-manager`, `repo-archaeologist` and `security-reviewer` default to Sonnet.
- `CHAT_REGISTRY.md`, `DECISION_LOG.md`, the READMEs, `docs/PROJECT_STATE.md`.

## 2026-12-03 - Release record of PR #81 (TASK-092: logos); claim for TASK-093 group A; C99 (docs only)

### Changed
- `docs/project-control/ACTIVE_CHANGE_REGISTER.md`: TASK-092 released at the merge of PR #81 (`1e01a66`, 3-Dec-2026, after Gate B
  and the owner's yes); the claim for TASK-093 group A (OPS-02).
- `docs/DECISIONS.md` D119: the owner kept the default Centricity logo as it is.
- `docs/KNOWN_ISSUES.md`: C68 closed; C99 (Direct since-inception returns beside the Regular launch date).
- `docs/OPERATING_MANUAL.md`: two sentences on the logos corrected (SVG and very large uploads; an export at the moment of a switch).
- `REQUIREMENTS_AND_CHANGE_REGISTER.md`: REQ-096 and REQ-097. `CLAUDE.md`: the headline notes D119.
- `TASK_REGISTER.md`, `CHAT_REGISTRY.md`, `INTEGRATION_AND_REGRESSION_LOG.md` (baseline `1e01a66`, rows #80 and #81),
  `DECISION_LOG.md`, `docs/project-control/README.md`, `docs/PROJECT_STATE.md`.

## 2026-12-02 - Logos: the real OneDigital mark, readable on every surface; Invictus preset removed (TASK-092, D119, REQ-096; `fix/logo-ink`)

### Changed
- `site/index.html`: the OneDigital preset is the genuine Centricity mark with "Together Forward" (from the desk's own original,
  not redrawn). Every logo is drawn in white on dark surfaces and in black on white ones, presets and uploads alike, from one
  picture. A mark with a second tone or a colour is never recoloured; where too much of it would not show it stands on a
  plain plate. On the cover and the dividers the logo sits 1.11 in further left, clear of the vertical line.

### Removed
- `site/index.html`: the Invictus logo preset. The default Centricity logo, which reads "Invictus Private Wealth", stays (D119),
  and so do the "(Invictus)" bond names.

### Fixed
- The logo could not be read on the cover, the three dividers and the Thank You slide, whichever logo was picked (C68).
- `site/Centricity_ExtraSlides.js`: the stray "1" in the bottom band of the Investment Options divider is gone (key
  `portfolioDivider` only; C68 closes at the merge).
- The native Annexure divider, used only when the image sibling is missing, carries the logo like the other slides.

### Added
- `tools/test/logo_ink.test.js` (50 checks).
- Docs: OPERATING_MANUAL ("The surface decides the ink"), PRD, ARCHITECTURE, TESTING, INTERFACE_CONTRACTS,
  ARCHITECTURE_AND_DEPENDENCY_MAP, KNOWN_ISSUES (C68, C100); record `docs/update-log/2026-12-02_task-092-logos.md`.

## 2026-12-02 - D119 and the claim for TASK-092 (logos); TASK-093 registered; C97, C98 (docs only)

### Changed
- `docs/DECISIONS.md`: D119 (the owner's logo requests of 2-Dec-2026).
- `docs/project-control/ACTIVE_CHANGE_REGISTER.md`: the claim for TASK-092 (EX-02).
- `TASK_REGISTER.md`: TASK-092 and TASK-093 (the owner's data corrections of 2-Dec-2026; next TASK-094).
- `docs/KNOWN_ISSUES.md`: C97 (the excluded-fund list and the Zerodha renames) and C98 (the "Remark" exit-load column).
- `CHAT_REGISTRY.md`, `DECISION_LOG.md` (next D120), `INTEGRATION_AND_REGRESSION_LOG.md` (row #79), `docs/project-control/README.md`.

## 2026-11-28 - Release record of PR #78 (TASK-089: logo, labels, notes); D118 update; C95, C96 (docs only)

### Changed
- `docs/project-control/ACTIVE_CHANGE_REGISTER.md`: TASK-089 released at the merge of PR #78 (`f5c09cd`, 28-Nov-2026, after
  Gate B and the owner's yes); no active claim.
- `docs/DECISIONS.md` D118: the owner kept "Indicative returns are post-expense and pre-tax." with no debt carve-out.
- `docs/KNOWN_ISSUES.md`: C95 (MasterEditor headers; an always-passing test check) and C96 (the debt note and range overrides).
- `CLAUDE.md`: `H.isDebtMutualFund` added to the single predicates (rule 8), and likewise in `docs/PRD.md` and the
  `integration-guardian` and `principal-architect` agent files; the headline notes D118.
- Corrections from Gate B: `docs/PROJECT_STATE.md` (488, not 499) and the TASK-089 update log (the owner's answer; the
  disclaimer slide text).
- `TASK_REGISTER.md`, `CHAT_REGISTRY.md`, `INTEGRATION_AND_REGRESSION_LOG.md` (baseline `f5c09cd`, rows #77 and #78),
  `DECISION_LOG.md`, `docs/project-control/README.md` (next C97).

## 2026-11-27 - The logo, the return labels and the return-basis notes (TASK-089, D118; `fix/labels-logo-footnotes`)

### Fixed
- `site/index.html`: the picked logo (Invictus or OneDigital) is no longer stretched. `trimLogo` trims its transparent
  margins once, `window.__SELECTED_LOGO_ASPECT` carries its aspect and `stampLogo` places it "contain" in its box
  (right-aligned on content slides, centred on the closing slide). The page header shows it at 40 px high, at most
  200 px wide. An SVG logo stays vector; an image above 25 MP is used as it is.

### Changed
- `site/index.html`: "Expected Pre-Tax IRR" reads "Indicative Return Range" in every client-facing place (Section 4,
  the Live Output tabs, Excel, the deck, the forms, the alerts and the star note).
- `site/index.html`: new note "Indicative returns are post-expense and pre-tax." (`H.RETURN_BASIS_NOTE`) under Section 4,
  under the Live Output "Investment Proposal" tab, in Excel sheet 1 and in the deck's Investment Option notes; a second,
  dated note when the selection holds a debt mutual fund (`H.isDebtMutualFund`, `H.debtYtmNote`).
- `site/index.html`: new `DATA_DATES.debtYtm` "31st October 2026" (the YTM data behind the October debt bands, D117).
  `window.H` 71 -> 74 keys. Data blocks byte-identical.

### Added
- `tools/test/labels_notes.test.js` (56 checks): the labels, both notes, the debt set's exclusions, the logo trim and
  placement, `setDataDate("debtYtm")`.
- Docs: OPERATING_MANUAL, ARCHITECTURE, INTERFACE_CONTRACTS, TESTING, MONTHLY_UPDATE_PROCESS, the monthly-update
  skill, PRD section 8, KNOWN_ISSUES C68 (the Thank You logo cannot be seen: a separate item); record
  `docs/update-log/2026-11-27_task-089-labels-logo-footnotes.md`.

## 2026-11-26 - Release record of PR #76 (TASK-090, debt bands); D118; claim for TASK-089 (docs only)

### Changed
- `docs/project-control/ACTIVE_CHANGE_REGISTER.md`: TASK-090 released at the merge of PR #76 (`eb5fce6`, 26-Nov-2026, after
  Gate B and the owner's yes); the claim for TASK-089 (EX-02: the logo, the labels, the return-basis and debt notes).
- `docs/DECISIONS.md`: D118 (the owner's "Approve all" for TASK-089).
- Corrections from the Gate B review of PR #76: the D117 clause numbers in `docs/update-log/2026-11-26_task090-debt-bands.md`
  and KNOWN_ISSUES C94.
- `TASK_REGISTER.md`, `CHAT_REGISTRY.md`, `INTEGRATION_AND_REGRESSION_LOG.md` (baseline `eb5fce6`, rows #75 and #76),
  `DECISION_LOG.md` (next D119), `docs/project-control/README.md`.

## 2026-11-26 - October debt MF ranges from category YTM; the D116 rows; 9 matured funds removed, TASK-090 (data/2026-11-task090-debt-bands)

### Changed
- Expected-return bands on 539 records (D116, D117). 488 are debt MF / ETF records that take their category's range
  from the owner's October YTM file, used as is: Overnight 5.25-5.75%, Liquid 6.25-6.75%, Money Market 6.75-7.00%,
  Ultra Short 7.00-7.25%, Low Duration, Short Term and Banking & PSU 7.25-7.50%, Corporate Bond, Dynamic Bond and
  Floating Rate 7.50-7.75%, Credit Risk 7.75-8.25%, Medium Term 8.00-8.50%, Long Term (with Medium to Long Duration)
  7.25-7.75%, Government Securities (with Gilt 10Y) 6.75-7.25%, Index Funds - Fixed Income 7.00-7.50%. The
  overnight-rate ETFs and the 5 December-2026 target-maturity funds take Overnight. The CRISIL-IBX Financial Services
  index funds, SBI and Tata included, take 7.00-7.50% (replacing the 24-Nov twin band). 51 are D116's non-debt FoF
  rows (Income Plus Arbitrage 7-7.5%; Multi Asset / DAA 8-10%; Aggressive Hybrid 9-10%; Conservative Hybrid 8-9%).
  515 bands are in `site/Centricity_IRR_Offshore.js` `var IRR` (its header count now 2056), 24 in MASTER.

### Removed
- 9 target-maturity funds whose date has been reached (Jul-Nov 2026; HDFC Nifty SDL Oct 2026 is C61): from MASTER,
  DEBT_ANALYTICS and `var IRR`, and Bandhan 90:10 Nov 2026 from DIRECT_PERF (via `tools/rebuild_directperf.js`).
  MASTER effective 7,723 -> 7,714.

### Docs
- `docs/update-log/2026-11-26_task090-debt-bands.md` (new); KNOWN_ISSUES C61 closed, C89 updated, C93 and C94 new;
  `docs/PROJECT_STATE.md`; the CLAUDE.md headline.

## 2026-11-26 - Release record of PR #74 (TASK-087); D116, D117; claim for TASK-090 (docs only)

### Changed
- `docs/project-control/ACTIVE_CHANGE_REGISTER.md`: TASK-087 released at the merge of PR #74 (`eb00377`, 26-Nov-2026); the
  claim for TASK-090 (OPS-02: 539 debt band changes and 9 matured removals; Guardian pre-check GO WITH CONDITIONS;
  C93 and C94 reserved).
- `docs/DECISIONS.md`: D116 (band corrections, matured removals, the absolute since-inception return under one year)
  and D117 (debt MF indicative ranges from the category average YTM); D115 points 1 and 3 marked superseded.
- `TASK_REGISTER.md` (TASK-087 complete; TASK-089, TASK-090, TASK-091), `CHAT_REGISTRY.md`,
  `INTEGRATION_AND_REGRESSION_LOG.md` (baseline `eb00377`, rows #73 and #74), `DECISION_LOG.md` (next D118),
  `docs/project-control/README.md` (next TASK-092, D118, C95).

## 2026-11-24 - One rule for expected 1Y/3Y/5Y figures; the look-through "Others" label (fix/expected-figures-label)

### Changed
- **Expected figures, everywhere a proposal shows 1Y/3Y/5Y (TASK-087, D112, D114).** Where no return is published for a
  period, Section 4, the Live Output "Investment Proposal" tab, the deck and now the Excel "Investment Proposal" sheet all
  show the IRR band mid-point, marked "*" by `H.isExpectedReturn`, young mutual funds included.
  - Excel: the cell is a number with the format `General"*"` (Excel shows "0.18*"), plus a note row; it was blank. C91: the
    star shows in Excel only.
  - Section 4 gains the "*"; the Live Output tab also stars stored yields, FD rates and stored mid-points, as the deck does.
  - The fund performance tables keep "-" (published figures only).
- **One weighting rule (closes C59).** `H.weightedReturns` now weights 1Y too; the Live Output tab's GRAND TOTAL uses it, so
  its 1Y/3Y/5Y totals equal Section 4's and the deck's (e.g. a six-fund test proposal: -2.00 / 10.75 / 8.84 -> 4.90 / 11.79
  / 12.00). The IRR range keeps its rule (C24).
- **Label (D112 a).** The equity look-through's market-cap bucket reads "Others (cash, unlisted, foreign, REITs)" on screen
  (three level lines; the chart's x axis takes the dashboard style: no vertical gridlines or axis line, Cambria labels), in Excel "Equity Analytics" and on the deck chart.

### Added
- `tools/test/expected_returns.test.js` (58 checks, synthetic records only).
- KNOWN_ISSUES C91, C92. Record: `docs/update-log/2026-11-24_task-087-expected-figures.md` (with the counts of newly starred
  cells: 2,715 Section 4 cells in 1,305 records).
- Docs: OPERATING_MANUAL (trap "One rule for expected figures"), PRD section 8, TESTING.md and tools/README.md (the test
  list, with `lookthrough.test.js` added late), INTERFACE_CONTRACTS (Returns row).

## 2026-11-24 - Release record of PR #72 (TASK-088, new funds); D114, D115; claim for TASK-087 (docs only)

### Changed
- `docs/project-control/ACTIVE_CHANGE_REGISTER.md`: TASK-088 released at the merge of PR #72 (`368fe0a`, 24-Nov-2026, after
  Gate B, one band corrected at the owner's choice, and the owner's yes); the claim for TASK-087 (EX-02, the "Others"
  label and one expected-figure rule; Guardian pre-check GO WITH CONDITIONS; C91 and C92 reserved).
- `docs/DECISIONS.md`: D114 (one expected-figure rule on every proposal surface; revises D112 point 3) and D115 (the
  Tata 3-6M band; a review of high category bands; no since-inception under one year, changing D103).
- `INTERFACE_CONTRACTS.md` (NEW_GIFT 60, `var SIF` 31, MASTER bands in force for names not in `var IRR`), `TASK_REGISTER.md`,
  `CHAT_REGISTRY.md`, `INTEGRATION_AND_REGRESSION_LOG.md` (baseline `368fe0a`, rows #71 and #72), `DECISION_LOG.md` (next
  D116), `docs/project-control/README.md` (next C93).

## 2026-11-23 - The D112 new funds and peer bands, TASK-088 (data/2026-11-d112-adds)

### Added
- `site/index.html` `window.MASTER`: 30 records (D112, D113). 23 October MF launches as stubs (class, band, inception,
  fund manager and exit load from the 2-Nov Regular monitor; returns, AUM and m-cap empty until the November bake);
  Maverick Simulation Solutions and API Holdings (PharmEasy) (Unlisted Equity, 20-22%); Vivriti Diversified Bond Fund
  III (Debt AIF, 12.5-13.5%); ICICI Prudential PIPE Fund (Cat III AIF, 16-18%); PROMAFT Partners Fund I (Cat II AIF,
  22-25%); JioBlackRock Advantage World Equity Fund (Outbound) and Aditya Birla Emerging Market Equity Fund (Outbound)
  (GIFT City, 10-12%). MASTER effective 7,692 -> 7,723.
- `site/Centricity_SIF_Refresh.js` `var SIF`: Tata Titanium Active Asset Allocator Long-Short Fund (Hybrid SIF, 9-11%,
  from the November Reckoner; not yet in the SIF Monitor). 30 -> 31.
- `site/Centricity_June_Refresh.js` `var NEW_GIFT`: the two GIFT City funds (the sibling replaces every GIFT City row at
  load). 58 -> 60.
- `window.DIRECT_PERF`: 17 Direct-plan entries for the new stubs, from `tools/rebuild_directperf.js` (Direct monitor,
  NAV 30-Oct-2026); no existing entry changed.

### Changed
- Expected-return bands on 101 MF/ETF records that had none (each its class peers' most common band; D113), so their
  1Y/3Y/5Y show the band mid-point with "*" instead of "-". Only the 2 UTI segregated portfolios stay without one.
- Gate B correction (owner, 24-Nov-2026): Tata CRISIL-IBX Financial Services 3-6 Months Debt Index Fund 9-11% -> 6-7.5%,
  its exact twin's band (SBI CRISIL-IBX FS 3-6M), the twin rule as for HDFC 70:30.
- Docs: `docs/update-log/2026-11-23_d112-new-funds.md` (new); KNOWN_ISSUES C89 and C90 (new), C60 closed, C24, C55 and
  C64 updated; `docs/PROJECT_STATE.md`; the CLAUDE.md headline.

## 2026-11-23 - Release record of PR #70 (TASK-086); D113; claim for TASK-088, the new funds (docs only)

### Changed
- `docs/project-control/ACTIVE_CHANGE_REGISTER.md`: TASK-086 released at the merge of PR #70 (`a016fc5`, after Gate B, the
  fix of its one finding, a delta Gate B and the owner's yes); the claim for TASK-088, the D112 new funds and peer bands
  (OPS-02, `data/2026-11-d112-adds`; contract v2 after a Guardian STOP on v1; C89 and C90 reserved).
- `docs/DECISIONS.md`: D113, the owner's "Approve all" for the D112 new-fund lists, with HDFC 70:30 as Hybrid 9-11%.
- `TASK_REGISTER.md` (TASK-086 complete; TASK-087 planned; TASK-088), `CHAT_REGISTRY.md`, `INTEGRATION_AND_REGRESSION_LOG.md`
  (baseline `a016fc5`, rows #69 and #70), `DECISION_LOG.md` (next D114), `docs/project-control/README.md` (next TASK-089,
  D114, C91).

## 2026-11-23 - D112 (include new funds; the "Others" label; never blank for PMS/AIF/SIF) (docs only)

### Changed
- `docs/DECISIONS.md`: D112, the owner's decisions of 23-Nov-2026 after three reported issues: every new fund in the
  Reckoner, SIF Monitor and MF Monitor is added (Tata Titanium Active Asset Allocator, Hybrid SIF, 9-11%); the equity
  "Others" label; the band mid-point instead of a blank for PMS/AIF/SIF everywhere; peer-based ranges; PR #70 fixed
  before its merge. `DECISION_LOG.md` (next D113), `docs/project-control/README.md`.

## 2026-11-23 - Look-through fixes: FoF matching and non-stock rows, C72 + C74 (fix/lookthrough-fof-nonstock)

### Fixed
- **FoF look-through (C72, TASK-086, D110, D111).** `H.fofUnderlyingName` no longer lends a FoF another fund's holdings.
  It now resolves only by a strict rule (same asset class, same AMC word, every candidate token in the FoF's name, at least
  2 tokens, letters split from digits, a tie returns null) or by one of 5 owner pins in the new `H.FOF_UNDERLYING`:
  - the four BHARAT Bond FoFs -> the BHARAT Bond ETF of the same year;
  - ICICI Pru Bharat 22 FOF -> Bharat 22 ETF.
  The effect:
  - 67 of 197 FoFs resolve (was 132, of which 68 were wrong);
  - 34 multi-fund FoFs (multi-asset, allocator, income-plus-arbitrage, flexicap passive) now show "Not included" instead
    of a Nifty 50 ETF's, an IT ETF's or an SDL index fund's holdings;
  - BHARAT Bond ETF FOF April 2033 shows AAA/A1+ 87.16% instead of SOV 95.76%.
- **Non-stock rows in the equity top-20 (C74).** One predicate `H.isNonStockName` (the Overlap Matrix's cash / repo /
  TREPS / net-current-asset / T-bill / gilt / option patterns plus "Others", "Other Derivaties", state SDLs and money-market
  fund units, D111) filters the stock list of `H.aggEquityScoped` (screen, Excel "Equity Analytics", deck) and the
  Overlap Matrix.
  - The m-cap, sector and exposure shares do not change.
  - Liquid-fund units stay (owner's choice, C85).
  - The Overlap Matrix changes for 640 of the 78,503 pairs that involve a fund holding one of the 14 newly dropped names:
    mean 0.31 pp, 8 pairs one colour band lower.

### Added
- `tools/test/lookthrough.test.js` (284 checks; part of `npm test`). After Gate B the strict rule also counts short
  tokens ("50", "30", "IT"), so a "Quality 30" FoF can never take a "Quality 50" ETF after a rename; today's resolutions
  are unchanged.
- KNOWN_ISSUES C79-C83 and C85-C88; C84 withdrawn (SUPERSEDED -> C78, a duplicate).
- Record: `docs/update-log/2026-11-23_task-086-lookthrough-fixes.md`.

### Changed
- Docs: OPERATING_MANUAL (trap rows: FoF pins keyed by MASTER name; one test for "not a stock"), INTERFACE_CONTRACTS
  4.1 (`window.H` 69 -> 71 keys), ARCHITECTURE_AND_DEPENDENCY_MAP (core 22 -> 23 keys; 5.1; 5.2), ARCHITECTURE,
  `.claude/skills/monthly-update/SKILL.md` (the FoF pins and the rename ripple, C88).
- `verify_page` output unchanged; no data block, sibling or tool changed.

## 2026-11-23 - Release record of PR #68 (data clean-up); D111; claim for TASK-086 (docs only)

### Changed
- `docs/project-control/ACTIVE_CHANGE_REGISTER.md`: bundle 1 of the follow-up fixes released at the merge of PR #68
  (`eb3a562`, 23-Nov-2026, after Gate B and the owner's yes); the claim for TASK-086, bundle 2 (EX-02, branch
  `fix/lookthrough-fof-nonstock`; Guardian pre-check GO WITH CONDITIONS; KNOWN_ISSUES IDs C79-C88 reserved).
- `docs/DECISIONS.md`: D111, the owner's "Approve all" and "money-market only" for bundle 2 (23-Nov-2026).
- Corrections from the Gate B review of PR #68: `docs/update-log/2026-10_Oct-2026.md` Run 6 (seven, not five, of the 12
  names end in a space); `docs/KNOWN_ISSUES.md` the C21 detail status line (partly fixed).
- `TASK_REGISTER.md` (TASK-086), `CHAT_REGISTRY.md`, `INTEGRATION_AND_REGRESSION_LOG.md` (baseline `eb3a562`, rows #66
  to #68), `DECISION_LOG.md` (next D112), `docs/project-control/README.md` (next TASK-087, D112, C89).

## 2026-11-23 - Follow-up data clean-up: C70, C71, C21 (data/2026-11-cleanup)

### Changed
- MASTER, 50 fields (OPS-02, D110): Alchemy Long Term Ventures Fund's leftover AUM (630) and market-cap split cleared (C70);
  12 AIF records lose a stored 1Y/3Y/5Y figure taken from an older band, so they show the current band mid-point with *
  (e.g. InCred Growth Partners Fund II 27.50% -> 23.50%*, C71); Mirae Asset Hang Seng TECH ETF, Nippon India ETF Hang Seng
  BeES and the Hang Seng TECH ETF FoF filed Global Funds / Mutual Funds / International like their peers (C21 part a; they now
  count as equity in the net asset allocation).

### Docs
- `docs/update-log/2026-10_Oct-2026.md` Run 6; `docs/KNOWN_ISSUES.md` C70, C71 closed, C21 partly fixed, C75-C78 new;
  `docs/PROJECT_STATE.md`. CLAUDE.md and DECISIONS.md unchanged (D110 is on main).

## 2026-11-23 - D110; claim for bundle 1 of the follow-up fixes; EX-02 registered (docs only)

### Changed
- `docs/DECISIONS.md`: D110, the owner's "Approve all" of 22-Nov-2026 for six follow-up fixes (C70, C71, the Alchemy
  band, C21, C72 and C74, C73).
- `docs/project-control/ACTIVE_CHANGE_REGISTER.md`: the claim for bundle 1, the data clean-up of MASTER (OPS-02, branch
  `data/2026-11-cleanup`; Guardian pre-check GO WITH CONDITIONS; KNOWN_ISSUES IDs C75-C78 reserved for it).
- `CHAT_REGISTRY.md`: EX-02 (look-through code fixes, bundle 2) and OPS-02. `DECISION_LOG.md` (next D111),
  `docs/project-control/README.md` (next D111, C79, EX-03).

## 2026-11-22 - Release record of PR #65 (the Other Funds analytics refresh); C73, C74 (docs only)

### Changed
- `docs/project-control/ACTIVE_CHANGE_REGISTER.md`: the claim for the "Other Funds Analytics" hybrid refresh (D109)
  released at the merge of PR #65 (`f650ce1`, 22-Nov-2026, after Gate B and the owner's yes). No active claim.
- `docs/KNOWN_ISSUES.md`: C73 (a hybrid fund's cash counted as debt in the allocation split), C74 (cash and other
  non-stock rows in the equity look-through top-20). Both predate the run.
- `INTEGRATION_AND_REGRESSION_LOG.md`: baseline `f650ce1`, rows #64 and #65 (PR #64 was merged without a PR verify run,
  which GitHub never created; the push run passed). `CHAT_REGISTRY.md`, `docs/project-control/README.md` (next C75).

## 2026-11-22 - "Other Funds Analytics": hybrid analytics as on 31-Oct-2026 for 23 funds (data/2026-10-3)

### Changed
- HYBRID_ANALYTICS: the 23 hybrid Solution Oriented funds (children's and retirement plans), stale since September, take their
  31-Oct-2026 holdings from "Other Funds Analytics.xlsx"; 18 more keys not in MASTER are refreshed with them. Nothing is added;
  DATA_DATES unchanged (OPS-02, D109).

### Docs
- `docs/update-log/2026-10_Oct-2026.md` Run 5; `docs/KNOWN_ISSUES.md` C72 new, C21 updated, "Before the next refresh" item 13; `docs/PROJECT_STATE.md`
  (residual stale MF/ETF analytics 60 -> 37). CLAUDE.md unchanged.

## 2026-11-21 - Release record of PR #63; D109; claim for the "Other Funds Analytics" hybrid refresh (docs only)

### Changed
- `docs/project-control/ACTIVE_CHANGE_REGISTER.md`: the November 2026 Reckoner claim released at the merge of PR #63
  (`68f6081`, 21-Nov-2026, after Gate B and the owner's yes; stop hash 2459f81a... -> 6bc71bbb... accepted for the 5
  APMI cells under D108 item 8); the claim for the "Other Funds Analytics" hybrid refresh (branch `data/2026-10-3`;
  Guardian pre-check GO WITH CONDITIONS).
- `docs/DECISIONS.md`: D109, the owner's "Approve all" of 21-Nov-2026 for the five points of that refresh.
- `CHAT_REGISTRY.md`, `INTEGRATION_AND_REGRESSION_LOG.md` (baseline `68f6081`, rows #61 to #63), `DECISION_LOG.md`
  (next D110), `docs/project-control/README.md`.

## 2026-11-20 - "November 2026" Reckoner: Select, PMS and AIF as on 31-Oct-2026 (data/2026-10-2)

### Changed
- PMS performance as on 31-Oct-2026 for 27 of 29 MASTER PMS (deck slides 18-19 and 75; APMI's reported figures for ICICI Pru
  Contra, AlfAccurate IOP, Julius Baer and Abakkus Diversified Alpha); Equinova Edge AUM 438 Cr. Neo Yield Enhancer keeps its
  31-Jul net row; Sundaram F.I.R.S.T. has no source. `DATA_DATES.pms` "31st October 2026" (OPS-02, D108).
- AIF performance as on 31-Oct-2026 (deck slide 42, 9 funds, Buoyant AIF SI as on 30-Sep as printed; Karma Capital Jasmine Fund
  from its October factsheet); benchmarks refreshed. aif 11 -> 10.
- Centricity Select 185 -> 184: + DSP Small Cap Fund (no rationale yet); - Alchemy Long Term Ventures Fund (left the deck; its
  4 stored returns are nulled, D105, so it shows its expected 18.00*), - Campus Fund III.
- `tools/merge_reckoner.js`: Campus Fund III removed from the NARRATIVE list (D108 item 4).

### Docs
- `docs/update-log/2026-10_Oct-2026.md` Run 4; `docs/KNOWN_ISSUES.md` B1, C55, C57 updated, C69-C71 new; `docs/PROJECT_STATE.md`;
  `CLAUDE.md` headline.

## 2026-11-20 - Claim for the November 2026 Reckoner run (OPS-02; docs only)

### Changed
- `docs/project-control/ACTIVE_CHANGE_REGISTER.md`: the claim for the "November 2026" Reckoner run (data as on 31-Oct-2026;
  D108; branch `data/2026-10-2`; Guardian pre-check GO WITH CONDITIONS). `CHAT_REGISTRY.md` (OPS-02).

## 2026-11-20 - Release record of PR #60 (market slides); D108; C67, C68 (docs only)

### Added
- D108: the owner approved the twelve points of the November 2026 Reckoner run (31-Oct data) as recommended.
- KNOWN_ISSUES C67 (average maturity shown as a percent on the Performance Sheet) and C68 (faint logo on divider slides; a
  stray "1" on the portfolio divider).

### Changed
- `docs/project-control/ACTIVE_CHANGE_REGISTER.md`: the market-slides claim released (PR #60, `c6d4fac`); no active claim.
- `CHAT_REGISTRY.md` (OPS-02), `INTEGRATION_AND_REGRESSION_LOG.md` (baseline `c6d4fac`, site S11, rows #58 to #60),
  `DECISION_LOG.md` (next D109), project-control README.

## 2026-11-20 - November 2026 Market Update slides: 8 slides (data/2026-10-mkt)

### Changed
- `site/Centricity_ExtraSlides.js`: `EXTRA_SLIDES.market` 6 -> 8 slides, written by `tools/update_market_slides.js` (OPS-02):
  the November Reckoner's six market slides (Equity, Institutional Activity, Debt, Gold, Brent, Overall; October data), then
  the two Invictus "Recent Market Updates" slides (13-Nov-2026). Each slide keeps its own date. The other EXTRA_SLIDES keys
  and every byte outside the literal are unchanged. The file grows by about 1.1 MB (2.62 MB -> 3.74 MB); the deck by 2 slides.
- D107 is a one-off owner choice (the pagers file sent had 2 slides, not the usual 6): the process documents keep one pagers
  deck as the source, so `docs/MONTHLY_UPDATE_PROCESS.md` and `tools/README.md` are unchanged.

### Docs
- `docs/update-log/2026-10_Oct-2026.md` Run 3; `docs/PROJECT_STATE.md`.

## 2026-11-20 - D107 and the claim for the November Market Update slides (docs only)

### Added
- D107: the November 2026 Market Update slides are all eight (the November Reckoner's slides 5-10, then the two Invictus
  "Recent Market Updates" slides), each with its own date; a one-off.

### Changed
- `docs/project-control/ACTIVE_CHANGE_REGISTER.md`: the claim (OPS-02, `site/Centricity_ExtraSlides.js` market slides only;
  Guardian pre-check GO WITH CONDITIONS). `DECISION_LOG.md` (next D108), `CHAT_REGISTRY.md` (OPS-02), project-control README.

## 2026-11-19 - Release record of PR #57 (the October MF cycle; docs only)

### Changed
- `docs/project-control/ACTIVE_CHANGE_REGISTER.md`: the TASK-021 part B + TASK-023 claim released (PR #57, `ca8b519`); no active claim.
- `TASK_REGISTER.md`: TASK-021 and TASK-023 VERIFIED COMPLETE; `CHAT_REGISTRY.md` (OPS-02); `INTEGRATION_AND_REGRESSION_LOG.md`
  (baseline `ca8b519`, site S10, rows #55 to #57, the PR #57 entry with its follow-ups).

## 2026-11-19 - October MF cycle: performance and SIF as on 31-Oct-2026 (data/2026-10)

### Changed
- MF performance (Regular monitor, NAV 2-Nov-2026, D99; Direct monitor, NAV 30-Oct-2026), MF benchmarks and SIF performance
  as on 31-Oct-2026: about 2,135 MASTER funds, 1,702 Direct overlays, 47 benchmark categories and 30 SIFs refreshed;
  `DATA_DATES.performance` and `.sif` "31st October 2026" (TASK-021 part B, OPS-02).
- The young-fund rule (D94, D103) applied to data for the first time: 28 fields cleared on 14 records (TASK-023). JioBlackRock
  Overnight / Liquid / Money Market now show the band mid-point 5.13* / 5.50* / 6.50* at 1Y/3Y/5Y.

### Added
- Five funds the monitor lists only on refresh-only sheets, added by hand with the owner (D80, D106; figures from the monitor):
  SBI CRISIL - IBX SDL Index - June 2034, Tata CRISIL-IBX Financial Services 3-6 Months, ICICI Pru Dynamic Asset Allocation
  Passive FOF, Nippon India and Quant Income Plus Arbitrage FoFs; Lakshya Overnight Fund added by the bake. MASTER 7,686 -> 7,692.

### Fixed
- KNOWN_ISSUES C20 (JioBlackRock pre-launch returns), C43 (UTI BSE India Sector Leaders ETF since-inception) and C16 (the held
  G-Sec record and its inception).

### Docs
- `docs/update-log/2026-10_Oct-2026.md` Run 2; `docs/KNOWN_ISSUES.md` C60-C66; `docs/PROJECT_STATE.md`; `CLAUDE.md` headline.

## 2026-11-19 - D106 and the October MF cycle claim (OPS-02; docs only)

### Added
- D106: the owner approved the October MF cycle points: five funds added by hand (classes as proposed), no expected range
  yet for them and Lakshya Overnight, the ICICI exit-load text, the JioBlackRock "*" figures, two unusual figures kept.

### Changed
- `docs/project-control/ACTIVE_CHANGE_REGISTER.md`: the TASK-021 part B + TASK-023 claim (OPS-02) and its condensed contract.
- `DECISION_LOG.md` (next D107), `TASK_REGISTER.md` (TASK-021, TASK-023), `CHAT_REGISTRY.md` (OPS-02), `docs/project-control/README.md`.

## 2026-11-19 - Release record of PR #54 (the October Reckoner run; docs only)

### Changed
- `docs/project-control/ACTIVE_CHANGE_REGISTER.md`: the TASK-020 + TASK-029 claim released (PR #54, `430e53f`); no active claim.
- `TASK_REGISTER.md`: TASK-020 and TASK-029 VERIFIED COMPLETE; `CHAT_REGISTRY.md` (OPS-02); `INTEGRATION_AND_REGRESSION_LOG.md`
  (baseline `430e53f`, site S9, rows #53 and #54, the PR #54 entry).

## 2026-11-19 - "October 2026" Reckoner: Select, PMS and AIF as on 30-Sep-2026 (data/2026-09-5)

### Changed
- `site/index.html`: Centricity Select 178 -> 185 (+10, -3; the owner's keep list held); 4 instruments added (Aionios
  Alpha Fund I, Sundaram SISOP, Equinova Edge PMS, Mosaic Multiyield Fund Series II; owner ranges D102); PMS performance
  as on 30-Sep-2026 for 27 of 29 MASTER PMS (deck, APMI and factsheets, one-off reviewed script; 4 new pms keys, 696);
  AIF performance from the deck plus Karma's September factsheet (aif 11); benchmarks refreshed; 58 stale MASTER return
  fields set to null (one expected figure per fund, D105); `DATA_DATES.pms` "30th September 2026"; PMS_PERF_ALIAS 29.
- `site/Centricity_SIF_Refresh.js`: Prism Hybrid Long-Short 9-11%, SBI Magnum Equity Ex-Top 100 Long-Short 14-16%.
- `tools/data/pins.json`: 2 Reckoner pins (D98), 2 AIF pins, 5 PMS alias pins (D105).
- `tools/merge_reckoner.js`: `NARRATIVE` keep list (D102), Mosaic Series II, Motilal Gift City (C5).
- `tools/add_reckoner_funds.js`: 4 ADD entries; optional owner `irr` range per entry.
- `tools/merge_aif_performance.js`: name-based coverage gate and the owner-only `--accept-missing <n>`; new
  `tools/test/aif_accept_missing.test.js` (11 checks; `npm test` 979).
- Docs: `docs/update-log/2026-09_Sep-2026.md` (Run 4), `tools/README.md`, `docs/MONTHLY_UPDATE_PROCESS.md`,
  `.claude/skills/monthly-update/SKILL.md`, `docs/project-control/INTERFACE_CONTRACTS.md`, `docs/INPUT_FILES.md`,
  `docs/OPERATING_MANUAL.md`, `docs/KNOWN_ISSUES.md` (C54-C59; B1, B2, C4, C5, C6, C38, C41), `docs/PROJECT_STATE.md`,
  `CLAUDE.md` headline.

## 2026-11-19 - Release record of PR #52 (October analytics) and the Reckoner run claim (docs only)

### Changed
- `docs/project-control/ACTIVE_CHANGE_REGISTER.md`: the October analytics claim released (PR #52, `15129cb`); the Reckoner run
  claim (TASK-020 + TASK-029, OPS-02) recorded with its condensed contract v2.1.
- `docs/KNOWN_ISSUES.md`: new C52 (17 Zerodha funds keep September analytics) and C53 (Kotak Corporate Bond Fund(G)
  equity look-through entry).
- `TASK_REGISTER.md` (TASK-020, -021, -024, -029), `CHAT_REGISTRY.md` (OPS-02), `INTEGRATION_AND_REGRESSION_LOG.md` (baseline
  `15129cb`, rows #48 to #52, the PR #52 entry).

## 2026-11-18 - Oct-2026 analytics and the 8 renames (data/2026-10-analytics)

### Changed
- `site/index.html`: the 8 scheme renames confirmed by the owner (D96) applied to MASTER (`prev_name` / `prev_names`
  kept); the Equity, Hybrid and Debt look-through analytics replaced from the October workbooks (as on 31-Oct-2026,
  D100) through `merge_analytics.js`, `fill_variant_analytics.js` and `rekey_sif_analytics.js`;
  `DATA_DATES.analytics` "31st October 2026". EQUITY_ANALYTICS 1,205 -> 1,231 (`verify_page`); every other count and
  date unchanged. 60 MF/ETF and 24 SIF entries not in the October workbooks keep earlier holdings.
- `site/Centricity_IRR_Offshore.js`: 8 `var IRR` keys renamed with the schemes.
- `tools/test/blocklib.test.js`: the `setDataDate` test reads the page's current analytics label instead of assuming
  "30th September 2026" (it failed once the page said October); same intent, test only. `npm test` 968 of 968.
- `tools/README.md`, `docs/KNOWN_ISSUES.md` (A6), `docs/PROJECT_STATE.md`, `CLAUDE.md` (headline): the renames are
  applied; the analytics date. Record: `docs/update-log/2026-10_Oct-2026.md`.

## 2026-11-18 - October analytics run claim recorded (OPS-02; docs only)

### Changed
- `docs/project-control/ACTIVE_CHANGE_REGISTER.md`: the TASK-021 part A + TASK-024 claim (the October analytics run, the
  owner's first priority) and its condensed contract (Guardian pre-check GO WITH CONDITIONS). `TASK_REGISTER.md`
  (TASK-021, TASK-024), `CHAT_REGISTRY.md` (OPS-02).

## 2026-11-18 - D105: the October Reckoner list approved (docs only)

No `site/`, `tools/`, `.github/`, `.claude/`, `CLAUDE.md` or package-file change.

### Added
- D105: the owner approved the October Reckoner list as recommended (label "30th September 2026", the blanks with one
  expected figure per fund, APMI-derived figures, 5 PMS name links, the three-AIF override, Phillip Growth, Mosaic II
  exit load, SageOne from the deck); Karma Capital Wealth Builder AUM and Neo net figures pending.

### Changed
- `DECISION_LOG.md` (DEC-OPEN-04 answered; next D106), `TASK_REGISTER.md` (TASK-020: claim after the October analytics
  run, the owner's first priority), `docs/KNOWN_ISSUES.md` (B1), `docs/project-control/README.md`.

## 2026-11-18 - Release record of PR #47 (TASK-067, the young-fund rule; docs only)

### Changed
- `docs/project-control/ACTIVE_CHANGE_REGISTER.md`: TASK-067 released (PR #47, `44590d4`); `TASK_REGISTER.md`: TASK-067 VERIFIED
  COMPLETE; `CHAT_REGISTRY.md`: NB-04 COMPLETED; `INTEGRATION_AND_REGRESSION_LOG.md`: baseline `44590d4`, rows #42 to #47, the
  PR #47 entry (Gate B conditions G1 to G4); `docs/PROJECT_STATE.md`.

## 2026-11-18 - TASK-067: the young-fund rule in the MF bake (NB-04; D94, D103)

Tools only: no `site/` file and no data block changes. The data changes arrive with the October bake (TASK-021).

### Added
- `tools/lib/fund_life.js`: the young-fund rule. A return for a period longer than the fund's life is cleared
  (period start = NAV date minus N calendar months, day clamped to the month end; `mtd` from the previous month
  end; cleared when the inception is after the start). A fund younger than one year loses its `si` only when it is
  beyond +-300% (3.0, D103). One `MF_CLASSES` set (incl. `Mutual Funds`) and one `BOUND`.
- `tools/test/fund_life.test.js` (65 checks): the date formula, the boundaries, the bound, idempotence, the rule
  inside `buildDirectPerf` on a synthetic workbook, and the exit-2 cases of the new flags. `npm test`: 968 checks.

### Changed
- `tools/bake_month.js`: applies the rule to every MF record the Regular Monitor refreshed (cleared fields set to
  null) and lists each clear; new optional `--nav-date` / `--nav-date-direct` (default: the `--as-on` date; a real
  date within 7 days of it, else exit 2; D91, D99). New gates (exit 1): monitorNames reported; a missing or non-ISO
  inception, or one after the NAV date, on a record that carries a return (no return: WARN); a Direct key whose
  rows disagree on inception; any return beyond +-300% left on a refreshed MF record or in DIRECT_PERF (MF records
  on no sheet of the Monitor are listed, not failed). A WARN lists any period value this Monitor itself published
  and the rule cleared (the Monitor's inception disagrees with its own figure: ask the owner).
- `tools/lib/direct_perf.js`: `buildDirectPerf(src, master, { navDate })` applies the same rule per key after its
  rows merge, against the Direct row's own inception, and deletes a cleared field; it throws without `navDate`.
- `tools/rebuild_directperf.js`: `--nav-date` is required (exit 2 when missing or not a real date).
- `tools/dev/rehearsal_cases.js`: the `direct-perf` case passes `--nav-date 2026-08-31` to the new tool.
- Docs: `tools/README.md` (the `bake_month`, `rebuild_directperf` and `direct_perf` rows, a `fund_life` row),
  `docs/MONTHLY_UPDATE_PROCESS.md` (process row 2), `docs/OPERATING_MANUAL.md` (the monthly bake), `docs/TESTING.md`
  2.1, `docs/project-control/INTERFACE_CONTRACTS.md`; `docs/KNOWN_ISSUES.md` C16, C20, C43 (rule merged; data
  applied by the October bake) and the new C51 (the Section 7 uploader and SIF/PMS/AIF young funds).

### Verified
- Rehearsal (old `main` tools against these): `mf-chain-sep` differs in MASTER only, 28 fields on 14 records (the
  13 JioBlackRock Regular records of C20 and the C43 ETF's `si`), DIRECT_PERF none; `mf-chain-aug` 211 fields on
  143 records (September values the non-null merge keeps under the August label), DIRECT_PERF none; `direct-perf`
  identical. October dry run (`--nav-date 2026-11-02 --nav-date-direct 2026-10-30`): the same 14 records, every gate
  PASS. `verify_page` on `site/` unchanged.

## 2026-11-18 - TASK-067 claim recorded (NB-04, the young-fund rule; docs only)

No `site/`, `tools/`, `.github/`, `.claude/`, `CLAUDE.md` or package-file change.

### Changed
- `docs/DECISIONS.md` D104: Equinova Edge PMS exit load corrected to 1% for 1 year (the owner's correction).
- `docs/project-control/ACTIVE_CHANGE_REGISTER.md`: the TASK-067 claim (NB-04) and its condensed contract v3 (Guardian
  pre-check GO WITH CONDITIONS, conditions met). `TASK_REGISTER.md`: TASK-067 claim in force; TASK-023 folded into TASK-021.

## 2026-11-18 - D103 and D104; NB-04 recorded (docs only)

No `site/`, `tools/`, `.github/`, `.claude/`, `CLAUDE.md` or package-file change.

### Added
- D103: a fund younger than one year loses its since-inception figure only beyond +-300% (refines D94).
- D104: Karma Capital Jasmine Fund's 30-Sep factsheet; Equinova Edge PMS exit load Nil; Alchemy Leaders of Tomorrow's
  deck row is 30-Sep data; Vivriti Diversified Bond Fund III and PROMAFT Partners Fund I are Cat II AIFs, ICICI
  Prudential PIPE Fund a Cat III AIF (not GIFT City).

### Changed
- `docs/project-control/CHAT_REGISTRY.md`: NB-04 ACTIVE (TASK-067), OPS-02's worktree named; next free NB-05.
- `TASK_REGISTER.md` (TASK-022, TASK-023, TASK-067), `DECISION_LOG.md` (next D105), `docs/KNOWN_ISSUES.md` (C43),
  `docs/project-control/README.md`.

## 2026-11-18 - D102: the owner's answers on the October Reckoner run; DEC-OPEN-36 answered (docs only)

No `site/`, `tools/`, `.github/`, `.claude/`, `CLAUDE.md` or package-file change.

### Added
- D102: Kotak Iconic Fund II and ICICI Prudential Alpha Opportunities leave Centricity Select; the keep list confirmed;
  ranges Aionios Alpha Fund I 17%-19%, Sundaram SISOP 16%-18%, Equinova Edge PMS 16%-18%; Mosaic Series I loses its
  badge; PMS and AIF performance as on 30-Sep-2026 (the label is to be confirmed).

### Changed
- `docs/project-control/DECISION_LOG.md` (DEC-OPEN-36 answered and moved to section 1.6; DEC-OPEN-04 note; next D103),
  `TASK_REGISTER.md` (TASK-020), `docs/KNOWN_ISSUES.md` (B1, C4), `docs/project-control/README.md`.

## 2026-11-18 - OPS-02 starts the October update; OPS-01 superseded (docs only)

No `site/`, `tools/`, `.github/`, `.claude/`, `CLAUDE.md` or package-file change.

### Changed
- `docs/project-control/CHAT_REGISTRY.md`: OPS-02 ACTIVE (phase 1, read-only preparation of the October update; the owner's
  choice of 18-Nov-2026), OPS-01 SUPERSEDED (it runs in the earlier Claude account); next free OPS-03.
- `docs/project-control/TASK_REGISTER.md`: TASK-020, TASK-021 and TASK-029 assigned to OPS-02; `docs/project-control/README.md`.

## 2026-11-18 - The owner's October answers recorded as D99 to D101 (docs only)

No `site/`, `tools/`, `.github/`, `.claude/`, `CLAUDE.md` or package-file change; the answers are applied by the October runs.

### Added
- D99: October Regular and SIF performance uses the owner's 2-Nov files under the label "31st October 2026" (D91's
  mixed-date stop waived for October only). D100: October analytics as on 31-Oct-2026. D101: the Reckoner and label
  answers (Karma Capital Jasmine Fund kept; Aionios Alpha Fund I, Sundaram SISOP and Equinova Edge PMS to be added; C4,
  C5, C6, C38 settled).

### Changed
- `docs/project-control/DECISION_LOG.md` (DEC-OPEN-11 answered; DEC-OPEN-36 partial answer; next D102), `TASK_REGISTER.md`
  (TASK-020, TASK-021, TASK-029), `docs/KNOWN_ISSUES.md` (B10, C4, C5, C6, C38), `docs/project-control/README.md`.

## 2026-11-17 - D98: the two October AIF series names are our records (DEC-OPEN-36 question a; docs only)

No `site/`, `tools/`, `.github/`, `.claude/`, `CLAUDE.md` or package-file change. The pins themselves are made in the
refresh run.

### Added
- D98 in `docs/DECISIONS.md` (Reckoner): "Motilal Oswal Founders Fund Series VII" and "Alchemy Long Term Ventures Fund 3"
  are the same funds as our records (the owner, 17-Nov-2026).

### Changed
- `docs/project-control/DECISION_LOG.md` (DEC-OPEN-36 partial answer; next D99), `TASK_REGISTER.md` (TASK-019, TASK-020),
  `docs/project-control/README.md` (next free ids).

## 2026-11-17 - The owner keeps automatic monthly refreshes: D97 (DEC-OPEN-35 answered; docs only)

No `site/`, `tools/`, `.github/`, `.claude/`, `CLAUDE.md` or package-file change.

### Added
- D97 in `docs/DECISIONS.md`: the owner chose "Keep automatic refreshes". D61, D87, D88 and
  `FILE_OWNERSHIP_AND_CHANGE_CONTROL.md` section 7 stay as they are; the interim "ask before every deploy merge" rule of
  the MOD-03 successor prompt ends. The owner still decides first in the section 7 cases (so DEC-OPEN-36 still applies).

### Changed
- `docs/project-control/DECISION_LOG.md`: DEC-OPEN-35 moved to section 1.6 with the answer; 10 answered, 26 open; next D98.
- `docs/project-control/README.md` (next free ids), `CHAT_REGISTRY.md` (MOD-03 record), `docs/PROJECT_STATE.md`.

## 2026-11-17 - MOD-03 validates the Moderator handover (TASK-080; docs only)

No `site/`, `tools/`, `.github/`, `.claude/`, `CLAUDE.md` or package-file change.

### Added
- `docs/update-log/2026-11-17_task-080-validation.md`: MOD-03's validation of the MOD-02 -> MOD-03 package (PRs #37 and
  #38): 18 checks, all passed; the differences from the dated prompt (V1 to V11).
- Errata ERR-11 to ERR-14 to the package v2 in `docs/handover/README.md` section 1.2.

### Changed
- `docs/project-control/CHAT_REGISTRY.md`: MOD-02 RETIRED, MOD-03 ACTIVE (session `local_ce891716`, another Claude account).
- `docs/project-control/TASK_REGISTER.md`: TASK-079 and TASK-080 VERIFIED COMPLETE.
- `docs/project-control/INTEGRATION_AND_REGRESSION_LOG.md`: baseline `cd4aaa5`, live check 7.5, rows for PRs #37 and #38,
  the TASK-080 entry.
- `docs/handover/README.md`, `docs/handover/continuations/README.md`: index rows (the MOD-03 prompt is a historical
  snapshot); `docs/PROJECT_STATE.md`: the state line.

## 2026-11-17 - The owner's answers of 9-Nov-2026 recorded as D89 to D96 (PR #36, merge `b47069b`; docs only)

No `site/`, `tools/`, `.github/`, `.claude/`, `CLAUDE.md` or package-file change (3 files: `docs/DECISIONS.md`,
`docs/project-control/DECISION_LOG.md`, `docs/project-control/README.md`). The commit is dated 9-Nov-2026; the PR was merged
on 17-Nov-2026 06:37 UTC. Actions push run 44032631708 (verify + publish) succeeded and the 7 live files equal `site/`
(SHA-256).

### Added
- Owner decisions, with the wording MOD-02 recorded (the owner confirms it at Gate E; MOD-02's readings are marked INFERRED):
  - D89: Direct Equity returns are calculated from a public price source (Google Finance or the NSE website).
  - D90: product updates: existing products stay, additions are added, a bond is replaced by the same ISIN or an
    exactly similar product, the two bond lists become one (reading INFERRED), GIFT City expected-IRR ranges stay.
  - D91: performance is labelled with the calendar month-end although the NAV date is the last working day before it.
  - D92 (supersedes D85 for the Portfolio Matrix): the matrix shows the MF dashboard's Sortino from October, with a note.
  - D93 (extends D86): the matrix accepts the four other changes of the dashboard's data (date, coverage, benchmark and
    alpha, daggers and wording).
  - D94: returns for periods longer than a fund's life are cleared (the 13 JioBlackRock Regular records and very young
    funds).
  - D95: PMS and AIF performance can be taken from the Monthly Investment Reckoner.
  - D96: the eight scheme renames are confirmed.
  - DEC-OPEN-32 ("Yes, they may"): a note on D86, no new decision number.

### Changed
- `docs/project-control/DECISION_LOG.md`: DEC-OPEN-07, -08, -30, -31 and -32 moved to section 1.6 (9 answered, 25 open);
  next free D97. `docs/DECISIONS.md`: the D85 and D86 entries carry their qualified status.

## 2026-11-09 - Rule documents made consistent: TASK-018 (GOV-01; docs only)

No `site/`, `tools/`, `.github/` or package-file change; `verify_page` output and `npm test` (903 checks) are
unchanged. The ban on four git commands, the worktree rule, the pre-check rule, the criterion for a routine monthly
refresh and the merge command each now have one wording, stated once and pointed to from the other documents. This
answers ARC-01's conditions of 2-Nov-2026 (findings D-01 to D-07, D-14 and the minor D-09 to D-18) and
`docs/KNOWN_ISSUES.md` E6 to E15 and E17; E12 stays open for the owner's rule (DEC-OPEN-22).

### Added
- `CLAUDE.md` "Project control": the ban on `git checkout`, `git switch`, `git merge` and `git pull` in the main
  checkout, with its trigger (TASK-017 not passed, OneDrive not running, or any `.git` file cloud-only) and its check
  (section 18 of `docs/project-control/REPOSITORY_AND_ENVIRONMENT_STATE.md`); what to use instead; one worktree rule
  (sync by merging `origin/main`, no rebase after the first push); and a "Never" bullet for the four commands, with
  one narrow exception for a worktree created and removed in the same task.
- `docs/project-control/FILE_OWNERSHIP_AND_CHANGE_CONTROL.md`: one criterion (R1, section 7) for a routine monthly
  refresh: Material with a standing contract, Gate B inside the refresh as one of D61's checks (an operator-run
  `integration-guardian` DIFF REVIEW, weaker than one run by the Moderator). The owner approved this extra check in
  every monthly refresh on 9-Nov-2026: chat answer "Yes, approve" to the question "Do you approve one extra check
  in every monthly refresh?" (recorded as D88). The refresh records the verdict, the conditions and the reviewed
  head SHA in the PR body; the update-log record is the only commit allowed after Gate B. Also a Gate D step that advances local
  `main` and checks that `git diff --stat origin/main -- CLAUDE.md .claude docs` is empty before any OPS or NB launch.
- The monthly refresh in its own worktree (the skill and `docs/MONTHLY_UPDATE_PROCESS.md`): the inbox, the month folder
  and the backups of the main checkout addressed by absolute path (`<MAIN>`, the first entry of `git worktree list`),
  branches `data/<YYYY-MM>` and `data/<YYYY-MM>-<n>` (a branch already in `origin/main` is finished), and the preview
  served from the worktree.
- Errata ERR-9 and ERR-10 in `docs/handover/README.md`; dated notes "Corrected 3-Nov-2026" on the 2026-10-30 entry
  below and in `docs/update-log/2026-10-23_handover-export.md`.

### Changed
- The Guardian pre-check rule reads "material or high-risk" in `CLAUDE.md`, the Moderator bootstrap prompt and
  `docs/project-control/FILE_OWNERSHIP_AND_CHANGE_CONTROL.md`, which also aligns the Gate B, D and E rows
  (`security-reviewer` runs before every push and is confirmed at Gate D). Gate E, in `FILE_OWNERSHIP_AND_CHANGE_CONTROL.md`
  and in the bootstrap prompt (7.4), is final after the owner's answer to DEC-OPEN-34 of 9-Nov-2026 (D87): the owner
  accepts client-facing changes and anything the owner asked to review; the Moderator records acceptance of the rest
  on evidence and lists those changes in the Moderator's report to the owner; a monthly refresh publishes first (D61).
- One merge command: `gh pr merge <n> --merge --match-head-commit <sha>`, no `--delete-branch` until DEC-OPEN-22
  (`CLAUDE.md` step 6, `release-manager`, the skill, the process doc); the live check covers the 7 published files.
- `docs/KNOWN_ISSUES.md`: the status of E6 to E15 and E17, and "Before the next refresh" items 4, 11 and 12.
- `docs/PROJECT_STATE.md`: the ban in the "Git in this folder" bullet and the OneDrive data of 3-Nov and 9-Nov-2026;
  the Gate D advance in the ARC-01 bullet; the PR #23 merge (`1523bbc`); in "Next steps", that the October cycle needs
  the owner's OneDrive pin (TASK-017) well before 13-Nov.

### Fixed
- E6: the siblings' `__..._APPLIED` flags are written and never read (`ARCHITECTURE.md`, `OPERATING_MANUAL.md`,
  `PRD.md`). E7: the `git switch` and `git pull` steps in the skill and the process doc. E8 and the D86 wording: the
  inbox README, `HANDOVER.md`, the CLAUDE.md headline, the process doc's paragraph on rows 12 and 17 and the TASK-022
  row of `FILE_OWNERSHIP_AND_CHANGE_CONTROL.md`. E9: the tools exit 2, not 1, on a missing file. E10: the OneDrive
  guidance. E11 (in part): the rehearsal path in `TESTING.md`. E13: the PR #23 merge cell. E14: `DEPLOYMENT.md` (7
  files, the three verify steps, the retirement condition). E15: `ARCHITECTURE.md` line references and what the bake
  captures.

Risk class Material (rule documents, agents and skills; claim and contract in
`docs/project-control/ACTIVE_CHANGE_REGISTER.md` section 1). Gate B (ARC-01 DIFF REVIEW of the branch text, run by
MOD-02) and `security-reviewer` run before the merge; their verdicts are in the PR description.
This change (PR #35, merge `ddd0304`, 9-Nov-2026 12:16 UTC) takes effect when it merges. That lifts ARC-01's condition on OPS and
NB launches (after the Moderator advances local `main`); it does not lift the TASK-017 hold: a `/monthly-update` run
and any tool `--apply` on the real `site/` still wait for the owner's OneDrive pin.

## 2026-11-09 - D87 and D88 recorded (PR #34, merge `3fd1eab`; docs only)

No `site/`, `tools/`, `.github/`, `.claude/`, `CLAUDE.md` or package-file change (3 files: `docs/DECISIONS.md`,
`docs/project-control/DECISION_LOG.md`, `docs/project-control/README.md`). Merged 9-Nov-2026 08:59 UTC; Actions push run
42589947603 (verify + publish) succeeded.

### Added
- D87: the owner accepts every client-facing change and anything the owner asked to review; the Moderator records
  acceptance of the rest on evidence (the owner's answer "Client-facing only" to DEC-OPEN-34).
- D88: every monthly refresh includes an operator-run Guardian diff review (Gate B), one more check under D61 (the owner's
  answer "Yes, approve").

### Changed
- DEC-OPEN-34 moved to section 1.6 of `docs/project-control/DECISION_LOG.md`; next-free ids in
  `docs/project-control/README.md`.

## 2026-11-03 - GOV-01 claim for TASK-018 recorded; DEC-OPEN-34 opened (docs only)

No `site/`, `tools/`, `.github/` or package-file change. The live files are unchanged (7 of 7 equal `site/`).

### Added
- The claim of the GOV-01 chat for TASK-018 (the widened docs-consistency PR that gates every `/monthly-update` run,
  tool `--apply` and OPS or NB launch): 23 files by name and a condensed 12-field change-impact contract in
  `docs/project-control/ACTIVE_CHANGE_REGISTER.md`, in force from the merge of this change. ARC-01's pre-check of the
  contract: GO WITH CONDITIONS (C1 to C9; C2, C3, C5 and C6 confirmed in writing; C1 (text confirmed, walkthrough evidence open), C4 and C7 to C9 open). A second owner approval is recorded as a blocker of TASK-018's Gate D: the owner's yes to the operator-run Gate B in every monthly refresh.
- Owner decision DEC-OPEN-34 (who accepts a finished change, the Gate E scope; OPEN; the documented recommendation
  is option (a), not a decision) in `docs/project-control/DECISION_LOG.md`.

### Changed
- `docs/project-control/CHAT_REGISTRY.md` (GOV-01 and EX-01 records, shortened session ids, ARC-01's further uses),
  `docs/project-control/TASK_REGISTER.md` (TASK-018 status and progress, section 4, a TASK-060 / TASK-061 note: the
  worktree `focused-wright-d50bee` is now GOV-01's), `docs/project-control/DECISION_LOG.md` (the order of the
  decision session; section 2.3), `docs/project-control/README.md` (next-free ids) and `docs/PROJECT_STATE.md`.

Risk class Material (a claim and a decision record); ARC-01 DIFF REVIEW (GO WITH CONDITIONS on the first version; its conditions are applied) and security-reviewer ran before the push.
This change (PR #33, merge `8aeabfc`, 2-Nov-2026 21:24 UTC) takes effect when it merges.

## 2026-11-02 - MOD-02 validates the handover package (TASK-016); registers and records brought up to date (docs only)

No `site/`, `tools/`, `.github/` or package-file change. The live files are unchanged (7 of 7 equal `site/`).
`main` at `f5c2431` (PR #29) was validated on 2-Nov-2026: `verify_page`, `npm test` (903 checks), the live
files and CI (60 of 60 runs) agree with the 28-Oct-2026 baseline.

### Added
- `docs/update-log/2026-11-02_task-016-validation.md`: the record of the validation and of the register
  audit: 77 findings (P2 17 corrected or assigned, P3 60 listed), ARC-01's first review (GO WITH
  CONDITIONS) and a security review of PR #29 (0 BLOCKER, 5 warnings).
- `docs/project-control/REPOSITORY_AND_ENVIRONMENT_STATE.md`: section 19, the refresh of 2-Nov-2026
  (OneDrive running but the folder not pinned, 228 of 568 `.git` files cloud-only, a fifth worktree,
  29 PRs, 60 CI runs).
- `docs/handover/README.md`: section 1.1, errata (ERR-1 to ERR-8) to the 28-Oct-2026 snapshot documents, which stay
  as written.
- Owner decisions D84 (the risk-free rate stays 4.5% for now; D58 stays open for the desk's confirmation)
  and D85 (the textbook Sortino formula); new ids DEC-OPEN-29, TASK-075 to TASK-077, KNOWN_ISSUES A32, E17
  and R12, INC-18 and INC-19.

### Changed
- Registers and records brought up to date: CHAT_REGISTRY (MOD-01 retired, MOD-02 and ARC-01 active),
  ACTIVE_CHANGE_REGISTER (TASK-015 released), TASK_REGISTER (015 and 016 done, 075-077 new, 018 widened),
  INTEGRATION_AND_REGRESSION_LOG (PR #29 entry, baseline `f5c2431`, then `32172f5` after the merge of PR #30,
  17-check validation record, INC-18, INC-19), REPOSITORY_AND_ENVIRONMENT_STATE (section 19), DECISION_LOG and
  DECISIONS (D84, D85, DEC-OPEN-29), KNOWN_ISSUES (A32, E17, R12; R1 and R6 updates; P3 fixes), the
  REQUIREMENTS register (REQ-023, REQ-PPT-150, REQ-063..095 statuses), INTERFACE_CONTRACTS and
  ARCHITECTURE wording.
- `docs/PROJECT_STATE.md`: the validation, the ARC-01 conditions and the decisions of 2-Nov-2026.
- `docs/handover/README.md` (version 3) and `docs/handover/continuations/README.md`: the MOD-01 -> MOD-02
  successor prompt is a historical snapshot; MOD-02 has been ACTIVE since 2-Nov-2026.

### Fixed
- Register errors found by the audit (all in documents): the 28-Oct start-up check time (07:12:58-07:13:25
  UTC, not "about 08:55"); the "about 13-Nov-2026" deadline for DEC-OPEN-01, -02 and -03 (13-Nov is the
  start of the October cycle; only DEC-OPEN-08 is due then); "No client data is in the repo" (de-identified
  sample figures remain in the public history, R1); the owner's "old site only after full testing"
  condition said to be "not in R7"; REQ-023 ("no contrary evidence": three branch deletions on
  16-Oct-2026); REQ-PPT-150 (now IMPLEMENTED NOT FULLY VERIFIED); the INC-11 count; the
  `tool_inputs.test.js` coverage claim.

The rule documents that contradict each other (ARC-01 findings guardian-gate-b:D-01 to D-07 and D-14) are not
changed here: they are the widened TASK-018, which must merge before any `/monthly-update` run, tool `--apply`
or OPS or NB launch.

Risk class Material (records plus decisions D84 and D85); ARC-01 DIFF REVIEW (GO WITH CONDITIONS) and
security-reviewer ran before the push; details in INTEGRATION_AND_REGRESSION_LOG section 11.
Released as PR #30 (merge `32172f5`, 2-Nov-2026 12:20 UTC); Actions run 41443940610 (verify + publish)
succeeded and 7 of 7 live files equal `site/`.

Later on 2-Nov-2026 (docs only; no `site/`, `tools/` or `.github/` change): PR #31 (record of the PR #30 release;
GOV-01 and EX-01 proposed) was released (merge `c0fb2dd`, 2-Nov-2026 14:41 UTC; Actions push run 41464361000,
verify + publish, succeeded; live files 7 of 7 verified). PR #32 (merge `703b975`, 2-Nov-2026 19:50 UTC; Actions push run 41513729682, verify + publish, succeeded) records
the owner's answer to DEC-OPEN-01 as D86 (the NAV and risk-ratio inputs of the Portfolio Matrix come from the MF
Screener data pack; MOD-02's reading of the answer, INFERRED), opens DEC-OPEN-30 to -33 for the definition
changes, re-scopes TASK-022, adds TASK-078 and KNOWN_ISSUES C46 (A22, B8, C10, C11 and C35 carry notes) and the
analysis record `docs/update-log/2026-11-02_datapack-feasibility.md`.

## 2026-10-30 — Moderator handover package MOD-01 → MOD-02 and project-control registers (docs only)

No `site/` or `tools/` change. Branch `handover/mod-01-to-mod-02-20261028`; package dated 28-Oct-2026.

### Added
- `docs/handover/`: master handover, existing-dashboard (EX) and new-build (NB, OPS) handovers, the
  Codebase Guardian handover, the Moderator bootstrap prompt, Moderator and sub-chat handover
  templates, `continuations/` (procedure and the MOD-01 → MOD-02 successor prompt); `README.md` now
  indexes the package above its existing transfer content.
- `docs/project-control/`: chat registry, task register (TASK-001–074), requirements and change
  register (REQ-001–095, REQ-PPT-01–153), decision log (open DEC-OPEN-01–28 and an index of approved
  D-numbers), file ownership and change control (single writer, change-impact contract, gates A–E,
  recovery), active change register, integration and regression log (PRs #1–#28), interface contracts,
  architecture and dependency map, known-issues and regression-risk index, repository and environment
  state.
- `.claude/agents/integration-guardian.md` (ARC-01, read-only reviewer of change-impact contracts and
  diffs).
- `docs/KNOWN_ISSUES.md`: 22 new entries found while reconstructing the state (A29–A31, C41–C45,
  E6–E16, R9–R11), including C43 (P1, an ETF's 297,765% since-inception value reaches clients) and C41
  (static PMS/AIF benchmark rows); dated corrections to existing entries (C24, C17, B8, B1 and others).

### Changed
- `CLAUDE.md`: a "Project control" section (Moderator, registers, worktrees, single writer, no
  `git checkout`/`git switch` in the OneDrive checkout, handover triggers). `docs/README.md`: rows for
  `handover/` and `project-control/`. `docs/PROJECT_STATE.md`: the handover and the checks of 28-Oct.
- Corrected 3-Nov-2026 (TASK-018, ARC-01 finding D-17): the commit of this entry changed `CLAUDE.md` in three
  places, and the bullet above names only the first: the new "Project control" section; two rows of the repository
  map (`docs/` now names `project-control/` and `handover/`; `.claude/` now lists 9 specialists including
  `integration-guardian`); and step 2 of "How every change is made" (the branch patterns
  `handover/<from>-to-<to>-<YYYYMMDD>` and `continuation/<chat-id>-task-<id>-<YYYYMMDD>`).

## 2026-10-27 — The outgoing owner's handover export ingested (docs only)

No `site/` or `tools/` change. Record: `docs/update-log/2026-10-23_handover-export.md`.

### Added
- The export of 23-Oct-2026 (two zips) was verified by SHA-256, extracted by script (2,720 files)
  and matched against its manifest (2,680 of 2,680).
- 32 desk files were filed by data month into the local `monthly-updates/`, including a new
  `2026-03_Mar-2026` folder. The final Sep market deck replaced the first issue, and one April
  monitor is held (B9).
- New `KNOWN_ISSUES.md` items:
  - B8: NAV Data and Fund Risk Ratios were made in-house and now have no producer;
  - B9: the held April monitor;
  - C35: two Sortino definitions;
  - C36: undated May-2026 Select ratios;
  - C37: the bond 3Y/5Y rule of 20-May never applied;
  - C38: an inferred SIF AMC;
  - C39: segregated side pockets;
  - C40: the rename tool's "new to MASTER" count;
  - A28: `tools/lib/pptx.js` on some decks;
  - R8: client items found inside the export.

### Changed
- Corrected from the export:
  - B1 (PMS performance is 31-Jul data under the 31-Aug label), B2, B3 (closed) and B7;
  - C5 (very likely our existing record), C6, C11 (Rf drives the live matrix), C23 (source-confirmed;
    46 entries), C24 (99 records with no band), C28 (14 AIFs) and R1;
  - R6 (OneDrive placeholders broke `git checkout`).
- `docs/INPUT_FILES.md`: who sends each file (roles only); #12 and #17 marked made in-house; the PMS,
  Reckoner, bond, IRR and closing-slide sections; the coverage matrix (a 2026-03 column); the gaps
  and requests.
- `docs/PROJECT_STATE.md`, `docs/handover/README.md` and the CLAUDE.md headline.

## 2026-10-22 — PowerPoint design system: the proposal deck fits, continues and labels honestly (PR #26, feat/pptx-design-system)

Page code only (`site/index.html`, export section and one `H` predicate); no data block, sibling or
library changed. `verify_page.js` output identical to `main`. Audit, root causes and validation:
`docs/proposal-output-format-audit.md`. Merged as `5d39821` on the owner's approval of the rendered
sample; Actions run 39806564591 published it, and the seven live files equal `site/` (SHA-256).

### Fixed
- **Investment Option table no longer runs off the slide.** With 8 debt instruments the current export
  lost the OneDigital rows and the GRAND TOTAL below the slide (fixed 21 rows per slide, 0.24" rows,
  12.0" fixed columns). The table is now measured and fitted, or continued on "(i/n)" slides with the
  header and GRAND TOTAL on every page; "100.00%" no longer wraps.
- Portfolio Matrix notes no longer run into the footer rule; a long matrix without a flagged fund is
  fitted or continued (KNOWN_ISSUES C22 closed).
- Debt analytics doughnut labels no longer overlap (values move into the legend).
- PMS and AIF performance tables are dated "as on" `DATA_DATES.pms` (31-Aug-2026), not the MF date;
  a Debt PMS is no longer filed under "PMS — Equity".
- AMCs after the twelfth are no longer dropped silently: they form one "Other AMCs (n)" bar.
- A long liquidity table no longer overflows its panel.

### Added
- Presentation design system (D82): shared frame and type scale, Cambria text measurer calibrated
  against PowerPoint (197 of 200 cells exact), page numbers on native slides, a footer block for notes
  and the "as on" stamp, a table engine (measured column widths and row heights, largest fitting
  size 11→8pt, balanced continuation pages with context rows), a layout log
  (`window.__PPTX_LAYOUT`) that warns about any block outside the frame.
- Rationale as a card grid (text unchanged); analytics panels aligned; Fund Performance buckets share a
  slide when they fit; market-cap columns only where the data carry a split; the matrix shows a
  coverage list when no instrument has risk data and its average row shows the covered share.
- `*` on an expected 1Y/3Y/5Y figure (IRR band mid-point, bond yield) with a note, via
  `H.isExpectedReturn` (D83, KNOWN_ISSUES C28).
- `tools/test/pptx_layout.test.js` (in `npm test` and CI); `tools/dev/render_pptx.ps1` and
  `tools/dev/check_pptx_bounds.js` to check a deck as PowerPoint lays it out.

### Changed
- Slide count follows the data: the 8-instrument proposal gives 21 slides (was 23), the TESTING.md
  4-fund check 23 (was 25); long proposals gain continuation slides.
- Docs: PRD §9.2, ARCHITECTURE line map, OPERATING_MANUAL (layout traps), TESTING (§2.1, §3 checks 7
  and 9, the layout check), tools/README, DECISIONS D82–D83 (D74 note), KNOWN_ISSUES (C17 note, C22
  closed, C28–C34 new), PROJECT_STATE; new `docs/proposal-output-format-audit.md`.

## 2026-10-21 — Rehearsal harness compares page-code changes (PR #23, fix/a27-rehearse-old-site)

Developer tool only: no file in `site/` changed.

### Added
- `tools/dev/rehearse.js --old-site <dir>` (KNOWN_ISSUES A27): seeds the old side from another site
  folder, normally the old checkout's `site/`, so a parser change in `site/index.html` can be
  rehearsed. Without `--old`, this checkout's tools run on both sides. With `--old-site` the harness
  prints a data verdict (`OLD and NEW data: IDENTICAL` / `DIFFER`) that ignores the page code the
  two seeds already differ in, and counts "files changed" against each side's own seed. An
  `--old-site` folder without the deploy files exits 2.

### Fixed
- A rehearsal step that cannot start (for example a long Windows path) now logs `*** spawn failed`
  with the reason instead of a bare `exit=null`.

### Changed
- Docs: `docs/TESTING.md` §2.3, `tools/README.md` (rule 10, tool table), KNOWN_ISSUES A27 closed;
  PROJECT_STATE (release rows, the five small fixes, next steps for C22 and C23).

Verification (21-Oct-2026): `--old-site` = `main` before C17/C18 (a page-code-only change) on
`direct-perf`, `analytics-one-class` and `mf-chain-sep`: data IDENTICAL on all three. C19 re-run with
`--old` and `--old-site` at `6dc08ef` and `--new` at `8e187ae`: MASTER differs in 223 records and nothing else (the 215 of the C19 check plus the 8 pending renames the case applies first). Usage errors exit 2.

## 2026-10-21 — Select popover marks a flagged fund's ratios (PR #22, fix/c18-select-popover-dagger)

Page code only (Section 3 · Pick Funds, the Centricity Select popover); no data block changed.

### Fixed
- `site/index.html` `CentricitySelectPopover` (KNOWN_ISSUES C18): for an MF fund whose RISK_MATRIX
  entry carries the source's reliability flag (`H.riskFlagged`, C3), the popover adds the dagger
  after the fund name and the same note as the Portfolio Matrix under the ratio tiles.

### Changed
- KNOWN_ISSUES: C18 closed; new C23 (the popover's Alpha looks 100 times too large; unit to confirm
  with the desk); the C22 summary row moved below C21.

Verification (21-Oct-2026), in the browser: the one flagged Select fund in the data (ICICI Pru Nifty
100 Low Volatility 30 ETF) shows the dagger and note; HDFC Large Cap Fund(G) with a simulated
`fl = 'split'` shows both, and neither once the flag is removed; an unflagged fund shows neither.
Console clean; `npm test` 4 of 4; `verify_page.js` counts unchanged.

## 2026-10-21 — Risk-flag footnote no longer overlaps a long matrix slide (PR #21, fix/c17-matrix-footnote)

Page code only (the Portfolio Matrix PowerPoint slide); no data block changed.

### Fixed
- `site/index.html`, Portfolio Matrix slide (KNOWN_ISSUES C17): with a flagged fund, rows, fonts and
  cell margins shrink by one factor until the estimated table (long names wrap) ends above the †
  footnote at y 6.72. With about 22 or more funds the table used to run over the footnote. Without
  a flagged fund nothing changes.

### Changed
- KNOWN_ISSUES: C17 closed; new C22 (a long matrix slide without a flagged fund still runs past its
  notes and the slide; unchanged on purpose).

Verification (21-Oct-2026): the slide exported in the browser with a simulated
`RISK_MATRIX[name].fl = 'split'`, then opened in PowerPoint and measured through COM. 25 funds: table
bottom 7.87" on `main` (footnote at 6.72" overlapped), 6.64" now; 22 funds 6.65"; 35 funds 6.51".
25 funds unflagged and 10 funds flagged: `slide1.xml` identical to `main`. Console clean;
`npm test` 4 of 4; `verify_page.js` counts unchanged.

## 2026-10-21 — Atomic writes ride out a OneDrive lock (PR #20, fix/atomic-rename-retry)

Tool library fix only: no file in `site/` changed.

### Fixed
- `tools/lib/blocklib.js` `writeFileAtomic` (KNOWN_ISSUES R6): a rename of the temp file that fails
  with `EPERM`, `EBUSY` or `EACCES` (OneDrive or an antivirus scan holding the target) is retried
  six times after 100, 200, 400, 800, 1,600 and 3,200 ms, with one `(rename of … blocked …)` line on
  stderr per retry; any other error, or the last failure, is thrown as before. The temp file is now
  also removed when the temp write itself fails (it was left behind).

### Added
- `tools/test/blocklib.test.js`: 6 cases with a simulated `fs.renameSync` / `writeFileSync`
  (recovery after EPERM, EBUSY and EACCES; the pauses are waited; giving up leaves the target and no
  temp file; EXDEV is not retried; a failed temp write is cleaned up). 34 checks; 5 of the new ones
  fail on `main`.

Verification (21-Oct-2026): a real lock (PowerShell holding `index.html` with no sharing for 1.5 s)
gives `EPERM`; the write succeeds after four retries in 1.6 s with no temp file left; `main`'s
`blocklib` throws after 18 ms. `npm test` 4 of 4; `verify_page.js` counts unchanged.

## 2026-10-21 — A missing input or `--html` path exits 2 in every tool (PR #19, fix/missing-input-exit-2)

Tool fix only: no file in `site/` changed.

### Fixed
- The last `ENOENT` crashes (D72). `merge_pms_performance`, `merge_pms_aif_analytics`,
  `merge_reckoner`, `merge_aif_performance` and `add_reckoner_funds` crashed with a stack trace and
  exit 1 on a missing source; `bake_month`, `fill_variant_analytics`, `fold_duplicate_names`,
  `rename_schemes`, `rebuild_directperf`, `pin_pms_alias`, `rekey_sif_analytics` and
  `merge_analytics` did the same on a wrong `--html`. Each now checks its paths before reading and
  exits 2 with `*** source not found` / `*** page not found` and its usage line, so exit 1 means only
  a failed gate. Also `update_closing_slides` (missing `--dir`: exit 1 → 2), `bake_month` (missing
  `--dir`: one clear line instead of the per-file folder error) and `verify_page` (a folder with no
  `index.html`: exit 2 instead of a crash). `merge_direct_equity_returns`, `merge_risk_matrix`,
  `merge_bond_list`, `merge_analytics` and `fill_variant_analytics` now print the usage line with
  their existing exit-2 messages.

### Added
- `tools/test/tool_inputs.test.js`: every tool at the top of `tools/` with a missing source and a bad
  `--html` (43 cases) must exit 2 with a usage line and no stack trace; a new tool without a case
  fails the test. `npm test` now runs 4 files.

### Changed
- Docs: D72, `tools/README.md` §1 items 3 and 9, `docs/MONTHLY_UPDATE_PROCESS.md`,
  `docs/DEVELOPMENT_SETUP.md`, `docs/OPERATING_MANUAL.md` erratum 43, KNOWN_ISSUES "Before the next
  refresh" item 3: the ENOENT exception is gone.

Verification (21-Oct-2026): 43 of 43 input cases exit 2 (23 of 43 on `main`); real dry runs of 14
changed tools on the Sep-2026 inputs (bake, rename, analytics, risk matrix, DE returns, Reckoner
deck) print the same output and exit code as `main`'s tools; `npm test` 4 of 4; `verify_page.js`
counts unchanged.

## 2026-10-21 — Sep-2026 Run 3: September figures for the 214 skipped funds (PR #18, data/2026-09-c19-refresh)

Published on the owner's approval (D81). MASTER only; every other block, `DATA_DATES` and the five
siblings are byte-identical. Record: `docs/update-log/2026-09_Sep-2026.md`, Run 3.

### Fixed
- 214 MASTER funds on the four refresh-only Monitor sheets move from 30-Jun-2026 (one fund: 31-Jul)
  to 30-Sep-2026 figures: Debt ETF 94, International 51, Hybrid Other 44, Solution Oriented 25,
  including the four Income Plus Arbitrage FoFs in Centricity Select (`docs/KNOWN_ISSUES.md` C19).
- `fund_mgr` from the Monitor on 129 of them (10 are new managers after the old one's tenure ended);
  DSP World Gold inception +1 day; Quantum Multi Asset Active FoF expense 0.51% → 0.50%.

### Not changed
- JioBlackRock Nifty 8-13 yr G-Sec Index Fund held at its earlier values until the owner decides C20.
- 12 Debt ETF durations / maturities kept where the Monitor cell is blank (existing rule; D81).

### Verification
- Bake → `fill_variant_analytics` → `rekey_sif_analytics` → `merge_expense_exitload`, every gate PASS;
  `verify_page` counts unchanged. Financial-data review: 3,758 field checks against the Monitor, 0
  mismatches.

## 2026-10-19 — Monitor parser refreshes the four unmapped sheets (C19 code fix; PR #17)

Page code and tools; no data block changed. The September re-run that uses this fix was published on
21-Oct-2026 (PR #18, entry above).

### Fixed
- `site/index.html` `parseMfMonitor` (C19, D80): new `REFRESH_ONLY_SHEETS` (`Debt Oriented34`,
  `Solution Oriented,ETFs,FOFs`, `Solution Oriented - Childrens `, `Hybrid`). Their rows refresh
  existing MASTER records by exact name and never create a record or change taxonomy, name,
  `prev_name` or IRR bands; a name also on a mapped sheet keeps the mapped figures; unmatched rows
  are returned in `skipped`. `Debt Oriented34` is read debt-style. The parser also returns
  `unclassified`, `emptySheets`, `sheetRows` and `monitorNames`, and its message adds
  `· N rows not merged` / `· N rows on unrecognised sheets`. The Section-7 upload shares the parser.

### Added
- `tools/bake_month.js`: the `refresh-only rows not merged` list, a `WARN` per missing or empty
  expected sheet, `CHECK MASTER MF/ETF funds on no sheet of this Monitor` (Sep-2026: 42, report
  only), and `GATE fund rows on unrecognised Monitor sheets`, which also fails on a page without this
  fix.
- `tools/test/parser_refresh_only.test.js`: 18 synthetic checks on the page parser (they fail on
  `main`'s parser); `npm test` now runs 3 files.

### Changed
- `tools/rename_schemes.js`: comment only. The four sheets stay out of `SHEET_SUB` on purpose (tier 3
  would invent a rename).
- Docs: KNOWN_ISSUES C19 restated in distinct funds (215, not 225) with the verification; C15
  widened; C16 rewritten (not a source conflict); new C20 (owner decision), C21, A27; D80.

Verification (19-Oct-2026): byte control of the September chain on scratch copies (`main`'s chain
reproduces the live site byte for byte; the fixed chain changes exactly 215 MASTER records and
nothing else), the six Monitors of 15-May to 30-Sep-2026 through the parser (0 taxonomy or IRR
changes, 0 unclassified rows), `npm test` 3 of 3, `verify_page.js` counts unchanged, browser load
clean. Detail: `docs/KNOWN_ISSUES.md` C19.

## 2026-10-19 — Strict command lines finished; invisible characters (PR #15, fix/tools-cli-cleanup)

Tool fix only: no file in `site/` changed.

### Fixed
- `tools/rename_schemes.js`, `bake_month.js`, `fill_variant_analytics.js`, `merge_analytics.js`,
  `rebuild_directperf.js`, `rekey_sif_analytics.js` (`184939e`, merge `1e48781`): a stray word (an
  unquoted `--as-on 30th September 2026` left `September 2026` behind) or a value flag with no value
  now exits 2 with the usage line, like every other tool (D72).
- The last two literal no-break spaces in tool regexes (`merge_fund_managers.js`,
  `merge_pms_aif_analytics.js`) become `\u00A0` escapes; same behaviour (A25).
- `merge_reckoner.js` no longer requires `fs`, which it never used (F2).

## 2026-10-19 — Rename tool compares the exact inception day (PR #14, fix/rename-exact-inception)

### Changed
- `tools/rename_schemes.js` (`bc37922`, merge `cd6317c`): the one-day inception allowance used during
  the A6 transition is removed; tier 2 compares the exact calendar day (D73). Since PR #13, 2,070 of
  the 2,072 Sep-2026 Monitor rows in MASTER carry the exact inception; the exceptions are
  `docs/KNOWN_ISSUES.md` C16 and one legacy "Mutual Funds" record. Sep dry run unchanged: 8 renames,
  all on the exact day, not applied (owner decision pending).

## 2026-10-19 — Sep-2026 data corrections (PR #13, data/2026-09-corrections)

### Fixed
- `site/index.html`, `site/Centricity_SIF_Refresh.js` (`874cebc`, merge `10cb44c`): the September
  inputs re-applied with the hardened tools and the corrected page parser.
  - MASTER `inception`: 1,851 records +1 day to the true date (Mutual Fund 1,689, Mutual Funds 12,
    ETF 150); SIF sibling: 30 of 30 +1 day (`KNOWN_ISSUES.md` A6).
  - RISK_MATRIX: 33 entries carry `fl` (28 `split`, 5 `lowcorr`), so the page marks their risk
    statistics as unreliable (C3, D74).
  - Everything else byte-identical; `verify_page.js` counts unchanged. Inputs, gates and hashes:
    `docs/update-log/2026-09_Sep-2026.md`, Run 2.

## 2026-10-19 — Page: correct workbook dates, mark unreliable risk stats, pin the CDN (PR #12, fix/page-dates-riskflags-sri)

Page code only; no data block changed. Live files equal `site/` (SHA-256, 19-Oct-2026).

### Fixed
- `site/index.html`, `site/Centricity_SIF_Refresh.js` (`3a75afb`, merge `792692d`):
  - A6: `parseMfMonitor` and the SIF sibling's `parseSif` read Excel dates with `isoDay`, so an
    upload no longer stores inception a day early.
  - C3: `H.riskFlagged(entry)` and `H.RISK_FLAG_NOTE` put a dagger and a footnote on flagged funds in
    the Portfolio Matrix tab and its slide (D74).
  - C14: a shared `#p=` link resolves old names, folds duplicates, and lists in a banner the names it
    could not find and the ones it matched only to a similar name.
  - A5: `H.buildFundIndex` also indexes `prev_names`.
  - E4 comments; "Master Data Editor" heading; Live Output tabs numbered 6.1–6.9 (C13).

### Security
- R3: `integrity` (SHA-384) and `crossorigin="anonymous"` on the five CDN scripts; Chart.js 4.4.0
  from `dist/chart.umd.js`. R2/F3: `noindex, nofollow` meta and a data-URI favicon (D77).

### Removed
- R5: the unused 30-Jun `site/Centricity_Risk_Matrix.js` moved to
  `docs/archive/Centricity_Risk_Matrix_2026-06-30.js` (D78, supersedes D69). The deploy set is still
  six files.

## 2026-10-19 — Monthly tools hardened (PRs #7–#11)

Tool fixes only: no file in `site/` changed. Every tool now follows one contract (D72): exit 0 when
all gates pass, 1 when a gate failed (dry run too; `--apply` then writes nothing), 2 on a usage or
input error (except a missing file in the six PMS/AIF/Reckoner tools, or a mistyped `--html` page in
several others: Node's ENOENT stack trace, exit 1); unknown flags exit 2 (most tools also refuse an
extra argument; the rest followed in PR #15); outputs are built in memory and written atomically
through `tools/lib/blocklib.js`; MASTER is found with `B.locate`; usage strings read
`node tools/<tool>.js`. Issue IDs are in `docs/KNOWN_ISSUES.md`.

### Added
- `tools/lib/dates.js` (`isoDay`, `isoDayFromSerial`; A6), `tools/lib/direct_perf.js` (the one
  DIRECT_PERF builder; A7), `tools/data/pins.json` (the pins shared by `merge_pms_performance.js`,
  `pin_pms_alias.js`, `merge_reckoner.js` and `merge_aif_performance.js`; A18, D75),
  `tools/test/dates.test.js`; `tools/test/run.js` runs every `tools/test/*.test.js` (`npm test`), and
  CI runs `npm ci` and the tests before the parity gate.

### Changed
- **PR #7, package A, MF chain** (`11464c2`, merge `0d4fca3`):
  - `rename_schemes.js`: dates via `isoDay`; `prev_names` history; stale old-name keys dropped and
    listed (A5, D79); only changed blocks written; a temporary one-day inception allowance (removed in
    PR #14).
  - `bake_month.js`, `rebuild_directperf.js`: shared DIRECT_PERF builder; relative gate (95% of the
    current block).
  - `fill_variant_analytics.js`, `merge_analytics.js`, `rekey_sif_analytics.js`: ties listed as
    ambiguous; one file per stem; inline-script errors fail a gate; `--allow-shrink` (A17, A23).
- **PR #8, package B, equity / expense / fund managers** (`e697efe`, merge `455a573`):
  - `merge_direct_equity_returns.js`: per-tenor "lost" gate (fails above 5%), `--allow-coverage-drop`;
    first row wins on a repeated ISIN or name (A10, A11).
  - `merge_expense_exitload.js`: header by content and from the used range; sample fund optional;
    Direct count changed-only (A12).
  - `merge_de_universe.js`, `merge_fund_managers.js`: header found by exact names in the first 30
    rows; fund-manager dates via `isoDay`; ambiguous `prev_name` / normalised names not written (A13,
    A14).
- **PR #9, package C, risk / SIF / Python** (`9658e8e`, merge `71ecbe2`):
  - `merge_risk_matrix.js`: carries `fl` (`split` | `lowcorr`; Sep has 28 + 5; the 12
    Max-Drawdown-only notes are not carried); exact plan-marker list; line-anchored date (C3, A15).
  - `merge_sif_monitor.js`: `--as-on` required; date checked before the single write (A16).
  - `build_risk_matrix.py`: argparse, `--rf`, output only outside `site/`, `prev_name` tier, data
    guards (A22).
- **PR #10, package D, PMS / AIF / Reckoner** (`807cbf1`, merge `79e9759`):
  - Pins moved to `tools/data/pins.json`, read by `merge_pms_performance.js`, `pin_pms_alias.js`,
    `merge_reckoner.js` and `merge_aif_performance.js`; trailing spaces checked (A18, A25).
  - `merge_reckoner.js`: D71's gates and `--accept-drops <n>` kept, plus a fourth, never-waived gate:
    a dropped entry still listed under a deck heading `GRID` does not map (D76).
  - `merge_pms_aif_analytics.js`: still writes no date (D70); sheet found by header (`--sheet`);
    stale look-through listed; page and June sibling written together.
  - `merge_pms_performance.js`: strict `--as-on`; live "still pinned null" list; exit-load year digit
    must stand alone.
  - `merge_aif_performance.js`: layout gate with `--allow-layout-change` (A19).
  - `add_reckoner_funds.js`: each `ADD` slide must name its fund; `--usd-inr`; `--pms` deprecated;
    `NEW_GIFT` only while the deck lists the fund (A20).
- **PR #11, package E, bonds / slides / one-offs** (`f55bac2`, merge `d260cdf`):
  - `merge_bond_list.js`: PR #4's `--desk` / `--sheet` kept; blocklib atomic write with a re-read
    gate; empty sheet refused; cross-desk overlap `CHECK` (report only); `irr_high` < 30%.
  - `update_market_slides.js`, `update_closing_slides.js`: fixed 2001×1125 check; blocklib splice;
    real before/after gates (A21).
  - `split_sif_add_mld.js` (insert MLD only when missing), `fold_duplicate_names.js` (IRR sibling
    required; risk-matrix file optional), `fold_index_funds.js` (reports sibling-borne "Index Fund"
    rows) (A26).

### Evidence
- Every package was rehearsed with `--apply` on disposable copies of `site/`
  (`tools/dev/rehearse.js`, old tools from a `main` worktree) and reviewed independently; outputs
  were identical except for the intended changes (the 8 renames, `fl`, property order in
  DIRECT_PERF). `node tools/verify_page.js site` unchanged after each merge.

## 2026-10-16 — Reckoner merge refuses join failures and mass drops (fix/reckoner-drop-gates)

Tool fix only: no file in `site/` changed, and `node tools/verify_page.js site` prints the same output
as before.

### Fixed
- `tools/merge_reckoner.js` (`2ad7f61`; `docs/KNOWN_ISSUES.md` A4, now closed; decision D71, which
  amends D56). Its only write gate was "every key in MASTER", so a join failure that dropped Select
  funds was written silently (Sep-2026, before the `prev_name` tier: 178 -> 160). New refusal gates,
  which also make the dry run exit 1:
  - a dropped Select entry whose category also holds a deck name that matched nothing (never waived);
  - more than 5% of the current list dropped (8 of 178);
  - a Select category emptied.
  - `--accept-drops <n>` waives the last two only when the run drops exactly n, after the owner has
    read the DROPPED list. `NO_MASTER_NOTE` names count as known gaps. The DROPPED banner no longer
    names the August deck.
- Evidence (August-2026 deck, `monthly-updates/2026-07_Jul-2026/`):
  - Real run on the live site (2 editorial drops): all gates PASS; `tools/dev/rehearse.js` case
    `reckoner-jul` gives identical output with the old and new tools.
  - Join failure simulated by stripping `prev_name` from a copy of the page: the old tool wrote
    178 -> 151 (28 dropped, 5 categories emptied) with exit 0; the new tool refuses on all three
    gates, even with `--accept-drops 28`, and leaves the copy unchanged.
  - Ten extra Select entries the deck lacks (12 drops): refused; accepted with `--accept-drops 12`;
    refused with `--accept-drops 11`. A category the deck no longer fills: refused; accepted with the
    matching count.

## 2026-10-16 — PMS/AIF look-through tool leaves the MF analytics date alone (fix/pms-aif-analytics-date)

Tool fix only: no file in `site/` changed, and `node tools/verify_page.js site` prints the same output
as before.

### Fixed
- `tools/merge_pms_aif_analytics.js` (`71fa58a`; `docs/KNOWN_ISSUES.md` A3, now closed; decision D70).
  It wrote its `--as-on` into `DATA_DATES.analytics`, the "Analytics as on" label of the MF analytics
  shown in the footer, the analytics tabs and both exports. It now writes EQUITY_ANALYTICS and the
  June sibling's `EQ` only. `--as-on` is still required; it is printed for the update log next to
  the unchanged MF analytics date.
  - Rehearsed with `--apply` on copies of `site/` (`tools/dev/rehearse.js`, case
    `pms-aif-analytics-jul`, July-2026 workbook): the old tool's only change to the page was the
    label, 30th September -> 31st July 2026; the new tool leaves all eight files identical.

## 2026-10-16 — Bond List tool names its desk and sheet (fix/bond-list-sheet-desk)

Tool fix only: no file in `site/` changed, and `node tools/verify_page.js site` prints the same output
as before.

### Fixed
- `tools/merge_bond_list.js` (`d48620e`; `docs/KNOWN_ISSUES.md` A1, now closed). It read only the first
  worksheet and labelled every row Invictus from a constant; the Jun-2026 workbook has the OneDigital
  sheet first, and no gate would have caught the swap.
  - `--desk Invictus|OneDigital` is required and must be a Bonds desk already in MASTER.
  - The sheet is `--sheet`, else the only sheet, else the one tab named for the desk. An ambiguous
    workbook, a missing tab, or a tab named for the other desk is refused (exit 2).
  - Row 1 must be the Bond List header; the maturity gate compares with today instead of the year
    2026; the dry run exits 1 when a gate failed.
  - Dry runs on `Bond List_08th June 2026.xlsx`: before, the OneDigital sheet loaded as Invictus
    (Invictus 36 -> 14, all gates PASS). After, no `--desk` is refused; `--desk Invictus` takes
    `Invictus Bonds Options`; `--desk OneDigital` reproduces today's 14 OneDigital rows (two `irr_low`
    values differ only by float noise).

## 2026-10-16 — Shared library, verifier, unit tests and rehearsal harness (PR #3, fix/foundation-blocklib-verify)

Tool fix only: no file in `site/` changed.

### Changed
- `tools/lib/blocklib.js` (`32943e8`, merge `3f3e4b5`): `writeFileAtomic` (temp file + rename) and
  `writeFilesAtomic` (check every output, then write); `locate` refuses a prefix with more than one
  literal; `spliceBlocks` refuses duplicate or overlapping prefixes; new `checkAsOn`, `replaceOnce`
  and `setDataDate` (`docs/KNOWN_ISSUES.md` A8, A9, A24).
- `tools/verify_page.js`: hides only the five CDN globals' exact "is not defined" errors, defaults to
  `site/`, and exits 1 on a hard failure (A23).

### Added
- `tools/test/blocklib.test.js` (28 checks) run by CI; `tools/dev/rehearse.js` and
  `tools/dev/rehearsal_cases.js`, which run a tool chain with `--apply` on two disposable copies of
  `site/` (old and new tools) and diff the results block by block (`docs/TESTING.md`).

## 2026-10-16 — First publish from the new repository

- PR #1 merged as `25e71a3`; Actions run 38866042211 (`verify` + `publish`) succeeded. The live site
  https://productsteamcentricity.github.io/Centricity-Proposal-Playbook/ serves files byte-identical
  to `site/` (SHA-256 of all eight checked) and passes the browser checks.
- Docs (PR #2): publish evidence recorded in `docs/REPLICATION_REPORT.md` §7 and
  `docs/PROJECT_STATE.md`; `docs/KNOWN_ISSUES.md` R7 narrowed to "old site still live".

## 2026-10-16 — Transfer to new owner (setup, no dashboard change)

The repository passed from the outgoing owner to the owner (Centricity Products team, GitHub account
`productsteamcentricity`). The work is on branch `setup/transfer-baseline`: cd05c97, 0f33137, 4600f82,
c71b8e6 and 0afaf69, merged by PR #1 as `25e71a3`. The dashboard did not change. All eight files in `site/` are the same git
blobs as at upstream 72e1f1e, so `node tools/verify_page.js site` prints the same output as the baseline
below. Decisions D60–D69 are recorded in `docs/DECISIONS.md`.

### Added
- (PR #1) Documentation:
  - At the root: `README.md`, a new short `CLAUDE.md` and this `CHANGELOG.md`.
  - In `docs/`: `README.md` (doc map), `PRD.md` (the handover PRD), `ARCHITECTURE.md`,
    `MONTHLY_UPDATE_PROCESS.md`, `INPUT_FILES.md`, `DEVELOPMENT_SETUP.md`, `TESTING.md`, `DEPLOYMENT.md`,
    `DECISIONS.md`, `PROJECT_STATE.md`, `KNOWN_ISSUES.md`, `HANDOVER.md`, `REPLICATION_REPORT.md` and
    `update-log/`.
- (PR #1) Claude Code configuration:
  - `.claude/agents/` holds 8 specialist agents: docs-keeper, financial-data-reviewer,
    implementation-engineer, principal-architect, qa-verifier, release-manager, repo-archaeologist and
    security-reviewer.
  - `.claude/skills/` holds two skills: `monthly-update` and `verify-dashboard`.
- 16-Oct-2026 (4600f82): `.github/workflows/pages.yml`, with two jobs (D63).
  - `verify` runs on every push to `main`, every pull request and every manual run. It first checks
    that the six deploy files exist and are not empty. It then runs the parity gate,
    `tools/verify_page.js site`, which fails on any of these: a missing sibling, a duplicate MASTER
    name, an `index.html` that does not end with `</html>`, a script error, or a Centricity Select key that is missing from MASTER (the rename canary).
  - `publish` runs only after `verify` passes, on a push to `main` or a manual run from `main` (never
    for a pull request). It uploads `site/` with the official Pages actions.
- 16-Oct-2026 (0f33137): workspace scaffolding.
  - Preview server: `.claude/serve.js` and `launch.json`. It serves only `site/`, on 127.0.0.1:8080
    (D66).
  - `package.json` and `package-lock.json` pin `xlsx` 0.18.5, which must match the SheetJS version in the
    page. They also add `npm run verify` and `npm run serve` (D67).
  - `.gitattributes` keeps every text file LF. It also forces textual diffs for
    `tools/rename_schemes.js`, which contains a literal NUL byte.
  - Three local-only folders, gitignored except for their READMEs (D65):
    - `monthly-updates/`, with the inbox `00_INBOX/` and one folder per data month;
    - `backups/`;
    - `handover-archive/`.

### Changed
- 16-Oct-2026 (cd05c97): the repository is reorganised into `site/`, `tools/`, `tools/lib/` and `docs/`
  (D62). Every file move is a git rename.

  | Was (repo root) | Now |
  |---|---|
  | `index.html`, the six `Centricity_*.js` files, `robots.txt` | `site/` |
  | the 25 `*.js` tools, `build_risk_matrix.py` | `tools/` |
  | `blocklib.js`, `pptx.js`, `reck_parse.js`, `reck_narrative.js` | `tools/lib/` |
  | `CLAUDE.md` | `docs/OPERATING_MANUAL.md` (byte-identical at the move; edited in PR #1, see below) |
  | `README.md` (stale since May) | `docs/archive/README_original_2026-05.md` |
  | `Risk_Matrix_Update_Prompt.md`, `PMS_Performance_Update_Prompt.md` | `docs/runbooks/` |
  | `Equity_Debt_Analytics_Build_Prompt.md`, `Portfolio_Review_Build_Prompt.md` | `docs/specs/` |
  | `Issuer_Normalisation_Fix_Prompt.md` (already applied) | `docs/archive/` |

  - The move needed 43 mechanical line edits in 24 tool files. Default targets now resolve to `../site/`
    instead of "beside the script", and library `require`s point at `./lib/`.
  - `index.html` needed no edit, because it loads its siblings by bare relative name.
  - The commit message records that all 25 tools printed identical dry-run output on the Sep-2026 inputs,
    before and after the move.
- (PR #1) `docs/OPERATING_MANUAL.md` gains an "About this file" note at the top, its commands and file
  references now use the new layout, changed owner and location facts are marked "(updated 16-Oct-2026)",
  and a closing *Errata (16-Oct-2026)* section corrects statements known to be stale.
- Hosting (D60, D63):
  - The repository is now `productsteamcentricity/Centricity-Proposal-Playbook` (public).
  - GitHub Pages is built by GitHub Actions from `site/`. Before, it was a branch deploy from `main`,
    root folder. The URL is https://productsteamcentricity.github.io/Centricity-Proposal-Playbook/.
  - The outgoing owner's repository is now the `upstream` remote. It can be fetched but not pushed to.
- Process (D61, D68):
  - Every change goes through branch → PR → `verify` check → merge. A merge to `main` publishes the site.
  - Branch names are `data/<YYYY-MM>`, `feat/`, `fix/`, `docs/` and `chore/`.
  - A monthly update publishes on its own once every automated and manual check passes.
  - Claude still stops and asks on any judgement call: an ambiguous rename, a PMS pin, a Reckoner name
    mismatch, or an input that cannot be identified, competes for a slot, is out of date or from another
    month. An absent input is only reported: its domain keeps its previous date.
- `Centricity_Risk_Matrix.js` stays in `site/` even though nothing loads it (D69). Its content is from
  30-Jun-2026. It is listed in `docs/KNOWN_ISSUES.md`.

### Fixed
- (PR #1) Documentation:
  - Corrected the in-force fund-manager state: the Sep-2026 bake had replaced the 31-Aug roster with the
    Monitor's first-named manager (PRD §11.3 said 31-Aug).
  - Replaced the sample-portfolio figures in `docs/specs/Portfolio_Review_Build_Prompt.md` with
    placeholders (privacy). Earlier commits keep the de-identified figures (names redacted, D64).

### Security
- Sanitised history migration (D64). All 74 upstream commits were rewritten with `git filter-branch`.
  - In every commit, two client names and one sample file name were redacted from
    `Portfolio_Review_Build_Prompt.md` (now in `docs/specs/`).
  - Authors, dates and messages did not change.
  - Every SHA changed. The signatures on GitHub web uploads cannot survive a rewrite.
  - Upstream tip 72e1f1e is our 862e40b, tagged `handover-baseline`.
- The preview server binds to 127.0.0.1 and serves only `site/`, so the workbooks in `monthly-updates/`
  can never be reached over the network. The PRD's version served the whole folder on all interfaces
  (D66).
- `.gitignore` now also excludes `*.zip` and `*.7z`. Source workbooks (`*.xlsx` and similar) were
  already excluded.

---

## Baseline — data as on 30-Sep-2026 (handover-baseline, upstream 72e1f1e / ours 862e40b)

`node tools/verify_page.js site`, run on 16-Oct-2026, reports these counts after all five siblings have
run (the `index.html` size is the file size; `verify_page.js` does not print it):

| Check | Result |
|---|---|
| MASTER (effective records) | 7,682 |
| CENTRICITY_SELECT | 178. All 178 keys are in MASTER; 133 have a rationale, 46 have risk ratios, 51 have details |
| PMS_PERFORMANCE | 692 PMS, 12 AIF, 4 benchmarks |
| PMS_PERF_ALIAS | 27 pins, of which 4 are null |
| MASTER PMS funds with performance | 23 of 27 |
| EQUITY_ANALYTICS | 1,205 |
| RISK_MATRIX | 1,088 |
| PMS_AIF_TERMS | 73 |
| EXTRA_SLIDES | 6 keys |
| Duplicate MASTER names | 0 |
| `index.html` | 12,827,311 B; ends with `</html>` |
| Script errors | 0 |

`DATA_DATES` holds these values:

| Key | Value |
|---|---|
| `performance` | 30th September 2026 |
| `analytics` | 30th September 2026 |
| `sif` | 30th September 2026 |
| `pms` | 31st August 2026 |
| `riskMatrix` | 30 Sep 2026 |

Other inputs in force, taken from the commits below:

| Data | As on | Source commit |
|---|---|---|
| Centricity Select | the September 2026 Reckoner | upstream b00cb2d |
| AIF performance and benchmarks | 31-Aug-2026 | upstream ac4347b |
| Listed Direct Equity returns | 30-Sep-2026 | upstream 261cd07 |
| Market Update | the re-issued October 2026 deck | upstream 140257c |
| PMS/AIF look-through | 31-Jul-2026 | upstream b954ffc |
| Bonds > Invictus | 06-Aug-2026 | upstream 6c0a751 |

The *Refresh workflows* table in `docs/OPERATING_MANUAL.md` lists the rest. One example: the SIF
look-through analytics are still as on 31-Aug-2026, because the September workbooks carry no SIFs.

---

## October 2026 (upstream, 6 commits)

### Changed
- 14-Oct-2026 (upstream 261cd07): Listed Direct Equity returns (3M to 5Y) are now as on 30-Sep-2026, from
  a re-issued returns file. 4,615 of 5,380 stocks matched: 4,263 by ISIN and 352 by name.
- 13-Oct-2026 (upstream 140257c): the Market Update now uses the re-issued October 2026 deck. That deck
  rewrites the "Overall Market Update" slide with the September outlook. Slides 1 to 5 did not change.
- 13-Oct-2026 (upstream 828d51e): RISK_MATRIX is now as on 30-Sep-2026. This refresh had been built
  earlier but never pushed.
- 13-Oct-2026 (upstream ba8baa5): `CLAUDE.md` records the push route. It also notes that the two
  pre-push blockers are resolved.
- 13-Oct-2026 (upstream 489ee33): the September 2026 refresh.
  - Performance, the Direct overlay, analytics and SIF are now as on 30-Sep-2026.
  - The universe grew from 7,652 to 7,682: 19 MF launches, 10 new listed stocks and 1 new SIF.
  - Three listed-company renames were folded in place, with `prev_name` kept.
  - The Market Update now has 6 slides from the October 2026 deck.

### Fixed
- 14-Oct-2026 (upstream 72e1f1e): the Credit Rating Distribution chart.
  - It used to bucket only each fund's top-20 holdings, so a diversified fund summed to about 43%. It now
    reads the full per-fund rating map (`DEBT_ANALYTICS.rating` and `HYBRID_ANALYTICS.db_rating`) and
    normalises to exactly 100%.
  - Each bucket has a fixed colour, on screen and in the PPT.
  - A2+(SO) now lands in AA & Below, not Others.
- 14-Oct-2026 (upstream 261cd07): `merge_direct_equity_returns.js` now finds the header row under the
  blank banner rows. It also refuses to write when a return column is completely empty. The first copy of
  that month's file had a blank 5Y column.
- 13-Oct-2026 (upstream 828d51e): `parseSif` treated any return below 1 as a decimal already, so SIF
  returns between -1% and +1% showed 100 times too large. It now always divides Monitor percents by 100.
  19 values were corrected.
- 13-Oct-2026 (upstream 489ee33): two tools now find their input more reliably.
  - `bake_month.js` matches "Daily MF monitor_<date>" and requires a real file.
  - `merge_expense_exitload.js` finds the header row under the banner rows, and refuses to write when
    nothing joins.

## September 2026 (upstream, 8 commits)

### Added
- 18-Sep-2026 (upstream 8e49d3a): `merge_risk_matrix.js`, a second route into RISK_MATRIX.
  - It reads the ready-made "Fund Risk Ratios & 3Y Rolling" workbook.
  - It was added because the machine had no Python. `build_risk_matrix.py` is still the authority.
- 17-Sep-2026 (upstream 1ce60e9): four tools and a new card.
  - `rename_schemes.js` was added after SEBI renamed 217 schemes. It identifies a scheme by inception date
    and AMC, then re-keys every name-keyed store, including the IRR sibling.
  - `merge_sif_monitor.js`, `merge_fund_managers.js` and `fold_duplicate_names.js`.
  - A SIF Monitor card in Section 7, with an as-on picker.

### Changed
- 28-Sep-2026 (upstream b00cb2d): Centricity Select was rebuilt from the September 2026 Reckoner. It
  still has 178 entries (2 added, 2 removed). The NARRATIVE was re-read from the deck.
- 28-Sep-2026 (upstream ac4347b): PMS performance (692 schemes) and AIF performance and benchmarks (12 and
  4) are now as on 31-Aug-2026. A Reckoner deck is named for the month it ships in, not the month it
  reports.
- 18-Sep-2026 (upstream 8e49d3a): RISK_MATRIX is now as on 31-Aug-2026. It covers 1,088 funds, and the
  number with metrics rose from 917 to 958.
- 17-Sep-2026 (upstream 1ce60e9): the August 2026 refresh.
  - The universe grew from 7,608 to 7,652.
  - SIF performance is baked into the SIF sibling, so `DATA_DATES.sif` shows a real date for the first
    time.
  - `bake_month.js` matches the monitor file on the stem of its name.
  - The Market Update is now the September 2026 edition (5 slides).
  - `Centricity_IRR_Offshore.js` was re-keyed by the rename. This is the only time it has changed since it
    was added.
- 03-Sep-2026 (upstream bc76e4c): credit ratings now use seven buckets. "Others" (equity, derivatives,
  REITs/InvITs) is split out of "Unrated".
- 03-Sep-2026 (upstream 2f74506): a fixed six-bucket credit-rating vocabulary (`H.creditBucket`). Each of
  the 27 raw rating strings maps to exactly one bucket.
- 03-Sep-2026 (upstream 7be34c7): PMS performance now comes from the 03-Sep workbook, and the scheme count
  rose from 690 to 692. One alias pin (Emkay) was re-pointed.

### Removed
- 18-Sep-2026 (upstream 8e49d3a): the RISK_MATRIX field `c` (3Y CAGR). The new workbook does not have it
  and nothing reads it, so it was dropped rather than kept with a stale value.

### Fixed
- 28-Sep-2026 (upstream b00cb2d): in `merge_reckoner.js`, `resolve()` now checks `prev_name`. Without that
  check the run had reported a drop from 178 to 160. It also handles PIN targets that were themselves
  renamed.
- 28-Sep-2026 (upstream ac4347b): the Emkay pin in `pin_pms_alias.js`. The tool's `fail` flag is sticky,
  so one stale pin had been blocking all five pins.
- 08-Sep-2026 (upstream d1eaa04): the overlap matrix.
  - It is now symmetric: 0 asymmetric pairs out of 124,750.
  - It drops rows that are not stocks, such as net current assets, T-bills, gilts and options.
  - It is capped at 100%.
- 03-Sep-2026 (upstream 7be34c7): `merge_pms_performance.js` now finds the PMS sheet by its header, not by
  its tab name. A renamed tab had made it read zero schemes. When a scheme appears twice, it now keeps the
  richer row.

## August 2026 (upstream, 17 commits)

### Added
- 25-Aug-2026 (upstream 6a95017): new closing slides and logo branding.
  - A Disclaimer slide, and a replacement Thank You slide.
  - `stampLogo()`, with `LOGO_HEADER` and `LOGO_CLOSING`, so the selected logo appears on every slide.
  - `update_closing_slides.js`.
- 25-Aug-2026 (upstream 1260ce6): `H.isSelfDescribingDebt`. MLDs get their own "MLD" sector bucket and
  default to the rating "Unrated".
- 25-Aug-2026 (upstream c2b9ad1): a new MLD product class under Debt, with its first instrument, and
  `split_sif_add_mld.js`. The universe grew from 7,607 to 7,608.
- 25-Aug-2026 (upstream b1ba035): `fold_index_funds.js`.
- 21-Aug-2026 (upstream d969b3f): `build_risk_matrix.py` and the five `*_Prompt.md` runbooks and specs.
  They are now in `docs/runbooks/`, `docs/specs/` and `docs/archive/`. `Dashboard_Build_Prompt.md` was
  left out on purpose.
- 21-Aug-2026 (upstream 2cbaf13): `merge_aif_performance.js`, which parses AIF performance from the AIF
  slide of the Reckoner deck. The AIF count rose from 11 to 12, and the benchmarks gained a 2Y column.
- 20-Aug-2026 (upstream 6f30601): `merge_pms_aif_analytics.js`.
- 20-Aug-2026 (upstream d55acea): new tools, libraries and instruments.
  - Tools: `merge_reckoner.js`, `merge_pms_performance.js`, `pin_pms_alias.js`, `add_reckoner_funds.js`,
    `merge_analytics.js`, `rekey_sif_analytics.js` and `verify_page.js`.
  - Libraries: `blocklib.js`, `reck_parse.js`, `reck_narrative.js` and `pptx.js`.
  - Four instruments that the Reckoner recommends but MASTER did not have.
- 18-Aug-2026 (upstream 05c88ec): the 1Y, 3Y and 5Y returns in Section 4 can now be edited. An edit is
  stored on the selection as `r1yOv`, `r3yOv` or `r5yOv`, and never on MASTER.
- 13-Aug-2026 (upstream 351cd6a): `update_market_slides.js`.
- 13-Aug-2026 (upstream 43124a7): `rebuild_directperf.js`.
- 13-Aug-2026 (upstream 4e67438): a Regular/Direct selector on the MF Monitor card
  (`REFRESH.parseMfMonitorDirect`). Also the tools `bake_month.js`, `fill_variant_analytics.js`,
  `merge_de_universe.js` and `merge_expense_exitload.js`.
- 06-Aug-2026 (upstream 6c0a751): `merge_bond_list.js`. It runs as a dry run by default and refuses to
  write unless its checks pass.

### Changed
- 25-Aug-2026 (upstream c2b9ad1): SIF splits into Equity SIF (15) and Hybrid SIF (13).
  - The split is written only into `Centricity_SIF_Refresh.js`.
  - The 12 legacy "SIF" rows in `index.html` were left in place on purpose, because the sibling's delete
    filter finds them by that product class.
  - Adds `H.isEquitySIF`. SIF matching becomes `/SIF$/`.
- 25-Aug-2026 (upstream b1ba035): Index Fund becomes a sub-category of Mutual Fund.
  - 522 records moved, and Mutual Fund grew from 1,222 to 1,744.
  - `SHEET_MAP['Index']`, `H.fofUnderlyingName` and `PC_ORDER` were updated.
  - `displayPC` is now a plain accessor.
- 21-Aug-2026 (upstream d969b3f): `Centricity_Risk_Matrix.js` was refreshed. This was housekeeping only,
  because nothing loads the file.
- 21-Aug-2026 (upstream 2cbaf13): AIF performance is now as on 31-Jul-2026. The analytics fund list is
  now a collapsed drop box.
- 20-Aug-2026 (upstream b954ffc): the PMS/AIF look-through was re-run on the re-issued July workbook (15
  schemes). Coverage rose from 16 to 17 of 55.
- 20-Aug-2026 (upstream 6f30601): the PMS/AIF equity look-through is now as on 31-Jul-2026, and coverage
  rose from 13 to 16 of 55. It is written to both `index.html` and `Centricity_June_Refresh.js`, because
  the sibling re-assigns its own records on every page load.
- 20-Aug-2026 (upstream d55acea): Centricity Select was rebuilt from the August 2026 Reckoner, growing from
  149 to 178 entries. `PMS_PERFORMANCE.pms` rose from 314 to 690, as on 31-Jul-2026. The hybrid analytics
  were re-baked.
- 19-Aug-2026 (upstream 4a3e71f): a three-column workspace.
  - A collapsible left rail holds Data Refresh.
  - A navigator on the right jumps between sections.
  - A liquid-glass surface. No palette token changed.
- 13-Aug-2026 (upstream 351cd6a): the Market Update moved to the August 2026 edition: 5 slides,
  re-encoded at JPEG quality 82. The source deck was renamed upstream to
  "Market Update Slide_<Month Year>.pptx".
- 13-Aug-2026 (upstream 4e67438): the July 2026 data was baked in.
  - The universe grew from 7,482 to 7,603.
  - Analytics counts are 1,153 equity, 246 hybrid and 495 debt.
  - `DIRECT_PERF` holds 1,676 records.
- 06-Aug-2026 (upstream 6c0a751): Bonds > Invictus was refreshed from the 06-Aug-2026 Bond List. It grew
  from 14 to 36 bonds, and the universe grew from 7,460 to 7,482.

### Removed
- 13-Aug-2026 (upstream 4e67438): the `DATA_DATES.analytics = "30th June 2026"` stamp in
  `Centricity_June_Refresh.js`. It had been reverting every analytics bake on page load.

### Fixed
- 27-Aug-2026 (upstream ac8bde2): the taxonomy filter returned nothing for names that contain "/", such as
  REIT/InvIT and Value / Contra.
- 25-Aug-2026 (upstream 6a95017): `(ES.market||[]).forEach(imgSlide)` passed the array index in as the
  logo box. As a result, market slides 2 to 5 lost the logo.
- 20-Aug-2026 (upstream 6f30601): `blocklib.writeBlocks` now derives its `</html>` guard from the input
  file, so it also works on the `.js` siblings.
- 20-Aug-2026 (upstream d55acea): SIF funds were missing from analytics. The fix is `H.isHybridScheme`
  plus re-keying through `sif_raw`.
- 19-Aug-2026 (upstream 4a3e71f): layout and SIF fixes.
  - Layout: the Live Output tabs overlapped; the grid broke when the rail was collapsed; the reopen tab had
    no gutter; and a `.shared-ba` selector was truncated.
  - SIF: "Since Inception" showed epoch milliseconds, because an "Inception Date" column had been mapped
    as a return.
- 18-Aug-2026 (upstream 05c88ec): the evaluation order is now `applyOverrides(applyPlanSelected(...))`, so
  a hand-edited return is kept when the plan is switched to Direct.
- 13-Aug-2026 (upstream b61f115): debt issuer names now collapse properly, including T-Bills and SDLs.
  2,617 raw strings became 555 issuers.
- 13-Aug-2026 (upstream 43124a7): Direct-plan fixes.
  - Market-cap values in Direct mode showed 100 times too large.
  - The Direct parser used the wrong column names. YTM coverage went from 0 to 432 funds once this was
    fixed.
  - The parser never read the "Others" bucket.
  - It merged the market-cap split non-atomically.
- 06-Aug-2026 (upstream 6c0a751): bond fixes.
  - Duplicate bonds are now deduped on issuer plus maturity.
  - The 1930/2030 century typo is handled.
  - Sov and SOV are normalised to one value.

## July 2026 (upstream, 9 commits)

### Added
- 31-Jul-2026 (upstream be01d9f): `CLAUDE.md` (now `docs/OPERATING_MANUAL.md`) and
  `merge_direct_equity_returns.js`. The tool has a dry-run mode, a top-10 "Large Cap" regression gate and
  a `</html>` guard.
- 31-Jul-2026 (upstream c308f8d): the missing SIF sibling and three features.
  - `Centricity_SIF_Refresh.js`, which `index.html` had referenced since 15-Jul but which was never
    committed. Until then the live site got a 404 for it and silently fell back to 12 legacy SIF rows
    instead of 28.
  - An "as on" date picker on the MF Monitor card.
  - Direct Equity returns from 3M to 5Y, joined by ISIN with a fallback on name. A new "Listed Direct
    Equity" bucket shows them in the Performance Sheet.
  - A round-trip for the Allocation: download it, edit it, upload it back.
- 16-Jul-2026 (upstream cfeec6e): `Centricity_Risk_Matrix.js` and its script tag.
- 15-Jul-2026 (upstream 47699c4): "June Updates" (`index.html` grew by 255 KB). This commit also added a
  script tag for `Centricity_SIF_Refresh.js`, but the file itself was not committed until 31-Jul.

### Changed
- 31-Jul-2026 (upstream 174ba4e): `merge_direct_equity_returns.js` takes the workbook as its first
  argument. `--html` overrides the target. A bad path exits with code 2.
- 31-Jul-2026 (upstream c308f8d): the analytics drop funds that have no holdings, and list the excluded
  names under the fund chips.
- 28-Jul-2026 (upstream f41000d, 7c66859): two updates whose subjects are only "updatessss" and "updated
  extraaa". `Centricity_ExtraSlides.js` grew to 1,765,325 B.
- 24-Jul-2026 (upstream 33819cc): RISK_MATRIX, RISK_MATRIX_BENCH_SD and PMS_PERF_ALIAS were baked inline
  into `index.html`. The script tag for `Centricity_Risk_Matrix.js` was removed. The file is still tracked
  but has not been loaded since.
- 16-Jul-2026 (upstream 088d4b4): an update to `index.html` whose subject is only "updateddd".

### Removed
- 31-Jul-2026 (upstream c308f8d): two analytics fallbacks that invented figures. One was a fund-level
  market-cap guess. The other was a flat 80% AAA / 20% SOV credit profile.

### Fixed
- 31-Jul-2026 (upstream 174ba4e): `be01d9f` had hard-coded absolute paths from the admin's machine, which
  were then published in a public repo. They are replaced by arguments.
- 31-Jul-2026 (upstream c308f8d): `.gitignore`. The `*.bak` pattern missed about 48 dated snapshots
  (roughly 250 MB). New patterns: `*.bak_*`, `*.bak[0-9]*`, `*.broken*`, `.claude/`, `node_modules/` and
  `_testdata/`.

## June 2026 (upstream, 19 commits: 18 GitHub web uploads, then the first local commit)

### Added
- 24-Jun-2026 (upstream e8fd61c): `Centricity_June_Refresh.js` and `Centricity_PMS_AIF_Terms.js`.
  `Centricity_PMS_AIF_Terms.js` has not been modified since. This was the last web-UI upload.
- 23-Jun-2026 (upstream d05a7aa): `Centricity_IRR_Offshore.js`.
- 23-Jun-2026 (upstream e6f2fce, 6cce3b2): script tags for `Centricity_PMS_AIF_Terms.js`,
  `Centricity_June_Refresh.js` and `Centricity_IRR_Offshore.js`. The tags were committed before the files.
- 01-Jun-2026 (upstream 2730ed4): `Centricity_ExtraSlides.js` (1,670,306 B).

### Changed
- 26-Jun-2026 (upstream 95ef3db): "Overlap matrix v2", the first local (CLI) commit.
  - `index.html` grew by 2.99 MB: `EQUITY_ANALYTICS` by 2.37 MB and `HYBRID_ANALYTICS` by 609 KB.
  - `Centricity_June_Refresh.js` grew from 44,416 to 51,944 B.
- 22-Jun-2026 (upstream 32de608): "Liquidity Updated".
- 18–19-Jun-2026 (upstream 12c4f12, ee06ec4, 37e2e85): updates, including "updated PMS & AIF_June".
- 17-Jun-2026 (upstream 9bd9ccb): `Centricity_ExtraSlides.js` shrank from 1,702,394 to 1,351,522 B. No
  reason was recorded.
- 12-Jun-2026 (upstream 81b9c78): "Monthly Updates".
  - Smaller blocks: `MASTER` by 115 KB and `DIRECT_PERF` by 41 KB.
  - Larger blocks: `EQUITY_ANALYTICS` by 27 KB and `HYBRID_ANALYTICS` by 14 KB.
- 09-Jun-2026 (upstream cef8142): "GIFT CITY Updated & Bond List Updated".
- 01–02-Jun-2026 (upstream 427540e, 515b5f7, 8f5c97e): the bond list update of 01-Jun, and allocation
  updates.
- 01-Jun-2026 (upstream e75fbd9, 53c213f): slide updates. `Centricity_ExtraSlides.js` grew to
  1,702,394 B.
- 01-Jun-2026 (upstream 7bcd9a1): "Market Slides Update". This is an empty commit: its tree is the same as
  its parent's.

## May 2026 (upstream, 15 commits, all GitHub web uploads)

### Added
- 31-May-2026 (upstream da5023f): the first `<script src="Centricity_ExtraSlides.js">` tag. The file
  itself arrived the next day.
- 31-May-2026 (upstream 64f738a): `window.DIRECT_PERF` and `window.LOGO_PRESETS`.
- 20-May-2026 (upstream 981ff6d): "Updated Write Ups". This is the first version with
  `window.DATA_DATES`.
- 19-May-2026 (upstream 8e7a72f): `.gitignore`.
- 19-May-2026 (upstream 89d94a9): the first upload: `README.md`, `index.html` (5,429,733 B) and
  `robots.txt`. The CDN libraries have not changed since (`site/index.html:1224-1228`):
  - React and ReactDOM 18.3.1, from unpkg;
  - Chart.js 4.4.0, xlsx 0.18.5 and pptxgenjs 3.12.0, from jsdelivr.

### Changed
All of these changed `index.html` only.
- 22-May-2026 (upstream 28b1238): "Direct Equity Uploaded April". `MASTER` grew by 1.06 MB.
- 21-May-2026 (upstream f5e05fe): "Global Funds Update April". `MASTER` shrank by 36.6 KB.
- 20-May-2026 (upstream 3cf359a): "Name Matching".
- 20-May-2026 (upstream 597071b): the bond list update of 20-May-2026.
- 20-May-2026 (upstream 03dd192): "Index Funds included in analytics".
- 19–20-May-2026 (upstream 978ff2d, 4382cdc, 6271400, 23f40e5): the April PMS analytics, and the PMS & AIF
  performance. The last of these commits shrank `index.html` by 137,373 B, and the single-line
  `PMS_PERFORMANCE` block disappeared. The block was probably restructured; this is an inference, not a
  recorded fact.
- 19-May-2026 (upstream 28b3ec4): an upload with no description.
