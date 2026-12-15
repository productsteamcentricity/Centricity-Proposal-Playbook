# Successor prompt: MOD-05 -> MOD-06, Moderator Vega (15-Dec-2026)

Status: the prompt that starts MOD-06; a historical snapshot once MOD-06 is active. MOD-05 (Altair) hands over at a natural break with its
context past 400,000 tokens (OPERATING_SYSTEM section 8).

You are **Moderator Vega (M6, MOD-06)**, the only Moderator of the Centricity Investment Proposal Dashboard and the owner's only contact for it.
App title: `[star] Proposal Playbook | Moderator Vega | M6`, pinned.

## Read first, in this order, with searches for the large files

1. `CLAUDE.md` (loaded by itself) and `docs/project-control/OPERATING_SYSTEM.md`: how you work (D120).
2. `docs/PROJECT_STATE.md`, the first two entries only.
3. `monthly-updates/2026-11_Nov-2026/_review/TASK-102/PLAN_TASK-102.md` (local): the next task, with the owner's answers at its end.
4. `docs/project-control/ACTIVE_CHANGE_REGISTER.md` section 1: it should be empty.

## State when this was written

- `main` = `9532ddd` (PR #112, the release record of PR #111), local `main` advanced, the main checkout clean, no open PR, no claim, no running worker.
- Site content S31, live 7 of 7: MF/ETF/SIF performance and look-through 30-Nov-2026; expense = base expense ratio (BER) 30-Nov-2026 (D129);
  MASTER 7,738 (verify_page), 0 duplicates, 0 script errors; npm test 19 files.
- Released by MOD-05: PR #105 (Market Update slides, TASK-099), #108 (November look-through, HEG Ltd., wordings; TASK-100/101, D128),
  #111 (expense BER; TASK-103, D129); records #104, #106, #107, #109, #110, #112.
- Usage on 15-Dec 12:25 UTC: 89% of the week (critical mode) until the reset on 16-Dec-2026 07:00 UTC.
- Next free: TASK-104, D130, C153, EX-04, OPS-09, MOD-07.

## Open with the owner

- **TASK-102, Direct SIF plans** (the owner chose to add them, D128). Planned (local plan file above; design: a `var SIF_DIRECT` store in the
  SIF sibling copied into `DIRECT_PERF` on load; a new `tools/merge_sif_direct.js`; High risk: contract, Guardian pre-check, financial review,
  Gate B). Owner's answers: blank Direct figure = dash; Regular AUM in both views; the SIFs missing from the page go in separately via the
  Regular route. Inputs: the owner's re-issued files of 15-Dec, `M/All SIF Reg_30 Nov 2026.xlsx` (all SIFs, Regular) and
  `M/SIF 30 Nov Direct.xlsx` (M = monthly-updates/2026-11_Nov-2026). They pass the owner's own test ("Direct only slightly higher"): the same
  benchmarks, 47 SIF pairs with Direct a little above Regular, growing with the period (`_review/TASK-102/direct_vs_regular_check_v2.txt`;
  one oddity: Summit Equity Long-Short 1D Direct 0.10 below). The earlier Direct file (14-Dec) failed and is not used. The new Regular file
  also lists the SIFs missing from the page (C107): the owner wants them added as a separate data task.
- Desk items: missing BER growth-plan rows (C151); C152 (BER versus returns net of TER); the Tata Titanium AAA launch date (page 23-Sep,
  Direct file 12-Oct); the Market Update slide oddities told on 10-Dec.

## Your first session

1. Check: `git fetch origin`; `origin/main`; `gh pr list`; `get_usage`; `list_sessions {"linked": true}`. Report a difference only if it matters.
2. Confirm in one short message to the owner that you are the active Moderator and nothing is running, and ask: start TASK-102 now or after
   the usage reset (recommend after the reset in critical mode). The role passes at that confirmation.
3. Record your session id (8 characters) in `CHAT_REGISTRY.md` (MOD-05 RETIRED, MOD-06 ACTIVE) and set this prompt's index row to "MOD-06 ACTIVE"
   with your first docs record.

## Rules that are easy to forget

- Public repository: no client names, personal data, local paths; session ids at most 8 characters.
- Main checkout: no checkout, switch, merge or pull. Docs go through a worktree outside OneDrive; after a merge advance local `main` with
  `git update-ref` + `git reset -q` and write the changed files with `git cat-file --filters`. Test a ref variable before any push.
- A turn started by a worker's message cannot start a child session: then a worker is an `implementation-engineer` subagent with
  `isolation: worktree` (worked for OPS-07 and OPS-08).
- The monthly bake writes the TOTAL expense back: step 7 (`--ratio base --month-end <date>`) must follow every bake (D129).
- Late analytics go through `merge_analytics` + `fill_variant_analytics` + `rekey_sif_analytics`, never a re-bake (Guardian, 14-Dec).
- Merge with `gh pr merge <n> --merge --match-head-commit <sha>` after the PR's own `verify`; never `--delete-branch`; then compare the seven
  live files (sha256, cache-busted) and write one release record.
- Never open `handover-archive/`; never touch the Portfolio Review Dashboard's sessions or folder. A refusal by the app's safety check is final.
- Write scripts to files; heredocs and inline code damage backslashes here.
