# MEPS v0.6.0 — Incremental Publication

> Historical milestone reference. For current installation and publication policy, use the v1.0.1 README and PRODUCTION-OPERATIONS.md.

Release candidate | November 28, 2026 | Internal MGU website infrastructure

## Scope and baseline

Upgrade the restored v0.4.0 collection implementation. This is a guarded overlay, not a standalone replacement for MEPS. The original v0.4.0 ZIP was unavailable in the build environment; the three replaced files were taken from the retained v0.4.0 collection implementation in the archived v0.5.0 ZIP. The installer requires exact SHA-256 matches for those three installed files and a v0.4.0 README before making changes. If any hash differs, stop and reconcile against the original archive. No search, renderer, CSS, preview-server, presentation or editorial source files are installed or modified. No dependencies are added. Existing preview and publication-date state are preserved at installation.

## Installation

Stop the preview server and other MEPS writers. Preserve v0.4.0 externally, including the application directory, central renderer and CSS, root npm manifests and lockfile, private manifest and date register. Select your actual external backup drive. Extract this ZIP to a temporary directory outside `C:\MGU` and run its installer from PowerShell 5.1. Do not expand directly into the repository: that bypasses the checks. The installer also makes a local application backup under your user profile. It does not run builds.

```powershell
Set-Location C:\MGU
$zip = "$HOME\Downloads\mgu-encyclopedia-publishing-system-v0.6.0.zip"
$stage = Join-Path $env:TEMP ('meps-v060-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
Expand-Archive -LiteralPath $zip -DestinationPath $stage
& (Join-Path $stage 'install-meps-v0.6.0.ps1') -Root 'C:\MGU'
```

If script policy blocks the reviewed installer, invoke it in a separate process using `powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $stage 'install-meps-v0.6.0.ps1') -Root 'C:\MGU'`. Do not change machine-wide execution policy.

## Operating commands

```powershell
Set-Location C:\MGU
$folder = 'library/encyclopedia/biographies/entertainment-figures'
node .\tools\encyclopedia-publisher\build.mjs --collection $folder --incremental --dry-run
node .\tools\encyclopedia-publisher\build.mjs --collection $folder --incremental
node .\tools\encyclopedia-publisher\build.mjs --collection $folder --incremental
node .\tools\encyclopedia-publisher\preview.mjs --collection $folder
```

First run seeds the cache from actual validation/rendering; the second unchanged run should report zero rendered, all eligible pages reused, and zero files written. An existing v0.4.0 manifest is accepted but does not contain the cache. Stop on nonzero exit. The `--incremental` switch is opt-in and collection-only. Without it, the original full build is retained and also refreshes cache metadata. `--source` and `--folder` behavior remains unchanged. Preview mode only; do not deploy preview HTML. Preview server must be restarted after a rebuild.

## Functional design

- Scan eligible source paths and hash source bytes. Cache reuse requires matching source, output ownership and SHA-256, verified and declared dates, cached metadata integrity, and dependency fingerprints. Missing cache or output causes render; unexpected output edits fail rather than overwrite. Existing asset validation remains active on cached images.
- Store only normalized metadata, image paths, diagnostics and checksum in the private manifest's optional `cache` field; no full Markdown or rendered HTML stored in the manifest. Schema version 1 retained. Reused pages do not invoke the renderer. A changed direct child title, description or membership invalidates its directory listing; body-only edits do not. Missing authored index is still reported, not synthesized.
- Full-root build updates the global catalog when bytes differ. Partial collections never overwrite the global catalog and mark existing catalog stale. Rebuild parent scope or root after changes requiring parent index updates. Catalog remains an inventory, not a search index.
- The CLI reports VALIDATED (rendered), REUSED (verified cache hit), STALE (not in current eligible scope), POSSIBLE_RENAME (unique exact content hash match among removed and new articles in the same scan). Renames are not proof of identity; no verified dates transferred. Stale outputs and manifest ownership are retained for review, never automatically removed. Stale output status is `owned`, `missing` or `modified-or-unowned`. The preview route registry uses current eligible sources at startup.
- The commit rechecks manifest/date-register hashes, dependency fingerprints, source and directory membership, source bytes, images and preview ownership under the existing lock. Only changed bytes are staged in incremental mode; original rollback mechanism is retained. A zero-write commit does not rewrite the manifest or catalog. The lock is not protection from arbitrary external writers; do not edit during build.
- Fingerprints cover Node version, root npm manifests, project source modules, build/config, both templates, central renderer and existing shared shell assets. Dependency changes conservatively invalidate all affected-scope pages. Installed node_modules bytes are not independently hashed; reinstall from the pinned lockfile and run a full rebuild if they were changed outside normal package management. Shared asset changes can invalidate pages even when rendered HTML bytes remain identical.

## Acceptance

Run the complete suite in your actual restored Windows repository:

```powershell
Set-Location C:\MGU
$tests = Get-ChildItem -LiteralPath '.\tools\encyclopedia-publisher\tests' -Filter '*.test.mjs' -File | Select-Object -ExpandProperty FullName
node --test $tests
```

Container tests: 54 passed (40 existing dependency-free core/batch/collection tests, 14 new incremental tests), Node 22.16.0. New tests use isolated temporary files and injected render functions; no real renderer/npm integration or Windows PowerShell execution was possible in the build environment. The local full suite and browser acceptance remain mandatory. Confirm the first collection build, unchanged second build, source change in a disposable test collection, changed membership, and full-root catalog generation. The partial entertainment collection with legacy index.html alone cannot demonstrate authored directory generation. Use an approved index.md or disposable test collection. Do not edit authoritative biographies merely to benchmark.

## Limitations and next milestone

The 128 MiB cap on newly prepared HTML remains; a cold full-root build may still exceed it. Source and output hashes still require filesystem reads, so speedup must be measured locally. No production deployment or broad filesystem cleanup is included. Stale ownership is reported for controlled review; explicit cleanup and crash recovery belong to v0.7.0. Cross-reference validation remains v0.8.0. Caught I/O failures use the existing rollback; power loss or forced termination requires manual inspection. Retain the pre-upgrade private manifest and date register with the external baseline for full rollback, and archive the accepted v0.6.0 snapshot before starting v0.7.0.
