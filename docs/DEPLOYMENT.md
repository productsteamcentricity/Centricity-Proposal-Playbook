# Deployment and GitHub workflow

## Where things live

| What | Where |
|---|---|
| Repository (primary) | https://github.com/productsteamcentricity/Centricity-Proposal-Playbook — **public** (D60) |
| Live dashboard | https://productsteamcentricity.github.io/Centricity-Proposal-Playbook/ |
| Pages source | GitHub Actions (`.github/workflows/pages.yml`) publishing the `site/` folder of `main` |
| Outgoing owner's repo / site | https://github.com/magazineishita1108-boop/Centricity-Proposal-Playbook — remote `upstream`, read-only (push URL disabled). Its Pages site still serves the 30-Sep-2026 baseline until the outgoing owner retires it. |

The old site is retired only after the owner has fully tested the new build (the owner's condition,
KNOWN_ISSUES R7 and DEC-OPEN-24); the retirement itself is the outgoing owner's act.

## How a release works

```
branch (data/<YYYY-MM> | feat/… | fix/… | docs/… | chore/…)
   │ commit (stage files explicitly; all six site/ deploy files together when any changed)
   ▼
pull request ──► "verify" job: six files present + verify_page parity gate (also runs on push to main / manual run)
   │ green
   ▼
merge to main ──► "verify" again ──► "publish": upload-pages-artifact (site/) ──► wait 10 s ──► deploy-pages
                                                 (on failure: wait 30 s ──► deploy-pages once more, C140)
   ▼
confirm: SHA-256 of the 8 published files on the live URL == site/
```

- The `verify` job has three steps (`.github/workflows/pages.yml:37`, `:43-46`, `:47`): the six-file presence
  check, `npm ci` with the unit tests (`node tools/test/run.js`), and the `verify_page` parity gate.
  `publish` uploads all of `site/` (`:81`), so eight files go live: the six deploy files, `Centricity_OnePagers.js` (D146) and `robots.txt`.
- `main` is production: anything merged there is published within ~1–2 minutes.
- Pull requests are used for every change, including monthly refreshes. Monthly refreshes are merged
  automatically once every check passes and no judgement call is open (D61).
- Never force-push `main`, rewrite published history or bypass a failing check.
- Rollback: `git revert -m 1 <merge commit>` on a branch → PR → merge (`-m 1` keeps `main`'s side of
  the merge). Pages republishes the previous state.
  **Absolute since-inception figures (TASK-091B, D123): the code that labels them must never go away while the data hold marks.**
  Before you revert the TASK-091B code, MASTER and DIRECT_PERF must hold no `si_abs: true` and `var SIF` no `si_abs`
  (`verify_page`: "MF/ETF" absent from the "since inception absolute" line, "Direct plans 0", "SIFs with a yearly rate 0"). If they do, first restore the data:
  the whole SIF sibling and the MASTER and DIRECT_PERF blocks as they were before the bake. Otherwise the old page shows absolute figures without "#"
  and nobody can tell its yearly SIF rates from absolute ones. Reverting only a monthly data run needs none of this: the code reads the older data correctly.
  **Direct SIF figures (TASK-102, D130).** To undo them: a revert PR of the whole TASK-102 merge (code, store, tool and `verify_page` go
  together), or, keeping the code, `node tools/merge_sif_direct.js --clear --apply` (a dash for every SIF in Direct mode). A file restore of
  the SIF sibling alone needs `tools/verify_page.js` reverted too (its SIF Direct invariants expect the store); and the old `H.toDirect`
  turns a null into the Regular figure and drops `si_abs: false`, so never restore index.html alone while a store is baked.
  For a mid-refresh mistake before committing, restore the six files from `backups/<snapshot>/`.

## Commit and PR conventions

- Subject in the imperative, ≤ 72 characters; body says what changed and why, and for data refreshes
  the as-on dates and headline count changes.
- End commits with the `Co-Authored-By` trailer the session specifies; PR descriptions end with the
  Claude Code attribution line.
- PR description: summary, verification evidence (verify_page before/after, browser checks), risks.

## Checking the live site

```bash
B=https://productsteamcentricity.github.io/Centricity-Proposal-Playbook
for f in index.html Centricity_ExtraSlides.js Centricity_PMS_AIF_Terms.js Centricity_June_Refresh.js Centricity_IRR_Offshore.js Centricity_SIF_Refresh.js Centricity_OnePagers.js robots.txt; do
  curl -s --compressed "$B/$f" | sha256sum | cut -c1-16; sha256sum "site/$f" | cut -c1-16; done
```
Each pair must match (eight files: the six deploy files, `Centricity_OnePagers.js` and `robots.txt`). `index.html` is 12.8 MB; allow a minute.

## One-time GitHub configuration (done 16-Oct-2026)

- Repository created public under `productsteamcentricity`; wiki disabled.
- Pages: build type **GitHub Actions** (`gh api -X POST repos/productsteamcentricity/Centricity-Proposal-Playbook/pages -f build_type=workflow`).
- Tag `handover-baseline` marks the migrated baseline (upstream `72e1f1e`).
- Environment `github-pages`: deployments allowed only from `main` (custom branch policy; check with
  `gh api repos/productsteamcentricity/Centricity-Proposal-Playbook/environments/github-pages/deployment-branch-policies`).
- Workflow token read-only by default; only the publish job gets Pages/OIDC write; actions pinned to
  commit SHAs (update them deliberately, e.g. when GitHub deprecates a major version).
- Branch protection is not configured (a free public repo supports it; enabling "require the verify
  check" on `main` is a recommended follow-up — owner decision).

## Visibility

The repository and site are public by the owner's decision (D60): the fund universe, Select
rationales, PMS/AIF terms and IRR bands are readable by anyone. `site/robots.txt` does not hide a
project Pages site (crawlers read robots.txt only at the domain root). To make the code private later,
the account needs GitHub Pro (Pages from a private repo is still a public site) or the six files must
move to an internal host.
