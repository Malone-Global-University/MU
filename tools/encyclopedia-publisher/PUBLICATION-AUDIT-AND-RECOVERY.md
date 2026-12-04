# MEPS v0.7.0 — Publication Auditing and Recovery

> Historical milestone reference. For current installation and publication policy, use the v1.0.1 README and PRODUCTION-OPERATIONS.md.

Release candidate | December 1, 2026 | Internal MGU website infrastructure

## Scope

This guarded overlay upgrades an installed v0.6.0 MEPS application. MEPS remains a preview-only Encyclopedia static site generator. The release adds a read-only manifest and output audit, journaled collection promotion, an explicit recovery command, and digest-gated removal of owned preview files whose Markdown source is missing. It does not delete production HTML or alter source Markdown, the shared renderer, CSS, the global search project, or publication date evidence. Cross-reference and metadata validation remain v0.8.0.

The installer checks the exact v0.6.0 `build.mjs` and `src/collection.mjs` hashes and the retained v0.4.0 `tests/collection.test.mjs` hash. It requires the installed README to begin with the v0.6.0 heading. If any baseline differs, stop and reconcile; do not bypass the guard. The package is an upgrade, not a complete standalone MEPS application.

## Installation and verification

Stop the preview server and any other MEPS writers. Archive your accepted v0.6.0 application, renderer, dependency lockfile, and `.mgu-build/encyclopedia/state` on your selected external backup. Extract the ZIP outside `C:\MGU`, then run the included reviewed installer in Windows PowerShell 5.1:

```powershell
Set-Location C:\MGU
$archive = Join-Path $env:USERPROFILE 'Downloads\mgu-encyclopedia-publishing-system-v0.7.0.zip'
$stageDir = Join-Path $env:TEMP ('meps-v070-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
Expand-Archive -LiteralPath $archive -DestinationPath $stageDir
& (Join-Path $stageDir 'install-meps-v0.7.0.ps1') -Root 'C:\MGU'

$tests = Get-ChildItem -LiteralPath '.\tools\encyclopedia-publisher\tests' -Filter '*.test.mjs' -File | Select-Object -ExpandProperty FullName
node --test $tests
```

The installer creates a local copy of the application under your user profile before writing. It does not run a build. Confirm the full renderer and browser acceptance checks in your actual repository; the dependency-free tests here use isolated fixtures. If the PowerShell execution policy blocks a reviewed script, run it through a separate `powershell.exe -NoProfile -ExecutionPolicy Bypass -File` process rather than changing machine-wide policy.

## Commands

```powershell
Set-Location C:\MGU
node .\tools\encyclopedia-publisher\audit-meps.mjs --audit
node .\tools\encyclopedia-publisher\audit-meps.mjs --recover
node .\tools\encyclopedia-publisher\audit-meps.mjs --prune-stale PLAN_DIGEST_FROM_CURRENT_AUDIT
node .\tools\encyclopedia-publisher\build.mjs --collection library/encyclopedia/biographies/entertainment-figures --incremental --dry-run
```

`--audit` reports manifest and preview hashes, ownership, source changes, missing sources and outputs, and catalog status. It prints a JSON `planDigest` and lists cleanup `candidates`. Exit status is nonzero when an audit error is present. Source absence and a stale catalog are visible warnings. No files are written by audit.

`--prune-stale` requires the exact digest from a fresh, reviewed audit. It is limited to preview HTML recorded in the private manifest, with a missing source and a matching owner marker and output hash. Any other audit error or a catalog still referencing a candidate blocks cleanup. A full-root collection build refreshes the catalog before cleanup when necessary. Dates in the independent verified-date register are retained. All deletions and the corresponding manifest update participate in one recoverable transaction. Retain the audit output with your release record.

`--recover` inspects unfinished transaction journals under `.mgu-build/encyclopedia/recovery/`. It finalizes a complete transaction or restores the previous bytes for an interrupted one. If any destination differs from both recorded before and after hashes, it stops without writing and preserves the journal for manual reconciliation. An unfinished journal blocks all MEPS builds and audits until recovery succeeds. Stop other writers before running recovery; never remove the lock directory or recovery journal merely to bypass this gate.

## Acceptance and limitations

Dependency-free validation on Node.js 22.16.0: 59 tests passed, including the original 54 and five focused audit and recovery tests. (Re-run the suite after any local changes.) The transaction images are stored in private build state; verify that `.mgu-build` stays excluded from deployment and is included in a complete operational backup. New journaled transactions can be recovered after forced termination; v0.6.0 transactions interrupted *before* this upgrade have no v0.7.0 journal and require manual inspection. A filesystem or hardware failure that loses already synced directory metadata is outside the guarantee of this preview workflow. The tool never promotes preview files to the production website. Windows PowerShell installation, production-sized builds, the central renderer, and browser behavior must be accepted in the actual MGU environment before locking v0.7.0.
