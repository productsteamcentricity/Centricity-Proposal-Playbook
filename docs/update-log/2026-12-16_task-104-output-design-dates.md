# Update log - TASK-104: deck design (one logo place, table frame, centred figures), Excel analytics centred, portal data-dates line (16-Dec-2026)

**Run:** 16-Dec-2026, branch `feat/output-design-dates` from `origin/main` `0834f4e` (claim record PR #117). Operator: Claude Code, OPS-10,
Moderator MOD-06. Page code in `site/index.html` only; no data block, no sibling, no tool `--apply`, no library change.
**Decision:** D131 (the owner's request and choice cards of 16-Dec-2026). **Risk:** High (export code on every slide; the Excel save path).
Plan, ticket, owner decisions and evidence: `monthly-updates/2026-11_Nov-2026/_review/TASK-104/` (local).

## What changed

| Item | Where (grep) | Change |
|---|---|---|
| Logo place | `defineSlideMaster`, `logoParts`, `LOGO_HEADER` | Four masters on every export: `CTY_BAND` (band, gold strip, logo), `CTY_DARK`, `CTY_LIGHT` (logo), `CTY_DIVIDER` (white mask over the divider line's top, then the logo). One place on every slide but the Thank You. `LOGO_DIVIDER` removed. |
| Image slides | `imgSlide`, `closingSlide` | The picture is the slide background (master objects lie behind slide objects); the master follows the measured ground (under `LOGO_HEADER`). The Thank You keeps its picture and closing mark on the slide. |
| Cover line | `applyDividerMaster`, `LINE_TOP` | Black, from y 0.76 (below the logo) to the black bar (6.60); beige circles kept. Same on the native dividers. |
| Table frame | `DS.FRAME`, `frameRows`, `drawTable` | 1.5 pt black outside, 0.5 pt grey inside, on every deck table (spans honoured; new cells and border objects per draw). |
| Alignment | Fund Performance `cOpt`, Portfolio Matrix `cOptM` and the no-risk table, analytics `% Eq` / `%`, liquidity `%` | Figures centred; names and group rows left; Net Asset Allocation amounts right (unchanged). |
| Excel | `centreXlsx`, `saveXlsx` | Equity Analytics and Debt Analytics centred from column B through `XLSX.CFB` (SheetJS's own zip engine); fallback `XLSX.writeFile`. |
| Portal | `window.dataDatesLine`, `.title-block`, `.dates` | A small italic line under the title: "Performance, analytics, shares and SIF as on 30th November 2026 · PMS/AIF as on 31st October 2026 · risk ratios as on 30th September 2026". Footer unchanged. |
| Dev tools | `tools/dev/render_pptx.ps1`, `tools/dev/check_pptx_bounds.js` | Slide records (layout, background) and layout shapes; background pictures count as full-bleed; one layout logo per slide inside the header box, nothing over it. |
| Tests | 8 recorders; `pptx_layout`, `logo_ink`, `labels_notes`; new `xlsx_centre.test.js` | `npm test` 21 of 21 files pass. |

## Checks

- **Spike gate first** (guardian condition 2): seven exports from the worktree page in a throw-away headless Edge (full and single-tab; the
  Centricity PNG preset, an SVG upload, a white-and-red and a navy PNG upload with plates; PNG and JPEG backgrounds) opened in PowerPoint (COM,
  every alert on) with no repair prompt; the logo shows above every background. `evidence/spike/`.
- `node tools/verify_page.js site`: output identical to the base `0834f4e` (MASTER 7,738, Centricity Select 184, RISK_MATRIX 1,088,
  EQUITY_ANALYTICS 1,236, SIF Direct 28 of 31, 0 duplicates, 0 script errors). The 19 JSON data blocks located with `blocklib.locate`
  are byte-identical; the five siblings unchanged.
- Browser exports (base and branch, same selections): the 4-fund baseline, the debt mix, 45 long names, 30 funds with risk data, all nine
  single-tab exports for two of them: `__PPTX_LAYOUT.warnings` empty, console clean, same slide counts as the base (23, 21, 41, 25).
- `render_pptx.ps1` + `check_pptx_bounds.js`: no problem on 4 full decks, 18 single-tab decks, the OneDigital deck and the native-divider
  deck. Every table's bottom equals the base render (largest difference 0.0000 in, 57 tables).
- COM border dump of every table cell: every real outside edge 1.5 pt black, every real inside edge 0.5 pt grey (23,086 edges in three
  decks; colspan rows reaching the right edge, rowspan headers and both pages of split tables included).
- Excel (COM, alerts on, read-only): opens without repair; columns B onward of the two analytics sheets centred (-4108), column A general;
  values cell by cell equal to the base export (13 sheets, 1,004 cells).
- Portal: header 72 px at 1180, 1280, 1366 and 1920 px; the line under the title, no overlap with the logo switcher or the logo; at
  1180 px the subtitle is cut with an ellipsis, at 1024 px the date line too; nav clicks land as on the base (84 px); a SIF upload
  ("SIF Monitor_31st December 2026.xlsx") regroups the line ("SIF as on 31st December 2026").
