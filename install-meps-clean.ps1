# Windows PowerShell 5.1. Review before running. Stop MEPS processes first.
param([string]$Root = 'C:\MGU')
$ErrorActionPreference = 'Stop'
$Root = (Resolve-Path -LiteralPath $Root).Path
$project = Join-Path $Root 'tools\encyclopedia-publisher'
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss-fff'
$stage = Join-Path $HOME "MEPS-reinstall-stage-$stamp"
$backup = Join-Path $HOME "MEPS-reinstall-backup-$stamp"
function Check-Idle {
    if (Test-Path -LiteralPath (Join-Path $Root '.mgu-build\encyclopedia\.write-lock')) { throw 'MEPS write lock exists. Stop active work and inspect the lock.' }
    $recovery = Join-Path $Root '.mgu-build\encyclopedia\recovery'
    if ((Test-Path -LiteralPath $recovery) -and @(Get-ChildItem -LiteralPath $recovery -Force).Count -gt 0) { throw 'Pending recovery state exists. Resolve it before reinstalling.' }
    foreach ($rel in @('tools\global-search','component\search')) {
        if (Test-Path -LiteralPath (Join-Path $Root $rel)) { throw "Official installers reject retired component: $rel. Inspect before proceeding." }
    }
}
Check-Idle
Get-Command node -ErrorAction Stop | Out-Null
if (!(Test-Path -LiteralPath $project -PathType Container)) { throw 'Existing MEPS application not found.' }
if ((Get-Item -LiteralPath $project -Force).Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'MEPS application directory is a junction or symbolic link. Inspect before proceeding.' }
$expected = @{
    'v0.4.0.zip' = '091F7FE21B78DB8B4A105E7119371F3484DEC41659714955D74332FFBDEA4F31'
    'v0.6.0.zip' = '8728F0CB9FB345BEDF0133C71C13C6C1CD521A4C38ABAAC118CF03DB00E0C46A'
    'v0.7.0.zip' = 'B6347959668645D89A2A0EB3BB6C2894C17EB512E83C821A82CA908789CF9BEF'
    'windows-hotfix.zip' = 'E781BFAE24E9B105F860BA62BE00DF2B4E4823A5A14759C4FAB33989578E84EA'
}
foreach ($name in $expected.Keys) {
    $archive = Join-Path $PSScriptRoot $name
    if (!(Test-Path -LiteralPath $archive -PathType Leaf) -or (Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash -cne $expected[$name]) { throw "Archive missing or hash mismatch: $name" }
}
New-Item -ItemType Directory -Path $stage | Out-Null
$base = Join-Path $stage 'baseline'
Expand-Archive -LiteralPath (Join-Path $PSScriptRoot 'v0.4.0.zip') -DestinationPath $base
Write-Host 'Original v0.4.0 extracted into staging.'
foreach ($version in @('v0.6.0','v0.7.0')) {
    $release = Join-Path $stage $version
    Expand-Archive -LiteralPath (Join-Path $PSScriptRoot "$version.zip") -DestinationPath $release
    & (Join-Path $release "install-meps-$version.ps1") -Root $base
    $heading = Get-Content -LiteralPath (Join-Path $base 'tools\encyclopedia-publisher\README.md') -TotalCount 1
    if ($heading -cne "# MGU Encyclopedia Publishing System (MEPS) $version") { throw "Unexpected README after $version installation." }
}
$hotfix = Join-Path $stage 'hotfix'
Expand-Archive -LiteralPath (Join-Path $PSScriptRoot 'windows-hotfix.zip') -DestinationPath $hotfix
$rel = 'tools\encyclopedia-publisher\src\recovery.mjs'
Copy-Item -LiteralPath (Join-Path $hotfix $rel) -Destination (Join-Path $base $rel) -Force
& node --check (Join-Path $base $rel)
if ($LASTEXITCODE -ne 0) { throw 'Hotfix syntax check failed. Live application unchanged.' }
# Preserve current shared website assets; do not downgrade them.
foreach ($asset in @('component\mgu-markdown-renderer.mjs','component\encyclopedia\article.css')) {
    $live = Join-Path $Root $asset
    if (!(Test-Path -LiteralPath $live -PathType Leaf)) { throw "Required shared asset missing: $asset. Live application unchanged." }
    if ((Get-FileHash -LiteralPath $live).Hash -cne (Get-FileHash -LiteralPath (Join-Path $base $asset)).Hash) { Write-Warning "Shared asset differs from v0.4.0 and will be preserved: $asset" }
}
Check-Idle
New-Item -ItemType Directory -Path $backup | Out-Null
$old = Join-Path $backup 'encyclopedia-publisher'
Move-Item -LiteralPath $project -Destination $old
try {
    Copy-Item -LiteralPath (Join-Path $base 'tools\encyclopedia-publisher') -Destination $project -Recurse
    $heading = Get-Content -LiteralPath (Join-Path $project 'README.md') -TotalCount 1
    if ($heading -cne '# MGU Encyclopedia Publishing System (MEPS) v0.7.0') { throw 'Installed README mismatch.' }
    $stagedProject = Join-Path $base 'tools\encyclopedia-publisher'
    foreach ($file in Get-ChildItem -LiteralPath $stagedProject -Recurse -File) {
        $relative = $file.FullName.Substring($stagedProject.Length + 1)
        if ((Get-FileHash -LiteralPath $file.FullName).Hash -cne (Get-FileHash -LiteralPath (Join-Path $project $relative)).Hash) { throw "Installed file mismatch: $relative" }
    }
} catch {
    if (Test-Path -LiteralPath $project) { Move-Item -LiteralPath $project -Destination (Join-Path $backup 'incomplete-install') }
    Move-Item -LiteralPath $old -Destination $project
    throw
}
Write-Host 'MEPS v0.7.0 + Windows hotfix installed.' -ForegroundColor Green
Write-Host "Original application backup: $old"
Write-Host "Staging files retained: $stage"
Write-Host 'Shared assets, articles, public HTML, npm manifests, and private publication state were preserved.'
Push-Location $Root
try {
    & node .\tools\encyclopedia-publisher\audit-meps.mjs --audit
    if ($LASTEXITCODE -ne 0) { throw 'Installation completed, but the read-only audit failed. Inspect its output; no pruning was attempted.' }
} finally { Pop-Location }
Write-Host 'Read-only audit passed. Local build and recovery acceptance are still required.' -ForegroundColor Green
