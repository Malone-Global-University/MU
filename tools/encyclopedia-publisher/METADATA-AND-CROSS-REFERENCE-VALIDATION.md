# MEPS v0.8.0 — Metadata and Cross-Reference Validation

Release candidate | December 1, 2026 | Internal MGU Encyclopedia SSG

## Purpose and operating command

Run an opt-in validation pass while preparing a collection. The same validated pages and cache used by the ordinary build are examined before any files are written. A dry run produces actionable findings without changing preview output or private state:

```powershell
Set-Location C:\MGU
$folder = 'library/encyclopedia/biographies/philosophical-figures'
node .\tools\encyclopedia-publisher\build.mjs --collection $folder --incremental --validate --dry-run
```

The command exits nonzero on a validation error, and the collection is not committed. Once the errors are resolved, remove `--dry-run` to build with the validation gate. The option is collection-only. Without `--validate`, the accepted v0.7.0 publication behavior remains available for legacy collections. For a full Encyclopedia check, set `$folder = 'library/encyclopedia'`; the existing prepared-HTML size limit applies.

## Checks added in v0.8.0

- Re-read each current source, including files whose HTML is reused from the incremental cache. Parse its front matter through the existing YAML adapter. Report missing modern fields or a legacy source without front matter for editorial review; flag a contradictory biography `type` or a cached/rendered title mismatch as an error. A difference between front matter title and the first H1 is a review warning. Existing YAML syntax, field-type, date and renderer checks remain in force.
- Inspect links in the final generated HTML, including generated directory entries, TOC links and citations. Check same-site Encyclopedia targets and fragments against prepared pages, verified preview pages and existing authored HTML. Recheck them under the write lock just before collection promotion. A link to an older HTML-only biography remains valid if its file exists; conversion of HTML to Markdown is not required.
- Report missing Encyclopedia targets, absent target fragments, and links still pointing to `.md` as errors. Report a source Markdown target with no generated or authored HTML as an unbuilt-target warning. External links, other MGU departments, runtime query routes and live host routing are outside this validator's scope.
- Check cached pages against their preview ownership marker before using them as a reference target. Validation does not change sources, existing authored HTML, dates, catalog, or the private manifest during a dry run.

## Metadata authority and release gate

The approved `mgu-article-metadata-standard.md` was not present in the supplied project or available Library files. This release therefore uses the known provisional MEPS adapter and **does not claim certification against an approved editorial schema**. Missing `title`, `description`, and `type` are review warnings, including for legacy content; no missing value or historical date is invented. Once the authoritative standard is supplied, align required fields, allowed values, aliases, and `related` semantics before making schema-level claims or locking the milestone.

The validation step does not verify the live server's extensionless routing, fetch remote links, or approve the migration of a manual `index.html` to generated output. It does not deploy previews to production. Review the diagnostics before deciding whether a broken link is an editorial error, an unfinished article, or a deliberate route handled outside MEPS.

## Installation and verification

The ZIP is a guarded overlay for the supplied v0.7.0 application. Extract it outside `C:\MGU` and run `install-meps-v0.8.0.ps1 -Root 'C:\MGU'` from the extracted directory. The installer verifies the unchanged v0.7.0 baseline files, requires the new paths to be absent, stops on a live build lock or pending recovery transaction, and backs up the application before writing. It does not run a build. If a hash differs, reconcile the actual installed source rather than bypassing the check.

The dependency-free suite passed **66 tests** in the build workspace on Node.js v24.22.3 (59 retained v0.7.0 tests and seven new validation tests). Tests cover legacy HTML targets, missing pages and fragments, cached preview integrity, Markdown target URLs, metadata contradictions, and a target removed between validation and promotion. Complete repository tests, actual renderer integration, a representative Windows collection dry run, and browser inspection remain local acceptance gates.
