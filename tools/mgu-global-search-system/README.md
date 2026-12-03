# MGU Global Search System — v1.0.0 Revised Production Candidate

**Status:** Revised candidate for local acceptance. Based directly on the initial standalone MGSS v1.0.0 archive. Original MEPS v0.5.0 is reference only; MEPS v1.0.0 remains frozen. No MEPS changes, editorial rewrites, npm package edits or Netlify edits.

**Interface refinement (December 2, 2026):** The secondary breadcrumb search has been removed at operator direction. Existing staged search indexes are compatible; no reindexing is required. Apply the separate interface patch to the installed revised candidate.

## 1. Installation — Windows PowerShell 5.1

Node.js 22, existing root `parse5` 7.3.0 dependency, and the existing MGU website components are required. Extract outside the repository. Stop any MGSS preview or build first. Do not restore or run the legacy MEPS v0.5.0 search experiment.

```powershell
$zip = "$HOME\Downloads\mgu-global-search-system-v1.0.0-revised-production-candidate.zip"
$dist = "$HOME\Downloads\mgss-v1.0.0-revised-production-candidate"
Expand-Archive -LiteralPath $zip -DestinationPath $dist
node "$dist\install.mjs" --root C:\MGU
node "$dist\install.mjs" --root C:\MGU --apply
Set-Location C:\MGU
npm ls parse5 --depth=0
$mgss = '.\tools\mgu-global-search-system'
$tests = Get-ChildItem "$mgss\tests" -Filter '*.test.mjs' -File | Select-Object -ExpandProperty FullName
node --test $tests
```

Preflight accepts the exact initial candidate or original shared-component files. Unknown modifications cause a refusal before writes. The installer creates a backup of overwritten files under `.mgss-build/install-backups/` and rolls back applied files on a handled error. It does not install npm packages, delete unrelated files, publish indexes, or write MEPS. If parse5 is missing, use the existing MGU npm workflow to install declared dependencies. Real-parser integration must pass. Expected suite: 29 tests, all pass on the target with parse5; no parser skip at acceptance. The developer environment recorded 28 pass, 0 fail, 1 skipped (parse5 not installed; registry DNS unavailable).

## 2. Pilot index and normal browsing

Index scope and browse scope are separate. First build a small index to validate search, using actual public paths. No automatic repository crawl.

```powershell
$folder = 'library/encyclopedia/biographies/entertainment-figures'
node "$mgss\build.mjs" --include $folder
```

The build reports progress and prints an exact `Staged:` directory. Copy that path:

```powershell
$stage = 'C:\MGU\.mgss-build\run-REPLACE-WITH-PRINTED-PATH'
node "$mgss\preview.mjs" --stage $stage
```

Open **http://127.0.0.1:4174/index.html**. The server is loopback only. Default browse scope: `index.html`, `orientation`, `community`, `library`, `department`, `news`, `image`, plus shared component and search assets. This does not change the index coverage. An explicit browse scope can include other reviewed public directories and asset folders:

```powershell
node "$mgss\preview.mjs" --stage $stage --browse-include index.html --browse-include library --browse-include department --browse-include orientation --browse-include community --browse-include news
```

Repeat `--browse-include` to add other actual public directories; it replaces the default set. Legacy preview `--include` is an alias for browse scope, not an index filter. Preview permits ordinary public HTML, CSS, JavaScript, JSON, fonts, common image, document and media files within approved scopes; it denies known private, tool, draft and backup paths, unsafe traversal and symlinks/junctions. Directory URLs are served through explicit index pages; old extensionless paths redirect to an existing directory index first, or a matching individual HTML file. Explicit `/library/a.html` and `/library/a/index.html` remain separate. Existing `/orientation/contact` is preserved because its intended route was not confirmed; preview resolves it if present.

Preview injects the search module into HTML responses when needed, without writing source pages. Pages using the normal shared MGU header and main.js mount the same UI in preview and production. Other pages with an institutional header can load the module directly; a legacy page without a header gets a fallback search bar if the module is loaded. No secondary search control is mounted beneath breadcrumbs; the primary header search and dedicated Advanced Search page are the supported interfaces. Legacy pages without shared components or module inclusion require future deliberate integration for production, not editorial rewriting. HTML files larger than 16 MiB stream unchanged in preview; media stream without full buffering. Default scope is intended for trusted local public website review; do not point it at a sensitive repository or expose it beyond loopback. Add separately approved public assets when needed. The server does not emulate Netlify rewrites, backend APIs or SSR.

## 3. Interface acceptance

- Permanent horizontal search row directly below the institutional logo/nav row; results drop below the input, not into a hidden nav popover.
- Five live preliminary results after typing; title and separate matching-section link; excerpt and classification; View all results; always visible Advanced Search link.
- Breadcrumbs remain navigation-only, without a redundant secondary search control.
- `/search/index.html` uses shared header, theme, breadcrumbs and footer; separate website-division and resource-type selectors before submit. Input/filter changes do not run advanced searches until submission. Results opened from quick search prepopulate and run; twenty results per page with URL pagination.
- Existing MGU color variables, responsive controls, visible focus, keyboard submission and Escape/outside dismissal on quick search.

Manually test desktop and mobile widths, light/dark toggle, header/hero spacing, the primary quick search surface, preliminary results, View all results, advanced criteria before submission, pagination, distinct directory and article URLs, exact section anchors, and normal navigation outside the indexed collection. Test different MGU division templates and pages with local assets. Check browser network panel: a narrow query should not fetch irrelevant lookups; broad queries should fetch article-body shards only for displayed results. Initial browser visual acceptance demonstrated the primary search and advanced search in desktop dark mode; the operator then requested removal of the breadcrumb control. Broader visual acceptance remains incomplete: developer Chromium navigation was blocked by administrator policy; HTTP preview tests passed separately. Original screenshots were not recovered; layout is based on the supplied shared components, legacy search source and stated interface requirements.

## 4. Index architecture and maintenance

Published HTML is the input boundary, independent of MEPS, SSG, static HTML authoring or future SSR rendering. Dynamic-only CSI/CSR/SSR content must expose an indexable HTML snapshot or a future source adapter; client-only data is not executed by the indexer. No PDF extraction, fuzzy search, stemming or Pagefind integration.

Discovery → bounded sequential HTML read → SHA-256 fingerprint → extraction or cache reuse → section-aware term lookup and article body shard → Bloom manifest → immutable staged output. Per-shard lookup records are inverted term postings with page IDs, title weights and section weights. Query all-term intersection, exact token matching, case/accent folding, title/heading/body ranking, category filtering and deterministic pagination are retained. Browser queries fetch the manifest, matching inverted lookup shards, and only body shards containing the displayed result page. Common terms can still require all lookup shards; this is not a guarantee of constant network time. No full corpus of article text is loaded into memory. A body shard and lookup shard are retained in bounded adapter caches; a result window is retained for ranking. No monolithic JSON corpus. Existing schema-2 body-only manifests remain readable, but rebuild old stages to get explicit URLs and improved selective retrieval.

Default build ceilings: 100,000 HTML files; 2 GiB eligible input bytes; 3 MiB individual HTML file; 1 MiB target body batch; 4 MiB hard ceiling per body or lookup file; 1,024 paired shards. A batch that exceeds a shard ceiling splits; a single oversized inverted lookup fails the stage rather than publishing partial coverage. Oversized source files/invalid/noindex/alias pages are reported as exclusions. Large corpora require a measured test; the prior 434.08 MiB monolithic index is not evidence of full-site revised performance. RSS is logged at first page and every 250 discovered pages. The resource bounds are algorithmic, not an OS-enforced heap cap. Lower `--max-pages` and `--max-input-mib` for diagnostic runs; a ceiling breach aborts the stage. No old heap-increase experiment required.

Incremental builds are automatic within the same sorted set of include paths and origin. Each input is read and fingerprinted, unchanged extraction records are reused, changed/new pages parsed, deleted paths excluded and reported. Stage cache records are private and verified by digest. Damaged records are regenerated; missing/damaged state triggers full extraction. A completed stage updates the cache pointer last; failed stages do not replace it. Scope changes establish a separate baseline. Use `--rebuild` to ignore cache and regenerate from source. Each build still assembles a full staged index, reusing unchanged content hashes when published; it is not a partial public index update. Retain reviewed stages for recovery. Old stages consume disk, and can be removed deliberately after confirming no process uses them (missing cache stages cause re-extraction). Do not remove active build locks while a process is running.

The extractor ignores known chrome, hidden attributes, scripts, forms, robots noindex, redirects, legacy unpublished markers and canonical aliases. Canonical compatibility recognizes same-file legacy extensionless spellings without merging `/a.html` and `/a/index.html`. It never changes HTML or generates missing section anchors. Non-slug paths are excluded. CSS/HTTP auth visibility is not interpreted; approve public paths explicitly.

## 5. Full build and publication — only after acceptance

Review all public paths, then build a single full-scope stage:

```powershell
node "$mgss\build.mjs" --include index.html --include orientation --include community --include library --include department --include news
```

Add other actual approved public paths; omit absent paths. Inspect `report.json`: pages, exclusions, fingerprints' change counts, input/index/body/lookup bytes, time, shards. Test the full stage in preview. No publication has been performed by this package. Do not publish a pilot over full coverage. After explicit approval, publish the exact reviewed full stage:

```powershell
$stage = 'C:\MGU\.mgss-build\run-REPLACE-WITH-PRINTED-PATH'
node "$mgss\publish.mjs" --stage $stage --apply
```

Publisher validates hashes and sizes of body and lookup shards, copies immutable files first, and atomically switches the manifest last. Previous manifests and old shards are retained. To restore a reviewed prior stage, rerun the publish command with that stage path. Old shards can contain previously published content; if removal is needed, review old indexes, hosting caches, Git history and the old stages. Never index confidential content. Keep `.mgss-build/` and temporary locks out of Git and public deployment. Inspect `git status --short`; commit only approved software/assets/index data. No automatic Git or Netlify deployment. Verify actual Netlify publish root and static file routing separately. Production release lock follows user acceptance only.

## Coverage and relevance refinement — December 2, 2026

This standalone patch follows the accepted interface refinement; it does not modify MEPS, the header, styles, preview server, source HTML or production data. It remains MGSS v1.0.0 pending acceptance.

### Ranking

Exact normalized title (including a title with a trailing parenthetical year range) wins over a contiguous title phrase, then all query terms in a title, then partial title/section/body matches. All-term retrieval, category filters, section IDs, stable pagination and selective hydration are retained. The selected section prioritizes the number of distinct query terms covered; displayed excerpts prefer a contiguous query phrase when present, otherwise a window with broad query coverage. This is not phrase-only retrieval, stemming, fuzzy matching or mathematical rendering. Existing staged indexes remain compatible with the new ranker; the extraction revision requires a new staged build for coverage diagnostics.

### Coverage and safety

The old indexer excluded any raw occurrence of an ownership-marker comment. The new engine recognizes actual parsed ownership comments (and leading legacy markers), not escaped or script examples. Metadata title fallback uses existing Open Graph/Twitter title text when no H1 or HTML title is present. It still excludes pages with no authoritative title or no searchable content.

Genuine previews remain blocked. A marker-bearing page that passes every other extraction rule is a candidate for explicit operator approval only. Noindex, canonical alias, redirect, private-path, size and other safeguards remain in force. A verified public page can be admitted via a reviewed path and SHA-256 fingerprint in an independent local JSON Lines approval file. Changed bytes invalidate that approval automatically; an approval never bypasses other exclusion rules. No source content is rewritten and no MEPS metadata or state is consulted at runtime. The marker format is treated as historical input metadata only.

Each completed stage contains:

- `report.json` — original summary plus `coverage.approved`, `reviewable`, `blockedPreview`, `unusedApprovals`.
- `coverage-review.jsonl` — complete scanned-file exclusion inventory (not limited to the first 200 examples) and accepted marker decisions. Blocked previews include the underlying reason, robots or canonical target when available; these diagnostic values are truncated to 500 characters. Path-discovery exclusions (private folders, symlinks, non-HTML, etc.) are deliberately outside the scanned-file inventory.
- `coverage-candidates.jsonl` — marker-only pages that pass other extraction checks, with relative path, SHA-256 and abbreviated title. This is NOT an approved list. Never approve a candidate without confirming that the exact local content is intended for public search.

The new extraction cache version forces one fresh extraction pass. Subsequent builds with the same scope can reuse extraction records even when approvals change, because approval evaluation occurs after cache retrieval. Old stages and publication remain untouched.

### Operator workflow (PowerShell 5.1)

Stop preview, install the patch outside the repository, run all tests (38 expected, no skips when parse5 is installed). Build the same public scope dry, then capture the actual stage:

```powershell
Set-Location C:\MGU
$mgss = '.\tools\mgu-global-search-system'
$scope = @('--include','index.html','--include','orientation','--include','community','--include','library','--include','department','--include','news')
node "$mgss\build.mjs" @scope | Tee-Object -Variable buildOutput
if ($LASTEXITCODE -ne 0) { throw 'MGSS build failed' }
$stage = ($buildOutput | Where-Object { $_ -match '^Staged:' } | Select-Object -Last 1) -replace '^Staged:\s*', ''
if (-not $stage -or -not (Test-Path -LiteralPath (Join-Path $stage 'report.json'))) { throw 'Use the exact Staged path printed above' }
Get-Content (Join-Path $stage 'report.json') -Raw | ConvertFrom-Json | Select-Object pages,scanned,coverage,excludedCounts
node "$mgss\preview.mjs" --stage $stage
```

Stop preview before any further build. Inspect the review inventory and candidate paths. If Rockefeller (or another confirmed public page) is present as a candidate, and you have independently verified that its exact local content is authorized for public search, create a local approvals file from only those selected candidate records. Example for a single independently reviewed page:

```powershell
$relative = 'library/encyclopedia/biographies/business-figures/john-d-rockefeller.html'
$candidate = @(Get-Content (Join-Path $stage 'coverage-candidates.jsonl') | Where-Object { (ConvertFrom-Json -InputObject $_).relative -eq $relative })
if ($candidate.Count -ne 1) { throw 'Not an eligible marker-only candidate; inspect coverage-review.jsonl' }
$approvals = 'C:\MGU\.mgss-build\coverage-approvals.jsonl'
if (Test-Path -LiteralPath $approvals) { throw 'Approval file exists; review and merge records deliberately' }
$candidate | Set-Content -LiteralPath $approvals -Encoding UTF8
node "$mgss\build.mjs" @scope --coverage-approvals $approvals
```

Use the newly printed staging directory after every successful build. Retain and supply the reviewed approvals file on future builds; a build without it defaults to no approvals. Never copy the entire candidate inventory into an approvals file without reviewing each record. Noindex and canonical exclusions must be reviewed separately at their source; do not globally disable them. Dynamic dictionary entry templates are still not indexed as individual definitions.

No production publication has been performed. The Windows full-site corpus and actual recovered page count require local acceptance. The developer environment passed 36 of 38 tests; two parser integrations skipped because parse5 is unavailable.
