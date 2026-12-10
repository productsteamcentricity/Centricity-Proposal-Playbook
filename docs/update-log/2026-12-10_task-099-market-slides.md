# TASK-099 - December 2026 Market Update slides (Nov-2026 data), 10-Dec-2026

Owner's instruction (10-Dec-2026): "Update the monthly outlook pager attached ... replace the old ones without changing anything else."
Done by MOD-05 (Moderator Altair) itself, step B5 of `docs/MONTHLY_UPDATE_PROCESS.md`; no other step of the monthly process ran.

## Input

| File | Filed under | sha256 | Slides |
|---|---|---|---|
| `Monthly Outlook Pagers- Dec 2026.pptx` (desk; saved 9-Dec-2026 15:48 IST) | `monthly-updates/2026-11_Nov-2026/` | `d3492309...` | 6: EQUITY UPDATE (2), DEBT UPDATE, COMMODITY UPDATE (2: gold, Brent crude), OVERALL MARKET UPDATE |

Data month: November 2026 (slide 1: "...in the month of Nov 2026"). The outlook slide is new for this month (it cites the RBI's December
rate hike), not a carry-over of the previous issue (the October trap, `INPUT_FILES.md` 13).

## Steps

1. Rendered with PowerPoint COM, deck opened read-only and not saved, into a new empty folder (`C:\t\dec26`; the older folders in
   `C:\t` were left alone, and `git worktree list` shows no worktree under `C:/t`). Removed before export: the baked-in Centricity logo
   (a 123 x 27 pt picture at the top right) on slides 1 to 5 and the slide-number placeholder on slides 1, 2, 3 and 6. Nothing else.
2. Exported at 2001 x 1125, re-encoded at JPEG quality 82 (raw 2,008 KB -> 1,508 KB). All six renders checked by eye: no logo or
   slide number left, text legible. Some data labels overlap in the desk's own charts (slide 1); kept as delivered.
3. `node tools/update_market_slides.js --slides "C:/t/dec26/q82"`: dry run, then `--apply`. Gates: every slide 2001 x 1125 PASS; none
   suspiciously small PASS; untouched keys byte-identical (marketDivider, portfolioDivider, annexureDivider, thankyou, disclaimer)
   PASS; written market = the 6 new slides PASS; bytes outside EXTRA_SLIDES unchanged PASS. Slide count 8 -> 6, CHANGED and intended:
   the eight of November were the one-off of D107 (the Reckoner's six and the two Invictus slides); the owner asked to replace them.
4. Backup of the six deploy files and `robots.txt`: `backups/2026-12-10_market-slides/` (local).

`site/Centricity_ExtraSlides.js`: 3,733,884 -> 2,741,256 bytes, sha256 `30d187b7...`. No other deploy file changed.

## Counts (`node tools/verify_page.js site`)

Unchanged from the baseline: MASTER 7,737; Centricity Select 184 (184 in MASTER); PMS 696 / AIF 10 / benchmarks 4; PMS_PERF_ALIAS 29
(1 null); EQUITY_ANALYTICS 1,222; RISK_MATRIX 1,088; PMS_AIF_TERMS 73; EXTRA_SLIDES 6 keys; DATA_DATES unchanged; 0 duplicates;
0 script errors. `npm test`: 17 of 17 files pass.

## Reviews and release

- Gate B (ARC-01) DIFF REVIEW on head `59eaba1`: GO, risk Medium (step B5 only). Minor findings: no claim row (single writer, MOD-05's word; recorded with this record); the "next free" line in PROJECT_STATE restored here; slide 1's SIP chart shows Dec-25 and Jan-26 both at 31,002 (desk content, kept as delivered, told to the owner).
- qa-verifier export check PASS: page served from the branch; all 11 EXTRA_SLIDES images decode at 2001 x 1125; a 4-instrument deck has 23 slides, the market divider then the 6 new slides in deck order, one logo on each; dividers, disclaimer and thank-you present; Excel 13 sheets. Evidence local in `_review/TASK-099/`.
- PR #105 CI `verify` success; merged as `2b45d3f` (10-Dec-2026); push run 48515147652 verify and publish success; live 7 of 7 equal `site/` at `2b45d3f` (sha256, cache-busted). Site content S29.
