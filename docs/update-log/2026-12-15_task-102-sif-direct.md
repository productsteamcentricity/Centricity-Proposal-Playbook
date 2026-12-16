# TASK-102 - Direct plans of SIFs in the Regular/Direct switch (D130), 15-Dec-2026

Owner: D128 "Add Direct SIF plans" (14-Dec-2026) and the answers of 15-Dec-2026 (Direct returns for all SIFs from the file; a blank
Direct figure = a dash; Regular AUM in both views; the SIFs missing from the page later, through the Regular route). Built by OPS-09 on
branch `feat/sif-direct-plans` from `origin/main` `cd234e9`; k and Titanium Active Asset Allocator ruled by MOD-06 (15-Dec-2026).

## Input

| File | Filed under | sha256 (first 16) | Use |
|---|---|---|---|
| `SIF 30 Nov Direct.xlsx` (re-issued 15-Dec-2026) | `monthly-updates/2026-11_Nov-2026/` | `371440bbfa042c59` | Direct figures (47 rows, 41 with a launch date or AUM) |
| `All SIF Reg_30 Nov 2026.xlsx` (re-issued 15-Dec-2026) | same | `49460577a6588527` | Regular figures of the same day (the pair test; equal to the page's `var SIF` on 30 SIFs) |
| `SIF Monitor Direct 30 Nov.xlsx` (14-Dec-2026) | same | - | not used (another date, PLAN_TASK-102 section 3) |

## Steps

1. Code: the store and its copy in `Centricity_SIF_Refresh.js`, `H.toDirect` (two rules), the tool, the library, `verify_page`, the test.
2. Backup of the six files and robots.txt: `backups/2026-12-15_task102/` (main checkout, local).
3. Dry run at k = 2.5: 109 of 111 pairs pass; WSIF Equity Ex-Top 100 6M (+1.371 pp, band 1.300) and SI (+1.508 pp over 0.570 years,
   band 1.475) fail. Stopped and reported; MOD-06 set k = 2.65 (D130; that fund's fee gap is a steady 2.4 to 2.5 pp a year).
4. `node tools/merge_sif_direct.js "<M>/SIF 30 Nov Direct.xlsx" --regular "<M>/All SIF Reg_30 Nov 2026.xlsx" --as-on "30th November 2026" --nav-date 2026-11-30 --apply`:
   every gate PASS; 111 of 111 pairs; lowest D-R +0.036 pp; 31 entries, 30 with figures; si yearly 5, absolute 25 (superseded by step 5).
   WARN: Titanium Active Asset Allocator, launch 23-Sep (page) vs 12-Oct (files); its 1M and SI held (no Regular figure on the page) (C154).
   Not on the page: 10 Direct SIFs (C107).
5. Final fix round, 16-Dec-2026 (reviews: Guardian Gate B and financial-data-reviewer GO WITH CONDITIONS, QA 5/5 PASS; owner answers of
   16-Dec-2026): band scaled by return, hi = 0.05 + k x years x (1 + Regular return), k = 2.5; a Direct row whose Month End is not the NAV
   date is held all null (Titanium Equity and Hybrid, Month End 30-Sep-2026: "Dash in Direct only"; WSIF Equity Ex-Top 100: "Show them").
   Fresh backup `backups/2026-12-16_task102b/`, re-baked with `--apply`: every gate PASS; 103 of 103 tested pairs (8 held for Month End);
   smallest margin 0.046 pp (WSIF Equity Ex-Top 100 6M); 31 entries, 28 with figures; si yearly 5, absolute 23.

## Checks

- `node tools/verify_page.js site`: MASTER 7,738, Select 184/184, 0 duplicates, 0 script errors; "SIF Direct 28 of 31 with a figure (31 entries),
  as on 30th November 2026"; "Direct plans" (si_abs true) 179 -> 202 (the 23 young Direct SIFs with a figure). (15-Dec, before step 5: 30 of 31, 204.)
- `npm test`: 20 of 20 files (`sif_direct.test.js` 37 checks after step 5).
- Base vs head in a vm (all six files): MASTER identical (7,738); `planSelected` in Regular mode identical; in Direct mode only the 31 SIF
  records differ, only in r1m/r3m/r6m/si/si_abs (and `__plan` on Titanium AAA); IRR band, AUM, launch date, 1Y/3Y/5Y equal in both modes.
- Headless Edge on the local site: 0 console errors; `DATA_DATES.sifDirect` = `sif`; 31 SIFs with an entry; the tooltip; Excel (Direct mode,
  3 SIFs + 2 MF): the Hybrid MF and Other sheets show the Direct SIF figures (Altiva Hybrid 3M 0.34%, 6M 4.83%, SI 10.55% a year), Titanium AAA
  blank; the deck (22 slides, 0 layout warnings): the same figures on the Fund Performance slide, dashes for Titanium AAA;
  `render_pptx.ps1` + `check_pptx_bounds.js`: no problem found.
- Not run: the click-through of the picker and Section 4 toggles by hand, the share-link check in the browser (share links carry no plan;
  code unchanged), the upload of the Direct file on the page (covered by `sif_direct.test.js`).

Evidence (local): `monthly-updates/2026-11_Nov-2026/_review/TASK-102/evidence/` (pairs.txt, pairs_k2.65_dryrun.txt, apply.txt, apply_b.txt,
verify_page.txt, regular_mode_base_vs_head.txt, browser_direct_mode.json).
