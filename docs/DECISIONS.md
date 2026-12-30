# Decision register

This file records the architecture and product decisions behind the Centricity Investment Proposal
Dashboard: why each was made, what it replaced, and whether it still holds. It does not explain how
to run anything. Procedures are in `docs/MONTHLY_UPDATE_PROCESS.md`; the full trap list is in
`docs/OPERATING_MANUAL.md`.

**How to read it**

- **IDs.** D1–D59 are inherited from the outgoing owner's working notes, numbered as in the handover
  archaeology pass. D60–D69 were taken during the transfer (16-Oct-2026); D70 onward come from the
  tool fixes that followed it, except that D84 onward are owner decisions taken in chat (D84 to D86, D92 and D93
  sit under the "Risk matrix" heading, D87, D88, D97, D107 and D120 under "Process", D98, D101, D102, D104, D105 and D108 under "Reckoner / PMS / AIF", D89 to D91, D94 to D96, D99, D100, D103, D106, D109 to D113, D114 to D119 and D121 to D123 under "Data model &
  taxonomy"). IDs are never reused.
- **Status.** `Active` = in force. `Superseded` = replaced (the entry says by what). `Open` = not
  decided yet, or the agreed action is not done.
- **Fields.** Each entry has Context, Decision, Rationale, Alternatives / supersedes, Consequences and
  Source. A field is left out when nothing was recorded for it.
- **Sources.** `OPERATING_MANUAL.md:n` is line n of `docs/OPERATING_MANUAL.md` as moved in commit
  `cd05c97`, which is byte-identical to the old `CLAUDE.md` at `handover-baseline`. The working file
  has since gained a header note, path updates and an errata section, so its line numbers differ;
  open the cited version with `git show cd05c97:docs/OPERATING_MANUAL.md`. Its commands use the old
  flat paths: read `node bake_month.js` as `node tools/bake_month.js`. `site/index.html:n` line numbers
  drift with every edit; re-derive them with `Grep`.
- **Commits.** "upstream `abc1234`" is the original SHA in the outgoing owner's repository. Our
  history was rewritten when it was sanitised (D64), so every SHA differs; the table at the end maps
  each cited upstream SHA to its local one, matched by date and subject and checked by content.
- **"Verified in code"** means the decision was checked against the current files on 16-Oct-2026 at
  the location cited. Where code and manual disagree, the entry follows the code and says so.

---

## Index

| ID | Date | Title | Area | Status |
|---|---|---|---|---|
| D1 | Jul-2026 | A deploy is six files, loaded in a fixed order | Deploy | Active |
| D2 | standing | Fold siblings 3–5 into the embedded blocks | Deploy | Open |
| D3 | 24-Jul-2026 | `RISK_MATRIX` baked inline; no script tag | Deploy | Active |
| D4 | 22-Jun-2026 | `Centricity_Dashboard.html` deprecated | Deploy | Superseded (not transferred) |
| D5 | — | The original README is stale; do not follow it | Process | Superseded by D62 |
| D6 | 13-Aug-2026 | The embedded `DATA_DATES` is authoritative | Deploy | Active |
| D7 | 19-Aug-2026 | Three-column workspace; Section 7 in the rail | UI | Active |
| D8 | 19-Aug-2026 | Nav scrolling animated by hand | UI | Active |
| D9 | 19-Aug-2026 | Header offset measured at click time | UI | Active |
| D10 | 19-Aug-2026 | Liquid-glass layer; palette tokens unchanged | UI | Active |
| D11 | 19-Aug-2026 | Collapsed rail uses two grid tracks | UI | Active |
| D12 | 19-Aug-2026 | No negative bottom margin on `.tab` | UI | Active |
| D13 | 19-Aug-2026 | No `overflow:hidden` on `.section-card` | UI | Active |
| D14 | 27-Aug-2026 | Taxonomy filter uses the names chain, not `split("/")` | Data model | Active |
| D15 | 25-Aug-2026 | SIF split into Equity SIF / Hybrid SIF | Data model | Active |
| D16 | 25-Aug-2026 | MLD is a Debt class; missing rating = Unrated | Data model | Active |
| D17 | 03-Sep-2026 | Fixed seven-bucket credit vocabulary | Analytics | Active |
| D18 | 14-Oct-2026 | Rating chart reads the full rating map | Analytics | Active |
| D19 | 08-Sep-2026 | Holdings overlap is symmetric | Analytics | Active |
| D20 | 25-Aug-2026 | Index Fund is a sub-category of Mutual Fund | Data model | Active |
| D21 | — | ETF stays a class; plural "Mutual Funds" is deliberate | Data model | Active |
| D22 | 17-Sep-2026 | Fold duplicate spellings; the Monitor's spelling wins | Data model | Active |
| D23 | Aug-2026 | Source-quirk rules for issuers and bonds | Tooling | Active |
| D24 | 20-Aug-2026 | GIFT City edits also go into the June sibling | Data model | Active |
| D25 | 28-Jul-2026 | Join `sebi_mcap` by name; top-10 Large Cap gate | Tooling | Active |
| D26 | Sep-2026 cycle | Direct Equity renames only on strong evidence | Tooling | Active |
| D27 | 13/14-Oct-2026 | Find the header row; refuse silent no-ops | Tooling | Active |
| D28 | — | Serve over http, not `file://` | Deploy | Active (refined by D66) |
| D29 | 25-Aug-2026 | The selected logo is stamped on every slide | UI | Active |
| D30 | 25-Aug-2026 | Closing slides rendered at 2001×1125 | UI | Active |
| D31 | 13-Aug-2026 | Market slides: render, q82, pick the deck by content | UI | Active |
| D32 | 13-Aug-2026 | Expense ratio and exit load are wired | Tooling | Active |
| D33 | 17-Sep-2026 | Fund managers from the roster; "current" per scheme | Tooling | Active |
| D34 | — | `AMFI CODE.xlsx` stays unwired | Tooling | Active |
| D35 | 31-Jul-2026 | As-on precedence: picker → file name → in-file | Tooling | Active |
| D36 | 31-Jul-2026 | Direct Equity returns and a Listed Direct Equity bucket | Tooling | Active |
| D37 | 31-Jul-2026 | Exclude no-holdings funds; no fabricated fallbacks | Analytics | Active |
| D38 | 31-Jul-2026 | Allocation Sheet round-trip | UI | Active |
| D39 | 18-Aug-2026 | Return overrides live on the selection, applied last | UI | Active |
| D40 | 31-Jul-2026 | Tiered fund-name resolution; ambiguity reported | UI | Active |
| D41 | 13-Oct-2026 | Push via a temp clone; raise the public-repo issue | Deploy | Superseded by D60, D63, D65, D68 |
| D42 | 13-Aug-2026 | Bake with the page's own parsers; dry-run by default | Tooling | Active (amended by D72) |
| D43 | 18-Sep-2026 | Node route into `RISK_MATRIX`; drop `c` | Risk | Active (premise reopened) |
| D44 | 18-Sep-2026 | Risk joins via `prev_name` and plan-base | Risk | Active |
| D45 | 18-Sep-2026 | Data Flags are not surfaced in the UI | Risk | Superseded by D74 |
| D46 | 17-Sep-2026 | Rename before every bake; identity = inception + AMC | Data model | Active (amended by D73, D79) |
| D47 | 13-Aug-2026 | Variant fill after every bake | Analytics | Active |
| D48 | 20-Aug-2026 | One hybrid predicate for all four analytics gates | Analytics | Active |
| D49 | 20-Aug-2026 | PMS/AIF look-through is written in two places | Analytics | Active |
| D50 | 17-Sep-2026 | SIF Monitor baked into the SIF sibling; always ÷100 | Tooling | Active |
| D51 | 20-Aug-2026 | Re-key SIF analytics via `sif_raw` | Analytics | Active |
| D52 | 13-Aug-2026 | `DIRECT_PERF` on MASTER's scale; atomic m-cap split | Analytics | Active |
| D53 | — | Refresh procedure: back up, replace one block, verify | Process | Active (amended by D65, D72) |
| D54 | 20-Aug to 28-Sep-2026 | PMS performance replaced wholesale; pins by hand | Reckoner | Active (amended by D75) |
| D55 | 21-Aug-2026 | AIF performance from the Reckoner deck | Reckoner | Active |
| D56 | 20-Aug-2026 | Centricity Select from the deck, on 33 fixed categories | Reckoner | Active (amended by D71) |
| D57 | — | Verify by re-deriving in a `vm`; the rename canary | Process | Active (automated by D63) |
| D58 | — | Rf = 4.5%, pending desk confirmation | Risk | Open |
| D59 | — | Check Portfolio Review after a refresh | Process | Active |
| D60 | 16-Oct-2026 | Public repository on free GitHub Pages | Transfer | Active |
| D61 | 16-Oct-2026 | Monthly updates publish automatically once every check passes | Transfer | Active |
| D62 | 16-Oct-2026 | Repository reorganised into `site/`, `tools/`, `docs/` | Transfer | Active |
| D63 | 16-Oct-2026 | Pages built by GitHub Actions from `site/`, behind a parity gate | Transfer | Active |
| D64 | 16-Oct-2026 | History migrated sanitised, not verbatim | Transfer | Active |
| D65 | 16-Oct-2026 | The local workspace folder is the git repository | Transfer | Active |
| D66 | 16-Oct-2026 | Preview server serves only `site/`, on 127.0.0.1 | Transfer | Active |
| D67 | 16-Oct-2026 | Shared Claude config, package manifest and LF tracked | Transfer | Active |
| D68 | 16-Oct-2026 | Changes go branch → PR → verify → merge | Transfer | Active |
| D69 | 16-Oct-2026 | `Centricity_Risk_Matrix.js` stays in `site/` for parity | Transfer | Superseded by D78 |
| D70 | 16-Oct-2026 | `DATA_DATES.analytics` labels the MF analytics only | Analytics | Active |
| D71 | 16-Oct-2026 | Centricity Select merge refuses join failures and mass drops | Reckoner | Active (extended by D76) |
| D72 | 19-Oct-2026 | One contract for every tool: exit codes, gates before writes, atomic writes, strict CLI | Tooling | Active |
| D73 | 19-Oct-2026 | Workbook dates are calendar days (`isoDay`); inception corrected | Tooling | Active |
| D74 | 19-Oct-2026 | Source reliability flags reach the page as `fl` | Risk | Active |
| D75 | 19-Oct-2026 | Hand pins live in `tools/data/pins.json` | Reckoner | Active |
| D76 | 19-Oct-2026 | Reckoner merge refuses a drop under an unmapped deck heading | Reckoner | Active |
| D77 | 19-Oct-2026 | CDN scripts carry SRI; page asks not to be indexed; inline favicon | Deploy | Active |
| D78 | 19-Oct-2026 | The unused `Centricity_Risk_Matrix.js` moves to `docs/archive/` | Deploy | Active |
| D79 | 19-Oct-2026 | Rename history kept in `prev_names`; stale old-name keys dropped | Data model | Active |
| D80 | 19-Oct-2026 | Refresh-only Monitor sheets: refresh existing records, never create; unknown sheets fail the bake | Tooling | Active |
| D81 | 21-Oct-2026 | Publish the C19 re-run; keep values from blank Monitor cells; hold the C20 G-Sec record | Data | Active |
| D82 | 22-Oct-2026 | The PowerPoint export lays out every native slide through one measured design system | Exports | Active |
| D83 | 22-Oct-2026 | The deck marks an expected 1Y/3Y/5Y figure with `*` (`H.isExpectedReturn`) | Exports | Active |
| D84 | 2-Nov-2026 | Rf stays 4.5% for now (owner) | Risk | Active |
| D85 | 2-Nov-2026 | Sortino stays the textbook formula (owner) | Risk | Active (superseded for the Portfolio Matrix by D92) |
| D86 | 2-Nov-2026 | NAV and risk-ratio inputs from the MF dashboard (owner); data-pack reading INFERRED | Risk | Active (extended by D93) |
| D87 | 9-Nov-2026 | The owner accepts client-facing changes; the Moderator records acceptance of the rest on evidence (owner) | Process | Active |
| D88 | 9-Nov-2026 | Every monthly refresh includes a Guardian diff review (Gate B) run by the refresh operator (owner) | Process | Active |
| D89 | 9-Nov-2026 | Direct equity returns are calculated from a public price source: Google Finance or the NSE website (owner) | Data | Active |
| D90 | 9-Nov-2026 | Product updates: existing products stay, additions are added, a bond is replaced by the same ISIN or an exactly similar product, the two bond lists become one (reading INFERRED), GIFT City expected-IRR ranges stay (owner) | Data | Active |
| D91 | 9-Nov-2026 | Performance is labelled with the calendar month-end although the NAV date is the last working day before it (owner) | Data | Active |
| D92 | 9-Nov-2026 | The Portfolio Matrix shows the MF dashboard's Sortino from October, with a note; supersedes D85 for the matrix (owner) | Risk | Active |
| D93 | 9-Nov-2026 | The Portfolio Matrix accepts the four other changes of the MF dashboard's data: date, coverage, benchmark and alpha, daggers and wording (owner; extends D86) | Risk | Active |
| D94 | 9-Nov-2026 | Returns for periods longer than a fund's life are cleared: the 13 JioBlackRock Regular records and very young funds (owner) | Data | Active |
| D95 | 9-Nov-2026 | PMS and AIF performance can be taken from the Monthly Investment Reckoner (the owner's instruction) | Data | Active |
| D96 | 9-Nov-2026 | The eight scheme renames are confirmed (owner) | Data | Active |
| D97 | 17-Nov-2026 | Monthly refreshes keep publishing automatically when every check passes: D61 kept, DEC-OPEN-35 option (a) (owner) | Process | Active |
| D98 | 17-Nov-2026 | The October deck's "Motilal Oswal Founders Fund Series VII" and "Alchemy Long Term Ventures Fund 3" are our two AIF records: pin them (owner; extends D75) | Reckoner | Active |
| D99 | 18-Nov-2026 | October Regular and SIF performance uses the owner's files exported on 2-Nov-2026 (NAV date 2-Nov), labelled "31st October 2026"; D91's mixed-date stop waived for October only (owner) | Data | Active |
| D100 | 18-Nov-2026 | October analytics as on 31-Oct-2026 replace the 30-Sep analytics (owner) | Data | Active |
| D101 | 18-Nov-2026 | Answers for the October Reckoner run and the four labels: Karma kept, three products added, C4, C5, C6, C38 settled (owner; DEC-OPEN-11, DEC-OPEN-36 c and part of d) | Reckoner | Active |
| D102 | 18-Nov-2026 | October Reckoner run: 2 Select drops, keep list confirmed, ranges for Aionios, Sundaram SISOP and Equinova Edge, Mosaic Series I badge removed, PMS performance as on 30-Sep-2026 (owner; DEC-OPEN-36) | Reckoner | Active |
| D103 | 18-Nov-2026 | A fund younger than one year loses its since-inception figure only beyond +-300% (owner; refines D94) | Data | Superseded by D116 point 4 (built in TASK-091B) |
| D104 | 18-Nov-2026 | Further desk facts for the October Reckoner run: Karma's 30-Sep factsheet, Equinova exit load 1% for 1 year, Alchemy Leaders row is 30-Sep, three AIFs are Cat II/III not GIFT City (owner) | Reckoner | Active |
| D105 | 18-Nov-2026 | The October Reckoner run as approved ("Approve all"): label "30th September 2026", the blanks (one expected figure per fund), APMI-derived figures, 5 PMS name links, the three-AIF override, Phillip Growth, Mosaic II exit load, SageOne from the deck; Karma WB AUM and Neo net figures pending (owner; answers DEC-OPEN-04) | Reckoner | Active |
| D106 | 19-Nov-2026 | October MF cycle: five funds added by hand (classes as proposed), no expected range yet for them and Lakshya Overnight, the ICICI exit-load text, the JioBlackRock "*" figures, two unusual since-inception figures kept (owner) | Data | Active |
| D107 | 19-Nov-2026 | November 2026 Market Update slides: all eight (the Reckoner's six, then the two Invictus slides), each with its own date; a one-off (owner) | Process | Active |
| D108 | 20-Nov-2026 | The November 2026 Reckoner run (31-Oct data) as recommended: Alchemy LTV 3 out, Karma Jasmine row from its factsheet, DSP Small Cap in, Campus Fund III out, APMI 31-Oct figures for four PMS, Equinova AUM 438 Cr; Neo and Karma Wealth Builder AUM unchanged (owner) | Reckoner | Active |
| D109 | 21-Nov-2026 | "Other Funds Analytics" (31-Oct-2026): refresh only the existing hybrid entries (23 visible funds, 18 keys not in MASTER); no gold, silver, international or FoF analytics; no new retirement plans; Hang Seng ETFs and the FoF matcher as separate items (owner) | Data | Active |
| D110 | 22-Nov-2026 | Follow-up fixes as recommended: clear Alchemy LTV's leftover AUM and m-cap split (C70); the 12 AIFs show their current band mid-point (C71); Alchemy LTV 17-19% confirmed; the Hang Seng ETFs and the Hang Seng TECH ETF FoF to Global Funds / International (C21); FoF strict matching with owner pins and no cash rows in the top-20 (C72, C74); the arbitrage rule before a cash bucket (C73) (owner) | Data | Active |
| D111 | 23-Nov-2026 | Bundle 2 (C72, C74) as recommended: 5 owner pins for FoF look-through, the "Nifty200" letter/digit split, non-stock option (b) with money-market fund units only (liquid-fund units stay), multi-fund FoFs show no look-through; a "Not included" note as a separate item (owner) | Data | Active |
| D112 | 23-Nov-2026 | New funds in the Reckoner, the SIF Monitor and the MF Monitor are added, never discarded (Tata Titanium Active Asset Allocator, Hybrid SIF, 9-11%); the equity market-cap bucket is labelled "Others (cash, unlisted, foreign, REITs)" with no separate cash bar; PMS/AIF/SIF never show a blank 1Y/3Y/5Y (the range average, everywhere; young MFs keep D94); funds without a range get a peer-based range (owner) | Data | Active |
| D113 | 23-Nov-2026 | The D112 new-fund lists as recommended: Tata Titanium Active Asset Allocator Long-Short Fund (Hybrid SIF, 9-11%); 22 MF launches as stubs; 7 Reckoner instruments incl. two GIFT City (Outbound) funds; peer bands for 101 MF/ETF records; HDFC 70:30 index fund as Hybrid / Equity Savings 9-11% (owner) | Data | Active |
| D114 | 23-Nov-2026 | One expected-figure rule on every proposal surface: the starred band mid-point also for young MFs and in the Excel proposal sheet (revises D112 point 3); fund performance tables keep "-"; only the look-through "Others" bar is renamed; the screen star follows the deck's rule (owner) | Data | Active |
| D115 | 24-Nov-2026 | Tata CRISIL-IBX FS 3-6M debt index band 6-7.5% (its twin's); OPS-02 proposes corrections for category bands that look high; a fund younger than one year shows no since-inception figure (changes D103) (owner) | Data | Active; point 1 superseded by D117 point 4, point 3 by D116 point 4 |
| D116 | 24-Nov-2026 | 191 band corrections approved (most later superseded for debt MF by D117); the var IRR copy edited directly; 9 matured target-maturity funds removed; a fund under one year shows its ABSOLUTE since-inception return, not a blank (replaces D115 point 3) (owner) | Data | Active |
| D117 | 26-Nov-2026 | Debt MF indicative ranges from the category average YTM: October = the owner's file; from November the MF Monitor mean rounded to the nearest 0.25% (half-up) then +-0.25%, footnote dated to the portfolio month-end; Medium to Long Duration -> Long Term, Gilt 10Y -> Government Securities; CRISIL-IBX FS index funds 7.00-7.50%; index/target-maturity funds within 3 months of maturity -> Overnight (owner) | Data | Active |
| D118 | 26-Nov-2026 | Logo fix by measurement for all logos; "Indicative Return Range" labels; the note "Indicative returns are post-expense and pre-tax."; a debt note dated by DATA_DATES.debtYtm for the D117 YTM-banded set (H.isDebtMutualFund); the invisible Thank You logo a separate item (owner) | Data | Active |
| D119 | 2-Dec-2026 | The OneDigital logo is the genuine Centricity mark with "Together Forward"; every logo is drawn in black on white surfaces and in white on dark ones; the "Invictus" preset is removed (owner) | Data | Active |
| D120 | 3-Dec-2026 | One named Moderator per project, short-lived workers, the cheapest model that does the job, one review round in proportion to risk, usage modes, a compact history updated twice a month, early succession, a transfer package on request: `docs/project-control/OPERATING_SYSTEM.md` (owner) | Process | Active |
| D121 | 3-Dec-2026 | The owner's answers on TASK-093: PR #83 published (liquidity words, Reckoner index rows, labelled records, two notes, category texts); debt PMS/AIF ranges = one-pager expected YTM less the fixed management fee, a single figure rounded to 0.5 into a 0.5-wide range; international ranges in rupees; Neo Yield Enhancer October returns; SIFs Open Ended; Canara Robeco from the Direct monitor; the Reckoner one-pager of every fund read each month (owner); updated the same evening: own one-pager returns count in the totals, with a label; group B approved | Data | Active; group A published in PR #83 and group B in PR #86 (3-Dec-2026) |
| D122 | 3-Dec-2026 | Every month the returns of the PMS that are not in the Investment Reckoner are looked up on the APMI website, at the data month-end, with APMI shown as the source (owner) | Data | Active |
| D123 | 3-Dec-2026 | How D116 point 4 is built: "#" marks an absolute since-inception return; a SIF over one year shows a yearly rate on its NAV date; UTI BSE India Sector Leaders ETF stays blank until the desk answers (Moderator, with the owner's go-ahead to publish when every check passes) | Data | Active |
| D124 | 4-Dec-2026 | The monthly debt fund ranges: the method of step 14b and its 17 settings are approved, for November 2026 and every month after (owner) | Data | Active |
| D125 | 4-Dec-2026 | November 2026 cycle: no return for a fund whose name is in neither of the last two monitors; the new expense ratios of the file are used; November is published while the owner is away when every check passes; the share returns as on 30-Nov are calculated and wait for the owner (owner, MOD-04) | Data | Active; shares open |
| D126 | 6-Dec-2026 | The owner's answers of 6-Dec-2026: publish the share returns as on 30-Nov with dashes allowed (widens D125 for this release); remove two old Quantum gold records; add Zerodha CASE BSE Top 10 Banks ETF; wait and retry in the publish step (owner, MOD-04) | Data / Process | Active |
| D127 | 7-Dec-2026 | The owner's answer of 7-Dec-2026, "Use the three choices": keep Hirect Ltd. and HEG Advanced Materials Ltd. with the ISINs and the 30-Nov returns; remove Hind Rectifiers Ltd., HEG Ltd. and JB Chemicals & Pharmaceuticals Ltd.; no `prev_name`; the new HEG Limited is a separate question | Data | Active |
| D128 | 14-Dec-2026 | The owner's answers of 7-Dec and 14-Dec-2026: "Hind Rectifiers Ltd." carried to Hirect Ltd.; the demerged graphite company added as "HEG Ltd." (ISIN INE0Y9J01020; old proposals holding "HEG Ltd." now open it); the three TASK-095 wordings; the November look-through published with the HDFC 70:30 G-Sec index fund kept out of the equity look-through; the benchmark NAV file not used; Direct SIF plans to be added (TASK-102) | Data model & UI | Active |
| D129 | 15-Dec-2026 | Expense ratios: the base expense ratio (BER) for Regular and Direct plans, from the owner's expense sheet as on 30-Nov-2026; no label change; HSBC Conservative Hybrid Direct 0.96% as the owner typed; Direct-only funds show their BER in both views; the funds without a 30-Nov BER keep their figure | Data model & UI | Active |
| D130 | 15-Dec-2026 | Direct plans of SIFs in the Regular/Direct switch: a store in the SIF sibling (`SIF_DIRECT`) copied into `DIRECT_PERF`; a blank Direct figure is a dash; Regular AUM in both views; the pair test scaled by return, k = 2.5; a Direct row of another Month End (the dash rule superseded by D133) shows a dash | Data model & UI | Active |
| D131 | 16-Dec-2026 | Output design and data dates: one logo place held in slide masters (CTY_BAND / CTY_DARK / CTY_LIGHT / CTY_DIVIDER; image slides as backgrounds; a white mask over the divider line; the Thank You keeps its closing mark); a 1.5 pt black outside frame on every deck table; performance and risk figures centred; Excel Equity and Debt Analytics centred through SheetJS's own zip engine; a data-dates line in the portal header | Exports & UI | Active |
| D132 | 16-Dec-2026 | Operating rules: least usage first among equally reliable ways; the Moderator does small changes itself, otherwise one worker per task; one review in proportion to risk, no delta review after a fix round; records ride with the work; lean code (OPERATING_SYSTEM.md, amended) | Process | Active |
| D133 | 16-Dec-2026 | SIF Month End is the AUM date, not the return date: Titanium Equity and Hybrid Direct figures shown (supersedes the Month End part of D130); Tata Titanium Active Asset Allocator Regular figures added, launch 12-Oct-2026; the 30-Nov AUM of 28 SIFs refreshed; 8 new SIFs left for a follow-up | Data | Active |
| D134 | 16-Dec-2026 | Hybrid mutual funds carry YTM / Avg M / Mod D in their performance tables (page, deck, Excel), and the debt analytics show a portfolio YTM, Avg Maturity and Mod Duration weighted by debt exposure (TASK-107) | Analytics & exports | Active |
| D135 | 17-Dec-2026 | The full deck carries the desk's Market Update slides as native, editable slides (EXTRA_SLIDES.marketDeck, spliced after pptxgenjs writes); the logo stamped on those slides (an exception to D131's master logo); chart data = the plotted values only; pictures kept as the fallback; desk fonts kept (TASK-108) | Analytics & exports | Active |
| D136 | 17-Dec-2026 | The Portfolio Matrix is fed from the MF Screener data pack through a bridge tool (pack -> risk-ratios workbook -> merge_risk_matrix.js), first as on 15-Oct-2026; the owner's answers A (accept the dashes: an owner-only override at the exact lost count, 364), B (the 10 spelling pins) and C (the tab hint and deck note) (TASK-022) | Risk | Active |
| D137 | 18-Dec-2026 | The pack's risk ratios are withheld until the next MF Screener data pack: no Portfolio Matrix tab, no matrix slide, no risk date in the header while `DATA_DATES.riskMatrix` equals `window.RISK_MATRIX_WITHHELD`; the next pack goes through steps 10a and 10b, which show them again (TASK-111) | Risk & UI | Active |
| D138 | 18-Dec-2026 | A PROVISIONAL MF Screener pack may feed the risk ratios when its only blocking failure is the stock-price 95% rule, through the owner-only `--accept-provisional-stock-prices` of step 10a; each use is recorded and makes the refresh High risk; the page shows the pack's date with no provisional mark; first used for the 15-Dec-2026 pack (TASK-113) | Risk | Active |
| D139 | 18-Dec-2026 | The "Centricity Global Private Client" logo preset (the Centricity mark and wordmark with "Global Private Client" in a gold script); a white or black mark with a Centricity-gold accent takes the other ink on its neutral part and keeps the gold, with no plate; all white in the page header (TASK-114) | Brand | Active |
| D140 | 21-Dec-2026 | All preset logos are drawn at the same width, so "Centricity" is one size in each; a logo with a line below may pass the box height by up to 40% (`H.logoFit`; TASK-115) | Brand | Active |
| D141 | 21-Dec-2026 | The SIF Monitor upload card has Regular/Direct buttons like the MF Monitor card; Direct fills the Direct SIF returns of the plan switch for the session (TASK-116; reverses Q6 of D130) | UI / data | Active |
| D142 | 23-Dec-2026 | SIF figures print their own date, on the row, where it differs from the mutual fund date: screen, deck, Excel (TASK-117) | UI / data | Active |
| D143 | 28-Dec-2026 | Nippon REITs & InvITs Income Portfolio (PMS) added, range 10-12%; asset class REIT/InvIT, sub-category "REIT/InvIT PMS" (TASK-118) | Data | Active |
| D144 | 30-Dec-2026 | A performance figure prints under its own date, per plan and per row; a blank monitor cell clears a debt figure and is zero in a market-cap split; Nippon REIT PMS on Lump Sum with APMI returns (TASK-119) | Data | Active |
| D145 | 30-Dec-2026 | The funds of a proposal stand in one category order everywhere; a debt distribution slide from a coupon per investment and one tax rate, 39% to start (TASK-123) | UI / export | Active |
| D146 | 30-Dec-2026 | The Reckoner's one-pagers are built into the site and attached to the deck in proposal order (TASK-124) | Export / data | Active |
| D147 | 30-Dec-2026 | An investment without an expected return is left out of every weighted range until the analyst enters one (TASK-125; closes DEC-OPEN-15) | UI / export | Active |
| D148 | 30-Dec-2026 | Arbitrage funds: shares plus cash count as Cash in the equity analytics and the net allocation, the debt papers as debt (TASK-126) | Analytics / export | Active |
| D149 | 30-Dec-2026 | Net equity applies to arbitrage funds only; the bucket is named "Cash" (TASK-127, TASK-128) | Analytics / export | Active |
| D150 | 30-Dec-2026 | The Global Private Client line in the company's own script; colours and size unchanged (TASK-129) | Branding | Active |
| D151 | 30-Dec-2026 | Bond and FD yields stay in the past-return columns; five debt funds maturing December 2026 leave with the next monitor and Reckoner update | Data / presentation | Active |

Dates are when the change shipped. Where the manual and the commit disagree, the commit date is used
and the entry says so. "—" means no date is recorded.

---

## Transfer decisions (Oct-2026)

### D60 · Public repository on free GitHub Pages
`Active` · 16-Oct-2026 · owner decision
- **Context:** The handover PRD asked for a deliberate visibility decision (`docs/PRD.md` §5, step 4).
  The old repository is public; a private repository with Pages needs a paid GitHub plan.
- **Decision:** `origin` (`productsteamcentricity/Centricity-Proposal-Playbook`) is PUBLIC, and the site
  is served by free GitHub Pages at https://productsteamcentricity.github.io/Centricity-Proposal-Playbook/.
- **Rationale:** Same exposure as before (on 16-Oct-2026 the outgoing owner's public site was
  byte-identical to our baseline); no paid plan needed.
- **Alternatives / supersedes:** A private repository on Pro/Team/Enterprise, or an internal static
  host. Supersedes the "raise this before pushing" warning in D41.
- **Consequences:** The fund universe, Select rationales, PMS/AIF terms and house IRR bands are
  world-readable. `site/robots.txt` protects nothing: crawlers read `robots.txt` only at the host root,
  and a project site serves it at `/Centricity-Proposal-Playbook/robots.txt`. Never commit workbooks or
  client data (D64, D65).
- **Source:** Owner decision, 16-Oct-2026; `OPERATING_MANUAL.md:655-658`.

### D61 · Monthly updates publish automatically once every check passes
`Active` · 16-Oct-2026 · owner decision
- **Context:** Before the transfer, a person read every tool's gates and pushed by hand
  (`OPERATING_MANUAL.md:645-653, 673-674`).
- **Decision:** Once every automated check (tool gates, `verify_page.js`, the CI parity gate) and
  every manual check in the monthly process has passed, Claude merges the monthly PR, which publishes
  it. Claude still stops and asks on any failed gate and any judgement call: an ambiguous rename, a
  PMS alias pin, a Reckoner name mismatch, a universe change, or an input that cannot be identified,
  competes with another file for one slot, is older than the live data or belongs to another month.
  An input that is simply absent is not a stop: its domain keeps its previous date and the report
  lists it.
- **Rationale:** The gates already refuse the known mechanical failures. What is left are identity
  judgements, which the inherited rules say to report, never guess (`docs/PRD.md` §12).
- **Alternatives / supersedes:** Owner approval before every publish.
- **Consequences:** A merge to `main` publishes (D63, D68). The stop list in
  `docs/MONTHLY_UPDATE_PROCESS.md` must be kept current.
- **Source:** Owner decision, 16-Oct-2026; `docs/MONTHLY_UPDATE_PROCESS.md` (publish rule).

### D62 · Repository reorganised into `site/`, `tools/`, `tools/lib/`, `docs/`
`Active` · 16-Oct-2026 · **verified in code**
- **Context:** Upstream was flat: 46 tracked files at the root. The owner asked for a tidy layout with
  one folder per purpose.
- **Decision:** The deploy set, the unused `Centricity_Risk_Matrix.js` and `robots.txt` → `site/`. Node
  tools and `build_risk_matrix.py` → `tools/`; the four libraries → `tools/lib/`. The old `CLAUDE.md`
  → `docs/OPERATING_MANUAL.md`; README → `docs/archive/`; runbooks and specs → `docs/runbooks/`,
  `docs/specs/`. Tool behaviour is unchanged.
- **Rationale:** Separates what is published from what is run and what is read, and lets Pages publish
  one folder (D63).
- **Alternatives / supersedes:** The flat layout, and the tool default "`index.html` beside the
  script" (upstream `174ba4e`).
- **Consequences:** Only default and `require` paths changed (43 lines in 24 files). 18 tools default to
  `site/index.html`; `merge_sif_monitor.js`, `update_market_slides.js` and `update_closing_slides.js`
  default their sibling to `site/…`; `merge_pms_performance.js`, `pin_pms_alias.js` and
  `merge_reckoner.js` still require `--html site/index.html`; `verify_page.js` takes `site`.
- **Source:** Commit `cd05c97` (all 25 tools dry-run on the Sep-2026 inputs before and after the move
  printed identical output; site files hash identically); `tools/merge_sif_monitor.js:23`;
  `tools/merge_pms_performance.js:16-18`.

### D63 · Pages built by GitHub Actions from `site/`, behind a parity gate
`Active` · 16-Oct-2026 · **verified in code**
- **Context:** Upstream Pages served branch `main`, folder `/` (`docs/PRD.md` §5). A branch deploy can
  serve only `/` or `/docs`: not `site/`, and `/docs` now holds documentation.
- **Decision:** `.github/workflows/pages.yml` runs a `verify` job on every push to `main`, every pull
  request and every manual run. On `main` (push or manual run, never a PR) a `publish` job then uploads `site/` and deploys it.
  The gate requires: the six deploy files present and non-empty; `verify_page.js` reporting no missing
  sibling, 0 duplicate MASTER names, a page ending `</html>` and 0 script errors; and every Centricity
  Select key present in MASTER.
- **Rationale:** Publish only the deploy folder, and never publish a build that breaks production.
- **Alternatives / supersedes:** "Deploy from a branch → `main` / (root)"; the manual push (D41).
- **Consequences:** The repository's Pages source must be set to "GitHub Actions". The gate enforces
  D1 and automates D57. It checks structure, not data correctness; data judgement stays with D61.
- **Source:** `.github/workflows/pages.yml`; commit `4600f82`.

### D64 · History migrated sanitised, not verbatim
`Active` · 16-Oct-2026
- **Context:** In upstream history, `Portfolio_Review_Build_Prompt.md` contained two client names and a
  sample file name. The new repository is public (D60).
- **Decision:** All 74 upstream commits were migrated with `git filter-branch`, redacting those strings
  in every commit. Authors, dates and messages are unchanged.
- **Rationale:** Keep full history and blame without republishing client PII.
- **Alternatives / supersedes:** Push upstream history verbatim, or import one flat snapshot (loses
  history).
- **Consequences:** Every SHA differs from upstream (map at the end of this file), and the GitHub
  web-upload signatures on the early commits are lost. Upstream tip `72e1f1e` = our `862e40b`, tagged
  `handover-baseline`. The outgoing owner's public repository still holds the unredacted history;
  retiring it is coordinated with that owner (`docs/PRD.md` §5, step 6).
- **Source:** `git rev-parse "handover-baseline^{commit}"` → `862e40b`; `docs/REPLICATION_REPORT.md`.

### D65 · The local workspace folder is the git repository
`Active` · 16-Oct-2026
- **Context:** Upstream, the working folder had no `.git` and pushes went through a temp clone
  (`OPERATING_MANUAL.md:648-653`). Inputs lived on the outgoing owner's Desktop (`:534-536`).
- **Decision:** Work directly in the repository. Sensitive or bulky local folders are gitignored except
  their READMEs: `monthly-updates/` (inbox `00_INBOX/`, then one `YYYY-MM_Mon-YYYY` folder per data
  month), `backups/` and `handover-archive/`.
- **Rationale:** One copy of the truth, with workbooks kept out of git by `.gitignore`.
- **Alternatives / supersedes:** The clone-copy push (D41) and the Desktop source folder. Backups move
  from `index.html.bak_*` beside the page to `backups/` (amends D53).
- **Consequences:** The repository sits under OneDrive, so the large-file staleness warning still
  applies (`OPERATING_MANUAL.md:352-355`). `*.xlsx` and `*.pptx` stay ignored everywhere.
- **Source:** `.gitignore:10-24`; commit `0f33137`.

### D66 · Preview server serves only `site/`, on 127.0.0.1
`Active` · 16-Oct-2026 · **verified in code**
- **Context:** The `serve.js` in `docs/PRD.md` §4.3 served the repository root on all interfaces; the
  repository root now also holds the monthly workbooks.
- **Decision:** `.claude/serve.js` serves `site/` only, binds `127.0.0.1:8080` (`PORT` env override),
  and answers 403 for any path outside `site/`.
- **Rationale:** The workbooks in `monthly-updates/` must never be reachable from the network.
- **Alternatives / supersedes:** Supersedes the PRD §4.3 server; refines D28.
- **Consequences:** `npm run serve` (or `node .claude/serve.js`) → http://127.0.0.1:8080/.
- **Source:** `.claude/serve.js:4-12, 33-37`; `.claude/launch.json`.

### D67 · Shared Claude config, package manifest and LF line endings tracked
`Active` · 16-Oct-2026 · **verified in code**
- **Context:** Upstream ignored all of `.claude/` and had no `package.json`; the PRD said to recreate
  both by hand (`docs/PRD.md` §2.2).
- **Decision:** Track `.claude/agents/`, `.claude/skills/`, `.claude/serve.js` and `.claude/launch.json`
  (the rest of `.claude/` stays ignored). Track `package.json` and `package-lock.json` (pin `xlsx`
  0.18.5; scripts `serve`, `verify`). `.gitattributes` enforces `eol=lf` and forces text diffs for
  `tools/rename_schemes.js`, which contains a literal NUL.
- **Rationale:** A fresh clone works as is; the tools' `xlsx` must match the page's SheetJS 0.18.5; the
  production bytes are LF (`docs/PRD.md` §2.3).
- **Alternatives / supersedes:** Ignoring `.claude/` (D41); a hand-run `npm install xlsx@0.18.5`
  (`OPERATING_MANUAL.md:677`).
- **Consequences:** `npm ci` restores the only tool dependency. Local Claude settings stay private.
- **Source:** `.gitignore:39-45`; `.gitattributes`; `package.json`; commit `0f33137`.

### D68 · Changes go branch → PR → verify → merge
`Active` · 16-Oct-2026
- **Context:** Upstream committed straight to `main`: web uploads until 24-Jun-2026, then local pushes.
- **Decision:** Every change goes on a branch (`data/<YYYY-MM>` for monthly refreshes; `feat/`, `fix/`,
  `docs/`, `chore/` otherwise), then a pull request, which runs the `verify` job. Merging to `main`
  publishes.
- **Rationale:** The parity gate, and any review, run before anything reaches the live site.
- **Alternatives / supersedes:** Direct pushes to `main` (D41).
- **Consequences:** Commit the six deploy files together with any tools changed
  (`docs/PRD.md` §5.1). Branch protection is not configured, so `verify` is not a *required* check
  (checked 16-Oct-2026; enabling it is an owner decision, `docs/DEPLOYMENT.md`). The transfer itself
  used `setup/transfer-baseline`, before this convention existed.
- **Source:** `.github/workflows/pages.yml` (`pull_request` trigger; `publish` only on `main`).

### D69 · `Centricity_Risk_Matrix.js` stays in `site/` for parity
`Superseded by D78` (19-Oct-2026) · 16-Oct-2026 · **verified in code**
- **Context:** Nothing has loaded the file since `RISK_MATRIX` was baked inline (D3), but upstream
  tracked and published it.
- **Decision:** Keep it in `site/`, beside `index.html`.
- **Rationale:** The published file set stays identical to the old site, and `fold_duplicate_names.js`
  looks for the file beside the HTML.
- **Alternatives / supersedes:** Delete it or move it out of `site/`; either changes the published set.
- **Consequences:** A stale public file: content as on 30-Jun-2026, still carrying `c`. Tracked as a
  known issue in `docs/KNOWN_ISSUES.md` (R5).
- **Source:** `tools/fold_duplicate_names.js:257-261`; `site/Centricity_Risk_Matrix.js:1`;
  `site/index.html` mentions it only in comments (`:5087-5089`, `:7184`).

---

## Tool and page fix decisions (Oct-2026 onward)

### D70 · `DATA_DATES.analytics` labels the MF analytics only
`Active` · 16-Oct-2026 (`71fa58a`) · **verified in code**
- **Context:** `merge_pms_aif_analytics.js` wrote its `--as-on` into `DATA_DATES.analytics`, the one
  "Analytics as on" label that the footer, the analytics tabs, the Excel export and the deck show for
  the Equity/Hybrid/Debt MF analytics. Run after the bake, it relabelled them (`KNOWN_ISSUES.md` A3).
- **Decision:** Only the MF analytics tools (`bake_month.js`, `merge_analytics.js`) set
  `DATA_DATES.analytics`. The look-through tool writes no date: `--as-on` stays required and is
  printed, and the look-through as-on is recorded in the update log and `docs/PROJECT_STATE.md`.
- **Rationale:** Fixes the client-facing date without changing page data or UI. No part of the page
  shows a separate look-through date, so a new key would be written but never read.
- **Alternatives / supersedes:** A `DATA_DATES.pmsAnalytics` key (the suggestion in A3): page data
  with no reader, worth adding only with a UI label (a feature). A gate refusing when the two dates
  differ: they differ in most cycles (the look-through lags), so it would block the step.
- **Consequences:** Run order against the bake no longer matters for the label. The look-through date
  lives only in the docs. `merge_analytics.js` still re-dates all three MF classes when it re-bakes
  one.
- **Source:** `tools/merge_pms_aif_analytics.js:200-205`; `site/index.html:1450`.

### D71 · Centricity Select merge refuses join failures and mass drops
`Active (extended by D76)` · 16-Oct-2026 (`2ad7f61`) · **verified in code** · amends D56
- **Context:** `merge_reckoner.js` wrote any membership whose keys exist in MASTER. A join failure
  drops a Select entry silently: in Sep-2026, before the `prev_name` tier, the list went 178 -> 160
  and lost two categories with every gate passing (`KNOWN_ISSUES.md` A4).
- **Decision:** Three more write gates, which also fail the dry run: (1) no dropped entry whose
  category also holds a deck name that matched nothing; (2) at most 5% of the current list dropped;
  (3) no category emptied. `--accept-drops <n>` waives (2) and (3) only when the run drops exactly n,
  after the owner has read the DROPPED list. (1) is never waived: the fix is a `PIN`,
  `add_reckoner_funds.js`, or a `NO_MASTER_NOTE` entry (exact deck names, which do not trip it).
- **Rationale:** Matches the pattern by category, which catches SEBI renames whose names share
  nothing but the AMC. 5% (8 of 178) clears normal monthly churn (2 drops between the Aug and Sep
  decks) and stops the Sep-2026 failure (20). Tying the waiver to the exact count makes a re-run
  with a different result refuse again.
- **Alternatives / supersedes:** Fuzzy name pairing of DROPPED and NO MASTER MATCH (misses renames
  like All Seasons Bond -> Dynamic Term); a fixed count; a flag that waives every gate.
- **Consequences:** A new deck fund with no MASTER record, in a category that also loses a fund,
  stops the run until the owner decides (it was already a D61 stop). A renamed fund filed under a
  different heading is not paired, so the manual read of both lists stays. The dry-run exit code is now
  meaningful for this tool (A2).
- **Source:** `tools/merge_reckoner.js:5-11` (header), `:194-199`, `:207-211`, `:282-299`,
  `:316-317`, `:343-348`.

### D72 · One contract for every tool: exit codes, gates before writes, atomic writes, strict CLI
`Active` · 19-Oct-2026 (PR #3 `32943e8`; PRs #7–#11; PR #15 `184939e`; PR #19, 21-Oct-2026) · **verified in code**
- **Context:** Eight tools exited 0 from a dry run with a failed gate, every tool overwrote files in
  place, several wrote two files (or one file twice) one after the other, and unknown flags were
  ignored, so a typo such as `--aply` became a silent dry run (`KNOWN_ISSUES.md` A2, A8, F2). D61
  publishes automatically, so exit codes and partial writes matter.
- **Decision:** Every tool: (1) exits **0** when every gate passed, **1** when a gate failed (dry
  run or `--apply`; `--apply` then writes nothing), **2** on a usage or input error (unknown flag,
  stray word, value flag with no value, bad `--as-on`, missing or duplicate input file, missing
  `--html` page: every tool checks its paths before reading, since PR #19 of 21-Oct-2026, which
  removed the last `ENOENT` crashes); (2) prints each gate as PASS or `***`
  (normally `GATE <name>: PASS | *** FAIL …`; a few print `***` and a reason, and
  `fold_duplicate_names.js` omits the `GATE` prefix) and decides before any write; (3) builds
  every output in memory and writes once through `tools/lib/blocklib.js` (`writeFileAtomic`: temp file + rename, the rename retried for up to 6.3 s on `EPERM`/`EBUSY`/`EACCES`, PR #20;
  `writeFilesAtomic`: check every output, then write); (4) finds blocks with `B.locate`, which
  refuses a second literal; (5) takes dates only as plain labels (`checkAsOn`) set through
  `setDataDate` / `replaceOnce`. Overrides are explicit flags reserved for the owner's decision
  (`--accept-drops`, `--allow-coverage-drop`, `--allow-shrink`, `--allow-layout-change`).
- **Rationale:** A dry run's exit code can then be trusted by a script or a reviewer, and a crash, a
  full disk or a sync clash can no longer leave a truncated page.
- **Alternatives / supersedes:** Reading every gate by eye with exit 0 meaning nothing; backups as
  the only protection. Amends D42 and D53 (procedure unchanged; the guarantees move into the tools).
- **Consequences:** A two-file write is still two renames, so the backup step stays; `CHECK`, `WARN`
  and count lines never fail a run and must still be read. `verify_page.js` follows the same rule
  (exit 1 on a hard failure); it has no flags and reads its first argument as the folder.
  `npm test` runs `tools/test/*.test.js` in CI.
- **Source:** `tools/lib/blocklib.js:60-82`, `:115-151`; e.g. `tools/bake_month.js:20-38`, `:225-244`;
  `tools/verify_page.js:88-94`; `.github/workflows/pages.yml` (unit-test step).

### D73 · Workbook dates are calendar days (`isoDay`); inception corrected
`Active` · 19-Oct-2026 (PRs #7, #8, #11, #12; data PR #13; PR #14) · **verified in code** · amends D46
- **Context:** SheetJS 0.18.5 with `cellDates` returns 23:59:50 of the previous day on an IST machine,
  and the tools and the page took `toISOString().slice(0,10)`, so every date read from a workbook was
  one day early (`KNOWN_ISSUES.md` A6). MASTER and SIF inception dates were baked a day early.
- **Decision:** Read every Excel date as the nearest local calendar day: `tools/lib/dates.js`
  `isoDay` in the tools, the same rule in the page's `parseMfMonitor` and the SIF sibling's
  `parseSif`. Re-bake the Sep-2026 inputs once (PR #13: 1,851 MASTER and 30 SIF inception dates +1
  day). `rename_schemes.js` carried a one-day allowance until the corrected dates were live, then
  compared the exact day again (PR #14).
- **Rationale:** A date has no time zone; the tools must give the same answer on any machine, and a
  bake must equal an upload.
- **Alternatives / supersedes:** `XLSX.SSF.parse_date_code` on raw serials (kept as
  `isoDayFromSerial`); upgrading SheetJS (ruled out for parity, R4); keeping the allowance for good
  (it could pair a scheme with a same-AMC launch from the day before).
- **Consequences:** 2,070 of the 2,072 Sep Monitor rows in MASTER now carry the exact inception
  (C16 and one legacy record differ). Reading the true date, `rename_schemes.js` finds 8 renames it
  used to miss; they wait for the owner (`docs/PROJECT_STATE.md`).
- **Source:** `tools/lib/dates.js`; `tools/rename_schemes.js:93`, `:128-135`, `:149`; `isoDay` in
  `site/index.html` (`parseMfMonitor`); `isoDayLite` in `site/Centricity_SIF_Refresh.js:111`;
  `docs/update-log/2026-09_Sep-2026.md` (Run 2).

### D74 · Source reliability flags reach the page as `fl`
`Active` · 19-Oct-2026 (PRs #9, #12; data PR #13) · **verified in code** · supersedes D45
- **Context:** The risk workbook's Data Flags sheet calls some funds' risk statistics unreliable, but
  the page showed them as ordinary numbers in a client-facing tab and slide (`KNOWN_ISSUES.md` C3).
- **Decision:** `merge_risk_matrix.js` adds `fl` to a RISK_MATRIX entry: `split` when the note says
  a NAV split makes the risk stats unreliable (split outranks low correlation), `lowcorr` for low
  correlation to the benchmark (β < 0.30). Unflagged entries get no key. Not carried: a split that
  affects Max Drawdown only (not shown on the page) and short-history flags (those funds show "—").
  The page marks a flagged fund with a dagger and `H.RISK_FLAG_NOTE` on the Portfolio Matrix tab and
  its slide (`H.riskFlagged(entry)`).
- **Rationale:** The source's own warning reaches the reader of the proposal; numbers are not hidden.
- **Alternatives / supersedes:** Supersedes D45 (pending). Hiding flagged figures (would drop data
  the desk publishes); flagging all 40 split notes, including the 12 about Max Drawdown only.
- **Consequences:** Sep-2026: 33 flagged (28 `split`, 5 `lowcorr`). The Excel export has no
  RISK_MATRIX sheet; the Select popover is not marked (C18, since fixed); the footnote could overlap
  a slide with about 22 or more funds (C17, fixed by PR #21; since D82 the footnote sits in the slide's
  footer block and the table is fitted or continued above it).
- **Source:** `tools/merge_risk_matrix.js:21-29`, `:129-136`, `:201-202`; `H.riskFlagged`,
  `H.RISK_FLAG_NOTE` in `site/index.html`.

### D75 · Hand pins live in `tools/data/pins.json`
`Active` · 19-Oct-2026 (PR #10) · **verified in code** · amends D54
- **Context:** `REPIN` (`merge_pms_performance.js`), `PINS` (`pin_pms_alias.js`), `PIN`
  (`merge_reckoner.js`) and `PIN` (`merge_aif_performance.js`) were separate copies that had to change
  together, and a deliberate trailing space in a key was easy to lose (`KNOWN_ISSUES.md` A18, A25).
- **Decision:** One data file, `tools/data/pins.json`: `pms_alias` (each entry `key`, with `repin`
  and/or `pin`), `reckoner` (deck name → MASTER name), `aif_performance` (deck names looked up in
  `reckoner`), notes, and a `trailing_space` list per section. The four tools load it and exit 1 if a
  name's edge spaces disagree with that list. "Still pinned null" is built from the live alias map.
- **Rationale:** One place to edit a pin, so two tools cannot drift apart.
- **Alternatives / supersedes:** Keeping the maps in code and editing them together.
- **Consequences:** A vendor rename is a reviewed edit of `pins.json` with the owner (D61), never a
  code change. `add_reckoner_funds.js` keeps its own `ADD` list; `merge_pms_aif_analytics.js` keeps its
  own look-through `PIN`.
- **Source:** `tools/data/pins.json` (`_about`); `tools/merge_pms_performance.js:36-53`;
  `tools/pin_pms_alias.js:29-41`; `tools/merge_reckoner.js:45-60`, `:137`;
  `tools/merge_aif_performance.js:43-66`.

### D76 · Reckoner merge refuses a drop under an unmapped deck heading
`Active` · 19-Oct-2026 (PR #10) · **verified in code** · extends D71
- **Context:** Review of D71 found a bypass: rows under a deck heading that `GRID` does not map (a
  renamed heading such as "Focused Fund" for "Focused Funds") never reach `resolve()`, so their funds
  drop with every D71 gate passing.
- **Decision:** A fourth gate, never waived by `--accept-drops`: fail when a dropped Select entry
  matches a fund listed under an unmapped heading (same normalised name ignoring spaces, or at least
  80% of words shared). The fix is to map the heading in `GRID` and re-run.
- **Rationale:** A heading rename is a mapping failure, not an editorial drop.
- **Alternatives / supersedes:** Letting `--accept-drops` waive it; strict name equality (would miss
  small rewordings).
- **Consequences:** A heuristic: a rename sharing less than 80% of words is not caught, so the manual
  read of DROPPED against the deck stays. The real Aug-2026 deck has no unmapped heading.
- **Source:** `tools/merge_reckoner.js:11-13`, `:198`, `:205`, `:300-317`.

### D77 · CDN scripts carry SRI; page asks not to be indexed; inline favicon
`Active` · 19-Oct-2026 (PR #12) · **verified in code**
- **Context:** The five CDN scripts loaded without `integrity`, so a compromised CDN response would
  run in every user's page (`KNOWN_ISSUES.md` R3). The public page had no `noindex` (R2, D60), and
  browsers fetched a missing `/favicon.ico` (F3).
- **Decision:** `integrity="sha384-…"` and `crossorigin="anonymous"` on all five tags, hashes taken
  from the served files; Chart.js from `dist/chart.umd.js` (jsDelivr's `.min` is generated on the fly
  and unfit for SRI); `<meta name="robots" content="noindex, nofollow">`; `<link rel="icon"
  href="data:,">`. Library versions unchanged.
- **Rationale:** A tampered library is refused by the browser, at no runtime cost.
- **Alternatives / supersedes:** Vendoring the libraries into `site/` (more deploy files). Keeps D60
  (still public).
- **Consequences:** A CDN that changes a file's bytes stops the page loading until the hash is
  updated in a reviewed PR; never update a hash without re-checking the file. Upgrading a library
  stays forbidden for parity.
- **Source:** `site/index.html:3`, `:1224-1228`.

### D78 · The unused `Centricity_Risk_Matrix.js` moves to `docs/archive/`
`Active` · 19-Oct-2026 (PR #12) · **verified in code** · supersedes D69
- **Context:** D69 kept the 30-Jun-2026 file in `site/` for parity, so a stale, unloaded file was
  published (`KNOWN_ISSUES.md` R5).
- **Decision:** Move it unchanged to `docs/archive/Centricity_Risk_Matrix_2026-06-30.js`.
- **Rationale:** The page never loads it; the deploy set is still the six files.
- **Alternatives / supersedes:** Supersedes D69. Deleting it (it is the only Python-route reference
  output, useful for a parity run).
- **Consequences:** The live URL returns 404. `fold_duplicate_names.js` skips its check when the file
  is absent; `build_risk_matrix.py` refuses any output inside `site/`.
- **Source:** `git show 3a75afb --stat`; `tools/fold_duplicate_names.js:305-311`;
  `tools/build_risk_matrix.py:43-47`.

### D79 · Rename history kept in `prev_names`; stale old-name keys dropped
`Active` · 19-Oct-2026 (PR #7; page PR #12) · **verified in code** · amends D46
- **Context:** When a store already had an entry under the live name, the old-name entry was kept,
  unreachable; a second rename overwrote `prev_name`, losing the first name (`KNOWN_ISSUES.md` A5).
- **Decision:** The live-name entry wins; the stale old-name entry is dropped and listed. A record
  renamed again keeps `prev_name` = its immediate old name and gains `prev_names` = every earlier
  name, oldest first; a key from two renames ago moves to the live name; a name live in MASTER is
  never mapped away. `H.buildFundIndex` indexes `prev_names` too.
- **Rationale:** No orphan keys, and an old allocation sheet or link still resolves.
- **Alternatives / supersedes:** Keeping both entries; a single `prev_name`.
- **Consequences:** Each run lists about 15 dropped keys that the bake re-creates under old workbook
  names; harmless. No MASTER record carries `prev_names` yet (none renamed twice).
- **Source:** `tools/rename_schemes.js:19-23`, `:221-277`; `H.buildFundIndex` in `site/index.html`.

### D80 · Refresh-only Monitor sheets: refresh existing records, never create; unknown sheets fail the bake
`Active` · 19-Oct-2026 (PR #17) · **verified in code**
- **Context:** Four Regular MF Monitor fund sheets (`Debt Oriented34`, `Solution Oriented,ETFs,FOFs`,
  `Solution Oriented - Childrens `, `Hybrid`) were in no parser list, so their rows were skipped and
  215 MASTER funds kept 30-Jun-2026 figures under the 30-Sep label (`KNOWN_ISSUES.md` C19). Each
  sheet mixes MASTER classes (Debt ETF, International, Hybrid Other, Solution Oriented).
- **Decision:** A second list in the page parser, `REFRESH_ONLY_SHEETS`. A row there refreshes an
  existing MASTER record by exact name (same fields as a mapped sheet; `Debt Oriented34` read
  debt-style) and never creates a record or changes taxonomy, name, `prev_name` or IRR bands. A name
  also on a mapped sheet keeps the mapped sheet's figures (a pre-pass, so sheet order does not
  matter); unmatched rows are returned in `skipped`. The parser alone owns both sheet lists and
  reports `unclassified`, `emptySheets`, `sheetRows` and `monitorNames`; `bake_month.js` keeps no
  copy, prints what it reports, and FAILs on any fund row on a sheet in neither list, or on a page
  that does not report it.
- **Rationale:** `SHEET_MAP` entries would switch on record creation with one guessed taxonomy per
  sheet, and the 8 pending renames, whose new names sit on these sheets, would be created as
  duplicates. One parser serves the bake and the Section-7 upload, so both behave the same (D42). A
  new or renamed fund sheet is a mapping failure that must stop the run, not a silent skip (as in
  D76); the gate raised no false alarm on the six Monitors of 15-May to 30-Sep-2026.
- **Alternatives / supersedes:** `SHEET_MAP` entries (record creation, guessed taxonomy); a taxonomy
  guessed per row from the name; a second copy of the lists in `bake_month.js` (two lists to drift);
  the sheets in `rename_schemes.js` `SHEET_SUB` (its tier-3 pairing then invents the rename SBI CPSE
  Bond Plus SDL Sep 2026 → SBI CRISIL-IBX SDL June 2034); a WARN instead of a FAIL.
- **Consequences:** A new fund or a pending rename on these sheets is listed as not merged; a new
  fund is added to MASTER by hand with the owner, and a renamed record refreshes once the rename is
  applied. Blank cells keep old values here as on mapped sheets (C19, C20). The Section-7 upload
  message adds `· N rows not merged`. A desk adding or renaming a fund sheet stops the bake until the
  sheet is classified in `site/index.html`.
- **Source:** `site/index.html:3211-3227`, `:3304-3329`, `:3395-3403`, `:3464-3480`;
  `tools/bake_month.js:152-169`, `:212-220`; `tools/rename_schemes.js:50-52`;
  `tools/test/parser_refresh_only.test.js`.

### D81 · Publish the C19 re-run now; keep values from blank Monitor cells; hold the C20 G-Sec record
`Active` · 21-Oct-2026 (PR #18) · **owner decision**
- **Context:** Sep-2026 Run 3 gives the 215 funds the parser had skipped their September figures
  (`KNOWN_ISSUES.md` C19). Two things in it were the owner's call: 12 Debt ETF durations / maturities
  stay at earlier values because the Monitor cell is blank (the parser's non-null merge, the same rule
  on every sheet; 7 records then show duration above maturity), and the JioBlackRock Nifty 8-13 yr
  G-Sec record, refreshed alone, would pair the Regular plan's inception with the Direct plan's
  pre-launch 3- and 6-month returns (C16, C20). The architect review had ruled that the D61 monthly
  auto-publish does not cover this correction.
- **Decision (owner, 21-Oct-2026):** publish Run 3 now. Keep the 12 blank-cell values as they are
  (existing rule). Keep the G-Sec record held at its live values until C20 is decided.
- **Rationale:** 214 funds had shown three-month-old figures under the current date; the fix was
  recomputed independently from the Monitor (3,758 field checks, 0 mismatches). Changing the merge
  rule for one release would make these records behave unlike every mapped-sheet record; the C20
  question applies to 13 records and is better answered once for all of them.
- **Alternatives / supersedes:** wait for the C20 decision before publishing; clear the blank-cell
  values; publish the G-Sec record refreshed with its r3m / r6m cleared by hand.
- **Consequences:** C19 closed; C20 open with one record held (released in the change that applies
  the C20 decision). The non-null merge stays the rule: a blank Monitor cell never clears a stored
  value, so the update log names any kept values that matter.
- **Source:** `docs/update-log/2026-09_Sep-2026.md` (Run 3);
  `monthly-updates/2026-09_Sep-2026/_review/run3_2026-10-19/5_hold_c20.txt` (local only);
  `site/index.html` non-null merge in `parseMfMonitor`.

### D82 · The PowerPoint export lays out every native slide through one measured design system
`Active` · 22-Oct-2026 (PR #26, merge `5d39821`) · **owner decision: approved after the rendered sample deck**
- **Context:** The exported proposal broke on real data: the Investment Option table ran off the slide
  (rows and GRAND TOTAL lost) because rows per slide (21), row height (0.24") and column widths were
  fixed; notes sat at fixed y and ran into the footer rule; the rationale was one text box; doughnut
  labels overlapped; four performance slides were 70–80% blank; the matrix overflowed without a flag
  (C22). Audit: `docs/proposal-output-format-audit.md`.
- **Decision:** a design system inside the export IIFE of `site/index.html` (no new deploy file, no new
  library, pptxgenjs 3.12.0 unchanged): `DS` measures and type scale; `TXT`, one fixed Cambria
  width table and a word-wrap that predicts PowerPoint (calibrated: 197 of 200 cells); `applyMaster`
  with a fitted title and a page number on every native slide; `footerBlock` for notes and the "as
  on" stamp; `columnWidths` / `rowHeights` / `planTable`, which pick the largest type (11 → 8pt) that
  fits one slide or continue the table at 9pt with the header repeated, totals on every page, rows
  spread evenly, no orphan group heading and a "(continued)" context row; a layout log that warns
  about any block outside the frame. Slide rules built on it: the rationale as a card grid; legends
  carrying the doughnut values; bar charts without the unit-less axis; Fund Performance buckets that
  fit together share a slide, PMS and AIF split by asset class and dated `DATA_DATES.pms`, market-cap
  columns only where the data carry a split; the matrix fitted or continued, or a coverage list when
  no instrument has risk data, its average row showing the covered share; more than twelve AMCs end in
  one "Other AMCs (n)" bar. The slide order of PRD §9.2 and the GRAND TOTAL on every Investment
  Option page are kept.
- **Rationale:** fit is computed from the data, so any portfolio — 3 or 45 instruments, long names —
  stays inside the slide without dropping content or shrinking everything; one measured system
  replaces a set of fixed positions that each failed differently.
- **Alternatives / supersedes:** Supersedes the C17 `mk` shrink (PR #21). Rejected: shrinking all
  text to fit (illegible at 40+ rows); pptxgenjs `autoPage` (its added slides skip the master and the
  logo); `fit:'shrink'` (PowerPoint applies it only on edit); canvas `measureText` (depends on the
  fonts of the machine and is not available to the Node tests); a separate sibling script (a seventh
  deploy file, D1); re-laying the Disclaimer image (compliance text, desk source — C34).
- **Consequences:** C22 closed. The deck's slide count now follows the data (continuation slides;
  fewer performance slides). Image slides are not numbered, but the slide-number field counts them,
  so native slides show their true position; a single-tab export starts at 1. Regression test
  `tools/test/pptx_layout.test.js` (in CI). A page-code change of the export must keep the layout log
  free of warnings.
- **Source:** `buildDeck` and the design-system block before it in `site/index.html`;
  `window.EXPORTS._ds`; `tools/test/pptx_layout.test.js`; `docs/proposal-output-format-audit.md`.

### D83 · The deck marks an expected 1Y/3Y/5Y figure with `*` (`H.isExpectedReturn`)
`Active` · 22-Oct-2026 (PR #26, merge `5d39821`) · **owner decision: approved with the rendered sample; financial-data review 22-Oct-2026**
- **Context:** Bonds, FDs and many AIF/PMS records hold their yield or IRR band mid-point in r1y/r3y/r5y
  (`tools/merge_bond_list.js`, `tools/add_reckoner_funds.js`; D55 keeps a mid-point where the PMS
  source is blank). The deck showed them as past performance, e.g. 3Y and 5Y returns for a fund
  launched in January 2024 (C28). The hand-finished reference deck marks such cells "*".
- **Decision:** `H.isExpectedReturn(fund, key, entry)` is true for the screen's IRR-mid-point fallback
  (`H.isFallbackReturn`); for a stored record with 1Y = 3Y = 5Y and no 1M/3M/6M/2Y/SI (the two tools'
  convention; 83 records, no false positive); and for a PMS/AIF period its performance source leaves
  blank. It reads the stored MASTER record and skips a period the user overrode, so a Direct-plan
  figure or a user's own return is never marked. The Investment Option and Fund Performance slides add
  `*` to such a figure and one note: the figure is the expected return held in the data, not past
  performance; weighted rows include these figures. Values are unchanged; weighted rows are not marked.
- **Rationale:** the limitation reaches the client without hiding or changing a number, and only with
  rules traced to the code that wrote the values.
- **Alternatives / supersedes:** clearing the figures (changes data and the weighted rows — owner
  decision, C28); marking every bond and AIF by product class (would mark real AIF track records);
  matching values to the current band mid-point (fails for the 12 stale mid-points).
- **Consequences:** the screen still marks only the fallback and the Excel marks nothing (C28). Weighted
  rows that include expected figures are explained by the note, not marked.
- **Source:** `H.isExpectedReturn` next to `H.isFallbackReturn` in `site/index.html`; `star()` in
  `buildDeck`.
- **Correction 2-Nov-2026:** the Context lumps these figures together as "yield or IRR band mid-point". Desk
  bonds hold the top of their IRR band (the 14 OneDigital bonds) or the yield (the 36 Invictus bonds, where low
  = high); many AIF and PMS peers hold the band mid-point (`docs/KNOWN_ISSUES.md` C28, C37; DEC-OPEN-09 and
  DEC-OPEN-16 in `docs/project-control/DECISION_LOG.md`). The last alternative fails for the 14 stale AIF
  mid-points: the count was 12 when D83 was written and has been 14 since the handover export of 25-Oct-2026
  (C28). The decision itself is unchanged.

---

## Inherited decisions (D1–D59)

### Deploy & architecture

#### D1 · A deploy is six files, loaded in a fixed order
`Active` · Jul-2026 · **verified in code**
- **Context:** Five sibling scripts change `window.*` globals on every load; `index.html` alone
  silently reverts data.
- **Decision:** Ship `index.html` with all five siblings. ExtraSlides and PMS_AIF_Terms load in
  `<head>`; June_Refresh → IRR_Offshore → SIF_Refresh load in that order after `#root`.
- **Rationale:** IRR_Offshore edits the GIFT City bucket June_Refresh installs; SIF_Refresh after
  IRR_Offshore avoids a fund-name collision.
- **Consequences:** Upstream committed a script tag before its file four times; `Centricity_SIF_Refresh.js`
  returned 404 for 16 days (upstream `47699c4` → `c308f8d`). The CI file check now enforces the set (D63).
- **Source:** `OPERATING_MANUAL.md:16-44`; `site/index.html:1232-1233, 5083-5085`.

#### D2 · Fold siblings 3–5 into the embedded blocks
`Open` · standing intent
- **Context:** Siblings 3–5 re-apply on every load, overriding baked edits to the GIFT City bucket, 12
  PMS/AIF look-through entries, the SIF rows and the IRR bands.
- **Decision:** Fold June_Refresh, IRR_Offshore and SIF_Refresh into `index.html` and delete them. Not started.
- **Rationale:** Removes the six-file trap and the "write both places" rules (D24, D49, D50).
- **Consequences:** Until then, any tool touching GIFT City, PMS/AIF look-through, SIF or IRR bands must
  write the sibling too. Never fold as part of a data refresh.
- **Source:** `OPERATING_MANUAL.md:42-44, 1190`; `docs/PRD.md` §14 item 1.

#### D3 · `RISK_MATRIX` baked inline; never re-add its script tag
`Active` · 24-Jul-2026 · **verified in code**
- **Context:** The matrix first shipped as the sibling `Centricity_Risk_Matrix.js` (upstream `cfeec6e`).
- **Decision:** Bake it into `index.html` and drop the `<script src>` (upstream `33819cc`).
- **Rationale:** One copy of the data; a re-added tag would duplicate or override the inline block.
- **Alternatives / supersedes:** Loading the sibling file.
- **Consequences:** The file remains as an unused artefact (D69); `build_risk_matrix.py` still writes it
  as a by-product (`docs/runbooks/Risk_Matrix_Update_Prompt.md:6, 15`).
- **Source:** `OPERATING_MANUAL.md:46-48`; no tag for it in `site/index.html` (comments only).

#### D4 · `Centricity_Dashboard.html` deprecated
`Superseded` (not transferred) · last synced 22-Jun-2026
- **Context:** A predecessor page missing later features; `index.html` edits never reached it.
- **Decision:** Treat it as deprecated; retire-or-sync was left open.
- **Consequences:** Closed at handover: the file was not transferred, and the PRD marks it "Not needed".
- **Source:** `OPERATING_MANUAL.md:58, 1192`; `docs/PRD.md` §2.2.

#### D6 · The embedded `DATA_DATES` is authoritative
`Active` · 13-Aug-2026 · **verified in code**
- **Context:** `Centricity_June_Refresh.js` stamped `DATA_DATES.analytics = "30th June 2026"` on every
  load, silently reverting later bakes.
- **Decision:** Remove the stamp (upstream `4e67438`). The embedded block owns the dates, except
  `DATA_DATES.sif`, which the SIF sibling owns (D50).
- **Consequences:** If an as-on date will not stick, check the siblings before the embedded block.
- **Source:** `OPERATING_MANUAL.md:133-135`; `site/Centricity_June_Refresh.js:14-17`.

#### D28 · Serve over http, not `file://`
`Active` (refined by D66)
- **Decision:** Preview through a local http server.
- **Rationale:** The siblings load either way, but the export paths and the uploaders break under `file://`.
- **Source:** `OPERATING_MANUAL.md:426-435`.

#### D41 · Push via a temp clone; raise the public-repo issue
`Superseded` by D60, D63, D65, D68 · 13-Oct-2026 (upstream `ba8baa5`)
- **Context:** The outgoing owner's project folder had no `.git`.
- **Decision:** Clone `main` to a temp folder, copy the tracked files over it, check `git diff --stat`,
  push. Raise the public-repo issue before pushing. Ignore `*.bak_*`, `*.bak[0-9]*`, `*.xlsx`, `*.pptx`,
  `.claude/`.
- **Alternatives / supersedes:** Web-UI uploads, used until 24-Jun-2026.
- **Consequences:** The ignore patterns survive in `.gitignore`; `.claude/` is now partly tracked (D67).
- **Source:** `OPERATING_MANUAL.md:645-663`.

### UI/layout

#### D7 · Three-column workspace; Section 7 lives in the left rail
`Active` · 19-Aug-2026 (upstream `4a3e71f`; the manual dates the layout 13-Aug)
- **Decision:** A collapsible left rail holds Section 7 Data Refresh; `main.col-main` holds Sections
  1–6 and the Master Editor; a right-hand `SectionNav` jump list only navigates. The two in-flow
  Section 7 cards stay in the tree behind `false &&`.
- **Alternatives / supersedes:** Section 7 in the main flow.
- **Consequences:** Open clean-up: delete the `false &&` branches only after confirming the rail covers
  both the live and the shared/frozen view.
- **Source:** `OPERATING_MANUAL.md:139-148`.

#### D8 · Nav scrolling animated by hand
`Active` · 19-Aug-2026 · **verified in code**
- **Context:** Chrome ignores `behavior:"smooth"` on a hidden or throttled page, and a hidden page gets
  no `requestAnimationFrame` callbacks, so nav links did nothing.
- **Decision:** Hand-rolled easing with a `document.hidden` short-circuit and a `setTimeout` safety net.
- **Alternatives / supersedes:** `scrollIntoView({behavior:"smooth"})`; do not revert to it.
- **Source:** `OPERATING_MANUAL.md:149-154`; `site/index.html:8590-8614`.

#### D9 · Header offset measured at click time
`Active` · 19-Aug-2026
- **Decision:** Measure `.app-header` when the link is clicked, so the sticky header never hides the
  target heading.
- **Alternatives / supersedes:** A fixed `scroll-margin-top`.
- **Source:** `OPERATING_MANUAL.md:155-156`.

#### D10 · Liquid-glass layer appended; palette tokens unchanged
`Active` · 19-Aug-2026
- **Decision:** Append the glass skin at the end of the stylesheet. Tints are alpha mixes of `--gold`,
  `--gold-deep`, `--tan`; an ambient wash sits on `body::before` and grain on `body::after`.
- **Rationale:** `backdrop-filter` needs something behind it; untouched tokens keep the brand.
- **Consequences:** Restyle through the glass layer, never by changing base tokens (`docs/PRD.md` §10).
- **Source:** `OPERATING_MANUAL.md:157-160`.

#### D11 · Collapsed rail uses two grid tracks
`Active` · 19-Aug-2026 · **verified in code**
- **Context:** A collapsed rail becomes `position:fixed`; with three tracks `<main>` landed in a
  zero-width column.
- **Decision:** `.layout.left-collapsed { grid-template-columns: minmax(0,1fr) var(--nav-w) }`.
- **Source:** `OPERATING_MANUAL.md:161-164`; `site/index.html:1075`.

#### D12 · No negative bottom margin on `.tab`
`Active` · 19-Aug-2026 · **verified in code**
- **Context:** When the Live Output tabs wrapped, `margin-bottom:-2px` made the two rows overlap.
- **Decision:** An override sets `margin-bottom: 0`; the base rule keeps `-2px` and is left as is.
- **Consequences:** Check with a rect-intersection sweep, not by eye.
- **Source:** `OPERATING_MANUAL.md:165-168`; `site/index.html:420` (base), `:1093-1094` (override).

#### D13 · No `overflow:hidden` on `.section-card`
`Active` · 19-Aug-2026
- **Decision:** Never clip `.section-card`.
- **Rationale:** The Centricity Select and Switch popovers overflow their card by design.
- **Source:** `OPERATING_MANUAL.md:171-172`.

#### D29 · The selected logo is stamped on every slide
`Active` · 25-Aug-2026 (upstream `6a95017`)
- **Context:** The user picks a logo in the header switcher: a preset or an uploaded file.
- **Decision:** `stampLogo` puts `window.__SELECTED_LOGO` on every slide via `LOGO_HEADER` /
  `LOGO_CLOSING`. Slide images carry no baked-in logo. Always wrap: `forEach(img => imgSlide(img))`.
- **Rationale:** The chosen branding everywhere, with no double stamps.
- **Alternatives / supersedes:** Logos baked into slide images.
- **Consequences:** Delete logo pictures and slide-number placeholders before rendering decks (D30,
  D31). Verify by image geometry.
- **Source:** `OPERATING_MANUAL.md:439-463`.

#### D30 · Closing slides rendered at 2001×1125
`Active` · 25-Aug-2026 (upstream `6a95017`)
- **Context:** The Disclaimer and Thank You slides are native shapes; there are no images to extract.
- **Decision:** Render through PowerPoint COM after deleting the logo picture and slide-number
  placeholder: Disclaimer as PNG, Thank You as JPEG, both 2001×1125.
- **Rationale:** PNG is crisper and smaller for text; JPEG is smaller for the photograph.
- **Consequences:** `update_closing_slides.js` checks the size and refuses unless the dividers and
  market images survive untouched.
- **Source:** `OPERATING_MANUAL.md:465-484`.

#### D31 · Market slides: render, re-encode at q82, pick the deck by content
`Active` · 13-Aug-2026 (upstream `351cd6a`); extended 13-Oct-2026 (upstream `140257c`)
- **Context:** The deck's file name changes month to month; the Oct-2026 deck had 6 slides and baked-in
  logos; a re-issued deck keeps the same name.
- **Decision:** Render via COM at 2001×1125 and re-encode as JPEG q82. Take whichever market deck is in
  the month folder, whatever its name. A changed slide count is a gate to confirm, not a failure.
  Detect re-issues by `LastWriteTime` plus a pixel diff.
- **Alternatives / supersedes:** A name-matched deck of exactly 5 slides.
- **Consequences:** Only the `market` key is replaced. The re-encode is a second lossy pass, so look at
  the densest slide.
- **Source:** `OPERATING_MANUAL.md:486-528`.

#### D38 · Allocation Sheet round-trip
`Active` · 31-Jul-2026 (upstream `c308f8d`)
- **Context:** Nothing persists between sessions (`docs/PRD.md` §1, non-goals).
- **Decision:** Download and re-upload a five-column sheet (Asset Class, Product Class, Instrument Name,
  % Total, Amount (Cr.)). The reader takes any column order, derives % from Amount when % is absent,
  rescales 0–1 fractions and reports unmatched names.
- **Rationale:** This is how a proposal is saved and reopened. Names resolve via D40.
- **Source:** `OPERATING_MANUAL.md:614-617`.

#### D39 · Return overrides live on the selection and are applied last
`Active` · 18-Aug-2026 (upstream `05c88ec`; the manual files it under 31-Jul) · **verified in code**
- **Context:** `H.toDirect` replaces 1Y/3Y/5Y wholesale, so flipping to Direct discarded hand edits.
- **Decision:** Store `r1yOv`/`r3yOv`/`r5yOv` on the selection entry, never on MASTER, and evaluate
  `H.applyOverrides(H.applyPlanSelected(…))`.
- **Rationale:** An edit belongs to one proposal and outranks the plan overlay.
- **Alternatives / supersedes:** The reverse evaluation order.
- **Source:** `OPERATING_MANUAL.md:618-625`; `site/index.html:8716`.

#### D40 · Tiered fund-name resolution; ambiguity reported
`Active` · 31-Jul-2026 (upstream `c308f8d`) · **verified in code**
- **Context:** Hand-typed names omit plan suffixes, and an upload allocates real money.
- **Decision:** `H.resolveFundName` tries exact → case/space-normalised → plan suffix stripped → unique
  prefix → token similarity (every typed word must appear). Ties are reported as ambiguous (tie-breaks
  prefer Growth over IDCW, Regular over Direct). `H.planBaseName` strips a whitelist of suffixes only.
- **Rationale:** Substitutions must stay visible; suffixes such as `(Inbound)` or `(Lock in)` mark
  different instruments.
- **Alternatives / supersedes:** Exact match only.
- **Consequences:** Never widen `planBaseName` to strip any parenthesis.
- **Source:** `OPERATING_MANUAL.md:627-641`; `site/index.html:2470-2479` (`planBaseName`), `:2527`
  (`resolveFundName`).

### Data model & taxonomy

#### D14 · Taxonomy filter uses the names chain, not `split("/")`
`Active` · 27-Aug-2026 (upstream `ac8bde2`) · **verified in code**
- **Context:** `REIT/InvIT` and `Value / Contra` contain "/", so splitting the tree path built filters
  that matched nothing.
- **Decision:** `TreeNode` passes a `names` array down the recursion; the slash path is only the React
  and expand/collapse key.
- **Alternatives / supersedes:** `path.split("/")`.
- **Source:** `OPERATING_MANUAL.md:178-188`; `site/index.html:5239-5243, 5286-5291` (the split at
  `:5547` is only a fallback).

#### D15 · SIF split into Equity SIF / Hybrid SIF
`Active` · 25-Aug-2026 (upstream `c2b9ad1`; the manual says 21-Aug) · **verified in code**
- **Context:** A SIF's strategy exists only in its scheme name.
- **Decision:** Two product classes, read from the name by `split_sif_add_mld.js`, which refuses to
  guess. The split lives in the array in `Centricity_SIF_Refresh.js`. The 12 legacy
  `product_class: "SIF"` rows in `index.html` stay unclassified so the sibling's delete filter still
  catches them. Scope goes only through `H.isHybridScheme` / `H.isEquitySIF`.
- **Alternatives / supersedes:** A single `SIF` class.
- **Consequences:** Now 16 Equity SIF / 14 Hybrid SIF (the manual's 15/13 is stale). The delete filter
  matches the three class names exactly plus a normalised-name match, not `/SIF$/` as the manual says.
- **Source:** `OPERATING_MANUAL.md:191-206`; `site/Centricity_SIF_Refresh.js:44-51`.

#### D16 · MLD is a Debt class; missing rating = Unrated
`Active` · 25-Aug-2026 (upstream `c2b9ad1`, `1260ce6`)
- **Decision:** MLD is a product class under Debt. `H.isSelfDescribingDebt` (Bonds + MLD) gates both the
  debt scope and the debt aggregator. MLD gets its own sector bucket; its tenure case precedes the
  asset-class branches; a missing rating means "Unrated".
- **Rationale:** Defaulting to "AAA & Equiv" would overstate credit quality.
- **Alternatives / supersedes:** The bond desk's AAA default.
- **Source:** `OPERATING_MANUAL.md:208-210, 271-276`.

#### D20 · Index Fund is a sub-category of Mutual Fund
`Active` · 25-Aug-2026 (upstream `b1ba035`) · **verified in code**
- **Context:** As a product class it was nested only in the tree (`H.displayPC`), not in tables,
  exports or the allocation sheet.
- **Decision:** `product_class: "Mutual Fund"`, `sub_category: "Index Fund"`, set in three places:
  `SHEET_MAP['Index']`, `H.fofUnderlyingName` (matches on `sub_category`) and `PC_ORDER`. Defensive
  `'Index Fund'` keys stay.
- **Alternatives / supersedes:** `product_class: "Index Fund"` with display-only nesting.
- **Consequences:** Miss one place and it half-reverts. Re-run `fold_index_funds.js` (idempotent) if a
  stray record reappears.
- **Source:** `OPERATING_MANUAL.md:278-296`; `site/index.html:3168`.

#### D21 · ETF stays a class; plural "Mutual Funds" is deliberate
`Active` · pre-existing
- **Decision:** ETF stays its own product class. `product_class: "Mutual Funds"` (plural) marks
  international feeder funds (asset class Global Funds).
- **Rationale:** Merging them breaks the Global Funds tab. Do not "fix" either (`docs/PRD.md` §0).
- **Source:** `OPERATING_MANUAL.md:298-305`.

#### D22 · Fold duplicate spellings; the Monitor's spelling wins
`Active` · 17-Sep-2026 (upstream `1ce60e9`)
- **Context:** Five funds sat in MASTER twice under two spellings with different returns, which
  `rename_schemes.js` cannot detect.
- **Decision:** `fold_duplicate_names.js` keeps the MF Monitor's spelling, moves only house/static
  fields, re-keys the IRR band and `DIRECT_PERF` overlay, and stamps `prev_name`. Never "prettify" a
  name the Monitor does not use.
- **Rationale:** The next bake re-creates whatever spelling the Monitor quotes.
- **Alternatives / supersedes:** Closes the manual's open item 8.
- **Consequences:** Keep 0 duplicate names; the CI gate checks it (D63).
- **Source:** `OPERATING_MANUAL.md:307-350`.

#### D24 · GIFT City edits also go into the June sibling
`Active` · 20-Aug-2026 (upstream `d55acea`)
- **Context:** Sibling #3 replaces the whole GIFT City bucket with its own `NEW_GIFT` list on every load.
- **Decision:** Every GIFT City add or edit is also written to `Centricity_June_Refresh.js`;
  `add_reckoner_funds.js` writes both.
- **Rationale:** A fund added only to the embedded block disappears in the browser.
- **Consequences:** The tell is a Select key that stops resolving (`verify_page.js` prints it). D2
  would remove this rule.
- **Source:** `OPERATING_MANUAL.md:386-395`.

#### D46 · Rename before every bake; identity = inception + AMC
`Active (amended by D73: exact calendar day; D79: prev_names history)` · 17-Sep-2026 (upstream `1ce60e9`; Aug-2026 cycle)
- **Context:** SEBI's name standardisation renamed 217 schemes; baking without renaming would have added
  about 215 duplicate funds.
- **Decision:** `rename_schemes.js` runs first. It matches in three tiers (normalised name → inception +
  AMC → AMC + category 1-to-1), reports ambiguity, re-keys every name-keyed store including the IRR map
  in the IRR sibling, stamps `prev_name`, and does not execute the siblings.
- **Rationale:** Names are not stable identities.
- **Alternatives / supersedes:** Name as identity.
- **Consequences:** `H.buildFundIndex`, `merge_reckoner.js` and `merge_risk_matrix.js` consult `prev_name`.
- **Source:** `OPERATING_MANUAL.md:737-781`; `docs/PRD.md` §12.

#### D89 - Direct equity returns are calculated from a public price source (Google Finance or the NSE website)
`Active` - 9-Nov-2026 (chat with MOD-02) - **owner decision**
- **Context:** The owner's October task list (9-Nov-2026 07:19 UTC) asked for an in-house way to calculate the
  Direct Equity returns, based on the owner's price-to-return calculator workbook, as on the same last date as the
  mutual funds. That workbook reads prices through Excel's stock history function. MOD-02 recorded that no tool of
  this project can call it; **that was wrong (corrected 4-Dec-2026): a script can, through a new Excel instance (the tool waits on
  the branch `data/2026-11-shares`, D125)**. Until now the returns came from a file supplied from outside
  (input 7 of `docs/INPUT_FILES.md`). MOD-02 asked for an export of the prices, or approval of a public source.
- **Decision:** The owner replied (9-Nov-2026 08:07 UTC): "Public source is approved; take it from Google Finance
  or NSE Website". The returns are to be calculated "as on the same last date as the mutual funds" (the owner's
  words of 07:19 UTC).
- **Rationale:** the owner's reply; MOD-02 adds no reading of its own.
- **Alternatives / supersedes:** An export of the prices from the owner: offered, not chosen. Replaces, for the tool
  to be built, the externally supplied returns file (input 7) (INFERRED).
- **Consequences (INFERRED, MOD-02's reading):** the task that builds the returns tool names one source per run and
  records it in the update log; uses the same NAV date as the mutual funds (the close of that day, and of the same
  calendar day one, three and five years back, or the last trading day before it); adjusts prices for splits and
  bonus issues; is checked against a sample of the owner's calculator before the first apply; and records the
  terms of use of the chosen source as a risk (both sites limit automated downloads). Its output feeds
  `merge_direct_equity_returns.js`. Until the tool exists an absent returns file is not a stop (D61): the Direct
  Equity returns keep their last values.
- **Source:** the owner's chat answers of 9-Nov-2026 07:19 UTC and 08:07 UTC (MOD-02). The wording is MOD-02's
  summary; the owner confirms it (DECISION_LOG section 1.5 step 2).

#### D90 - Product updates: existing products stay, additions are added, a bond is replaced by the same ISIN or an exactly similar product, the two bond lists become one (reading INFERRED), GIFT City expected-IRR ranges stay
`Active` - 9-Nov-2026 (chat with MOD-02) - **owner decision**
- **Context:** The owner's October task list (9-Nov-2026 07:19 UTC) asked to update the products from the Monthly
  Investment Reckoner and the GIFT City products from the offshore options deck, and a bond file in a new layout
  (ISIN, YTM, residual tenure) arrived. MOD-02 asked whether the bond file replaces the Bond List, which desk
  (Invictus or OneDigital) it is for, and whether the offshore deck's missing expected-IRR ranges would be supplied
  or the existing ones stay.
- **Decision:** The owner replied (9-Nov-2026 08:07 UTC), about the GIFT City ranges: "Existing ones Stay"; about
  the bond file: "All the existing products stay; additional ones will be added; For Bonds; replace the bonds which
  has the same ISINs or are exactly similar products"; and, asked which desk the new bond file is for (about 09:12
  UTC): "Merge the two list together as just one Bond List".
- **Rationale:** the owner's reply; MOD-02 adds no reading of its own.
- **Alternatives / supersedes:** The bond file replacing the Bond List: not chosen. Supplying new GIFT City ranges:
  not chosen. Two separate desk bond lists: not kept (INFERRED reading of the last quote; see Consequences).
- **Consequences (INFERRED, MOD-02's reading):** the owner did not define "exactly similar": the contract of the
  tool that merges the bonds fixes a rule, lists every replacement and every ambiguous pair, and asks the owner
  before it is applied; nothing is guessed (CLAUDE.md rule 5). A GIFT City product that is new has no existing
  range: the contract reports it and the owner decides. MOD-02 reads "the two list" as the Invictus and OneDigital
  bond lists: one Bond List for both desks, with the bonds of the new file added by the rule above; whether the page
  filters bonds by desk is for that contract to find; how the single yield (YTM) of the new file becomes the
  expected-return range is still open.
- **Source:** the owner's chat answers of 9-Nov-2026 07:19, 08:07 and about 09:12 UTC (MOD-02). The wording is
  MOD-02's summary; the owner confirms it (DECISION_LOG section 1.5 step 2).

#### D91 - Performance is labelled with the calendar month-end although the NAV date is the last working day before it
`Active` - 9-Nov-2026 (chat with MOD-02) - **owner decision**
- **Context:** In the owner's October task list (9-Nov-2026 07:19 UTC) the owner asked for the notes to read
  "Performance as on 31st October" although the performance shown is as on the last working day, "because when it
  goes to client they will not remember the last working day". The month ended on a Saturday (31-Oct-2026). The
  owner wrote that the last working day was 29-Oct; MOD-02's check on 9-Nov-2026 found that the Direct monitor
  exported "as on 31-Oct-2026" carries 30-Oct NAVs.
- **Decision:** The label reads the calendar month-end ("Performance as on 31st October"); the figures are as on
  the last working day on or before it. The same task list asks for the SIF performance under the same rule
  ("Update the performance for SIFs - Regular Code; The last working day last month was October 29th so it shows
  performance as on that date. However in the notes you can write Performance as on 31st October") and for the
  Direct Equity returns "as on the same last date as the mutual funds".
- **Rationale:** the owner's own words: clients "will not remember the last working day" and "we have to keep them
  and ease of readability and usability in mind before any task".
- **Alternatives / supersedes:** Labelling the true NAV date: not chosen. KNOWN_ISSUES B1 (PMS data dated under a
  later label) is a separate case and is not changed.
- **Consequences (INFERRED, MOD-02's reading):** the update log records the true NAV date of each input and how it
  was checked (a monitor's "As on" date is the export setting, not its NAV date: the Direct file "as on 31-Oct-2026"
  carries 30-Oct NAVs; and a Regular file "as on 2-Nov-2026" carried 2-Nov NAVs, not 30-Oct as first believed, which
  is why inputs on different NAV dates must be told apart by the check); a
  refresh whose performance inputs (the Regular, Direct and SIF monitors) carry different NAV dates stops and asks
  the owner; an absent input is still not a stop (D61); the stop list of `docs/MONTHLY_UPDATE_PROCESS.md` takes this
  line in the register sweep.
- **Source:** the owner's chat message of 9-Nov-2026 07:19 UTC (the October task list; MOD-02). The wording is
  MOD-02's summary; the owner confirms it (DECISION_LOG section 1.5 step 2).

#### D94 - Returns for periods longer than a fund's life are cleared (the 13 JioBlackRock Regular records and very young funds)
`Active` - 9-Nov-2026 (chat with MOD-02) - **owner decision**
- **Context:** Twelve JioBlackRock "Regular" plans that started in August 2026 show 3-month, 6-month and 1-year
  returns copied from the older "Direct" plan, for periods before the Regular plan existed; a thirteenth, the G-Sec
  fund, is held at older values (D81); one ETF launched on 15-Sep-2026 shows an annualised since-inception return of
  297,765%. That conflicts with CLAUDE.md rule 6 (no fabricated data in client-facing output). See
  `docs/project-control/DECISION_LOG.md` DEC-OPEN-07 (section 1.6) and `docs/KNOWN_ISSUES.md` C20, C16 and C43.
- **Decision:** The owner chose the button "Yes, clear them" (the other button was "Keep and label"; 9-Nov-2026
  11:38 UTC, MOD-02 chat) in answer to the question "Clear returns shown for periods before these funds existed?".
  That is option (a) of DEC-OPEN-07. MOD-02's text beside the question described it as: show "-" for every return
  period longer than the fund's life; release the held G-Sec record in the same change; and add a limit in the
  monthly bake so that a very young fund cannot show an absurd annualised figure. The click is read as covering the
  monthly-bake limit for very young funds too (INFERRED: the question line named only "these funds").
- **Rationale:** MOD-02's reading, not stated by the owner: the screen, Excel and deck then quote no return for a
  period the fund did not exist (INFERRED).
- **Alternatives / supersedes:** Keeping the values and labelling them as taken from the Direct plan: not chosen.
  This is the C20 decision that D81 waits for: the held G-Sec record is released in the same change.
- **Consequences (INFERRED, MOD-02's reading):** TASK-023 (the 13 records, including the held G-Sec record: one reviewed data
  PR, written through `tools/lib/blocklib.js`, with `financial-data-reviewer` sign-off) and TASK-067 (a
  since-inception bound in the MF bake) become PLANNED and ship before or with the October bake; some cells show "-"
  for new funds; proposal totals that include these funds can change; `docs/KNOWN_ISSUES.md` C20, C16 and C43 are
  updated in the register sweep.
- **Source:** `docs/project-control/DECISION_LOG.md` DEC-OPEN-07 (section 1.6); the owner's chat answer of 9-Nov-2026
  11:38 UTC (MOD-02). The wording is MOD-02's summary of the owner's button answer; the owner confirms it
  (DECISION_LOG section 1.5 step 2).

#### D95 - PMS and AIF performance can be taken from the Monthly Investment Reckoner (the owner's instruction)
`Active` - 9-Nov-2026 (chat with MOD-02) - **owner decision**
- **Context:** No `PMS_Scheme_Performance` file was transferred; the PMS returns on the page are 31-Jul-2026 data under
  a "31st August 2026" label (KNOWN_ISSUES B1). DEC-OPEN-04 asked whether to relabel at once or to wait for the
  desk's PMS files.
- **Decision:** In the owner's October task list (9-Nov-2026 07:19 UTC) the owner wrote: "The PMS and AIF performance
  can be taken from Monthly Investment Reckoner File."
- **Rationale:** the owner's instruction; MOD-02 adds no reading of its own to it.
- **Alternatives / supersedes:** Waiting for the desk's PMS files (DESK-01): not chosen (INFERRED from the
  instruction). The source assumed by D54 (the vendor `PMS_Scheme_Performance` file) and by the pins of D75 changes,
  for the tool to be built; D54 and D75 stay Active until that tool exists (INFERRED).
- **Consequences (INFERRED, MOD-02's reading):** the PMS performance is replaced from the Reckoner deck, as on the
  deck's own date, by a tool that does not exist yet (`merge_pms_performance.js` reads a vendor file that is not
  coming); the PMS label changes together with the data, which is option (b) of DEC-OPEN-04 with the Reckoner as the
  source; DEC-OPEN-04 stays open until the first Reckoner-fed PMS update closes KNOWN_ISSUES B1 and folds TASK-025
  into it; the AIF grid is already read by `merge_aif_performance.js`.
- **Source:** the owner's chat message of 9-Nov-2026 07:19 UTC (MOD-02). The wording is MOD-02's summary; the owner
  confirms it (DECISION_LOG section 1.5 step 2).

#### D96 - The eight scheme renames are confirmed
`Active` - 9-Nov-2026 (chat with MOD-02) - **owner decision**
- **Context:** The monthly rename tool found eight likely renames in the Sep and Aug monitors (same launch date and fund
  house) that it used to miss; they were not applied, so the old records keep old figures
  (`docs/project-control/DECISION_LOG.md` DEC-OPEN-08, section 1.6; `docs/KNOWN_ISSUES.md` A6). The pairs: (1) HDFC
  Retirement Savings Fund-Hybrid-Debt Plan-Reg(G) to HDFC Retirement Fund-Hybrid-Debt Plan-Reg(G); (2) to (5) four
  Kotak overseas funds of funds (Global Emerging Market; Global Innovation; International REIT; Quality), "Omni" to
  "Active" in the name; (6) and (7) two Axis funds of funds (Income Plus Arbitrage; Multi-Asset), "Active" to "Omni";
  (8) Motilal Oswal Asset Allocation Passive FoF-Aggressive-Reg(G) to Motilal Oswal Multi Asset Passive FoF-Reg(G).
- **Decision:** The owner chose the button "Confirm all 8" (the other button was "Confirm 7, hold 1"; 9-Nov-2026
  12:01 UTC, MOD-02 chat) in answer to the question "Confirm the 7 clear scheme renames and hold the Motilal Oswal
  one?". All eight renames are confirmed.
- **Rationale:** the owner's choice. MOD-02's text beside the question recommended holding the eighth pair (the name
  changes more than a rename usually does; the records file the fund as an equity ETF while the monitor lists it on a
  Hybrid sheet; its Conservative sister plan kept its name; no AMC notice was found); the owner confirmed it
  nonetheless.
- **Alternatives / supersedes:** Confirming seven and holding the Motilal Oswal pair (MOD-02's recommendation): not
  chosen.
- **Consequences (INFERRED, MOD-02's reading):** TASK-024 becomes PLANNED inside TASK-021 step 1; the apply step
  re-checks all eight pairs against the dry-run output of that day, the eighth first, and stops and asks the owner if
  any pair differs from the list above; the confirmed renames get current figures in the next bake (earlier names are
  kept in `prev_name` / `prev_names`, D79); `docs/KNOWN_ISSUES.md` A6 is updated in the register sweep.
- **Source:** `docs/project-control/DECISION_LOG.md` DEC-OPEN-08 (section 1.6); the owner's chat answer of 9-Nov-2026
  12:01 UTC (MOD-02). The wording is MOD-02's summary of the owner's button answer; the owner confirms it
  (DECISION_LOG section 1.5 step 2).

#### D99 - October Regular and SIF performance uses the owner's files exported on 2-Nov-2026 (NAV date 2-Nov), labelled "31st October 2026"
`Active` - 18-Nov-2026 (chat with MOD-03) - **owner decision**
- **Context:** D91 labels performance with the calendar month-end and stops a refresh whose inputs carry different NAV
  dates. The Regular and SIF monitors the owner supplied for October were exported "as on 2-Nov-2026" and carry 2-Nov
  NAVs (`docs/KNOWN_ISSUES.md` B10: month-to-date equals 1 Day on 2,296 of 2,505 Regular rows; the 30-Oct move implied
  by the 29-Oct and 2-Nov Regular files equals the Direct file's 1 Day for 512 of 520 schemes); the Direct monitor
  carries 30-Oct NAVs. A re-export as on 31-Oct-2026 was asked on 9-Nov and 17-Nov-2026.
- **Decision:** The owner wrote on 18-Nov-2026: "Keep the Regular and SIF same as shared earlier. Update the date to
  31st October". MOD-03's reading (INFERRED): "shared earlier" means the files the owner told MOD-02 to use on
  9-Nov-2026 ("Use these files"), `Daily MF monitor_2 November 2026.xlsx` and `SIF Monitor_(2-November-26).xlsx`
  (now in `monthly-updates/2026-10_Oct-2026/_superseded/wrong_nav_date_2026-11-09/`), not the 29-Oct files.
- **Rationale:** the owner's choice; no re-export.
- **Alternatives / supersedes:** a re-export as on 31-Oct-2026 (MOD-03's recommendation): not chosen. For the October
  2026 cycle only, the owner waives D91's stop on mixed NAV dates for these two files; D91 stays for later months.
- **Consequences:** the October run takes the two files back from `_superseded/` into the October folder. On the
  page, in Excel and in the deck, Regular and SIF figures carry 2-Nov NAVs (one more trading day than the label) and
  Direct figures 30-Oct NAVs, all under "31st October 2026"; the update log and `docs/PROJECT_STATE.md` record the true
  NAV dates. B10 stays open as a process rule: a later deviation needs its own owner decision.
- **Source:** the owner's chat message of 18-Nov-2026 (MOD-03 chat), sent with nine files (copied to `monthly-updates/00_INBOX/`, manifest in the October month folder's `_review/`). The wording is MOD-03's summary; the owner confirms it (DECISION_LOG section 1.5 step 2).

#### D100 - October analytics as on 31-Oct-2026 replace the 30-Sep analytics
`Active` - 18-Nov-2026 (chat with MOD-03) - **owner decision**
- **Context:** The look-through analytics on the page are as on 30-Sep-2026, and the October bake needs an `Analytics/`
  folder (OPS-01's bake dry run of 9-Nov-2026 exited 2 without one); MOD-02 planned to reuse the September workbooks.
- **Decision:** The owner wrote on 18-Nov-2026: "I am also attaching analytics as on October; update that as well",
  with `Debt Analytics_31stOct26.xlsx`, `Equity Analytics_31stOct26.xlsx` and `Hybrid Analytics_31stoct26.xlsx`.
- **Rationale:** the owner's instruction; the workbooks have the September layout (VERIFIED: same sheet and header row)
  and new values. They carry no date inside (the date is in the file name only).
- **Alternatives / supersedes:** reusing the 30-Sep workbooks: no longer needed.
- **Consequences:** the October bake uses the three workbooks (filed under the October folder's `Analytics/`) with the
  analytics label "31st October 2026"; the 30-Sep analytics are replaced in the same run.
- **Source:** the owner's chat message of 18-Nov-2026 (MOD-03 chat), sent with nine files (copied to `monthly-updates/00_INBOX/`, manifest in the October month folder's `_review/`).

#### D103 - A fund younger than one year loses its since-inception figure only beyond +-300%
`Active` - 18-Nov-2026 (chat with MOD-03) - **owner decision**
- **Context:** D94 clears returns for periods longer than a fund's life and asked for a limit on absurd annualised
  since-inception figures of very young funds (KNOWN_ISSUES C43: 297,765% on a two-week-old ETF). NB-04's analysis
  (TASK-067, 18-Nov-2026, September inputs) gave two rules: blank `si` for every fund younger than one year (252
  records), or blank it only beyond +-300% (1 record today; figures such as 107% and -69% stay).
- **Decision:** The owner chose the button "Only clear extremes" (the other button was "Blank under 1 year", MOD-03's
  recommendation; 18-Nov-2026, MOD-03 chat) in answer to "For funds under one year old, how should the
  since-inception return be handled?".
- **Rationale:** the owner's choice; keeps the young funds' figures except the impossible ones.
- **Alternatives / supersedes:** blank under one year: not chosen. Refines D94 (the period-clearing part of D94 is
  unchanged).
- **Consequences:** the MF bake (TASK-067, NB-04) clears `si` beyond +-300% (3.0 as a decimal) for funds younger than
  one year, in MASTER and in DIRECT_PERF, and clears every return period longer than the fund's life; the rehearsal
  differs only in the 13 JioBlackRock records and the C43 ETF. Reversible by a tool change and a re-bake.
- **Source:** the owner's chat answer of 18-Nov-2026 (MOD-03). The wording is MOD-03's summary; the owner confirms it.

#### D106 - October MF cycle: five funds added by hand, no expected range for the new funds yet, the JioBlackRock expected figures, two unusual figures kept
`Active` - 19-Nov-2026 (chat with MOD-03) - **owner decision**
- **Context:** OPS-02's rehearsal of the October MF bake (TASK-021 part B, 19-Nov-2026) found five new funds on Monitor
  sheets the bake refreshes but never adds (D80: added by hand with the owner), one new fund the bake adds itself with
  no band (Lakshya Overnight Fund), three JioBlackRock debt records whose copied 1-year return the young-fund rule clears
  (D94, D103), and two since-inception figures that look unusual. The Guardian pre-check asked for the owner's explicit
  decision on the hand-adds (D105 had covered them only by inference).
- **Decision:** The owner chose the button "Approve all" (the other button was "I'll answer each"; 19-Nov-2026, MOD-03
  chat) in answer to "Approve the October fund performance points as recommended?". So approved:
  1. Add by hand (a stub record whose figures the bake fills from the Monitor by exact name; no figure typed):
     SBI CRISIL - IBX SDL Index - June 2034 Index Fund-Reg(G) and Tata CRISIL-IBX Financial Services 3-6 Months Debt
     Index Fund-Reg(G) as Debt / ETF / Debt ETF; ICICI Pru Dynamic Asset Allocation Passive FOF(G), Nippon India Income
     Plus Arbitrage Omni FOF-Reg(G) and Quant Income Plus Arbitrage Active FoF-Reg(G) as Hybrid / Mutual Fund / Hybrid
     Other.
  2. No expected-return range for now for these five and for Lakshya Overnight Fund-Reg(G): their 1Y/3Y/5Y show "-"
     until the owner gives ranges (a range then goes into `var IRR` in the IRR sibling).
  3. The ICICI fund's exit load is typed from the Monitor's own remark: "NIL upto 30% of units and 1% for remaining
     units on or before 12M, NIL after 12M".
  4. JioBlackRock Overnight, Liquid and Money Market (Regular) show their band mid-point marked "*" at 1Y (5.13%*,
     5.50%*, 6.50%*) instead of the copied 1-year return (Gate B condition G4 of TASK-067).
  5. The since-inception figures of the JioBlackRock Nifty 8-13 yr G-Sec Index Fund (-9.31% after 11 weeks; the C16
     record is released) and ICICI Pru Dynamic Asset Allocation Passive FOF (-12.66% after 7 weeks) are kept as the
     Monitor gives them.
- **Rationale:** the owner accepted MOD-03's recommendations.
- **Alternatives / supersedes:** answering point by point; ranges by peer group: not chosen. Makes D105's inferred
  coverage of the hand-adds explicit.
- **Consequences:** OPS-02 runs the October MF cycle (TASK-021 part B, TASK-023) under its contract: MASTER effective
  7,686 -> 7,692; performance and SIF "31st October 2026"; High risk, the owner's yes on the final summary before the
  merge. KNOWN_ISSUES records the funds without a range.
- **Source:** the owner's chat answer of 19-Nov-2026 (MOD-03). The wording is MOD-03's summary; the owner confirms it.

#### D109 - "Other Funds Analytics" as on 31-Oct-2026: refresh only the existing hybrid entries
`Active` - 21-Nov-2026 (chat with MOD-03) - **owner decision**
- **Context:** the owner sent "Other Funds Analytics.xlsx" (an ACE MF portfolio export of 345 schemes, October 2026
  holdings) and asked for the analytics of those funds as on 31-Oct-2026. OPS-02's read-only dry runs found that only
  41 existing HYBRID_ANALYTICS entries would change: 23 visible funds (Solution Oriented: children's and retirement
  funds that still showed September holdings under the 31-Oct label) and 18 keys not in MASTER. The 40 debt entries
  were already current; 145 gold, silver and international funds are outside the look-through by design; most FoFs
  hold only fund units ("Others 100%"). MOD-03 put five points with a recommendation each.
- **Decision:** the owner chose the button "Approve all" (the other button was "I'll answer each"; 21-Nov-2026, MOD-03
  chat). So approved:
  1. Refresh only the existing hybrid entries from a hybrid-only re-cut of the workbook (23 visible funds and the 18
     keys not in MASTER; nothing added); the debt part is not run (no change).
  2. No analytics entries for gold, silver and international funds or for FoFs.
  3. The retirement plans the dashboard does not carry are not added in this run (no universe change).
  4. The two Hang Seng equity ETFs filed as Debt (KNOWN_ISSUES C21) are reclassified in a separate change.
  5. The FoF-to-underlying matcher (`H.fofUnderlyingName`) that resolves several FoFs to unrelated funds is logged
     (KNOWN_ISSUES C72) and fixed separately.
- **Rationale:** the owner accepted MOD-03's recommendations.
- **Alternatives / supersedes:** answering point by point; adding the classes with no entry today: not chosen.
  Extends D100.
- **Consequences:** OPS-02 runs the refresh on branch `data/2026-10-3` (High risk: contract, Guardian pre-check, Gate
  B, the owner's yes before the merge). `DATA_DATES.analytics` stays "31st October 2026". The 23 funds are absent from
  the monthly Hybrid Analytics workbook, so they go stale again next month unless the desk's export includes them or
  this step repeats.
- **Source:** the owner's chat answer of 21-Nov-2026 (MOD-03). The wording is MOD-03's summary; the owner confirms it.

#### D110 - Follow-up fixes (C70, C71, the Alchemy band, C21, C72, C74, C73), as recommended
`Active` - 22-Nov-2026 (chat with MOD-03) - **owner decision**
- **Context:** the reviews of the November Reckoner run and the Other Funds Analytics refresh left data and code items
  that predate them. OPS-02's read-only preparation (rehearsed on copies, reviewed by the architect and the financial
  reviewer) proposed three bundles; MOD-03 put six points with a recommendation each.
- **Decision:** the owner chose the button "Approve all" (the other button was "I'll answer each"; 22-Nov-2026, MOD-03
  chat). So approved:
  1. C70: Alchemy Long Term Ventures Fund's `aum` (630) and market-cap split, left from its removed AIF row, are
     cleared (the AUM then shows "-").
  2. C71: the stored r1y/r3y/r5y of 12 AIFs (an older band's mid-point, outside the band the page applies) are nulled
     under D105, so the page shows the current IRR band's mid-point with "*" (e.g. InCred Growth Partners II 27.5%* ->
     23.5%* within 22-25%). No reported return is lost.
  3. Alchemy Long Term Ventures Fund's expected range is 17-19% (the current IRR file and the IRR sibling; the page
     already shows 18%*). The 20-22% in MASTER and the Terms sibling is an older edition; the Terms sibling's stale
     ranges (17 funds) are fixed as a separate item.
  4. C21: the two Hang Seng equity ETFs and the Hang Seng TECH ETF FoF move to Global Funds / Mutual Funds /
     International, like their peers (they then count as equity in the net allocation).
  5. C72 and C74 (code, by a separate EX chat): FoF-to-underlying matching becomes strict, with a short list of
     owner-approved pins; cash, TREPS and other non-stock rows leave the equity top-20 stock list (percent shares
     unchanged).
  6. C73: the rule for arbitrage and equity-savings funds (hedged equity) is decided first; then a "Cash & Others"
     bucket is added, with a sample deck for the owner.
- **Rationale:** the owner accepted MOD-03's recommendations.
- **Alternatives / supersedes:** answering point by point; one combined PR: not chosen. Extends D105 and D108.
- **Consequences:** bundle 1 (points 1, 2, 4; 50 MASTER fields) by OPS-02 on `data/2026-11-cleanup`, before the
  November MF bake; bundle 2 (point 5) by EX-02 after bundle 1 merges; bundle 3 (point 6) later. Each is High risk:
  contract, Guardian pre-check, Gate B and the owner's yes before the merge.
- **Source:** the owner's chat answer of 22-Nov-2026 (MOD-03). The wording is MOD-03's summary; the owner confirms it.

#### D111 - Look-through code fixes (bundle 2: C72, C74): owner pins and the non-stock rule
`Active` - 23-Nov-2026 (chat with MOD-03) - **owner decision**
- **Context:** D110 point 5 approved strict FoF matching with a short list of owner pins and the removal of non-stock
  rows from the equity top-20. EX-02's read-only preparation (TASK-086; simulation, prototype, new tests; a financial
  review found the pins correct) left five points; MOD-03 put them with a recommendation each.
- **Decision:** the owner chose "Approve all" (23-Nov-2026), then answered the open point on liquid funds with "No,
  money-market only". So approved:
  1. Five pins (`H.FOF_UNDERLYING`, D75): BHARAT Bond FOF April 2030 and April 2031 and BHARAT Bond ETF FOF April 2032
     and April 2033, each to the BHARAT Bond ETF of the same year; ICICI Pru Bharat 22 FOF to Bharat 22 ETF.
  2. Name matching splits letters from digits ("Nifty200" = "Nifty 200").
  3. Non-stock rows (option (b)): the Overlap set (`_CASH_RE`, `_NONSTOCK_RE`, `_DERIV_RE`) plus "Others", "Other
     Derivaties", state SDLs and money-market fund units. Liquid-fund units are NOT removed (owner: money-market only).
     Percent shares are unchanged; the Overlap Matrix moves slightly (counts in the TASK-086 contract).
  4. A "Not included" note on the equity slide and Excel sheet 9 is a separate item, with a sample deck for the owner
     first; it is not part of bundle 2.
  5. FoFs that hold several funds show no look-through rather than a wrong single-fund look-through.
- **Rationale:** the owner accepted MOD-03's recommendations, except liquid-fund units.
- **Alternatives / supersedes:** option (a) (the Overlap set only); liquid-fund units removed too: not chosen. Extends
  D110 point 5 and D75.
- **Consequences:** EX-02 implements TASK-086 on `fix/lookthrough-fof-nonstock` (High risk: contract, Guardian
  pre-check, Gate B, the owner's yes before the merge). The pins are keyed by MASTER name: a rename of a pin key or
  target needs a pin update (owner, code PR), which makes that monthly refresh non-routine; documented in the
  OPERATING_MANUAL, the monthly-update skill and KNOWN_ISSUES.
- **Source:** the owner's chat answers of 23-Nov-2026 (MOD-03). The wording is MOD-03's summary; the owner confirms it.

#### D112 - Include every new fund; the "Others" label; never blank for PMS/AIF/SIF; peer ranges
`Active` - 23-Nov-2026 (chat with MOD-03) - **owner decision**
- **Context:** the owner reported three issues (23-Nov-2026): Tata Titanium Active Asset Allocator missing although in
  the Investment Reckoner; a higher "Others" share in the equity analytics; 3Y/5Y figures where a fund has none.
  MOD-03's read-only investigation (each finding re-checked) found: SIFs never come from the Reckoner and the October
  SIF bake skipped 5 unmatched SIF Monitor rows without naming them; the market-cap "Others" bucket holds cash, TREPS,
  net current assets, REITs/InvITs, foreign and unlisted shares, and several funds held more cash in October; missing
  PMS/AIF horizons show the band mid-point (D105) on screen and in the deck but not in the Excel export or the
  Section 4 Proposal total.
- **Decision (the owner's words, 23-Nov-2026, and answers to MOD-03's four questions):**
  1. "Make sure to include all the new entries from Investment Reckoner, SIF Monitor, MF Monitor. Whenever a new fund
     is there which is not part of the existing list in the dashboard, it should be included rather than being
     discarded." Tata Titanium Active Asset Allocator is added as a Hybrid SIF with the range 9-11% (like the other
     three Active Asset Allocator SIFs). This changes D80 (refresh-only Monitor sheets never create records) and the
     SIF Monitor merge, which skipped unmatched rows.
  2. The equity market-cap "Others" bucket is renamed "Others (cash, unlisted, foreign, REITs)" on screen, in Excel and
     in the deck. No separate cash bar.
  3. "Never leave it blank; always include average of the expected ranges", for PMS, AIF and SIF: every surface
     (screen, the Section 4 and Live Output totals, the Excel export, the deck) shows the band mid-point marked "*"
     where a 1Y/3Y/5Y figure is missing. Young mutual funds keep D94's blanks.
  4. A fund with no expected range gets one from its category peers: OPS-02 proposes the list, the owner approves it.
  5. PR #70 (TASK-086): the strict matcher's weakness with short numeric tokens, found at Gate B, is fixed before the
     merge ("Fix it first").
- **Rationale:** the owner's product choices.
- **Alternatives / supersedes:** keeping D80's refresh-only rule; a separate cash bar; blank horizons for young PMS/AIF
  (D94 extended); asking the desk for every missing range: not chosen. Changes D80; extends D105 and D106 point 2.
- **Consequences:** OPS-02 prepares the data adds (the SIF list, MF and Reckoner funds not yet on the dashboard, the
  peer ranges) and the tool and process change; EX-02 does the label and the never-blank consistency as separate PRs
  after PR #70. Each is a claimed change with its own review and the owner's yes before the merge.
- **Source:** the owner's chat messages of 23-Nov-2026 (MOD-03). The wording is MOD-03's summary; the owner confirms it.

#### D113 - The D112 new-fund lists (bundle B1), as recommended
`Active` - 23-Nov-2026 (chat with MOD-03) - **owner decision**
- **Context:** under D112 OPS-02 listed every fund in the November Reckoner, the 2-Nov SIF Monitor and the 2-Nov / 30-Oct
  MF Monitors that is not on the dashboard, and every record without an expected range, with a recommendation each.
- **Decision:** the owner chose "Approve all" (23-Nov-2026) and then answered one revised point. So approved:
  1. Tata Titanium Active Asset Allocator Long-Short Fund (the deck's full name; Reckoner slide 94; not in the 2-Nov SIF
     Monitor) joins `var SIF` in the SIF sibling as a Hybrid SIF with the range 9-11%.
  2. The SIF Monitor has no new fund: its 30 funds match the 30 records (the October "5 unmatched" were category
     headings).
  3. 22 new MF launches the October bake did not create (no numeric AUM) are added as stubs (name as the Monitor spells
     it, class, inception, fund manager, exit load; returns, AUM and m-cap null until the next bake fills them, as D106
     did); HDFC FTSE India Equity ETF is filed as an Index Fund. JioBlackRock Income Plus Arbitrage Omni FOF is Hybrid
     Other. HDFC Nifty LargeMidcap250 Plus 8-13 yr G-Sec 70:30 Index Fund is Hybrid / Mutual Fund / Equity Savings with
     9-11%, like its Edelweiss 70:30 twin (the owner's second answer, which replaces the first proposal, Equity / Index
     Fund 11-13%). The 9 segregated portfolios stay out.
  4. Seven Reckoner instruments are added with peer classes and bands: Maverick Simulation Solutions and PharmEasy
     (unlisted equity), Vivriti Diversified Bond Fund III (12.5-13.5%, the median of 10 Debt AIF peer bands), ICICI
     Prudential PIPE Fund (a Cat III AIF, D104; separate from the ICICI Pru PIPE Strategy PMS), PROMAFT, and two GIFT
     City funds named by the convention: JioBlackRock Advantage World Equity Fund (Outbound) and Aditya Birla Emerging
     Market Equity Fund (Outbound), written to the June sibling's `NEW_GIFT` and to MASTER; their AUM stays null (the deck
     gives only the master fund's AUM).
  5. 101 MF/ETF records without a range get the most common band of their class and sub-category peers (equal to the
     median in every row), with OPS-02's hand exceptions; the two segregated UTI portfolios stay without a band.
  6. Separately (a later tools bundle): on the refresh-only Monitor sheets a new fund is created when a name rule gives
     its class; any other is listed for the owner, never dropped (changes D80).
- **Rationale:** the owner accepted the recommendations; for HDFC 70:30 the exact twin on the dashboard decides.
- **Alternatives / supersedes:** typing October figures for the MF launches by hand (no: the bake fills them).
  Implements D112 points 1 and 4.
- **Consequences:** OPS-02 runs TASK-088 on `data/2026-11-d112-adds` (High risk: contract v2, Guardian pre-check,
  Gate B, the owner's yes before the merge). Effective MASTER 7,692 -> 7,723; `var SIF` 30 -> 31; `NEW_GIFT` 58 -> 60.
  KNOWN_ISSUES C89 (class questions: the 1D Rate Liquid ETF, the Mirae 75:25 and 50:50 funds) and C90 (the latent
  heading-row substring match in parseSif; the Titanium name watch).
- **Source:** the owner's chat answers of 23-Nov-2026 (MOD-03). The wording is MOD-03's summary; the owner confirms it.

#### D114 - One expected-figure rule on every proposal surface (TASK-087)
`Active` - 23-Nov-2026 (chat with MOD-03) - **owner decision**
- **Context:** EX-02's preparation of TASK-087 (D112 points 2 and 3) found that young mutual funds already show the
  starred band mid-point on screen and in the deck for periods D94 clears (H.effectiveReturn fills a missing period at
  display time; about 986 MF/ETF records), while the Excel proposal sheet and the Live Output total leave them out (C59).
  So D112's "young mutual funds keep D94's blanks" rested on a wrong premise. MOD-03 put four questions.
- **Decision:** the owner chose the recommended answer to each (23-Nov-2026):
  1. One rule everywhere: a missing 1Y/3Y/5Y shows the band mid-point marked "*" for every fund with a band, young
     mutual funds included, on screen, in the Section 4 and Live Output totals, in the Excel proposal sheet and in the
     deck. This revises D112 point 3.
  2. The fund performance tables (the Performance Sheet, Excel sheets 3-8, the deck's Fund Performance slides) keep
     "-": they show published figures only.
  3. Only the equity look-through "Others" bar is renamed "Others (cash, unlisted, foreign, REITs)"; the fund-level
     market-cap "Others" column stays.
  4. The star in the Live Output and Section 4 rows follows the deck's rule (`H.isExpectedReturn`), including stored
     bond yields, FD rates and stored AIF mid-points.
- **Rationale:** one consistent rule across the screen, the totals, Excel and the deck.
- **Alternatives / supersedes:** blank young MFs everywhere (changes 986 funds' figures); Excel alone blank: not
  chosen. Revises D112 point 3.
- **Consequences:** EX-02 implements TASK-087 (closes C59 for the 1Y/3Y/5Y totals; the IRR range totals still differ,
  C24). The star in Excel shows only in Excel (C91).
- **Source:** the owner's chat answers of 23-Nov-2026 (MOD-03). The wording is MOD-03's summary; the owner confirms it.

#### D115 - The Tata 3-6M debt index band; a review of high category bands; no since-inception under one year
`Active` - 24-Nov-2026 (chat with MOD-03) - **owner decision**
- **Context:** the Gate B review of PR #72 (TASK-088) found Tata CRISIL-IBX Financial Services 3-6 Months Debt Index Fund
  at its category mode of 9-11% while its exact twin (SBI) reads 6-7.5%; several inherited category bands that look
  high (the 1D Rate Liquid ETFs at Gilt 9-11%, SDL/G-sec target-maturity index funds at 9-11% against YTMs of about
  7.3-7.8%, Income Plus Arbitrage FoFs at 10-12%); and Direct-mode since-inception figures of days-old funds up to
  225% (Kotak Nifty 500 Index Fund after 4 days), inside D103's +-300% bound.
- **Decision:** the owner chose (24-Nov-2026):
  1. "Fix to 6-7.5%, then publish": Tata CRISIL-IBX FS 3-6M takes 6-7.5%, like its twin (applied in PR #72 before
     the merge).
  2. "Yes, propose corrections": OPS-02 proposes a corrected band for each category band that looks high, with its
     basis, for the owner's approval before any change.
  3. "Hide SI under 1 year": a fund younger than one year shows no since-inception figure, in Regular and Direct.
     This changes D103 (which cleared since-inception only beyond +-300%).
- **Rationale:** a figure that looks implausible to a client does more harm than a blank or a peer band.
- **Alternatives / supersedes:** keeping 9-11%; keeping D103's bound: not chosen. Changes D103; extends D113.
- **Consequences:** points 2 and 3 are follow-up tasks (OPS-02 prepares; point 3 touches tools/lib/fund_life.js, the MF
  bake, buildDirectPerf and the stored figures), each claimed with its own review and the owner's yes.
- **Source:** the owner's chat answers of 24-Nov-2026 (MOD-03). The wording is MOD-03's summary; the owner confirms it.

#### D116 - Band corrections, matured removals and the absolute since-inception return
`Active` - 24-Nov-2026 (chat with MOD-03) - **owner decision**
- **Context:** OPS-02's preparation of D115 points 2 and 3 proposed 191 band corrections (each fund to the band of the
  active category it resembles), the removal of 9 target-maturity funds whose maturity date has passed, and a rule for
  the since-inception figure of funds under one year.
- **Decision:** the owner chose (24-Nov-2026):
  1. "Approve all" for the 191 corrections; the bands held in `var IRR` (the copy of the owner's range workbook in the
     IRR sibling) are edited there directly ("Edit the dashboard now"), and the owner receives the list to update the
     master workbook.
  2. The 9 matured target-maturity funds are removed from the dashboard.
  3. (Superseded for debt MF by D117 before it was applied: 140 of the 191 rows take D117's category ranges; the 51
     non-debt rows (Income Plus Arbitrage and hybrid FoFs) stay.)
  4. "Don't hide, just write the absolute return in the SI return place": a fund younger than one year shows its
     absolute (cumulative, not annualised) return since inception, marked as absolute. This replaces D115 point 3 and
     reworks D103. Sources: the MF Monitor gives a CAGR (converted exactly with the days since inception); the SIF
     Monitor and the Reckoner deck already give absolute figures under one year.
- **Rationale:** the owner's product choices.
- **Alternatives / supersedes:** a blank under one year (D115 point 3); asking the desk for a new workbook: not chosen.
- **Consequences:** TASK-090 applies the bands and removals; TASK-091B (tools) and an EX label piece implement point 4.
  Open with the owner: whether a SIF over one year shows an annualised since-inception figure.
- **Source:** the owner's chat answers of 24-Nov-2026 (MOD-03). The wording is MOD-03's summary; the owner confirms it.

#### D117 - Debt mutual fund indicative ranges from the category average YTM
`Active` - 26-Nov-2026 (chat with MOD-03) - **owner decision**
- **Context:** the owner (26-Nov-2026): "For debt mutual funds, the indicative IRR ranges will be updated every month when
  I share the MF Monitor file ... Calculate average YTM for each debt mutual fund category and then include it in the
  nearest 0.5% YTM range by subtracting 0.25% and adding 0.25% to the average so that the range always ends in either
  xx.x5% or xx.x0%", and "Update the IRR range for the debt mutual funds as of October 31 from the attached file" (a
  workbook of 16 categories with the old range, the 31-Oct average and the new range), with a footnote that the YTM is
  as of 31-Oct-2026. OPS-02 mapped the categories and reconciled D116; MOD-03 put six points.
- **Decision:** the owner chose "Yes, all six" (26-Nov-2026):
  1. October: the file's "New" ranges as given (several are 0.25% wide or not centred on the average; used as is).
  2. From November: the mean YTM of each debt category from the MF Monitor (Regular plans; segregated, unclaimed and
     blank-YTM rows excluded), rounded to the nearest 0.25% (ties rounded half-up), then minus and plus 0.25%.
  3. The source each month is the MF Monitor the owner shares; the footnote is dated to the month-end of its portfolio.
  4. Medium to Long Duration takes Long Term's range; Gilt 10Y constant duration takes Government Securities' range.
  5. The CRISIL-IBX Financial Services index funds (SBI and Tata included) take "Index Funds - Fixed Income" 7.00-7.50%
     (replaces D115 point 1).
  6. An index or target-maturity fund within 3 months of its maturity takes the Overnight range 5.25-5.75% (a rule: in
     October it catches 5 Dec-2026 funds, Baroda BNP Paribas NIFTY SDL Dec 2026 included).
- **Rationale:** the owner's rule ties the debt ranges to current yields.
- **Alternatives / supersedes:** the other rounding reading (6.69 -> 6.45-6.95%); a separate YTM file each month: not
  chosen. Supersedes D116 for 140 debt rows and D115 point 1.
- **Consequences:** TASK-090 applies 539 band changes (515 in `var IRR`, 24 in MASTER) and the 9 removals; TASK-089 adds
  the labels, the footnotes and `DATA_DATES.debtYtm`; TASK-091A builds the monthly tool.
- **Source:** the owner's chat messages of 26-Nov-2026 (MOD-03). The wording is MOD-03's summary; the owner confirms it.

#### D118 - The OneDigital logo, "Indicative Return Range" labels and the return-basis and debt notes (TASK-089)
`Active` - 26-Nov-2026 (chat with MOD-03) - **owner decision**
- **Context:** the owner asked (26-Nov-2026) for the OneDigital logo to show at the same size as Centricity's in the
  presentation, for the "expected pre-tax" label to read "Indicative return range", for a footnote that indicative
  returns are post-expense and pre-tax, and for a footnote dating the debt fund YTM. EX-02 measured the cause of the small
  logo (transparent padding in the PNG, stretched into a fixed box) and put five recommendations.
- **Decision:** the owner chose "Approve all" (26-Nov-2026):
  1. Every logo is trimmed of transparent margins and placed "contain" in its deck box and in the screen header (SVG
     kept as vector; very large images not scanned).
  2. "Indicative Return Range" replaces the "Expected Pre-Tax IRR / Return" wording in the tables and headline figures,
     the fund pills and rollup, the internal forms and alerts, and the star note.
  3. The note "Indicative returns are post-expense and pre-tax." appears on the deck, the Excel proposal sheet and under
     the Section 4 and Live Output tables; the Portfolio Construct line stays.
  4. The Thank You / divider logo, invisible today (white on white, C68), is a separate item needing dark logo variants.
  5. "Indicative ranges for debt mutual funds are based on the category average YTM as on <DATA_DATES.debtYtm>." shows
     when the proposal holds a fund in the D117 YTM-banded set: `H.isDebtMutualFund` = asset_class Debt and
     product_class Mutual Fund or ETF, minus 11 named exclusions (unclaimed and segregated plans, two blends, the ABSL
     Income Plus Arbitrage FOF). It is the single gate; TASK-091A uses it and keeps no copy.
- **Rationale:** the owner's requests, implemented by measurement (D82).
- **Consequences:** EX-02 implements TASK-089 (High risk; the owner sees a sample deck before the merge); `DATA_DATES.debtYtm`
  starts at "31st October 2026" and TASK-091A keeps it current.
- **Source:** the owner's chat messages of 26-Nov-2026 (MOD-03). The wording is MOD-03's summary; the owner confirms it.
- **Update 28-Nov-2026 (owner):** asked whether the debt mutual fund ranges (category YTM, gross of TER) need an exception in
  point 3, the owner kept the wording exactly: "Indicative returns are post-expense and pre-tax." No carve-out; the debt
  note of point 5 stays beside it. The owner said "Yes, publish" after the sample deck; TASK-089 merged as PR #78 (`f5c09cd`).

#### D119 - The OneDigital logo, logos that can be read on every surface, and the Invictus preset removed (TASK-092)
`Active` - 2-Dec-2026 (chat with MOD-03) - **owner decision**
- **Context:** the OneDigital and Invictus presets were drawn imitations (a globe symbol and a serif face). Every preset is
  white, so no logo could be read on the five white slides of a full deck (cover, three dividers, Thank You; C68).
- **Decision:** the owner asked (2-Dec-2026): "Update the logo for One-digital on the platform. Its is the centricity's logo
  with Together Forward written below it rather than Invictus Private Wealth"; "change the color of all the logos on white
  background to black for visibility and clarity"; "Remove the Invictus Logo from the platform as well".
- **How (MOD-03, shown to the owner; the owner can still change them):**
  1. The artwork is the desk's own master file, not redrawn. The surface decides the ink, from one picture.
  2. A logo with real colours or a second tone is never recoloured; it gets a plain plate only where most of it would be lost.
  3. On the cover and the dividers the logo moves 1.11 in to the left, off the vertical line of the artwork.
  4. "Remove the Invictus logo" means the "Invictus" preset. The default Centricity logo, which carries the line "Invictus
     Private Wealth", and the "(Invictus)" tags in bond names stay unless the owner says otherwise.
- **Rationale:** the owner's request; a logo nobody can see is worth nothing to the client.
- **Consequences:** supersedes D118 point 4 (dark variants from the desk are no longer needed). The change is High risk: the
  owner sees sample decks of both presets before the merge.
- **Source:** the owner's chat message of 2-Dec-2026 (MOD-03).
- **Update 3-Dec-2026 (owner):** asked whether to publish with "Invictus Private Wealth" kept on the default logo or to make
  "Together Forward" the default, the owner answered "Yes, publish" (the first choice), with the final sample decks of both
  presets at hand. TASK-092 merged as PR #81 (`1e01a66`).

#### D121 - The owner's answers on TASK-093: ranges, notes, liquidity words and records
`Active` - 3-Dec-2026 (chat with MOD-04) - **owner decision**
- **Context:** the owner's requests of 2-Dec-2026 (REQ-097) and the recommendation list of TASK-093 (group A published as PR #83, `6c3e3a5`, after Gate B and the owner's "Yes, publish"; group B waits for the answers below).
- **Decision:**
  1. **Published in PR #83:** liquidity words of 13 funds to Open Ended (four of them from earlier Reckoners) and Vedartha Series 1 to Close Ended; the monthly Reckoner is the source of the PMS and AIF index rows (settles DEC-OPEN-27); labelled records of six funds outside the totals; the two notes; the category texts; Silverdale Target Return Fund Jun 2030 at 11-13%.
  2. **Debt PMS and AIF ranges:** the expected YTM printed on the one-pager minus the fixed management fee only, also where a performance fee exists; a single figure is rounded to the nearest 0.5 and becomes a 0.5-wide range that contains it. To come with group B: Vivriti Short Term 12-12.5, Sundaram F.I.R.S.T. 9-9.5 (Moderate), Northern Arc 9-9.5, Phillip 9.5-10, Mosaic Series II 13-14, Neo Yield 9-10, Inquant 11.5-13.5, Vivriti Diversified Bond III 14-15, UTI Structured Debt IV 14.5-16.5, Neo Infra Income II 16-18, InCred Credit Opportunities III 14.5-15.5; the last five (counting from Inquant) carry words that say "before performance fee".
  3. **International ranges, in rupees:** Ashoka WhiteOak Emerging and Aditya Birla Emerging Market 15-17; both Parag Parikh funds, JioBlackRock, Ionic, DSP, Demeter and Marcellus Global Equity 13-15; Abans 9-11; Newport 9-10; Edelweiss Greater China 15-17; BeeGlobal 25-30.
  4. **Neo Yield Enhancer:** the October returns of the one-pager, which are gross, labelled and outside the totals (the label is MOD-04's proposal, shown for approval with group B).
  5. **SIFs:** Open Ended under liquidity. GIFT City funds: case by case, from each fund's one-pager.
  6. **November debt MF ranges:** Canara Robeco YTMs from the Direct monitor of 30-Nov (the Regular file holds stale ones); Shriram, stale in both files, stays out of the averages.
  7. **Standing rule:** the Investment Reckoner is the main source of the monthly update: the one-pager of every fund is read, not only the tables, and useful improvements are suggested (one line in `MONTHLY_UPDATE_PROCESS.md` and the `monthly-update` skill).
- **Not commented on** (prepared as proposed and shown before they publish): the notes, the method of the monthly debt ranges, the 20 November launches, SIF yearly since-inception figures, master fund records.
- **Consequences:** group B (TASK-093, OPS-03, High risk) carries 2 to 5 and the SIF words; DEC-OPEN-27 answered; C41, C98 and TASK-065 closed by PR #83; new C102 to C107.
- **Source:** the owner's chat answers of 3-Dec-2026 (MOD-04).
- **Update 3-Dec-2026 (owner, later the same day; where it differs from the points above, this wins):**
  - **Point 2:** Vivriti Diversified Bond III is 13-14.5, the manager's own expected return, without fee words. The words "before the performance fee" stand on four funds: Inquant Debt Plus, UTI Structured Debt IV, Neo Infra Income II, InCred Credit Opportunities III.
  - **Point 3:** 25-30 for BeeGlobal confirmed ("Yes, keep 25-30%") after the owner was told that the October Offshore deck prints a target of about 20% a year in US dollars before fees, and a 10% performance fee. Also HDFC Developed Markets 13-15, HDFC Emerging Markets 15-17, Franklin US Equity 14-16.
  - **Point 4:** a fund's own one-pager return is shown in the performance table and counts in the proposal and in the weighted rows, with a label: Neo Yield Enhancer 1Y 11.25% (before fees); Sundaram F.I.R.S.T. Moderate 8.26% and Inquant Debt Plus 11.09% (not confirmed as after fees). The starred mid-point of the range stays only in a proposal's 1Y, 3Y and 5Y where a fund has no own return ("Keep star figures"; D112 and D114 stand).
  - **Point 5:** Open Ended by name: the GIFT City funds listed in PR #86 (ValueQuest listed included, an Inbound fund) and Inquant Debt Plus; five of them are new funds, from their printed exit loads or the desk's fund list.
  - **Notes and status:** "Closed to new investments" for Stallion Asset Core; "Fresh investment restricted" for the rupee international mutual funds (not the ETFs); "Not for resident Indians" for Inbound GIFT City funds; the Focused List on screen only; corrected Select cards and minimums.
  - **Approval:** the owner had the summary, the before and after table, a sample deck and a sample Excel file, and answered "Yes, keep 25-30%" to "Publish the new ranges and returns once the final review passes?".
  - **Own return of Northern Arc Money Market Alpha:** its own 1Y return of 9.21% (Class A3, as on 30-Sep-2026) also replaces the range mid-point in proposals and in the weighted rows and totals, not only in the performance tables. The owner was told of this (a mistake in the first summary) and confirmed with "Yes, publish"; group B was published in PR #86 (3-Dec-2026).
  - **Still open with the desk:** the SIF minimum of Rs 10 lakh per investor and fund house; whether five other private credit ranges, and the Sundaram and Inquant returns, are after fees (C113).

#### D122 - PMS returns that are not in the Investment Reckoner come from the APMI website
`Active` - 3-Dec-2026 (chat with MOD-04) - **owner decision**
- **Context:** a few PMS on the page have no figures in the monthly Reckoner. The APMI website publishes the returns of every PMS by month.
- **Decision:** every month, look up on the APMI website the returns of the PMS that are not in the Reckoner, and only of those.
- **Rules:** the Reckoner wins where it has a figure; the month-end must be the data month-end (wait until the manager has reported, never mix dates without a label); APMI is shown as the source; strategy names are matched by hand and an unclear match is reported, never guessed; no copy of the whole list is kept or published.
- **Today:** ICICI Prudential Contra, AlfAccurate IOP, Julius Baer Premier Focused and Abakkus Diversified Alpha (31-Oct figures live since D108). Since PR #94 (TASK-095, 4-Dec-2026, C120) the page names APMI beside them: the note "Source: APMI ..." under the PMS performance table on screen, in Excel and in the deck.
- **Consequences:** a step in `MONTHLY_UPDATE_PROCESS.md` and the `monthly-update` skill, to come with the release record of PR #86 (both files are in that PR).
- **Source:** the owner's chat messages of 3-Dec-2026 (MOD-04).

#### D123 - "#" for an absolute since-inception return; a yearly rate for a SIF over one year; one fund stays blank
`Active` - 3-Dec-2026 (MOD-04) - **Moderator decision** under D116 point 4; the owner agreed to publish when every check and the final review pass
- **Context:** D116 point 4: a fund under one year shows its absolute return since inception, marked as absolute. The MF monitors give a yearly rate for every fund; the SIF monitor gives an absolute return for every fund, also for SIFs over one year.
- **Decision:**
  1. "#" after the figure marks an absolute since-inception return, with the note "# Since-inception return is absolute (total return since launch), not a yearly rate." under the fund performance tables on screen, in Excel and in the deck. A "#" figure is left out of the Portfolio Weighted since-inception return (it cannot be averaged with yearly rates).
  2. Mutual funds and ETFs under one year: absolute = (1 + yearly rate)^(days since launch / 365) - 1, on the monitor's real NAV date. The yearly rate that the monitor printed is not shown.
  3. SIFs: under one year the monitor's own absolute figure, marked "#". From one year on: yearly rate = (1 + absolute)^(365 / days) - 1 on the NAV date, not marked.
  4. PMS and AIF: the sources already print absolute figures under one year. They are marked by the age of the fund on `DATA_DATES.pms`. A `track` record carries its own mark.
  5. A figure that does not fit the fund's other returns stops the bake. The answer is recorded in `tools/data/si_checks.json` and never guessed. **UTI BSE India Sector Leaders ETF** (Regular and Direct) stays blank until the desk answers: the November monitor gives 55.88% since 15-Sep-2026, an index fund on the same index 9.49%.
- **Rationale:** a yearly rate from a few weeks is a projection and misleads (KNOWN_ISSUES C20, C43, C66); a total return for more than a year beside yearly rates misleads too.
- **Alternatives / supersedes:** a blank under one year (D115 point 3) and the +-300% bound (D103): replaced.
- **Consequences:** TASK-091B. The data follow with the November bake and the November SIF run; until then mutual funds keep the October figures, and only SIF, PMS and AIF figures carry "#".
- **Source:** D116; the Moderator's message of 3-Dec-2026 (MOD-04); the pre-check of TASK-091B.

#### D124 - The monthly debt fund ranges: the method and its 17 settings
`Active` - 4-Dec-2026 (chat with MOD-04) - **owner decision**
- **Context:** TASK-091A built step 14b (`tools/debt_ytm_bands.js`, PR #90) from D117. Where D117 left room, the tool reads 17 settings from `tools/data/debt_ytm_map.json`; it wrote to no page of a repository until the owner had approved them.
- **Decision:** the owner approved the method and the settings, for November 2026 and every month after:
  1. The month-end Regular monitor (`Q1_monitor`); the simple average of the Regular plans (`Q2_average`); only the funds of the category itself count, not those that borrow its range (`Q3_feed`); at least 3 funds (`Q4_minFunds`). The average is rounded to the nearest 0.25, then minus and plus 0.25 (D117).
  2. CRISIL-IBX Financial Services index funds and funds within three months of their target month take the range of the month (`Q5_crisilFs`, `Q5_threeMonth`). **This replaces the fixed 7.00-7.50 and 5.25-5.75 of D117 points 5 and 6.** The three months count from the performance date (`Q6_threeMonthFrom`); a fund whose target month is reached stops the run (`Q6_targetReached`).
  3. A category range that moves by more than 1.00 stops the run, by more than 0.50 is reported (`Q7_stopMove`, `Q7_reportMove`). A new debt fund with a warning word in its name (for example "Arbitrage" or "Asset Allocation") needs an approval in the map file (`Q8_newFunds`).
  4. Limits that show a wrong or old file: coverage 80%, unchanged yields 25% (reported from 10%), matched funds 80%, old portfolios 15% (reported from 8%).
- **Rationale:** the owner's rule of D117 made into fixed, printed settings; the November trial showed 490 funds with 462 new ranges and every check passed.
- **Alternatives / supersedes:** the other value of each setting is in the tool's header; points 5 and 6 of D117 as to the fixed figures.
- **Consequences:** step 14b runs with `--apply` from the November 2026 refresh on. A changed setting needs a new decision and makes that refresh High risk.
- **Source:** the owner's answer of 4-Dec-2026 in chat, relayed by MOD-04.

#### D125 - November 2026 cycle: funds without a new figure, expense ratios, and the listed shares
`Active` - 4-Dec-2026 (chat with MOD-04) - **owner decision**
- **Context:** the trial of the November refresh left three questions: ten fund names are in neither of the last two monitors (two are probably old names of funds that the page also holds, C81) and would show September figures under the new date; eleven expense ratios rise by more than 0.5 to above 2.7%; the returns file of the listed shares stops at 30-Sep-2026.
- **Decision:**
  1. The returns of those ten funds are blanked (a dash); the funds stay. Motilal Oswal Asset Allocation Passive FoF - Conservative keeps its figures (the desk question is open).
  2. The eleven expense ratios of the file are used; the desk is asked to confirm them.
  3. The listed shares: the owner asked for returns as on 30-Nov-2026 with the method of the owner's stock calculator (D89). **They are calculated and wait for the owner; they are not on the page.**
     The shares keep their returns of 30-Sep-2026, with that date on screen, in Excel and in the deck.
  4. The owner is away until about 7-Dec-2026 evening and allows publishing November without a sample, when every check and the final review pass and the
     share calculation as on 30-Sep agrees with the September share file within 1 percentage point for at least 95% of the shares. As measured: 97.0% of the returns,
     but 91.6% counted by share and 92.1% for 5Y. MOD-04 took the stricter reading, so point 3 waits. The owner reads the pack on return.
- **Rationale:** the owner's answers; a dash is better than an old figure under a new date (rule 6, no invented data).
- **Alternatives / supersedes:** keeping the old figures; keeping the old expense ratios: not chosen.
- **Consequences:** PMS, AIF and listed shares keep their own date on screen, in Excel and in the deck (`window.perfDateOf`, `DATA_DATES.stocks`; C30, C104); the index rows of an unlisted share carry the date in their name. The share tool and its returns are on the branch `data/2026-11-shares`: `tools/fetch_stock_returns.js` is new, `merge_direct_equity_returns.js` has `--blank-missing`.
- **Source:** the owner's answers of 4-Dec-2026 in chat, relayed by MOD-04.

#### D126 - The owner's answers of 6-Dec-2026: share returns, two Quantum gold records, a new ETF, the publish step
`Active` - 6-Dec-2026 (the Moderator's dialog with the owner) - **owner decision**
- **Context:** D125 left the share returns as on 30-Nov-2026 waiting for the owner. The 30-Sep proof reaches 94.9% of the shares within 1 point (D125 asked for 95%); with the 30-Nov returns the 3Y and 5Y figures lose 5.4% and 5.7% (the step's gate is 5%, `--allow-coverage-drop`). Other open small items: C140 and the November file items.
- **Decision:**
  1. Listed shares: publish the returns as on 30-Nov-2026, dashes allowed. This widens D125 for this release: 94.9% instead of 95% in the proof, and `--allow-coverage-drop` for the 3Y and 5Y losses. Dividends: keep the figures as Excel's price history gives them (no price-only correction; 73 figures of 35 shares differ by more than 5 points). Companies with two names (Hind Rectifiers / Hirect; HEG Ltd. / HEG Advanced Materials; JB Chemicals & Pharmaceuticals, "Amalgamated" in the September file): keep the name the exchange uses today with its returns and remove the old duplicate. The owner sees the three choices before anything goes live.
  2. Remove the MASTER records "Quantum Gold Fund ETF" and "Quantum Gold Saving Fund" (very probably old names of funds already on the page; the worker confirms before removing).
  3. Add "Zerodha CASE BSE Top 10 Banks ETF" (a new fund in the November MF file).
  4. Fix the publish step: a short wait and retry in `.github/workflows/pages.yml` for "No artifacts named github-pages were found" (C140).
  All four go live only after all checks pass.
- **Rationale:** the owner's answers; a dash is better than a wrong or old figure (rule 6).
- **Alternatives / supersedes:** a price-only correction for dividends; keeping the old duplicate names: not chosen. Widens D125 point 4 for this release; D125 stays.
- **Consequences:** TASK-085 goes on (OPS-05), then TASK-096 (points 2 and 3, after TASK-085 is merged: one writer for `site/index.html`); TASK-097 (point 4, OPS-06) runs in parallel. Closes the two old Quantum records and the Zerodha item once merged.
- **Source:** the owner's answers of 6-Dec-2026, relayed by MOD-04.

#### D127 - The owner's answer of 7-Dec-2026: the three two-name share records
`Active` - 7-Dec-2026 (the Moderator's dialog with the owner) - **owner decision**
- **Context:** five listed-share records named three companies twice and showed a dash since PR #98 (C144). OPS-05 prepared three choices (TASK-085 step 1).
- **Decision:** "Use the three choices".
  1. Remove "Hind Rectifiers Ltd."; "Hirect Ltd." takes ISIN INE835D01023 and its returns as on 30-Nov-2026.
  2. Remove "HEG Ltd."; "HEG Advanced Materials Ltd." takes ISIN INE545A01024 and its returns as on 30-Nov-2026.
  3. Remove "JB Chemicals & Pharmaceuticals Ltd." (amalgamated into Torrent Pharmaceuticals, effective 8-Jul-2026; Torrent is on the page).
  No `prev_name` on any record (the owner was not asked; C146). The newly listed HEG Limited (ISIN INE0Y9J01020, the demerged graphite business) is not added: a separate question (C145).
- **Rationale:** the exchange names of the two ISINs; a removed duplicate is better than a dash or an old figure (rule 6).
- **Alternatives / supersedes:** keeping the old names; carrying the old names as `prev_name`: not chosen now. Closes C144.
- **Consequences:** TASK-098 (OPS-05). Returns by the rules of PR #98 (`fetch_stock_returns.js`, the 30-Nov workbook rebuilt for the new MASTER; every other row equal). MASTER effective 7,740 -> 7,737.
- **Source:** the owner's answer of 7-Dec-2026, relayed by MOD-04.

#### D128 - The owner's answers of 7-Dec and 14-Dec-2026: old share names, the new HEG record, three wordings, the November look-through, Direct SIF plans
`Active` - 14-Dec-2026 (the Moderator's choice cards with the owner, MOD-05) - **owner decision**
- **Context:** C145 and C146 were left open by D127; EX-03 left three wordings out of TASK-095; the November analytics arrived on 14-Dec-2026 in six files (equity in three parts, a benchmark NAV file); the financial review found one fund the new equity file would count as 100% equity; the owner also sent a Direct SIF monitor of 30-Nov.
- **Decision (verbatim options chosen):**
  1. 7-Dec: C146 "Carry over both (Recommended)"; 14-Dec, after being told the November vendor names the graphite company "HEG Ltd." and no file gives its market value: "Add now, \"HEG Ltd.\"". Result: `prev_name` "Hind Rectifiers Ltd." on Hirect Ltd.; MASTER record "HEG Ltd." (Direct Equity, ISIN INE0Y9J01020, Capital Goods, SEBI class "Others" as the vendor gives it, market cap and returns empty); no `prev_name` "HEG Ltd." on HEG Advanced Materials Ltd., so an old proposal holding "HEG Ltd." now opens the graphite company (the owner was told).
  2. 7-Dec: the wordings "Approve all three (Recommended)": the Hybrid SIF sentence, the fee words on the 1Y pills of Neo / Sundaram F.I.R.S.T. / Inquant, the ", except 1Y" label for a user's own 1Y.
  3. 14-Dec: timing "Start now" (usage 81%); "Yes, same release (Recommended)"; the benchmark NAV file "Keep it filed, unused (Recommended)"; the HDFC Nifty LargeMidcap250 Plus 8-13 yr G-Sec 70:30 Index Fund "Keep it out, as before (Recommended)"; the Direct SIF monitor "Add Direct SIF plans" (a new feature, TASK-102, after this release).
- **Rationale:** the owner's choices; every figure of the new record from the 30-Nov vendor rows, nothing estimated (rule 6).
- **Alternatives / supersedes:** the name "HEG Graphite Ltd." (October vendor spelling) and adding HEG next month were offered and not chosen. Closes C145, C146 (C149 kept as a watch).
- **Consequences:** TASK-100 and TASK-101 (OPS-07), PR #108; MASTER effective 7,737 -> 7,738; EQUITY_ANALYTICS 1,222 -> 1,236; `DATA_DATES.analytics` 30th November 2026. TASK-102 opened.
- **Source:** the owner's choice cards of 7-Dec and 14-Dec-2026 (MOD-05).

#### D129 - Expense ratios: the base expense ratio (BER) for Regular and Direct plans
`Active` - 15-Dec-2026 (the Moderator's dialog with the owner, MOD-05) - **owner decision**
- **Context:** the owner sent "Updated Expense Ratio Sheet" (as on 30-Nov-2026; total and base ratios for Regular and Direct plans). Until now `MASTER.expense` and `DIRECT_PERF.expense` held the total expense ratio (TER).
- **Decision:** "Update the expense ratio according to attached file; take Base expense ratio or BER in case of both regular and direct plans". Choice cards: label "No label change"; timing "Start now"; the 13 funds held only as Direct plans "Copy BER to Direct view (Recommended)"; HSBC Conservative Hybrid, typed: "BER: 0.96% for Direct Plan and 1.81% for Regular Plan"; the funds without a 30-Nov BER (C151) and the BER-versus-net-returns point (C152) "Keep them as is".
- **Rationale:** the owner's rule. Only rows dated 30-Nov-2026 are written; a blank or missing BER is never filled with the total.
- **Consequences:** TASK-103 (OPS-08), PR #111: `tools/merge_expense_exitload.js --ratio base --month-end <date>` (step 7, after every bake, which writes the total back); MASTER 2,053 and DIRECT_PERF 1,661 expense figures; C151, C152 open.
- **Source:** the owner's message and choice cards of 15-Dec-2026 (MOD-05).

#### D130 - Direct plans of SIFs in the Regular/Direct switch
`Active` - 15-Dec-2026 (owner D128 "Add Direct SIF plans"; answers of 15-Dec-2026; MOD-06 rulings) - **owner decision**
- **Context:** in Direct mode every SIF showed its Regular figures (no SIF key in `DIRECT_PERF`). The desk re-issued the 30-Nov SIF files on 15-Dec-2026 (`SIF 30 Nov Direct.xlsx`, `All SIF Reg_30 Nov 2026.xlsx`); the 14-Dec Direct file failed the date tests and is not used.
- **Decision:** the SIF sibling owns a `var SIF_DIRECT` store keyed by the page SIF name (r1m, r3m, r6m, si, si_abs only), copied into `window.DIRECT_PERF` on every load; `H.toDirect` keeps `si_abs` false and shows a dash for an explicit null return. Owner: Direct returns for all SIFs from the file; a blank Direct figure = a dash (Q3); Regular AUM in both views (Q4); the SIFs missing from the page are a separate Regular task (Q5); the page upload keeps refusing Direct SIF files (Q6). Monthly step 8b: `tools/merge_sif_direct.js`; no Direct file = `--clear` (all-null entries dated with `DATA_DATES.sif`).
- **Pair test (the owner's own test, a hard gate):** Direct minus Regular, absolute, before the yearly rate, SI over the page's launch date, within [-0.05 pp, +0.05 pp + k x years x (1 + the Regular return of the period, a decimal)], **k = 2.5** (financial-data-reviewer at the merge review, MOD-06, 16-Dec-2026). Why scaled: the fee gap is charged on the fund's value, so it compounds with the return; the linear k = 2.65 of 15-Dec was fitted to one pair. With the scaled band all 103 tested pairs pass; the smallest margin is 0.046 pp (WSIF Equity Ex-Top 100 6M, +1.371 pp against 1.417). History of 15-Dec (linear band): at k = 2.5 two pairs fail, both WSIF Equity Ex-Top 100 (6M +1.371 pp vs 1.300; SI +1.508 pp over 0.570 years vs 1.475); that fund's implied gap, D-R / years / (1 + Regular return), is a steady 2.4 to 2.5 pp a year over 6M and SI (about 2.1 over 1M and 3M), so a fee gap, not a date mismatch; its Regular TER is not on the page (expense null). 2.65 was the smallest step of 0.05 that admitted the 6M pair (needs 2.642); superseded on 16-Dec by the scaled band. Owner, 16-Dec-2026, on WSIF Equity Ex-Top 100: "Show them".
- **Month End rule (superseded by D133, 16-Dec-2026; was: owner, 16-Dec-2026, "Dash in Direct only" for Tata Titanium Equity and Titanium Hybrid, Month End 30-Sep-2026 in both files):** a Direct row whose Month End is not the NAV date gets an all-null entry (a dash in Direct mode; the Regular figures untouched) and a WARN; its pairs are held, not tested. The other 29 SIFs: 0.4 to 2.3 pp a year. The lowest D-R is +0.036 pp.
- **Alternatives / supersedes:** SIF keys in the inline `DIRECT_PERF` (the MF bake rebuilds it without siblings) and Direct SIFs as MASTER rows (duplicates) were rejected (PLAN_TASK-102 option A). A linear band with k = 2.65 (15-Dec) was replaced by the scaled band (16-Dec).
- **Consequences:** TASK-102 (OPS-09); 31 entries, 28 with figures; Titanium Active Asset Allocator, Titanium Equity and Titanium Hybrid all null (C154); C153; C155 (follow-ups) (a session upload of a Regular SIF file leaves the baked Direct figures); C107 updated.
- **Source:** owner D128 (14-Dec) and the answers of 15-Dec-2026 (MOD-05 cards); MOD-06 rulings of 15-Dec-2026; `_review/TASK-102/evidence/pairs.txt` (local).

#### D131 - Output design and the portal data-dates line
`Active` - 16-Dec-2026 (the owner's request and choice cards of 16-Dec-2026, MOD-06; TASK-104) - **owner decision**
- **Context:** the owner asked for: the cover line like the other placeholder slides; the logo in the same place on all slides, in a slide master; performance numbers and risk metrics centred; thick outside borders on all tables; Equity Analytics numbers and % Eq centred, the same for debt analytics; a small data-dates line on the portal. SheetJS 0.18.5 community writes no cell alignment, and CLAUDE.md forbids a library upgrade.
- **Decision (choices):** date line "Automatic, all dates (Recommended)", equal dates grouped, under the header title, footer kept; point 4 "Both (Recommended)" (Excel and deck); "No, publish when checked"; cover "Keep design, fix line" (beige circles kept, a black line down to the bar); logo "Top-right everywhere (Recommended)" in a slide master, the cover and divider line starting just below the logo; table borders "1.5 pt black (Recommended)", inner lines unchanged. Moderator defaults (MOD-06): the Thank You keeps its large closing mark; Excel centring on the two analytics sheets only (columns B onward); Net Asset Allocation amounts stay right-aligned.
- **How:** `pptx.defineSlideMaster` on every export: `CTY_BAND` (band, gold strip, logo), `CTY_DARK`, `CTY_LIGHT` (logo), `CTY_DIVIDER` (white mask x 12.27, y 0 to 0.76, then the logo); the logo in `LOGO_HEADER` with the ink and plate of its ground (`logoParts`); master objects lie behind slide objects, so an image slide carries its picture as `slide.background`. `frameRows` gives every table cell its own [top, right, bottom, left] border (`DS.FRAME` outside, `DS.BORDER` inside) through `drawTable` and the two direct `addTable` calls. `centreXlsx` post-processes the written workbook with `XLSX.CFB` (cfb, inside xlsx 0.18.5): a centred clone of each cell style in `cellXfs`; `saveXlsx` falls back to `XLSX.writeFile`. `window.dataDatesLine()` reads DATA_DATES at render.
- **Spike gate (guardian condition 2):** passed before the rest was built: seven exports (full and single-tab; Centricity PNG preset, an SVG upload, two plated PNG uploads; PNG and JPEG backgrounds) opened in PowerPoint (COM, every alert on) with no repair prompt; the logo shows above every background.
- **Alternatives / supersedes:** a logo stamped on each slide at LOGO_HEADER without a master (Option A, kept as the fallback had masters failed); xlsx-js-style, ExcelJS or SheetJS Pro (a new or upgraded library); JSZip from the pptxgenjs bundle (works, but CFB is the writer SheetJS itself uses and runs in the Node tests). Supersedes `LOGO_DIVIDER` (TASK-092: the logo moved left of the divider line).
- **Consequences:** a desk user moves or deletes the logo under View > Slide Master only; the divider mask relies on white divider art with the line at x 12.31-12.40 (OPERATING_MANUAL trap); the 1.5 pt frame reaches about 0.01 in past each table edge; the logo is stored once per layout (smaller files). No data change.
- **Source:** `monthly-updates/2026-11_Nov-2026/_review/TASK-104/` (OWNER_DECISIONS, PLAN_TASK-104, TICKET_OPS-10, evidence; local).
- **Follow-up (TASK-105, 16-Dec-2026):** below 1280 px the title is 18 px, so the subtitle stays whole beside it down to 1180 px (Guardian finding 2).

#### D132 - Operating rules: least usage first, lean code
`Active` - 16-Dec-2026 (the owner's directive of 16-Dec-2026, "Maximum token efficiency, faster development and lean code engineering"; MOD-06) - **owner decision**
- **Context:** small tasks used more usage and time than needed: repeated context reading, several workers and review rounds per change, separate record PRs.
- **Decision:** among equally reliable ways, the one that uses the least usage; the Moderator does a small change itself, otherwise one worker investigates, builds, tests and documents in one pass; the cheapest capable model (Sonnet for routine page code); one review in proportion to risk (a pre-check only for a new data flow or architecture, no separate qa-verifier when the worker ran the output checks, no delta review after a fix round); records ride with the work, no separate claim or release PR; lean code (reuse, targeted patches, no extra layers).
- **Kept:** the Moderator architecture, three-compaction succession, the twice-monthly history, the account-transfer package, the git and publishing rules.
- **Source:** `docs/project-control/OPERATING_SYSTEM.md` (amendment header, sections 2 to 6 and 11; PR #118), `CLAUDE.md` steps 1 and 4, DECISION_LOG 16-Dec-2026.

#### D133 - SIF Month End is the AUM date; Tata SIF figures
`Active` - 16-Dec-2026 (the owner's choice cards "Add, use 12-Oct" and "Tata + 30-Nov AUM"; TASK-106, OPS-11) - **owner decision**
- **Context:** TASK-102 (D130) gave a Direct SIF row whose Month End was not the NAV date an all-null entry. In the desk's SIF files the Month End column is the date of the AUM (Corpus group), not of the returns: Titanium Equity and Hybrid keep Month End 30-Sep-2026 and the same AUM in the 30-Sep, 2-Nov and 30-Nov files while their returns change, and their 30-Nov returns equal the 30-Nov Monitor.
- **Decision:** (1) `merge_sif_direct.js` no longer nulls or holds a row for its Month End; it only prints a NOTE. Titanium Equity and Hybrid show their Direct figures (supersedes the Month End part of D130; the pair band is unchanged). (2) Tata Titanium Active Asset Allocator gets its Regular figures (1M 1.3559%, SI 1.883% absolute) and launch date 12-Oct-2026 (was 23-Sep-2026) from `SIF NOV 30 Reg Reg.xlsx` through `merge_sif_monitor.js`, so its Direct figures show too (1M 1.4694%, SI 2.065%). (3) The same bake refreshed the AUM of 28 SIFs to the 30-Nov values (29 changed values: 28 AUM and the Active Asset Allocator launch date; Titanium Equity and Hybrid keep their 30-Sep AUM, the Active Asset Allocator has none); no return of any other fund changed (diff checked). (4) The 8 SIFs in that file but not on the page are not added: the new `--skip-new` flag leaves them out; they wait for the team's IRR bands (C107).
- **Consequence (owner point):** the AUM of Titanium Equity and Hybrid is the desk's 30-Sep corpus (a source limit); the Active Asset Allocator AUM shows a dash.
- **Source:** `tools/lib/sif_direct.js`, `tools/merge_sif_direct.js`, `tools/merge_sif_monitor.js` (`--skip-new`), `site/Centricity_SIF_Refresh.js`; KNOWN_ISSUES C107, C154, C155.

### Analytics & credit

#### D17 · Fixed seven-bucket credit vocabulary
`Active` · 03-Sep-2026 (upstream `2f74506`, `bc76e4c`) · **verified in code**
- **Context:** 27 distinct rating strings produced unexpected slices.
- **Decision:** Buckets `SOV`, `AAA/A1+`, `AA+`, `AA & Below`, `Cash & Equivalents`, `Unrated`,
  `Others`. `H.creditBucket` maps every string; `(SO)`-style suffixes are stripped; AAA/A1+ is tested
  before the AA catch-all. Unrated = unrated debt or blank; Others = non-debt or an unknown new string.
  `aggDebt` and `aggDebtScoped` share the helper.
- **Alternatives / supersedes:** Ad-hoc strings, and a six-bucket version (upstream `2f74506`) that
  filed equity and REITs as Unrated, reversed 8 minutes later.
- **Consequences:** The manual's heading still says "six-bucket"; the code has seven.
- **Source:** `OPERATING_MANUAL.md:212-238`; `site/index.html:2144`.

#### D18 · Rating chart reads the full rating map
`Active` · 14-Oct-2026 (upstream `72e1f1e`) · **verified in code**
- **Context:** Bucketing only the top-20 holdings left a diversified fund's chart at about 43%.
- **Decision:** `H.fundRatingBuckets` reads the per-fund `rating` / `db_rating` map (holdings only as a
  fallback); `H.normaliseRatings` rescales to exactly 100%; fixed `H.CREDIT_COLORS` on screen and in the
  PPT; the legend shows each bucket's %.
- **Alternatives / supersedes:** Top-20 bucketing, which upstream `b61f115` had accepted as "known".
  Closes `docs/PRD.md` §14 item 9.
- **Consequences:** The Top 20 Issuers table stays top-20, by design.
- **Source:** `OPERATING_MANUAL.md:240-249`; `site/index.html:2171, 2189, 2201`.

#### D19 · Holdings overlap is symmetric
`Active` · 08-Sep-2026 (upstream `d1eaa04`) · **verified in code**
- **Context:** Rows-vs-map subtracted one side's negative rows, so A-vs-B ≠ B-vs-A (11.94 vs 12.40),
  and twin funds read over 100%.
- **Decision:** Overlap = Σ min(wA, wB) over two weight maps (normalised company keys, duplicates
  summed, non-positive dropped), canonical argument order, capped at 100; non-stock rows stripped with
  anchored patterns.
- **Alternatives / supersedes:** Rows-vs-map.
- **Consequences:** Verify across all pairs: 0 asymmetric, none outside [0, 100].
- **Source:** `OPERATING_MANUAL.md:251-269`; `site/index.html:1864-1886`.

#### D37 · Exclude no-holdings funds; no fabricated fallbacks
`Active` · 31-Jul-2026 (upstream `c308f8d`)
- **Context:** Two fallbacks invented figures: a fund-level m-cap guess and a flat 80% AAA / 20% SOV
  credit profile.
- **Decision:** Remove both. `H.hasEqHoldings` / `H.hasDbHoldings` gate chips and aggregation; excluded
  funds are listed, not dropped silently.
- **Rationale:** No invented numbers in client-facing output. The principle recurs in D16, D17, D43,
  D55 and `docs/PRD.md` §12.
- **Source:** `OPERATING_MANUAL.md:609-613`.

#### D47 · Variant fill after every bake
`Active` · 13-Aug-2026 (upstream `4e67438`)
- **Context:** `parseAnalytics` merges: a scheme absent from this month's workbook keeps last month's
  holdings under the new date.
- **Decision:** Run `fill_variant_analytics.js` after every bake. It fills from another option of the
  same scheme, preferring Growth/Regular.
- **Rationale:** Options of one scheme share one portfolio.
- **Consequences:** Whatever is still missing must be chased upstream.
- **Source:** `OPERATING_MANUAL.md:785-787, 924-944`.

#### D48 · One hybrid predicate for all four analytics gates
`Active` · 20-Aug-2026 (upstream `d55acea`) · **verified in code**
- **Context:** Four gates inlined `asset_class === 'Hybrid' && product_class === 'Mutual Fund'`,
  dropping SIFs from the analytics.
- **Decision:** `H.inEquityScope`, `H.inDebtScope`, `H.aggEquityScoped` and `H.aggDebtScoped` all call
  `H.isHybridScheme`; the equity aggregator tries the hybrid store, then the equity store.
- **Alternatives / supersedes:** Four inlined tests. Never re-inline them.
- **Source:** `OPERATING_MANUAL.md:789-817`; `site/index.html:2230, 2246, 2254, 2288, 2379`.

#### D49 · PMS/AIF look-through is written in two places
`Active` · 20-Aug-2026 (upstream `6f30601`, `b954ffc`) · **verified in code**
- **Context:** `Centricity_June_Refresh.js` re-assigns 12 PMS/AIF `EQUITY_ANALYTICS` entries from
  May-2026 on every load.
- **Decision:** `merge_pms_aif_analytics.js` writes the block and the sibling's `EQ`. `Holding(%)` is a
  fraction (×100); key on `Corrected Name`; pin scheme names by hand; report unmapped schemes.
  `blocklib.writeBlocks` derives its `</html>` guard from the input file.
- **Rationale:** Otherwise those schemes revert to May data.
- **Consequences:** The workbook can be re-issued mid-cycle; re-check the scheme count. D2 would remove
  the second write.
- **Source:** `OPERATING_MANUAL.md:819-853`; `tools/lib/blocklib.js:37-46`.

#### D51 · Re-key SIF analytics via `sif_raw`
`Active` · 20-Aug-2026 (upstream `d55acea`)
- **Context:** Workbooks name a SIF without its AMC prefix, so its holdings sat under unreachable keys.
- **Decision:** `rekey_sif_analytics.js` joins exactly on the `sif_raw` field the SIF sibling records.
  Run it after every bake, because `parseAnalytics` re-creates the workbook-named keys.
- **Rationale:** An exact join, no fuzzy matching.
- **Consequences:** SIFs absent from the workbooks altogether must be chased upstream, not re-keyed.
- **Source:** `OPERATING_MANUAL.md:897-922`.

#### D52 · `DIRECT_PERF` on MASTER's scale; atomic m-cap split
`Active` · 13-Aug-2026 (upstream `43124a7`)
- **Context:** The Direct parser showed m-cap 100× too large, read wrong column names, and merged a
  partial m-cap split (summing to 108%).
- **Decision:** Match `parseMfMonitor` field for field and scale for scale, with exact headers
  (`YTM (%)`, `Average Maturity Years`, `Ratio`). Take all four m-cap buckets together, blank = 0.
  `DIRECT_PERF` is rebuilt, not merged.
- **Rationale:** `H.toDirect` substitutes these fields wholesale into client-facing output.
- **Consequences:** Regular and Direct m-cap splits must be identical; if not, scale or merge is wrong.
- **Source:** `OPERATING_MANUAL.md:942-969`.

#### D134 - Hybrid YTM in the performance tables and the debt analytics
`Active` - 16-Dec-2026 (the owner's request of 16-Dec-2026, "Hybrid MFs YTMs should be included in the debt analytics", answer "Both"; TASK-107, OPS-12) - **owner decision**
- **Context:** 184 of the 270 Hybrid mutual fund records carry `ytm` and 182 carry `avg_maturity` and `mod_duration` (the figures of the fund's debt holdings), but only the Debt MF tables showed them and the debt analytics had no portfolio figure.
- **Decision:** (A) the Hybrid MF table of Section 4 / Live Output, the deck and the Excel file gets three columns after the market-cap split: YTM (a % like the returns), Avg M and Mod D (years); a missing value is a dash; Hybrid SIFs have none. (B) `H.aggDebtScoped` returns `stats`: YTM, Avg Maturity and Mod Duration weighted by debt amount, a debt fund by its amount and a hybrid fund by its amount x `HYBRID_ANALYTICS[name].db_total`/100, renormalised over the funds that carry the figure (as `H.weightedReturns`), within the Debt tab's exclusion set. Direct bonds, MLDs and added bonds carry no YTM and are left out. Shown on the Debt tab, as a small table on the Debt Analytics slide and as a block on the Excel "Debt Analytics" sheet, each with one footnote giving the cover (the share of the debt exposure that carries a figure; the lowest of the three).
- **Owner addition (16-Dec-2026):** "include hybrids in the modified duration too": Mod D and Avg M of hybrid funds are in the hybrid tables and in the weighted portfolio Mod Duration and Avg Maturity, on the same weights as the YTM (the hybrid fund by its debt part).
- **Kept:** MASTER ytm is a decimal (0.0767 = 7.67%), shown x100; Avg Maturity and Mod Duration are years, never scaled.
- **Source:** `tools/test/hybrid_ytm.test.js`; CHANGELOG 2026-12-16 (TASK-107).

#### D135 - Editable Market Update slides in the downloaded deck
`Active` - 17-Dec-2026 (the owner's request of 16-Dec-2026, "The Market Update slides should be editable", choice "In the downloaded deck (Recommended)", and the four answers below; TASK-108, OPS-14) - **owner decision**
- **Context:** the Market Update section was six pictures of the desk's slides (step B5), so nothing on them could be edited. pptxgenjs 3.12.0 cannot import slides, and no library may be added or upgraded.
- **Decision:** `tools/update_market_slides.js --slides <pictures> --deck <desk .pptx>` also stores the desk's slides as `EXTRA_SLIDES.marketDeck` (a zip: the slides with the corner logo and slide number removed, theme colours and fonts made literal, charts with the desk theme as an override). The full deck is written with a stand-in per market slide (its picture as the background, the logo stamped on it and marked "Logo (Market Update slide)"); `saveMarketDeck` then splices the desk slides in with SheetJS's `XLSX.CFB` (`spliceMarket`, next to `centreXlsx`, D131) and re-reads the result. Owner's answers (16-Dec-2026): (1) "Only the plotted numbers (Recommended)": Edit Data opens a new workbook of the values each chart plots, never the desk's working books (staff names, other sheets, links to desk files); (2) "Yes, same position (Recommended)": the logo is drawn on the market slides, in `LOGO_HEADER` with the ink of the picture's ground, because a master's logo lies behind the desk's own black title band; (3) "Keep as backup (Recommended)": the pictures stay and are the fallback; (4) "Keep the desk's fonts (Recommended)".
- **Fallback:** no `marketDeck` -> the picture slides on the CTY_* masters exactly as before; a splice that cannot run (no zip engine, a broken package, a count mismatch, a slide without the stand-in mark) -> one console warning and the stand-in deck saved as `pptx.write` gave it (pictures, logo on the slide; one export only, since a second pptxgenjs export of the same deck adds table columns; `pptx.writeFile` only when `write()` gives nothing), never an alert.
- **Refused by the tool (exit 1, the month ships pictures):** SmartArt, placeholders other than the slide number, a picture or theme background on the desk layout or master, animations, hidden slides, a colour-map override, a link to an outside file or address, a drawing or picture inside a chart, literal chart data, a file path, server or e-mail address in the text; hidden and off-slide shapes are dropped and named. The manifest keeps the deck's SHA-256 and slide count, never its file name.
- **Alternatives:** native slides on the page itself (not asked for); JSZip from the pptxgenjs bundle (works; CFB is already used and runs in the Node tests); carrying the desk's master and layout (the Centricity logo would then need a second place); converting charts to pptxgenjs charts (loses the desk's formatting).
- **Consequences:** step B5 passes `--deck` and runs `tools/dev/compare_market.ps1` (native slides vs pictures; above its threshold the month ships pictures with `--slides` only). The sibling grows by about 0.32 MB; the full deck shrinks from about 3.6 MB to 1.3 MB. Text in fonts a recipient lacks is substituted by PowerPoint (KNOWN_ISSUES C157). `check_pptx_bounds.js` finds market slides by the logo's alternative text.
- **Source:** `tools/test/market_deck.test.js`; `monthly-updates/2026-11_Nov-2026/_review/TASK-108/` (PLAN, CONTRACT, evidence; local); CHANGELOG 2026-12-17 (TASK-108).

### Monthly tooling & data hygiene

#### D23 · Source-quirk rules for issuers and bonds
`Active` · Aug-2026 (upstream `6c0a751`, `b61f115`)
- **Decision:** `H.parseIssuer` strips coupon, series and maturity from both ends (trailing
  parenthetical first). Normalise non-breaking and doubled spaces. MF Monitor footer rows are not funds.
  A text exit-load cell means missing. Read bond maturity from the name (century typo). Dedupe bonds on
  issuer + maturity.
- **Rationale:** Vendor quirks otherwise fragment issuers and create fake adds and wrong dates.
- **Source:** `OPERATING_MANUAL.md:361-385`.

#### D25 · Join `sebi_mcap` by name; top-10 Large Cap gate
`Active` · 28-Jul-2026 · **verified in code**
- **Context:** A row-position join shipped for about 8 months.
- **Decision:** Join by company name. Gate: the top 10 by market cap must all read "Large Cap".
- **Alternatives / supersedes:** The row-position join.
- **Source:** `OPERATING_MANUAL.md:396-398`; `tools/merge_de_universe.js:4-6, 97-98`.

#### D26 · Direct Equity renames only on strong evidence
`Active` · Sep-2026 data cycle
- **Context:** The Direct Equity universe file has no ISIN, so a renamed company arrives as a new listing.
- **Decision:** Rename in place (stamping `prev_name`) only when the sector matches, market cap is within
  3% and the old name is contained in the new one. Otherwise report the pair.
- **Rationale:** A guess on market cap alone could merge different companies.
- **Consequences:** Each month, set the tool's "new listings" against its "not in this month's file" list.
- **Source:** `OPERATING_MANUAL.md:399-409`.

#### D27 · Find the header row; refuse silent no-ops
`Active` · 13/14-Oct-2026 (upstream `489ee33`, `261cd07`) · **verified in code**
- **Context:** A `>>CTB Output` banner made the expense merge join nothing; a re-issued Direct Equity
  returns file had an empty 5Y column that would have wiped every 5Y return.
- **Decision:** Find the header row by its label (`Scheme Name`, `Company Name`). Refuse to write on 0
  joins or on any wholly empty return column.
- **Alternatives / supersedes:** Reading row 1 as the header.
- **Source:** `OPERATING_MANUAL.md:410-422`; `tools/merge_expense_exitload.js:129-130`;
  `tools/merge_direct_equity_returns.js:118-123`.

#### D32 · Expense ratio and exit load are wired
`Active` · 13-Aug-2026 (upstream `4e67438`)
- **Decision:** `merge_expense_exitload.js` writes `MASTER.expense` and `exit_load`. `Ratio` is the
  total TER; the Regular row's `Direct Plan Ratio` feeds `DIRECT_PERF`. Sanity bound 8%.
- **Rationale:** SIF and long-short schemes genuinely run 4–6% or more.
- **Alternatives / supersedes:** An earlier note saying these were not wired.
- **Source:** `OPERATING_MANUAL.md:564-574`; `tools/merge_expense_exitload.js:122`.

#### D33 · Fund managers from the roster; "current" per scheme
`Active` · 17-Sep-2026 (upstream `1ce60e9`)
- **Context:** The Monitor gives one manager per fund, and AMCs report to different month-ends.
- **Decision:** `merge_fund_managers.js` names the whole team. A manager is current when their `To Date`
  is the scheme's latest and within 90 days of the file's latest date.
- **Alternatives / supersedes:** The Monitor's `[Fund Manager 1]` only.
- **Consequences:** `fund_mgr` is internal only (Master Editor, Section 3 search), so a multi-name value
  is safe.
- **Source:** `OPERATING_MANUAL.md:576-589`.

#### D34 · `AMFI CODE.xlsx` stays unwired
`Active`
- **Decision:** Do not wire it in a refresh; MASTER has no field for it.
- **Rationale:** Adding the field is a feature, not a refresh.
- **Source:** `OPERATING_MANUAL.md:591-592`.

#### D35 · As-on precedence: picker → file name → in-file date
`Active` · 31-Jul-2026 (upstream `c308f8d`)
- **Context:** The 30-Jun workbook's internal date said 29 June.
- **Decision:** `REFRESH.parseMfMonitor` takes the date from the picker, then the file name, then the
  file's own date. `parseSif` mirrors this order.
- **Source:** `OPERATING_MANUAL.md:596-598, 877-878`.

#### D36 · Direct Equity returns and a Listed Direct Equity bucket
`Active` · 31-Jul-2026 (upstream `c308f8d`, `be01d9f`, `174ba4e`)
- **Decision:** `merge_direct_equity_returns.js` bakes 3M–5Y returns onto Direct Equity records, shown
  as pills and as a "Listed Direct Equity" bucket in the Performance Sheet (screen, Excel, PPT). The
  tool takes paths as arguments.
- **Rationale:** No hard-coded admin paths in a public repository (upstream `174ba4e`).
- **Consequences:** Two different files are named "Listed Direct Equity"; only the returns file feeds
  this tool.
- **Source:** `OPERATING_MANUAL.md:560-562, 599-608`.

#### D42 · Bake with the page's own parsers; dry-run by default
`Active (amended by D72: exit codes, atomic writes)` · 13-Aug-2026 (upstream `4e67438`) · **verified in code**
- **Decision:** `bake_month.js` runs the page's inline parsers in a Node `vm` (skipping CDN scripts and
  siblings) and writes the globals back. The monthly order is fixed, with `rename_schemes.js` first.
  Every tool is a dry run unless given `--apply`.
- **Rationale:** A bake equals what the Section 7 uploader would produce; one parser cannot drift.
- **Consequences:** Read the gates before adding `--apply`.
- **Source:** `OPERATING_MANUAL.md:667-688`; `tools/bake_month.js:5-6, 63-72`.

#### D50 · SIF Monitor baked into the SIF sibling; always ÷100
`Active` · 17-Sep-2026 (upstream `1ce60e9`); ÷100 fix 13-Oct-2026 (upstream `828d51e`) · **verified in code**
- **Context:** SIF returns stayed null unless someone uploaded a sheet; later, `parseSif` treated values
  under 1 as already decimal.
- **Decision:** `merge_sif_monitor.js` runs the sibling's own `REFRESH.parseSif` in a `vm`; the sibling
  sets `DATA_DATES.sif` unconditionally; Monitor returns are always ÷100; appended schemes get nothing
  invented (no AMC prefix, no IRR band).
- **Rationale:** One parser; the embedded "—" placeholder is truthy and would otherwise win.
- **Alternatives / supersedes:** Upload-only SIF data. Closes the manual's open item 6.
- **Consequences:** The ±300% gate cannot catch a ÷100 error; spot-check small returns.
- **Source:** `OPERATING_MANUAL.md:855-895`; `site/Centricity_SIF_Refresh.js:97-102`.

### Reckoner / PMS / AIF

#### D54 · PMS performance replaced wholesale; pins by hand
`Active (amended by D75: the pins moved to tools/data/pins.json)` · 20-Aug to 28-Sep-2026 (upstream `d55acea`, `7be34c7`, `ac4347b`) · **verified in code**
- **Context:** The vendor renames schemes, changes sheet names and repeats rows.
- **Decision:** Run PMS before the Reckoner. Replace `PMS_PERFORMANCE.pms` wholesale (`aif`, `benchmarks`
  carried over). Find the sheet by header; keep the richer duplicate row; decide AUM units per column.
  `PMS_PERF_ALIAS` is kept by hand: edit vendor renames in `REPIN` and `PINS` together;
  `pin_pms_alias.js` writes nothing if any pin fails.
- **Rationale:** A wrong pin puts another manager's numbers on a client's fund.
- **Alternatives / supersedes:** Last-row-wins; sheet lookup by tab name.
- **Consequences:** The deck is named for the month it ships; read the as-on date off the slide.
- **Source:** `OPERATING_MANUAL.md:1004-1059`; `tools/merge_pms_performance.js:21, 89, 112`;
  `tools/pin_pms_alias.js:41-61`.

#### D55 · AIF performance from the Reckoner deck
`Active` · 21-Aug-2026 (upstream `2cbaf13`; the manual says 20-Aug)
- **Context:** AIF had no recurring workbook and sat frozen at May-2026; the PMS file covers PMS only.
- **Decision:** `merge_aif_performance.js` parses the deck's AIF grid; benchmarks (with 2Y) come from the
  PMS–EQUITY grid. Blank allocation buckets are not back-filled. Where the deck prints "-", MASTER keeps
  the IRR-band midpoint.
- **Rationale:** The deck is the only recurring source.
- **Alternatives / supersedes:** Frozen May-2026 data. Closes the manual's open item 5.
- **Consequences:** `*`-footnoted rows may be a different series, so large moves can be genuine.
- **Source:** `OPERATING_MANUAL.md:1061-1088`.

#### D56 · Centricity Select from the deck, on 33 fixed categories
`Active (amended by D71)` · 20-Aug-2026 (upstream `d55acea`); `prev_name` resolve 28-Sep-2026 (upstream `b00cb2d`) · **verified in code**
- **Context:** A looser parser created 300 phantom funds; without `prev_name` the Sep-2026 run fell from
  178 to 160 entries.
- **Decision:** Parse performance grids only. `resolve()` tries name → `prev_name` → normalised forms.
  Pin on `sub_category`, never name similarity. Re-read `NARRATIVE` monthly. Report deck buckets with no
  Select category; never auto-add. Write gate: every key exists in MASTER.
- **Rationale:** A Select badge is a house recommendation, not a data point.
- **Consequences:** If the DROPPED list mirrors the NO-MATCH list, stop: it is a join failure. A deck
  product with no MASTER record is a universe change (`add_reckoner_funds.js`). Since D71 the tool
  refuses the mirror, a drop of more than 5% and an emptied category itself.
- **Source:** `OPERATING_MANUAL.md:1090-1156`; `tools/merge_reckoner.js:146-158, 265, 321` (lines as of
  D71, which added the drop gates).

#### D98 - The October deck's "Motilal Oswal Founders Fund Series VII" and "Alchemy Long Term Ventures Fund 3" are our two AIF records
`Active` - 17-Nov-2026 (chat with MOD-03) - **owner decision**
- **Context:** The dry run of the "October 2026" Reckoner deck (OPS-01, 9-Nov-2026; nothing applied) found five Select
  AIFs dropping while the deck listed three names with no record (`docs/project-control/DECISION_LOG.md` DEC-OPEN-36).
  Two of them carry the series numbers of our records: `tools/data/pins.json` pins the previous spellings
  "Motilal Oswal Founders Fund*" and "Alchemy Long Term Ventures Fund*" (the asterisk marks a footnoted series), and the
  live Select entries say "Series VII" and "Series 3". A pin needs the owner (D75).
- **Decision:** In answer to "Are October's "Series VII" and "Fund 3" AIFs the same funds as ours?" the owner first clicked "Ask the desk first", then
  wrote "YEs they are the same fund" (17-Nov-2026, MOD-03 chat). Both deck names are the same funds as our records
  "Motilal Oswal Founders Fund" and "Alchemy Long Term Ventures Fund".
- **Rationale:** the owner's knowledge of the products; the series numbers match (VII and 3).
- **Alternatives / supersedes:** new series added as new products (a2), or a desk confirmation first (a3): not chosen.
  Supersedes nothing; extends D75 with two pins.
- **Consequences:** the refresh run adds "Motilal Oswal Founders Fund Series VII" and "Alchemy Long Term Ventures Fund 3"
  to the `reckoner` pins and the `aif_performance` list of `tools/data/pins.json`, with this decision as the
  confirmation (D75), in a reviewed change; the run is High risk (FILE_OWNERSHIP section 7). The two AIFs keep their
  Select badge and get the deck's performance; the Select drops fall from 12 to about 10 (INFERRED until the dry run is
  repeated). DEC-OPEN-36 (c), (d) and (b) and the AIF performance of the three AIFs the deck leaves out are still open.
- **Source:** `docs/project-control/DECISION_LOG.md` DEC-OPEN-36 (partial answer of 17-Nov-2026); the owner's chat
  message of 17-Nov-2026 (MOD-03). The wording is MOD-03's summary; the owner confirms it (DECISION_LOG section 1.5
  step 2).

#### D101 - Answers for the October Reckoner run and the four labels (DEC-OPEN-11; DEC-OPEN-36 c and part of d)
`Active` - 18-Nov-2026 (chat with MOD-03) - **owner decision**
- **Context:** MOD-03 gave the owner six questions for the desk on 17-Nov-2026 (DEC-OPEN-36 and DEC-OPEN-11); the owner
  answered them on 18-Nov-2026 and attached factsheets.
- **Decision (the owner's words in quotes):**
  1. Karma Capital Jasmine Fund was not dropped on purpose: "Attached performance for Karma" (its factsheet, data as on
     31-Oct-2026). It keeps its Centricity Select entry.
  2. The five gold ETFs (HDFC, ICICI Pru, Mirae Asset, Nippon India BeES, SBI) and 360 ONE Focused Fund and Tata Large
     & Mid Cap Fund: "Keep tracking them". MOD-03's reading (INFERRED, to be confirmed): they keep their Select entries
     and the deck's replacements are added (as D90: existing products stay, additional ones are added).
  3. Add Aionios Alpha Fund I (AIF), Sundaram SISOP (PMS) and Equinova Edge PMS (PMS); "For all three Class is Equity".
     "Sundaram SISOP" is the same product as "Sundaram Alternate - SISOP" ("Yes"). Performance: the attached documents
     (Aionios and Equinova, October 2026; the SISOP product note, September 2026) and, for the latest figures, the APMI
     website ("check APMI for latest performance for the funds which are not yet updated in the deck").
  4. Motilal Oswal Gift City India Equity Fund (Inbound) is Motilal Oswal Alternative Investment (Inbound): "Yes" (C5).
  5. Prism Hybrid Long-Short Fund is run by JioBlackRock Mutual Fund, expected range 9%-11% (C6); Magnum Equity Ex-Top
     100 Long-Short SIF is run by SBI Mutual Fund, expected range 14%-16% (C38).
  6. Mosaic Multiyield is close-ended: Series I has closed subscriptions and Series II is open; add Series II with the
     same return expectation and other terms as Series I (C4).
- **Rationale:** the owner's (and the desk's) knowledge of the products.
- **Alternatives / supersedes:** none chosen against; answers DEC-OPEN-11 and questions (c) and part of (d) of
  DEC-OPEN-36; extends D75 (one more pin, C5) and D90.
- **Consequences:** each item is applied in the October Reckoner run (TASK-020, TASK-029), which is High risk (pins, a
  universe change, label and range edits in the SIF sibling): a change-impact contract, the Guardian pre-check and
  Gate B. Still open (asked separately): Kotak Iconic Fund II and ICICI Prudential Alpha Opportunities (no answer);
  the expected-return ranges and exit loads of the three new products (not given: `add_reckoner_funds.js` would
  inherit a peer-group band); the reading of item 2 and whether Mosaic Series I keeps its badge; the final
  `--accept-drops` count (DEC-OPEN-36 b). Performance from three sources (the deck as on 30-Sep, factsheets as on
  31-Oct, APMI) gives the PMS and AIF table mixed dates under one label (`DATA_DATES.pms`): the run reports the dates
  and asks the owner before it applies them (CLAUDE.md rule 6; KNOWN_ISSUES B1).
- **Source:** the owner's chat message of 18-Nov-2026 (MOD-03 chat), sent with nine files (copied to `monthly-updates/00_INBOX/`, manifest in the October month folder's `_review/`). The wording is MOD-03's summary; the owner confirms it (DECISION_LOG section 1.5 step 2).

#### D102 - October Reckoner run: two Select drops, the keep list confirmed, ranges for the three new products, Mosaic Series I loses its badge, PMS performance as on 30-Sep-2026
`Active` - 18-Nov-2026 (chat with MOD-03) - **owner decision**
- **Context:** D101 left five points open; OPS-02's dry runs of 18-Nov-2026 (read-only) showed what each changes.
- **Decision (the owner's words in quotes):**
  1. Kotak Iconic Fund II and ICICI Prudential Alpha Opportunities: "Drop them from Sele[ct]". They lose their
     Centricity Select entries (2 drops, within the 5% gate; no `--accept-drops`).
  2. "Keep tracking them" (D101 item 2) means: the five gold ETFs, 360 ONE Focused Fund and Tata Large & Mid Cap Fund
     keep their Select entries and the deck's five replacements are added ("Yes").
  3. Expected ranges: Aionios Alpha Fund I 17%-19%; Sundaram SISOP 16%-18%; Equinova Edge PMS 16%-18% (the tool's peer
     band for the two PMS would have been 15%-17%).
  4. Mosaic Multiyield Series I loses its Select entry ("Yes").
  5. "Then Keep the performance as on 30th September for all the PMS." MOD-03's reading (INFERRED; the label is put to
     the owner): the PMS and AIF performance shown on the page and in the deck is as on 30-Sep-2026 for every product,
     from the deck's 30-Sep grid and, where a product has no 30-Sep deck row, from APMI's 30-Sep figures; no 31-Oct
     figure (October factsheets, APMI October) is used in this run.
- **Rationale:** the owner's choice; one as-on date for the PMS and AIF tables instead of mixed dates.
- **Alternatives / supersedes:** keeping the two AIFs; the tool's peer bands; mixed dates under one label: not chosen.
  Item 5 extends D95 (PMS and AIF performance from the Reckoner) to this run.
- **Consequences:** DEC-OPEN-36 is answered (D98, D101, D102). The Reckoner run (TASK-020, OPS-02) writes PMS
  performance as on 30-Sep through a reviewed route (part of TASK-082's scope), which ends the 31-Jul-under-31-Aug
  mismatch of KNOWN_ISSUES B1 if the label becomes "30th September 2026" (DEC-OPEN-04, to be confirmed). Still open:
  Karma Capital Jasmine Fund's performance row (its factsheet is as on 31-Oct), the route through the AIF coverage gate,
  Equinova Edge PMS's exit load and young-fund periods, the Prism record name, the deck's other list changes, a stale
  deck row (Alchemy Leaders of Tomorrow), the five new refresh-only funds of the MF cycle.
- **Source:** the owner's chat message of 18-Nov-2026 (MOD-03 chat), answering MOD-03's five open points of D101 after OPS-02's phase 1 report (local, `monthly-updates/2026-09_Sep-2026/_review/`). The wording is MOD-03's summary; the owner confirms it (DECISION_LOG section 1.5 step 2).

#### D104 - Further desk facts for the October Reckoner run (Karma, Equinova, Alchemy Leaders, AIF categories)
`Active` - 18-Nov-2026 (chat with MOD-03) - **owner decision**
- **Context:** D102 set one as-on date (30-Sep-2026) for the PMS and AIF tables; MOD-03 asked for Karma Capital
  Jasmine Fund's September figures, Equinova Edge PMS's exit load, the status of a deck row and the deck's other
  list changes.
- **Decision (the owner's words in quotes):** (1) Karma Capital Jasmine Fund's September 2026 factsheet was supplied:
  its 30-Sep figures are used. (2) Equinova Edge PMS exit load: "1% for 1 Year" (the owner first wrote "Nil", then corrected it the same day: "Correction Equinova Edge PMS exit load: 1% for 1 Year"). (3) Alchemy Leaders of Tomorrow: "These
  performance list is as of Sep 30, 2026" (the desk's AIF CAT III table, sent as a picture, shows the deck's values).
  (4) "None of them are Gift City funds and don't categorise them as such; Vivriti and Promaft are Cat II AIFs; ICICI
  Prudential PIPE Fund - Cat III AIF" (Vivriti Diversified Bond Fund III, PROMAFT Partners Fund I, ICICI Prudential
  PIPE Fund).
- **Rationale:** the owner's and the desk's product facts.
- **Alternatives / supersedes:** none. Extends D101 and D102.
- **Consequences:** the Reckoner run writes Karma's 30-Sep AIF row (the AIF step then misses only Kotak Iconic Fund II
  and ICICI Prudential Alpha Opportunities, both dropped by D102); the three AIFs of item 4 are not added in this run
  unless the owner asks (no record exists for them today).
- **Source:** the owner's chat messages of 18-Nov-2026 (MOD-03), with the factsheet (filed locally in
  `monthly-updates/2026-09_Sep-2026/`). The wording is MOD-03's summary; the owner confirms it.

#### D105 - The October Reckoner run as approved: the PMS/AIF label, the blanks, the derived figures, the name links and the AIF override
`Active` - 18-Nov-2026 (chat with MOD-03) - **owner decision**
- **Context:** OPS-02's plan for the Reckoner run (contract v2.1, Guardian re-check GO WITH CONDITIONS) left eleven points
  and one display question for the owner. MOD-03 put them as one list, each with a recommendation.
- **Decision:** The owner chose the button "Approve all" (the other button was "I'll answer each"; 18-Nov-2026, MOD-03
  chat) in answer to "Do you approve the October Reckoner list as recommended?". The recommendations so approved:
  1. The PMS and AIF tables are labelled "as on 30th September 2026" (answers DEC-OPEN-04).
  2. Return fields with no 30-Sep source are blanked, and each fund shows one expected figure from its current band
     (the stored mid-points that would mix two bands are blanked too: about 50 fields, the exact list from the dry run).
  3. The 30-Sep period returns of ICICI Pru Contra, AlfAccurate IOP, Julius Baer Premier Focused and Abakkus Diversified
     Alpha are derived from APMI's monthly series; Equinova Edge PMS's from the manager's monthly table.
  4. Those APMI rows keep their 31-Jul AUM and older market-cap splits.
  5. Five PMS name links (Burman, Julius Baer, Phillip, Equinova Edge, Sundaram SISOP) and APMI's "AAA India
     Opportunity PMS" = our AlfAccurate IOP.
  6. A new owner-only override in the AIF step: exactly three named AIFs lose their row (Kotak Iconic Fund II, ICICI
     Prudential Alpha Opportunities, Karma Capital Jasmine Fund); Karma's row is then written from its 30-Sep factsheet.
  7. Phillip Conservative Credit: the Growth option figures.
  8. Mosaic Multiyield Series II exit load: "Close Ended; Avg 5 years".
  9. SageOne Core PMS: the deck's figures (the vendor row is frozen at about 30-Nov-2023).
  10. Karma Capital Wealth Builder AUM: the vendor figure (about 296 Cr) stays until the owner confirms which figure is
      the strategy's AUM.
  11. Neo Yield Enhancer: net 30-Sep figures are asked from Neo or APMI; until they arrive the current net figures stay
      (the deck's gross figures are not used).
- **Rationale:** the owner accepted MOD-03's recommendations.
- **Alternatives / supersedes:** answering point by point; keeping stored mid-points that mix two bands: not chosen.
  Answers DEC-OPEN-04 (KNOWN_ISSUES B1 closes when the run is merged).
- **Consequences:** OPS-02 runs the Reckoner run (TASK-020, TASK-029) under contract v2.1 with these inputs; it is High
  risk and needs the owner's yes on the final summary before its merge. Open owner actions: Karma Capital Wealth
  Builder's strategy AUM; Neo's net 30-Sep figures. Deferred: the Prism record name (C6), the five new refresh-only MF
  funds (added by hand in the October funds run, MOD-03's earlier recommendation, INFERRED as covered by this approval). The same day the owner made the October analytics the first priority ("Update the analytics to October as a first priority task"): the analytics run (D100, with the D96 renames first) goes before this run.
- **Source:** the owner's chat answer of 18-Nov-2026 (MOD-03). The wording is MOD-03's summary; the owner confirms it.

#### D108 - The November 2026 Reckoner run (data as on 31-Oct-2026), as recommended
`Active` - 20-Nov-2026 (chat with MOD-03) - **owner decision**
- **Context:** OPS-02's read-only dry runs of "Monthly Investment Reckoner - November 2026" (data as on 31-Oct-2026) left
  twelve points for the owner; MOD-03 put them as one list with a recommendation each.
- **Decision:** The owner chose the button "Approve all" (the other button was "I'll answer each"; 20-Nov-2026, MOD-03
  chat). So approved:
  1. Alchemy Long Term Ventures Fund 3 left the deck: it leaves Centricity Select and its AIF performance row goes.
  2. Karma Capital Jasmine Fund (kept by D102): its 31-Oct row from its October factsheet; AUM stays the stored figure;
     the AIF step uses `--accept-missing 2` (Karma Jasmine, Alchemy LTV 3) and the one-off script then writes Karma.
  3. DSP Small Cap Fund joins Select without rationale text until the desk sends it.
  4. Campus Fund III, no longer in the deck, is removed from the `NARRATIVE` list in `tools/merge_reckoner.js`.
  5. Maverick Simulation Solutions (new unlisted equity) is not added in this run.
  6. Neo Yield Enhancer keeps its 31-Jul net row (the deck gives gross figures only); the desk is asked for net figures.
  7. Karma Capital Wealth Builder keeps the vendor AUM (295.65 Cr) until the owner confirms the deck's figure applies.
  8. The four APMI-sourced PMS (ICICI Pru Contra, AlfAccurate IOP, Julius Baer Premier Focused, Abakkus Diversified
     Alpha): APMI's own reported 31-Oct figures are used (they exist for all four; no derivation).
  9. Equinova Edge PMS AUM: 438 Cr as on 31-Oct-2026 from the deck.
  10. Buoyant Capital's SI (as on 30-Sep in the deck) and three unchanged AIF AUMs are accepted as printed, noted in the
      update log.
  11. The 31-Oct PMS rows are written with the reviewed one-off script route of October (TASK-082 builds the tool).
  12. The D105 one-figure null rule is re-applied after the write, its list shown before the apply.
- **Rationale:** the owner accepted MOD-03's recommendations.
- **Alternatives / supersedes:** answering point by point: not chosen. Extends D98, D101, D102, D105.
- **Consequences:** OPS-02 runs the November Reckoner run (High risk: contract, Guardian pre-check, Gate B, the owner's yes
  before the merge).
- **Source:** the owner's chat answer of 20-Nov-2026 (MOD-03). The wording is MOD-03's summary; the owner confirms it.

### Risk matrix

#### D43 · Node route into `RISK_MATRIX`; drop `c`
`Active` (premise reopened) · 18-Sep-2026 (upstream `8e49d3a`) · **verified in code**
- **Context:** The outgoing machine had no Python, so `build_risk_matrix.py` (the canonical derivation,
  and the only source of `c` and `RISK_MATRIX_BENCH_SD`) could not run.
- **Decision:** `merge_risk_matrix.js` ingests the pre-computed `Fund Risk Ratios & 3Y Rolling`
  workbook, drops `c` (3Y CAGR) and leaves `RISK_MATRIX_BENCH_SD` as it was (now stale).
- **Rationale:** The UI and PPT export read nine keys, not `c`; an old CAGR under a new date is stale data.
- **Alternatives / supersedes:** The Python route.
- **Consequences:** Python 3.14 with pandas, numpy and openpyxl is now installed on the owner's machine,
  but the Python route is not validated against pandas 3.x. Whether to return to it is open (not chosen: D86).
- **Source:** `OPERATING_MANUAL.md:691-709`; `tools/merge_risk_matrix.js:13, 175`.
- **Note (2-Nov-2026):** `merge_risk_matrix.js` stays the only writer; the producer of its input workbook changes from October (D86).

#### D44 · Risk joins via `prev_name` and plan-base; ambiguity refuses
`Active` · 18-Sep-2026 (upstream `8e49d3a`)
- **Context:** The risk workbook uses pre-rename names.
- **Decision:** Join exact → `prev_name` → plan-base (the unique Growth/Regular row); an ambiguous match
  refuses the write. The `DATA_DATES.riskMatrix` line is rewritten directly, not through `blocklib`.
- **Rationale:** Renamed funds would otherwise drop out silently; the hand-formatted `DATA_DATES` object
  would not survive a `blocklib` round-trip.
- **Source:** `OPERATING_MANUAL.md:711-721`.

#### D45 · Data Flags are not surfaced in the UI
`Superseded by D74` (19-Oct-2026) · 18-Sep-2026
- **Context:** In the 30-Sep-2026 file, 45 funds show risk stats the source flags as unreliable (NAV
  split, or β < 0.30).
- **Decision:** Pending: add a UI marker (a flag on `RISK_MATRIX` records plus a footnote).
- **Rationale:** It is a feature, not a refresh.
- **Consequences:** Until then these numbers show without warning in a client-facing tab.
- **Source:** `OPERATING_MANUAL.md:723-735, 1213-1217`; `docs/PRD.md` §14 item 3.

#### D58 · Rf = 4.5%, pending desk confirmation
`Open`
- **Context:** The risk-matrix ratios use Rf = 4.5% as the desk convention; the manual notes the 91-day
  T-Bill at about 5.26%.
- **Decision:** Pending: re-confirm with the desk.
- **Source:** `OPERATING_MANUAL.md:1221-1222`; `docs/PRD.md` §14 item 11.
- **Update 2-Nov-2026:** the owner kept 4.5% for now (D84); the desk's confirmation (DESK-15) is still
  pending, so this entry stays Open.

#### D84 - Rf stays 4.5% for now
`Active` - 2-Nov-2026 (chat with MOD-02) - **owner decision**
- **Context:** The risk ratios (Sharpe, Sortino, Treynor, Jensen alpha) use Rf = 4.5%, a "standing desk
  convention" whose source is unverified (`docs/KNOWN_ISSUES.md` C11); D58 recorded it as pending desk
  confirmation; the manual notes the 91-day Treasury Bill at about 5.26%. DEC-OPEN-02 put the question to the
  owner on 2-Nov-2026: keep 4.5%, or use the desk's own house rate.
- **Decision:** The owner chose the button 'Keep 4.5% for now', one of two that MOD-02 offered in chat on
  2-Nov-2026 (answer received 08:02 UTC; the other button was 'Use desk's rate'). The desk is still asked
  where 4.5% comes from and which rate it uses (DESK-15); D58 stays Open for that confirmation. Adopting a
  different rate needs a new owner decision.
- **Rationale:** MOD-02's reading, not stated by the owner: continuity with the live table and earlier
  months; changing Rf would change every ratio.
- **Alternatives / supersedes:** Use the desk's house rate now: needs the desk's answer and changes every ratio
  at the next build.
- **Consequences:** MOD-02's reading, conditional on DEC-OPEN-01: if a risk-ratio builder is made (TASK-022)
  it uses 4.5% as one documented constant; C11 stays open until the desk answers; reversible by rebuilding
  with another rate.
- **Source:** `docs/project-control/DECISION_LOG.md` DEC-OPEN-02 (section 1.6); the owner's chat answer of
  2-Nov-2026 (MOD-02). The wording of D84 and D85 is MOD-02's summary of the owner's button answers; the
  owner confirms it at Gate E (DECISION_LOG section 1.5 step 2).
- **Note (2-Nov-2026, later):** the MF Screener data pack states Rf 4.5% in its definitions, equal to this decision; the bridge tool planned in TASK-022 refuses a pack whose stated Rf is not 4.5% (see the update-log, section 7 T1 gates). DEC-OPEN-01 is answered (D86): no in-house builder is planned; read 'builder' in the Consequences above as the planned bridge tool of TASK-022 (D84: it is to refuse a pack whose stated Rf is not 4.5%; D85: cannot be met from the pack data, see DEC-OPEN-30).

#### D85 - Sortino stays the textbook formula
`Active (superseded for the Portfolio Matrix by D92)` - 2-Nov-2026 (chat with MOD-02) - **owner decision**
- **Context:** The Sortino ratio has two definitions in the live history: the June 2026 workbook used the
  semi-deviation (the standard deviation of the negative excess returns); the August 2026 workbook, the live
  September `RISK_MATRIX` and the in-house calculator use the textbook form (the root-mean-square of the
  negative excess returns over all days). The desk never approved the change; on September data the two forms
  differ by 0.04 on average and 0.27 at most (`docs/KNOWN_ISSUES.md` C35).
- **Decision:** The owner chose the button 'Keep textbook', one of two that MOD-02 offered in chat on
  2-Nov-2026 (answer received 08:52 UTC; the other button was 'Return to June's'). The textbook formula is
  the root-mean-square of the negative excess returns over all days, as in the live September table.
- **Rationale:** MOD-02's reading, not stated by the owner: it is what the live table and the last two months
  show; clients see no change.
- **Alternatives / supersedes:** Return to June's semi-deviation form: matches the earlier months and the
  Python tool but changes today's numbers.
- **Consequences:** MOD-02's reading, conditional on DEC-OPEN-01: if a builder is made (TASK-022) it
  implements exactly that formula; tools/build_risk_matrix.py implements June's form and would have to be
  changed before it is used; June's Sortino values are not comparable with later months; KNOWN_ISSUES C35
  carries a note; reversible by rebuilding.
- **Source:** `docs/project-control/DECISION_LOG.md` DEC-OPEN-03 (section 1.6); the owner's chat answer of
  2-Nov-2026 (MOD-02). The wording of D84 and D85 is MOD-02's summary of the owner's button answers; the
  owner confirms it at Gate E (DECISION_LOG section 1.5 step 2).
- **Note (2-Nov-2026, later):** the MF Screener data pack's Sortino is not the textbook form; see D86 and DEC-OPEN-30. DEC-OPEN-01 is answered (D86): no in-house builder is planned; read 'builder' in the Consequences above as the planned bridge tool of TASK-022 (D84: it is to refuse a pack whose stated Rf is not 4.5%; D85: cannot be met from the pack data, see DEC-OPEN-30).
- **Note (9-Nov-2026):** superseded for the Portfolio Matrix from the October cycle by D92 (the MF dashboard's Sortino, with a note
  under the table).

#### D86 - The NAV and risk-ratio inputs come from the MF dashboard (the owner's answer to DEC-OPEN-01); MOD-02 reads it as the Screener's monthly data pack (INFERRED)
`Active (extended by D93)` - 2-Nov-2026 (chat with MOD-02) - **owner decision**
- **Context:** `docs/KNOWN_ISSUES.md` B8: the two inputs of the Portfolio Matrix (inbox rows 12 "Fund Risk Ratios &
  3Y Rolling" and 17 "NAV Data") were made in-house by the outgoing owner, and nobody makes them now. DEC-OPEN-01
  asked the owner who should (MOD-01 on 27-Oct-2026 at 12:28 UTC, and MOD-02 again on 2-Nov-2026). Step 10 of the
  October MF cycle (`tools/merge_risk_matrix.js`) needs the input; without it the Portfolio Matrix keeps
  "30 Sep 2026".
- **Decision:** The owner's words, typed in the MOD-02 chat on 2-Nov-2026 shortly after the two attached packs were
  saved at 14:19 UTC (the address of the sign-in-only page is replaced here by a placeholder and must not appear
  in any repository document): "DEC-OPEN-01: who makes the NAV Data and Fund Risk Ratios workbooks from October? -
  Get it from [address of the MF dashboard]. The owner will share excel files every month like the attached".
  Attachments: `pr-datapack_2026-10-15_PROVISIONAL.zip` and `pr-datapack-backfill_2026-10-15.zip`. They are JSON
  and CSV packs (export contract `pr-datapack-v1`, exporter 1.0.0), not Excel workbooks. The page behind the
  address is the Centricity Mutual Fund Screener (sign-in only, access limited to invited users); MOD-02 did not and must not
  sign in. MOD-02's reading (INFERRED, not stated by the owner): the two inputs are not rebuilt
  in-house; from the October 2026 cycle the Portfolio Matrix (the `RISK_MATRIX` block) is fed from the Screener's
  monthly data pack, which the owner shares.
- **Rationale:** MOD-02's reading, not stated by the owner: no in-house producer exists and the owner chose not to
  rebuild one.
- **Alternatives / supersedes:** The three options put to the owner in DEC-OPEN-01 were not chosen: port the
  in-house toolchain to Node (the documented recommendation), validate the Python tool, or ask the desk.
  Supersedes nothing: D43 stays in force (only the producer of its input changes), and D85 cannot be carried out
  from the pack's data (DEC-OPEN-30).
- **Consequences:** The read-only analysis of 2-Nov-2026 (the two packs, the live page and the local September
  workbooks; `docs/update-log/2026-11-02_datapack-feasibility.md`) found the following. NONE of these changes had
  been accepted by the owner yet (see the note of 9-Nov-2026 at the end of this entry): they were put to the owner as DEC-OPEN-30 (the Sortino form, which conflicts with
  D85), DEC-OPEN-31 (the other changes), DEC-OPEN-32 (permission to show the computed ratios on the public page
  and in client decks) and DEC-OPEN-33 (use of a PROVISIONAL pack).
  - The packs: 2,090 funds, cycle date 15-Oct-2026 (returns as on 15-Oct-2026, holdings month-end 30-Sep-2026),
    with month-end NAV history, 1-year and 3-year risk blocks, benchmarks and the AMFI scheme code; the file
    hashes match the manifests. The October pack is PROVISIONAL because one blocking check failed (the 95%
    price-history rule for stock prices), which the risk figures do not read; the backfill pack is final.
  - Identity, by name alone: 1,076 of the 1,088 `RISK_MATRIX` keys match (1,043 exactly, 33 through the previous
    name); 12 do not, and 6 JioBlackRock Regular keys land on Direct-plan rows (a plan guard is needed).
  - Agreement with the live 30-Sep-2026 table on clean funds (15-Oct pack): Beta and Correlation about 100% within
    tolerance, standard deviation 98%, Down Capture 97%, 3Y Rolling 86%, Sharpe 77% (90% against the 15-Sep
    cycle), Information Ratio 66%, derived Jensen alpha 69%; no percent/decimal slip.
  - Definitions that differ from the live table: Sortino is the mean excess return over the standard deviation of
    the negative-excess days (the June 2026 form; DEC-OPEN-30) (tested on the 15-Aug and 15-Sep-2026 packs; the
    15-Oct daily series was not available; the 15-Oct definitions file states the same formula); Alpha is excess
    return, not Jensen (Jensen can be derived); each fund has its own benchmark (the label changes for about 554 of
    1,029 funds; Beta, Correlation, Information Ratio, Down Capture and Alpha change meaning for about 264 of 593
    funds); the window is the trailing 3 years to the cycle date, and no risk block carries an as-on field.
  - Coverage and flags: only funds with a full 3-year record get ratios (Beta 966 -> 593 funds; standard
    deviation, Sharpe and Sortino 966 -> 636; 3Y Rolling 433 -> 451), so the merge gate "funds with metrics did
    not shrink" would stop the merge; the 33 flagged funds (28 split, 5 low correlation) lose the dagger: the pack
    handles NAV splits itself and measures the 5 low-correlation funds against their own indices.
  - D84 stands: the pack states Rf 4.5%, and a check against its published Sharpe ratios agrees. D85 cannot be
    implemented from the pack's data (DEC-OPEN-30). D43 stays: `tools/merge_risk_matrix.js` is still the
    production route and the only writer of `RISK_MATRIX`; only the producer of its input changes.
  - TASK-022 is re-scoped (`docs/project-control/TASK_REGISTER.md`) and `docs/KNOWN_ISSUES.md` C46 records the
    differences. MOD-02's recommended route, not yet approved or built: a new tool turns an extracted pack folder
    into the existing `Fund Risk Ratios & 3Y Rolling` workbook layout; the merge tool gains an owner-only override of
    the coverage gate (the flag name is to be fixed in the TASK-022 contract; `--allow-coverage-drop` already exists for the
    Direct Equity tool with another meaning); `.gitignore` gains `pr-datapack*/` and `datapack/`; about 6 working
    days (INFERRED), risk class HIGH. If it is not ready at step 10 of the October cycle (about 13-17-Nov-2026), the
    cycle runs without step 10 and the page keeps "30 Sep 2026".
- **Source:** `docs/project-control/DECISION_LOG.md` DEC-OPEN-01 (section 1.6) and DEC-OPEN-30 to DEC-OPEN-33; the
  owner's chat answer of 2-Nov-2026 (MOD-02); `docs/update-log/2026-11-02_datapack-feasibility.md`. Only the quoted
  sentence is the owner's: the rest of D86 is MOD-02's summary, findings and reading, and the owner confirms it at
  Gate E (DECISION_LOG section 1.5 step 2).
- **Note (9-Nov-2026):** of the four questions listed under Consequences, three are answered. DEC-OPEN-30 (the Sortino form): "Dashboard's, with note" = D92 (supersedes D85 for the matrix).
  DEC-OPEN-31 (the other changes): "Accept all four" = D93 (extends D86). DEC-OPEN-32 (permission to show the
  computed ratios): the owner chose the button "Yes, they may" (the other button was "Ask the team first"; 9-Nov-2026
  09:02 UTC, MOD-02 chat) in answer to the question "May the dashboard's ratios appear on the public page and in
  client decks?". MOD-02's text beside the question also said that the same permission covers describing the data
  pack's file layout in the public repository, with only counts, dates and short hashes in update logs and never
  fund-level pack values; the click is read as covering that too (INFERRED: the question line named only the
  ratios). The chat does not record whether the dashboard's owner and compliance were asked. DEC-OPEN-33 (a
  provisional pack) is open.

#### D92 - The Portfolio Matrix shows the MF dashboard's Sortino from October, with a note (supersedes D85 for the matrix)
`Active` - 9-Nov-2026 (chat with MOD-02) - **owner decision**
- **Context:** D85 (2-Nov-2026) kept the textbook Sortino formula. The MF dashboard's data pack, the planned source of
  the risk table from October (D86; the reading is INFERRED), uses another form (the one the June 2026 table used),
  and the textbook form cannot be rebuilt from the pack (`docs/project-control/DECISION_LOG.md` DEC-OPEN-30,
  section 1.6).
- **Decision:** The owner chose the button "Dashboard's, with note" (the other button was "Leave it blank";
  9-Nov-2026 08:43 UTC, MOD-02 chat) in answer to the question "Which Sortino formula should the October risk table
  use?". That is option (a) of DEC-OPEN-30: the Portfolio Matrix shows the MF dashboard's Sortino from the October
  cycle, with a one-line note under the table, and a textbook field is to be asked from the dashboard team for a
  later pack.
- **Rationale:** MOD-02's reading, not stated by the owner: the whole table is refreshed with the dashboard's own
  number rather than left blank or held (INFERRED).
- **Alternatives / supersedes:** Supersedes D85 for the Portfolio Matrix only. Leaving the Sortino column blank until
  a textbook figure exists: not chosen. Holding the whole October matrix at 30 Sep 2026: described in the chat text,
  not a button, not chosen.
- **Consequences (INFERRED, MOD-02's reading):** the bridge tool (TASK-022) maps the pack's Sortino; the note under
  the table says that the form changed (October is not comparable with August and September in this column);
  `docs/KNOWN_ISSUES.md` C35 and C46 and TASK-022's acceptance are updated in the register sweep; the request for a
  textbook field goes to the dashboard team (TASK-078); the October cycle still keeps "30 Sep 2026" if the bridge is
  not ready at step 10 (D86, D93; DEC-OPEN-33 is still open).
- **Source:** `docs/project-control/DECISION_LOG.md` DEC-OPEN-30 (section 1.6); the owner's chat answer of
  9-Nov-2026 08:43 UTC (MOD-02). The wording is MOD-02's summary of the owner's button answer; the owner confirms
  it (DECISION_LOG section 1.5 step 2).

#### D93 - The Portfolio Matrix accepts the four other changes of the MF dashboard's data (extends D86)
`Active` - 9-Nov-2026 (chat with MOD-02) - **owner decision**
- **Context:** The MF dashboard's data pack (D86) does not calculate the risk table the way the page's table (as on
  30-Sep-2026) is calculated. Besides the Sortino form (D92), four things change (`docs/project-control/DECISION_LOG.md`
  DEC-OPEN-31, section 1.6): (a) the date; (b) coverage; (c) benchmark and alpha; (d) daggers and wording.
- **Decision:** The owner chose the button "Accept all four" (the other button was "Hold the table"; 9-Nov-2026
  08:54 UTC, MOD-02 chat) in answer to the question "Accept all four changes the dashboard's data brings to the risk
  table?". MOD-02's chat text described them as: (a) the table carries the pack's date (15-Oct-2026 for the pack in
  hand), not a month-end; (b) only funds with a full three-year record get ratios: about 370 of today's 966 funds
  lose their five benchmark-based ratios (Beta, Correlation, Information Ratio, Down Capture, Alpha) and show
  dashes, and the standard deviation, Sharpe and Sortino columns go from 966 to 636 funds (figures of the
  2-Nov-2026 analysis), and the tool's "number of funds must not shrink" check (the merge tool's gate "funds with
  metrics did not shrink") "would be waived once, by me, after you've seen the list of funds affected"; (c) each fund
  is compared with its own benchmark (the label changes
  for about 554 funds) and Alpha is derived as Jensen's alpha, as the page's wording says; (d) the 33 warning
  daggers go (the dashboard adjusts for NAV splits itself) and the tab's hint text changes to "funds without a full
  three-year record".
- **Rationale:** MOD-02's reading, not stated by the owner: the whole table is refreshed, each fund against a
  benchmark that fits it, without an in-house toolchain to maintain (INFERRED).
- **Alternatives / supersedes:** Accepting with changes, and holding the whole matrix at 30 Sep 2026: not chosen.
  Extends D86; D92 settles the Sortino form.
- **Consequences (INFERRED, MOD-02's reading):** the bridge tool (TASK-022) follows (a) to (d); the one-time waiver of
  the coverage check is an owner-only override that is used only after the owner has read the list of the funds that
  lose their ratios (that approval is still to come, and MOD-02 applies the override only on it); the hint text is
  one small `site/index.html` change that ships with the first pack-fed table, not before; the update log records each month the counts of the funds that gain or
  lose ratios; the October figures are not comparable with September in Sortino, the five benchmark-based columns
  and coverage; if the bridge is not ready at step 10 of the October cycle the table keeps "30 Sep 2026" (D86;
  DEC-OPEN-33 is still open).
- **Source:** `docs/project-control/DECISION_LOG.md` DEC-OPEN-31 (section 1.6); the owner's chat answer of
  9-Nov-2026 08:54 UTC (MOD-02). The wording is MOD-02's summary of the owner's button answer; the owner confirms
  it (DECISION_LOG section 1.5 step 2).

#### D136 - The Portfolio Matrix is fed from the MF Screener data pack (the bridge tool), first as on 15-Oct-2026
`Active` - 17-Dec-2026 (the owner's answers through the Moderator MOD-06) - **owner decision**
- **Context:** D86, D92 and D93 settled the source and the definitions; the bridge (TASK-022) was never built and the
  table kept 30-Sep-2026 (KNOWN_ISSUES B8, C46). On 17-Dec-2026 the owner sent the Screener's backfill pack (cycles to
  15-Oct-2026, exporter 1.2.1, final) and chose "Build and publish 15-Oct".
- **Decision:** `tools/datapack_risk_workbook.js` turns an extracted pack into the existing risk-ratios workbook and
  `tools/merge_risk_matrix.js` stays the only writer of `RISK_MATRIX` (D43). The owner's answers of 17-Dec-2026:
  A "Accept the dashes (Recommended)": the coverage gate is waived by the owner-only `--accept-metrics-drop <N>` at the
  dry run's count, provided it equals the 364-key preview (it did); B "Link all 10 (Recommended)": ten spelling pairs
  as `risk_pack` pins in `tools/data/pins.json` (D75: one pins file); C "Use this wording (Recommended)", then "Use
  the corrected note (Recommended)": the tab hint and the deck note as now in the page (Jensen from 3-year returns and
  Beta, Correlation from R-squared, each fund against its own benchmark, the Sortino note, and the dash = not available:
  debt, hybrid, gold/silver, no full three-year record, or benchmark data not current or a price index).
- **Rationale:** the smallest route: the proven merge path is unchanged without the flag (byte-identical), and the
  workbook stays readable by the owner.
- **Alternatives / supersedes:** a native pack reader writing the page itself (Option 2 of the 2-Nov analysis), and
  holding the table at 30-Sep-2026 (Option 3): not chosen. Extends D86 and D93.
- **Consequences:** risk data as on the pack's cycle date (15-Oct-2026), 602 of 1,088 funds with Beta, 0 daggers;
  the override is owner-only and its use in a later refresh makes that refresh High risk; the JioBlackRock Regular keys
  show dashes (the pack has only their Direct plan); asks to the Screener team (TASK-078): the stale BSE TRI series and
  the missing UTI Nifty 50 Index Fund. Detail: `docs/update-log/2026-12-17_task-022-risk-matrix-datapack.md`.
- **Source:** the Moderator's relay of the owner's answers (17-Dec-2026); TASK-022.

#### D137 - The risk ratios are withheld until the next MF Screener data pack
`Active` - 18-Dec-2026 (the owner's request and answers to the Moderator MOD-07) - **owner decision**
- **Context:** the Portfolio Matrix shows the pack's risk ratios as on 15-Oct-2026 (D136), with seven open follow-ups
  (`monthly-updates/2026-12_Dec-2026/_review/TASK-022/OWNER_FOLLOWUPS.md`, local). On 18-Dec-2026 the owner asked not to
  show the ratios until the latest pack arrives, and to have the route ready so that the new pack shows them at once.
- **Decision:** the owner's three answers: "Pack ratios only" (the Portfolio Matrix tab and its deck slide; the
  Reckoner ratio tiles on the fund cards and the PMS ratios stay); "Remove the tab" (no tab while withheld, not a
  notice); "Hand it to Claude" (the pack goes to `monthly-updates/00_INBOX` and through steps 10a and 10b; no upload
  button). The switch is a date comparison: `H.riskRatiosShown()` is false while `DATA_DATES.riskMatrix` equals
  `window.RISK_MATRIX_WITHHELD` (now "15 Oct 2026"), and then the tab, the full deck's matrix slide, the "risk ratios"
  date in the header and the fund-card dagger are left out. Step 10b writes a newer date, so they come back with no
  further edit. To withhold again: set `RISK_MATRIX_WITHHELD` to the current `DATA_DATES.riskMatrix`. To show the
  current figures early: set it to `null`. Both are page edits that go through a branch and a PR.
- **Rationale:** the smallest route: no tool change (`merge_risk_matrix.js` matches only the `DATA_DATES.riskMatrix`
  line), no data removed, and nobody has to remember to switch it back on.
- **Alternatives / supersedes:** an upload button on the portal (it would change one browser only and publish
  nothing); removing the `RISK_MATRIX` data (it would break the merge gates); a notice in place of the tab. Not
  chosen. Extends D136.
- **Consequences:** a pack with the same as-on date as the withheld one stays hidden; the per-tab "Download slide"
  for the matrix is unreachable while the tab is gone; tests cover both states (`pptx_layout`, `labels_notes`,
  `status_notes`).
- **Source:** the owner's chat answers of 18-Dec-2026 to MOD-07; TASK-111.

#### D138 - A provisional data pack may feed the risk ratios when only the stock-price rule fails
`Active` - 18-Dec-2026 (the owner's answers to the Moderator MOD-07) - **owner decision**
- **Context:** the 15-Dec-2026 MF Screener pack (exporter 1.2.2) is PROVISIONAL with one blocking failure: in
  `stock_prices_month_end.json` 75.84% of the domestic held ISINs have 36 monthly points, short of the 95% rule.
  Step 10a refused every provisional pack (D136). Steps 10a and 10b read only `definitions.json` and `funds.json`:
  the risk ratios come from fund NAVs and benchmark series, not from stock prices.
- **Decision:** the owner accepts a provisional pack for the risk ratios when the stock-price rule is its only blocking
  failure, and asked to publish when every check passes. `tools/datapack_risk_workbook.js` has the OWNER-ONLY flag
  `--accept-provisional-stock-prices`: with it, the validation gate passes only when the manifest says provisional
  and `blocking_failures` 1, `VALIDATION_FAILED.md` lists exactly one item, `VALIDATION_REPORT.md` has
  "## Blocking (1)" with the same single item, both files match the manifest's SHA-256, and the item is the
  `stock_prices_month_end.json` 95% rule (an anchored pattern). Anything else fails closed. On a final pack the flag
  has no effect; without it the tool behaves and prints exactly as before. Its use prints an OWNER OVERRIDE line and
  is named in the workbook's methodology row. The page shows the pack's as-on date (15 Dec 2026) with no
  provisional mark: the provisional state is about stock prices, which steps 10a and 10b do not read.
- **Rationale:** the failing rule concerns data the risk ratios do not use; a tight, named condition keeps every
  other validation failure blocking.
- **Alternatives / supersedes:** waiting for a final pack (the ratios stay withheld under D137); a general "accept
  provisional" switch (too broad). Not chosen. Amends D136's "a provisional pack is refused" for this one case.
- **Consequences:** a refresh that uses the flag is High risk (not routine, `docs/MONTHLY_UPDATE_PROCESS.md` step
  10a) and its update log names the use. With the same change the tool reads `definitions.json` from the 1.2.2
  wrapper (`records`) only when the wrapper's contract and cycle equal the pack's; the tripwires are unchanged.
  First use: the 15-Dec-2026 pack, `DATA_DATES.riskMatrix` "15 Dec 2026", so `H.riskRatiosShown()` is true again.
- **Source:** the owner's answers of 18-Dec-2026 to MOD-07; TASK-113.

#### D139 - The Centricity Global Private Client logo, and a gold accent kept on every surface
`Active` - 18-Dec-2026 (the owner's request and answers to the Moderator MOD-07; TASK-114) - **owner decision**
- **Context:** the owner asked for another logo, from a picture: the Centricity mark and wordmark with "Global Private Client"
  in a gold script, named "Centricity Global Private Client". D119 point 2 never recolours a logo with a second colour; it
  gets a plate where most of it would be lost, so a white-and-gold logo would sit on a dark box on the white slides.
- **Decision:** (1) a third preset, built from the OneDigital preset's top part (the desk's own mark and wordmark, D119: not
  redrawn) with "Global Private Client" set in Edwardian Script ITC in the dashboard gold #BD9568 (the owner chose this script
  over Monotype Corsiva). (2) The owner: "Black + Gold on a white background and White + Gold on black background. The box should
  not be colored and only the logo should show": `logoInk` reports `accent` when every coloured pixel is the Centricity gold
  (each channel within 40 of #BD9568) and the rest is one neutral tone; `trimLogo` then redraws only the neutral pixels in
  the other ink, keeps the gold and sets no plate. Any other colour keeps D119 point 2. (3) In the page header, which runs
  black to gold, such a logo is drawn all white (`onHeader`; the owner's choice), as the gold line was lost on the gold end.
- **Consequences:** the default Centricity logo and OneDigital (one tone) are unchanged; an uploaded white or black logo whose
  only colour is the Centricity gold now behaves like the new preset. The tagline is a raster of Edwardian Script ITC: its use
  in a brand mark was logged as C163 and closed 21-Dec-2026: the owner confirmed the licence allows it. `tools/test/logo_ink.test.js` 58 -> 65 checks.
- **Update 18-Dec-2026 (owner):** "Increase the font size of the text in gold so it becomes easily readable": the line now runs
  from under the mark to the end of the wordmark (about 25% larger) and its hairlines carry a 3 px gold outline; 1330 x 386.
- **Source:** the owner's chat messages of 18-Dec-2026 (MOD-07); `monthly-updates/2026-12_Dec-2026/_review/TASK-114/` (previews, samples; local).

#### D140 - The three logos are one size
`Active` - 21-Dec-2026 (the owner's message to the Moderator MOD-07; TASK-115) - **owner decision**
- **Context:** each logo was fitted inside one box (2.02 x 0.44 in on a slide, 200 x 40 px in the page header). The Centricity
  Global Private Client logo is taller, so its height set the size and "Centricity" was drawn at 75% of the other two.
- **Decision:** the owner: "All the three logos should be of the same size". The width sets the size: `H.logoFit` gives every
  logo the box's full width while its height stays within 1.4 x the box (slide 0.556 in, page header 55 px, Thank You 1.12 in for
  the new logo); a taller upload keeps the box height as before. The gold line also sits closer to the wordmark, and the
  tail of the "y", cut flat in the TASK-114 image, is whole again (1330 x 366; found at Gate B).
- **Consequences:** Centricity and OneDigital are unchanged on the slides; OneDigital is 200 px wide in the page header (was
  195). An upload of aspect about 3.3 to 5 is drawn wider than before. `check_pptx_bounds.js` allows the logo 0.132 to 0.748 in,
  above the cover's line (0.76) and inside the black band.
- **Source:** the owner's chat message of 21-Dec-2026 (MOD-07).

#### D141 - Regular and Direct plans on the SIF Monitor upload card
`Active` - 21-Dec-2026 (the owner's message to the Moderator MOD-07; TASK-116) - **owner decision**
- **Context:** the page carries Direct SIF returns since D130, but the upload card took Regular files only (Q6 of D130, C128).
- **Decision:** the owner: "Create an option for Regular and Direct plans for SIF Monitor like it has been created for MF Monitor".
  `REFRESH.parseSif(file, { asOn, plan })`: `plan: 'Direct'` writes `window.DIRECT_PERF` entries and `DATA_DATES.sifDirect` for the
  session; without it the parser works as before (the monthly tool runs it so).
- **Rules (D130 kept):** returns only, percent / 100; a period blank or missing in the uploaded Direct file is a dash, never the Regular figure (for the baked entries see C166); the Regular AUM and
  launch date stay; since inception by D123; names match exactly; no SIF is added. A SIF that the file does not name shows a dash when
  the date changes. Refused, with nothing changed: a file of the other plan, no date, no return figure, a SIF named twice. A SIF
  added by a Regular upload shows a dash in Direct mode.
- **Consequences:** the header's data-dates line names "SIF Direct plans" when their date differs from the Regular SIF date. The pair test
  of D130 is not run on an upload; the monthly bake (step 8b) stays the checked route. C128, C142 and C153 updated; C164 to C166 logged.
- **Source:** the owner's chat message of 21-Dec-2026 (MOD-07).

#### D142 - SIF figures print their own date
`Active` - 23-Dec-2026 (the owner's message to the Moderator MOD-07; TASK-117) - **owner decision**
- **Context:** the performance tables print one date per table (D82, D114). SIFs have no table of their own: they stand beside mutual funds
  in "Hybrid" and "Other", under the mutual fund date, which is wrong after an upload of a SIF or MF file of another date (C165).
- **Decision:** the owner: "Add the SIF date". `window.sifDateOf(fund)` gives the date of the figures on show (`DATA_DATES.sif`, or
  `sifDirect` for a Direct plan) where it is not the mutual fund date; `H.perfName` puts it on the row, "Fund (as on 30th November 2026)", on
  screen, in the deck and in Excel. `perfDatesText(selected)` names it ("SIFs: ...") for a proposal that holds a SIF.
- **Rules:** no date on a SIF without a figure, nor where the dates are equal (as in every bake so far). Index rows keep the table's date (they
  come from the MF Monitor). A SIF without a return in a Regular upload keeps its figures and their date (`sif_as_on`, session only); "some SIFs" where not all have the date.
- **Consequences:** the file name's two-digit year is read (C141). An upload still without a date says which date the page keeps showing.
- **Source:** the owner's chat message of 23-Dec-2026 (MOD-07).

#### D143 - Nippon REITs & InvITs Income Portfolio
`Active` - 28-Dec-2026 (the owner's message to the Moderator MOD-07; TASK-118) - **owner decision** (the fund and its range)
- **Decision:** the owner: "Add the attached fund to the dashboard; take expected IRR as 10%-12%" (the manager's deck, October 2026).
- **From the deck:** minimum Rs 1 crore (`MIN_BY_NAME`), exit load 1% within 12 months, redemption in 7-15 business days
  (`LIQ_OVERRIDE`), horizon 2-3 years (the record's `tenure`). The deck gives no returns, AUM, launch date or manager: these stay empty, and
  the proposal shows the range's mid-point with "*" (expected), as for any such record.
- **The Moderator's choices:** asset class REIT/InvIT, product class PMS, new sub-category "REIT/InvIT PMS" with its own category text and
  the benchmark name of REIT/InvIT. `PMS_PERF_ALIAS` null: the November PMS file does not list it, and no other Nippon PMS may be matched
  by a like name. Not in Centricity Select. Net Asset Allocation counts it as equity, by the REIT/InvIT rule (C49). The strategy starts
  on "STP Route", the default of every PMS, although the deck asks for top-ups of at least Rs 50 lakh; the user can change it.
- **Source:** the owner's chat message of 28-Dec-2026 (MOD-07).
- **Changed 30-Dec-2026 (D144):** the fund starts on Lump Sum, and its returns, AUM and launch date come from APMI.

#### D151 - Bond yields stay in the past-return columns; five matured debt funds leave with the next update
`Active` - 30-Dec-2026 (the owner's messages to the Moderator MOD-07) - **owner decision**
- **Decision:** (1) bonds and fixed deposits keep showing their yield in the past-return columns ("Keep as is"; C28). (2) The five debt index funds with target
  month December 2026 are not removed now: "Debt funds can be removed later on with the monitor, investment reckoner exercise" (C130). Until then they can
  still be picked.
- **Source:** the owner's chat messages of 30-Dec-2026.

#### D150 - The Global Private Client line in the company's own script
`Active` - 30-Dec-2026 (the owner's message to the Moderator MOD-07; TASK-129; replaces the font choice of D139) - **owner decision**
- **Decision:** the owner shared two versions of the GPC logo: "make sure that they are following the same font style on the portal as in these slides/reports.
  Only change the font style, no change in color".
- **How:** the letters are cut out of the logo picture in the owner's PDF (no font is drawn), filled with the dashboard gold #BD9568, scaled to the present line's
  width and thickened by 3 px, so they stay readable at slide size (18-Dec wish). Mark, wordmark and width are as before (D140); 1330 x 372, the tallest that the page header still draws at full width.
- **Differs from the PDF:** there the wordmark is smaller and the script runs well over it. The dashboard keeps "Centricity" at the size of the other two logos;
  only the tips of the tall letters touch it.
- **Source:** the owner's chat message of 30-Dec-2026 with a picture and "Centricity GPC Corp.pdf" (local; not in the repository).

#### D149 - Net equity applies to arbitrage funds only; the bucket is "Cash"
`Active` - 30-Dec-2026 (the owner's messages to the Moderator MOD-07; TASK-127, TASK-128; confirms D148) - **owner decision**
- **Decision:** arbitrage funds have no net equity (hedged by SEBI's mandate), debt stays as held and the rest is cash, named plain "Cash". The owner first asked
  for the same rule for every hybrid fund with arbitrage exposure, then corrected it: "The rule shared earlier, just apply it to arbitrage funds, leave other
  hybrid funds as it is, no change".
- **What happened:** the wider version (PR #155, merge `e7f790f`) was merged before the correction arrived. Its publish run was cancelled and it was never live;
  `site/` and `tools/` were put back to `49ff8e7` with the new label.
- **Kept for reference:** the wider version is in the history at `5cf2bb4` (hedges read from the "Derivatives-Futures" rows of the Hybrid Analytics workbook).
- **Source:** the owner's chat messages of 30-Dec-2026.

#### D148 - Arbitrage funds are cash and debt
`Active` - 30-Dec-2026 (the owner's message to the Moderator MOD-07; TASK-126) - **owner decision**; where the cash appears in the net allocation is the Moderator's reading
- **Decision:** the owner: "For arbitrage fund, the gross equity + Cash should be counted as cash as part of equity analytics and rest as debt".
- **How:** `H.arbitrageCash` = 1 - `db_total` / 100 for a Hybrid fund of sub-category Arbitrage (null for every other fund), read by `H.aggEquityScoped`
  (bucket and sector "Cash (arbitrage funds)", inside the 100%; no shares listed) and `H.netAllocation`. The holdings file carries no cash row: what is
  neither a share nor a debt paper is the cash. Debt Analytics already read the debt papers only and is unchanged.
- **Net Asset Allocation:** the cash is its own card, beside Net Equity and Net Debt (Moderator: the sentence names cash, not equity, and the risk
  profile check already counts these funds as no equity).
- **Not covered:** equity savings funds (left as they are by the owner, D149). The 24 "Income Plus Arbitrage" funds of funds (Hybrid Other) have no holdings record, so the
  net allocation keeps its assumed 50% equity / 50% debt for them: an open question to the owner (C76).
- **Source:** the owner's chat message of 30-Dec-2026.

#### D147 - One rule for the headline expected return
`Active` - 30-Dec-2026 (the owner's message to the Moderator MOD-07; TASK-125; closes DEC-OPEN-15) - **owner decision**; the blank case is the Moderator's
- **Decision:** asked whether the headline should leave out shares that have no expected return, the owner: "The analyst can enter return expectation
  for them on the dashboard itself". No range is supplied for shares. What the analyst enters in Section 4 counts everywhere.
- **While nothing is entered** the investment is left out, as the Moderator had recommended, never counted as 0%, and the page says so: by name in the
  headline tile and the Future Value card, as a share of the corpus under the proposal tables and on the Investment Option slides.
- **How:** `H.computeKPIs` and the Live Output tab take `H.weightedReturns`; a range with one end only (`H.hasRange`) does not count yet.
- **Source:** the owner's chat message of 30-Dec-2026.

#### D146 - The Reckoner's one-pagers are attached to the deck
`Active` - 30-Dec-2026 (the owner's message and answer to the Moderator MOD-07; TASK-124) - **owner decision**
- **Decision:** the owner: "attach the one-pagers from the latest Investment Reckoner ... in the same order as the funds appear in the investment
  proposal"; asked where they come from: "Built into the dashboard", over the analyst loading the Reckoner in the browser. The option said that every
  one-pager then becomes publicly downloadable and that compliance is to be asked first.
- **How:** `tools/build_onepagers.js` converts the one-pager slides with the converter of the Market Update (D135): logo, slide number and notes off,
  theme colours literal, charts with a workbook of their plotted values only. The export adds a stand-in per fund and swaps the slides in.
  `tools/onepagers_map.json` joins a printed title to one MASTER name; a title outside the map stops the tool. Nothing is matched by likeness.
- **A seventh site file.** `Centricity_OnePagers.js` is not in the page's script list: the page loads it when a fund that can have a one-pager is selected
  or the deck is exported. If it does not load, the deck goes without the pages and an alert says so.
- **Shared converter:** since this change a Market Update chart keeps its own theme override and a background that refers to the theme is accepted, so the
  next Market Update package can differ in those parts; the published one is unchanged.
- **Compliance:** asked whether compliance has agreed to these one-pagers, private AIF pages included, being public, the owner answered "Yes, publish them"
  (30-Dec-2026). The branch was not pushed before that answer.
- **Not covered:** REIT/InvIT units (the Reckoner's Brookfield page), and every fund the Reckoner has no page for; the page names them.
- **Source:** the owner's chat message and answer of 30-Dec-2026; `tools/test/onepagers.test.js`.

#### D145 - One category order for the funds of a proposal; the debt distribution slide
`Active` - 30-Dec-2026 (the owner's message to the Moderator MOD-07; TASK-123) - **owner decision**; the places the owner did not name are the Moderator's
- **Decision:** the owner: funds "should always be placed together according to their categories, for example in Equity, Large Cap Funds, Large & Mid
  Cap, Focused, Flexi, Multi, Mid Cap, Small Cap, Thematic, Sectoral, For Fixed Income ... shorter funds first to longer funds"; a slide with
  "the coupon here/or distribution percentage" and "the tax percentage", its amounts from the proposal, "post the investment options slide".
- **Order:** `SUB_ORDER` in `site/index.html`. Not named by the owner: Value / Contra, Dividend Yield and ELSS stand between Multi Cap and Mid Cap, index
  funds last. Debt categories follow the median modified duration of their funds in the 15-Dec-2026 monitor; inside a category the shorter fund
  comes first, a bond by its maturity date. PMS and debt AIF follow the headings of the December Reckoner (`DESK_RANK`). The selection itself is kept
  sorted, so every tab and export has the same order; the picker keeps names in alphabetical order inside a category.
- **Distribution:** `H.distribution`. Yearly = amount x coupon, monthly = a twelfth, post-tax = pre-tax x (1 - tax rate). The slide and the sheet list the debt
  investments with a coupon; the tax rate starts at 39% (the owner's choice) and is printed. No coupon is prefilled: the page holds none it can vouch for.
- **APMI:** a PMS on `H.APMI_SOURCED` prints under `DATA_DATES.pms`, so step 15b runs in every refresh that moves that date.
- **Source:** the owner's chat message and answers of 30-Dec-2026; `tools/test/order_distribution.test.js` holds the figures of the owner's example.

#### D144 - Every performance figure under its own date; what a blank monitor cell means
`Active` - 30-Dec-2026 (the owner's messages to the Moderator MOD-07; TASK-119) - **owner decision** (Lump Sum, the full check, the APMI returns); the rules are the Moderator's
- **Decision:** the owner: "Use Lump Sum" (the Nippon REIT PMS); "check each and every data point in the performance sheet for correctness, fetch the
  returns for Nippon India Reits & Invits Income Portfolio on APMI".
- **Dates:** `perfDateOf` follows the plan shown (`PLAN_SHOWN`). `DATA_DATES.performanceDirect` and `perf_as_on` exist only after an upload in the browser
  and are never baked: every bake loads both plans of one day. `rowDateOf` (was `sifDateOf`) gives the date a SIF or mutual fund row carries.
- **Blank cells of the Regular monitor:** YTM, average maturity and modified duration are read on every sheet that has the columns, and a blank clears
  the older figure. The four market-cap cells are one split and a blank beside filled ones is zero: in all 545 such rows of 15-Dec-2026 the filled
  cells total 98-102%. All four blank: the split is kept.
- **Blank returns in an upload:** beside filled cells of the row a blank clears the older return; a row without any return keeps its figures and their
  date. Index rows of a sheet the file does not hold keep their date (`MF_BENCHMARK_DATE`). Since TASK-120 (PR #150) the monthly bake clears them too;
  no baked return differed from the 15-Dec files.
- **APMI:** "REITs and InvITs Income Portfolio" of Nippon Life India Asset Management (Multi Asset, discretionary), as on Nov-2026: 1M 1.94, 3M 0.65,
  6M 7.14, since launch (1-Jan-2026) 7.02 absolute, AUM Rs 318.82 Cr. The 11 monthly returns on the page compound to 7.02.
- **Source:** the owner's chat messages of 30-Dec-2026 (MOD-07); https://www.apmiindia.org/apmi/IaInsight.htm?IAID=2347.

### Process

#### D5 · The original README is stale; do not follow it
`Superseded` by D62
- **Context:** The README described `tools/*.py` scripts and a cdnjs CDN; neither existed.
- **Decision:** Do not follow it; rewrite it after the transfer.
- **Consequences:** The original is archived as `docs/archive/README_original_2026-05.md` (`cd05c97`);
  the root `README.md` is rewritten for the new layout.
- **Source:** `OPERATING_MANUAL.md:59, 1191`; `docs/PRD.md` §14 item 2.

#### D53 · Refresh procedure: back up, replace one block, verify
`Active` (amended by D65; D72 makes each write atomic, backups still taken)
- **Decision:** Identify the block or sibling the source file drives; back up; replace only that block;
  read the changed ranges; confirm the file still ends with `</html>`.
- **Rationale:** Keep each edit small and reversible in a 12.8 MB file with multi-MB lines.
- **Consequences:** Backups now go in `backups/` (local only), not beside the page in `site/`.
- **Source:** `OPERATING_MANUAL.md:995-1000`.

#### D57 · Verify by re-deriving in a `vm`; the rename canary
`Active` (automated by D63)
- **Decision:** Re-derive counts by running the page's scripts in document order in a Node `vm`
  (`tools/verify_page.js`), not from documents. Select keys present in MASTER is the rename canary.
- **Rationale:** The code wins over any document, this one included (`docs/PRD.md` §12).
- **Consequences:** `React is not defined` errors are expected inside the `vm`.
- **Source:** `OPERATING_MANUAL.md:1160-1184`.

#### D59 · Check Portfolio Review after a refresh
`Active`
- **Context:** Portfolio Review shares this project's analytics, AMC and overlap engine; the MF Screener
  is a separate repository with no shared code.
- **Decision:** After a refresh here, check Portfolio Review. Do not apply the
  `centricity-dashboard-issues` skill to this project.
- **Source:** `OPERATING_MANUAL.md:1224-1230`; `docs/PRD.md` §1.

#### D87 - The owner accepts client-facing changes; the Moderator records acceptance of the rest on evidence
`Active` - 9-Nov-2026 (chat with MOD-02) - **owner decision**
- **Context:** Every change goes through five gates, A to E; Gate E is acceptance. Two rule documents gave
  different answers: `FILE_OWNERSHIP_AND_CHANGE_CONTROL.md` said the owner accepts changes that clients see and
  anything the owner asked to review, and the Moderator records acceptance of the rest on evidence; the
  Moderator's bootstrap prompt said the owner accepts every result. Both agree that a monthly refresh publishes
  first (D61) and is accepted afterwards.
- **Decision:** The owner chose the button "Client-facing only", one of two that MOD-02 offered in chat on
  9-Nov-2026 ("Client-facing only" and "Every change"), in answer to the question "Should you accept only
  client-facing changes, with me recording the rest?". The owner accepts every client-facing change (what a client
  or adviser sees: data refresh results, page, deck and Excel changes) and anything the owner asked to review.
  The Moderator records acceptance of the rest (registers, tests, internal documents) on evidence and lists those
  changes in its report to the owner.
- **Rationale:** MOD-02's reading, not stated by the owner: the owner's time goes to what clients see, and internal
  records are accepted without the owner reading each one (INFERRED).
- **Alternatives / supersedes:** The owner accepts every result (the bootstrap prompt's earlier text): not chosen.
- **Consequences (INFERRED, MOD-02's reading):** `FILE_OWNERSHIP_AND_CHANGE_CONTROL.md` section 8 and
  `docs/handover/MODERATOR_BOOTSTRAP_PROMPT.md` 7.4 will carry one Gate E text once TASK-018 (GOV-01's PR, which is
  to cite D87) merges; a monthly refresh still publishes first (D61); the pre-merge approvals of
  `FILE_OWNERSHIP_AND_CHANGE_CONTROL.md` section 7 are unchanged; the answer did not set how often the Moderator
  reports (MOD-02 sets it in the Gate E text: its next report to the owner after each merge); reversible by a docs
  PR with the owner's approval.
- **Source:** `docs/project-control/DECISION_LOG.md` DEC-OPEN-34 (section 1.6); the owner's chat answer of
  9-Nov-2026 06:48 UTC (MOD-02). The wording is MOD-02's summary of the owner's button answer; the owner
  confirms it (DECISION_LOG section 1.5 step 2); MOD-02 plans to ask at TASK-018's Gate E.

#### D88 - Every monthly refresh includes a Guardian diff review (Gate B) run by the refresh operator
`Active` - 9-Nov-2026 (chat with MOD-02) - **owner decision**
- **Context:** `FILE_OWNERSHIP_AND_CHANGE_CONTROL.md` section 7 makes Gate B (a review of the actual diff by the
  `integration-guardian` agent) one more check of every routine monthly refresh before D61's automatic merge, but
  the `monthly-update` skill and `docs/MONTHLY_UPDATE_PROCESS.md` did not carry it: the Moderator was to put it in
  the launch packet of the refresh chat. Whether the refresh operator may start the review itself, with no Moderator
  in the loop, was not decided. A change to approvals is recorded as a decision (section 10 of the same file).
- **Decision:** The owner chose the button "Yes, approve" (the other button was "Not yet"; 9-Nov-2026 07:34 UTC,
  MOD-02 chat) in answer to the question "Do you approve one extra check in every monthly refresh?". MOD-02's text
  beside the question said, in plain words: from now on every monthly refresh includes one more safety check, where
  a second Claude "checker" reviews the refresh's changes before they are published; the person running the refresh
  starts that checker, instead of the Moderator; it is slightly weaker than a review the Moderator runs itself, but
  it keeps each refresh self-contained.
- **Rationale:** MOD-02's reading, not stated by the owner: a refresh changes what clients see, and nobody else
  reads its diff before it publishes (INFERRED).
- **Alternatives / supersedes:** No extra check: not chosen. A Gate B run by the Moderator for every refresh: not
  offered (INFERRED: it would need the Moderator at each run). Adds a check under D61; D61 itself is unchanged
  (publication stays automatic once every check passes).
- **Consequences (INFERRED, MOD-02's reading):** the extra check is Gate B run by the refresh operator, one of the
  checks of D61, so a failed check stops the publish; the rule text goes into `CLAUDE.md`, the `monthly-update`
  skill, the `release-manager` and `integration-guardian` agents, `docs/MONTHLY_UPDATE_PROCESS.md` and
  `FILE_OWNERSHIP_AND_CHANGE_CONTROL.md` sections 7 and 8 when TASK-018 (GOV-01's PR, which is to cite D88)
  merges; reversible by a docs PR with the owner's approval.
- **Source:** the owner's chat answer of 9-Nov-2026 07:34 UTC (MOD-02); a Guardian review reported to MOD-02 in chat
  on 9-Nov-2026 (to be recorded in `INTEGRATION_AND_REGRESSION_LOG.md`). The wording is MOD-02's summary of the
  owner's button answer; the owner confirms it (DECISION_LOG section 1.5 step 2); MOD-02 plans to ask at TASK-018's
  Gate E.

#### D120 - A lighter way of running the project: one Moderator, short workers, usage limits
`Active` - 3-Dec-2026 (chat with MOD-03) - **owner decision**
- **Context:** the owner gave written instructions for an autonomous, token-efficient way of working (3-Dec-2026). Measured the same day: the Moderator chat
  and the data chat each carried about 650,000 tokens, and a change went through up to five review rounds.
- **Decision:** the rules of `docs/project-control/OPERATING_SYSTEM.md`: one named, pinned Moderator as the only contact; workers with one task that are archived when done;
  the model chosen by the work; one round of review in proportion to risk; three usage modes with a 20% reserve; `docs/PROJECT_HISTORY.md` brought up to date
  around the 1st and the 15th; succession at the third compaction or earlier; a complete transfer package when the owner asks for one.
- **Unchanged:** the owner's approvals (D61, D97, change-control section 7), the gates, the single-writer rule, the safety rules of `CLAUDE.md`.
- **Consequences:** five agent files default to Sonnet; with one writer at a time a claim needs no PR of its own; MOD-03 hands over to MOD-04 (Meridian) early.
- **Source:** the owner's instructions in chat, 3-Dec-2026; the thresholds (400,000 tokens, 10 points, 60% and 80%) are MOD-03's.

#### D97 - Monthly refreshes keep publishing automatically when every check passes (D61 kept; DEC-OPEN-35)
`Active` - 17-Nov-2026 (chat with MOD-03) - **owner decision**
- **Context:** The owner's handover prompt of 17-Nov-2026 asked for the owner's explicit approval before roll-out. The
  recorded rules differ: D61 (a routine refresh publishes once every check passes), D87 (the owner accepts
  client-facing changes, a refresh afterwards), D88 (operator-run Gate B) and `FILE_OWNERSHIP_AND_CHANGE_CONTROL.md`
  section 7 (five cases where the owner says yes before the merge). MOD-02 opened DEC-OPEN-35 and recommended option
  (b), the owner's yes before every merge that changes `site/`.
- **Decision:** The owner chose the button "Keep automatic refreshes" (the other button was "Yes, wait for my yes";
  17-Nov-2026, MOD-03 chat) in answer to the question "Should every publish that changes the dashboard wait for your
  explicit yes?" = option (a) of DEC-OPEN-35: keep the recorded rules as they are.
- **Rationale:** the owner's choice. MOD-03's text beside the question recommended option (b) for October; option (a) is
  the fastest and keeps the owner's time for the cases that need a judgement.
- **Alternatives / supersedes:** (b) the owner's yes before every merge that changes `site/`; (c) one yes per refresh on a
  preview, then an automatic publish if the result equals it: neither chosen. Supersedes nothing: D61, D87, D88 and
  section 7 stay unchanged; the handover prompt's request for approval before roll-out does not apply to refreshes.
- **Consequences:** the interim rule of the MOD-03 successor prompt (section A item 7: ask the owner before any merge
  that changes a deploy file) ends. A routine monthly refresh merges, and so publishes, when every check passes, Gate B
  included; the owner still decides first in the five cases of section 7 (unclear matches, universe changes, override
  flags and pins, corrections of live data, anything the owner asked to see), so the October Reckoner run (pins,
  `--accept-drops`, additions: DEC-OPEN-36) still waits for the owner. Changes that publish nothing stay on the
  Moderator's evidence (D87). No change to `CLAUDE.md` or the rule documents is needed.
- **Source:** `docs/project-control/DECISION_LOG.md` DEC-OPEN-35 (section 1.6); the owner's chat answer of 17-Nov-2026
  (MOD-03). The wording is MOD-03's summary of the owner's button answer; the owner confirms it (DECISION_LOG section
  1.5 step 2).

#### D107 - November 2026 Market Update slides: all eight, the Reckoner's six then the two Invictus slides (one-off)
`Active` - 19-Nov-2026 (chat with MOD-03) - **owner decision**
- **Context:** The owner sent "Invictus Market Outlook Pagers_November 2026.pptx" ("Update the market outlook pagers -
  first priority"). It holds 2 slides titled "Recent Market Updates" (data as on 13-Nov-2026), where every earlier issue
  had 5 or 6. The usual six market slides (Equity Update x2, Debt Update, Commodity Update x2, Overall Market Update)
  are slides 5-10 of "Monthly Investment Reckoner - November 2026" (October data); the October pagers equalled the
  October Reckoner's slides 5-10 text for text.
- **Decision:** Offered the Reckoner's six (MOD-03's recommendation), the two new slides, waiting for the desk, or all
  eight, the owner wrote "all 8" (19-Nov-2026, MOD-03 chat). The dashboard's Market Update slides become eight: the
  Reckoner's slides 5-10 in deck order, then the two Invictus slides. Each slide keeps its own date.
- **Rationale:** the owner's choice.
- **Alternatives / supersedes:** six or two slides, or waiting for a usual pagers file: not chosen.
- **Consequences:** `tools/update_market_slides.js` writes `EXTRA_SLIDES.market` in `site/Centricity_ExtraSlides.js`
  (6 -> 8 slides, about +1.1 MB); the deck gains two slides. This is a one-off for November 2026: the process documents
  keep one pagers deck as the source, and the slide source is put to the owner again next month. Two figures differ
  between the sources (the Reckoner's 10-year yield 7.41% vs 7.20% on its own 6-Nov curve; forex reserves "fell to
  $719.75 bn" vs "rose to $719.55 bn"): shown as each source prints them, for the desk to check.
- **Source:** the owner's chat answer of 19-Nov-2026 (MOD-03). The wording is MOD-03's summary; the owner confirms it.

---

## Upstream → local commit map

Matched by date and subject, and checked by content: `git diff <upstream> <local>` shows no
difference for any pair except the redacted `Portfolio_Review_Build_Prompt.md` (D64). Use the local
SHA for `git show` in this repository.

| Upstream | Local | Date | Subject (abridged) |
|---|---|---|---|
| `47699c4` | `a79e16d` | 15-Jul-2026 | June Updates (SIF_Refresh tag added) |
| `cfeec6e` | `86d5182` | 16-Jul-2026 | updatesss (Risk_Matrix sibling added) |
| `33819cc` | `091875f` | 24-Jul-2026 | matrix updated (RISK_MATRIX inlined) |
| `c308f8d` | `ae6779d` | 31-Jul-2026 | MF Monitor as-on date, DE returns, allocation round-trip |
| `be01d9f` | `3597888` | 31-Jul-2026 | CLAUDE.md + DE returns merge tool |
| `174ba4e` | `5134bf4` | 31-Jul-2026 | Take paths as arguments in merge_direct_equity_returns.js |
| `6c0a751` | `c43faa2` | 06-Aug-2026 | Bonds > Invictus refresh |
| `4e67438` | `8d1cf62` | 13-Aug-2026 | Bake July 2026 data |
| `43124a7` | `079d8a4` | 13-Aug-2026 | Fix M-Cap 100x in Direct mode |
| `b61f115` | `c0d1bd4` | 13-Aug-2026 | Collapse issuer names |
| `351cd6a` | `5f34f2a` | 13-Aug-2026 | Market Update → Aug 2026 |
| `05c88ec` | `cfd0705` | 18-Aug-2026 | Editable 1Y/3Y/5Y returns |
| `4a3e71f` | `d6632ee` | 19-Aug-2026 | Rework the workspace layout |
| `d55acea` | `b58ece3` | 20-Aug-2026 | Aug-2026 Reckoner + Jul PMS/hybrid; fix SIF analytics |
| `6f30601` | `a6a7c1b` | 20-Aug-2026 | PMS/AIF look-through as on 31 Jul |
| `b954ffc` | `7b89d85` | 20-Aug-2026 | PMS/AIF look-through, re-issued workbook |
| `2cbaf13` | `4c5b7f8` | 21-Aug-2026 | AIF performance as on 31 Jul |
| `b1ba035` | `5046ed1` | 25-Aug-2026 | Index Fund becomes a sub-category |
| `c2b9ad1` | `44738a1` | 25-Aug-2026 | SIF split; MLD added to Debt |
| `1260ce6` | `e85944c` | 25-Aug-2026 | Neo MLD feeds debt analytics |
| `6a95017` | `9dc19ec` | 25-Aug-2026 | New closing slides; logo on every slide |
| `ac8bde2` | `e7589b9` | 27-Aug-2026 | Taxonomy filter fix for "/" |
| `7be34c7` | `6ed5777` | 03-Sep-2026 | PMS sheet found by header |
| `2f74506` | `e3b0d72` | 03-Sep-2026 | Six-bucket credit vocabulary |
| `bc76e4c` | `42b78b9` | 03-Sep-2026 | Others split out of Unrated |
| `d1eaa04` | `274a667` | 08-Sep-2026 | Symmetric overlap matrix |
| `1ce60e9` | `9069d25` | 17-Sep-2026 | Aug-2026 refresh; SIF Monitor baked in |
| `8e49d3a` | `43accec` | 18-Sep-2026 | Portfolio Matrix as on 31 Aug |
| `ac4347b` | `9f43e28` | 28-Sep-2026 | PMS + AIF performance as on 31 Aug |
| `b00cb2d` | `a7b20a3` | 28-Sep-2026 | Centricity Select from the Sep-2026 Reckoner |
| `489ee33` | `52217ec` | 13-Oct-2026 | Sep-2026 data refresh |
| `ba8baa5` | `7fb1794` | 13-Oct-2026 | CLAUDE.md: record the push route |
| `828d51e` | `b0928cd` | 13-Oct-2026 | SIF returns always ÷100; Sep risk matrix |
| `140257c` | `bdd47bb` | 13-Oct-2026 | Re-issued Oct-2026 market deck |
| `261cd07` | `a554aae` | 14-Oct-2026 | DE returns as on 30 Sep |
| `72e1f1e` | `862e40b` | 14-Oct-2026 | Credit rating chart: full map (tag `handover-baseline`) |

---

## How to add a decision

1. Take the next free ID (the highest ID in the index plus one). Never reuse or renumber an ID, and never delete an entry.
2. Add a row to the index, then the entry under its area heading, with the same fields (Context,
   Decision, Rationale, Alternatives / supersedes, Consequences, Source) in 3–8 lines.
3. Cite evidence a reader can open: `path:line` in the code and the PR or commit that made the change.
   Write "verified in code" only after checking the current file.
4. When a decision replaces another, set the old one's status to `Superseded by Dnn` in both its entry
   and the index, and say what survives. Do not rewrite its history.
5. Land the entry in the same PR as the change (D68). If it changes a procedure or a trap, update
   `docs/MONTHLY_UPDATE_PROCESS.md`, `docs/KNOWN_ISSUES.md` or `CLAUDE.md` in that PR too.
