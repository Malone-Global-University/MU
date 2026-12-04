# MGU Encyclopedia Publishing System (MEPS) v0.8.0

> Historical milestone reference. For current installation and publication policy, use the v1.0.1 README and PRODUCTION-OPERATIONS.md.

**Milestone:** Optional Publication Diagnostics — isolated preview implementation candidate  
**Release date:** 2026-12-01  
**Classification:** Internal MGU website infrastructure  
**Canonical project:** `C:\MGU\tools\encyclopedia-publisher\`

## v0.8.0 operating policy

MEPS converts eligible Markdown to HTML with shared presentation templates and manages isolated previews. Front matter, title, description, type, heading order and editorial style are optional. A display title is taken from front matter, the first heading, or the source filename; additional H1 headings appear as H2 in the generated page. The Markdown source is unchanged. Raw HTML in Markdown is processed by the installed renderer (currently displayed as escaped text); it is not itself a publication error. Existing authored HTML pages remain untouched.

Use `--diagnostics` on `--source`, `--folder`, or `--collection` for optional metadata, heading, citation and local link notices. `--validate` is accepted as a legacy alias and has the same nonblocking behavior. A normal build runs without the optional inspection. Read [OPTIONAL-PUBLICATION-DIAGNOSTICS.md](OPTIONAL-PUBLICATION-DIAGNOSTICS.md) for the precise scope and limits. MEPS has no prerequisite MGU Article Metadata Standard. Publication still stops for rendering failures, unsafe content or paths, collisions, missing required assets, unowned output, corrupt state, and source or dependency changes during a build.

## Historical release information

The sections below document retained workflows from earlier versions; the v0.8.0 operating policy above governs where descriptions differ.

## 1. Release scope

v0.4.0 adds opt-in collection previews, deterministic global catalog generation, Markdown-authored directory candidates, migration reporting and a durable private manifest. It introduces no npm dependencies or production publishing.

The retained v0.3.1 baseline corrects two presentation defects reported during v0.3.0 acceptance: bracket-numbered reference paragraphs now provide citation jump targets, and an authored navigation-only Contents section is omitted from generated article HTML and the sidebar entries. Markdown sources are unchanged. No layout dimensions or npm dependencies have changed.

v0.3.0 upgrades the actual v0.2.0 batch publisher with content-derived section anchors, linked numbered citations, authored Markdown cross-references, local raster images with captions, native mathematical notation, and improved print styles. The accepted centered 900px article and bottom navigation, independent left sidebar, shared hero, automatic Overview and centered 2rem H2 headings are retained. The accepted full-width table correction is consolidated. Single and batch workflows, ownership checks, dry-run behavior and preview isolation remain unchanged.

Markdown remains the authoritative source. Neither the build nor the preview server writes into `library/encyclopedia/`. Generated HTML is deliberately marked `noindex, nofollow` and belongs under `.mgu-build/encyclopedia/preview/`. This milestone is a batch **preview** publisher, not a production promotion utility. Do not copy preview HTML to public locations. Catalogs, directory candidates and persistent private state are now supported in collection mode. Production promotion and site-wide search remain later milestones.

## 2. Upgrade and dependencies

This full v0.8.0 application refresh is based on the installed Windows publisher. Stop running MEPS processes, extract the ZIP outside `C:\MGU`, and run the included installer from the extracted directory. It backs up the publisher directory, copies only publisher files, and does not require historical file hashes or a README match. It does not modify articles, shared components, npm files, previews or private state.

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\install-meps-v0.8.0.ps1 -Root 'C:\MGU'
```

The acceptance refresh updates legacy tests to the v0.8.0 policy and corrects runtime version labels. No rendering, diagnostics, recovery or publication logic is changed. The full Windows regression suite and browser inspection remain necessary for formal acceptance. The next incremental collection build may refresh fingerprints because publisher source files changed.

Use the existing Node.js 22 environment and root dependencies `markdown-it@15.0.3`, `yaml@2.8.2`, `parse5@7.3.0`. The shared renderer is upgraded to v1.1.0 and now imports KaTeX. If a compatible KaTeX 0.16 release is already installed for the Markdown Editor, reuse it; otherwise install the pinned version from the repository root:

```powershell
npm ls katex --depth=0
# Only if KaTeX 0.16 is absent:
npm install --save-exact katex@0.16.22
```

Do not replace the root package manifests or install a second nested dependency tree. Math is generated as native MathML at build time: no CDN, client-side JavaScript or external font bundle is required. Review and preserve the resulting root lockfile.

## 3. Build an article-only batch (legacy mode)

All commands are Windows PowerShell 5.1 compatible. Select a repository-relative subject folder; no trailing slash is required.

```powershell
Set-Location C:\MGU
$folder = 'library/encyclopedia/biographies/entertainment-figures'
node .\tools\encyclopedia-publisher\build.mjs --folder $folder --dry-run
```

The dry run discovers eligible Markdown recursively, applies optional metadata defaults, renders with the real website renderer, checks generated HTML integrity, and checks every output's ownership. It does not create directories or write preview files. Inspect the `SKIP`, `FAIL`, `VALIDATED` and summary lines. A nonzero `$LASTEXITCODE` indicates failure; resolve it before building. Warning-only metadata diagnostics do not fail a preview.

```powershell
if ($LASTEXITCODE -ne 0) { throw 'MEPS batch dry run failed.' }
node .\tools\encyclopedia-publisher\build.mjs --folder $folder
if ($LASTEXITCODE -ne 0) { throw 'MEPS batch build failed; inspect the summary.' }
```

Every generated preview mirrors the original hierarchy, for example:

```text
library/encyclopedia/biographies/entertainment-figures/cab-calloway.md
    -> .mgu-build/encyclopedia/preview/library/encyclopedia/biographies/entertainment-figures/cab-calloway.html
```

The same filename in different subject folders is permitted. Existing live HTML is neither replaced nor adopted. Broader scopes such as `library/encyclopedia/biographies` and `library/encyclopedia` are supported, subject to the validation and memory limits below. Begin with a representative collection before increasing scope.

## 4. Review the batch in a browser

Stop any previously running MEPS preview server with Ctrl+C, then start:

```powershell
node .\tools\encyclopedia-publisher\preview.mjs --folder $folder
```

Visit `http://127.0.0.1:4173/`. A local review page lists every eligible generated preview in the selected scope. It is not an Encyclopedia index and is never written to the website. Both `.html` and extensionless article URLs within the selected collection are served. The server verifies output ownership at startup and on article requests, and rejects unknown article paths. All selected articles must have generated previews before the server starts. If articles are added or removed, rebuild and restart the server to refresh its route list. The list is a snapshot, not a guarantee that previews reflect subsequently edited Markdown; rebuild after edits.

Existing shared assets beneath `component/`, `image/`, `font/`, and `fonts/` remain accessible through the existing extension whitelist. Production article routes outside the batch, directory listings, raw Markdown, project files and unrelated repository files are not served as article previews. This is a loopback-only local review server, not a public server. Existing external or out-of-scope links may not resolve locally. Ctrl+C stops the server.

Single-article workflow remains available for articles not yet managed by the collection manifest:

```powershell
$article = 'library/encyclopedia/biographies/entertainment-figures/cab-calloway.md'
node .\tools\encyclopedia-publisher\build.mjs --source $article --dry-run
node .\tools\encyclopedia-publisher\build.mjs --source $article
node .\tools\encyclopedia-publisher\preview.mjs --source $article
```

## 5. Eligibility and failure policy

- Exactly one `--source`, `--folder`, or `--collection` is required. The approved source root is `library/encyclopedia`. Both use the same v0.1.0 lowercase kebab-case path policy; no absolute paths or traversal. The batch is a snapshot of the eligible sources at discovery time. Article-only discovery intentionally excludes `index.md` (collection mode processes authored indexes separately), README and other reserved documentation names, draft/private/archive folders, legacy `markdown/` and `content/`, assets/data, tests/templates and noncanonical directories. Symlinks/junctions are not traversed. Excluded subtrees are reported once rather than walked; other file extensions are ignored. Review the exclusion report for any collection naming exceptions before acceptance. File extension alone does not establish editorial publication approval.
- Source and preview route collisions, invalid UTF-8, renderer failures, unsafe rendered output and unowned or externally modified previews block the batch. Optional metadata and editorial inconsistencies do not block publication. Empty collections fail explicitly. All selected articles are prepared and checked before any preview file is replaced. The accumulated rendered HTML is bounded at 128 MiB to avoid unbounded preparation memory; if reached, split into smaller subject folders. The existing per-article 200,000 UTF-16 code-unit limit and 900,000-byte source file limit apply.
- Single and batch writers share the same `.mgu-build/encyclopedia/.write-lock`. Under the lock, the publisher rechecks sources and ownership before writing and again before each replacement. Each file uses same-filesystem temporary staging and rename. **A batch is not an all-or-nothing filesystem transaction:** an I/O failure or concurrent external modification after earlier writes may leave some new previews alongside earlier previews. The program reports completed writes and returns nonzero on failure. Resolve the error and rerun; no automatic deletion or production rollback is attempted. Do not edit/move source or output directories while a build is running. Inspect a stale lock before removing it manually, only when no writer is active.
- The existing `MEPS-PREVIEW-1` ownership marker is retained for compatibility with accepted v0.1.0 previews. It is an accidental-edit guard, not authentication. Do not manually edit generated output. Stale previews are not deleted when sources disappear; the batch preview only exposes current eligible sources at server startup. Full stale-output management is deferred.
- There is no metadata-standard prerequisite. Missing or unusable optional fields use defaults; unknown dates are not invented. A usable YAML description populates the hero when available. An Overview heading is generated above leading prose. Raw HTML syntax is passed to the renderer; the installed renderer displays it as text. Images, math and descriptive section anchors are enabled in the MEPS presentation pipeline.

## 6. Presentation authoring contract

### Descriptive section anchors

`## 1. Early life and family background` produces `#section-early-life-and-family-background`. Unique unchanged heading text retains its anchor across insertion, reordering and changes to the leading section number. Duplicate normalized headings receive `-2`, `-3`, etc.; avoid duplicate headings where external deep links matter. Renaming a heading changes its anchor. The old ordinal subsection anchors (`mgu-heading-2`, etc.) are retired; these were preview-only, not durable published identifiers. The hero and generated Overview retain their previous IDs. The sidebar always uses the generated IDs. Broken authored local anchors generate warnings.

### Cross-references

```markdown
- [Louis Armstrong](louis-armstrong.md)
- [Alan Turing](/library/encyclopedia/biographies/scientific-figures/alan-turing.md)
- [Early life](#section-early-life-and-family-background)
```

Eligible relative or root-relative Encyclopedia `.md` links are converted to canonical extensionless article routes; `index.md` links become directory URLs ending in `/`. Fragments are retained. Ordinary web links are unchanged. Unlinked names in See also remain plain text: no title guessing or content rewriting. Existing links to articles outside the selected batch may not open in local preview. This release does not crawl the site or verify the existence of cross-article targets; catalog-based cross-reference checking is deferred.

### Citations and references

```markdown
A documented claim. [1, 2]

A second documented claim. [1–3]

## References and further reading

1. First source.
2. Second source.
3. Third source.
```

Within a recognized References, References and further reading, Sources, Sources and references, or Bibliography section, direct ordered list items and explicitly bracket-numbered paragraphs or list entries establish reference targets. Inline `[1]` is linked in full; adjacent `[1][2][3]` markers link separately. Grouped citations retain their punctuation; for a range, both printed endpoints link and all intervening numbers must exist. Missing numbers remain plain text with a `REFERENCE_UNRESOLVED` warning; ambiguous duplicate numbers are not linked and produce `REFERENCE_AMBIGUOUS`. External bibliographic links are untouched. Existing links, code, headings, math and reference entries are excluded from automatic linking. This is navigation, not bibliographic fact verification.

### Sidebar-only article navigation

An authored top-level `Contents` or `Table of contents` heading followed exclusively by local anchor navigation lists or paragraphs is suppressed in the published article and removed from the generated sidebar outline. The generated sidebar remains the sole article table of contents. Sections containing substantive prose or non-navigation links are retained to avoid deleting editorial content. All source Markdown remains unchanged.

### Images and captions

```markdown
![Descriptive alternative text](/image/encyclopedia/example.jpg "Caption with attribution or context")
```

An image standing alone in its own paragraph becomes a responsive figure; its Markdown title becomes the caption. Inline images remain inline. Use a nonempty alt description and an existing root-relative raster asset under `/image/` (PNG, JPEG, WebP, GIF). Missing, case-mismatched, empty, oversized (>30 MB), symlinked or out-of-scope image assets fail the CLI build. Remote images, SVG, data URLs and traversal are outside the installed image renderer’s supported asset policy. Raw HTML syntax in Markdown is escaped by the renderer and may appear as literal text. File existence and size are checked, not image decoding or licensing. Authors remain responsible for rights, attribution and accurate captions. No assets are bundled by this release.

### Mathematical notation

```markdown
Inline: $E = mc^2$ or \(a+b\).

$$
\frac{d}{dx}x^n = nx^{n-1}
$$
```

Both dollar and LaTeX-style delimiters are supported. Standalone `$$` or `\[` display blocks should close on their own line. KaTeX typesets with trust disabled, bounded macro expansion and size, and strict parsing. Unsupported or malformed recognized TeX blocks rendering; use fenced code for literal TeX and escape dollar signs when necessary. Native MathML requires a current compatible browser; inspect formulas in print as well as screen. Default non-MEPS renderer consumers retain legacy escaped math and image-disabled behavior unless `features.presentation` is explicitly enabled; KaTeX must now be installed for all imports of the central renderer.

## 7. Acceptance tests and milestone lock

```powershell
node --test .\tools\encyclopedia-publisher\tests\*.test.mjs
```

Previous v0.3.1 packaging verification: 38/38 dependency-free tests passed in Node.js 22.16.0 on Linux (34 previous and four new regression tests). All `.mjs` syntax checks passed. The original Otis Redding Markdown was also processed with a Python Markdown-it-compatible parser and HTML tree adapter invoking the actual JavaScript presentation transformations: one authored Contents section removed, 49 reference targets, 83 citation links, zero citation diagnostics. This is a transformation check, not full production-renderer integration. The full real-renderer suite and browser acceptance still require the Windows repository and its npm dependencies; no additional packages are required. The exact Otis Redding legacy Markdown is included only as a test fixture, with a new real-renderer integration test. Verify article and bottom nav alignment, sidebar contents, full-width tables, citation jumps and external source links after rebuilding. Confirm no production HTML or source Markdown changed. Review `git status --short`.

After successful local tests, document acceptance, commit intended changes and preserve the prior release on the external backup drive with the root manifests and README. Preview-only status is unchanged. No Netlify configuration, production publishing, site-wide search or metadata standard is modified.

## 8. Maintenance inventory

`build.mjs` is the CLI; `src/batch.mjs` coordinates discovery, preparation and promotion; `src/output.mjs` owns output integrity and the shared lock; `src/report.mjs` emits individual and batch reports. `preview.mjs` exposes the local collection review interface. `src/presentation.mjs` owns section IDs, explicit cross-reference rewriting, figures and citations. The other modules retain their existing parser, rendering, template and validation responsibilities. Tests are in `tests/`. `src/collection.mjs` manages directory paths and membership, public-format catalog, date register, private manifest and rollback of caught collection write failures. `templates/directory.html` reuses the shared shell. The shared component and scoped stylesheet remain at their existing canonical locations, not duplicated beneath the publisher.

## 9. v0.4.0 collection workflow

**Start with a subject collection.** The existing `--folder` and `--source` modes are article-only; once a source has a collection-manifest record, rebuild it using `--collection` on its containing directory instead. This prevents article-only builds from bypassing the manifest's ownership hash. Preview with `--collection` to see directory pages. No Git push or deployment is required.

```powershell
Set-Location C:\MGU
$folder = 'library/encyclopedia/biographies/entertainment-figures'
node .\tools\encyclopedia-publisher\build.mjs --collection $folder --dry-run
if ($LASTEXITCODE -ne 0) { throw 'Collection validation failed.' }
node .\tools\encyclopedia-publisher\build.mjs --collection $folder
if ($LASTEXITCODE -ne 0) { throw 'Collection preview build failed.' }
node .\tools\encyclopedia-publisher\preview.mjs --collection $folder
```

At `http://127.0.0.1:4173/`, an authored and generated scope index opens if present, otherwise the review list opens. `/__meps-review` always opens the review list. Stop and restart the server after changes; it is a snapshot.

### Markdown-authored directory pages

Create `index.md` only in directories whose migration you intend to review; this archive creates no live or source indexes. Example for the entertainment collection:

```markdown
---
title: Entertainment Figures
description: Biographies of figures in entertainment and the performing arts.
---
# Entertainment Figures

This collection covers the lives and work of influential entertainment figures.
```

A directory index can derive its display title from YAML, a heading or the directory name; its leading H1 need not match YAML. The introduction and authored links are rendered, followed by generated direct child article and directory links (a child directory must itself have a valid `index.md`). Titles sort by `en-US`, case-insensitive, with a source-path tie-breaker. Directory routes end in `/`; the `.html` route is also available in preview. No descendant articles are duplicated in the parent's generated list. The directory template preserves the shared MGU shell and approved width; directory entries are not an article table of contents. The introduction is not altered to remove manually authored links.

### Migration review

`MIGRATION comparison-required` means both a live `index.html` and a candidate from `index.md` exist. Compare the files manually, retain special introductions, curated links, and institutional navigation, and approve the migration separately. The diagnostic includes the legacy SHA-256 and preview path. `legacy-index-protected` means the existing index has no Markdown counterpart; `missing-index-source` means neither exists. Missing indexes are reported, not synthesized. A new directory candidate is not a migration approval. No existing live HTML is overwritten or adopted; production migration is deliberately not implemented. For example, after building, use VS Code's diff view if available:

```powershell
code --diff "$folder/index.html" ".mgu-build/encyclopedia/preview/$folder/index.html"
```

### Global catalog

Only a successful **full-root** collection build creates the one public-format catalog, isolated in preview. Partial collections do not replace it, and mark an existing full catalog stale. A full-root dry run is recommended before writing; the 128 MiB prepared HTML limit still applies. If exceeded, subject previews remain supported, but global catalog generation requires a later scalable build implementation.

```powershell
$root = 'library/encyclopedia'
node .\tools\encyclopedia-publisher\build.mjs --collection $root --dry-run
if ($LASTEXITCODE -ne 0) { throw 'Full collection validation failed.' }
node .\tools\encyclopedia-publisher\build.mjs --collection $root
if ($LASTEXITCODE -ne 0) { throw 'Full collection build failed.' }
Get-Content '.mgu-build/encyclopedia/preview/library/encyclopedia/data/article-catalog.json' -Raw | ConvertFrom-Json | Select-Object schemaVersion,@{Name='ArticleCount';Expression={$_.articles.Count}}
node .\tools\encyclopedia-publisher\preview.mjs --collection $root
```

Catalog URL: `http://127.0.0.1:4173/library/encyclopedia/data/article-catalog.json`. Restart after a rebuild. Only a full-root collection preview serves a non-stale catalog whose source set and hashes match at startup and whose own output hash matches. The catalog is not a full-text search index. Schema version 1: `articles[]` records contain `id`, `title`, `description`, `contentType`, `language`, `tags`, `hierarchy`, `canonicalUrl`, `uploaded`, `updated`. Unknown optional fields are null/empty; only operator-verified dates appear in catalog dates. No source bodies, absolute paths, diagnostics, private state, or rendered HTML. Catalog records are validated preview candidates, not evidence of public publication. Optional publication notices can be reviewed without delaying preview publication.

### Private manifest and dates

`.mgu-build/encyclopedia/state/build-manifest.json` is durable, private state. It records identity, source/output paths, source/editorial/output hashes, directory membership hash, preview ownership, source-declared and verified dates, evidence, and build fingerprints. Back it up outside the repository together with the optional date register; do not treat it as disposable preview cache. No date is set to the day of a preview build. A CSS or template change never advances a date. Editorial changes also do not establish an updated publication date until verified release evidence exists. Existing source-declared dates remain visibly distinct in state; the catalog emits only verified dates. If a verified date conflicts with a declared one, the verified date takes priority and `--diagnostics` reports the difference. A verified date can supply a missing page footer date. A subsequent build preserves previously recorded verified dates even if the register is absent. Do not invent evidence or dates for older articles.

To enter **independently verified** historical publication dates, manually create `.mgu-build/encyclopedia/state/verified-publication-dates.json` with the following schema, replacing the illustrative path/dates/evidence with actual reviewed records. Null is allowed for unknown dates. The example is not an actual publication claim and is not installed by the ZIP.

```json
{
  "schemaVersion": 1,
  "records": {
    "library/encyclopedia/biographies/example.md": {
      "uploaded": "2025-01-01",
      "updated": null,
      "evidence": "Replace with a specific verified release or archive record"
    }
  }
}
```

The operator verifies evidence; the tool validates date format, ordering and conflict rules, not historical truth. Explicit register entries supersede earlier verified state. Restore a missing manifest from backup rather than guessing publication history. A surviving catalog without matching state is protected from overwrite. Removed source records remain in private state and no stale outputs are deleted; they are omitted from a freshly generated catalog. Rebuild parent collections after changes to child membership. State and reports must remain outside the deployed tree; confirm actual deployment exclusions separately before v1.0.0.

Collection promotion uses the existing write lock, rechecks inputs and membership, stages all changes, and attempts rollback on caught write failures. This is not crash-safe multi-file transactionality: a power loss or process kill can leave an incomplete build. Inspect leftover staging directories and restore backed-up state before resuming. Never edit sources or generated outputs while building. If a managed output hash differs, investigate and move the conflicting preview aside only after preserving it; do not delete the manifest merely to bypass a conflict.

## 10. v0.4.0 acceptance

Dependency-free tests: **52/52 passed** under Node.js 22.16.0 on Linux, including directory membership, escaping, global/partial catalog, date retention, ownership, input changes and rollback tests. All JavaScript files are syntax-checked. Full-suite execution here was blocked at module loading by unavailable `yaml` and `markdown-it` dependencies; the actual Windows root dependencies and shared assets are required. No browser acceptance or production verification has been performed. Run the existing complete test suite in C:\MGU before locking this milestone. No new packages are introduced.

Local acceptance: test a subject folder with and without an authored index; confirm the legacy index and Markdown hashes remain unchanged, directory links open, catalog is sorted and contains no private state, prior article citation jumps and layout still work, and a dry run does not modify outputs. Confirm the global catalog remains isolated and date register is not deployed. After acceptance, preserve the release and private state on your external backup drive before v0.5.0 (site-wide search).
