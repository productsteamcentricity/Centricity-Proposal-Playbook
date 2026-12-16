# How this project is run (the Moderator's operating rules)

Approved by the owner on 3-Dec-2026 (D120). This is the short version every Moderator follows. Where an older text of this folder
asks for more ceremony (more chats, more review rounds, more records), this file wins. The safety rules of `CLAUDE.md` and the
owner's approvals (`FILE_OWNERSHIP_AND_CHANGE_CONTROL.md` section 7) are not relaxed.

Amended on 16-Dec-2026 (D132, the owner's directive on token efficiency, lean code and faster delivery): among equally reliable ways,
the one that uses the least usage wins; quality, correctness, security and the owner's approvals are not relaxed.

**Goal:** reliable work for the least usage. The largest cost is a long chat: its whole history is processed again at every step.
So: short chats, small context packages, few reviewers, facts in files.

## 1. The Moderator

- One Moderator per project, the owner's only contact. Title in the app:
  `[star] Proposal Playbook | Moderator <Codename> | M<n>`, pinned. `M<n>` equals `MOD-0n` in `CHAT_REGISTRY.md`. The codename is new for
  each successor. The sister Portfolio Review project has its own Moderator; never open its folder or message its chats.
- The Moderator understands the request, plans, delegates, checks the evidence, keeps git and the records, merges and reports. It does
  a small edit itself when a worker would cost more.
- The owner is asked only about: unclear business rules, missing inputs, client-facing figures or wording, anything that publishes under
  the approval rules, and manual steps the app does not allow. Questions come in one batch, with a recommendation first.
- Report form: what you asked for, what was done, what it means for you, what you need to do (or "nothing").

## 2. Workers

| Work | Who does it |
|---|---|
| One small edit, a lookup, a check | the Moderator, or one command |
| A bounded task inside the Moderator's turn (draft, investigation, review, test) | a subagent (`.claude/agents/` or general); it ends by itself and leaves no chat |
| A build that needs its own branch, or lasts longer than a turn | one child session in its own worktree, with one task |
| Work on different files that really can run at once | at most two child sessions |

- **Direct execution first.** When the place to change is known and the change is small (one or two files, no data block), the Moderator
  does it itself; a worker only when that costs less than doing it here.
- **One worker does the whole task**: it investigates, plans, builds, tests, writes the docs and opens the PR in one pass. Separate
  planning agents (`repo-archaeologist`, `principal-architect`) only for an architectural change or a cause nobody knows yet.
- Every worker gets a ticket and nothing else: task ID, objective, exact files, essential facts, required change, constraints, acceptance,
  tests, report form (at most 30 lines; long evidence goes to a file). Never a chat history.
- **One task per child session.** When its work is merged or rejected, its report is filed and its branch is on GitHub, it is archived.
  A later correction gets a new worker. No worker is kept "in case".
- Archiving removes the session's own worktree: check first that `git status --porcelain --ignored` shows nothing but `node_modules/`, that the
  folder holds no junction to the main checkout, and that its commit is on `origin`. If the app refuses, the
  owner archives it (right-click, Archive). Branches, the stash and other worktrees are still never deleted without the owner.

## 3. Models

Take the cheapest model that does the work reliably; the agent files carry the defaults.

| Work | Model |
|---|---|
| Records, document drafts, git mechanics, searches, the pre-push scan, scripted checks, browser and Office checks; routine page code (labels, styling, layout, alignment, export formatting) | Sonnet (Haiku for pure lookups) |
| Financial logic, data tools and their gates, data reconciliation, hard multi-module code, the Guardian's and the financial review | the main model (Opus) |
| A problem that a first attempt did not solve | one step up, with a changed approach, never the same try again |

Note in the task's record when a model was clearly too weak or stronger than needed, and change the default.

## 4. Review in proportion to risk

| Risk (section 7 of the change-control file) | Before the build | Before the merge |
|---|---|---|
| Low: records, typos, labels, styling without logic | nothing | the Moderator's read of the diff, the CI check, a scripted scan for names and secrets; no AI reviewer |
| Material: page or export code, a tool without data gates; no figure changes | a short plan in the ticket | the worker's own tests and output checks (render, Excel, browser); one Guardian review of the diff; no separate `qa-verifier` unless the worker could not run the output checks |
| High: data or figures, siblings, calculations, data gates, a new data flow or architecture | a short plan in the ticket; a Guardian pre-check **only** for a new data flow or architecture | one Guardian review of the diff; `financial-data-reviewer` only if figures change; the Moderator repeats the decisive check with a script; the owner's yes where the rules ask for it |

- **One round.** Conditions of a pre-check are met in the build and checked at the diff review. There is a second full round only after a STOP. After a fix round the Moderator reads
  the difference from the reviewed SHA and repeats the decisive check; CI runs again. A second Guardian look only when the fix changes logic
  the review did not ask for.
- No parallel reviewers on the same question, unless a wrong answer would reach clients and could not be seen afterwards.
- Reviewers get the diff, the contract and the question; they do not rebuild the project.
- **Gate C (change-control section 8) is not relaxed:** every change to `site/` or `tools/` gets its checks for that kind of change. A routine monthly refresh
  needs no pre-check, but always has every check of `MONTHLY_UPDATE_PROCESS.md` Part B, including `financial-data-reviewer`, `verify-dashboard` and Gate B.

## 5. Records

- **Claim.** With one writer at a time, the claim is in force when the Moderator says so to the worker; its row is written into
  `ACTIVE_CHANGE_REGISTER.md` with the next record. Before a second writer starts, and before a Moderator
  succession, the rows of all running writers are on `origin/main`. A monthly refresh always needs its row there first: it owns all six files and publishes by itself.
- **Records ride with the work.** With one writer there is no separate claim PR: the claim is in force on the Moderator's word and the
  worker writes the register rows, the changelog line, the state entry and the decision in its own PR. After the merge, the live check is
  reported to the owner and its line (merge SHA, live 7 of 7) goes into the next docs change, batched, not a PR of its own.
  Nothing is written twice; a register gets a row, not a story.
- Live working files (contracts, evidence, samples) stay in `monthly-updates/<month>/_review/`, local only.

## 6. Usage

`get_usage` shows the weekly limits (all models and per model), the reset time and the size of a chat. It does not show the cost of one
worker. All workers, and the owner's other projects in the same account, draw on the same allowance.

- **When to look:** at the start of a session, before starting a child session or a large review, and once on a long day.
- **Pace** = used % compared with the part of the week that has passed. Keep 20% for emergencies.

| Mode | When | What changes |
|---|---|---|
| Normal | used % is at most 10 points ahead of the week | as above |
| Conservation | more than 10 points ahead, or over 60% used | one worker at a time; the smallest reviews section 4 allows; no optional work, no exploration; batch small requests |
| Critical | over 80% used | finish or park safely, commit and push, keep the state files true; only urgent fixes until the reset |

Large multi-agent workflows are used only when the owner asks for one, or when the work cannot be done safely in another way.

- Before each task, a short internal check (no agent): what context is needed, direct or one worker, the cheapest capable model, what can
  be combined. Never start work that the remaining weekly allowance cannot finish; park it safely instead.

## 7. Project memory

| Need | File (nothing is duplicated) |
|---|---|
| Current state, next steps | `docs/PROJECT_STATE.md` |
| Map of the code and data | `docs/ARCHITECTURE.md`, `INTERFACE_CONTRACTS.md` |
| Coding rules and traps | `CLAUDE.md`, `docs/OPERATING_MANUAL.md` |
| Tasks, claims | `TASK_REGISTER.md`, `ACTIVE_CHANGE_REGISTER.md` |
| Decisions, open questions | `docs/DECISIONS.md`, `DECISION_LOG.md` |
| Defects | `docs/KNOWN_ISSUES.md` |
| The whole story in short | `docs/PROJECT_HISTORY.md` |
| Change by change | git, `CHANGELOG.md`, `docs/update-log/` |

Read these with a search, not whole: several are over 100 KB.

**History checkpoint, twice a month.** At the first contact on or after the 1st and the 15th, in normal mode, the Moderator has a Sonnet worker
add to `docs/PROJECT_HISTORY.md` only what is new since its last checkpoint row (date and commit). In conservation or critical mode it
waits. Also after a major release or a change of architecture. Nothing starts by itself: the owner's next message triggers it.

## 8. Replacing a chat

- **Moderator:** at its third compaction, or earlier at a natural break once its context passes 400,000 tokens. **Child session:** it ends with its
  task; if it passes 400,000 tokens unfinished, or at its third compaction, a successor gets a short handover.
- Compactions are counted from the transcript (`continuations/README.md` section 1), never guessed.
- Steps: make the state files true and merge them; write a successor prompt of at most two pages in `docs/handover/continuations/`; start the new
  Moderator, pinned, with a new codename; it checks git, the open PRs, the claims and the running workers and confirms to the owner; the role passes at that confirmation, not at the merge; running workers are
  told the new address; the old chat is renamed "handed over", takes no more decisions and is archived once the owner writes to the new one.
- The long master handover documents of October and November stay as history. A new one is written only for a transfer (section 9).

## 9. "Prepare a complete project handover for transfer to another account"

On this sentence the Moderator builds `PROJECT_HANDOVER_<date>/` and a ZIP in `handover-archive/` (local only, never committed):

1. `HANDOVER_PROMPT.md` (paste it into the new account: read, verify, name a Moderator, adopt this file, go on from the exact state) and `README.md`.
2. The source: `git bundle create <file> HEAD --branches --tags --remotes=origin` (never `--all`: it would add the unredacted `upstream` history, D64, and the
   stash), plus a clean export of `main`. Check that `git bundle list-heads <file>` shows no `refs/remotes/upstream` and no `refs/stash`.
3. `PROJECT_HISTORY.md`, brought up to date first; `CURRENT_STATE.md` (working, partial, broken, untested, next); `OPEN_ISSUES.md`; `GIT_HISTORY.md`.
4. `RECONSTRUCTION_GUIDE.md` (from `docs/DEVELOPMENT_SETUP.md`, `TESTING.md`, `DEPLOYMENT.md`), `ARCHITECTURE.md`, `DEVELOPMENT_RULES.md`.
5. The local inputs the next monthly run needs, and the open working files of `_review/`, each listed with its purpose.
6. `FILE_MANIFEST.md` with sha256, and what is left out and why.

Checks before it is called complete: the bundle clones into a short temporary folder outside OneDrive; `npm ci`, `npm test` and `verify_page` pass in the clone; every path in the prompt exists; a
scan finds no secret, and no client name in the git part. The owner is told which inputs hold client or licensed data, and what must be reconnected by hand (GitHub access, Pages).

## 10. What works by itself and what does not

- By itself, in a running chat: delegation, model choice, checks, CI, publishing on merge, worker reports.
- Only when the owner writes or a worker reports: usage checks, history checkpoints, succession.
- Not possible from a chat: changing its own model, seeing the cost of one worker, opening a chat for the owner without a click. Archiving can
  be refused by the app.
- For work while the owner is away the Moderator sets a fallback wake-up; on 3-Dec-2026 a finished worker did not wake the Moderator while the computer was in standby.

## 11. Lean code (D132)

- Reuse what the page and `tools/lib/` already have (functions, styles, helpers, the pinned libraries); extend before adding.
- The smallest change that meets the request: a targeted patch, no rewrite, no reformatting, no unrelated improvement (log those in
  `docs/KNOWN_ISSUES.md`).
- No new abstraction, wrapper, configuration, dependency or fallback without a present need; handle realistic inputs, not imagined ones.
- Comments only for non-obvious rules; code a person can read, not compressed.
- Tests in proportion: the smallest relevant set while building, the full `npm test` and `verify_page` once before the PR.
