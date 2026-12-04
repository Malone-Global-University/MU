# MGU Encyclopedia Publishing System (MEPS) v0.9.0

> Historical milestone reference. For current installation and publication policy, use the v1.0.1 README and PRODUCTION-OPERATIONS.md.

**Milestone:** Production Publication and Staging  
**Release date:** 2026-12-01  
**Status:** Release candidate — Windows repository acceptance pending

MEPS is a static site generator. Markdown is the source; generated HTML uses the existing MGU shared renderer and presentation templates. Preview is the default. Production publication is explicit. Editorial diagnostics remain optional, never a publication gate. No server-side rendering, new npm dependencies, automatic Git commands or editorial metadata standard.

## Installation

Stop active MEPS builds and preview servers. Extract the full package outside `C:\MGU`. From the extracted folder:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\install-meps-v0.9.0.ps1 -Root 'C:\MGU'
```

The installer backs up and replaces only `tools/encyclopedia-publisher`. No historical hashes or README matching. Local custom publisher files are retained in the backup, not merged automatically. It reuses the current root npm dependencies and shared website components. Do not install over an active or pending recovery transaction.

## Normal workflow

```powershell
Set-Location C:\MGU
$folder = 'library/encyclopedia/biographies/entertainment-figures'
node .\tools\encyclopedia-publisher\build.mjs --collection $folder --incremental
node .\tools\encyclopedia-publisher\preview.mjs --collection $folder
```

Browse http://127.0.0.1:4173/ and stop the preview server with Ctrl+C. This still writes only private previews and state. To inspect production actions without writing:

```powershell
node .\tools\encyclopedia-publisher\build.mjs --collection $folder --incremental --publish --dry-run
```

To publish new or MEPS-managed HTML to the local website tree:

```powershell
node .\tools\encyclopedia-publisher\build.mjs --collection $folder --incremental --publish
```

Production HTML has `index, follow` and no preview ownership marker; previews retain `noindex, nofollow`. Inspect the local Git diff and commit/push separately if desired. `--publish` is incremental automatically. `--source` selects a single article even if it is collection-managed; `--folder` selects articles recursively without directory indexes; `--collection` includes Markdown-backed indexes. A full Encyclopedia collection is `library/encyclopedia`. Legacy HTML-only articles and directories remain untouched. No production deletions. The generated catalog remains private; it is not a complete index of legacy HTML and is not promoted automatically.

Existing unmanaged HTML is reported as `PROTECTED`. For intentional adoption, use `--replace-existing` with `--publish`, ideally first with `--dry-run` on a single article or small scope. This can replace existing HTML only where a selected Markdown source exists, including an authored `index.md` in collection mode. Managed HTML edited outside MEPS remains a conflict even with this flag. See [PRODUCTION-PUBLICATION-AND-STAGING.md](PRODUCTION-PUBLICATION-AND-STAGING.md).

## Testing

```powershell
Set-Location C:\MGU
$tests = Get-ChildItem .\tools\encyclopedia-publisher\tests -Filter *.test.mjs -File
node --test $tests.FullName
```

The release adds 17 dependency-free production tests and one actual-renderer test. Acceptance requires a full Windows suite and a representative production dry run, publication and review. A fixture-based test suite does not prove actual live repository publication. No live files are published by the test suite.

## Reference documents

- [Production Publication and Staging](PRODUCTION-PUBLICATION-AND-STAGING.md): v0.9.0 operational specification.
- [Optional Publication Diagnostics](OPTIONAL-PUBLICATION-DIAGNOSTICS.md): retained v0.8.0 policy, historical installation instructions.
- [Publication Auditing and Recovery](PUBLICATION-AUDIT-AND-RECOVERY.md): retained preview audit and recovery background; recovery now also handles v0.9 production transactions.
- [Incremental Publication](INCREMENTAL-PUBLICATION.md): retained incremental build mechanics.
- [Historical v0.8.0 README](README-v0.8.0.md): historical reference only. This README and production specification supersede older operating instructions where they differ.
