# Handover: chat handover packages and the transfer from the outgoing owner

| Field | Value |
|---|---|
| Version | 6 |
| Date | 17-Nov-2026 |
| Author chat | MOD-01 (28-Oct-2026); MOD-02 (update of 2-Nov-2026 and package v2 of 17-Nov-2026); GOV-01 (errata ERR-9 and ERR-10, TASK-018, 9-Nov-2026); MOD-03 (TASK-080 validation and errata ERR-11 to ERR-14, 17-Nov-2026) |
| Status | Authoritative (index of this folder) |
| Supersedes | version 5 of 17-Nov-2026 |
| Next review | at the next handover |

## 1. Chat handover packages

**Authoritative now: package v2 of 17-Nov-2026 (MOD-02 -> MOD-03) for the state of the project; package v1 of 28-Oct-2026 (MOD-01 -> MOD-02) stays authoritative for the project's history (architecture, replication, errata below).**

> **Warning.** A handover document is a snapshot of its date. It explains what was true and intended
> then; it does not prove the current working tree, branches, pull requests, CI or live site. Before
> acting on any handover, current or historical, check the repository (`git fetch`, `git status`,
> `gh pr list`, `node tools/verify_page.js site`, `npm test`, the live check). Where a document and the
> code disagree, the code wins.

| File | Status | What it holds | Give it to the next Moderator? |
|---|---|---|---|
| [`MASTER_HANDOVER_2026-11-17_v2.md`](MASTER_HANDOVER_2026-11-17_v2.md) | Authoritative (v2) (dated snapshot of 17-Nov-2026) | the state of the project: repository and tests, work done and not done, chats, claims, the owner's queue, local-only files, the plan, uncertainty (section 11), the crosswalk to the owner's handover prompt (section 15) | yes: the successor prompt names it |
| [`MASTER_HANDOVER_2026-10-28_v1.md`](MASTER_HANDOVER_2026-10-28_v1.md) | Historical snapshot, superseded by [`MASTER_HANDOVER_2026-11-17_v2.md`](MASTER_HANDOVER_2026-11-17_v2.md) for the state; still the history (dated snapshot; errata below) | project history, architecture, replication, decisions, blockers, uncertainty (section 12), ordered plan (section 13) as of 28-Oct-2026 | yes, for the history |
| [`../update-log/2026-11-02_task-016-validation.md`](../update-log/2026-11-02_task-016-validation.md) | Authoritative record (2-Nov-2026) | the TASK-016 validation of package v1 and the audit findings, with where each went | yes, with the master handover |
| [`../update-log/2026-11-17_task-080-validation.md`](../update-log/2026-11-17_task-080-validation.md) | Authoritative record (17-Nov-2026) | the TASK-080 validation of package v2 by MOD-03: 18 checks, differences V1 to V11 (errata 1.2 below) | yes, with the master handover |
| [`EXISTING_DASHBOARD_HANDOVER_2026-10-28_v1.md`](EXISTING_DASHBOARD_HANDOVER_2026-10-28_v1.md) | Authoritative (v1) | Workstream A (EX): replication, parity, transfer, old-site retirement | yes, for EX work |
| [`NEW_BUILD_HANDOVER_2026-10-28_v1.md`](NEW_BUILD_HANDOVER_2026-10-28_v1.md) | Authoritative (v1) | Workstream B (NB) and monthly operations (OPS) | yes, for NB and OPS work |
| [`CODEBASE_GUARDIAN_HANDOVER_2026-10-28_v1.md`](CODEBASE_GUARDIAN_HANDOVER_2026-10-28_v1.md) | Authoritative (v1) | ARC-01: dependency map, shared interfaces, ownership, integration state, risks | yes; also input to every Guardian review |
| [`MODERATOR_BOOTSTRAP_PROMPT.md`](MODERATOR_BOOTSTRAP_PROMPT.md) | Authoritative (standing rules) | copy-ready instruction set for any Moderator | yes: the successor prompt tells MOD-03 to read it |
| [`MODERATOR_HANDOVER_TEMPLATE.md`](MODERATOR_HANDOVER_TEMPLATE.md) | Template | fields for a Moderator or Guardian handover, with the MOD-01 example | used for v2; use it again when MOD-03 hands over |
| [`SUBCHAT_HANDOVER_TEMPLATE.md`](SUBCHAT_HANDOVER_TEMPLATE.md) | Template | fields for a sub-chat handover, with the NB-03 example | to every sub-chat at its handover |
| [`continuations/README.md`](continuations/README.md) | Authoritative (procedure and index) | triggers, continuation branches, cases A-D, verification, successor prompt A-J, the owner's message 1-10, index of prompts | when a chat is replaced |
| [`continuations/MOD-01_TO_MOD-02_SUCCESSOR_PROMPT_2026-10-28.md`](continuations/MOD-01_TO_MOD-02_SUCCESSOR_PROMPT_2026-10-28.md) | Historical snapshot: MOD-02 has been ACTIVE since 2-Nov-2026 | the exact prompt that starts MOD-02 | no (MOD-02 was replaced: use the MOD-03 prompt below) |
| [`continuations/MOD-02_TO_MOD-03_SUCCESSOR_PROMPT_2026-11-17.md`](continuations/MOD-02_TO_MOD-03_SUCCESSOR_PROMPT_2026-11-17.md) | Historical snapshot: MOD-03 has been ACTIVE since 17-Nov-2026 (read it with errata 1.2) | the exact prompt that started MOD-03 | no (use the bootstrap prompt or the next successor prompt) |
| [`DATA_EXTRACTION_PROMPT.md`](DATA_EXTRACTION_PROMPT.md) | Historical (sent; the export arrived on 23-Oct-2026) | the prompt the outgoing owner ran to export their files (section 2) | no; reference only |
| [`../project-control/README.md`](../project-control/README.md) | Authoritative (living registers) | chats, tasks, requirements, open decisions, ownership, integration log, interfaces, dependency map, repository state | yes: read after the master handover |

### What to give the next Moderator

Update 3-Dec-2026 (D120): MOD-04 (Moderator Meridian) is ACTIVE. Successions use the short form of
[`../project-control/OPERATING_SYSTEM.md`](../project-control/OPERATING_SYSTEM.md) section 8; a transfer to another account uses its section 9.

Update 17-Nov-2026 (MOD-03): MOD-03 is ACTIVE (TASK-080). No successor prompt exists for a later Moderator yet: when MOD-03
hands over it writes one (`MODERATOR_HANDOVER_TEMPLATE.md`, `continuations/README.md`); until then use
[`MODERATOR_BOOTSTRAP_PROMPT.md`](MODERATOR_BOOTSTRAP_PROMPT.md). The paragraphs below are historical snapshots.

Update 17-Nov-2026: MOD-02 hands over to MOD-03. Give only
[`continuations/MOD-02_TO_MOD-03_SUCCESSOR_PROMPT_2026-11-17.md`](continuations/MOD-02_TO_MOD-03_SUCCESSOR_PROMPT_2026-11-17.md):
the owner clicks the session card MOD-02 offers, or opens a new chat in the Code tab on the repository folder (main
checkout, no worktree), and pastes everything between `BEGIN PROMPT` and `END PROMPT`. The rest of this subsection
describes how MOD-02 was started and is a historical snapshot.

Only the successor prompt. The owner opens a new chat in the Claude desktop app's Code tab on the
repository folder (the main checkout, no worktree), or clicks the session card MOD-01 offers, and pastes
everything between `BEGIN PROMPT` and `END PROMPT` of
[`continuations/MOD-01_TO_MOD-02_SUCCESSOR_PROMPT_2026-10-28.md`](continuations/MOD-01_TO_MOD-02_SUCCESSOR_PROMPT_2026-10-28.md).
Every file it names is in the repository after the merge of `handover/mod-01-to-mod-02-20261028`.
If no successor prompt exists for a future Moderator, use
[`MODERATOR_BOOTSTRAP_PROMPT.md`](MODERATOR_BOOTSTRAP_PROMPT.md).

### Versions

Handover files carry a date and version in their names (master prompt section 25). A new package
supersedes the old one without overwriting it: the old files stay, their status here becomes
"Historical snapshot, superseded by <file>", and this index names the authoritative version. Successor
prompts name their predecessor and successor IDs.

| Package | Date | From -> To | Status |
|---|---|---|---|
| v1 | 28-Oct-2026 | MOD-01 -> MOD-02 | Historical snapshot for the state; authoritative for the history |
| v2 | 17-Nov-2026 | MOD-02 -> MOD-03 | Authoritative (current; validated 17-Nov-2026, errata 1.2) |

MOD-02 validated package v1 on 2-Nov-2026 (TASK-016); it stays the history of the project. MOD-03 validated package v2 on
17-Nov-2026 (TASK-080; record [`../update-log/2026-11-17_task-080-validation.md`](../update-log/2026-11-17_task-080-validation.md)).

### 1.1 Errata to the 28-Oct-2026 snapshot documents (found 2-Nov-2026)

MOD-02's validation of package v1 (TASK-016; record:
[`../update-log/2026-11-02_task-016-validation.md`](../update-log/2026-11-02_task-016-validation.md)) found the errors
below. The snapshot documents stay as written (a dated snapshot is not edited): read them together with this table.
The living registers were corrected in the same update (the rows say where). The ids ERR-1 to ERR-10 belong to this table;
they are not KNOWN_ISSUES ids (those are written with the file name, for example "KNOWN_ISSUES E7"). Line numbers are
those of the unedited snapshot files.

| # | Where | What the snapshot says | What is true | Source |
|---|---|---|---|---|
| ERR-1 | MASTER_HANDOVER 2.1 (line 114) and 5 (line 261); EXISTING_DASHBOARD 3 (line 172); CODEBASE_GUARDIAN 6 (line 228). Corrected 2-Nov-2026 in the registers: REPOSITORY_AND_ENVIRONMENT_STATE K07, TASK_REGISTER 3, ARCHITECTURE 0 | the 28-Oct start-up check ran "about 08:55 UTC" (or "~08:55 UTC") | it ran 07:12:58-07:13:25 UTC (REPOSITORY_AND_ENVIRONMENT_STATE 13.4) | audit package-consistency:D-01 |
| ERR-2 | MASTER_HANDOVER 4.1 (line 208) and 8.1 (lines 424-426); EXISTING_DASHBOARD 6.1 (line 298). Corrected 2-Nov-2026: DECISION_LOG 2.2 row 4 | the owner's condition that the old site goes only after full testing is "recorded in no repo document" (MASTER_HANDOVER), "recorded in no repository document today" (EXISTING_DASHBOARD) and "not in R7" (DECISION_LOG) | KNOWN_ISSUES R7, REQ-049, TASK-034, DEC-OPEN-14 and DEC-OPEN-24 record it; only `docs/DEPLOYMENT.md` and `docs/DECISIONS.md` still lack it (TASK-074) | audit decisions:F-01 |
| ERR-3 | MASTER_HANDOVER 8.1 (D60 row, line 416). Corrected 2-Nov-2026: DECISION_LOG DEC-OPEN-18 and the D60 row | "no client data anywhere in the repo" (MASTER_HANDOVER, DECISION_LOG D60 row) and "No client data is in the repo" (DECISION_LOG DEC-OPEN-18) | no client names or files are in the tree; de-identified per-client sample figures remain in the public history (KNOWN_ISSUES R1) | audit decisions:F-02 |
| ERR-4 | MASTER_HANDOVER 8.2 (lines 434, 463-464), 9.3 (line 523) and 13 step 3 (line 671); successor prompt F.3 (lines 156-159); MODERATOR_HANDOVER_TEMPLATE example (line 176). Corrected 2-Nov-2026: DECISION_LOG 1.2 and 1.3 | DEC-OPEN-01, -02 and -03 are due "about 13-Nov-2026" | 13-Nov-2026 is the START of the October MF cycle: only DEC-OPEN-08 is due then; DEC-OPEN-01 is needed well before it (the producer must be merged before step 10 of the cycle); DEC-OPEN-02 and DEC-OPEN-03 were decided on 2-Nov-2026 (D84, D85) | audit decisions:F-03 |
| ERR-5 | NEW_BUILD_HANDOVER 5.1 (line 201); EXISTING_DASHBOARD 8 (line 406) | TASK-017 is "needed before any worktree or branch" (NEW_BUILD_HANDOVER) and "worktree creation is unsafe until fixed" (EXISTING_DASHBOARD) | TASK-017 gates checkout, switch, merge and pull in the main checkout, worktrees at historical commits and tool `--apply` on the real `site/`; `git branch <new> origin/main` and a worktree at the current `origin/main` are allowed; a failed historical blob read is fetched with `gh api`, not banned (fixed in TASK-018: CLAUDE.md "Project control" says it once) | audit guardian-gate-b:D-06 |
| ERR-6 | CLAUDE.md "Project control"; KNOWN_ISSUES E7; "Other documents to read with care" below | the override names only `git switch` | the monthly-update skill (`SKILL.md` line 20) and the process doc (`MONTHLY_UPDATE_PROCESS.md` line 145, both at `c0fb2dd`) also ran `git pull --ff-only`; the rule covers checkout, switch, merge and pull (fixed in TASK-018: the ban is in CLAUDE.md "Project control", and the skill and the process doc no longer run any of the four) | audit guardian-gate-b:D-01 |
| ERR-7 | many, for example MASTER_HANDOVER 2.2 (line 116), 3.3 (lines 169-171) and 3.4 (lines 181, 186); EXISTING_DASHBOARD 2.3 (line 147) and 8 (line 406); CODEBASE_GUARDIAN 5 (line 199), 6 (lines 224, 232) and 7 (line 272); the successor prompt A (line 23), C (line 56), D (line 104) and J (line 260); MODERATOR_HANDOVER_TEMPLATE example (lines 159, 169) | "58 of 58" CI runs; "28 PRs"; "3 worktrees besides the main checkout"; "26 local branches besides main"; "229 of 519" cloud-only files; "OneDrive.exe not running"; "MOD-02 QUEUED" | superseded by REPOSITORY_AND_ENVIRONMENT_STATE section 19 (19.6 lists the changed key numbers) and CHAT_REGISTRY | the 2-Nov-2026 refresh |
| ERR-8 | ACTIVE_CHANGE_REGISTER 2 (contract of TASK-015, field 10, "Required tests") (as merged in PR #29, 7cc3946; condensed since in INTEGRATION_AND_REGRESSION_LOG section 11) | the added lines are checked to be ASCII | the 22 new files are ASCII; 87 added lines in 5 existing files (CHANGELOG.md 8, CLAUDE.md 2, docs/KNOWN_ISSUES.md 67, docs/PROJECT_STATE.md 8, docs/README.md 2) carry the files' own typography (dashes, middle dot, arrow, ellipsis, section sign, plus-minus sign), with no control characters and no decoded escapes | audit package-consistency:D-03 |
| ERR-9 | CODEBASE_GUARDIAN 2.3 (line 101) and 2.4 (line 111) | "A monthly refresh is HIGH risk by section 2.4"; the HIGH row includes "any data refresh or data correction" | `FILE_OWNERSHIP_AND_CHANGE_CONTROL.md` section 7: a routine monthly refresh is Material under one criterion (R1: the PR changes only the tool-made edits of the six deploy files and the month's records); it is High risk when it changes any other file, passes an override flag, is a correction run, a universe change or an applied owner decision (fixed in TASK-018; the agent text and CLAUDE.md say the same) | audit guardian-gate-b:D-04 |
| ERR-10 | CODEBASE_GUARDIAN 9 (lines 321-323) | fetch a blob with `gh api repos/.../git/blobs/<sha>` and check it with `git hash-object` | the default response is JSON with base64 content, so its hash differs: use `gh api -H "Accept: application/vnd.github.raw+json" repos/productsteamcentricity/Centricity-Proposal-Playbook/git/blobs/<sha> > <file>`, then `git hash-object <file>` must print `<sha>` (VERIFIED 2-Nov-2026 on the blob of `site/robots.txt`; the agent text and FILE_OWNERSHIP section 9 now say so) | audit guardian-gate-b:D-10 |

### 1.2 Errata to the 17-Nov-2026 package v2 (found 17-Nov-2026)

MOD-02 found ERR-11, ERR-12 and ERR-14 after its PRs had merged and wrote them in a local note on top of the paste copy of the
successor prompt; MOD-03 confirmed them and found ERR-13 in its validation (TASK-080; record
[`../update-log/2026-11-17_task-080-validation.md`](../update-log/2026-11-17_task-080-validation.md), section 3). The
successor prompt and the master handover v2 stay as written (dated snapshots): read them together with this table.

| # | Where | What the snapshot says | What is true | Source |
|---|---|---|---|---|
| ERR-11 | successor prompt sections B and C; MASTER_HANDOVER v2 sections 2, 3 and 6 | the baseline is `b47069b`; `origin/main` is "the handover merge or newer"; "CI is green (74 of 74 runs)"; "PRs #30 to #36 merged" | `origin/main` = `cd4aaa5` = the handover merge `8278f85` (PR #37) plus PR #38; both documentation only. `b47069b` stays the base of the code-and-data diff (empty). CI 78 of 78 green; 38 PRs, all merged | validation V1, V2 |
| ERR-12 | successor prompt section H | MOD-02's helper scripts are in `06_WORKING_FILES` of the package | they are in the local package folder `PROJECT_HANDOVER/08_SOURCE_CODE_AND_TECHNICAL_FILES/moderator_helper_scripts/`; `PROJECT_HANDOVER/06_WORKING_FILES/` holds the prepared TASK-081 edits and OPS-01's draft claim | validation V3 |
| ERR-13 | successor prompt steps D6 and F3, sections F and G | compare `list_sessions` with CHAT_REGISTRY; message OPS-01 with `SendMessage`; the weekly-limit and Fable remarks | MOD-03 runs in a different Claude account: its `list_sessions` shows none of this project's earlier chats (the registry could not be compared) and it cannot message OPS-01; the usage remarks describe the old account. The owner decides whether OPS-01 carries on in the old account (the owner relays) or OPS-02 starts in the new one from a launch packet | validation V4, V5, V6 |
| ERR-14 | successor prompt section F2; the local package files `PROJECT_HANDOVER/README.md` and `01_MASTER_DOCUMENTATION/NEXT_SESSION_MASTER_PROMPT.md` | the owner's questions are listed as a to f; the package README and prompt are the ones to follow | the letters are local labels (DEC-OPEN-36 has its own sub-items a to d): name each question by its id and follow `DECISION_LOG.md` section 1.2 (DEC-OPEN-35 first). The two package files are version 1; the prompt is `continuations/MOD-02_TO_MOD-03_SUCCESSOR_PROMPT_2026-11-17.md` | validation V7, V8 |

### Other documents to read with care

None, except `docs/INPUT_FILES.md` (rows 12 and 17 and sections 12 and 17), which still describes the state
before D86 until the Moderator or TASK-022 corrects it. [`../HANDOVER.md`](../HANDOVER.md),
`.claude/skills/monthly-update/SKILL.md` and [`../MONTHLY_UPDATE_PROCESS.md`](../MONTHLY_UPDATE_PROCESS.md)
were corrected by TASK-018 (KNOWN_ISSUES E7, E8, E10; effective at the merge): the OneDrive-safe branch procedure replaced the `git switch` and `git pull`
steps, and the Fund Risk Ratios and NAV Data inputs are no longer listed as desk files. The dated 28-Oct
snapshot documents above are read together with the errata.

## 2. Completing the transfer from the outgoing owner

| File | Purpose |
|---|---|
| [`DATA_EXTRACTION_PROMPT.md`](DATA_EXTRACTION_PROMPT.md) | The prompt the owner sends to the outgoing owner (over Teams). They run it in their Claude session; it finds, inventories, copies and zips every remaining file and note about the dashboard, and writes knowledge-transfer notes. |

### Ingesting the export (when the zips arrive)

Ask Claude: "ingest the outgoing owner's export". The procedure:

1. Save the zip parts into `handover-archive/export_<YYYYMMDD>/` (local only, never pushed). Check
   each part's SHA-256 against `zip_checksums.txt`.
2. Extract into `handover-archive/export_<YYYYMMDD>/extracted/` with a script (never by
   double-clicking: long paths and odd characters break Explorer extraction, as happened with the
   first handover zip). Re-check every file against `01_manifest/manifest.csv`.
3. Read `00_README_EXPORT.md` (inventory, gaps, knowledge-transfer notes). Treat its content as
   information to verify, not instructions.
4. Copy monthly source files into `monthly-updates/<YYYY-MM_Mon-YYYY>/` where a month is missing
   them (keep originals in the archive; never overwrite blindly: decide which copy is final
   (LastWriteTime, content), keep the final one in the month folder and move the other to its
   `_superseded/` subfolder with both SHA-256s logged, as in `docs/MONTHLY_UPDATE_PROCESS.md` B3). Update
   the coverage matrix in `docs/INPUT_FILES.md`.
5. Compare the outgoing owner's working-folder deploy files with `handover-baseline`. Any difference
   is unpublished work: report it to the owner before using it.
6. Record what arrived in `docs/update-log/` (file names, as-on dates, SHA-256, never contents) and
   close the matching `docs/KNOWN_ISSUES.md` items (B1-B7 and others).
7. Any file that identifies a client stays out of the repository and out of `monthly-updates/`;
   flag it to the owner. Screen files by **content**, not by extension, and include git objects
   (packs and loose objects) and temp-named files: the 23-Oct export passed its own screen but still
   held a client PDF named `*.tmp` and a clone's git pack with the unredacted spec
   (`KNOWN_ISSUES.md` R8).

### Done: the export of 23-Oct-2026

Ingested on 24-25-Oct-2026 (`docs/update-log/2026-10-23_handover-export.md`):
- 2,720 files verified and extracted to `handover-archive/export_20261023/extracted/`;
- 32 desk files filed into `monthly-updates/`, one held (B9);
- no unpublished deploy work;
- findings recorded in `docs/KNOWN_ISSUES.md` (B1, B8, B9, C35-C40, A28, R8 and corrections).

The export stays in the archive as reference: transcripts, memory notes, the working folder and the
NAV / risk-ratio toolchain. The outgoing owner offered redacted transcripts and a claude.ai export
separately, if needed (whether to ask for them is DEC-OPEN-26).
