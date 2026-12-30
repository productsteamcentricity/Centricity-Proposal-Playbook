# Centricity Proposal Playbook — instructions for Claude Code

**What it is.** The Centricity Investment Proposal Dashboard: a static, build-less React page the
Products team uses to build investment proposals for HNI / UHNI / Family Office clients (pick from
~7,700 instruments, allocate a corpus, export a branded PowerPoint and Excel). All data is embedded
in the page. The owner (Centricity Products team, GitHub `productsteamcentricity`) is the product
owner; you handle the technical execution, git and GitHub, testing and documentation.

**First, every session:** read [`docs/PROJECT_STATE.md`](docs/PROJECT_STATE.md) (where things stand)
and skim [`docs/README.md`](docs/README.md) (doc map). For a monthly refresh the owner types
`/monthly-update <Month YYYY>`; if they ask in plain words instead, Read
`.claude/skills/monthly-update/SKILL.md` and follow it step by step. Verify facts against the code,
not against documents.

## Repository map (the workspace folder IS the git repo)

| Path | What | Git |
|---|---|---|
| `site/` | **The dashboard = the six-file deploy set**: `index.html` + `Centricity_ExtraSlides.js`, `Centricity_PMS_AIF_Terms.js`, `Centricity_June_Refresh.js`, `Centricity_IRR_Offshore.js`, `Centricity_SIF_Refresh.js`, + `Centricity_OnePagers.js` (the Reckoner's one-pagers, loaded on demand; D146) and `robots.txt`. Published to GitHub Pages. | tracked |
| `tools/`, `tools/lib/` | Monthly Node tools (dry-run by default) + `build_risk_matrix.py`; shared libraries | tracked |
| `docs/` | PRD, operating manual (trap catalogue), architecture, process, decisions, state, issues, update logs; `project-control/` (multi-chat registers) and `handover/` (handover packages, successor prompts) | tracked |
| `.claude/` | `agents/` (9 specialists incl. `integration-guardian`), `skills/` (`monthly-update`, `verify-dashboard`), `serve.js`, `launch.json` | tracked |
| `.github/workflows/pages.yml` | Parity gate on every PR, push to `main` and manual run; publishes `site/` from `main` | tracked |
| `monthly-updates/` | `00_INBOX/` (owner drops files) + one folder per data month | **local only** |
| `backups/`, `handover-archive/` | Pre-refresh snapshots; the handover zips as received | **local only** |

## Commands (from the repo root)

```bash
npm ci                                   # once per machine (xlsx 0.18.5 — must match the in-page SheetJS)
node tools/verify_page.js site           # true in-browser counts (npm run verify)
node .claude/serve.js                    # preview at http://127.0.0.1:8080/ (or preview_start "playbook")
node tools/<tool>.js …                   # dry-run; add --apply only after reading every gate
```
Three tools have no default target and need `--html site/index.html`: `merge_pms_performance.js`,
`pin_pms_alias.js`, `merge_reckoner.js`. Full tool index: [`tools/README.md`](tools/README.md).

## Rules that protect production (details: `docs/OPERATING_MANUAL.md` → Traps)

1. **A deploy is six files** plus `Centricity_OnePagers.js`. `index.html` alone silently reverts data. Sibling load order
   June → IRR/Offshore → SIF is load-bearing; siblings re-apply on every load, so data a sibling
   owns must be changed in the sibling (PRD §11.5).
2. **Never Read `site/index.html` whole** (12.8 MB, multi-MB lines). Use Grep `-o`/`-n`, Read with
   offset/limit, or Node `fs`. Never regex its data lines in PowerShell. Data blocks change only via
   `tools/lib/blocklib.js`. The file must end with `</body></html>`.
3. **Dry-run first, read the gates, back up** the six files to `backups/<date>_<tag>/` in the main checkout
   (an absolute path: a worktree keeps no `backups/`) before `--apply`.
4. **Scale:** MASTER returns/IRR/expense are decimals (0.12 = 12%); analytics weights are percent;
   MF and SIF Monitor returns are always percent → ÷100, never auto-detect.
5. **Report, never guess** ambiguous matches (renames, PMS pins, Reckoner names, uploads). Ask the owner.
6. **No fabricated data** in client-facing output (no holdings fallback, MLD unrated → "Unrated").
7. **Rename before bake** (`tools/rename_schemes.js` first, every month). The Monitor decides spellings.
8. **Single predicates:** `H.isHybridScheme`, `H.isEquitySIF`, `H.isSelfDescribingDebt`,
   `H.creditBucket`, `H.isDebtMutualFund`. Deliberate oddities stay (`Mutual Funds` plural, hand-animated nav scroll,
   12 unclassified legacy SIF rows, dead code kept for parity).
9. **Invariants:** 0 duplicate MASTER names; Centricity Select keys in MASTER = total; top-10 Direct
   Equity by market cap are "Large Cap"; `DATA_DATES.sif` is not "—".
10. **PowerPoint layout goes through the export's design system** (D82): no fixed rows per slide,
    row heights or note positions; check a change with `npm test` and a PowerPoint render
    (`tools/dev/render_pptx.ps1` + `check_pptx_bounds.js`; OPERATING_MANUAL → "The deck is laid out by measurement").

## How every change is made

1. Understand the request; read only the files it needs. Small change: the Moderator does it; otherwise one worker investigates,
   builds, tests and documents in one pass (OPERATING_SYSTEM sections 2, 4 and 11, D132: least usage first, lean code).
2. Branch from `main`: `data/<YYYY-MM>`, `feat/…`, `fix/…`, `docs/…`, `chore/…`; chat handovers use
   `handover/<from>-to-<to>-<YYYYMMDD>` and `continuation/<chat-id>-task-<id>-<YYYYMMDD>`.
3. Smallest coherent change; no unrelated refactors (log them in `docs/KNOWN_ISSUES.md`).
4. Verify in proportion: `node tools/verify_page.js site`, `npm test`, and the output checks the change needs.
5. Update docs in the same branch: `CHANGELOG.md`, `docs/PROJECT_STATE.md`, and whatever the change
   made stale (`docs/DECISIONS.md` for decisions, `docs/KNOWN_ISSUES.md`).
6. Stage files explicitly, `security-reviewer` check (for a Low-risk records PR: the Moderator's read of the
   full diff and a scripted scan), commit, push, `gh pr create`, wait for the
   `verify` check, merge with `gh pr merge <n> --merge --match-head-commit <sha>` (= publish; `<sha>` from
   `gh pr view <n> --json headRefOid -q .headRefOid`; no `--delete-branch` until the owner decides
   DEC-OPEN-22), confirm the 8 published files match `site/` (`release-manager`). Monthly refreshes
   auto-publish when every check passes (D61); Gate B, an `integration-guardian` DIFF REVIEW of the
   branch, is one of those checks, and a STOP verdict or an unmet condition counts as a failed check.
   Other changes: merge when verified unless the owner asked to review first or
   `docs/project-control/FILE_OWNERSHIP_AND_CHANGE_CONTROL.md` section 7 ("Owner approval before the
   merge") applies.

## Project control (several chats)

- One **Moderator** chat coordinates the project; who is active is in
  [`docs/project-control/CHAT_REGISTRY.md`](docs/project-control/CHAT_REGISTRY.md). The registers live in
  `docs/project-control/` (start at its README). How chats, models, reviews
  and usage are managed: [`docs/project-control/OPERATING_SYSTEM.md`](docs/project-control/OPERATING_SYSTEM.md) (D120; it wins over older,
  heavier process texts). Edit claimed files only after the Moderator has said "claim in force"; the row in
  `ACTIVE_CHANGE_REGISTER.md` (only the Moderator edits it) must be on `origin/main` first when two chats write at once, and always for a monthly refresh.
  One writer at a time for `site/index.html`, for each sibling and for `tools/lib/`.
- **Git in the main checkout.** It stays on `main`. No `git checkout`, `git switch`, `git merge` or
  `git pull` in the main checkout (the OneDrive folder) until TASK-017 has passed (`docs/PROJECT_STATE.md`
  records the pass), and again whenever OneDrive is not running or any `.git` file is cloud-only (check:
  the "OneDrive state" block in section 18 of
  `docs/project-control/REPOSITORY_AND_ENVIRONMENT_STATE.md`). 229 `.git` files were cloud-only on
  28-Oct-2026; on 25-Oct a `git checkout` failed with "mmap failed" and truncated tracked files
  (KNOWN_ISSUES R6).
- **Use instead** (`docs/project-control/REPOSITORY_AND_ENVIRONMENT_STATE.md` section 14.4):
  `git fetch origin`; `git branch <new> origin/main` (moves no file); `git worktree add` at the current
  `origin/main`; a commit of chosen files through a temporary index, then `git push origin <branch>`; after
  a merge, advance local `main` with `git update-ref` and `git reset -q` (14.4 E: the Moderator runs it; an
  operator only when `git status --porcelain` there is empty). A historical blob read that fails with
  `mmap failed`: fetch the blob with `gh api` (14.4 G) and do not retry. **Until TASK-017 has passed, also
  no** worktree at a historical commit and no tool `--apply` on the real `site/` (the one that will be
  committed; a rehearsal on temporary copies, `docs/TESTING.md` section 2.3, is not covered), so no
  `/monthly-update` run.
- **Worktrees.** Coding sub-chats, a monthly refresh included, work in their own worktree cut from the
  current `origin/main`. In it, `git switch -c <task-branch>` at the starting commit changes no file; never
  switch it to another existing branch. Sync with `git fetch origin`, then merge `origin/main` into the
  task branch (or `gh pr update-branch <n>`); never `git pull`, and no rebase after the first push. The
  main checkout is a fallback only when no worktree is possible (ask the Moderator: one coding chat at a
  time, `docs/project-control/FILE_OWNERSHIP_AND_CHANGE_CONTROL.md` section 2.2).
- High-risk changes get a change-impact contract and one `integration-guardian` pre-check of it before the
  claim; Material changes get a short plan in the ticket and no pre-check (D120). Both get a Gate B review of
  the diff before the merge (gates A-E: `docs/project-control/FILE_OWNERSHIP_AND_CHANGE_CONTROL.md`). A routine monthly refresh is Material with
  a standing contract (`docs/MONTHLY_UPDATE_PROCESS.md`): no per-run contract or pre-check, Gate B every
  run; what makes it routine is in section 7 of that file, and a refresh that fails the criterion is High
  risk.
- Hand over at the third compaction, or earlier at a natural break once a chat passes about 400,000 tokens
  (OPERATING_SYSTEM section 8; `docs/handover/continuations/README.md`). "Prepare a complete project handover": section 9. A new Moderator starts from
  `docs/handover/MODERATOR_BOOTSTRAP_PROMPT.md`.

## Hosting and repositories

- `origin` → https://github.com/productsteamcentricity/Centricity-Proposal-Playbook (public; D60).
- Live: https://productsteamcentricity.github.io/Centricity-Proposal-Playbook/ (Actions → Pages from `site/`).
- `upstream` → the outgoing owner's repo (read-only reference; push disabled). History was migrated
  with client names redacted (tag `handover-baseline` = upstream `72e1f1e`).

## Never

- Commit `.xlsx/.pptx/.zip`, anything under `monthly-updates/`, `backups/`, `handover-archive/`, or
  any secret. Put client names or investor data in any file.
- Run `git checkout`, `git switch`, `git merge` or `git pull` in the main checkout (when this lifts:
  "Project control").
- Force-push, rewrite published history, change repo settings/visibility, delete branches, worktrees, tags
  or the stash (so no `--delete-branch`), or bypass a failing check without the owner's explicit
  instruction. Two exceptions: a finished worker's own worktree, which the app removes when the Moderator
  archives it (D120, OPERATING_SYSTEM section 2); and a worktree you created in this task and remove in the same task with
  `git worktree remove` (never `--force` or `rm -rf`; if it fails, leave it and tell the Moderator), as
  `docs/TESTING.md` section 2.3 does for a rehearsal.
- Upgrade the CDN libraries or `xlsx` (pinned for parity), or "modernise"/restyle during data work.

## Headline state (update after every refresh; full detail in `docs/PROJECT_STATE.md`)

MF and ETF performance (Regular and Direct), benchmarks and SIF (Regular and Direct) as on **15-Dec-2026**, PMS and AIF **30-Nov-2026**, Centricity Select 186 (TASK-110, the December refresh, branch `data/2026-12`, not merged until Gate B; + UTI Multi Opportunities Fund II, the owner's range 15-20%; debt ranges stay on YTM 31-Oct, C159). Before it: MF 30-Nov-2026 (the November MF cycle, TASK-094, PR #92, live
4-Dec-2026; D124, D125; the small fixes, TASK-095, PR #94, live 4-Dec-2026); listed shares **30-Nov-2026** (TASK-085, PR #98, live 6-Dec-2026, D126); PR #97 (publish retry) and #99 (Quantum gold, Zerodha ETF) live 6-Dec-2026; PR #101 (D127: the three two-name share records settled, Hind Rectifiers, HEG Ltd. and JB Chemicals removed, Hirect and HEG Advanced Materials keep the ISINs) live 7-Dec-2026; PR #105 (TASK-099: the Market Update slides of the December deck, November data, 6 slides) live 10-Dec-2026; PR #108 (TASK-100 and TASK-101, D128: the November look-through, "HEG Ltd." added, the old Hind Rectifiers name carried, three wordings) live 14-Dec-2026, site content S30; PR #111 (TASK-103, D129: expense = base expense ratio for Regular and Direct, 30-Nov-2026) live 15-Dec-2026, site content S31; PR #115 (TASK-102, D130: Direct plans of the SIFs in the Regular/Direct switch, a `SIF_DIRECT` store in the SIF sibling, `tools/merge_sif_direct.js`, Direct SIF returns as on 30-Nov-2026, Titanium Equity/Hybrid/AAA then a dash in Direct; the Titanium dashes lifted by TASK-106) live 16-Dec-2026, site content S32; PR #119 (TASK-104, D131: deck logo in slide masters, cover line, 1.5 pt black table frame, centred figures, Excel analytics centred, the portal data-dates line) live 16-Dec-2026, site content S33; TASK-105 (the header subtitle whole at 1180 px) live at its merge, S34; PR #122 (TASK-109: the Market Update pictures from the desk's 15-Dec pager) S35, PR #123 (TASK-106, D133: Tata SIF figures, the 30-Nov SIF AUM) S36 and PR #124 (TASK-107, D134: hybrid YTM in the tables and the debt analytics) S37, all live 16-Dec-2026; TASK-108 (D135: the Market Update slides editable in the downloaded deck, `EXTRA_SLIDES.marketDeck`, pictures as the fallback) live at its merge, S38; MF look-through **30-Nov-2026** (TASK-100, branch `data/2026-11-2`, with TASK-101: "HEG Ltd." the graphite company C145, Hirect's prev_name C146, the Hybrid SIF sentence and the 1Y pill words C117/C118; until it is merged `main` shows 31-Oct-2026 and MASTER 7,737); PMS, AIF and Centricity Select **30-Nov-2026** with TASK-110 (before it 31-Oct-2026)
(`DATA_DATES.pms` "30th November 2026"; PMS/AIF look-through 31-Jul-2026); debt fund ranges from the category YTM of
**31-Oct-2026** by the D124 method (monthly step 14b); risk matrix **15-Dec-2026** from the PROVISIONAL MF Screener pack, shown again (TASK-113, D138: the owner-only `--accept-provisional-stock-prices`, only the stock-price rule failed; branch `data/2026-12-risk`, not merged until Gate B; before it 15-Oct-2026, TASK-022, D136, PR #129, withheld by TASK-111, D137); logo presets Centricity (default), OneDigital and Centricity Global Private Client (TASK-114, D139, PR #138, live 18-Dec-2026, S44; a gold accent kept on every surface; the three at one size, D140, PR #141, live 21-Dec-2026, S46); SIF upload card with Regular/Direct (TASK-116, D141, PR #143, live 21-Dec-2026, S47), SIF rows with their own date (TASK-117, D142, PR #144, live 24-Dec-2026, S48); Nippon REITs & InvITs Income Portfolio added (TASK-118, D143, PR #145, live 28-Dec-2026, S49); performance dates per plan and per row, hybrid YTM and launch dates corrected, the Nippon fund on Lump Sum with APMI returns (TASK-119, D144, PR #149, live 30-Dec-2026, S50); the SIF upload and terms file (TASK-121, PR #148, live 30-Dec-2026, S51); funds in one category order, the Distribution tab, slide and sheet, four PMS on their November APMI figures (TASK-123, D145, PR #151, live 30-Dec-2026, S52); the Reckoner's one-pagers in the deck (TASK-124, D146, PR #152, live 30-Dec-2026, S53); one rule for the headline expected return (TASK-125, D147, PR #153, live 30-Dec-2026, S54); arbitrage funds as cash and debt (TASK-126, D148, PR #154, live 30-Dec-2026, S55); the arbitrage bucket named "Cash", other hybrid funds unchanged (TASK-127, TASK-128, D149, PR #156, 30-Dec-2026, S56); the Global Private Client line in the company's own script (TASK-129, D150, PR #157, live 30-Dec-2026, S57); the monthly tools' gates (TASK-120, PR #150, live 30-Dec-2026); fund managers = the 2-Nov Monitor's
first-named manager only. `verify_page`: MASTER 7,740 · Centricity Select 186 (186 in MASTER) · PMS 697 / AIF 11 /
benchmarks 4 · PMS_PERF_ALIAS 30 (1 null) · RISK_MATRIX 1,088 (617 with Beta, 0 flags) · EQUITY_ANALYTICS 1,238 · 0 duplicates · 0 script errors · SIF Direct 31 of 31 (as on 15-Dec-2026) · EXTRA_SLIDES 7 keys;
`npm test` 27 files. Next: the 31-Dec month-end monitor for step 14b (C159). Open with the owner: C115, the residual look-through C148. Older releases (the
October bake, D113 to D123, TASK-091A and TASK-091B, TASK-093) and the open issues: `docs/PROJECT_STATE.md`,
`CHANGELOG.md` and `docs/KNOWN_ISSUES.md`.
The Portfolio Matrix is fed from the MF Screener's data pack (D86, D136): monthly steps 10a and 10b.
