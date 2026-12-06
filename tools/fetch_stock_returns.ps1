# Helper of fetch_stock_returns.js (never run it by hand): asks Excel for company names or closing prices.
#   -Mode names   In: key,query           Out: key,state,code,exchange,name        (Excel's Stocks data type)
#   -Mode prices  In: key,ticker          Out: key,status,p1,d1,p2,d2,...          (STOCKHISTORY, daily closes)
#   -Mode breaks  In: key,ticker          Out: key,status,breaks   (every day whose close is below 0.79 or above 1.25 times the close before it:
#                                        "day|day before|close before|close", with ";" between them; Excel day numbers)
# Always its own new Excel instance, closed at the end; no workbook of the owner is opened.
# Each batch is appended to -Out as soon as it is complete, so a second run carries on where the first stopped.
# Exit 0 = every row answered; 3 = stopped after repeated connection errors (run again later); 1 = other error.
param([Parameter(Mandatory)][ValidateSet('names','prices','breaks')][string]$Mode, [Parameter(Mandatory)][string]$In,
  [Parameter(Mandatory)][string]$Out, [string]$Dates = '', [int]$Batch = 100, [int]$MaxBadBatches = 3)
$ErrorActionPreference = 'Stop'
$done = @{}
if (Test-Path -LiteralPath $Out) { Import-Csv -LiteralPath $Out -Encoding UTF8 | ForEach-Object { $done[$_.key] = 1 } }
$todo = @(Import-Csv -LiteralPath $In -Encoding UTF8 | Where-Object { -not $done.ContainsKey($_.key) })
Write-Output "$Mode : $($done.Count) already there, $($todo.Count) to ask"
if (-not $todo.Count) { exit 0 }
$enc = New-Object System.Text.UTF8Encoding($false)
function Add-Lines([string[]]$lines) { [IO.File]::AppendAllText($Out, (($lines -join "`n") + "`n"), $enc) }
function Quote-Cell($v) { '"' + ([string]$v).Replace('"', '""') + '"' }
$inv = [Globalization.CultureInfo]::InvariantCulture
$day = @(); if ($Mode -ne 'names') { $day = @($Dates.Split(',') | ForEach-Object { [datetime]::ParseExact($_, 'yyyy-MM-dd', $inv) }) }
if (-not (Test-Path -LiteralPath $Out)) {
  if ($Mode -eq 'names') { Add-Lines @('key,state,code,exchange,name') }
  elseif ($Mode -eq 'breaks') { Add-Lines @('key,status,breaks') }
  else { Add-Lines @('key,status,' + ((1..$day.Count | ForEach-Object { "p$_,d$_" }) -join ',')) }
}
$code = 0; $xl = New-Object -ComObject Excel.Application
try {
  $xl.Visible = $false; $xl.DisplayAlerts = $false
  $wb = $xl.Workbooks.Add(); $ws = $wb.Worksheets.Item(1)
  # The first online call of a new instance can fail; a one-day price of a known share wakes the service up.
  $ws.Range('Z1').Formula2 = '=STOCKHISTORY("XNSE:HDFCBANK",DATE(2026,9,29),DATE(2026,9,30),0,0)'; Start-Sleep 4; $ws.Range('Z1').Formula2 = ''
  $bad = 0
  for ($s = 0; $s -lt $todo.Count; $s += $Batch) {
    $part = @($todo[$s..([Math]::Min($s + $Batch, $todo.Count) - 1)]); $n = $part.Count
    $ws.Cells.Clear() | Out-Null
    $a = New-Object 'object[,]' $n, 1
    if ($Mode -eq 'names') {
      for ($i = 0; $i -lt $n; $i++) { $a[$i, 0] = [string]$part[$i].query }
      $rng = $ws.Range("A1:A$n"); $rng.NumberFormat = '@'; $rng.Value2 = $a; $rng.NumberFormat = 'General'
      $ok = $false
      for ($t = 0; $t -lt 5 -and -not $ok; $t++) { try { $rng.ConvertToLinkedDataType(268435456, 'en-US'); $ok = $true } catch { Start-Sleep 5 } }
      if (-not $ok) { $bad++; Write-Output "batch at $s : Excel is not online"; if ($bad -ge $MaxBadBatches) { $code = 3; break }; $s -= $Batch; continue }
      $bad = 0
      for ($t = 0; $t -lt 60; $t++) { Start-Sleep -Milliseconds 700; $busy = 0; for ($i = 1; $i -le $n; $i++) { if ($ws.Cells.Item($i, 1).LinkedDataTypeState -eq 4) { $busy++; break } }; if (-not $busy) { break } }
      $ws.Range("B1:B$n").Formula2 = '=IFERROR(A1.[Ticker symbol],"")'
      $ws.Range("C1:C$n").Formula2 = '=IFERROR(A1.Exchange,"")'
      $ws.Range("D1:D$n").Formula2 = '=IFERROR(A1.Name,"")'
      Start-Sleep -Milliseconds 1500
      $v = $ws.Range("A1:D$n").Value2; $lines = @()
      for ($i = 1; $i -le $n; $i++) { $lines += ((Quote-Cell $part[$i - 1].key), $ws.Cells.Item($i, 1).LinkedDataTypeState, (Quote-Cell $v[$i, 2]), (Quote-Cell $v[$i, 3]), (Quote-Cell $v[$i, 4])) -join ',' }
      Add-Lines $lines
    } elseif ($Mode -eq 'breaks') {
      $first = ($day | Sort-Object)[0].AddDays(-70); $last = ($day | Sort-Object)[-1]
      $ws.Range('B1').Formula2 = '=' + [int]$first.ToOADate(); $ws.Range('C1').Formula2 = '=' + [int]$last.ToOADate()
      for ($i = 0; $i -lt $n; $i++) { $a[$i, 0] = [string]$part[$i].ticker }
      $ws.Range("A2:A$($n + 1)").NumberFormat = '@'; $ws.Range("A2:A$($n + 1)").Value2 = $a
      $ws.Range("E2:E$($n + 1)").Formula2 = "=LET(h,STOCKHISTORY(`$A2,`$B`$1,`$C`$1,0,0),d,FILTER(h,ISNUMBER(INDEX(h,,2))),q,INDEX(d,,1),p,INDEX(d,,2),r,DROP(p,1)/DROP(p,-1),""x""&TEXTJOIN("";"",TRUE,IF((r<0.79)+(r>1.25),DROP(q,1)&""|""&DROP(q,-1)&""|""&DROP(p,-1)&""|""&DROP(p,1),"""")))"
      $box = $ws.Range("E2:F$($n + 1)"); $busyCodes = -2146826245, -2146826237
      for ($t = 0; $t -lt 120; $t++) {
        Start-Sleep -Milliseconds 1000; $v = $null; try { $v = $box.Value2 } catch {}; if ($null -eq $v) { continue }; $busy = 0
        for ($i = 1; $i -le $n; $i++) { if ($v[$i, 1] -is [int] -and $v[$i, 1] -in $busyCodes) { $busy++ } }
        if (-not $busy) { break }
      }
      if ($null -eq $v) { throw 'Excel gave no values' }
      $lines = @(); $net = 0
      for ($i = 1; $i -le $n; $i++) {
        $c = $v[$i, 1]
        if ($c -is [string] -and $c.StartsWith('x')) { $lines += (Quote-Cell $part[$i - 1].key) + ',OK,' + (Quote-Cell $c.Substring(1)) }
        elseif ($c -is [int] -and $c -in -2146826245, -2146826237, -2146826242, -2146826241) { $net++ }   # not answered: asked again in the next run
        else { $lines += (Quote-Cell $part[$i - 1].key) + ",ERR$c," }
      }
      if ($lines.Count) { Add-Lines $lines }
      if ($net -gt $n / 2) { $bad++; Write-Output "batch at $s : $net of $n not answered"; if ($bad -ge $MaxBadBatches) { $code = 3; break }; Start-Sleep 20 } else { $bad = 0 }
      if ($net) { $code = 3 }
    } else {
      $k = $day.Count; $first = ($day | Sort-Object)[0].AddDays(-70); $last = ($day | Sort-Object)[-1]
      $ws.Range('B1').Formula2 = '=' + [int]$first.ToOADate(); $ws.Range('C1').Formula2 = '=' + [int]$last.ToOADate()
      for ($j = 0; $j -lt $k; $j++) { $ws.Cells.Item(1, 5 + $j).Formula2 = '=' + [int]$day[$j].ToOADate() }
      $keys = $ws.Range($ws.Cells.Item(1, 5), $ws.Cells.Item(1, 4 + $k)).Address($true, $true)
      for ($i = 0; $i -lt $n; $i++) { $a[$i, 0] = [string]$part[$i].ticker }
      $ws.Range("A2:A$($n + 1)").NumberFormat = '@'; $ws.Range("A2:A$($n + 1)").Value2 = $a
      # price on the day, or of the last day with a trade before it (a day without a trade is #N/A in the series)
      $ws.Range("E2:E$($n + 1)").Formula2 = "=LET(h,STOCKHISTORY(`$A2,`$B`$1,`$C`$1,0,0),d,FILTER(h,ISNUMBER(INDEX(h,,2))),q,INDEX(d,,1),p,INDEX(d,,2),HSTACK(XLOOKUP($keys,q,p,`"`",-1),XLOOKUP($keys,q,q,`"`",-1)))"
      $box = $ws.Range($ws.Cells.Item(2, 5), $ws.Cells.Item($n + 1, 4 + 2 * $k))
      # error values: -2146826245 #GETTING_DATA, -2146826237 #BUSY!, -2146826242 #CONNECT!, -2146826241 #BLOCKED!
      for ($t = 0; $t -lt 120; $t++) {
        Start-Sleep -Milliseconds 1000; $v = $null; try { $v = $box.Value2 } catch {}; if ($null -eq $v) { continue }; $busy = 0
        for ($i = 1; $i -le $n; $i++) { if ($v[$i, 1] -is [int] -and $v[$i, 1] -in -2146826245, -2146826237) { $busy++ } }
        if (-not $busy) { break }
      }
      if ($null -eq $v) { throw 'Excel gave no values' }
      $lines = @(); $net = 0
      for ($i = 1; $i -le $n; $i++) {
        $c = $v[$i, 1]
        if ($c -is [int]) {
          if ($c -in -2146826245, -2146826237, -2146826242, -2146826241) { $net++; continue }   # not answered: asked again in the next run
          $lines += (Quote-Cell $part[$i - 1].key) + ",ERR$c" + (@(',') * (2 * $k) -join ''); continue
        }
        $o = @((Quote-Cell $part[$i - 1].key), 'OK')
        for ($j = 1; $j -le $k; $j++) { foreach ($w in $v[$i, $j], $v[$i, ($k + $j)]) { if ($w -is [double]) { $o += $w.ToString('R', $inv) } else { $o += '' } } }
        $lines += $o -join ','
      }
      if ($lines.Count) { Add-Lines $lines }
      if ($net -gt $n / 2) { $bad++; Write-Output "batch at $s : $net of $n not answered"; if ($bad -ge $MaxBadBatches) { $code = 3; break }; Start-Sleep 20 } else { $bad = 0 }
      if ($net) { $code = 3 }
    }
    if (($s / $Batch) % 5 -eq 0) { Write-Output "$(Get-Date -Format HH:mm:ss) $($s + $n) of $($todo.Count)" }
  }
} catch { Write-Output "error: $($_.Exception.Message) (line $($_.InvocationInfo.ScriptLineNumber))"; $code = 1 }
finally {
  try { $wb.Close($false) } catch {}
  $xl.Quit(); [void][Runtime.InteropServices.Marshal]::ReleaseComObject($xl); [GC]::Collect(); [GC]::WaitForPendingFinalizers()
}
exit $code
