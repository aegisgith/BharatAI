# Bharti learns (19 Dec 2026): registers the Windows task that runs run.ps1 every 36 hours.
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\bharti-review\install-task.ps1
# Runs as you, only while you are signed in (Claude uses your sign-in). A run missed while the
# PC was off starts as soon as it is back on. Remove it with:
#   Unregister-ScheduledTask -TaskName 'Bharti learns' -Confirm:$false
param([string]$FirstRun = '')
$ErrorActionPreference = 'Stop'
$script = Join-Path $PSScriptRoot 'run.ps1'
if ($FirstRun) { $at = [datetime]::Parse($FirstRun) }
else { $at = (Get-Date).Date.AddDays(1).AddHours(9) }   # tomorrow 09:00

$action = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument ('-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $script + '"')
$trigger = New-ScheduledTaskTrigger -Once -At $at -RepetitionInterval (New-TimeSpan -Hours 36)
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -RunOnlyIfNetworkAvailable -ExecutionTimeLimit (New-TimeSpan -Hours 1) -MultipleInstances IgnoreNew
$principal = New-ScheduledTaskPrincipal -UserId ([System.Security.Principal.WindowsIdentity]::GetCurrent().Name) -LogonType Interactive -RunLevel Limited
Register-ScheduledTask -TaskName 'Bharti learns' -Description 'Claude reviews the questions Bharti was asked and drafts answers for Admin -> Bharti -> To review. scripts/bharti-review in BharatAI-AGBA-APP.' `
  -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Force | Out-Null
$t = Get-ScheduledTask -TaskName 'Bharti learns'
"Registered. First run: $at, then every 36 hours. Repetition: $($t.Triggers[0].Repetition.Interval), duration: '$($t.Triggers[0].Repetition.Duration)' (empty = for ever)."
