# Integration and regression log

| Field | Value |
|---|---|
| Version | 2 |
| Date | 17-Nov-2026 (register sweep: PR #31 to #36 added; earlier content dated 2-Nov-2026) |
| Author chat | MOD-01 (writer W-state, 28-Oct-2026); MOD-02 (updates of 2-Nov-2026, TASK-016) |
| Status | Authoritative - the record of every merge to `main`, the baseline chain, incidents and the current live-site parity |
| Supersedes | Version 1 of 28-Oct-2026 (updated in place; it stays in git history). The source documents listed in version 1 (`CHANGELOG.md`, `docs/PROJECT_STATE.md`, PR bodies and update logs) stay as they are. |
| Next review | at every merge to `main` (Gate D, by the Moderator or `release-manager`) |

Labels: **VERIFIED** (checked with a command or a cited record), **INFERRED** (reasoned from a named source),
**UNCERTAIN**, **UNKNOWN**. Times are UTC unless marked IST (UTC+5:30). PR numbers are GitHub PRs of
`productsteamcentricity/Centricity-Proposal-Playbook`. `site/index.html` line numbers drift; none are needed here.

Related records: what is open now -> [`../PROJECT_STATE.md`](../PROJECT_STATE.md) (single state document);
defects -> [`../KNOWN_ISSUES.md`](../KNOWN_ISSUES.md) (authoritative); approved decisions ->
[`../DECISIONS.md`](../DECISIONS.md); who may edit what -> [`FILE_OWNERSHIP_AND_CHANGE_CONTROL.md`](FILE_OWNERSHIP_AND_CHANGE_CONTROL.md)
and [`ACTIVE_CHANGE_REGISTER.md`](ACTIVE_CHANGE_REGISTER.md); regression-risk catalogue ->
[`KNOWN_ISSUES_AND_REGRESSION_RISKS.md`](KNOWN_ISSUES_AND_REGRESSION_RISKS.md); machine and git state ->
[`REPOSITORY_AND_ENVIRONMENT_STATE.md`](REPOSITORY_AND_ENVIRONMENT_STATE.md).

---

## 1. How this log is used

- One row in section 4 for every merge to `main`, plus a detailed entry (section 10 template) for every
  merge from 28-Oct-2026 on. Rows are never edited after the fact except to add a later finding, marked with its date.
- Section 3 always names the **last verified baseline**: the newest `main` merge that passed CI, whose live
  files equal `site/`, and whose `verify_page` and `npm test` results are recorded. Any recovery returns to it.
- A **site-content state** (S0, S1, ...) changes only when the bytes of `site/` change. Docs-only and
  tools-only merges keep the state; they still move the baseline SHA.
- Incidents keep the `INC-nn` numbers below; a new incident takes the next number (INC-20; INC-18 and INC-19 were added on 2-Nov-2026).
- Gate meanings (A implementation report, B Guardian review, C independent verification, D controlled
  integration, E acceptance) are defined in [`FILE_OWNERSHIP_AND_CHANGE_CONTROL.md`](FILE_OWNERSHIP_AND_CHANGE_CONTROL.md)
  and summarised in the section 10 template. Before 28-Oct-2026 there was no Guardian (ARC-01) and no
  ACTIVE_CHANGE_REGISTER, so PRs #1-#28 carry no Gate A/B records beyond their PR descriptions.

---

## 2. Baseline chain

### 2.1 Handover and transfer baselines (VERIFIED)

| Item | Value | Evidence |
|---|---|---|
| Upstream tip (outgoing owner) | `72e1f1e` (14-Oct-2026; last push 14-Oct-2026 10:37Z); `upstream/main` still `72e1f1e` on 28-Oct | `git rev-parse upstream/main`; `gh api repos/magazineishita1108-boop/Centricity-Proposal-Playbook/commits/main` |
| Handover baseline | annotated tag `handover-baseline` (tag object `4e4cfbf`) -> commit `862e40b`, the sanitised equivalent of `72e1f1e`: trees differ only in the 8-line client-name redaction of `Portfolio_Review_Build_Prompt.md` (D64); 74 commits each. CLAUDE.md's "= upstream `72e1f1e`" means "equivalent of". | `git diff --stat 72e1f1e 862e40b`; `git rev-list --count` |
| Baseline deploy blobs | all 8 root files identical between `72e1f1e` and `862e40b`: index.html `60106a8e04...`, ExtraSlides `b649397745...`, PMS_AIF_Terms `6636bbed4f...`, June `a918b32f0d...`, IRR `e2272de2a8...`, SIF `d65f9fee8f...`, robots `7d4da722ab...`, legacy Risk_Matrix `fe3826e8e4...` | `git rev-parse <commit>:<file>` |
| Baseline index.html | SHA-256 `5872958ddacd728b...`, 12,827,311 B = PRD section 2.3 = the old live site today | sha256 of `git show 862e40b:index.html`; old-site download 28-Oct |
| Transfer baseline | `25e71a3` = PR #1 merge (16-Oct-2026 07:15): files moved to `site/`, `tools/`, `docs/`; `site/` bytes identical to `862e40b`; first publish run 38866042211 (8 live files = `site/`). `bf20c08` = PR #2 merge (post-transfer record). | `docs/REPLICATION_REPORT.md` section 7; CHANGELOG 16-Oct entry |
| Current `main` | `b47069b` = `origin/main` = PR #36 merge (17-Nov-2026 06:37 UTC; on 2-Nov-2026: `32172f5` = PR #30 merge; PR #29 `f5c2431` before it) (28-Oct-2026: `2b2a397` = PR #28 merge) | `git rev-parse HEAD origin/main` (2-Nov-2026) |

### 2.2 Site-content states on `main` (VERIFIED with `git rev-parse <merge>:site/<file>` across all 28 first-parent merges on 28-Oct-2026; #29 and #30 added 2-Nov-2026)

Every merge not listed as changing a state left `site/` byte-identical.

| State | Merges carrying it | What changed in `site/` | index.html blob / SHA-256 (first 16) | SIF sibling blob / SHA-256 (first 16) | Verification behind it |
|---|---|---|---|---|---|
| S0 | `862e40b` -> `25e71a3` (#1) ... `d260cdf` (#11) | Files moved root -> `site/` by git rename, bytes unchanged; 8 files published incl. legacy `Centricity_Risk_Matrix.js` | `60106a8e04` / `5872958ddacd728b` | `d65f9fee8f` / `cb11764f40d36309` | REPLICATION_REPORT sections 3, 7: blobs = PRD section 2.3; `verify_page` = PRD section 15; 25 tool dry-runs identical; browser parity (Excel 13 sheets, PowerPoint 25 slides); live 8/8 after run 38866042211 |
| S1 | `792692d` (#12) | Page code: in-page `isoDay`, risk dagger and footnote, shared-link banner, SRI on 5 CDN scripts, noindex, data-URI favicon; `Centricity_Risk_Matrix.js` moved to `docs/archive/` (D78) | `982426d589` / `c572f90c964c274a` | `71c9025c30` / `1ea7fa77a0381f51` | PR #12 body: qa-verifier in-browser on the exact tree (counts, console clean, Excel 13, PPT 25, 9 Live Output tabs); CHANGELOG "Live files equal site/ (SHA-256, 19-Oct-2026)" |
| S2 | `10cb44c` (#13) ... `6dc08ef` (#16) | Data: Sep-2026 Run 2 - 1,851 MASTER and 30 SIF inception dates +1 day; 33 RISK_MATRIX `fl` flags | `0f700db5b5` / `71c201085419c86c` | `be33ddb084` / `a2a515535462dc6e` | hashes equal `docs/update-log/2026-09_Sep-2026.md` Run 2 (re-hashed); rehearsed on a scratch copy first; backup `backups/2026-10-19_pre-sep-corrections/`; counts unchanged; `H.riskFlagged` 33 of 1,088 |
| S3 | `8e187ae` (#17) | Page code: `parseMfMonitor` `REFRESH_ONLY_SHEETS` (C19 code, D80) | `637736acc4` / `ef6984fdaf03db05` | unchanged | `parser_refresh_only.test.js` 18 checks (fail on the old parser); byte control of the Sep chain on scratch copies (old chain = live; new chain changes exactly 215 MASTER records) |
| S4 | `f37fa01` (#18) ... `0cb7e95` (#20) | Data: Sep-2026 Run 3 - 214 MASTER records to 30-Sep figures; JioBlackRock G-Sec record held (C20) | `0f36545677` / `a7a874960f19696c` | unchanged | hash equals update log Run 3; financial-data review 3,758 field checks, 0 mismatches; backup `backups/2026-10-19_pre-c19-rebake/`; owner approval 21-Oct-2026 05:51 |
| S5 | `75538de` (#21) | Page code: Portfolio Matrix slide shrinks when a fund is flagged (C17) | `dc34440da9` / `683af0d40556f933` | unchanged | PowerPoint COM measurement (25 funds: 7.87" -> 6.64"); unflagged `slide1.xml` identical to main |
| S6 | `fb9cbd6` (#22) ... `83f777c` (#25) | Page code: Select popover dagger and note (C18) | `620153b807` / `51d2428091bdc9ad` | unchanged | browser check (real and simulated flag); **live acceptance 21-Oct-2026 on `1523bbc` / `882160c`: all 7 areas PASS** (`docs/PROJECT_STATE.md:92-97` at `2b2a397`) |
| S7 (current) | `5d39821` (#26) -> `5bcce88` (#27) -> `2b2a397` (#28) -> `f5c2431` (#29) -> `32172f5` (#30) | Page code: PowerPoint design system (D82) and `*` expected-return marker (D83) | `39337935b7` / `916f2455eebaf236` | unchanged | `pptx_layout.test.js` about 800 checks; real exports (3/4/8/15/30/45 instruments) rendered in PowerPoint and bounds-checked; owner go-ahead 22-Oct 15:36:58; after merge: run 39806564591, live 7/7 = `site/`, live 4-fund export 23 slides, no layout warning |

Since the baseline only `index.html` and `Centricity_SIF_Refresh.js` changed. `Centricity_ExtraSlides.js`,
`Centricity_PMS_AIF_Terms.js`, `Centricity_June_Refresh.js`, `Centricity_IRR_Offshore.js` and `robots.txt`
are still the baseline blobs (VERIFIED). `git diff --stat 862e40b 2b2a397 -- site/` shows only additions
because the files moved directory. The next state that changes `site/` becomes **S8**.
Update 2-Nov-2026: `site/` is byte-identical from `5d39821` through `32172f5` (VERIFIED 2-Nov-2026: tree objects
and 7 of 7 live SHA-256).

---

## 3. Last verified baseline

**Update 6-Dec-2026, latest (MOD-04): `origin/main` = `247f16f` (PR #99 TASK-096; PR #98 = `9f1eb3e`, TASK-085; PR #97 = `b50fcae`, TASK-097; PR #96 = `d3aa835`, the record of D126; site content S27). site/index.html sha256 4e5170b3..., Centricity_IRR_Offshore.js d2db086d...; Centricity_SIF_Refresh.js 4519653b..., Centricity_June_Refresh.js e6ba23e6..., Centricity_PMS_AIF_Terms.js 4ba0a0ba..., ExtraSlides fc355f0a... and robots.txt d6add17b... unchanged from S25. After #98 alone (S26) index.html was 63175a40. verify_page: MASTER 7,740, Centricity Select 184 (184 in MASTER), 0 duplicates, 0 script errors; npm test 17 files; live 7 of 7 equal `site/` after #97, #98 and #99. Push runs 47676992900 (#97), 47678413281 (#98), 47680583996 (#99) success. Recovery: `git revert -m 1 247f16f` for #99, then `git revert -m 1 9f1eb3e` for #98, while nothing is on top of them, or restore the six files from `backups/` (on the day only); #97 touched only the workflow: `git revert -m 1 b50fcae`.**

**Update 4-Dec-2026, later still (MOD-04): `origin/main` = `fa9bcd6` (PR #94 TASK-095, the small fixes; PR #93 = `37669a1`, a record; site content S25). site/index.html sha256 04122187..., Centricity_SIF_Refresh.js 4519653b...; Centricity_IRR_Offshore.js d81df62b..., Centricity_June_Refresh.js e6ba23e6..., Centricity_PMS_AIF_Terms.js 4ba0a0ba..., ExtraSlides fc355f0a... and robots.txt d6add17b... unchanged from S24. verify_page counts unchanged (MASTER 7,741, Centricity Select 184 (184 in MASTER), 0 duplicates, 0 script errors); npm test 16 files; live 7 of 7 equal `site/` after #94. Push runs: 47362110680 (#93; the publish job failed, re-run attempt 2 success) and 47365219703 (#94) success. Recovery: `git revert -m 1 fa9bcd6` for #94 while nothing is on top of it, or restore the six files from `backups/` (on the day only).**

**Update 4-Dec-2026, later (MOD-04): `origin/main` = `e1fcec7` (PR #92 TASK-094, the November 2026 MF cycle; PR #91 = `ca74608`, a record; site content S24). site/index.html sha256 0399548c..., Centricity_IRR_Offshore.js d81df62b..., Centricity_SIF_Refresh.js 408959c2...; Centricity_June_Refresh.js e6ba23e6..., Centricity_PMS_AIF_Terms.js 4ba0a0ba..., ExtraSlides fc355f0a... and robots.txt d6add17b... unchanged from S23. verify_page on the live files: MASTER 7,741, Centricity Select 184 (184 in MASTER), PMS 696 / AIF 10 / benchmarks 4, PMS_PERF_ALIAS 29 (1 null), RISK_MATRIX 1,088, EQUITY_ANALYTICS 1,222, 0 duplicates, 0 script errors; npm test 15 files; live 7 of 7 equal `site/` after #92. Push runs: 47303854093 (#91; verify success, the publish job failed at the deploy step, no `site/` change in it) and 47360053512 (#92) success. Recovery: `git revert -m 1 e1fcec7` for #92 while nothing is on top of it, or restore `backups/2026-12-04_pre-nov/` (six files together, on the day only).**


**Update 4-Dec-2026 (MOD-04): `origin/main` = `30a9cbe` (PR #90 TASK-091A; PR #89 = `abdfd72`, TASK-091B; PR #88 = `7ff5708`, a record; site content S23). site/index.html sha256 1499840d..., Centricity_SIF_Refresh.js da2775c2...; Centricity_June_Refresh.js e6ba23e6..., Centricity_IRR_Offshore.js 2036bdfd..., Centricity_PMS_AIF_Terms.js 4ba0a0ba..., ExtraSlides fc355f0a... and robots.txt d6add17b... unchanged from S22. verify_page at PR #89: MASTER 7,721, Centricity Select 184 (184 in MASTER), 0 duplicates, 0 script errors; npm test 14 files at #89, 15 at #90; live 7 of 7 equal `site/` after #89 (#90 changed no `site/` file); push runs 47090502009 (#88), 47283613116 (#89), 47302562360 (#90) success. Recovery: `git revert -m 1 abdfd72` for #89 while nothing is on top of it; #90 changes tools and documents only.**

**Update 3-Dec-2026 (MOD-04): `main` = `origin/main` = `9ab4e52` (PR #87; PR #86 = `d40724f`, TASK-093 group B, D121; site content S22). site/index.html sha256 640bb341..., Centricity_June_Refresh.js e6ba23e6..., Centricity_IRR_Offshore.js 2036bdfd..., Centricity_PMS_AIF_Terms.js 4ba0a0ba...; ExtraSlides fc355f0a..., SIF_Refresh ef5f303a... and robots.txt d6add17b... unchanged. verify_page on the downloaded live files: MASTER effective 7,721, Centricity Select 184 (184 in MASTER) with details 53, PMS 696 / AIF 10 / benchmarks 4, aliases 29 (1 null), RISK_MATRIX 1,088, EQUITY_ANALYTICS 1,231, PMS_AIF_TERMS 73, 0 duplicates, 0 script errors; npm test 13 files; live 7 of 7 equal `site/`; push run 47088511114 success (PR #87 push run 47088714605 success). Recovery: `git revert -m 1 d40724f` while nothing is on top; afterwards fix forward.**

**Update 3-Dec-2026 (MOD-04): `main` = `origin/main` = `6c3e3a5` (PR #83, TASK-093 group A, D121; site content S21). site/index.html sha256 b75fd9ec..., Centricity_June_Refresh.js d70e0d07..., Centricity_IRR_Offshore.js 602e3a5d...; the other siblings and robots.txt unchanged. verify_page: MASTER effective 7,715, Centricity Select 184 (184 in MASTER) with details 53, PMS 696 / AIF 10 / benchmarks 4, aliases 29 (1 null), RISK_MATRIX 1,088, EQUITY_ANALYTICS 1,231, 0 duplicates, 0 script errors; npm test 12 files; live 7 of 7 equal `site/`; push run 47067205841 success. Recovery: restore `backups/2026-12-03_pre-task-093/` or `git revert -m 1 6c3e3a5` while nothing is on top; afterwards fix forward.**

**Update 3-Dec-2026 (MOD-03): `main` = `origin/main` = `1e01a66` (PR #81, TASK-092, the logos, D119; site content S20). site/index.html sha256 4cc68ab4... (logo code and `LOGO_PRESETS`; every other data block byte-identical), Centricity_ExtraSlides.js fc355f0a... (key `portfolioDivider`); the other four siblings and robots.txt unchanged; verify_page identical to S19 (MASTER effective 7,714, 0 duplicates, 0 script errors); npm test 11 files; live 7 of 7 equal `site/`; push run 47050298649 success. Recovery: restore `backups/2026-12-02_pre-task-092/` or `git revert -m 1 1e01a66` while nothing is on top; afterwards a fix-forward PR (contract v3, field 11).**

**Update 28-Nov-2026 (MOD-03): `main` = `origin/main` = `f5c09cd` (PR #78, TASK-089, the logo fix, the "Indicative Return Range" labels and the return-basis and debt notes, D118; site content S19). Code and CSS only in site/index.html (sha256 bfdddd39...) plus the new `DATA_DATES.debtYtm` "31st October 2026"; the five siblings unchanged; verify_page identical to S18 except the DATA_DATES line (MASTER effective 7,714, 0 duplicates, 0 script errors); `H.isDebtMutualFund` 488; npm test 10 files; live 7 of 7 equal `site/`; push run 46068326666 success. Recovery: `git revert -m 1 f5c09cd`.**

**Update 26-Nov-2026 (MOD-03): `main` = `origin/main` = `eb5fce6` (PR #76, TASK-090, the D116/D117 debt bands and 9 matured removals; site content S18). index.html sha256 6311cfc8...; IRR sibling e55c569f...; verify_page: MASTER effective 7,714, every other line unchanged, 0 duplicates, 0 script errors; var IRR 2,056; DEBT_ANALYTICS 512; DIRECT_PERF 1,718; npm test 9 files; live 7 of 7 equal `site/`; push run 45847410705 success. Recovery: restore `backups/2026-11-26_pre-task090/` or `git revert -m 1 eb5fce6`.**

**Update 26-Nov-2026 (MOD-03): `main` = `origin/main` = `eb00377` (PR #74, TASK-087, the "Others" label and one expected-figure rule, D112 and D114; site content S17). Code only in site/index.html (sha256 df116b3b...); every data block byte-identical; verify_page identical to S16 (MASTER effective 7,723); npm test 9 files (expected_returns 58); live 7 of 7 equal `site/`; push run 45838357942 success. Recovery: restore `backups/2026-11-24_pre-task087/` or `git revert -m 1 eb00377`.**

**Update 24-Nov-2026 (MOD-03): `main` = `origin/main` = `368fe0a` (PR #72, TASK-088, the D112 new funds and peer bands, D113 and D115 point 1; site content S16). site/index.html sha256 4a9a35f9...; three deploy files changed (index.html MASTER and DIRECT_PERF, the SIF sibling `var SIF` 31, the June sibling `var NEW_GIFT` 60). verify_page: MASTER effective 7,723; Select 184 (184); PMS 696 / AIF 10 / benchmarks 4; EQUITY_ANALYTICS 1,231; RISK_MATRIX 1,088; DATA_DATES unchanged; 0 duplicates; 0 script errors; npm test 8 files; live 7 of 7 equal `site/` after the publish re-run (push run 45334305654, attempt 2). Recovery: restore `backups/2026-11-23_pre-d112-adds/` or `git revert -m 1 368fe0a`.**

**Update 23-Nov-2026 (MOD-03): `main` = `origin/main` = `a016fc5` (PR #70, TASK-086, the look-through code fixes C72 and C74, D110 and D111; site content S15). Code only in site/index.html (sha256 0261d219...); every data block byte-identical; verify_page identical to S14 (MASTER effective 7,692; Select 184 (184); PMS 696 / AIF 10 / benchmarks 4; EQUITY_ANALYTICS 1,231; RISK_MATRIX 1,088; 0 duplicates; 0 script errors); npm test 8 files (lookthrough 284); FoFs 197, 67 resolve, 34 in a look-through scope; live 7 of 7 equal `site/`; push run 45141991063 success. Recovery: restore `backups/2026-11-23_pre-ex02-bundle2/` or `git revert -m 1 a016fc5`.**

**Update 23-Nov-2026 (MOD-03): `main` = `origin/main` = `eb3a562` (PR #68, bundle 1 of the follow-up fixes, D110; site content S14). Only MASTER changed (50 fields on 16 records); site/index.html sha256 b28be4bd...; verify_page identical to S13 (MASTER effective 7,692; Select 184 (184); PMS 696 / AIF 10 / benchmarks 4; EQUITY_ANALYTICS 1,231; RISK_MATRIX 1,088; DATA_DATES unchanged; 0 duplicates; 0 script errors); npm test 979; live 7 of 7 equal `site/`; push run 45106916337 success. Recovery: restore `backups/2026-11-23_pre-2026-11-cleanup/` or `git revert -m 1 eb3a562`.**

**Update 22-Nov-2026 (MOD-03): `main` = `origin/main` = `f650ce1` (PR #65, the "Other Funds Analytics" hybrid refresh, D109; site content S13). Only HYBRID_ANALYTICS changed (41 entries; 269 keys); site/index.html sha256 1edc9faf...; verify_page identical to S12 (MASTER effective 7,692; Select 184 (184); PMS 696 / AIF 10 / benchmarks 4; EQUITY_ANALYTICS 1,231; RISK_MATRIX 1,088; DATA_DATES unchanged; 0 duplicates; 0 script errors); npm test 979; live 7 of 7 equal `site/`; push run 45027990209 success. Recovery: restore `backups/2026-11-21_pre-2026-10-ofa-hybrid/` or `git revert -m 1 f650ce1`.**

**Update 21-Nov-2026 (MOD-03): `main` = `origin/main` = `68f6081` (PR #63, the November 2026 Reckoner run, D108; site content S12). verify_page: MASTER effective 7,692; Select 184 (184 in MASTER); PMS 696 / AIF 10 / benchmarks 4; PMS_PERF_ALIAS 29 (1 null); EQUITY_ANALYTICS 1,231; RISK_MATRIX 1,088; DATA_DATES performance, analytics, pms and sif "31st October 2026", riskMatrix "30 Sep 2026"; 0 duplicates; 0 script errors; npm test 979; site/index.html sha256 6bc71bbb...; live 7 of 7 equal `site/`; push run 44800373855 success. Recovery: restore `backups/2026-11-20_pre-2026-10-2-reckoner/` or `git revert -m 1 68f6081`.**

**Update 20-Nov-2026 (MOD-03): `main` = `origin/main` = `c6d4fac` (PR #60, the November Market Update slides, D107; site content S11). Only `site/Centricity_ExtraSlides.js` changed (EXTRA_SLIDES.market 6 -> 8; sha256 55951e32...; 3,736,788 bytes); verify_page unchanged (MASTER 7,692; EXTRA_SLIDES 6 keys; 0 errors); npm test 979; live 7 of 7 equal `site/`; push run 44709471337 success. Recovery: restore `backups/2026-11-20_pre-2026-10-mkt/` or `git revert -m 1 c6d4fac`.**

**Update 19-Nov-2026 (MOD-03): `main` = `origin/main` = `ca8b519` (PR #57, the October 2026 MF cycle; site content S10). verify_page: MASTER effective 7,692; Select 185 (185); PMS 696 / AIF 11 / benchmarks 4; EQUITY_ANALYTICS 1,231; RISK_MATRIX 1,088; DATA_DATES performance, sif and analytics "31st October 2026", pms "30th September 2026", riskMatrix "30 Sep 2026"; 0 duplicates; 0 script errors; npm test 979; live 7 of 7 equal `site/`; push run 44527224542 success. Recovery: restore `backups/2026-11-19_pre-2026-10-mf/` (six files) or `git revert -m 1 ca8b519`.**

**Update 19-Nov-2026 (MOD-03): `main` = `origin/main` = `430e53f` (PR #54, the "October 2026" Reckoner run; site content S9). verify_page: MASTER effective 7,686; Select 185 (185 in MASTER); PMS 696 / AIF 11 / benchmarks 4; PMS_PERF_ALIAS 29 (1 null); EQUITY_ANALYTICS 1,231; RISK_MATRIX 1,088; DATA_DATES pms "30th September 2026", analytics "31st October 2026", performance and sif "30th September 2026"; 0 duplicates; 0 script errors; npm test 7 files, 979 checks; live 7 of 7 equal `site/`; push run 44483073883 success. Recovery: restore `backups/2026-11-19_pre-2026-09-5-reckoner/` (six files) or `git revert -m 1 430e53f`.**

**Update 19-Nov-2026 (MOD-03): `main` = `origin/main` = `15129cb` (PR #52, the October analytics run: the 8 D96 renames and the October analytics; site content S8). verify_page: EQUITY_ANALYTICS 1,231, DATA_DATES.analytics "31st October 2026", every other count and date unchanged; npm test 968; live 7 of 7 equal `site/`; push run 44470666872 success. Recovery: restore `backups/2026-11-18_pre-2026-10-analytics/` (six files) or `git revert -m 1 15129cb`.**

**Update 18-Nov-2026 (MOD-03): `main` = `origin/main` = `44590d4` (PR #47, TASK-067: tools only, the young-fund rule in the MF bake). `site/` unchanged (S7); `npm test` 6 of 6 files, 968 checks; `verify_page` unchanged; live 7 of 7 equal `site/`; push run 44303328861 success. Recovery point for page code, tools or docs: `44590d4` (revert PR #47 with `git revert -m 1 44590d4` if the rule must go). PRs #42 to #46 were documents only.**

**Update 17-Nov-2026 (MOD-03, TASK-080): `main` = `origin/main` = `cd4aaa5` (PR #38, docs only; PR #37 `8278f85` before it,
docs only) - VERIFIED COMPLETE at parity level: `git diff --stat b47069b origin/main -- site/ tools/ .github/ package.json
package-lock.json` empty; `verify_page` and `npm test` (903 checks) as recorded; live 7 of 7 equal `site/` (section 7.5);
CI 78 of 78 green. Site content S7, unchanged. Recovery point for page code, tools or docs: `cd4aaa5` (or `b47069b`; same
`site/` bytes). The paragraphs below are the 17-Nov-2026 morning record at `b47069b`.**

**`main` = `origin/main` = `b47069b` (PR #36, docs only; PR #30 `32172f5` and PR #29 `f5c2431` before it; site content S7: `site/`, `tools/` and `.github/` are tree-identical to `5d39821` and `32172f5`) - VERIFIED COMPLETE at parity level (17-Nov-2026: `verify_page`, `npm test`, live 7 of 7, section 7.4). The check table below is the 2-Nov-2026 record at `32172f5` (S7 content unchanged).**
Held at `32172f5` for the S7 content: PR #31 (`c0fb2dd`, 2-Nov-2026) changed documents only (`site/` and `tools/` identical); its release record and the Gate B / Gate D rows of the D86 records change set are added with the next register update.
Full browser acceptance of S7: EX-01's pass of 2-Nov-2026 (TASK-064; report local-only) found all 11 checks PASS; the owner's acceptance (Gate E, DEC-OPEN-24) is pending, so the status stays **IMPLEMENTED NOT FULLY VERIFIED** until the Moderator records it.

| Check | Result | Evidence |
|---|---|---|
| CI on the commit | at `f5c2431`, before PR #30: push run 41022201456: `verify` success 07:47:18Z, `publish` success 07:48:12Z; deployment 7433347919 to `github-pages` for `f5c2431`; PR run 41022108264: `verify` success 07:46:26Z, `publish` skipped. For `32172f5` (PR #30): push run 41443940610: `verify` success 12:21:09Z, `publish` success 12:21:39Z; PR run 41443819763: `verify` success 12:20:16Z, `publish` skipped | `gh run view`, `gh api .../deployments` (2-Nov-2026) |
| Live = working tree = HEAD | at `f5c2431`, before PR #30: 7 of 7 published files identical by SHA-256 (section 7.2). After the PR #30 publish run (2-Nov-2026): 7 of 7 files equal `site/` again (PR #30 changed no `site/` file) | MOD-02 download of 2-Nov-2026 about 07:47Z; the integration auditor again about 08:05Z; after PR #30: section 4 row #30 and the Gate D row of the PR #30 entry in section 11 |
| `node tools/verify_page.js site` | at `f5c2431`, before PR #30: exit 0; output identical to the 28-Oct run: MASTER 7682; Select 178 (178 in MASTER); PMS 692 / AIF 12 / benchmarks 4; EQUITY_ANALYTICS 1205; RISK_MATRIX 1088; 0 duplicates; ends `</html>`; 0 script errors. Full output of the 28-Oct run in [`REPOSITORY_AND_ENVIRONMENT_STATE.md`](REPOSITORY_AND_ENVIRONMENT_STATE.md) section 13 | run by MOD-02 on 2-Nov-2026; `site/` and `tools/` are identical at `32172f5` and the PR #30 push run's `verify` job (which runs `verify_page` and `npm test`) passed (row 85) |
| `npm test` | at `f5c2431`, before PR #30: exit 0; 5 of 5 files, 903 checks, 0 failures (blocklib 34, dates 10, parser_refresh_only 18, pptx_layout 798, tool_inputs 43) | run by MOD-02 on 2-Nov-2026 (same counts on 28-Oct-2026, `node tools/test/run.js`) |
| App startup in a browser | VERIFIED 2-Nov-2026 at `f5c2431`, before PR #30 (MOD-02, `preview_start playbook`, built-in browser): MASTER 7,682, `window.H`/`REFRESH`/`EXPORTS` present, all three sibling flags set, 0 console messages (also after a reload with the console reader attached). No proposal was built and nothing was exported. Not re-run after PR #30 (PR #30 changed no `site/` file) | MOD-02 start-up check (section 11, TASK-016 table row 14); the 28-Oct-2026 check at `2b2a397`: REPOSITORY_AND_ENVIRONMENT_STATE section 13.4 |
| Full browser acceptance (TESTING.md section 3, all areas, Excel opened in Office) | **run on S7 by EX-01 on 2-Nov-2026 at `c0fb2dd`** (TASK-064; report local-only, read in the 17-Nov-2026 sweep and not re-run): all 11 checks PASS, both Excel exports opened in Microsoft Excel, layout warnings empty, console clean; the owner's acceptance (Gate E, DEC-OPEN-24) is pending; findings KNOWN_ISSUES C47 to C50 (before that run: not run on S7, TASK-064 still due on 2-Nov-2026). Last full pass: S6, 21-Oct-2026 (7 areas PASS). After PR #26 only the live 4-fund deck export was checked (22-Oct: 23 slides, no layout warning) | `docs/PROJECT_STATE.md:92-109` at `2b2a397`; TASK-064 |
| Repo health | at `f5c2431`, before PR #30: `git status` clean; `git fsck --connectivity-only --no-dangling` exit 0; stash patch readable (1,408,451 bytes); historical blob reads still fail with `mmap failed` on some blobs (5 of 11 in the audit; R6, not a code defect) | MOD-02 and the TASK-016 audit, 2-Nov-2026; REPOSITORY_AND_ENVIRONMENT_STATE section 14 |

Recovery points if a later merge breaks the site:

| Kind of change | Return to | How |
|---|---|---|
| Page code, tools or docs | `32172f5` (S7) | revert the bad merge in a new PR (section 9) |
| Monthly data refresh | the pre-refresh backup that the refresh itself must create in `backups/<date>_<tag>/` (CLAUDE.md rule 3) | restore the six deploy files on a branch, PR, merge (section 9) |
| Existing backups | `backups/2026-10-19_pre-sep-corrections/` = S1 deploy files (before PR #13; index.html `c572f90c964c274a`, SIF `1ea7fa77a0381f51`); `backups/2026-10-19_pre-c19-rebake/` = S3 (before PR #18; index.html `ef6984fdaf03db05`, SIF `a2a515535462dc6e`). Both are older than S7: restoring them would undo later page code. Use them only for their data blocks. | VERIFIED: SHA-256 of the backup files, 28-Oct-2026, against section 2.2 |

Last baseline with a **full** documented browser acceptance pass: **S6** (`1523bbc` / `882160c`, 21-Oct-2026).

Previous baselines: `f5c2431` (PR #29 merge, 30-Oct-2026, S7; the baseline named here until PR #30) and `2b2a397` (28-Oct-2026, S7).

---

## 4. Per-PR integration table (#1-#99)

Rows #37 to #39 were added on 17-Nov-2026 by MOD-03 (TASK-080; `gh pr view`, `gh run list`); rows #40 to #87 on 18-Nov to 3-Dec-2026. Rows #31 to #36 were added on 17-Nov-2026 (VERIFIED with `gh pr view` and `gh run list`; 0 open PRs: `gh pr list --state open` empty). All 87 PRs are MERGED (the first 30 were VERIFIED with `gh pr list --state all`, recounted 2-Nov-2026 after PR #30). Every PR's own `verify`
check was SUCCESS and its `publish` job SKIPPED by design (publish runs only on `main`); every one of the 30
post-merge push runs on `main` had `verify` = success and `publish` = success (VERIFIED job by job with
`gh run view`; recounted from all 124 jobs on 2-Nov-2026). All merges
went through the `productsteamcentricity` account (the gh login the Claude sessions use); no PR reviews are
recorded on GitHub. Chat attribution: [`CHAT_REGISTRY.md`](CHAT_REGISTRY.md) (VERIFIED from transcripts).

Notation: "site:" lists deploy files touched; tools / lib / test / dev = `tools/`, `tools/lib/`,
`tools/test/`, `tools/dev/`; counts are files. Issues: C = closed, O = opened; IDs are `docs/KNOWN_ISSUES.md`
entries; `Dnn` = `docs/DECISIONS.md`. "Live check recorded" = a SHA-256 comparison of live files with `site/`
written down at the time.

| PR | Merged (UTC) | Merge / push run | Branch | WS | Chat | Purpose | Areas touched | CI verify (PR) | Live check recorded | Issues and decisions |
|---|---|---|---|---|---|---|---|---|---|---|
| #1 | 16-Oct-2026 07:15 | `25e71a3` / 38866042211 | setup/transfer-baseline (deleted) | EX (+GOV) | MOD-01 | Transfer baseline: reorganise into `site/`, `tools/`, `docs/`; publish via Actions behind the parity gate; document. No dashboard change | site: all 8 (git renames, bytes identical); tools 27; lib 4; docs 22; `.github/workflows/pages.yml` (new); `.claude` 12; root CLAUDE.md, README, CHANGELOG, package files, `.gitattributes`, `.gitignore`; 85 files, +8231/-1354 | SUCCESS 07:14:49Z | 8/8 = `site/` after run 38866042211 (REPLICATION_REPORT section 7, recorded by #2) | D60-D69 recorded (D69 later superseded by D78); KNOWN_ISSUES created; O: R1, R7 and the inherited A/B/C/E/F list |
| #2 | 16-Oct 07:18 | `bf20c08` / 38866419586 | docs/post-transfer-state (deleted) | EX (+GOV) | MOD-01 | Record the first publish | docs 3 (KNOWN_ISSUES, PROJECT_STATE, REPLICATION_REPORT); CHANGELOG; +31/-21 | SUCCESS 07:18:39Z | records #1 | R7 narrowed |
| #3 | 16-Oct 13:23 | `3f3e4b5` / 38907419508 | fix/foundation-blocklib-verify (deleted) | NB | MOD-01 | blocklib atomic writes and label helpers; `verify_page.js` exits 1 on a hard failure; unit tests; rehearsal harness | tools/verify_page.js; lib/blocklib.js; test/blocklib.test.js (new); dev/rehearse.js, dev/rehearsal_cases.js (new); pages.yml; package.json; +414/-11 | SUCCESS 13:22:43Z | not recorded (`site/` unchanged) | C (part): A8, A9, A23, A24 |
| #4 | 16-Oct 13:24 | `1e4b2fc` / 38907668110 | fix/bond-list-sheet-desk | NB | NB-01 | Bond List tool requires `--desk` and picks the sheet explicitly | tools/merge_bond_list.js, tools/README; docs 5; CHANGELOG; +143/-59 | SUCCESS 13:23:42Z | not recorded (`site/` unchanged) | C: A1; A2 narrowed. Head one merge behind `main` (INC-17) |
| #5 | 16-Oct 13:36 | `4fbbad6` / 38909099055 | fix/pms-aif-analytics-date | NB | NB-01 | Look-through tool stops writing `DATA_DATES.analytics` | tools/merge_pms_aif_analytics.js, tools/README; docs 5 incl. DECISIONS; CHANGELOG; +84/-28 | SUCCESS 13:33:00Z | not recorded | C: A3; D70 |
| #6 | 16-Oct 13:45 | `c93e55c` / 38910320945 | fix/reckoner-drop-gates | NB | NB-01 | Reckoner merge refuses join failures and mass drops; `--accept-drops <n>` | tools/merge_reckoner.js, tools/README; docs 5; monthly-update skill; CHANGELOG; +155/-38 | SUCCESS 13:44:53Z | 8/8 = `site/` after run 38910320945 (NB-01's desktop side-session note only; not in the repo) | C: A4; D71 (amends D56); security-review warnings fixed before merge (`fe060d5`) |
| #7 | 19-Oct 06:36 | `0d4fca3` / 39210887253 | fix/tools-core-dates | NB | MOD-01 | Package A: MF-chain tools, `isoDay` dates, `prev_names`, shared DIRECT_PERF builder, `npm test` in CI | tools 6 (rename_schemes, bake_month, fill_variant_analytics, merge_analytics, rebuild_directperf, rekey_sif_analytics); lib/dates.js, lib/direct_perf.js (new); test/dates.test.js, test/run.js (new); pages.yml; package.json; +610/-349 | SUCCESS 06:35:25Z | not recorded (`site/` unchanged) | C: A5, A17; part A2, A6, A7, A23; D72, D73, D79 (written later in #16); 8 rename candidates left for the owner (DEC-OPEN-08); temporary 1-day inception allowance (INC-12) |
| #8 | 19-Oct 06:46 | `455a573` / 39211901967 | fix/tools-equity-expense-managers | NB | MOD-01 | Package B: Direct Equity universe and returns, expense, fund-manager tools | tools 4; +271/-161 | SUCCESS 06:45:17Z | not recorded | C: A10-A13; part A2, A6, A8, A14 |
| #9 | 19-Oct 06:46 | `71ecbe2` / 39211909034 | fix/tools-risk-sif | NB | MOD-01 | Package C: risk matrix carries `fl` flags; SIF `--as-on` required; Python guards | tools 3 (merge_risk_matrix, merge_sif_monitor, build_risk_matrix.py); +322/-115 | SUCCESS 06:45:21Z | not recorded | C: C3 (tool part), A15, A16; part A22; D74 (written in #16). Head one merge behind `main` (INC-17) |
| #10 | 19-Oct 06:55 | `79e9759` / 39212726121 | fix/tools-pms-aif-reckoner | NB | MOD-01 | Package D: `tools/data/pins.json`, Reckoner fourth gate, PMS/AIF tools | tools 7 incl. data/pins.json (new); +491/-212 | SUCCESS 06:54:17Z | not recorded | C: A18; part A19, A20, A25; A3/A4 hardened; D75, D76 (written in #16). PR body overstates two flags (INC-03) |
| #11 | 19-Oct 06:55 | `d260cdf` / 39212734282 | fix/tools-bonds-slides-oneoffs | NB | MOD-01 | Package E: bond list, slide and one-off tools moved onto blocklib with gates | tools 6; +350/-129 | SUCCESS 06:54:18Z | not recorded | C: A21, A26; A1 extra gates; part F2. Head one merge behind `main` (INC-17) |
| #12 | 19-Oct 07:02 | `792692d` / 39213477756 | fix/page-dates-riskflags-sri | NB | MOD-01 | Page code: true workbook dates, risk dagger, shared-link banner, SRI, noindex, favicon; archive the stale risk-matrix file | site: index.html, SIF; `Centricity_Risk_Matrix.js` removed (-> `docs/archive/Centricity_Risk_Matrix_2026-06-30.js`); +112/-53 | SUCCESS 06:59:16Z | live files = `site/` (SHA-256, 19-Oct; CHANGELOG); qa-verifier browser check on the exact tree (PR body) | **S1.** C: C13, C14, R3, R5, E4; page part of A5, A6, C3; part R2, F3; D77, D78 (supersede D69; written in #16); known limit C17 (INC-08); broke a tools/README snippet (INC-05) |
| #13 | 19-Oct 07:08 | `10cb44c` / 39214047808 | data/2026-09-corrections | OPS | MOD-01 | Sep-2026 Run 2: true inception dates (+1 day on 1,851 MASTER and 30 SIF records) and 33 risk flags | site: index.html, SIF (data blocks); docs/update-log/2026-09; +51/-3 | SUCCESS 07:07:54Z | not recorded after merge; pre-run backup hashes = live files (update log Run 2) | **S2.** C: A6 (data), C3 (data); EPERM during the run (INC-01) |
| #14 | 19-Oct 07:12 | `cd6317c` / 39214487971 | fix/rename-exact-inception | NB | MOD-01 | Remove #7's temporary 1-day inception allowance | tools/rename_schemes.js; +6/-19 | SUCCESS 07:12:08Z | not recorded | A6 / D73 (planned rollback, INC-12) |
| #15 | 19-Oct 07:44 | `1e48781` / 39217928070 | fix/tools-cli-cleanup | NB | MOD-01 | Strict CLI in six MF-chain tools; no-break-space escapes; unused `fs` dropped | tools 9; +32/-3 | SUCCESS 07:44:16Z | not recorded | part A25, F2; D72 |
| #16 | 19-Oct 08:35 | `6dc08ef` / 39223845546 | docs/post-handover-fixes | GOV (+EX) | MOD-01 | Docs aligned with #3-#15 (about 300 claims checked, 60 corrections); outgoing-owner data-export prompt | docs 14 incl. new `docs/handover/DATA_EXTRACTION_PROMPT.md`, `docs/handover/README.md`; tools/README; skill; CHANGELOG; CLAUDE.md; +1586/-461 | SUCCESS 08:34:23Z | n/a (docs) | D72-D79 recorded; O: C16, C17, C18, C19 (P1); fixed INC-03 (docs), INC-04, INC-05 |
| #17 | 19-Oct 10:59 | `8e187ae` / 39241367691 | fix/c19-refresh-only-sheets | NB | MOD-01 | Page parser refreshes the four unmapped Monitor sheets; an unknown sheet fails the bake (C19 code) | site: index.html (parser); tools bake_month, rename_schemes (comment), README; test/parser_refresh_only.test.js (new); docs 9; skill; CHANGELOG; CLAUDE.md; +616/-126 | SUCCESS 10:59:09Z | not recorded; byte control on scratch copies (old chain = live) | **S3.** C19 code; D80; O: C20, C21, A27; C15 widened; C16 rewritten (INC-07); C19 restated 225 -> 215 (INC-06) |
| #18 | 21-Oct 05:57 | `f37fa01` / 39552476334 | data/2026-09-c19-refresh | OPS | MOD-01 | Sep-2026 Run 3: 214 stale funds to 30-Sep figures; G-Sec record held | site: index.html (MASTER data); docs 4; CHANGELOG; CLAUDE.md; +183/-70 | SUCCESS 05:56:28Z (two PR runs: `d362384` 19-Oct, `7fc9571` 21-Oct) | 7 of 7 = `main` by SHA-256, posted as a comment on PR #18 on 21-Oct-2026 05:58Z (95 s after the merge; index.html `a7a874960f19696c`); also covered by the 21-Oct live acceptance (#25). Correction 2-Nov-2026 | **S4.** C19 data (fixed, INC-02); D81; C20 stays open; held for the owner 19 -> 21-Oct (D61 auto-publish not applied to a correction); owner approval 21-Oct 05:51; PR body still opens "Draft" (INC-03 note) |
| #19 | 21-Oct 06:06 | `699978b` / 39553400442 | fix/missing-input-exit-2 | NB | NB-02 | Missing source or bad `--html` exits 2 in every tool | tools 19 (18 tools incl. verify_page, README); test/tool_inputs.test.js (new); docs 7; CHANGELOG; +172/-29 | SUCCESS 06:06:05Z | not recorded per PR | D72 exception closed (INC-11); branch head `aa83993` is a sync merge |
| #20 | 21-Oct 06:15 | `0cb7e95` / 39554347346 | fix/atomic-rename-retry | NB | NB-02 | `writeFileAtomic` retries EPERM/EBUSY/EACCES renames (6.3 s), always removes the temp file | lib/blocklib.js; test/blocklib.test.js; tools/README; docs 5; CHANGELOG; +126/-18 | SUCCESS 06:14:27Z | not recorded per PR | R6 mitigated, still open (INC-01 fix); A8; D72 |
| #21 | 21-Oct 06:24 | `75538de` / 39555213348 | fix/c17-matrix-footnote | NB | NB-02 | Long Portfolio Matrix slide shrinks above the dagger footnote when a fund is flagged | site: index.html (deck code); docs 2; CHANGELOG; +70/-8 | SUCCESS 06:23:26Z | not recorded per PR; COM measurement 25 funds 7.87" -> 6.64" | **S5.** C: C17; O: C22 (INC-08) |
| #22 | 21-Oct 06:29 | `fb9cbd6` / 39555759202 | fix/c18-select-popover-dagger | NB | NB-02 | Select popover shows dagger and note for a C3-flagged fund | site: index.html (popover); docs 2; CHANGELOG; +53/-6; branch synced with `origin/main` (`75256ea`) before merge because #21 had just changed `site/index.html` | SUCCESS 06:29:25Z | not recorded per PR | **S6.** C: C18; O: C23; fixed #21's C22 row order (INC-09) |
| #23 | 21-Oct 06:41 | `1523bbc` / 39556960865 | fix/a27-rehearse-old-site | NB | NB-02 | `rehearse.js --old-site` so page-code changes can be rehearsed (data verdict) | dev/rehearse.js; tools/README; docs 3; CHANGELOG; +135/-37. The code sits in merge commit `18abff3` (the PR head), see section 6.2 | SUCCESS 06:40:38Z | 7/7 = `main` `1523bbc` after run 39556960865 (NB-02 side-session note); live acceptance on `1523bbc` (#25) | C: A27 (INC-10) |
| #24 | 21-Oct 13:22 | `882160c` / 39607513805 | docs/export-prompt-c19-c23 | EX | MOD-01 | Export prompt gains Q9 (C19 refresh route) and Q10 (C23 Alpha unit) | docs/handover/DATA_EXTRACTION_PROMPT.md; +7/-1 | SUCCESS 13:22:43Z | live acceptance continued on `882160c` (no `site/` change) | refs C19, C23 |
| #25 | 21-Oct 14:00 | `83f777c` / 39612961761 | docs/acceptance-check-c24-c27 | EX (+GOV) | MOD-01 | Record the 21-Oct live acceptance check (7 areas PASS, no regression) | docs 2 (KNOWN_ISSUES, PROJECT_STATE); +52/-1 | SUCCESS 14:00:04Z (two PR runs: `dd662b0`, `31af6b1`) | records 7/7 SHA-256 and the 7-area pass on S6 | O: C24, C25, C26, C27, all inherited (INC-13) |
| #26 | 22-Oct 15:37 | `5d39821` / 39806564591 | feat/pptx-design-system | NB | NB-03 | PowerPoint design system: measured layout, continuation slides, page numbers, `*` on expected returns | site: index.html (export section + `H.isExpectedReturn`); tools/README; test/pptx_layout.test.js (new); dev/render_pptx.ps1, dev/check_pptx_bounds.js (new); docs 8 incl. new `docs/proposal-output-format-audit.md`; CHANGELOG; CLAUDE.md rule 10; +1639/-540 | SUCCESS 15:36:12Z | 7/7 = `site/` after run 39806564591; live 4-fund export 23 slides, no layout warning (recorded by #27) | **S7.** D82, D83; C: C22; O: C28-C34. Owner go-ahead 22-Oct 15:36:58, after the montage and sample deck were sent (15:36:08 / 15:36:10) |
| #27 | 22-Oct 15:41 | `5bcce88` / 39807185096 | docs/release-pr26 | GOV | NB-03 | Record the #26 release | docs 2 (DECISIONS, PROJECT_STATE); CHANGELOG; +16/-18 | SUCCESS 15:40:40Z | records #26 | D82/D83 marked owner-approved |
| #28 | 27-Oct 12:27 | `2b2a397` / 40503943213 | docs/handover-export-ingestion (origin only) | EX (+GOV) | MOD-01 | Ingest the outgoing owner's 23-Oct export: verified, 32 desk files filed locally, findings logged; no `site/` or `tools/` change | docs 6 incl. new `docs/update-log/2026-10-23_handover-export.md`; CHANGELOG; CLAUDE.md; +742/-132 | SUCCESS 12:27:27Z | not recorded at merge; 28-Oct parity check 7/7 (section 7) | O: B8 (P1), B9, C35-C40, A28, R8 (P1); C: B3; corrected B1, B2, B7, C5, C6, C11, C19, C20, C23, C24, C28, R1, R6 (INC-14, INC-15) |
| #29 | 30-Oct-2026 07:46 | `f5c2431` / 41022201456 | handover/mod-01-to-mod-02-20261028 | GOV | MOD-01 | MOD-01 -> MOD-02 Moderator handover package, project-control registers, integration-guardian agent definition; no `site/` or `tools/` change | docs 25 (docs/handover 10 = 9 new + README; docs/project-control 12 new; KNOWN_ISSUES, PROJECT_STATE, docs/README); `.claude/agents/integration-guardian.md` (new); CHANGELOG; CLAUDE.md; 28 files, +9675/-42; none under site/, tools/, .github/, package.json, package-lock.json | SUCCESS 07:46:26Z | not recorded at merge; 7 of 7 = `site/` on 2-Nov-2026 (MOD-02 about 07:47Z; auditor about 08:05Z) | TASK-015, TASK-016; KNOWN_ISSUES +22 entries (A29-A31, C41-C45, E6-E16, R9-R11); site stays S7; no Gate A/B/security-reviewer record before the 58 s merge (INC-19) |
| #30 | 2-Nov-2026 12:20 | `32172f5` / 41443940610 | docs/mod-02-validation-20261102 (kept on origin) | GOV | MOD-02 | TASK-016 validation of the MOD-01 -> MOD-02 package: registers, records and decisions D84-D85; no `site/` or `tools/` change | 18 files, `docs/` and `CHANGELOG.md` only; none under `site/` or `tools/` | SUCCESS 12:20:16Z (publish skipped by design) | 7 of 7 = `site/` by SHA-256 on 2-Nov-2026, shortly after the publish run | TASK-016 (VERIFIED COMPLETE); D84, D85; site stays S7; merged without `--delete-branch`; Gate E pending |
| #31 | 2-Nov-2026 14:41 | `c0fb2dd` / 41464361000 | docs/mod-02-release-pr30-20261102 | GOV | MOD-02 | Record the PR #30 release (merge `32172f5`, live 7 of 7); propose GOV-01 and EX-01 | 10 files, `docs/` and `CHANGELOG.md` only; +242/-116; none under `site/` or `tools/` | PR run 41464073329 success (publish skipped) | 7 of 7 = `site/` recorded by PROJECT_STATE | site stays S7; opened to merged 110 s; Gate records: UNKNOWN (PR body not read in the 17-Nov-2026 sweep) |
| #32 | 2-Nov-2026 19:50 | `703b975` / 41513729682 | docs/mod-02-d86-datapack-20261102 | GOV | MOD-02 | Record D86 (NAV and risk-ratio inputs come from the MF dashboard); open DEC-OPEN-30 to -33; re-scope TASK-022; add TASK-078, C46 and the data-pack analysis | 14 files, +1179/-231 (`docs/` and `CHANGELOG.md` only, incl. the new `docs/update-log/2026-11-02_datapack-feasibility.md`); none under `site/` or `tools/` | PR run 41513584642 success | 7 of 7 = `site/` recorded by PROJECT_STATE | D86; C46; TASK-078; site stays S7; opened to merged 58 s; Gate records: UNKNOWN (PR body not read) |
| #33 | 2-Nov-2026 21:24 | `8aeabfc` / 41528119095 | docs/mod-02-claim-gov01-20261103 | GOV | MOD-02 | Record the TASK-018 claim for GOV-01 (23 files), its Guardian pre-check (GO WITH CONDITIONS) and DEC-OPEN-34 | 7 files, +318/-102 (`docs/` and `CHANGELOG.md` only) | PR run 41528009621 success | not recorded | claim of TASK-018; DEC-OPEN-34 opened; site stays S7; opened to merged 44 s |
| #34 | 9-Nov-2026 08:59 | `3fd1eab` / 42589947603 | docs/mod-02-d87-d88-20261109 | GOV | MOD-02 | Record D87 (Gate E scope: the owner accepts client-facing changes) and D88 (operator-run Gate B in every monthly refresh); answer DEC-OPEN-34 | 3 files, +141/-69: `docs/DECISIONS.md`, `docs/project-control/DECISION_LOG.md`, `docs/project-control/README.md` | PR run 42589809315 success | not recorded | D87, D88; DEC-OPEN-34 answered; site stays S7; opened to merged 73 s; risk class Low per the PR text |
| #35 | 9-Nov-2026 12:16 | `ddd0304` / 42615584473 | docs/gov-01-rule-consistency-20261102 | GOV | GOV-01 | TASK-018 (widened): make the rule documents agree; answer ARC-01's conditions; Gate E and Gate B text final (D87, D88) | 23 files, all modified, +709/-285: `CLAUDE.md`, `CHANGELOG.md`, 4 under `.claude/` (2 agents, 2 skills), 10 under `docs/`, 3 under `docs/handover/`, 2 under `docs/project-control/`, 1 under `docs/update-log/`, `monthly-updates/00_INBOX/README.md`; none under `site/`, `tools/`, `.github/` or the package files | PR run 42615211842 success | not recorded at merge; 7 of 7 = `site/` on 17-Nov-2026 | TASK-018; KNOWN_ISSUES E6-E10, E13-E15, E17 closed, E11 partly fixed, E12 open; D87, D88 cited; site stays S7; opened to merged 160 s; Material (section 11 entry) |
| #36 | 17-Nov-2026 06:37 | `b47069b` / 44032631708 | docs/mod-02-d89-d93-20261109 | GOV | MOD-02 | Record D89 to D96 (the owner's answers of 9-Nov-2026); answer DEC-OPEN-07, -08, -30, -31, -32 | 3 files, +512/-226: `docs/DECISIONS.md`, `docs/project-control/DECISION_LOG.md`, `docs/project-control/README.md` | PR run 42619217382 success | 7 of 7 = `site/` on 17-Nov-2026 (SHA-256) | D89-D96; site stays S7; opened 9-Nov-2026 12:42 UTC, merged 17-Nov-2026 06:37 UTC (7.7 days later); risk class Low per the PR text |
| #37 | 17-Nov-2026 08:42 | `8278f85` / 44048985175 | handover/mod-02-to-mod-03-20261117 | GOV | MOD-02 | MOD-02 -> MOD-03 Moderator handover package (TASK-079) and the record catch-up after PRs #34 to #36 | 17 files, +1967/-344, `docs/` and `CHANGELOG.md` only (new `MASTER_HANDOVER_2026-11-17_v2.md` and `continuations/MOD-02_TO_MOD-03_SUCCESSOR_PROMPT_2026-11-17.md`) | PR run 44048900727 success | 7 of 7 = `site/` on 17-Nov-2026 (MOD-03, section 7.5) | TASK-079; site stays S7; opened to merged 37 s; validated by TASK-080 |
| #38 | 17-Nov-2026 08:55 | `cd4aaa5` / 44050921509 | docs/mod-02-fix-handover-slips-20261117 | GOV | MOD-02 | Repair two lines of PR #37 (a literal `$1` in the master handover and in ACTIVE_CHANGE_REGISTER) | 2 files, +3/-2 | PR run 44050842827 success | 7 of 7 = `site/` on 17-Nov-2026 (section 7.5) | TASK-079; site stays S7; opened to merged 34 s |
| #39 | 17-Nov-2026 14:32 | `a2a84ee` / 44104188090 | docs/mod-03-task-080-validation-20261117 | GOV | MOD-03 | TASK-080: validation of the MOD-02 -> MOD-03 handover; MOD-03 ACTIVE, MOD-02 RETIRED | 8 files, +203/-38, `docs/` and `CHANGELOG.md` only (new `docs/update-log/2026-11-17_task-080-validation.md`) | PR run 44104083167 success (publish skipped) | 7 of 7 = `site/` after the push run (verify and publish success; MOD-03, 17-Nov-2026) | TASK-080; site stays S7; `security-reviewer` 0 BLOCKER, 0 MAJOR before the push; Gate B not run (docs only, Low) |
| #40 | 17-Nov-2026 14:43 | `0f68d49` / 44106262642 | docs/mod-03-d97-dec-open-35-20261117 | GOV | MOD-03 | Record D97 (the owner keeps automatic monthly refreshes); DEC-OPEN-35 answered | 7 files, `docs/` and `CHANGELOG.md` only | PR run 44106122291 success (publish skipped) | 7 of 7 = `site/` after the push run (MOD-03) | D97; site stays S7; `security-reviewer` 0 BLOCKER, 0 MAJOR |
| #41 | 17-Nov-2026 14:50 | `59ce0ec` / 44107537066 | docs/mod-03-d98-reckoner-pins-20261117 | GOV | MOD-03 | Record D98 (the two October AIF series names are our records); DEC-OPEN-36 question a answered | 5 files, +56/-6, `docs/` and `CHANGELOG.md` only | PR run success (publish skipped) | 7 of 7 = `site/` after the push run (MOD-03) | D98; site stays S7; `security-reviewer` 0 findings |
| #42 | 18-Nov-2026 | `91d11cd` | docs/mod-03-d99-d101-october-answers-20261118 | GOV | MOD-03 | Record D99 to D101 | 8 files, docs only | success | 7 of 7 | site stays S7 |
| #43 | 18-Nov-2026 | `a3dce51` | docs/mod-03-ops-02-registry-20261118 | GOV | MOD-03 | OPS-02 ACTIVE, OPS-01 SUPERSEDED | 4 files, docs only | success | 7 of 7 | site stays S7 |
| #44 | 18-Nov-2026 | `14c5af1` | docs/mod-03-d102-reckoner-answers-20261118 | GOV | MOD-03 | Record D102; DEC-OPEN-36 answered | 6 files, docs only | success | 7 of 7 | site stays S7 |
| #45 | 18-Nov-2026 | `ec4252a` | docs/mod-03-d103-d104-20261118 | GOV | MOD-03 | Record D103, D104; NB-04 recorded | 7 files, docs only | success | 7 of 7 | site stays S7 |
| #46 | 18-Nov-2026 | `4623a48` | docs/mod-03-task-067-claim-20261118 | GOV | MOD-03 | TASK-067 claim; D104 exit-load correction | 4 files, docs only | success | 7 of 7 | site stays S7 |
| #47 | 18-Nov-2026 | `44590d4` / 44303328861 | feat/task-067-young-fund-rule | NB | NB-04 | TASK-067: the young-fund rule in the MF bake (D94, D103) | 14 files, tools and docs, +536/-33; no site/ | PR run 44301499590 success | 7 of 7 = site/ (MOD-03) | High risk; Gate B GO WITH CONDITIONS (G1 accepted; G2 checked; G3 and G4 carried to TASK-021); npm test 968 |
| #48 | 18-Nov-2026 | `daa46f7` | docs/mod-03-release-pr47-20261118 | GOV | MOD-03 | Release record of PR #47 | 6 files, docs only | success | 7 of 7 | site stays S7 |
| #49 | 18-Nov-2026 | `baf5218` | docs/mod-03-d105-20261118 | GOV | MOD-03 | Record D105; DEC-OPEN-04 answered | 6 files, docs only | success | 7 of 7 | site stays S7 |
| #50 | 18-Nov-2026 | `002400f` | docs/mod-03-oct-analytics-claim-20261118 | GOV | MOD-03 | Claim of the October analytics run | 4 files, docs only | success | 7 of 7 | site stays S7 |
| #51 | 18-Nov-2026 | `04d0fb2` | docs/mod-03-claim-amend-blocklib-test-20261118 | GOV | MOD-03 | Add tools/test/blocklib.test.js to that claim | 1 file, docs only | success | 7 of 7 | site stays S7; no security-reviewer run before the push (one register line; MOD-03 checked ASCII, paths and data by hand) |
| #52 | 19-Nov-2026 | `15129cb` / 44470666872 | data/2026-10-analytics | OPS | OPS-02 | October analytics run: the 8 D96 renames, the October Equity/Hybrid/Debt analytics (D100) | 9 files: site/index.html, site/Centricity_IRR_Offshore.js, tools/test/blocklib.test.js, tools/README.md, docs | PR run success | 7 of 7 = site/ (MOD-03) | site S8 (analytics 31-Oct-2026); High risk; Gate B GO WITH CONDITIONS; the owner's yes before the merge |
| #53 | 19-Nov-2026 | `8178fd3` | docs/mod-03-release-pr52-reckoner-claim-20261119 | GOV | MOD-03 | Release record of PR #52; Reckoner claim; C52, C53 | 6 files, docs only | success | 7 of 7 | site stays S8 |
| #54 | 19-Nov-2026 | `430e53f` / 44483073883 | data/2026-09-5 | OPS | OPS-02 | "October 2026" Reckoner run (D98, D101 to D105) | 18 files: site/index.html, site/Centricity_SIF_Refresh.js, 4 tools + pins + a new test, docs | PR run success | 7 of 7 = site/ (MOD-03) | site S9; High risk; Gate B GO WITH CONDITIONS; the owner's yes before the merge |
| #55 | 19-Nov-2026 | `ed31e4d` | docs/mod-03-release-pr54-20261119 | GOV | MOD-03 | Release record of PR #54 | 5 files, docs only | success | 7 of 7 | site stays S9 |
| #56 | 19-Nov-2026 | `5053b55` | docs/mod-03-d106-mf-claim-20261119 | GOV | MOD-03 | D106; claim of the October MF cycle | 7 files, docs only | success | 7 of 7 | site stays S9 |
| #57 | 19-Nov-2026 | `ca8b519` / 44527224542 | data/2026-10 | OPS | OPS-02 | October 2026 MF cycle (D80, D94, D96, D99, D103, D106) | 7 files: site/index.html, site/Centricity_SIF_Refresh.js, docs | PR run success | 7 of 7 = site/ (MOD-03) | site S10; High risk; Gate B GO WITH CONDITIONS; the owner's yes before the merge |
| #58 | 19-Nov-2026 | `adb6be6` | docs/mod-03-release-pr57-20261119 | GOV | MOD-03 | Release record of PR #57 | 5 files, docs only | success | 7 of 7 | site stays S10 |
| #59 | 20-Nov-2026 | `d421ef2` | docs/mod-03-d107-market-claim-20261120 | GOV | MOD-03 | D107; market-slides claim | 6 files, docs only | success | 7 of 7 | site stays S10 |
| #60 | 20-Nov-2026 | `c6d4fac` / 44709471337 | data/2026-10-mkt | OPS | OPS-02 | November Market Update slides (D107: 8 slides) | 4 files: site/Centricity_ExtraSlides.js, docs | PR run success | 7 of 7 = site/ (MOD-03) | site S11; High risk (owner decision); Gate B GO WITH CONDITIONS; the owner's yes before the merge |
| #61 | 20-Nov-2026 | `c24064c` | docs/mod-03-release-pr60-d108-20261120 | GOV | MOD-03 | Release record of PR #60; D108; C67, C68 | 8 files, docs only | success | 7 of 7 | site stays S11 |
| #62 | 20-Nov-2026 | `7f0a134` | docs/mod-03-nov-reckoner-claim-20261120 | GOV | MOD-03 | Claim of the November Reckoner run | 3 files, docs only | success | 7 of 7 | site stays S11 |
| #63 | 21-Nov-2026 | `68f6081` / 44800373855 | data/2026-10-2 | OPS | OPS-02 | November 2026 Reckoner run (D108: 31-Oct PMS/AIF, Select 184) | 7 files: site/index.html, tools/merge_reckoner.js, docs | PR run success | 7 of 7 = site/ (MOD-03) | site S12; High risk; Gate B GO WITH CONDITIONS; the owner's yes before the merge |
| #64 | 21-Nov-2026 | `aee2c3e` / 44913330909 | docs/mod-03-release-pr63-d109-20261121 | GOV | MOD-03 | Release record of PR #63; D109; claim of the Other Funds analytics refresh | 7 files, docs only | **no PR run**: GitHub created no pull_request run for this PR and MOD-03 merged it without noticing (the check watcher returned at once with no checks). The push run on `main` ran verify = success; its first publish attempt failed (artifact not found, a GitHub-side error) and the re-run (attempt 2) succeeded | 7 of 7 | site stays S12; process slip disclosed to the owner on 21-Nov-2026; MOD-03 now confirms a PR's verify check exists and passed before merging |
| #65 | 22-Nov-2026 | `f650ce1` / 45027990209 | data/2026-10-3 | OPS | OPS-02 | "Other Funds Analytics" hybrid refresh (D109: 41 HYBRID_ANALYTICS entries) | 5 files: site/index.html, docs | PR run success | 7 of 7 = site/ (MOD-03) | site S13; High risk (owner decision, re-cut input); Gate B GO WITH CONDITIONS; the owner's yes before the merge |
| #66 | 22-Nov-2026 | `0e26c71` | docs/mod-03-release-pr65-20261122 | GOV | MOD-03 | Release record of PR #65; C73, C74 | 6 files, docs only | success | 7 of 7 | site stays S13 |
| #67 | 23-Nov-2026 | `6dc4260` | docs/mod-03-d110-cleanup-claim-20261123 | GOV | MOD-03 | D110; claim of bundle 1; EX-02 | 6 files, docs only | success | 7 of 7 | site stays S13 |
| #68 | 23-Nov-2026 | `eb3a562` / 45106916337 | data/2026-11-cleanup | OPS | OPS-02 | Follow-up fixes bundle 1: data clean-up of MASTER (D110: C70, C71, C21; 50 fields) | 5 files: site/index.html, docs | PR run success | 7 of 7 = site/ (MOD-03) | site S14; High risk; Gate B GO WITH CONDITIONS; the owner's yes before the merge |
| #69 | 23-Nov-2026 | `5759d7d` | docs/mod-03-release-pr68-d111-20261123 | GOV | MOD-03 | Release record of PR #68; D111; claim of TASK-086 | 10 files, docs only | success | 7 of 7 | site stays S14 |
| #70 | 23-Nov-2026 | `a016fc5` / 45141991063 | fix/lookthrough-fof-nonstock | EX | EX-02 | TASK-086 look-through code fixes C72, C74 (D110, D111) | 11 files: site/index.html (code), tools/test/lookthrough.test.js, docs | PR run success (on 089510d and 9505147) | 7 of 7 = site/ (MOD-03) | site S15; High risk; Gate B GO WITH CONDITIONS, one finding fixed before the merge, delta Gate B GO; the owner's yes before the merge |
| #71 | 23-Nov-2026 | `2afb0fd` | docs/mod-03-release-pr70-d112-d113-20261123 | GOV | MOD-03 | Release record of PR #70; D112, D113; claim of TASK-088 | 8 files, docs only | success | 7 of 7 | site stays S15 |
| #72 | 24-Nov-2026 | `368fe0a` / 45334305654 | data/2026-11-d112-adds | OPS | OPS-02 | TASK-088 the D112 new funds and peer bands (D113, D115 point 1) | 8 files: site/index.html, two siblings, docs | PR run success (fe11463 and a31875e) | 7 of 7 = site/ (MOD-03, after the publish re-run) | site S16; High risk; Gate B GO WITH CONDITIONS; one band corrected before the merge; the owner's yes before the merge |
| #73 | 24-Nov-2026 | `094f3e1` | docs/mod-03-release-pr72-d114-d115-20261124 | GOV | MOD-03 | Release record of PR #72; D114, D115; claim of TASK-087 | 9 files, docs only | success | 7 of 7 | site stays S16 |
| #74 | 26-Nov-2026 | `eb00377` / 45838357942 | fix/expected-figures-label | EX | EX-02 | TASK-087 the "Others" label and one expected-figure rule (D112, D114) | 11 files: site/index.html (code), tools/test/expected_returns.test.js, docs | PR run success | 7 of 7 = site/ (MOD-03) | site S17; High risk; Gate B GO; the owner's yes before the merge |
| #75 | 26-Nov-2026 | `b728fa0` | docs/mod-03-release-pr74-d116-d117-20261126 | GOV | MOD-03 | Release record of PR #74; D116, D117; claim of TASK-090 | 8 files, docs only | success | 7 of 7 | site stays S17 |
| #76 | 26-Nov-2026 | `eb5fce6` / 45847410705 | data/2026-11-task090-debt-bands | OPS | OPS-02 | TASK-090 debt bands (539) and 9 matured removals (D116, D117) | 7 files: site/index.html, the IRR sibling, docs | PR run success | 7 of 7 = site/ (MOD-03) | site S18; High risk; Gate B GO WITH CONDITIONS; the owner's yes before the merge |
| #77 | 27-Nov-2026 | `b77a244` / 45948315903 | docs/mod-03-release-pr76-d118-20261126 | GOV | MOD-03 | Release record of PR #76; D118; claim of TASK-089 | 10 files, docs only | success | 7 of 7 | site stays S18 |
| #78 | 28-Nov-2026 | `f5c09cd` / 46068326666 | fix/labels-logo-footnotes | EX | EX-02 | TASK-089: logo fix, "Indicative Return Range" labels, return-basis and debt notes, DATA_DATES.debtYtm (D118) | 13 files: site/index.html (code, CSS, one DATA_DATES key), a new test, docs | PR run 45950931283 success | 7 of 7 = site/ (MOD-03) | site S19; High risk; Gate B GO WITH CONDITIONS (met); the owner's wording answer and yes before the merge |
| #79 | 28-Nov-2026 | `cde7a1c` / 46071491979 | docs/mod-03-release-pr78-20261128 | GOV | MOD-03 | Release record of PR #78; D118 update; C95, C96 | 15 files, docs only | success | 7 of 7 | site stays S19 |
| #80 | 2-Dec-2026 | `10cc6c5` / 46890550415 | docs/mod-03-d119-claim-092-20261202 | GOV | MOD-03 | D119; claim of TASK-092; TASK-093 registered; C97, C98 | 9 files, docs only | success | 7 of 7 | site stays S19 |
| #81 | 3-Dec-2026 | `1e01a66` / 47050298649 | fix/logo-ink | EX | EX-02 | TASK-092: the OneDigital logo, readable logos on every surface, the Invictus preset removed (D119) | 13 files: site/index.html, Centricity_ExtraSlides.js (one key), a new test, docs | PR run 46897864345 success | 7 of 7 = site/ (MOD-03) | site S20; High risk; Gate B GO WITH CONDITIONS, GO, GO; the owner's yes before the merge |
| #82 | 3-Dec-2026 | `f66fe36` / 47051911636 | docs/mod-03-release-pr81-claim-093-20261203 | GOV | MOD-03 | Release record of PR #81; claim of TASK-093 group A; C99 | 13 files, no site/ change | PR run 47051811230 success | 7 of 7 | site stays S20 |
| #83 | 3-Dec-2026 | `6c3e3a5` / 47067205841 | data/2026-12-task093-corrections | OPS | OPS-02 | TASK-093 group A: liquidity words, Reckoner index rows, labelled records, notes, category texts (D121; closes C41, C98, TASK-065) | 22 files: site/index.html, Centricity_June_Refresh.js, Centricity_IRR_Offshore.js, 4 tests, tools/README.md, SKILL.md, docs | PR run 47065218046 success | 7 of 7 = site/ (MOD-04) | site S21; High risk; Gate B GO WITH CONDITIONS, met; the owner's yes before the merge |
| #84 | 3-Dec-2026 | `87de67c` / 47061704105 | docs/mod-03-operating-system-d120-20261203 | GOV | MOD-03 | D120 (how the project is run), project history, MOD-03 hands over to MOD-04 | 21 files (docs, CLAUDE.md, 5 agent files), no site/ change | PR run 47061597283 success | 7 of 7 | site stays S20 (merged before #83) |
| #85 | 3-Dec-2026 | `1150517` / 47069510603 | docs/mod-04-release-pr83-20261203 | GOV | MOD-04 | Release record of PR #83; D121; C102 to C107 | 17 files, no site/ change | PR run 47069398055 success | 7 of 7 | site stays S21 |
| #86 | 3-Dec-2026 | `d40724f` / 47088511114 | data/2026-12-task093-group-b | OPS | OPS-03 | TASK-093 group B: debt PMS/AIF and international ranges, six GIFT City funds, own printed returns, notes and tags, liquidity words, minimums, 44 Select cards (D121) | 19 files: site/index.html, Centricity_June_Refresh.js, Centricity_IRR_Offshore.js, Centricity_PMS_AIF_Terms.js, new status_notes.test.js, tools/README.md, SKILL.md, docs | PR run 47085867073 success | 7 of 7 = site/ (MOD-04) | site S22; High risk; Gate B GO WITH CONDITIONS, met; the owner's yes before the merge |
| #87 | 3-Dec-2026 | `9ab4e52` / 47088714605 | docs/mod-04-d121-d122-20261203 | GOV | MOD-04 | D121 updated with the owner's later answers; D122 (APMI lookup) | 1 file (docs/DECISIONS.md), no site/ change | PR run 47087236841 success | 7 of 7 | site stays S22 |
| #88 | 3-Dec-2026 | `7ff5708` / 47090502009 | docs/mod-04-release-pr86-20261203 | GOV | MOD-04 | Release record of PR #86; C115 to C120; claim of TASK-091B | 17 files, no site/ change | PR run 47090391156 success | 7 of 7 | site stays S22 |
| #89 | 4-Dec-2026 | `abdfd72` / 47283613116 | data/2026-12-task091b-abs-si | OPS | OPS-04 | TASK-091B: "#" for absolute since-inception returns, yearly rate for SIFs over a year, NAV dates required (D116 point 4, D123) | 34 files: site/index.html and Centricity_SIF_Refresh.js (code only), new tools/lib/si_basis.js and page_guard.js, tools/data/si_checks.json, 3 new tests, docs | PR run 47129037794 success | 7 of 7 = site/ | site S23; High risk; Gate B GO; 36 figures get "#"; the owner's advance approval |
| #90 | 4-Dec-2026 | `30a9cbe` / 47302562360 | data/2026-12-task091a-debt-ranges | OPS | OPS-05 | TASK-091A: the monthly debt mutual fund range tool, step 14b (D117, D121 point 6) | 16 files: tools/debt_ytm_bands.js, tools/data/debt_ytm_map.json, new test, tool_inputs.test.js, docs; no site/ change | PR run 47287804963 success | 7 of 7 = site/ | site stays S23; High risk; Gate B GO WITH CONDITIONS (for the November `--apply`) |
| #91 | 4-Dec-2026 | `ca74608` / 47303854093 | docs/mod-04-release-pr89-90-20261204 | GOV | MOD-04 | Release record of PR #89 and PR #90; claim of the November MF cycle | 16 files, no site/ change | PR run 47303695774 success | no site/ change | site stays S23; push run: verify success, the publish job failed at the deploy step; the next push (#92) published |
| #92 | 4-Dec-2026 | `e1fcec7` / 47360053512 | data/2026-11 | OPS | OPS-05 | TASK-094: the November 2026 MF cycle (20 launches, MF bake and SIF run as on 30-Nov-2026, debt ranges from the YTM of 31-Oct-2026, D124, D125) | 12 files: site/index.html, Centricity_IRR_Offshore.js and Centricity_SIF_Refresh.js, labels_notes.test.js, docs | PR run 47358750934 success | 7 of 7 = site/ | site S24; High risk; Gate B GO WITH CONDITIONS (one date fix); the share returns are not in it |
| #93 | 4-Dec-2026 | `37669a1` / 47362110680 | docs/mod-04-release-pr92-20261204 | GOV | MOD-04 | Release record of PR #92; claim of the small fixes (TASK-095) | 10 files, no site/ change | PR run success | no site/ change | site stays S24; push run: verify success, the publish job failed ("No artifacts named github-pages were found"); re-run attempt 2 success (KNOWN_ISSUES C140) |
| #94 | 4-Dec-2026 | `fa9bcd6` / 47365219703 | fix/small-fixes-dec | EX | EX-03 | TASK-095: the small fixes (four minimum texts, Master Data column `ret_note`, exact minimum, SIF upload checks, APMI as source; C116, C117, C118, C120, C127, C128) | site/index.html, Centricity_SIF_Refresh.js, small_fixes.test.js, docs | PR run success | 7 of 7 = site/ | site S25; Material; Gate B GO, minor findings only; the rest of C117 and C118, and C115, wait for the owner |
| #95 | 4-Dec-2026 | `e50f1e6` | docs/mod-04-release-pr94-20261204 | GOV | MOD-04 | Release record of PR #94 (the small fixes) | docs only | PR run success | no site/ change | site stays S25 |
| #96 | 6-Dec-2026 | `d3aa835` | docs (D126) | GOV | MOD-04 | The owner's decisions of 6-Dec-2026 (D126); claims of TASK-085, TASK-096, TASK-097 | docs only | PR run success | no site/ change | site stays S25 |
| #97 | 6-Dec-2026 | `b50fcae` / 47676992900 | fix/publish-retry | OPS | OPS-06 | TASK-097: the publish step waits and retries once (C140) | .github/workflows/pages.yml, docs | PR run success | 7 of 7 = site/ | site stays S25; High risk (workflow); Gate B GO; the wait ran, deploy succeeded at the first try, retry skipped |
| #98 | 6-Dec-2026 | `9f1eb3e` / 47678413281 | data/2026-11-shares | OPS | OPS-05 | TASK-085: listed share returns as on 30-Nov-2026 (26,291 figures of 4,831 shares; 3Y and 5Y lose 5.4% and 5.7%, `--allow-coverage-drop`; D126) | site/index.html (63175a40), fetch_stock_returns.js and test, merge_direct_equity_returns.js, docs | PR run success | 7 of 7 = site/ | site S26; Gate B first STOP (five two-name records changed), fixed (a dash), then GO; the two-name choices wait for the owner (C144) |
| #99 | 6-Dec-2026 | `247f16f` / 47680583996 | data/2026-12-mf-small | OPS | OPS-05 | TASK-096: two old Quantum gold records and their two `var IRR` keys out, Zerodha CASE BSE Top 10 Banks ETF in (MASTER 7,741 -> 7,740) | site/index.html (4e5170b3), Centricity_IRR_Offshore.js (d2db086d), docs | PR run success | 7 of 7 = site/ | site S27; Gate B GO WITH CONDITIONS (claim extended to the IRR sibling on MOD-04's word; stale headline documents) |
| #101 | 7-Dec-2026 | `b15b109` / 47741704652 | data/2026-12-two-names | OPS | OPS-05 | TASK-098 (D127): Hind Rectifiers Ltd., HEG Ltd., JB Chemicals & Pharmaceuticals Ltd. out (MASTER 7,740 -> 7,737); Hirect Ltd. and HEG Advanced Materials Ltd. carry the 30-Nov returns | site/index.html (6d659878), docs | PR run success (also on head `7426996`) | 7 of 7 = site/ | site S28; Gate B GO WITH CONDITIONS (index row Area cell fixed in `7426996`; no claim row, claim on MOD-04's word; risk High accepted, no contract). Incident: MOD-04's script pushed an empty ref, the remote branch was deleted and the PR closed; restored at `7af489f` and reopened within about a minute, no commit lost (path conversion off, script did not stop on errors; check each step before a push, never push a ref from an untested variable) |
| #105 | 10-Dec-2026 | `2b45d3f` / 48515147652 | data/2026-12-market-slides | OPS | MOD-05 | TASK-099: Market Update slides of the December deck (Nov-2026 data), EXTRA_SLIDES.market 8 -> 6 | site/Centricity_ExtraSlides.js (30d187b7), docs | PR run success | 7 of 7 = site/ | site S29; Gate B GO; export check PASS; MASTER 7,737 unchanged |
| #108 | 14-Dec-2026 | `f7e1b9a` / 49302100834 | data/2026-11-2 | OPS | OPS-07 | TASK-100 + TASK-101 (D128): November look-through; HEG Ltd. added; prev_name Hind Rectifiers; three wordings; 70:30 fund kept out | site/index.html (15e32dc4), Centricity_SIF_Refresh.js (5631731d), tools/combine_analytics_parts.js, tests, docs | PR run success | 7 of 7 = site/ | site S30; MASTER 7,737 -> 7,738; EQUITY_ANALYTICS 1,222 -> 1,236 |
| #111 | 15-Dec-2026 | `9254a48` / 49538212746 | data/2026-11-3 | OPS | OPS-08 | TASK-103 (D129): expense = BER for Regular and Direct (MASTER 2,053, DIRECT_PERF 1,661) | site/index.html (8cbfdc15), merge_expense_exitload.js, expense_ber.test.js, docs | PR run success | 7 of 7 = site/ | site S31; every other verify_page count unchanged |

### 4.1 Totals (VERIFIED)

- 36 PRs, 16-Oct to 17-Nov-2026; 0 open PRs on 17-Nov-2026 (2-Nov-2026: 30 PRs and 0 open issues; 28-Oct-2026: 28 PRs, none open); open issues not re-counted.
- `main` has 147 commits; 73 since `862e40b` = 40 non-merge commits + 30 PR merges + 3 other merges
  (`18abff3` = PR #23's A27 implementation committed as a merge commit; `75256ea` = sync inside #22;
  `aa83993` = sync inside #19). **0 revert commits** (`git log -i --grep=revert 862e40b..main` empty).
- PRs that changed `site/`: #1 (move only), #12, #13, #17, #18, #21, #22, #26. Data-changing PRs: #13 and #18 only.
- PRs that waited for an explicit owner approval: #18 (held about 43 h; D81) and #26 (D82, D83). All others
  merged on green CI, typically 1-4 minutes after opening (#29: 58 seconds; #30: 51 seconds).
- Owner acceptance (Gate E) of the new build as a whole has **not** been given: the owner's condition for
  retiring the old site is "after full testing of the new build", and the criteria are undecided (DEC-OPEN-24).

### 4.2 Integration topology (VERIFIED, merge-tree comparison of each PR head with `main`)

- 27 of 30 PR heads were up to date with `main` when merged (merge tree = head tree; #29 and #30 are direct
  children of the previous tip: `2b2a397` and `f5c2431`).
- **#4, #9 and #11 merged with heads one merge behind `main`** (missing #3, #8 and #10). Their file sets were
  disjoint from the missing merges, so there was no textual conflict; the combined trees were verified only by
  the post-merge push runs, which passed (38907668110, 39211909034, 39212734282). #8/#9 and #10/#11 merged
  5 s apart; the workflow's `concurrency` group queued the runs (`cancel-in-progress: false`). Recorded as INC-17.
- #22 merged `origin/main` into its branch (`75256ea`) first, because #21 had just changed `site/index.html`.
- `main` has no branch protection, so nothing forces a branch to be up to date or CI to be green before a
  merge; it is a convention (R9, DEC-OPEN-17).

---

## 5. Pending integrations

| Item | State on 2-Nov-2026 | Who records it |
|---|---|---|
| Merge of `handover/mod-01-to-mod-02-20261028` (the package) | DONE: PR #29, merge `f5c2431` (30-Oct-2026 07:46:59Z); recorded in section 4 and section 11 by MOD-02 (TASK-016) | MOD-02 in TASK-016 |
| `docs/mod-02-validation-20261102` (TASK-016 registers and records) | MERGED: docs-only PR #30 from MOD-02, merge `32172f5` (2-Nov-2026 12:20 UTC); branch kept on origin (no `--delete-branch`); it was created with `git branch` from `origin/main` and committed through a temporary index | MOD-02 (section 4 row and section 11 entry: done) |
| TASK-018 (widened): rule-document consistency PR | MERGED: PR #35, merge `ddd0304` (9-Nov-2026 12:16 UTC); section 4 row #35 and the section 11 entry | the Moderator |
| Any other branch, PR or task | none: 0 open PRs | - |

---

## 6. Regressions and incidents

### 6.1 Incident list

Summary: **no production regression caused by a new-build PR has been found** (0 reverts; 62 of 62 CI runs
green (32 pull_request + 30 push) (2-Nov-2026); every recorded live check after a `site/` change matched). What was found after merge: inherited
defects discovered later, documentation and PR-text claims that were wrong, a harness blind spot, and
OneDrive/git environment incidents.

| ID | Found | What | Origin | Production impact | Fix | Lesson | Status |
|---|---|---|---|---|---|---|---|
| INC-01 | 19-Oct-2026, during the #13 run | First `merge_risk_matrix.js --apply` failed after its gates with EPERM renaming the temp file (OneDrive was syncing `index.html`) | Environment (R6) | None: the atomic write left the page untouched; a retry wrote it | #20: rename retried 6 times over 6.3 s, temp file always removed; real-lock test passes after 4 retries | Atomic writes protect the page; keep OneDrive healthy (TASK-017) | Mitigated; R6 EXISTING DEFECT |
| INC-02 | 19-Oct (after #13) | **C19 (P1):** 215 funds on four Monitor sheets the parser never mapped showed 30-Jun (one 31-Jul) figures under the "30th September 2026" label since the upstream July bake; 4 Centricity Select FoFs affected | Inherited (upstream parser), not caused by a new PR | Client-facing stale returns, live from the July bake to 21-Oct | Code #17 (D80; an unknown sheet now fails the bake); data #18 (214 funds; JioBlackRock G-Sec record held for C20) | Gate on unrecognised input; prove byte control on scratch copies before touching `site/` | VERIFIED COMPLETE (C19); C20 open |
| INC-03 | 19-Oct (doc check in #16) | #10's description claims `--allow-drops` in `merge_pms_performance.js` and `--usd-inr` in `merge_aif_performance.js` | PR text overstated the code | None (docs) | Docs corrected in #16. Re-checked 28-Oct: `--allow-drops` exists in no tool; `--usd-inr` only in `tools/add_reckoner_funds.js`. #10's body on GitHub still carries the claim; #18's body still opens "Draft: held for the owner's go-ahead" although it merged after approval | PR bodies are not edited afterwards: re-verify any PR-body claim against the code | VERIFIED COMPLETE (docs); PR bodies uncorrected |
| INC-04 | 19-Oct | Sep update log Run 2 said the 8 rename candidates "carry September's numbers"; they carried 30-Jun figures (C19) | Wrong claim in a merged log | None | Corrected in #16 (`docs/update-log/2026-09_Sep-2026.md:96-99`) | Check update-log claims against the data | VERIFIED COMPLETE |
| INC-05 | 19-Oct | `tools/README.md` Python risk-matrix bake snippet broken by #12 (file left `site/`) together with #9 (the .py refuses to write into `site/`) | Doc regression | None (Python route not in use) | Repaired in #16; the snippet now writes `$M/_review/Centricity_Risk_Matrix.js` and bakes from it (`tools/README.md:414`, `:444`) | After moving a file, grep the docs for it | VERIFIED COMPLETE (doc) |
| INC-06 | 19-Oct | C19 size stated as 225 funds (#16) -> 215 distinct funds (#17, financial-data review) -> 214 refreshed + 1 held (#18) | Rows counted instead of distinct names | None | KNOWN_ISSUES C19 restated | Count distinct funds and reconcile | VERIFIED COMPLETE |
| INC-07 | 19-Oct | C16 described as a "364-day source conflict" (#14 body, #16); it is the Direct plan's inception on the Regular record | Wrong diagnosis | None | Rewritten in #17 | Diagnose from the data, not from the symptom | Docs fixed; C16 open (decided with C20, DEC-OPEN-07) |
| INC-08 | 19-21-Oct | Known limit at #12: dagger footnote overlaps a Portfolio Matrix slide with about 22+ funds (C17). #21's fix then logged C22 (unflagged long matrix overflows; same at baseline) | #12 limitation; C22 inherited | Cosmetic, client deck | C17 fixed in #21; C22 fixed in #26 (D82) | Render layout changes in PowerPoint and measure them | VERIFIED COMPLETE |
| INC-09 | 21-Oct | #21 placed the C22 summary row out of order | Doc slip | None | Fixed in #22 | - | VERIFIED COMPLETE |
| INC-10 | 19-21-Oct | **A27:** `rehearse.js` seeded both sides from the new `site/`, so page-code changes always showed IDENTICAL; rehearsal could not discriminate #12 or #17 (C19 was checked by hand) | Harness blind spot (inherited design) | None found | #23 `--old-site`; retro-check on C19: data DIFFER, MASTER only, 223 records (215 + 8 renames) as expected | Rehearse page-code changes with `rehearse.js --old-site <old site/>` | VERIFIED COMPLETE |
| INC-11 | 16-21-Oct | Correction 2-Nov-2026 (integration-ci-live:D1): D72 contract had an exception: run against `main` before #19 (`f37fa01`), the 43 cases of `tools/test/tool_inputs.test.js` gave 18 exits with code 1 instead of 2 (14 of them ENOENT stack traces); the other 25 already exited 2 (16 with the usage line). PR #19's body and `CHANGELOG.md:231` (at `f5c2431`) give 23 of 43 as passing on `main`; that figure was not reproduced. | Inherited, plus #7-#11 scope | Exit codes could mislead under D61 auto-publish | #19: 43 of 43 exit 2 (`tools/test/tool_inputs.test.js`) | A contract needs a test that enumerates every tool | VERIFIED COMPLETE |
| INC-12 | 19-Oct | #7 added a temporary 1-day inception allowance to `rename_schemes.js` for the A6 transition | Planned transition code | None | Removed in #14 after #13 corrected the dates (2,070 of 2,072 exact) | Remove transition code in a planned follow-up PR | VERIFIED COMPLETE (planned rollback) |
| INC-13 | 21-Oct (live acceptance) | C24-C27 surfaced. C24 as corrected on 28-Oct: three screen paths (Section 1 tile, Section 5 Future Value, Section 6.1 Live Output) count no-band instruments as 0%, while Section 4 and the deck GRAND TOTAL exclude them | Inherited ("same code at `handover-baseline`") | Existing behaviour | Logged in #25; decision DEC-OPEN-15, task TASK-026 | Acceptance checks find inherited defects; log them, do not fix silently | EXISTING DEFECT |
| INC-14 | 24-25-Oct (export ingestion) | **B1:** PMS performance labelled "31st August 2026" is 31-Jul data; docs before #28 overstated it as 31-Aug | Inherited mislabel | Client-facing label one month ahead of the data | Recorded in #28; DEC-OPEN-04, TASK-025 | Verify "as on" labels against file contents | EXISTING DEFECT |
| INC-15 | 24-Oct | **R8 (P1):** two client items inside the outgoing owner's export | Outgoing owner's export | None published; kept in git-ignored `handover-archive/` | Owner + compliance decide (DEC-OPEN-05, TASK-032); never push `upstream/*` or `--mirror` | Treat every received archive as possibly holding client data | BLOCKED (owner + compliance) |
| INC-16 | 25-Oct-2026 | `git checkout` back to `main` aborted with "fatal: mmap failed: Invalid argument" and left tracked files truncated (CLAUDE.md 0 bytes) or deleted. Cause: `.git` pack files were OneDrive cloud-only placeholders while OneDrive.exe was not running. Context: NB-03 had worked in the shared main checkout and left it on `feat/pptx-design-system` | Environment (R6) plus process (a coding chat in the shared checkout) | None: files restored from git blobs; everything was already on `origin` (`docs/KNOWN_ISSUES.md` R6) | Branch switch done without `checkout` (`git cat-file` + `update-ref` + `symbolic-ref`); rule since: sessions sharing the folder leave it on `main`, coding sub-chats use their own worktree | Never `checkout`/`switch` in the OneDrive main checkout (procedures: REPOSITORY_AND_ENVIRONMENT_STATE section 14) | **Still present 28-Oct** (mmap errors on historical and stash blobs; 229 `.git` files cloud-only). EXISTING DEFECT (R6; TASK-017, DEC-OPEN-19). Update 2-Nov-2026: OneDrive.exe is running since 11:47 IST but the folder is not pinned; 228 of 568 `.git` files are still cloud-only (229 at 13:29 IST); 5 of 11 historical blob reads (index.html and SIF) still fail with mmap; `git fsck --connectivity-only` exit 0. Still present; TASK-017 not met; the no-checkout rule stays. Update 9-Nov-2026: resolved by INC-20 (the cause was over-long paths, KNOWN_ISSUES R13); TASK-017 passed; the rule applies again whenever OneDrive is not running or any `.git` file is cloud-only. |
| INC-17 | 16-19-Oct | #4, #9, #11 merged one merge behind `main`; combined trees tested only by the post-merge push runs | Process (rapid parallel merges) | None (all push runs green; disjoint files) | none needed | Sync a branch with `main` before merging when `main` moved (as #22 did); one merge at a time (Gate D) | Observation |
| INC-18 | 2-Nov-2026 | An audit sub-agent (the issues-code auditor of the TASK-016 workflow) created an empty untracked file probe_sib.js in the repo root through a mistyped `cat > probe_sib.js` before writing its real script to its scratch folder; the other auditors and the Guardian noticed it. | Process: a read-only audit sub-agent breached its read-only rule (agent types without a Write tool can still write through Bash) | None: 0 bytes, untracked, never staged; MOD-02 removed that one file and `git status` is clean | Removed by MOD-02 after the workflow finished (cause read from the sub-agent's transcript) | Run `git status` after every workflow that fans out in the shared checkout; tell sub-agents to `cd` into their scratch folder before writing helper scripts; nobody runs `git clean` | VERIFIED COMPLETE |
| INC-19 | 30-Oct-2026 (found 2-Nov-2026 by ARC-01) | PR #29 was merged 58 s after it was opened with no recorded Gate A report (the PR body has no TASK-015, no head SHA, no contract), no Guardian review (the agent did not exist yet; pre-declared) and no security-reviewer result, although the registers planned a security-reviewer run before the push. | Process (the merge came 58 s after the PR opened; no branch protection, R9) | None: docs and one agent file only; ARC-01 and security-reviewer ran post-merge on 2-Nov-2026 and found no secret, client name or user path | Gate A reconstructed and Gate B recorded in section 11 (PR #29 entry); security-reviewer run on `git diff 2b2a397 f5c2431` (0 BLOCKER, 5 warnings); the rule-document conflicts the review found go to TASK-018 (E17) | A merge needs its gate record before it happens; `main` has no protection, so the Moderator keeps the gate | Observation (corrected in the registers) |
| INC-20 | 9-Nov-2026 | After OneDrive was started and the folder pinned (TASK-017), every read of the 228 online-only `.git` files failed with "The cloud file provider is not running" and OneDrive restarted every few minutes for about 90 minutes; the sync client's error window said a path was too long (limit 400 characters from the OneDrive root); 108 items in the git-ignored local `handover-archive/` (34 folders with 197-character names, longest path 491) exceeded it (MOD-02's record) | Environment (R6, R13): an extracted archive of deep agent-session data inside the project folder | None: no tracked file was written; no `--apply`, checkout, switch, merge or pull ran in the main checkout | The 34 folders were renamed (the mapping is kept in a local note; nothing deleted); longest path 298 afterwards; all `.git` files hydrated in about 25 minutes; TASK-017 passed 9-Nov-2026 15:10 IST | Scan path lengths (limit 400 from the OneDrive root) before restarting OneDrive; extract archives outside the project folder | VERIFIED COMPLETE (re-verified 17-Nov-2026: 0 of 5,274 files cloud-only, longest path 298, `git fsck --connectivity-only` exit 0); R13 partly fixed (the scan is not routine yet) |

### 6.2 Audit notes (no incident ID; found on 28-Oct-2026 and 2-Nov-2026)

- **PR #23's code lives only in merge commit `18abff3`** (the PR head; parents `fb9cbd6` = #22 merge and
  `75538de` = #21 merge; `git diff --stat fb9cbd6 18abff3` = 6 files, +135/-37 incl. `tools/dev/rehearse.js`).
  `git log --no-merges`, `git log -p` without `-m`, and `git log -S` without `-m` all miss it
  (`git log --no-merges 862e40b..main -- tools/dev/rehearse.js` lists only `32943e8` from #3). Reviews and
  audits must use `git log -m --first-parent -p`, `git diff <merge>^1 <merge>`, or `git diff <base> <merge>`.
- Doc records that disagree with git (fix in TASK-018; KNOWN_ISSUES E13, E14; `docs/PROJECT_STATE.md` line
  numbers as at `2b2a397`, since the package itself adds lines near its top): `docs/PROJECT_STATE.md:170`
  shows PR #23's merge as "-" (it is `1523bbc`); `:119` "Latest merge: PR #26" (latest is #28 `2b2a397`; #26
  is the latest that changed `site/`); `:48` "Latest verification" opens with 21-Oct; `docs/DEPLOYMENT.md:44-49`
  hashes 6 files although 7 are published (`robots.txt`).
- `docs/PROJECT_STATE.md:141` (at `2b2a397`) attributes D72 and D79 to PR #7: #7 implemented the behaviour; the decision
  entries were written in #16 (informational).
- TASK-016 audit of 2-Nov-2026: 77 findings, details and dispositions in
  `docs/update-log/2026-11-02_task-016-validation.md`.

### 6.3 Process lessons

1. Rehearse on scratch copies and prove byte control before touching `site/`; back up the six deploy files to
   `backups/<date>_<tag>/` first. Both data runs (#13, #18) did this and both backups exist.
2. Page-code changes need `rehearse.js --old-site <old site/>` (A27); the default rehearsal cannot see parser changes.
3. PR descriptions and update logs can overstate. #16's claim-by-claim check (about 300 claims, 60 corrections)
   caught INC-03/04/05. Re-verify a PR-body claim against the code before relying on it.
4. Count distinct funds, not rows, and reconcile (225 -> 215 -> 214 + 1 held).
5. Never `git checkout`/`git switch` in the OneDrive main checkout; keep it on `main`; coding sub-chats work in
   their own worktree. When a blob read fails with mmap, read it through `gh api .../git/blobs/<sha>` and
   re-hash with `git hash-object`.
6. Atomic writes saved the page on the 19-Oct EPERM; the #20 retry handles short locks only.
7. Owner gates worked: the non-routine data correction (#18, D81) and the every-deck change (#26, D82) waited
   for explicit owner approval; routine fixes merged on green CI.
8. Sync a branch with `main` when another PR just changed the same file (#22 did). Parallel PRs with disjoint
   files relied on post-merge CI only (INC-17).
9. Scripts that contain escapes must be written to files with the Write tool, not piped to `node -` or a
   heredoc (Node 24 stdin and the tool layer decode `\uXXXX` and `\\`).
10. After a workflow that fans out read-only sub-agents in the shared checkout, run `git status`; a sub-agent can
    create a stray file (INC-18).
11. A merge to `main` waits for its Gate A/B record and a security-reviewer pass; a 58-second merge left none
    (INC-19).

---

## 7. Current live-site parity check

### 7.1 28-Oct-2026 (history; the current check is 7.3)

**Date:** 28-Oct-2026, about 05:52 UTC. **Method:** each published file downloaded from
https://productsteamcentricity.github.io/Centricity-Proposal-Playbook/ with `curl --compressed`, SHA-256 with
`sha256sum`, compared with the working tree `site/` and with `git show HEAD:site/<file>` at `2b2a397`.
All HTTP 200. **Result: 7 of 7 MATCH (VERIFIED).**

| File | Bytes (live = working tree) | SHA-256 (live = `site/` = `HEAD:site/<file>`) | Verdict |
|---|---|---|---|
| index.html | 12,864,963 | `916f2455eebaf2362e60a97314203e8ffc52955892cfa04a5c5248301ac62ce3` | MATCH |
| Centricity_ExtraSlides.js | 2,617,988 | `777f975bc796e30aa897931d3525949bbaebe4d8222747a9e113ef12e89dba2b` | MATCH |
| Centricity_PMS_AIF_Terms.js | 6,054 | `8ed1c0df3ed34a6b2c2c802b6ac72a7fc46600a5d3a77a70bb4b4217bfb1688a` | MATCH |
| Centricity_June_Refresh.js | 54,408 | `0cf078943cf9204c5e90c4ea37498f1140bce144ed0fd42e43d0c4738d3ac9d8` | MATCH |
| Centricity_IRR_Offshore.js | 110,356 | `2aaeb57c1d51d3d31ee5dcd776a631f7d2e96c407568695f8dfa4518e4667601` | MATCH |
| Centricity_SIF_Refresh.js | 35,735 | `a2a515535462dc6ebdea969b97e27ac7d5d2641b00fcd4fa40fbc4a26b1d37ab` | MATCH |
| robots.txt | 156 | `d6add17b4662277921d273d61932ef5d19e29af362efe05dd9d9cc1c76501dfc` | MATCH |

- `site/` holds exactly these 7 files; `git status --short site/` empty; HEAD = `origin/main` = `2b2a397`.
- Not published (HTTP 404, VERIFIED): `Centricity_Risk_Matrix.js` (archived, D78), `docs/PRD.md`, `CLAUDE.md`, `tools/verify_page.js`.
- `index.html` headers: `Last-Modified: Tue, 27 Oct 2026 12:28:50 GMT` (re-published by the #28 run with identical bytes).
- **Old site still live (VERIFIED):** https://magazineishita1108-boop.github.io/Centricity-Proposal-Playbook/
  `index.html` HTTP 200, SHA-256 `5872958ddacd728b...` (12,827,311 B) = `handover-baseline` content (S0),
  `Last-Modified` 14-Oct-2026. It is 7 site-changing merges behind the new site (#12, #13, #17, #18, #21,
  #22, #26). Retiring it is **PLANNED** (owner decides after full testing of the new build; DEC-OPEN-14,
  DEC-OPEN-24, TASK-034); the upstream history purge and old-site notice (R1) are **BLOCKED** on the outgoing
  owner (DEC-OPEN-13, TASK-033).
- How to repeat: the loop in [`REPOSITORY_AND_ENVIRONMENT_STATE.md`](REPOSITORY_AND_ENVIRONMENT_STATE.md)
  section 18 (all 7 files; `docs/DEPLOYMENT.md:44-49` still lists 6, E14).

### 7.2 2-Nov-2026, before PR #30 (`f5c2431`)

**Date:** 2-Nov-2026, about 07:47 UTC (MOD-02) and about 08:05 UTC (the integration auditor of the TASK-016
workflow). **Method:** the 7-file curl loop of [`REPOSITORY_AND_ENVIRONMENT_STATE.md`](REPOSITORY_AND_ENVIRONMENT_STATE.md)
section 18, SHA-256 with `sha256sum`, compared with the working tree `site/` (HEAD = `f5c2431`).
**Result: 7 of 7 MATCH (VERIFIED)**: the same SHA-256 and bytes as the 28-Oct-2026 table in 7.1 (`site/` did not
change between `2b2a397` and `f5c2431`).

- Not published: `Centricity_Risk_Matrix.js` returns HTTP 404 (archived, D78).
- `index.html` headers: `Last-Modified: Fri, 30 Oct 2026 07:47:47 GMT` (all 7 files; the PR #29 publish re-deployed
  identical bytes; the 27-Oct header in 7.1 belonged to the `2b2a397` deployment).
- **Old site (VERIFIED 2-Nov-2026):** still HTTP 200 and still serves the 14-Oct baseline `index.html` (blob `60106a8e`
  = `862e40b:index.html`). The upstream repository is still public, last push 14-Oct-2026 10:37Z (R1 open).
- How to repeat: as in 7.1 (the loop in [`REPOSITORY_AND_ENVIRONMENT_STATE.md`](REPOSITORY_AND_ENVIRONMENT_STATE.md)
  section 18).

### 7.3 2-Nov-2026, after PR #30 (`32172f5`): the current check

**Date:** 2-Nov-2026, shortly after the PR #30 push run (created 12:20:50Z; `github-pages` deployment 7491977628
created 12:21:10Z). **Method:** a Node script downloads each published file with a cache-busting query and compares the
SHA-256 of the body with the file in `site/` (HEAD = `32172f5`); an independent reviewer repeated the comparison.
**Result: 7 of 7 MATCH (VERIFIED)**, with the same sizes as in 7.1: index.html 12,864,963 B; Centricity_ExtraSlides.js
2,617,988; Centricity_PMS_AIF_Terms.js 6,054; Centricity_June_Refresh.js 54,408; Centricity_IRR_Offshore.js 110,356;
Centricity_SIF_Refresh.js 35,735; robots.txt 156. `site/` did not change between `f5c2431` and `32172f5` (PR #30 is
documents only).

### 7.4 17-Nov-2026, after PR #36 (`b47069b`): the current check

**Date:** 17-Nov-2026, about 07:15 UTC (register sweep, read-only). **Method:** each published file downloaded with
`curl --compressed` and a cache-busting query, SHA-256 with `sha256sum`, compared with `site/` in the working tree
(HEAD = `origin/main` = `b47069b`). **Result: 7 of 7 MATCH (VERIFIED)**, the same bytes as sections 7.1 to 7.3:
index.html 12,864,963 B (`916f2455...62ce3`); Centricity_ExtraSlides.js 2,617,988; Centricity_PMS_AIF_Terms.js 6,054;
Centricity_June_Refresh.js 54,408; Centricity_IRR_Offshore.js 110,356; Centricity_SIF_Refresh.js 35,735; robots.txt 156.
`Centricity_Risk_Matrix.js` returns 404. `index.html` Last-Modified Tue, 17 Nov 2026 06:38:21 GMT (the PR #36 publish
re-deployed identical bytes). The tree objects of `site/`, `tools/`, `.github/`, `package.json` and
`package-lock.json` at `b47069b` equal those at `5d39821` and at `32172f5`. Push run 44032631708: verify success
06:38:08Z, publish success 06:38:26Z; deployment 7846135755.

### 7.5 17-Nov-2026, after PR #38 (`cd4aaa5`): the current check

**Date:** 17-Nov-2026, about 14:30 UTC (MOD-03, TASK-080, read-only). **Method:** the 7-file loop of `docs/DEPLOYMENT.md`
(`curl -s --compressed`, `sha256sum`), compared with `site/` in the working tree (HEAD = `origin/main` = `cd4aaa5`).
**Result: 7 of 7 MATCH (VERIFIED)**, the same bytes as sections 7.1 to 7.4; `index.html` 12,864,963 B
(`916f2455...62ce3`). Push runs 44048985175 (PR #37) and 44050921509 (PR #38): success.

---

## 8. CI history (VERIFIED, `gh run list --limit 200`, `gh run view`)

- Update 17-Nov-2026: 74 runs, 74 success (38 pull_request, 36 push; `gh run list --limit 200`). The job-level counts, `run_attempt` and run-number continuity were NOT RUN again. Latest push run 44032631708 (`b47069b`): verify success 06:38:08Z, publish success 06:38:26Z; deployment 7846135755. The 2-Nov-2026 record follows.
- Workflow "Verify and publish dashboard" (`.github/workflows/pages.yml`): **62 runs, 62 success** (32
  pull_request, 30 push) on 2-Nov-2026 (28-Oct-2026: 58 runs, 30 + 28). No failed, cancelled or re-run workflow in
  the repository's history (`run_attempt` 1 for all 62; `run_number` 1..62 contiguous; 124 jobs: `verify` 62
  success, `publish` 30 success + 32 skipped).
- Latest `github-pages` deployments: 7491977628 (`32172f5`, 2-Nov), 7433347919 (`f5c2431`, 30-Oct), 7358413557 (`2b2a397`, 27-Oct), 7256623949
  (`5bcce88`), 7256527240 (`5d39821`).
- What CI does and does not check: [`REPOSITORY_AND_ENVIRONMENT_STATE.md`](REPOSITORY_AND_ENVIRONMENT_STATE.md)
  section 11. Gaps that matter for regressions: a broken sibling only logs `console.error` and passes (A30);
  two CLAUDE.md invariants are not enforced (A31); the deck bounds check is manual (REQ-PPT-129); no browser test.

| Run | Created (UTC) | Event | Head | Conclusion |
|---|---|---|---|---|
| 41443940610 | 2-Nov 12:20:50 | push main | `32172f5` (#30) | success (verify + publish) |
| 41443819763 | 2-Nov 12:20:00 | pull_request | `1a1b462` | success (verify; publish skipped) |
| 41022201456 | 30-Oct 07:47:01 | push main | `f5c2431` (#29) | success (verify + publish) |
| 41022108264 | 30-Oct 07:46:06 | pull_request | `7cc3946` | success (verify; publish skipped) |
| 40503943213 | 27-Oct 12:27:52 | push main | `2b2a397` (#28) | success (verify + publish) |
| 40503856131 | 27-Oct 12:27:11 | pull_request | `11d5c0a` | success |
| 39807185096 | 22-Oct 15:41:24 | push main | `5bcce88` (#27) | success (verify + publish) |
| 39806564591 | 22-Oct 15:37:24 | push main | `5d39821` (#26) | success (verify + publish) |
| 39612961761 | 21-Oct 14:00:18 | push main | `83f777c` (#25) | success (verify + publish) |

---

## 9. Recovery procedure (if a merge breaks the application or the live site)

1. **Stop dependent integration.** No further merges to `main`; mark the affected rows in
   `ACTIVE_CHANGE_REGISTER.md` as blocked and tell the owning chats.
2. **Preserve evidence.** Download and hash the live files (section 18 loop of REPOSITORY_AND_ENVIRONMENT_STATE),
   save the CI run id, console output, `verify_page` output and screenshots. Do not delete the branch.
3. **Identify the last verified baseline** (section 3) and the bad merge (`git log --first-parent main`).
4. **Targeted recovery, never a force-push or a reset of `main`:**
   - Code or docs: in a worktree outside the main checkout (Git Bash, from the main checkout),
     `git worktree add -b fix/revert-pr<n> <short path outside OneDrive, e.g. C:/t/wt-revert> origin/main`
     (not `%TEMP%`, which Windows may clean, FILE_OWNERSHIP_AND_CHANGE_CONTROL section 2.2), then
     `git -C <path> revert -m 1 <merge-sha>`; in `<path>` run `npm ci` (a new worktree has no `node_modules/`),
     `node tools/verify_page.js site` and `npm test`; push, open a PR, wait for `verify`, merge (= publish),
     confirm the live files (Gate D).
   - Data: on such a branch, restore all six deploy files from the refresh's own `backups/<date>_<tag>/`
     (never only `index.html`, CLAUDE.md rule 1), verify, PR, merge.
   - If git cannot read the needed objects (mmap, R6), clone `origin` into a folder outside OneDrive and do
     the revert there.
   - Never discard unrelated work to repair a regression.
5. **Record** the incident as INC-20 (or the next number) in section 6.1, update section 3, notify dependent
   tasks, and log the root cause in `docs/KNOWN_ISSUES.md`.

---

## 10. Template for future integrations

Add one row to section 4 and one entry to section 11 for every merge to `main`. This is the only template in
this file; replace every angle-bracket field. "Not run" is a valid answer; "passed" without a command and
result is not.

Row for the section 4 table:

```
| #<n> | <DD-Mon-YYYY HH:MM> | `<merge sha>` / <push run id> | <branch> | <EX/NB/OPS/GOV> | <CHAT-ID> | <one-line purpose> | <files touched; site: files named> | <SUCCESS/FAILURE + time> | <7/7 SHA-256 = site/ (date) or "not run"> | <TASK/REQ ids; C/O issues; Dnn; S<k> if site/ changed> |
```

Entry for section 11:

```
### PR #<n> - <title> (<DD-Mon-YYYY>)

| Field | Value |
|---|---|
| Task / requirement / decision IDs | TASK-<nnn>; REQ-<nnn>; D<nn> or DEC-OPEN-<nn> |
| Chat and worktree | <CHAT-ID>; <worktree path, or "main checkout (docs only, Moderator)"> |
| Branch | <branch> |
| Base SHA (origin/main when the branch was cut) | <sha> |
| Head SHA at merge | <sha> |
| Merge SHA / push run / deployment id | <sha> / <run id> / <deployment id> |
| Files changed | <list; name every site/ and tools/lib/ file> |
| Site-content state | unchanged (S<k>) / new state S<k+1>: index.html SHA-256 <first 16>, other changed files |
| Gate A - implementation report | PR description link; ACTIVE_CHANGE_REGISTER row; tests the coding chat actually ran |
| Gate B - Guardian review (ARC-01) | date; verdict; ownership and interface checks; findings and how they were resolved; "not required" only for docs-only changes |
| Gate C - independent verification | each command and its result: `node tools/verify_page.js site` (= previous counts, or the expected new counts); `npm test` (<k> of <k> files); verify-dashboard / qa-verifier areas run; deck changes: PowerPoint render + `check_pptx_bounds.js`; page-parser changes: `rehearse.js --old-site`; data: dry-run gates read, backup folder, financial-data-reviewer verdict |
| Gate D - integration | CI `verify` on the PR (run id); merged by; push run verify + publish; live 7/7 SHA-256 = site/ (time, method); one PR at a time: yes/no |
| Baseline update | section 3 updated to <merge sha>: yes/no (if no, why) |
| Gate E - acceptance | owner acceptance (date and words) or "pending"; D61 refreshes: "published automatically, acceptance pending" |
| Dependent tasks notified | TASK ids and chats told to rebase on the new main; how (registry note, SendMessage to local_..., copy-ready prompt) |
| Regressions found after merge | none / INC-<nn> |
| Rollback | `git revert -m 1 <merge sha>` in a new PR (section 9), or backups/<date>_<tag>/ for data |
```

---

## 11. Integration entries from 28-Oct-2026 on

### PR #29 - Docs: Moderator handover package MOD-01 -> MOD-02 and project-control registers (30-Oct-2026)

| Field | Value |
|---|---|
| Task / requirement / decision IDs | TASK-015 (the package), TASK-016 (its validation); REQ-063 to REQ-095; 22 new KNOWN_ISSUES entries (A29-A31, C41-C45, E6-E16, R9-R11); DEC-OPEN-01 to DEC-OPEN-28 listed, none decided at the merge |
| Chat and worktree | MOD-01; the main checkout, files written there and committed through a temporary index (no worktree) |
| Branch | `handover/mod-01-to-mod-02-20261028` (still on origin and locally; merged) |
| Base SHA (origin/main when the branch was cut) | `2b2a39757342437c73921802775197701dbca2aa` (merge-base; one commit on the branch) |
| Head SHA at merge | `7cc3946cab14eda482145db7b1fd097b9410861f` (committed 30-Oct-2026 07:45:41Z) |
| Merge SHA / push run / deployment id | `f5c24311867a66a4b7a945236439eda64ea2470b` / 41022201456 / 7433347919 |
| Files changed | 28 (22 new, 6 modified), +9675/-42: `.claude/agents/integration-guardian.md` (new); `CHANGELOG.md`, `CLAUDE.md` (modified; three CLAUDE.md edits: two repository-map rows, step 2 branch patterns, the new "Project control" section); `docs/KNOWN_ISSUES.md`, `docs/PROJECT_STATE.md`, `docs/README.md`, `docs/handover/README.md` (modified); 9 new files in `docs/handover/`; 12 new files in `docs/project-control/`. No `site/`, `tools/`, `tools/lib/`, `.github/`, `package.json` or `package-lock.json` file. |
| Site-content state | unchanged (S7): index.html blob `39337935b7`, SHA-256 `916f2455eebaf236...`; no other `site/` file changed |
| Gate A - implementation report | RECONSTRUCTED by MOD-02 on 2-Nov-2026: task TASK-015; chat MOD-01; base `2b2a397`; head `7cc3946`; merge `f5c2431`; 28 files; tests claimed in the PR text (`verify_page`, `npm test` 5/5 and 903, live 7/7, browser start-up; checks re-run on 28/30-Oct per the PR text); contract: ACTIVE_CHANGE_REGISTER section 2 (condensed below). The PR body itself holds no TASK id, no head SHA, no contract and no deviations field (INC-19). |
| Gate B - Guardian review (ARC-01) | DIFF REVIEW run post-merge by MOD-02 on 2-Nov-2026 (first use of ARC-01; the agent did not exist at merge time, pre-declared): verdict GO WITH CONDITIONS, risk MEDIUM. Ownership and interface checks proven: `site/` and `tools/` tree objects identical between base and merge; `.github/`, `package.json`, `package-lock.json`, `.gitignore` and `.gitattributes` untouched; the agent file well-formed and consistent with the other eight. 8 MAJOR and 11 MINOR findings, all in documents (E17); conditions recorded in `docs/update-log/2026-11-02_task-016-validation.md` and in ACTIVE_CHANGE_REGISTER; the fixes go to TASK-018 (widened), which gates every OPS and NB launch (section 5). |
| Gate C - independent verification | CI push run 41022201456 `verify` job: unit tests 5 of 5 files (903 checks, 0 failed); parity gate counts identical to the `2b2a397` numbers; MOD-02 re-ran `verify_page`, `npm test` and the live 7/7 check on 2-Nov-2026 (identical). No deck or parser change, so no browser, PowerPoint or rehearsal check applied. |
| Gate D - integration | PR run 41022108264 (`verify` success 07:46:26Z, `publish` skipped); merged by `productsteamcentricity` 07:46:59Z, 33 s after `verify`, 58 s after opening (07:46:01Z); push run 41022201456 `verify` success, `publish` success; deployment 7433347919 success 07:48:13Z; live 7 of 7 SHA-256 = `site/` on 2-Nov-2026 (about 07:47Z and 08:05Z, section 7.2); one PR at a time: yes. security-reviewer: NOT RUN before the push; run by MOD-02 on 2-Nov-2026 on `git diff 2b2a397 f5c2431`: 0 BLOCKER, 5 warnings (SEC-01 P2; SEC-02..SEC-05 P3); no secret, e-mail, client name, person name or user path was added. |
| Baseline update | yes (section 3 now `f5c2431`) |
| Gate E - acceptance | pending (the owner has not accepted the new build as a whole; TASK-064) |
| Dependent tasks notified | none depend on the merge's content; MOD-02 started 2-Nov-2026; sub-chats: none active |
| Regressions found after merge | none in production; documentation findings in the TASK-016 record (E17, INC-19) |
| Rollback | `git revert -m 1 f5c24311867a66a4b7a945236439eda64ea2470b` in a new PR (docs only; `site/` unaffected) |

**Contract of TASK-015** (condensed from ACTIVE_CHANGE_REGISTER section 2 at release; risk class Material):
objective = a complete, verified handover package; preserve = all of `site/` and `tools/` byte-identical, existing
KNOWN_ISSUES ids, PROJECT_STATE as the single state document; intended changes = new handover documents and
registers, a "Project control" section and two repository-map rows in CLAUDE.md, two rows in `docs/README.md`, the
integration-guardian agent, 22 new KNOWN_ISSUES entries, CHANGELOG and PROJECT_STATE entries; no data, schema, CI,
package or library change; no financial rule changed; non-goals = no code or data change, no clean-up of branches,
worktrees or the stash, no repository-settings change; required tests = `verify_page`, `npm test`, CI `verify`,
security-reviewer, ASCII and ID/link checks; rollback = revert the merge.

### TASK-016 - validation of the MOD-01 -> MOD-02 package (2-Nov-2026)

| # | Check | Command | Result | Verdict |
|---|---|---|---|---|
| 1 | Sync | `git fetch origin` (exit 0); `git status -sb`; `git rev-parse --abbrev-ref HEAD`; `git rev-parse HEAD origin/main` | `## main...origin/main`, clean; `main`; both `f5c24311867a66a4b7a945236439eda64ea2470b` | VERIFIED |
| 2 | Package merge | `git log origin/main --merges --oneline --grep "handover/mod-01-to-mod-02-20261028"`; `gh pr view 29 --json state,mergedAt,mergeCommit,headRefOid,statusCheckRollup` | `f5c2431` = PR #29, head `7cc3946`, created 30-Oct-2026 07:46:01Z, merged 07:46:59Z; PR run 41022108264 verify success, publish skipped; push run 41022201456 success | VERIFIED |
| 3 | Nothing newer | `git log origin/main --oneline -8` | tip `f5c2431`; no commit after PR #29 | VERIFIED |
| 4 | gh target and open PRs | `gh repo set-default --view`; `gh pr list --state open` | productsteamcentricity/Centricity-Proposal-Playbook; none | VERIFIED |
| 5 | Code and data unchanged | `git diff --stat 2b2a397 origin/main -- site/ tools/` | empty; whole tree 28 files, +9675/-42 | VERIFIED |
| 6 | Parity counts | `node tools/verify_page.js site` | exit 0; identical to 28-Oct (MASTER 7682; Select 178/178; PMS 692 / AIF 12 / benchmarks 4; ALIAS 27 (4 null); EQUITY_ANALYTICS 1205; RISK_MATRIX 1088; TERMS 73; EXTRA_SLIDES 6; DATA_DATES unchanged; 0 duplicates; ends `</html>`; PMS with perf 23 of 27; 0 script errors) | VERIFIED |
| 7 | Unit tests | `npm test` | exit 0; 5 of 5 files, 903 checks (34+10+18+798+43), 0 failures | VERIFIED |
| 8 | Live parity | the 7-file curl loop (REPOSITORY_AND_ENVIRONMENT_STATE section 18) | 7 of 7 MATCH (`index.html` 12,864,963 B, `916f2455...62ce3`); `Centricity_Risk_Matrix.js` 404; `index.html` Last-Modified 30-Oct-2026 07:47:47 GMT | VERIFIED |
| 9 | CI | `gh run list --limit 100 --json conclusion` | 60 runs, 60 success | VERIFIED |
| 10 | Object store | `git fsck --connectivity-only --no-dangling`; `git stash show -p --include-untracked stash@{0}` (size only) | exit 0; patch readable, 1,408,451 bytes (= the 28-Oct export) | VERIFIED |
| 11 | OneDrive | `Get-Process OneDrive`; attribute scan of `.git`; Pinned attribute | running since 11:47 IST; folder not pinned; 228 of 568 `.git` files Offline (229 at 13:29 IST); TASK-017 acceptance not met | VERIFIED (deviation from 28-Oct) |
| 12 | Branches, worktrees, stash | `git branch --no-merged main`; `git worktree list`; `git stash list`; branch counts | no unmerged branch; 5 worktrees (the 4 documented + new `investment-proposal-dashboard-c68580`, unused); 1 stash; 29 local / 27 origin branches | VERIFIED (deviations recorded) |
| 13 | Sessions | `list_sessions` (including archived) and `get_session self` | as in CHAT_REGISTRY except: NB-01..03 archived (isArchived true; by the owner: INFERRED); MOD-02 started; 3 new external sessions | VERIFIED (deviations recorded) |
| 14 | Page start-up | `preview_start playbook` in the built-in browser; reload with the console reader attached | MASTER 7,682; `window.H`/`REFRESH`/`EXPORTS`; 3 sibling flags; Select 178; DATA_DATES as recorded; 0 console messages | VERIFIED (no proposal built, nothing exported) |
| 15 | Register audit | workflow `validate-handover-registers` (10 auditors, 17 skeptics) | 77 discrepancies: P1 0, P2 17, P3 60; no P2 refuted | VERIFIED |
| 16 | Guardian | ARC-01 DIFF REVIEW of TASK-015 | GO WITH CONDITIONS, MEDIUM | VERIFIED |
| 17 | Security | security-reviewer on `git diff 2b2a397 f5c2431` | 0 BLOCKER; 5 warnings (1 P2, 4 P3) | VERIFIED |

**NOT RUN:** full browser acceptance and exports (TASK-064); Excel opened in Office; PowerPoint render; messaging a
running sub-chat (SendMessage) and start_session cards (not tested by MOD-02 yet); MOD-01's transcripts; contents of
the local-only folders (R8, R10, R11); history-dependent claims (C41 "20-May-2026" date); the owner's confirmation of
MOD-01's final report.

**Deviations from the 28-Oct snapshot (none blocks work):** OneDrive running but unpinned; fifth worktree; NB
sessions archived and two worktrees detached; new external sessions and the name collision; 60 CI runs; stray file
(INC-18).

**Disposition of the 77 findings:** P2 register corrections applied in this docs PR (decisions:F-01, F-02, F-03;
requirements:D01 = REQ-023 and requirements:D02 = REQ-PPT-150; integration-ci-live:D1 = INC-11; interfaces-architecture:D-01;
package-consistency:D-01 = the K07 start-up time); the eight ARC-01 MAJOR findings go to TASK-018 (widened) and gate
OPS/NB launches; SEC-01..SEC-05 go to DEC-OPEN-29 and TASK-075; the 60 P3 findings are dispositioned in the
update-log (appendix A; the ones not applied go to TASK-018 or TASK-077). Detail:
`docs/update-log/2026-11-02_task-016-validation.md`.

**Merged:** the corrections were merged as PR #30 (`32172f5`, 2-Nov-2026 12:20 UTC) and the live check passed (7 of 7
published files equal `site/`); see the PR #30 entry below.

### Owner decisions recorded 2-Nov-2026

On 2-Nov-2026 the owner answered in chat MOD-02: DEC-OPEN-02 (risk-free rate) "Keep 4.5% for now" (about 08:02 UTC)
is **D84**, and D58 stays Open for the desk's confirmation (DESK-15); DEC-OPEN-03 (Sortino definition) "Keep
textbook" (about 08:53 UTC) is **D85**. DEC-OPEN-01 (who makes the NAV Data and Fund Risk Ratios workbooks) was asked
and is pending. Records: [`DECISION_LOG.md`](DECISION_LOG.md) and [`../DECISIONS.md`](../DECISIONS.md).

### Gates for the TASK-016 docs PR (branch docs/mod-02-validation-20261102, 2-Nov-2026)

| Field | Value |
|---|---|
| Risk class | Material (FILE_OWNERSHIP_AND_CHANGE_CONTROL section 7: the PR records decisions and states standing restrictions, although no code, data, CI or rule document changes) |
| Material items | (a) D84 and D85 in `docs/DECISIONS.md`; (b) the standing restriction "never git merge or git pull in the main checkout" stated in TASK_REGISTER, REPOSITORY_AND_ENVIRONMENT_STATE 19.2, KNOWN_ISSUES R6 and the regression index (CLAUDE.md is changed by TASK-018); (c) work gates and order: no `/monthly-update`, tool `--apply` or OPS/NB launch before TASK-018; TASK-018 no longer waits for TASK-017; TASK-062's export may run before TASK-017; (d) errata ERR-5 and ERR-6 in `docs/handover/README.md` re-scope the TASK-017 hold ahead of TASK-018; (e) the sub-chat title rule (CHAT_REGISTRY rule 11); (f) the meanings of VERIFIED COMPLETE in REQUIREMENTS sections 2 and 5; (g) decision status ANSWERED (DECISION_LOG 1.5) and the upstream-refs note in ACTIVE_CHANGE_REGISTER section 5 |
| Gate A - implementation report | the PR description |
| Gate B - Guardian review (ARC-01) | ARC-01 DIFF REVIEW of the first draft of this branch (a local commit, folded into the single commit of this PR before the push): GO WITH CONDITIONS (conditions C1-C8, applied as wording changes before the push); security-reviewer on the first draft: 0 BLOCKER, 3 warnings (W-1 the old repository's tip commit id added on two lines: removed; W-2 the `.gitignore` pattern list widened to `*.env`, `id_rsa*`, `credentials*.json`, `.npmrc`; W-3 pointers already tracked as DEC-OPEN-29 and TASK-075); security-reviewer re-run on the second draft: 0 BLOCKER, 4 low warnings, SAFE TO PUSH (session ids of the other project's sessions and a workflow run id shortened or dropped; exact positions of three personal-data lines moved to a local-only note; pointers that act as a finding aid accepted, the locators and the data being already public, removal is DEC-OPEN-29 and TASK-075; the intermediate commit that carried the old tip id folded away) |
| Gate C - independent verification | `verify_page` and `npm test` identical (run by ARC-01 and MOD-02); added-lines, link and table scans clean |
| Gate D - integration | PR #30 merged 2-Nov-2026 12:20 UTC (`32172f5`) with `--match-head-commit 1a1b462` and no `--delete-branch`; `verify` passed on the PR; push run 41443940610 (verify + publish) succeeded; 7 of 7 live files equal `site/` (SHA-256); local `main` advanced to `32172f5` by `update-ref` + `reset -q` (no checkout, switch, merge or pull), tree clean |
| Gate E - acceptance | pending (the owner confirms the D84 and D85 wording) |

### PR #30 - Docs: TASK-016 validation of the MOD-01 -> MOD-02 package; registers, records and decisions D84-D85 (2-Nov-2026)

| Field | Value |
|---|---|
| Task / requirement / decision IDs | TASK-016 (VERIFIED COMPLETE); D84 and D85 (DEC-OPEN-02 and DEC-OPEN-03 answered by the owner on 2-Nov-2026); INC-18 and INC-19 |
| Chat and worktree | MOD-02; the main checkout (docs only, Moderator) |
| Branch | `docs/mod-02-validation-20261102` (kept on origin and locally; merged without `--delete-branch`) |
| Base SHA (origin/main when the branch was cut) | `f5c2431` (PR #29 merge); one commit on the branch |
| Head SHA at merge | `1a1b462` (the `--match-head-commit` value) |
| Merge SHA / push run / deployment id | `32172f5ca04d670f8ccbea4c7e482d97f966be87` / 41443940610 / 7491977628 |
| Files changed | 18, `docs/` and `CHANGELOG.md` only; no `site/` or `tools/` file. The merge tree equals the branch tree (parents `f5c2431` and `1a1b462`) |
| Site-content state | unchanged (S7): `site/` and `tools/` byte-identical to `2b2a397` |
| Gate A - implementation report | the PR description; risk class Material (the material items are listed in "Gates for the TASK-016 docs PR" above) |
| Gate B - Guardian review (ARC-01) | done before the push: ARC-01 DIFF REVIEW GO WITH CONDITIONS (conditions applied); security-reviewer 0 BLOCKER; detail in the Gate B row of the gates table above |
| Gate C - independent verification | `verify_page` and `npm test` identical to the S7 numbers (gates table above); the PR check `verify` passed |
| Gate D - integration | the PR check `verify` passed (publish skipped on PRs); merged 2-Nov-2026 12:20 UTC (17:50 IST); push run 41443940610 (verify + publish) succeeded; 7 of 7 live files equal `site/` (SHA-256), checked shortly after the publish run; detail in the Gate D row of the gates table above |
| Baseline update | yes (section 3 headline now `32172f5`; site content S7 unchanged) |
| Gate E - acceptance | pending (the owner confirms the D84 and D85 wording) |
| Dependent tasks notified | TASK-018 and TASK-064 (both depend on TASK-016) are proposed to the owner as sub-chats GOV-01 and EX-01 (cards); nothing runs until the owner starts them |
| Regressions found after merge | none found on 2-Nov-2026 (push run success; live 7 of 7 = `site/`) |
| Rollback | `git revert -m 1 32172f5ca04d670f8ccbea4c7e482d97f966be87` in a new PR (docs only; `site/` unaffected) |

PRs #31 to #33 (2-Nov-2026) have a row in section 4 only: their gate records were NOT read in the 17-Nov-2026 sweep (UNKNOWN).

### PR #34 - Docs: record D87 and D88 (Gate E scope; operator-run Gate B); DEC-OPEN-34 answered (9-Nov-2026)

| Field | Value |
|---|---|
| Task / requirement / decision IDs | D87, D88; DEC-OPEN-34 answered |
| Chat and worktree | MOD-02; the main checkout (docs only, Moderator) |
| Branch | `docs/mod-02-d87-d88-20261109` |
| Base SHA (origin/main when the branch was cut) | `8aeabfc` (PR #33 merge) |
| Head SHA at merge | `9a1b9da` |
| Merge SHA / push run / deployment id | `3fd1eabfa122c9f90fcb306a3362de47bdbd64cf` / 42589947603 / 7650726512 |
| Files changed | 3, +141/-69: `docs/DECISIONS.md`, `docs/project-control/DECISION_LOG.md`, `docs/project-control/README.md`; none under `site/`, `tools/`, `.github/`, `.claude/`, `CLAUDE.md` or the package files |
| Site-content state | unchanged (S7) |
| Gate A - implementation report | the PR description |
| Gate B - Guardian review (ARC-01) | not run: risk class Low per the PR text (it records two owner decisions and changes no rule text); the PR text says an independent consistency review and a security review stood in for Gate B |
| Gate C - independent verification | scripted checks on the added lines (ASCII, no e-mail address, user path, MF dashboard address or old-repository identifier; links; table rows) per the PR text; PR run 42589809315 verify success |
| Gate D - integration | merged 9-Nov-2026 08:59:32Z, 73 s after opening; push run 42589947603: verify success 08:59:51Z, publish success 09:00:31Z; live 7 of 7: not recorded at merge (VERIFIED 17-Nov-2026) |
| Baseline update | no (docs only; section 3 moved to `b47069b` by the 17-Nov-2026 sweep) |
| Gate E - acceptance | the owner's wording confirmation of D87 and D88: UNKNOWN (the PR text says the owner confirms the wording; D87 lets the Moderator record acceptance of docs-only changes on evidence) |
| Regressions found after merge | none found |
| Rollback | `git revert -m 1 3fd1eabfa122c9f90fcb306a3362de47bdbd64cf` in a new PR (docs only) |

### PR #35 - Docs: make the rule documents agree (TASK-018, GOV-01) (9-Nov-2026)

| Field | Value |
|---|---|
| Task / requirement / decision IDs | TASK-018 (widened); KNOWN_ISSUES E6 to E10, E13 to E15 and E17 closed, E11 partly fixed, E12 open; ARC-01 findings D-01 to D-07, D-14 and the minor D-09 to D-18; D87 and D88 cited |
| Chat and worktree | GOV-01; `.claude/worktrees/focused-wright-d50bee` |
| Branch | `docs/gov-01-rule-consistency-20261102` (kept; still checked out in that worktree on 17-Nov-2026) |
| Base SHA (origin/main when the branch was cut) | `3fd1eab` (PR #34 merge, merged into the branch as `5a96aca`) |
| Head SHA at merge | `29e0d32` |
| Merge SHA / push run / deployment id | `ddd0304454d086d4b7b155f735f339192b131087` / 42615584473 / 7654433853 |
| Files changed | 23, all modified, +709/-285 (the 23 files of the claim in `docs/project-control/ACTIVE_CHANGE_REGISTER.md` section 1): `CLAUDE.md`, `CHANGELOG.md`, `.claude/agents/integration-guardian.md`, `.claude/agents/release-manager.md`, `.claude/skills/monthly-update/SKILL.md`, `.claude/skills/verify-dashboard/SKILL.md`, ten files under `docs/`, three under `docs/handover/`, `docs/project-control/FILE_OWNERSHIP_AND_CHANGE_CONTROL.md`, `docs/project-control/REPOSITORY_AND_ENVIRONMENT_STATE.md`, `docs/update-log/2026-10-23_handover-export.md`, `monthly-updates/00_INBOX/README.md`; none under `site/`, `tools/`, `.github/` or the package files |
| Site-content state | unchanged (S7) |
| Gate A - implementation report | the PR description (the contract copy and the G1 to G8 table); risk class Material |
| Gate B - Guardian review (ARC-01) | as stated in the PR description: DIFF REVIEW on head `28e1d4e`: GO WITH CONDITIONS, risk MEDIUM, docs only, conditions C1 to C7 of 2-Nov-2026 and the 18 earlier findings all MET; DELTA REVIEW of `git diff 28e1d4e 29e0d32` on the reviewed head `29e0d32`: GO WITH CONDITIONS (applies to `29e0d32` only), risk MEDIUM, no BLOCKER and no MAJOR finding; conditions C-1 to C-6 MET. security-reviewer: first review at `c1c9f05` 0 BLOCKER, 3 WARNING, 7 INFO; re-checks at `3fd7e0f` and `52ed777` 0 BLOCKER, 1 WARNING (D87 and D88 cited before their records PR merged); final head `29e0d32` 0 BLOCKER, 0 WARNING, 6 INFO, SAFE TO PUSH. The Guardian verdicts are quoted from the PR text and were NOT re-run in the sweep |
| Gate C - independent verification | per the PR description: `npm ci` exit 0; `verify_page` exit 0 identical to the baseline; `npm test` 5 of 5 files, 903 checks, 0 failures; the diff lists exactly the 23 files; added lines ASCII; the option W walkthrough (dry runs in a scratch worktree outside OneDrive) passed; re-run on 17-Nov-2026 by the sweep: `verify_page` and `npm test` identical (section 3) |
| Gate D - integration | PR run 42615211842: verify success, publish skipped; merged by `productsteamcentricity` 9-Nov-2026 12:16:05Z, 160 s after opening (12:13:25Z); push run 42615584473: verify success 12:16:25Z, publish success 12:16:44Z; deployment 7654433853 (12:16:26Z); live 7 of 7: not recorded at merge (VERIFIED 17-Nov-2026); one PR at a time: yes |
| Baseline update | no at merge; section 3 moved to `b47069b` by the 17-Nov-2026 sweep |
| Gate E - acceptance | the owner's confirmation of the D87 and D88 wording: UNKNOWN (the PR text says the Moderator planned to ask at this PR's Gate E); under D87 the Moderator records acceptance of the rest on evidence |
| Dependent tasks notified | OPS and NB launches: ARC-01's condition is lifted once local `main` is advanced; on 17-Nov-2026 local `main` = `origin/main` and `git diff --stat origin/main -- CLAUDE.md .claude docs` is empty (VERIFIED); a `/monthly-update` run was still held by TASK-017, which passed on 9-Nov-2026 (INC-20) |
| Regressions found after merge | none found; PR-number placeholders left in CHANGELOG and PROJECT_STATE (fixed by the 17-Nov-2026 sweep) |
| Rollback | `git revert -m 1 ddd0304454d086d4b7b155f735f339192b131087` in a new PR (docs only) |

### PR #36 - Docs: record D89 to D96 (the owner's answers of 9-Nov-2026) (17-Nov-2026)

| Field | Value |
|---|---|
| Task / requirement / decision IDs | D89 to D96; DEC-OPEN-07, -08, -30, -31 and -32 answered (DEC-OPEN-32 as a note on D86) |
| Chat and worktree | MOD-02; the main checkout (docs only, Moderator) |
| Branch | `docs/mod-02-d89-d93-20261109` |
| Base SHA (origin/main when the branch was cut) | `ddd0304` (PR #35 merge) |
| Head SHA at merge | `c6bb4aa` |
| Merge SHA / push run / deployment id | `b47069bf3e6d73973cf48a3a754ec2ad4b5cd289` / 44032631708 / 7846135755 |
| Files changed | 3, +512/-226: `docs/DECISIONS.md`, `docs/project-control/DECISION_LOG.md`, `docs/project-control/README.md`; none under `site/`, `tools/`, `.github/`, `.claude/`, `CLAUDE.md` or the package files |
| Site-content state | unchanged (S7) |
| Gate A - implementation report | the PR description |
| Gate B - Guardian review (ARC-01) | not run: risk class Low per the PR text (decision records; no rule text changes); two rounds of independent security and consistency review before the push per the PR text; no third full round was run |
| Gate C - independent verification | scripted checks on the added lines per the PR text; PR run 42619217382 verify success |
| Gate D - integration | opened 9-Nov-2026 12:42:10Z, merged 17-Nov-2026 06:37:48Z; push run 44032631708: verify success 06:38:08Z, publish success 06:38:26Z; deployment 7846135755; live 7 of 7 = `site/` (SHA-256; VERIFIED 17-Nov-2026, section 7.4); one PR at a time: yes |
| Baseline update | yes (section 3 now `b47069b`) |
| Gate E - acceptance | the owner's confirmation of the recorded wording of D89 to D96: UNKNOWN (DECISION_LOG section 1.5 step 2) |
| Regressions found after merge | none found |
| Rollback | `git revert -m 1 b47069bf3e6d73973cf48a3a754ec2ad4b5cd289` in a new PR (docs only) |

### TASK-080 - validation of the MOD-02 -> MOD-03 package (17-Nov-2026)

| Field | Value |
|---|---|
| Task | TASK-080 (MOD-03, session `local_ce891716`) |
| Record | [`../update-log/2026-11-17_task-080-validation.md`](../update-log/2026-11-17_task-080-validation.md): 18 checks with commands and results, differences V1 to V11 |
| State checked | `origin/main` = local `main` = `cd4aaa5`; clean; 0 open PRs; `site/`, `tools/`, `.github/` and package files unchanged since `b47069b` (and since PR #26) |
| Tests | `node tools/verify_page.js site` exit 0, counts as recorded; `npm test` exit 0, 903 checks, 0 failures; live 7 of 7 (section 7.5); `git fsck --connectivity-only --no-dangling` exit 0; OneDrive running, 0 of 988 `.git` files cloud-only; CI 78 of 78 green. NOT RUN: browser start-up, PowerPoint render, Excel in Office, `npm ci` |
| Sessions | not comparable: MOD-03 runs in another Claude account, whose `list_sessions` shows none of this project's earlier chats (V4) |
| Verdict | the package is usable; no check failed; MOD-02 RETIRED and MOD-03 ACTIVE at the merge of the TASK-080 docs PR |
| Gate B | not run: docs only, risk class Low (records and errata; no rule text changes) |
| Baseline update | yes (section 3: `cd4aaa5`) |

### PR #47 - TASK-067: the young-fund rule in the MF bake (18-Nov-2026)

| Field | Value |
|---|---|
| Task / decisions | TASK-067; D94, D103; KNOWN_ISSUES C16, C20, C43 (stay open: data applied by the October bake), C51 (new) |
| Chat and worktree | NB-04; `.claude/worktrees/competent-neumann-0880fa` |
| Branch / base / head / merge | `feat/task-067-young-fund-rule` / `4623a48` / `95d4739` / `44590d4` |
| Files | 14 (the claim), tools and docs only; no `site/`, `.github/`, package or `blocklib.js` change |
| Gate A | PR body (contract v3, tests, rehearsal, October dry run, security-reviewer, financial-data-reviewer, qa-verifier) |
| Gate B | ARC-01 pre-check GO WITH CONDITIONS (C1-C9, met); DIFF REVIEW GO WITH CONDITIONS: G1 (two additions to contract v3: an inception after the NAV date FAILs with a return and WARNs without; a print-only WARN for published values the rule clears) accepted by MOD-03; G2 (base and head unchanged) checked; G3 (no October bake before this merge; OPS-02 merges main and uses `--nav-date 2026-11-02 --nav-date-direct 2026-10-30`; OPS-02 fixes tools/README.md line ~159) and G4 (the owner answers the mid-point "*" on three cleared JioBlackRock r1y values before the October refresh merges) carried to TASK-021 |
| Gate C | ARC-01 ran `npm test` (6 of 6 files, 968 checks) and `verify_page` (unchanged) on the head; rehearsal mf-chain-sep 14 records / 28 fields, mf-chain-aug 143 / 211, direct-perf 0 (per the PR body) |
| Gate D | merged by MOD-03 with `--match-head-commit 95d4739`; push run 44303328861 success; live 7 of 7 = `site/`; local `main` advanced (14.4 E, files written from their blobs) |
| Gate E | internal tool change, accepted by MOD-03 on evidence (D87); the client-facing effect is accepted with the October refresh |
| Rollback | `git revert -m 1 44590d4316ade5a82fb77aeec2bdca78f6d2125e` in a PR (no data to restore) |

### PR #52 - the October 2026 analytics run (19-Nov-2026)

| Field | Value |
|---|---|
| Task / decisions | TASK-021 part A, TASK-024; D96, D100 |
| Chat and worktree | OPS-02; `.claude/worktrees/investment-proposal-dashboard-c68580` |
| Branch / base / head / merge | `data/2026-10-analytics` / `04d0fb2` / `4c4a36c` / `15129cb` |
| Gate B | ARC-01 pre-check and DIFF REVIEW GO WITH CONDITIONS: only MASTER (8 names), the three analytics stores, DATA_DATES.analytics and 8 `var IRR` keys changed; ARC-01 re-ran verify_page and npm test (968) on the head |
| Gate C | rename, merge_analytics, fill_variant_analytics, rekey_sif_analytics each equal to the rehearsal; financial-data-reviewer PASS; browser checks 5 of 5 (screen, Excel 13 sheets, PowerPoint 23 slides) per OPS-02 |
| Gate D | the owner's "Yes, publish" (19-Nov-2026) after MOD-03 named the 84 residual-stale records and the 17 Zerodha funds; merged with `--match-head-commit 4c4a36c`; push run 44470666872 success; live 7 of 7 = `site/`; local `main` advanced (14.4 E) |
| Gate E | client-facing: accepted by the owner before the merge |
| Follow-ups | C52 (Zerodha alias), C53 (Kotak Corporate Bond equity entry); a stray extract folder that ARC-01 wrote outside the repository was removed by MOD-03 |
| Rollback | `git revert -m 1 15129cb49116565760843b521c6c194c54801f80`, or restore `backups/2026-11-18_pre-2026-10-analytics/` |

### PR #54 - the "October 2026" Reckoner run (19-Nov-2026)

| Field | Value |
|---|---|
| Task / decisions | TASK-020, TASK-029; D98, D101, D102, D103, D104, D105 |
| Chat and worktree | OPS-02; `.claude/worktrees/investment-proposal-dashboard-c68580` |
| Branch / base / head / merge | `data/2026-09-5` / `8178fd3` / `517bcc3` / `430e53f` |
| Gate B | ARC-01 pre-check STOP (no current contract), re-check of v2 GO WITH CONDITIONS, contract v2.1; DIFF REVIEW GO WITH CONDITIONS, no BLOCKER or MAJOR (a first attempt stalled after 600 s and was re-run; the stalled run's temp extracts were removed by MOD-03). Minor notes: SISOP's exit load shows the PMS row's text; stored MASTER values under the overlay (C56, C57); an existing Crescita si above 1 (not written by this PR) |
| Approved within D105 by MOD-03 | null list 58 (50 + 4 mid-points of the two new records + Julius Baer and Phillip once re-pointed); Phillip Conservative Credit from the slide-76 CCP Growth table; one restore from the backup and re-run |
| Gate C | npm test 979 (7 files) and verify_page reproduced by ARC-01 on the head; financial-data-reviewer PASS on the final state; browser 5 of 5 incl. Excel and PowerPoint (21 slides) per OPS-02 |
| Gate D | the owner's "Yes, publish" (19-Nov-2026) after MOD-03's summary; merged with `--match-head-commit 517bcc3`; push run 44483073883 success; live 7 of 7 = `site/`; local `main` advanced (14.4 E; one file was briefly locked by OneDrive and written on retry) |
| Gate E | client-facing: accepted by the owner before the merge |
| Open for the owner | C59 (Live Output grand total leaves out "*" figures), Phillip's SI basis, Neo net figures, Karma Capital Wealth Builder AUM, the Prism name (C6), the Negen name, C41 (static benchmark rows) |
| Rollback | `git revert -m 1 430e53f37dbb72e53fc0e560e1b93d1ae2d171df`, or restore `backups/2026-11-19_pre-2026-09-5-reckoner/` |

### PR #57 - the October 2026 MF cycle (19-Nov-2026)

| Field | Value |
|---|---|
| Task / decisions | TASK-021 part B, TASK-023; D80, D94, D96, D99, D103, D106 |
| Branch / base / head / merge | `data/2026-10` / `5053b55` / `3bb56ab` / `ca8b519` |
| Gate B | ARC-01 pre-check and DIFF REVIEW GO WITH CONDITIONS. Only DIRECT_PERF, MASTER, MF_BENCHMARK_PERF and DATA_DATES.performance changed in content (the analytics stores re-serialised, equal content); SIF sibling `var SIF` and its date; other siblings byte-identical; +6 MASTER records (5 D106 hand-adds, Lakshya Overnight); clears 28 fields on 14 records; the 37 PMS/AIF stored changes verified as no runtime change. Not in the first summary and put to the owner before the merge: 9 SIF exit-load changes (from the 2-Nov SIF monitor), 2 MF expense changes, 37 fund-manager changes |
| Gate C | ARC-01 re-ran verify_page and npm test (979) on the head; financial-data-reviewer PASS WITH NOTES (an independent replay reproduced all 2,071 refreshed records and 1,702 Direct entries); browser 8 of 8 per OPS-02 |
| Gate D | the owner's "Yes, publish" (19-Nov-2026), given again after the extra changes were named; merged with `--match-head-commit 3bb56ab`; push run 44527224542 success; live 7 of 7 = `site/`; local `main` advanced (14.4 E) |
| Follow-ups (docs) | the update log step 8 must list the 9 SIF exit-load changes; "the bake does not write exit_load" is wrong (the parser merges a non-empty [Exit Load] cell; Helios gained a double space); the UTI si value label; the KNOWN_ISSUES item 8 heading; C67 (average maturity shown as a percent on the Performance Sheet) |
| Rollback | `git revert -m 1 ca8b519f530e51f952dcfdbf2c518e025955f4d3`, or restore `backups/2026-11-19_pre-2026-10-mf/` |
