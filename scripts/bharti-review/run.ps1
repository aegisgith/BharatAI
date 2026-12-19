# Bharti learns (19 Dec 2026): one review of Bharti's questions by Claude.
# Started every 36 hours by the Windows task "Bharti learns" (install-task.ps1), or by hand:
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\bharti-review\run.ps1
# Each run gets its own folder under %USERPROFILE%\.bharti-review\runs\ with questions.json,
# drafts.json and claude.log. Claude may read the repository, fetch bharataiinnovation.com,
# write only in its run folder, and run only review.mjs. It never edits the repository.
$ErrorActionPreference = 'Stop'
$OutputEncoding = [System.Text.Encoding]::UTF8   # the prompt reaches claude as UTF-8 (PowerShell 5.1 sends ASCII otherwise)
$repo = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$base = Join-Path $env:USERPROFILE '.bharti-review'
$stamp = Get-Date -Format 'yyyy-MM-dd_HHmm'
$run = Join-Path $base ("runs\" + $stamp)
New-Item -ItemType Directory -Force $run | Out-Null
$log = Join-Path $run 'claude.log'

if (-not (Test-Path (Join-Path $base 'secret'))) {
  "No secret at $base\secret. The review cannot reach the site." | Out-File -Encoding utf8 $log
  exit 1
}

$prompt = (Get-Content (Join-Path $PSScriptRoot 'PROMPT.md') -Raw -Encoding UTF8) + "`n`nRun folder: $run`nToday: $(Get-Date -Format 'dddd d MMMM yyyy, HH:mm') IST`n"
$allowed = @(
  'Read', 'Glob', 'Grep',
  'Write(~/.bharti-review/**)', 'Edit(~/.bharti-review/**)',
  'WebFetch(domain:bharataiinnovation.com)',
  'Bash(node scripts/bharti-review/review.mjs:*)'
)

Set-Location $repo
"Bharti review started $(Get-Date -Format o) in $repo" | Out-File -Encoding utf8 $log
$ErrorActionPreference = 'Continue'   # a warning claude prints on stderr is logged, not fatal
$prompt | & claude -p --permission-mode dontAsk --allowedTools $allowed --add-dir $run --model opus --no-session-persistence 2>&1 |
  Out-File -Encoding utf8 -Append $log
$code = $LASTEXITCODE
"Finished $(Get-Date -Format o), exit $code" | Out-File -Encoding utf8 -Append $log

# Keep the last 30 runs.
Get-ChildItem (Join-Path $base 'runs') -Directory | Sort-Object Name -Descending | Select-Object -Skip 30 |
  ForEach-Object { Remove-Item -Recurse -Force -Confirm:$false $_.FullName }
exit $code
