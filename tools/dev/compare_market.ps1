param([Parameter(Mandatory = $true)][string]$Deck, [Parameter(Mandatory = $true)][string]$Pictures, [string]$OutDir = (Join-Path $env:TEMP 'market_compare'),
  [double]$MaxMean = 3.0, [double]$MaxShare = 0.5)
# Step B5 (TASK-108, D135): compares the native Market Update slides of an exported full deck with the pictures they
# were made beside (slide1.jpg ... from the same desk deck). The market slides are found by their logo's alternative
# text, "Logo (Market Update slide)". Each is rendered with PowerPoint at 2001 x 1125 and compared on a 400 x 225
# sample outside the logo box (the pictures carry no logo): the mean absolute difference (0-255) and the share of
# pixels differing by more than 48. Exit 0 = every slide within -MaxMean and -MaxShare (percent); 1 = a slide differs
# more (run update_market_slides.js with --slides only: the month ships pictures); 2 = bad input.
#   powershell -File tools\dev\compare_market.ps1 -Deck C:\t\x\deck.pptx -Pictures C:\t\dec26b\q82
# Windows + PowerPoint only; the deck path must be under 255 characters. Renders land in OutDir (never in the repo).
$ErrorActionPreference = 'Stop'
if (-not (Test-Path $Deck) -or -not (Test-Path $Pictures)) { [Console]::Error.WriteLine('deck or pictures folder not found'); exit 2 }
Add-Type -AssemblyName System.Drawing
New-Item -ItemType Directory -Force $OutDir | Out-Null
$mark = 'Logo (Market Update slide)'
$wasRunning = [bool](Get-Process POWERPNT -ErrorAction SilentlyContinue)
$app = New-Object -ComObject PowerPoint.Application
$found = @()
try {
  $p = $app.Presentations.Open((Resolve-Path $Deck).Path, -1, 0, 0)
  foreach ($s in $p.Slides) {
    foreach ($sh in $s.Shapes) { if ($sh.AlternativeText -eq $mark) { $found += $s.SlideIndex; $s.Export((Join-Path $OutDir ('market{0}.png' -f $found.Count)), 'PNG', 2001, 1125); break } }
  }
  $p.Close()
} finally {
  if (-not $wasRunning) { $app.Quit() }
  [System.Runtime.Interopservices.Marshal]::ReleaseComObject($app) | Out-Null
}
if (-not $found.Count) { [Console]::Error.WriteLine('no native Market Update slide in the deck (pictures only?)'); exit 2 }
function Get-Small([string]$f) { $i = [System.Drawing.Image]::FromFile($f); $b = New-Object System.Drawing.Bitmap 400, 225; $g = [System.Drawing.Graphics]::FromImage($b); $g.InterpolationMode = 'HighQualityBicubic'; $g.DrawImage($i, 0, 0, 400, 225); $g.Dispose(); $i.Dispose(); return $b }
$bad = 0
for ($k = 1; $k -le $found.Count; $k++) {
  $pic = Get-ChildItem $Pictures -File | Where-Object { $_.Name -match "^slide$k\.(jpe?g|png)$" } | Select-Object -First 1
  if (-not $pic) { "slide $k (deck slide $($found[$k - 1])): no picture slide$k.jpg"; $bad++; continue }
  $a = Get-Small $pic.FullName; $b = Get-Small (Join-Path $OutDir "market$k.png")
  $sum = 0.0; $big = 0; $n = 0
  for ($y = 0; $y -lt 225; $y++) { for ($x = 0; $x -lt 400; $x++) {
    if ($x -ge 336 -and $y -lt 20) { continue }             # the logo box (11.21-13.23 in, 0.22-0.66 in) and its margin
    $c1 = $a.GetPixel($x, $y); $c2 = $b.GetPixel($x, $y); $n++
    $d = ([math]::Abs($c1.R - $c2.R) + [math]::Abs($c1.G - $c2.G) + [math]::Abs($c1.B - $c2.B)) / 3
    $sum += $d; if ($d -gt 48) { $big++ } } }
  $a.Dispose(); $b.Dispose()
  $mean = $sum / $n; $share = $big * 100 / $n; $ok = $mean -le $MaxMean -and $share -le $MaxShare
  if (-not $ok) { $bad++ }
  '{0} (deck slide {1}): mean difference {2:N2}/255, pixels differing > 48: {3:N2}% {4}' -f "slide $k", $found[$k - 1], $mean, $share, $(if ($ok) { 'ok' } else { '*** DIFFERS' })
}
if ($bad) { "$bad slide(s) differ from the pictures: ship pictures this month (--slides only)"; exit 1 }
"all $($found.Count) native slides match the pictures (renders in $OutDir)"
exit 0
