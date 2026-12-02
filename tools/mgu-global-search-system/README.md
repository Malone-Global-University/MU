# MGU Global Search System — v1.0.0 release candidate

**Purpose:** Standalone, static website search, independent of MEPS and any Markdown publisher. This is a consolidated first-generation candidate, not a production acceptance or lock declaration.

## Requirements

- Node.js 22 recommended; MGU's existing root `parse5` 7.3.0 dependency must be installed (`npm ls parse5 --depth=0`). The installer does not install packages or change the package/lockfile.
- MGU public pages use the supplied shared header and main.js, or explicitly load `/component/search/search.mjs` as a module.
- No Express, SQLite, external service, runtime API, or MEPS import. The existing static hosting arrangement can serve the generated assets.

## Files

- `component/header.html`, `component/main.js`: minimal shared-component changes, guarded by the supplied baseline hashes.
- `component/search/`: original search interface, ranking/filter adapter, styles, new sharding helper.
- `search/index.html`: advanced public search. `search/data/` is generated only at publication.
- `tools/mgu-global-search-system/`: standalone CLI, extraction, tests and operational documentation. This new path was chosen to avoid overwriting the earlier `tools/global-search/` baseline. Its relative imports currently assume this path; relocating requires updating them.
- `.mgss-build/`: local staging and backup workspace. Do not commit or deploy it. Add `/.mgss-build/` to your local Git exclusion or `.gitignore` after reviewing existing rules.

## Installation (Windows PowerShell)

Extract distribution OUTSIDE C:\MGU. Run the installer with `--root C:\MGU` to preflight; add `--apply` to install. Installer refuses unexpected existing files and modified baseline components, checks distribution hashes, backs up original shared files, and attempts rollback on write failure. It does not delete unrelated files. Do not extract directly over C:\MGU.

```powershell
$zip = "$HOME\Downloads\mgu-global-search-system-v1.0.0.zip"
$dist = "$HOME\Downloads\mgss-v1.0.0"
Expand-Archive -LiteralPath $zip -DestinationPath $dist
node "$dist\install.mjs" --root C:\MGU
node "$dist\install.mjs" --root C:\MGU --apply
Set-Location C:\MGU
npm ls parse5 --depth=0
$mgss = '.\tools\mgu-global-search-system'
$tests = Get-ChildItem "$mgss\tests" -Filter '*.test.mjs' -File | Select-Object -ExpandProperty FullName
node --test $tests
```

If the parser is missing, install the already-declared dependency using your normal repository npm workflow (e.g. `npm ci` if appropriate for the existing environment). The real parser test must pass before accepting the release; a skip is not a pass.

## Staged indexing, then preview

Choose **only public HTML paths**. No implicit repository crawl, no copying the repository, and no default publish. A scope is relative to the website root and is not an artificial URL prefix. Index generation only reads the selected paths, writes local search staging, and leaves source pages unchanged. Use a small public folder first:

```powershell
node "$mgss\build.mjs" --include library/encyclopedia/biographies/entertainment-figures
```

The command prints a completed `Staged:` path and report. Select that exact path (not the newest failed or unreviewed run). Preview runs on loopback only:

```powershell
$stage = 'C:\MGU\.mgss-build\run-REPLACE-WITH-PRINTED-PATH'
node "$mgss\preview.mjs" --stage $stage --include library/encyclopedia/biographies/entertainment-figures
```

Open http://127.0.0.1:4174/search/ and test queries, category filters, paging, section links, header dropdown and breadcrumb search on approved source pages. Preview serves a restricted set of assets and approved HTML, not an unrestricted copy of the site. Some unrelated page assets may not load in this preview; use your regular local static server for full layout checks after publishing locally. Ctrl+C stops preview.

## Full public scope and production publication

For a broader build, review actual root folders. Example (omit any nonexistent or nonpublic entries, and add other reviewed public paths):

```powershell
node "$mgss\build.mjs" --include index.html --include orientation --include community --include library --include department --include news
```

The build aborts at its configured hard resource ceilings rather than silently publishing a partial index. Large pages or pages without extractable text may be excluded and reported. Inspect `report.json` and verify coverage. Build reports are local; the public manifest includes shard metadata only. **Each published manifest replaces the entire previous search coverage.** Do not publish a small pilot over a full index. Publish the exact reviewed full stage:

```powershell
$stage = 'C:\MGU\.mgss-build\run-REPLACE-WITH-PRINTED-PATH'
node "$mgss\publish.mjs" --stage $stage --apply
```

`build.mjs --publish` also supports an explicit build-and-publish operation; avoid it until acceptance. Publication validates content-addressed shards, writes missing ones, then replaces `search/data/manifest.json` last. Previous manifests are saved in the new run and old shard files remain available for clients holding older manifests. Content-addressed unchanged shards are reused during publication. The build still scans all selected HTML on each invocation; there is no per-file incremental extraction cache yet. Old shards and stage directories require deliberate maintenance. If removing sensitive content, remove old shards and invalidate hosting caches and address Git history as appropriate; the exclusions do not retroactively erase old data. Do not index content that is not meant to be publicly downloadable.

Inspect `git status --short`; commit only intended public/runtime and engineering files, never `.mgss-build/` or temporary lock files. Existing Netlify configuration and root package files remain unchanged. Deployment is not automatic from this tool. Verify host serves `.mjs` as JavaScript, `/search/` and JSON assets, and deploy intended public files together. No claim that existing Netlify build settings publish the entire repository: verify the actual configured publish root.

## Architecture and limits

- Static HTML5 parser: uses main/article region or visible body fallback; ignores scripts, hidden attributes, nav/header/footer/aside/forms and known chrome. Excludes noindex, canonical aliases, redirects, obvious nonpublic paths, symlinks/junctions and unpublished preview markers. Path checks do not substitute for an approved public input scope. CSS-driven visibility and HTTP auth/header directives are not evaluated.
- Default limits: 100,000 discovered HTML files, 2 GiB input bytes, 3 MiB individual HTML file, ~512 KiB target shard, 4 MiB hard shard limit, 1,024 shards. `--max-pages` and `--max-input-mib` can lower or explicitly adjust scan ceilings. No implicit full crawl; a ceiling breach aborts the stage. A shard may be larger than target for an individual page. Very large text corpora may need a new provider.
- Browser downloads manifest lazily, tests per-shard Bloom filters, loads candidate shards one by one, keeps a single last-shard adapter cache and merges ranked results. Bloom filters can yield false positives (extra reads); broad terms can still touch all shards. No eager whole-site page-text load. Ranking matches exact normalized tokens, all query terms across a page, title/heading/body weights, section links when valid. No fuzzy search or stemming. Compact widgets show five results; advanced search pages twenty.
- HTML present on disk is indexed. Dictionary records, documents, and content only fetched/rendered in the browser or on a server require future source adapters or rendered HTML exports. The UI works wherever shared main.js is loaded; legacy pages with no shared scripts need an explicit module inclusion. Files with non-slug paths are skipped. No PDF extraction in this candidate.
- Local operations are intended for a trusted, stable workspace; do not run concurrent repository modifications. Lock files prevent simultaneous builds/publication, and may need manual removal after an interrupted process only after confirming no process is running.

## Acceptance

Automated tests cover original search semantics, independent discovery, filters, sharded ranking, cancellation, safe paths, resource caps, stage/publish integrity, and legacy body extraction. Real parse5 integration, browser acceptance, full-scale performance, Windows installation and Netlify deployment must be checked on the target system. The distribution was smoke-tested against the supplied shared component files without any MEPS installation. Do not lock v1.0.0 until acceptance passes.
