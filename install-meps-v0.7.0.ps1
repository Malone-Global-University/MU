# Windows PowerShell 5.1. Run from extracted package outside C:\MGU.
param([string]$Root = 'C:\MGU')
$ErrorActionPreference = 'Stop'
$Root = (Resolve-Path -LiteralPath $Root).Path
$project = Join-Path $Root 'tools\encyclopedia-publisher'
$readme = Join-Path $project 'README.md'
$readmeText = [System.IO.File]::ReadAllText($readme)
$firstLine = [regex]::Match($readmeText, '\A[^\r\n]*').Value
if ($firstLine.Trim() -cne '# MGU Encyclopedia Publishing System (MEPS) v0.6.0') {
    throw "Expected installed v0.6.0 MEPS README at $readme. Nothing changed."
}
if ((Test-Path -LiteralPath (Join-Path $Root 'tools\global-search')) -or (Test-Path -LiteralPath (Join-Path $Root 'component\search'))) {
    throw 'Retired MEPS search components remain. Reconcile the installed baseline first.'
}
if (Test-Path -LiteralPath (Join-Path $Root '.mgu-build\encyclopedia\.write-lock')) {
    throw 'A MEPS write lock exists. Inspect active work before installation.'
}
$recovery = Join-Path $Root '.mgu-build\encyclopedia\recovery'
if ((Test-Path -LiteralPath $recovery) -and @(Get-ChildItem -LiteralPath $recovery -Force).Count -gt 0) {
    throw 'Recovery state already exists. Inspect it before installation.'
}
$baseline = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'baseline-hashes.json') -Raw | ConvertFrom-Json
$replace = @($baseline.replace.PSObject.Properties)
foreach ($entry in $replace) {
    $dest = Join-Path $Root $entry.Name
    if (!(Test-Path -LiteralPath $dest -PathType Leaf) -or (Get-FileHash -LiteralPath $dest -Algorithm SHA256).Hash -cne $entry.Value) {
        throw "Baseline mismatch: $($entry.Name). Nothing changed. Supply the installed v0.6.0 source for reconciliation."
    }
}
foreach ($rel in $baseline.add) {
    if (Test-Path -LiteralPath (Join-Path $Root $rel)) { throw "New file already exists: $rel. Nothing changed." }
}
$all = @($replace | ForEach-Object { $_.Name }) + @($baseline.add)
foreach ($rel in $all) {
    if (!(Test-Path -LiteralPath (Join-Path $PSScriptRoot $rel) -PathType Leaf)) { throw "Incomplete upgrade package: $rel" }
}
$backup = Join-Path $env:USERPROFILE ('MEPS-v0.6.0-before-v0.7.0-' + (Get-Date -Format 'yyyyMMdd-HHmmss-fff'))
New-Item -ItemType Directory -Path $backup | Out-Null
Copy-Item -LiteralPath $project -Destination (Join-Path $backup 'encyclopedia-publisher') -Recurse
Write-Host "Application backup: $backup"
$applied = New-Object 'System.Collections.Generic.List[string]'
try {
    foreach ($rel in $all) {
        $dest = Join-Path $Root $rel
        $parent = Split-Path -Path $dest -Parent
        if (!(Test-Path -LiteralPath $parent)) { New-Item -ItemType Directory -Path $parent -Force | Out-Null }
        $applied.Add($rel)
        Copy-Item -LiteralPath (Join-Path $PSScriptRoot $rel) -Destination $dest -Force
    }
    $updated = '# MGU Encyclopedia Publishing System (MEPS) v0.7.0' + $readmeText.Substring($firstLine.Length)
    $updated = $updated -replace '(?m)^\*\*Milestone:\*\*[^\r\n]*','**Milestone:** Publication Auditing and Recovery - isolated preview release candidate'
    $updated += "`r`n`r`n## v0.7.0 publication audit and recovery`r`n`r`nSee [PUBLICATION-AUDIT-AND-RECOVERY.md](PUBLICATION-AUDIT-AND-RECOVERY.md) for installation, audit, recovery, cleanup and acceptance procedures. Earlier release instructions are historical and do not supersede this section.`r`n"
    [System.IO.File]::WriteAllText($readme,$updated,(New-Object System.Text.UTF8Encoding($false)))
} catch {
    $failure = $_
    foreach ($rel in $applied) {
        if ($baseline.add -contains $rel) {
            if (Test-Path -LiteralPath (Join-Path $Root $rel)) { Remove-Item -LiteralPath (Join-Path $Root $rel) -Force }
        } else {
            $relative = $rel.Substring('tools/encyclopedia-publisher/'.Length)
            Copy-Item -LiteralPath (Join-Path (Join-Path $backup 'encyclopedia-publisher') $relative) -Destination (Join-Path $Root $rel) -Force
        }
    }
    Copy-Item -LiteralPath (Join-Path $backup 'encyclopedia-publisher\README.md') -Destination $readme -Force
    throw $failure
}
Write-Host 'MEPS v0.7.0 installed. Run local tests and audit before acceptance.' -ForegroundColor Green
Write-Host 'The installer did not change source articles, the central renderer, shared CSS, preview output, or private state.'
