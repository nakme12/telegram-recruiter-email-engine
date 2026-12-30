$ErrorActionPreference = 'Continue'

$RepoRoot = 'C:\firefox\telegram-recruiter-email-engine'
$NodeExe  = 'C:\nvm4w\nodejs\node.exe'
$GitExe   = 'C:\Program Files\Git\cmd\git.exe'
$LogDir   = Join-Path $RepoRoot 'logs'
$LogFile  = Join-Path $LogDir 'scheduled_scrape.log'

if (-not (Test-Path $LogDir)) {
  New-Item -ItemType Directory -Path $LogDir -Force | Out-Null
}

function Write-Log([string]$msg) {
  $ts = (Get-Date).ToString('yyyy-MM-dd HH:mm:ss')
  Add-Content -Path $LogFile -Value "[$ts] $msg"
}

Set-Location $RepoRoot
Write-Log '=== Starting scheduled MTProto scrape ==='

& $NodeExe index.cjs --mtproto --days 3 2>&1 | ForEach-Object {
  Add-Content -Path $LogFile -Value $_
}
$nodeExit = $LASTEXITCODE
Write-Log "Scraper exit code: $nodeExit"

if ($nodeExit -eq 0) {
  & $GitExe add output/telegram_recruiter_leads.json 2>&1 | Out-Null
  & $GitExe diff --staged --quiet
  if ($LASTEXITCODE -ne 0) {
    $dateTag = (Get-Date).ToString('yyyy-MM-dd HH:mm')
    & $GitExe commit -m "chore: update telegram recruiter leads ($dateTag IST)" 2>&1 | ForEach-Object {
      Add-Content -Path $LogFile -Value $_
    }
    & $GitExe push origin main 2>&1 | ForEach-Object {
      Add-Content -Path $LogFile -Value $_
    }
    Write-Log "Git push exit code: $LASTEXITCODE"
  } else {
    Write-Log 'No lead changes detected; skipping commit/push.'
  }
}

Write-Log '=== Done ==='
