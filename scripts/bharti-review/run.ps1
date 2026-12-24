# Bharti learns (19 Dec 2026; reworked 24 Dec 2026): one review of Bharti's questions by Claude.
# Started every 36 hours by the Windows task "Bharti learns" (install-task.ps1), or by hand:
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\bharti-review\run.ps1
# Each run gets its own folder under %USERPROFILE%\.bharti-review\runs\ with questions.json,
# site-facts.md, how-bharti-works.md, drafts.json, submitted.json and claude.log.
#
# This script talks to the site (review.mjs); Claude does not. Claude starts in the run folder
# with three tools only: read and write inside the runs folder, and fetch pages of
# bharataiinnovation.com. It has no shell, no search over the PC, no other website, no MCP
# server, and cannot read the repository or the secret. Visitors' questions are untrusted text,
# so the review is given nothing it could be talked into misusing.
#  - Nothing new to read: no Claude session; an empty review is sent so reminders still go.
#  - A run that does not finish (the fetch fails, Claude is signed out, no drafts file, the site
#    refuses the drafts) is reported to the site, which shows it in Admin and emails the team.
$ErrorActionPreference = 'Stop'
$OutputEncoding = [System.Text.Encoding]::UTF8             # the prompt reaches claude as UTF-8 (PowerShell 5.1 sends ASCII otherwise)
try { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch { }   # and what claude prints is read as UTF-8
$repo = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$review = Join-Path $PSScriptRoot 'review.mjs'
$base = Join-Path $env:USERPROFILE '.bharti-review'
$stamp = Get-Date -Format 'yyyy-MM-dd_HHmm'
$run = Join-Path $base ("runs\" + $stamp)
New-Item -ItemType Directory -Force $run | Out-Null
$log = Join-Path $run 'claude.log'

function Write-RunLog([string]$text) { $text | Out-File -Encoding utf8 -Append $log }
function Send-Problem([string]$text) {
  Write-RunLog "PROBLEM: $text"
  & node $review problem $run $text 2>&1 | Out-File -Encoding utf8 -Append $log
}
function Remove-OldRuns {
  # Keep the last 30 runs.
  Get-ChildItem (Join-Path $base 'runs') -Directory | Sort-Object Name -Descending | Select-Object -Skip 30 |
    ForEach-Object { Remove-Item -Recurse -Force -Confirm:$false $_.FullName }
}

"Bharti review started $(Get-Date -Format o)" | Out-File -Encoding utf8 $log
if (-not (Test-Path (Join-Path $base 'secret'))) {
  Write-RunLog "No secret at $base\secret. The review cannot reach the site."
  exit 1
}
$ErrorActionPreference = 'Continue'   # a warning on stderr is logged, not fatal

# 1. The questions, the site's facts as Bharti reads them, and how she works.
& node $review fetch $run 2>&1 | Out-File -Encoding utf8 -Append $log
if ($LASTEXITCODE -ne 0 -or -not (Test-Path (Join-Path $run 'plan.json'))) {
  Send-Problem 'The questions could not be fetched from the site. The log is in the run folder.'
  Remove-OldRuns; exit 1
}
$plan = Get-Content (Join-Path $run 'plan.json') -Raw -Encoding UTF8 | ConvertFrom-Json
if ([int]$plan.work -eq 0) {
  Write-RunLog 'Nothing new to read: no Claude session this time.'
  & node $review heartbeat $run 2>&1 | Out-File -Encoding utf8 -Append $log
  $code = $LASTEXITCODE
  Write-RunLog "Finished $(Get-Date -Format o), exit $code"
  Remove-OldRuns; exit $code
}

# 2. Claude reads the run folder and writes drafts.json there.
$prompt = (Get-Content (Join-Path $PSScriptRoot 'PROMPT.md') -Raw -Encoding UTF8) + "`n`nToday: $(Get-Date -Format 'dddd d MMMM yyyy, HH:mm') IST`n"
$allowed = @(
  'Read(~/.bharti-review/runs/**)',
  'Write(~/.bharti-review/runs/**)', 'Edit(~/.bharti-review/runs/**)',
  'WebFetch(domain:bharataiinnovation.com)'
)
Set-Location $run
$prompt | & claude -p --permission-mode dontAsk --tools 'Read,Write,Edit,WebFetch' --allowedTools $allowed --strict-mcp-config --setting-sources project --model opus --no-session-persistence 2>&1 |
  Out-File -Encoding utf8 -Append $log
$code = $LASTEXITCODE
Set-Location $repo
Write-RunLog "Claude finished $(Get-Date -Format o), exit $code"

# 3. This script sends the drafts.
if (-not (Test-Path (Join-Path $run 'drafts.json'))) {
  Send-Problem "Claude finished with exit code $code and wrote no drafts. It may be signed out on this PC, or out of usage. The log is in the run folder."
  Remove-OldRuns; exit 1
}
& node $review submit $run 2>&1 | Out-File -Encoding utf8 -Append $log
$code = $LASTEXITCODE
if ($code -ne 0) { Send-Problem 'Claude wrote its drafts but the site did not take them. The log is in the run folder.' }
Write-RunLog "Finished $(Get-Date -Format o), exit $code"
Remove-OldRuns
exit $code
