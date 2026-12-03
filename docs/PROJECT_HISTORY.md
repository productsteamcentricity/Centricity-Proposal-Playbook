# Project history: how the dashboard became what it is

A permanent, short history for a newcomer (another account, tool or developer). It points to files, PR numbers,
decision IDs (Dnn) and commits instead of copying them. Facts come from `CHANGELOG.md`, `docs/DECISIONS.md`,
`docs/project-control/INTEGRATION_AND_REGRESSION_LOG.md`, `docs/PRD.md` and `git log --first-parent`. Where a
source does not show a fact, this file says "not recorded". Current state is in `docs/PROJECT_STATE.md`, not here.

## 1. Purpose and original objective

The Centricity Investment Proposal Dashboard (the "Proposal Playbook") is an internal tool of the Centricity Products
team. It builds forward-looking investment proposals for HNI, UHNI and Family Office clients: set a corpus and risk
profile, pick instruments from a universe of roughly 7,700 (MF, ETF, PMS, AIF, SIF, bonds, MLD, FD, REIT/InvIT,
GIFT City, offshore, listed and unlisted direct equity), allocate to 100 percent, read live analytics, and export a
branded PowerPoint deck and an Excel workbook (`docs/PRD.md` section 1).

Properties that were set at the start and still hold: no backend, no database, no build step; all data embedded in
the page; exports built in the browser; nothing persisted; a monthly refresh by Node tools that rewrite embedded
data blocks (`docs/PRD.md`, `docs/ARCHITECTURE.md`). The product owner is the Centricity Products team; Claude Code
does the technical work (`CLAUDE.md`).

## 2. Timeline

Before 16-Oct-2026 the project lived in an upstream repository of the outgoing owner. Its history is kept in
`CHANGELOG.md` (sections "Baseline" down to "May 2026"); per-commit messages there are mostly "Add files via upload"
until 15-Jul-2026. Our history starts at tag `handover-baseline` (= upstream `72e1f1e`, ours `862e40b`).

| Period | Milestone | What changed and why | Reference |
|---|---|---|---|
| May-Jun 2026 | First builds | 33 web uploads of the page and data blocks; the overlap matrix v2 (26-Jun) | commits up to `2406bee`; CHANGELOG "May 2026", "June 2026" |
| Jul 2026 | Operating notes and tools | `CLAUDE.md` runbooks, Direct Equity returns merge tool, allocation round-trip, MF Monitor as-on date | `3597888`, `ae6779d`; D35, D36, D38 |
| Aug 2026 | Regular/Direct upload, workspace rework, Reckoner | July bake; Regular/Direct MF Monitor upload; 3-column layout; editable 1Y/3Y/5Y returns; PMS/AIF look-through; Select and AIF from the Reckoner deck | `8d1cf62`, `d6632ee`, `cfd0705`, `a6a7c1b`; D7-D13, D39, D54-D56 |
| 25-Aug to Sep 2026 | Data model settled | SIF split into Equity/Hybrid; MLD joins Debt; Index Fund becomes a sub-category; seven-bucket credit vocabulary; symmetric overlap matrix; risk matrix; SIF Monitor baked in | `44738a1`, `5046ed1`, `e3b0d72`, `274a667`, `9069d25`; D15-D20, D43, D50 |
| 13-14 Oct 2026 | September refresh and last upstream commit | Sep data, SIF returns always divided by 100, credit chart fix | `52217ec`, `b0928cd`, `862e40b` |
| 16-Oct-2026 | Transfer to the new owner | Sanitised history migrated; public repo and Pages; `site/`, `tools/`, `docs/` layout; CI parity gate | PR #1, #2; D60-D69; `docs/REPLICATION_REPORT.md` |
| 16-19 Oct | Foundation and tool hardening | Shared `blocklib`, `verify_page.js`, unit tests, rehearsal harness; every tool got one contract (exit codes, gates before writes, atomic writes) | PR #3-#11; D70-D72 |
| 19-21 Oct | Page fixes and the C19 repair | Workbook dates as calendar days, reliability flags on the page, SRI on CDN scripts, stale-figure repair, rename tool exactness | PR #12-#23; D73-D81 |
| 22-Oct-2026 | PowerPoint design system | Every native slide laid out by measurement, no fixed rows; expected figures marked `*` | PR #26; D82, D83 |
| 24-30 Oct | Handover export and governance | The outgoing owner's export ingested; Moderator chat model and project-control registers created | PR #28, #29; `docs/project-control/` |
| 2-17 Nov | Validation and owner answers | Handover validated (TASK-016, TASK-080); owner answers recorded as D84-D98; rule documents made consistent | PR #30-#41; D84-D98 |
| 17-Nov-2026 | Moderator handover MOD-02 to MOD-03 | Package verified; the long detail of this period is in the master handover | PR #37, #38; `docs/handover/MASTER_HANDOVER_2026-11-17_v2.md` |
| 18-20 Nov | October cycle | Young-fund rule; October analytics with 8 renames; October and "November 2026" Reckoner runs; October MF and SIF bake; Market Update slides | PR #47, #52, #54, #57, #60, #63; D99-D108 |
| 22-24 Nov | Clean-up and new funds | Other Funds Analytics; look-through fixes (fund-of-fund, non-stock rows); new launches added as stubs; peer bands | PR #65, #68, #70, #72; D109-D115 |
| 24-28 Nov | Figures and labels | One expected-figure rule; debt MF ranges from category YTM; 9 matured funds removed; "Indicative Return Range" labels and notes | PR #74, #76, #78; D114-D118 |
| 2-3 Dec 2026 | Logos | Logos drawn in black on white, white on dark; Invictus preset removed | PR #81; D119 |

## 3. Decisions that still shape the product

Full register: `docs/DECISIONS.md` (index table, then one section per decision).

- D1: a deploy is six files loaded in a fixed order; siblings re-apply on every load. D2 (fold them in) is still open.
- D6: the embedded `DATA_DATES` is the authority for every "as on" label.
- D16, D37: no fabricated data; a missing MLD rating shows "Unrated"; no holdings fallback.
- D17: a fixed seven-bucket credit vocabulary.
- D22, D46, D79: the Monitor's spelling wins; rename before every bake; identity is inception plus AMC.
- D42, D72: bake with the page's own parsers; dry run by default; gates before writes; atomic writes.
- D50: SIF Monitor returns are always divided by 100 (percent scale, never auto-detected).
- D60, D61, D97: public repository on free GitHub Pages; verified monthly refreshes publish automatically.
- D63, D68: Pages built by Actions from `site/` behind a parity gate; every change is branch, PR, verify, merge.
- D64: history migrated with client names redacted, not verbatim.
- D75: hand pins live in `tools/data/pins.json`.
- D82: the PowerPoint export is laid out by one measured design system; D83: expected figures carry `*`.
- D87, D88: the owner accepts client-facing changes; every refresh gets an independent diff review (Gate B).
- D91: performance is labelled with the calendar month-end although the NAV date is earlier.
- D117: debt MF ranges come from category average YTM, taken monthly from the MF Monitor.
- D112, D119: new funds are added, never discarded; one logo rule for every surface.

## 4. Serious problems and how they were solved

Incident IDs are in `docs/project-control/INTEGRATION_AND_REGRESSION_LOG.md` section 6.1; open and closed issue
numbers (A, B, C, R, E series) are in `docs/KNOWN_ISSUES.md`.

| Problem | Effect | Solution | Reference |
|---|---|---|---|
| Stale figures (C19): four Monitor sheets the parser never mapped | 215 funds showed older returns under a newer label, from the July bake to 21-Oct | Parser change so an unknown sheet fails the bake; data re-run | INC-02; PR #17, #18; D80, D81 |
| Rehearsal harness could not see page-code changes (A27) | Page-code PRs always showed IDENTICAL | `--old-site` option; retro-check on C19 | INC-10; PR #23 |
| OneDrive lock during an atomic write | A bake failed after its gates; page untouched | Rename retried with a time limit | INC-01; PR #20 |
| A `git checkout` aborted with "mmap failed" and truncated tracked files | Files lost in the main checkout (recovered) | Cloud-only `.git` files identified; main checkout rules in `CLAUDE.md` | INC-16; KNOWN_ISSUES R6 |
| OneDrive provider stalled by long paths | Reads of `.git` files failed for about 90 minutes | 34 folders shortened; TASK-017 passed | INC-20 |
| PMS performance labelled a month ahead of its data (B1) | Client-facing label wrong | Recorded in PR #28; PMS replaced from the Reckoner in the November run | INC-14; D95, D108 |
| Slides overflowed on long matrices (C17, C22) | Footnote overlap, cosmetic in the client deck | Measured layout for every slide | PR #21, #26; D82 |
| A Monitor's "As on" cell is not its NAV date (B10) | Risk of a mixed-date bake | Same-scheme pair tests; re-export requested; D99 waiver for October only | D91, D99; KNOWN_ISSUES B10 |
| Return periods longer than a fund's life | Impossible since-inception figures | Young-fund rule in the bake | PR #47; D94, D103 |
| Look-through missed fund-of-fund and non-stock rows (C72, C74) | Wrong or empty analytics for some funds | Matching fixes and 5 owner pins | PR #70; D111 |
| Two process slips: PR #29 merged 58 seconds after opening without a recorded review; a read-only audit sub-agent created a stray file | Process breaches, no production effect | Gates A-E and Guardian reviews made standing | INC-19, INC-18; `docs/project-control/FILE_OWNERSHIP_AND_CHANGE_CONTROL.md` |

No production regression from a new-build PR and no revert were recorded up to the 2-Nov-2026 audit
(`docs/project-control/INTEGRATION_AND_REGRESSION_LOG.md` section 6.1). Later audits: not recorded in this file.

## 5. Known limits

Register: `docs/KNOWN_ISSUES.md`. The ones that matter most:

- C1 and D2: the sibling files are not folded into `index.html`, so a deploy is six files and `index.html` alone
  silently reverts data.
- A30, A31: a failing sibling is invisible to `verify_page.js` and CI; two invariants (top-10 Direct Equity as Large
  Cap; `DATA_DATES.sif` not "-") are checked by hand.
- B8: the Portfolio Matrix inputs (NAV data, risk ratios) were made in-house and nobody builds them now; the owner
  answered in D86 (reading inferred), build is TASK-022.
- B5, B6, C15: fund-manager data, PMS/AIF look-through and some inputs lag the main data date (desk to supply).
- C24, C28: a headline weighted IRR treats some instruments with no band as 0 percent; expected returns are stored
  as if track record (marked `*` in the deck).
- Everything is embedded in a 12.8 MB `site/index.html`; never read it whole (`CLAUDE.md` rule 2).

## 6. Where each kind of information lives

| Need | Place |
|---|---|
| Rules, repository map, commands | `CLAUDE.md` (short index) and `docs/OPERATING_MANUAL.md` (traps) |
| Where things stand now | `docs/PROJECT_STATE.md`; `docs/README.md` is the doc map |
| Product spec and invariants | `docs/PRD.md` (code wins when they differ) |
| Design and data flow | `docs/ARCHITECTURE.md`; `docs/project-control/ARCHITECTURE_AND_DEPENDENCY_MAP.md` |
| Decisions and reasons | `docs/DECISIONS.md` (Dnn); open questions are DEC-OPEN-nn in `docs/project-control/DECISION_LOG.md` |
| Every change, newest first | `CHANGELOG.md`; per-PR integration table in `docs/project-control/INTEGRATION_AND_REGRESSION_LOG.md` section 4 |
| Monthly refresh | `docs/MONTHLY_UPDATE_PROCESS.md`, `.claude/skills/monthly-update/`, `tools/README.md`, `docs/update-log/` |
| Deploy and hosting | `docs/DEPLOYMENT.md`; `.github/workflows/pages.yml` |
| Tests and verification | `docs/TESTING.md`; `tools/verify_page.js`; `.claude/skills/verify-dashboard/` |
| Issues and risks | `docs/KNOWN_ISSUES.md`; `docs/project-control/KNOWN_ISSUES_AND_REGRESSION_RISKS.md` |
| Multi-chat coordination | `docs/project-control/` (start at its README); `CHAT_REGISTRY.md`, `TASK_REGISTER.md` |
| Handovers | `docs/handover/` (latest: `MASTER_HANDOVER_2026-11-17_v2.md`; earlier: `MASTER_HANDOVER_2026-10-28_v1.md`) |
| Transfer from the outgoing owner | `docs/REPLICATION_REPORT.md`; `CHANGELOG.md` sections "Baseline" and earlier |
| Local only, not in git | `monthly-updates/`, `backups/`, `handover-archive/` |

## 7. Checkpoints

Rule for later checkpoints: add one row, and write only what is new since the previous row (new milestones, decisions,
problems, changed limits). Do not rewrite earlier sections except to correct an error; correct it and say so here.

| Date | Covers up to | New since the previous row |
|---|---|---|
| 3-Dec-2026 | PR #82 (`f66fe36`) | First version: everything above. Latest decision D119; latest merged data work the October cycle and the follow-up fixes (PR #81 is the latest site change) |
