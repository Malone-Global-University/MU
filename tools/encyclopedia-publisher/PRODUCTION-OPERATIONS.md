# MEPS v1.0.0 — Production Operations

## Purpose and prerequisites

MEPS converts eligible Encyclopedia Markdown into static HTML, applies MGU presentation templates and manages selected local publication. It is not an editor, editorial approval system, SSR server or remote deployment tool. It runs from the Windows PowerShell 5.1 operator environment using the repository's existing Node.js 22 and npm dependencies. Keep the root `package.json`, `package-lock.json`, installed dependencies, central `component/mgu-markdown-renderer.mjs` (identity `mgu-website-markdown-renderer`, version `1.1.0`) and shared website assets intact. The full application archive is not a standalone copy of the entire MGU website.

Stop active builds/previews and extract the archive outside `C:\MGU`. Run the included installer:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\install-meps-v1.0.0.ps1 -Root 'C:\MGU'
```

The process-specific execution policy does not change machine policy. The installer backs up and replaces the application directory only. It does not merge local changes, install dependencies, migrate content, delete build state, modify Git policy or publish articles. Preserve the reported backup until final acceptance.

## Daily commands

```powershell
Set-Location C:\MGU
$folder = 'library/encyclopedia/biographies/entertainment-figures'
# Preview (private only)
node .\tools\encyclopedia-publisher\build.mjs --collection $folder --incremental
# Publish selected Markdown-backed pages to local website tree
node .\tools\encyclopedia-publisher\build.mjs --collection $folder --publish
```

Use the preview server when useful (`node .\tools\encyclopedia-publisher\preview.mjs --collection $folder`, then http://127.0.0.1:4173/). Stop it using Ctrl+C. Use `--source` with an article path for one article, `--folder` for articles recursively (no directory pages), or `--collection` for a collection with authored Markdown indexes. Preview-only single/folder commands may reject already collection-managed sources; use the collection build in that case. Production mode supports single-article publication for those sources. No need to add `--incremental` when publishing.

Add `--dry-run` for a read-only plan; add `--diagnostics` only when editorial notices are wanted. The older `--validate` spelling is an alias for optional diagnostics. These are not mandatory steps. Existing unmanaged HTML is protected unless explicitly adopting/replacing Markdown-backed files using `--replace-existing`. Use the smallest intended scope and inspect the dry run before replacement. HTML-only files and HTML-only directory indexes remain intact. Generated JSON catalog stays private. No automatic production deletions, Git operations or remote deployment.

## Production results and conflicts

`CREATED`, `UPDATED` and `REPLACED` denote planned or completed HTML writes depending on dry-run mode. `ADOPTED` records ownership of identical existing bytes, `UNCHANGED` needs no production rewrite, and `PROTECTED` skips unmanaged HTML. Inspect the final `PASS`/`FAIL` summary, not just individual validation lines. If a production conflict occurs, preserve and reconcile the external edit; do not erase the manifest to force adoption. Source/dependency changes, invalid paths, missing required assets, unsafe rendered output, corrupt state or a pending recovery transaction may block a build. The 256 MiB production planning limit and existing renderer/build limits are unchanged; use smaller scopes for large collections.

## Backup and repository policy

The publication journal and before-image backups are operational data, not website content. Keep them local and backed up separately. Keep `.mgu-build` out of the public deployment. Do not delete existing backups or state during an upgrade. Preserve `.mgu-build/encyclopedia/state/production-manifest.json`, `build-manifest.json`, `verified-publication-dates.json` (if present), and associated preview files as a coherent snapshot. If ownership state is lost, existing HTML may be treated as unmanaged. Do not blindly untrack the entire `.mgu-build` tree; decide state-sharing policy separately, especially when operating from more than one checkout. The production manifest's byte hashes must agree with the corresponding HTML. Git line-ending conversion can affect these hashes.

### Optional one-time Git housekeeping

The December 1 production commit included the generated backup directory. To keep those backups on disk while excluding them from future commits, first ensure there is an external backup of the private state and no active MEPS transaction. Add this one line to the repository root `.gitignore` (retain all existing rules):

```gitignore
/.mgu-build/encyclopedia/publication-backups/
```

From `C:\MGU`, untrack only the existing publication backup subtree, then inspect the staged changes:

```powershell
git rm -r --cached --ignore-unmatch -- .mgu-build/encyclopedia/publication-backups
git add -- .gitignore
git --no-pager diff --cached --stat
```

`--cached` leaves the local files on disk. If Git refuses because of other staged edits, review rather than force. This stages removal of the backup copies from the next repository snapshot; it does not erase past Git history. Other already-staged changes are not cleared. Commit only the intended changes after reviewing them. No history rewrite is required. No Git operation is performed by the installer. Retain all manifests and date records; review their tracking separately. Git ignore rules do not exclude files from non-Git deployment tooling; configure the deployment source to omit private operational data.

## Recovery and audit

```powershell
node .\tools\encyclopedia-publisher\audit-meps.mjs --audit
```

This is a private preview-state audit, not an editorial check or a full production audit. Stale previews are reported; `--prune-stale` with the current audit plan digest is optional and only removes verified owned stale previews. `--recover` resolves pending transaction journals after active processes have stopped. If a stale lock remains after an interruption, confirm no writer is active before removing only that stale lock. Never remove a pending journal as a shortcut. Before-image snapshots support interrupted/failed transaction recovery; deliberately reverting a previously completed publication is a separate Git/state reconciliation operation, not an automatic historical rollback. See the production milestone guide for details, including the Windows directory-sync limitation.

## Final v1.0.0 acceptance

Run these commands after installation, with no other MEPS process active:

```powershell
Set-Location C:\MGU
$tests = Get-ChildItem .\tools\encyclopedia-publisher\tests -Filter *.test.mjs -File
node --test $tests.FullName
$folder = 'library/encyclopedia/biographies/entertainment-figures'
node .\tools\encyclopedia-publisher\build.mjs --collection $folder --publish --dry-run
```

Expected suite: 120 tests, 119 pass, zero fail, one expected case-insensitive filesystem skip. The dry run must write nothing. For the previously accepted 222-page collection, if content, dependencies and production files are unchanged, expect 222 unchanged production pages and no create/update/replace actions. A first run may rerender because application fingerprints include the changed version-labelled source files. If actual edits have occurred, review the reported differences normally. Do not repeat the initial mass replacement just to test v1.0.0. Confirm a representative preview and production page display as intended. Record actual results before locking the release. Public deployment occurs through the operator's normal Git workflow, not MEPS.
