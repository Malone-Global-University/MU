# MEPS v1.0.1 — Architecture and Release Baseline

## Governing contract

MEPS is the MGU Encyclopedia's independent static publishing fallback, available when sitewide SSR is unavailable or being retooled. It converts Markdown at build time, uses existing shared MGU presentation infrastructure, preserves authored sources, supports isolated previews and explicitly promotes selected HTML to the local website tree. Its output is static HTML, not server-rendered requests. Metadata and editorial link notices are opt-in and nonblocking; technical and security safeguards remain. Older HTML-only content is not automatically migrated or deleted.

## Component map

| Component | Responsibility |
|---|---|
| `build.mjs` | CLI, selection, rendering orchestration, preview/publication planning and reporting |
| `preview.mjs` | Local loopback preview server |
| `audit-meps.mjs` | Preview audit, stale-preview pruning and journal recovery entry point |
| `src/config.mjs`, `paths.mjs`, `discover.mjs` | Repository configuration, path confinement, source discovery |
| `src/metadata.mjs`, `render.mjs`, `presentation.mjs` | Permissive metadata adapter, shared renderer integration, article presentation |
| `src/template.mjs`, `templates/` | Static HTML shell and directory layout |
| `src/validate.mjs` | Rendered page and asset integrity checks |
| `src/validation.mjs` | Optional link and metadata diagnostics |
| `src/batch.mjs`, `collection.mjs`, `incremental.mjs` | Batch and collection planning, directory/catalog output, source and output fingerprints, cache |
| `src/publication.mjs`, `publication-paths.mjs` | Local production ownership, action planning and output path policy |
| `src/output.mjs`, `recovery.mjs`, `audit.mjs` | Write lock, owned previews, transaction journal, optional persistent production before-images and temporary transaction recovery |
| `tests/` | Regression fixtures, integration checks and production/recovery tests |

Data flow: Markdown → metadata/body → shared renderer → presentation transformations → template → technical verification → preview. Explicit publication converts validated preview candidates into indexable production HTML, under the existing write lock and journal, with ownership state and temporary recovery snapshots; persistent backups are opt-in. Historical output hashes do not block explicitly authorized managed publication. Git commit/push and public hosting are external to MEPS. A production write does not prove the public website has deployed.

## Release evolution

| Version | Milestone | Baseline status |
|---|---|---|
| v0.1.0 | Single Article Publication | Accepted |
| v0.2.0 | Batch Publication | Accepted |
| v0.3.0 | Publication Presentation | Accepted |
| v0.4.0 | Catalog and Directory Generation | Accepted |
| v0.6.0 | Incremental Publication | Accepted |
| v0.7.0 | Publication Auditing and Recovery | Accepted, including Windows directory-sync hotfix |
| v0.8.0 | Optional Publication Diagnostics | Accepted (101 pass, 0 fail, 1 skip) |
| v0.9.0 | Production Publication and Staging | Accepted (119 pass, 0 fail, 1 skip; 222 production HTML replacements) |
| v1.0.0 | Production Release | Locked archive; final Windows acceptance not supplied |
| v1.0.1 | Publication Policy Simplification | Local regression passed; Windows acceptance pending |

v0.5.0 university-wide search was removed from the MEPS roadmap; search is a separate project. v1.0.0 does not add another feature milestone. Its changes are limited to release labels, documentation and installer identification. No renderer, template, publication, diagnostics or transaction behavior has been intentionally changed. The accepted v0.9.0 distribution is the source baseline, supported by the operator's December 1, 2026 production transcript and Git push (`ae3d0a3a8`). The live deployed site was not independently inspected during packaging.

## Reference implementation and maintenance boundary

After final local acceptance, archive the full application distribution, the repository dependency lockfile and renderer revision, and the corresponding private publication state separately. Preserve the accepted v1.0.0 as a stable teaching baseline. Document and teach the existing implementation: source discovery and path safety; Markdown parsing and templates; static routing and indexing; incremental caching; preview versus production; ownership, failure recovery and tests. This document is an engineering overview, not the completed instructional curriculum.

Future fixes should be versioned separately and regression-tested, without reviving mandatory editorial gates. Sitewide server-side rendering is a separate follow-on architecture project; it is not a conversion of MEPS. The SSG remains usable independently. Preserve shared renderer and legacy HTML compatibility as intentional integration boundaries.

## Maintenance policy from v1.0.1

Use incident-driven, narrow patches with release notes and regression tests. Reassess the design when accumulated changes compromise coherence, reliability, simplicity or maintainability. Preserve the archived prior release. Avoid duplicating SSR capabilities; MEPS is a quick independent fallback. Do not treat historical generated output hashes as editorial permissions.
