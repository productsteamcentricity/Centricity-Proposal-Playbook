# TASK-109 - December 2026 Market Update slides, the desk's updated pager (Nov-2026 data), 16-Dec-2026

Owner's instruction (16-Dec-2026): "Updated the attached market update slides." Done by OPS-13, step B5 of `docs/MONTHLY_UPDATE_PROCESS.md`, repeating TASK-099 (`2026-12-10_task-099-market-slides.md`); no other step ran. Not merged by the worker (Moderator's Gate B and merge).

## Input

| File | Filed under | sha256 | Slides |
|---|---|---|---|
| `Monthly Outlook Pagers- Dec 2026.pptx` (desk; saved 15-Dec-2026 13:52 IST) | `monthly-updates/2026-11_Nov-2026/` | `f3e29b68...` | 6: EQUITY UPDATE (2), DEBT UPDATE, COMMODITY UPDATE (2: gold, Brent crude), OVERALL MARKET UPDATE |

It replaces the 9-Dec version (sha256 `d3492309...`, saved 9-Dec-2026 15:48; kept in `_superseded/market_2026-12-09/`).

## What changed versus the 9-Dec deck

Same 6 slides, same shapes. Compared by SHA-256 of every part under `ppt/slides`, `ppt/charts`, `ppt/embeddings` and `ppt/media`: only `slide3.xml` (DEBT UPDATE) differs; all charts, embedded workbooks and pictures are identical. The one text change: the CPI box reads "CPI inflation rose to 6.17% in Nov-26 vs 6.09% in Oct-26." (9-Dec: "6.09% in Oct-26 vs 5.54% in Sep-26", the October reading). Slides 1, 2, 4, 5 and 6 are unchanged.

## Steps

1. Rendered with PowerPoint COM, a copy of the deck opened read-only and never saved, into a new empty folder (`C:\t\dec26b`; the older folders in `C:\t` left alone). Removed before export: the baked-in Centricity logo (123 x 27 pt picture, top right) on slides 1 to 5 and the slide-number placeholder on slides 1, 2, 3 and 6. Nothing else.
2. Exported at 2001 x 1125, re-encoded at JPEG quality 82 (`C:\t\dec26b\q82`, `slide1.jpg` to `slide6.jpg`, 1,507 KB). All six checked by eye: no logo or slide number left, text legible, slide 3 shows the 6.17% line. Some data labels overlap in the desk's own charts (slide 1, as in TASK-099); kept as delivered.
3. `node tools/update_market_slides.js --slides "C:/t/dec26b/q82"`: dry run, then `--apply`. Gates: slide count 6 -> 6 unchanged; every slide 2001 x 1125 PASS; none suspiciously small PASS; untouched keys byte-identical (marketDivider, portfolioDivider, annexureDivider, thankyou, disclaimer) PASS; written market = the 6 new slides PASS; bytes outside EXTRA_SLIDES unchanged PASS.
4. Backup of the six deploy files and `robots.txt`: `backups/2026-12-16_task-109/` (local, main checkout).

`site/Centricity_ExtraSlides.js`: 2,741,256 -> 2,740,740 bytes, sha256 `647b32e5...`. No other deploy file changed.

## Counts (`node tools/verify_page.js site`)

Unchanged from the baseline: MASTER 7,738; Centricity Select 184 (184 in MASTER); PMS 696 / AIF 10 / benchmarks 4; PMS_PERF_ALIAS 29 (1 null); EQUITY_ANALYTICS 1,236; RISK_MATRIX 1,088; PMS_AIF_TERMS 73; EXTRA_SLIDES 6 keys; DATA_DATES unchanged; 0 duplicates; SIF Direct 28 of 31; 0 script errors. `npm test`: 21 of 21 files pass.

## Reviews and release

Pending: Gate B and the merge by the Moderator (MOD-06).
