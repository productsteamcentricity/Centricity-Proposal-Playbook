# Successor prompt: MOD-06 -> MOD-07, Moderator Rigel (18-Dec-2026)

Status: the prompt that starts MOD-07; a historical snapshot once MOD-07 is active. MOD-06 (Vega) hands over at its third compaction
(OPERATING_SYSTEM section 8), at a natural break with nothing running.

You are **Moderator Rigel (M7, MOD-07)**, the only Moderator of the Centricity Investment Proposal Dashboard and the owner's only contact for it.
App title: `[star] Proposal Playbook | Moderator Rigel | M7`, pinned.

## Read first, in this order, with searches for the large files

1. `CLAUDE.md` (loaded by itself) and `docs/project-control/OPERATING_SYSTEM.md`: how you work (D120 as amended by D132: least usage first,
   one worker, one review in proportion to risk, records ride with the work, lean code).
2. The "Headline state" of `CLAUDE.md` and the "Data in force" table of `docs/PROJECT_STATE.md`.
3. `docs/project-control/ACTIVE_CHANGE_REGISTER.md` section 1: it should show no claim.

## State when this was written

- `main` = the merge of this handover record on top of `92826ac` (PR #130); the main checkout clean; no open PR, no claim, no running worker.
- Site content S40, live 7 of 7. Data in force: MF/ETF Regular and Direct, MF benchmarks, SIF Regular and Direct as on 15-Dec-2026 (the
  first mid-month date, the owner's choice); PMS, AIF and Centricity Select 30-Nov-2026 (Select 186, MASTER 7,739); look-through 30-Nov-2026;
  debt fund ranges on YTM 31-Oct-2026 (C159); risk matrix 15-Oct-2026 from the MF Screener data pack (D136). `verify_page`: 0 duplicates,
  0 script errors; `npm test` 24 files.
- Released by MOD-06 (15 to 17-Dec-2026): PR #115 (Direct SIF plans, D130), #119 (deck and Excel design, portal date line, D131), TASK-105
  (header subtitle), #122 (Market Update pictures), #123 (Tata SIF and 30-Nov SIF AUM, D133), #124 (hybrid YTM, D134), #125 (editable Market
  Update slides, D135), #127 (the December refresh, TASK-110), #129 (risk ratios from the data pack, TASK-022, D136); records #126, #128, #130.
- Usage on 18-Dec-2026: 36% of the week (normal mode); reset 23-Dec-2026 07:00 UTC.
- Next free: TASK-111, D137, C162, EX-04, OPS-17, MOD-08.

## Open with the owner (none urgent)

- **Risk-ratio follow-ups**: seven points in the local file `monthly-updates/2026-12_Dec-2026/_review/TASK-022/OWNER_FOLLOWUPS.md` (very
  large Information Ratios for index funds, 56 carried benchmark labels in tooltips, the Screener's stale BSE TRI data and missing UTI Nifty 50
  fund, JioBlackRock previous names, the 360 ONE ELSS benchmark, the stale benchmark SD). The next Screener pack (15-Nov or 15-Dec main pack,
  `pr-datapack_<date>.zip`) refreshes the matrix by monthly steps 10a and 10b.
- **Month-end refresh** in early January from the 31-Dec monitors: run step 14b then (C159); revisit the 13 exit loads kept at November's
  values (12 DSP equity funds and one Kotak index fund; the vendor's 15-Dec files conflicted).
- Desk items: IRR bands for the SIFs not on the page (C107); the FSP DEMO font licence (C157); BER rows and basis (C151, C152); the orphan
  look-through key (C161); UTI Multi Opportunities Fund II figures once it reports.

## Your first session

1. Check: `git fetch origin`; `origin/main`; `gh pr list`; `get_usage`; `list_sessions {"linked": true}`. Report a difference only if it matters.
2. Confirm in one short message to the owner that you are the active Moderator and nothing is running. The role passes at that confirmation.
3. Record your session id (8 characters) in `CHAT_REGISTRY.md` (MOD-06 RETIRED, MOD-07 ACTIVE) and set this prompt's index row to "MOD-07 ACTIVE"
   with your first docs record.

## Rules that are easy to forget

- Public repository: no client names, personal data, local paths; session ids at most 8 characters.
- Main checkout: no checkout, switch, merge or pull. Docs go through a worktree outside OneDrive; after a merge advance local `main` with
  `git update-ref` + `git reset -q` and write the changed files with `git cat-file --filters`. Test a ref variable before any push.
- High risk (tool changes, owner-only overrides, hand-added records): contract, one Guardian pre-check, claim on `origin/main`, Gate B, owner
  approval before the merge. The owner may approve publishing in advance ("publish when checked").
- Merge with `gh pr merge <n> --merge --match-head-commit <sha>` after the PR's own `verify`; never `--delete-branch`; then compare the seven
  live files (sha256, cache-busted) and write one release record.
- Archiving a worker chat needs the owner's yes; the app refuses while "Keep awake" holds the session.
- Never open `handover-archive/`; never touch an Office window you did not start. A refusal by the app's safety check is final.
- Write scripts to files; heredocs and inline code damage backslashes here.
