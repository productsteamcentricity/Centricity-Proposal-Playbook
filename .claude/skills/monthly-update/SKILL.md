---
name: monthly-update
description: Run the Centricity Proposal Playbook monthly data refresh from the files in monthly-updates/00_INBOX - intake, dry-run every tool, apply, verify, document, and publish to the live dashboard. Started by the owner as /monthly-update <Month YYYY>.
argument-hint: "<Month YYYY>   e.g. October 2026 (the DATA month, i.e. the as-on month); add 'resume' to continue a stopped run"
disable-model-invocation: true
---

Run the monthly update for: **$ARGUMENTS**

You are the operator; the owner only supplied files. Read first, in this order: `CLAUDE.md`,
`docs/MONTHLY_UPDATE_PROCESS.md` (the authoritative procedure — follow Part B step by step),
`docs/INPUT_FILES.md`, `tools/README.md`, the "Before the next refresh" list in
`docs/KNOWN_ISSUES.md`, and the latest file in `docs/update-log/`.

Paths. `<MAIN>` is the main checkout: the first entry of `git worktree list` (in the main checkout itself,
the current folder). What lives only there is addressed by ABSOLUTE path: `<M>` means
`<MAIN>/monthly-updates/<YYYY-MM_Mon-YYYY>`, the inbox is `<MAIN>/monthly-updates/00_INBOX/`, backups go
to `<MAIN>/backups/`. Run git and the tools from your own worktree root (B1). A worktree carries only the
tracked README placeholders of those folders, so a relative path would not fail: it would show an empty
inbox.

Keep the task list current. Summary of Part B (details and gates are in the process doc):

0. **Resume / second run (B0).** Branches: run 1 of a data month is `data/<YYYY-MM>`, a later run
   `data/<YYYY-MM>-<n>` (n = 2, 3, ...). A `data/...` branch that is an ancestor of `origin/main`
   (`git merge-base --is-ancestor <branch> origin/main` exits 0) is finished: take the next free name.
   An unfinished one (not an ancestor, or `<M>/_review/` holds an unfinished run): report where it
   stopped and continue; find its worktree with `git worktree list` and add one only if none exists.
   Inputs applied in an earlier run of this data month are "applied in run N", not "missing".
1. **Preflight (B1).** `git rev-parse --git-dir` differs from `git rev-parse --git-common-dir` in a
   worktree and is equal in the main checkout. In a worktree: `git fetch origin`, clean tree,
   `git diff --quiet HEAD origin/main -- site tools .github .claude package.json package-lock.json`
   exits 0 (else `git merge origin/main`), then `git switch -c <branch>` at the starting commit (B0 names
   it; a resumed run is already on its branch). In the main checkout do not run the refresh: create a
   worktree outside OneDrive and outside C:/t/ (step 5 empties it) with
   `git worktree add "<short path>" -b <branch> origin/main` and work from it; no worktree possible: ask
   the Moderator. The refresh owns all six deploy files, so its claim must be on `origin/main` (ask the
   Moderator to record it); if CHAT_REGISTRY shows no active Moderator, stop and tell the owner.
   Preconditions: CLAUDE.md "Project control". `npm ci` if `node_modules/` is missing.
   `node tools/verify_page.js site` must match `docs/PROJECT_STATE.md` -> "Latest verification". No
   OneDrive conflict copies.
2. **Intake (B2).** Inventory `<MAIN>/monthly-updates/00_INBOX/` (stop if the path you list is not under
   `<MAIN>`). Identify every file **by content**, read
   its as-on date from inside the file, hash it. Report the table (present / missing / stale /
   duplicate / unexpected). An absent input is NOT a stop — that area keeps its date. **Stop and ask**
   if the month disagrees with `$ARGUMENTS`, a file cannot be identified, two files compete for one
   slot, or a file is older than the live data.
3. **File and branch (B3).** Create `<M>` (+ `Analytics/`,
   `_review/`), move the inbox files in (Equity / Hybrid / Debt Analytics and the DE universe list into
   `Analytics/`; superseded re-issues into `_superseded/`). Snapshot the six deploy files and `Centricity_OnePagers.js`, copied from your
   worktree's `site/`, to `<MAIN>/backups/<YYYY-MM-DD>_pre-<YYYY-MM>-refresh/`. The branch exists from B1.
   Save `node tools/verify_page.js site` to `<M>/_review/00_verify_before.txt`.
4. **Run the tools (B4)** in the order of the B4 table (same numbering as `tools/README.md` §2;
   commands and gates per tool in `tools/README.md` §3/§6), skipping steps whose input is absent.
   For each: dry-run → save to `<M>/_review/NN_<tool>_dry.txt` → read every gate → `--apply` → save
   `NN_<tool>_apply.txt`. Shells do not keep variables between calls: set paths in the same command.
   **A dry run that exits 1 failed a gate: stop and read the gates.** Exit 2 is a usage or input
   error (unknown flag, bad `--as-on`, missing value, duplicate input, a missing source or `--html` path
   in every tool). Exit 0 still needs a full read.
   `bake_month.js` requires `--nav-date` and `--nav-date-direct`, and `merge_sif_monitor.js` requires `--as-on` and `--nav-date`
   (the real NAV date of each file: they set the since-inception figures, D116 and D123). Step 8 takes **the Regular file
   only**, then step 8b (D130) the Direct file with the Regular one: `node tools/merge_sif_direct.js "<M>/<SIF Direct>.xlsx" --regular "<M>/<SIF Regular, all SIFs>.xlsx" --as-on "<as step 8>" --nav-date <as step 8>`
   (no Direct file: `node tools/merge_sif_direct.js --clear`). Step 8: `node tools/merge_sif_monitor.js "<M>/<SIF monitor, Regular plans>.xlsx" --as-on "30th November 2026" --nav-date 2026-11-30`.
   When the sheet shows two dates, take the NAV date (November 2026: 30-Nov, not 1-Dec). A since-inception figure that the bake
   refuses is never guessed: ask, record the answer in `tools/data/si_checks.json`; any change to that file makes the refresh High risk.
   PMS-alias, Reckoner and AIF pins live only in
   `tools/data/pins.json`; the PMS/AIF look-through pins are still the `PIN` map in
   `merge_pms_aif_analytics.js` (D75); the FoF look-through pins are `H.FOF_UNDERLYING` in the page code
   (D111). All are keyed by MASTER name: a rename of a FoF pin's key or target (`rename_schemes.js`) needs a pin update by
   the owner in a code PR, and `npm test` (`lookthrough.test.js`) fails until then; the refresh is then no
   longer routine (KNOWN_ISSUES C88).
   `DATA_DATES.debtYtm` is the as-on date of the YTM data behind the debt mutual funds' bands (D117, D118): it must name
   the same month as the bands in force. **Step 14b** sets both: `tools/debt_ytm_bands.js` (always in the MF cycle, after the launches are added and after the last bake; add `--direct-monitor "<Direct monitor file>"` when the settings file holds a `direct` entry; command, inputs and stops: `docs/MONTHLY_UPDATE_PROCESS.md`, step 14b and "Debt mutual fund ranges"). The debt-fund set is `H.isDebtMutualFund`
   (11 named exclusions beside it; `labels_notes.test.js` fails if one is renamed or removed: update the list with the
   operator's YTM list, in a code PR).
   **Standing rule (D121):** the Investment Reckoner is the main source of the monthly update. Read the one-pager of every fund, not only the tables, and suggest useful improvements to the owner.
   **Step 15a, by hand (TASK-093):** re-read the 8 `track` records (new in group B: slides 103 JioBlackRock, 104 Aditya Birla of the November 2026 deck; Edelweiss Greater China Fund: October Offshore deck, slide 65), the two desk exit loads,
   the four funds with their own printed returns and a dated label (74 Neo, 76 Sundaram, 97 Inquant, 79 Northern Arc: the vendor file does not refresh them), the four hand-kept lists (`BEFORE_PERF_FEE`, `CLOSED_FUNDS`, `RESTRICTED_INTL`, `FOCUSED_LIST`), the minimums and the 44 Select cards against the new Reckoner; after
   a rename, `npm test` (`fund_terms.test.js`, `status_notes.test.js`) names a `LIQ_OVERRIDE` fund that is gone or an international mutual fund that came, went or was renamed. These are hand-kept: a changed term or
   basis is the owner's call, and a correction makes the refresh non-routine (OPERATING_MANUAL, "Hand-kept fund terms and records").
   **Step 15c:** `node tools/build_onepagers.js --deck <Reckoner> --month "<Month YYYY>"` (D146): the one-pagers the deck attaches; a title outside `tools/onepagers_map.json` stops it.
   **Step 15b, by hand, in every refresh that moves the PMS date (D122, D145):** look up on the APMI website the month-end returns of the PMS that are not in the Reckoner (today ICICI Prudential Contra, AlfAccurate IOP, Julius Baer Premier Focused, Abakkus Diversified Alpha, Nippon REITs & InvITs Income Portfolio), only those; name the source, report unclear matches, and wait until the manager has reported the data month-end. Then bring `H.APMI_SOURCED` in `site/index.html` in line (the page's "Source: APMI" note names the funds on that list).
   Read the bake's `refresh-only rows not merged` list every month (C19, D80): a new fund on one of
   the four refresh-only Monitor sheets is added to MASTER by hand with the owner, never by the bake
   and never by moving the sheet into `SHEET_MAP`.
   **Stop and ask the owner** (never guess) on: ambiguous or suspicious scheme renames (including the
   8 renames pending since Sep-2026, `docs/PROJECT_STATE.md`), a new fund in that not-merged list, a
   `WARN expected Monitor sheet …` line, any `*** AMBIGUOUS`, PMS pin failures,
   a failed Reckoner drop gate or a DROPPED fund that matches a NO-MASTER-MATCH name in another
   category (the gate pairs within one), a universe change (step 14a), 0 joins, a wholly empty return
   column, any FAIL gate, or a count that moves for no reason you can explain. Never add an override
   flag without the owner: `--accept-drops <n>` (Reckoner), `--allow-coverage-drop` (DE returns),
   `--allow-shrink` (SIF re-key), `--allow-layout-change` and `--accept-missing <n>` (AIF), and in step 14b `--range-monitor`,
   `--accept-old-house`, `--accept-band-move` or an edit of `tools/data/debt_ytm_map.json`. Use the `financial-data-reviewer`
   agent to spot-check scale (Monitor percents ÷ 100) and 5–10 sample records against the workbooks.
5. **Slides (B5)** when a new Outlook / Market Update deck is present: empty `C:\t\`, render with
   PowerPoint COM at 2001×1125 (logos and slide numbers deleted first), re-encode into `C:\t\q82\`,
   then `node tools/update_market_slides.js --slides "C:/t/q82" --deck "<M>/<desk deck>.pptx"` (dry-run, read the
   gates, what was removed and every printed alt text, then `--apply`; D135: the full deck carries the desk's slides as
   editable slides). Then download a full deck from the served page and run
   `powershell -File tools\dev\compare_market.ps1 -Deck <deck> -Pictures C:\t\q82`. Only if the tool refuses the deck
   (exit 1) or the comparison exits 1: rerun with `--slides` alone, which REMOVES the stored native slides (`marketDeck`,
   a loud WARN) so the month ships pictures; say so in the report (MONTHLY_UPDATE_PROCESS B5).
   Before emptying that folder, check that `git worktree list` shows no worktree under C:/t/ (CLAUDE.md
   "Never" bans deleting a worktree).
6. **Verify (B6).** `node tools/verify_page.js site` -> `<M>/_review/99_verify_after.txt`; explain
   every delta. Serve the preview from YOUR worktree: `node <worktree>/.claude/serve.js` (set `PORT` if
   8080 is busy), never `preview_start playbook` from a session rooted in the main checkout (it serves
   that checkout's older page); prove it is your page (the server's first line prints your `site/` path;
   the MASTER count and `DATA_DATES` equal `99_verify_after.txt`). Run the `verify-dashboard` skill
   against that server (console, universe count, footer dates, core flow, Excel 13 sheets, PPT logo on
   every slide, allocation round-trip, all tabs, credit rating 100%); save exports under `<M>/_review/`.
7. **Document (B7).** `docs/update-log/<YYYY-MM>_<Mon-YYYY>.md` from the template in
   `docs/update-log/README.md` (no workbook row values). Update `docs/PROJECT_STATE.md`,
   `CHANGELOG.md`, the headline numbers in `CLAUDE.md`, and `docs/KNOWN_ISSUES.md` if needed.
8. **Publish (B8)** - standing approval D61: publish automatically when every check passed and no
   judgement call is open. Stage explicitly (changed `site/` files, all six if any sibling changed, and
   docs); nothing from `monthly-updates/`, `backups/`, `handover-archive/`. Commit, push,
   `gh pr create --base main --title "<title>" --body-file <file>`, `gh pr checks <PR> --watch`.
   **Gate B:** run the `integration-guardian` agent (DIFF REVIEW) with `git diff --name-status
   origin/main...HEAD`, the `<M>/_review` outputs, both SHAs and the time of your last `git fetch origin`,
   never a summary. Record the verdict, the conditions and the head SHA the Guardian reviewed in the PR
   body (no workbook values). Adding that record to the update log is the only commit allowed after Gate B
   (check: `git diff --name-only <reviewed-sha> HEAD` lists only that file). Any other new commit,
   `gh pr update-branch` or a merge makes a new head: re-run CI and Gate B. GO, or GO WITH CONDITIONS you
   have met, clears it; a STOP verdict or an unmet condition counts as a failed check under D61. (Run by
   you it is weaker than a Moderator-run Gate B: you review your own work.) Confirm the PR head contains
   `origin/main` (`gh pr view <PR> --json mergeStateStatus`). Merge with
   `gh pr merge <PR> --merge --match-head-commit <head-sha>` (`<head-sha>` from
   `gh pr view <PR> --json headRefOid -q .headRefOid`; no `--delete-branch` until the owner decides
   DEC-OPEN-22), watch the Pages run by run ID, then confirm the 8 published files' SHA-256 equal `site/`.
   If anything failed or a question is open, stop before merging and ask.
9. **Close (B9).** The inbox holds only its README. Report to the owner in plain language: what was
   updated (with as-on dates), what was missing and stays at the old date, anything that needs their
   decision, the PR link and the live URL; also the branch name, the worktree path and the merge SHA, so
   the Moderator can record them and release the claim. Advancing local `main` is Gate D (the Moderator):
   do not run it yourself unless `git status --porcelain` in the main checkout is empty.
