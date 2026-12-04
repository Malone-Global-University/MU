# MEPS v0.8.0 — Optional Publication Diagnostics

> Historical milestone reference. For current installation and publication policy, use the v1.0.1 README and PRODUCTION-OPERATIONS.md.

MEPS is a static site publisher. It prepares HTML previews from eligible Markdown, applies the shared presentation shell, and maintains collection state. An approved MGU Article Metadata Standard is not a release prerequisite. Editorial consistency and link completeness are decisions for authors and reviewers, not conditions for a successful build.

## Ordinary publishing

From `C:\MGU` in Windows PowerShell 5.1:

```powershell
$folder = 'library/encyclopedia/biographies/philosophical-figures'
node .\tools\encyclopedia-publisher\build.mjs --collection $folder --incremental --dry-run
node .\tools\encyclopedia-publisher\build.mjs --collection $folder --incremental
```

The normal build does not run optional Markdown inspection or link diagnostics. Metadata fields are optional. The display title is derived from usable YAML `title`, the first H1, another heading, or a humanized source name. Unusable optional fields are ignored and sensible defaults applied. If front matter cannot be parsed safely, the complete source is passed to the renderer as Markdown. Existing HTML-only pages remain authored HTML and are never rewritten by MEPS.

A leading H1 matching the display title moves to the hero. Other H1 headings are displayed as H2 to keep the generated page shell valid. Different heading hierarchy, absent optional fields, link targets or editorial formatting do not stop publication. Raw HTML is passed to the installed Markdown renderer, which currently escapes it into visible text; use Markdown links if a clickable link is intended.

## Optional review

```powershell
node .\tools\encyclopedia-publisher\build.mjs --collection $folder --incremental --diagnostics --dry-run
```

`--diagnostics` works with `--source`, `--folder`, and `--collection`; `--validate` is retained as a nonblocking alias for the previous candidate. Remove `--dry-run` to publish the same collection preview while printing notices. Diagnostics include parsed optional metadata inconsistencies, renderer inspection notices, citation and local anchor notices, and, in collection mode, same-site Encyclopedia link and fragment checks. Targets can be planned Markdown pages, owned previews, or existing authored HTML. Remote sites and unrelated routes are not crawled. A `WARNING` does not change the build exit status or prevent promotion. If the diagnostic pass itself fails, it prints `DIAGNOSTICS_UNAVAILABLE` and the valid publication proceeds.

The v0.7.0 `audit-meps.mjs --audit` remains the separate read-only manifest and preview integrity audit. It is not an editorial validation command.

## Technical failures that still stop a build

- The renderer fails, produces an invalid result, or exceeds configured source and collection limits.
- A source cannot be decoded as UTF-8, or a rendered page cannot satisfy the safe generated HTML contract.
- An output route collides, an image required by the installed renderer is missing or unsafe, a path escapes the repository, or a source/output symlink would compromise isolation.
- Existing preview ownership, build state, recovery journal, concurrent writer lock, or source/dependency snapshot cannot be trusted.

Path eligibility and the current renderer's image policy remain technical boundaries. The version does not migrate authored HTML to Markdown, write live website files, or impose an editorial metadata schema.

## Installation and acceptance

Stop MEPS processes, extract the full application refresh outside `C:\MGU`, and run `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\install-meps-v0.8.0.ps1 -Root 'C:\MGU'` from the extracted directory. The installer backs up the current publisher and refreshes only publisher files. It refuses an active write lock or pending recovery, but does not require exact historical hashes or README text. Follow with the full Node test suite and browser inspection on Windows. The package reuses the installed repository dependencies and shared assets.
