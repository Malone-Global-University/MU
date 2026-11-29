# Windows PowerShell 5.1. Run after reviewing this file and backing up v0.4.0.
param([string]$Root = 'C:\MGU')
$ErrorActionPreference = 'Stop'
$Root = (Resolve-Path -LiteralPath $Root).Path
$project = Join-Path $Root 'tools\encyclopedia-publisher'
$readme = Join-Path $project 'README.md'
$readmeText = [System.IO.File]::ReadAllText($readme)
if ($readmeText -notmatch '(?m)^# MGU Encyclopedia Publishing System \(MEPS\) v0\.4\.0\r?$') { throw 'Expected original MEPS v0.4.0 README. Nothing changed.' }
if ((Test-Path -LiteralPath (Join-Path $Root 'tools\global-search')) -or (Test-Path -LiteralPath (Join-Path $Root 'component\search'))) { throw 'Retired search components remain. Clean baseline required.' }
if (Test-Path -LiteralPath (Join-Path $Root '.mgu-build\encyclopedia\.write-lock')) { throw 'Build lock exists. Inspect before installation; do not remove an active lock.' }
$baseline = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'baseline-hashes.json') -Raw | ConvertFrom-Json
$replace = @($baseline.replace.PSObject.Properties)
foreach ($entry in $replace) {
    $dest = Join-Path $Root $entry.Name
    if (!(Test-Path -LiteralPath $dest -PathType Leaf) -or (Get-FileHash -LiteralPath $dest -Algorithm SHA256).Hash -cne $entry.Value) { throw "Baseline mismatch: $($entry.Name). Nothing changed. Supply your original v0.4.0 ZIP for reconciliation." }
}
foreach ($rel in $baseline.add) { if (Test-Path -LiteralPath (Join-Path $Root $rel)) { throw "New file already exists: $rel. Nothing changed." } }
$all = @($replace | ForEach-Object { $_.Name }) + @($baseline.add)
foreach ($rel in $all) { if (!(Test-Path -LiteralPath (Join-Path $PSScriptRoot $rel) -PathType Leaf)) { throw "Incomplete upgrade package: $rel" } }
$backup = Join-Path $HOME ('MEPS-v0.4.0-before-v0.6.0-' + (Get-Date -Format 'yyyyMMdd-HHmmss-fff'))
New-Item -ItemType Directory -Path $backup | Out-Null
Copy-Item -LiteralPath $project -Destination (Join-Path $backup 'encyclopedia-publisher') -Recurse
Write-Host "Application backup: $backup"
$applied = New-Object 'System.Collections.Generic.List[string]'
try {
    foreach ($rel in $all) {
        $applied.Add($rel)
        Copy-Item -LiteralPath (Join-Path $PSScriptRoot $rel) -Destination (Join-Path $Root $rel) -Force
    }
    $updated = [regex]::Replace($readmeText,'(?m)^# MGU Encyclopedia Publishing System \(MEPS\) v0\.4\.0(?=\r?$)','# MGU Encyclopedia Publishing System (MEPS) v0.6.0')
    $updated = $updated -replace '(?m)^\*\*Milestone:\*\*[^\r\n]*','**Milestone:** Incremental Publication - isolated preview implementation candidate'
    $updated += "`r`n`r`n## v0.6.0 incremental publication`r`n`r`nSee [INCREMENTAL-PUBLICATION.md](INCREMENTAL-PUBLICATION.md) for the current upgrade, operating instructions, acceptance tests and limitations. Earlier sections document the retained baseline; their historical installation instructions do not apply to this upgrade.`r`n"
    [System.IO.File]::WriteAllText($readme,$updated,(New-Object System.Text.UTF8Encoding($false)))
} catch {
    $failure = $_
    foreach ($rel in $applied) {
        if ($baseline.add -contains $rel) { if (Test-Path -LiteralPath (Join-Path $Root $rel)) { Remove-Item -LiteralPath (Join-Path $Root $rel) -Force } }
        else { $relative = $rel.Substring('tools/encyclopedia-publisher/'.Length); Copy-Item -LiteralPath (Join-Path (Join-Path $backup 'encyclopedia-publisher') $relative) -Destination (Join-Path $Root $rel) -Force }
    }
    Copy-Item -LiteralPath (Join-Path $backup 'encyclopedia-publisher\README.md') -Destination $readme -Force
    throw $failure
}
Write-Host 'MEPS v0.6.0 installed. Local acceptance tests still required.' -ForegroundColor Green
Write-Host 'Source articles, shared renderer, CSS, npm manifests, preview and private state were not changed by this installer.'
