# MGU Encyclopedia Publishing System (MEPS) v1.0.1

**Release:** Publication Policy Simplification  
**Date:** December 3, 2026  
**Type:** Corrective maintenance patch  
**Baseline:** Locked v1.0.0, archive SHA-256 `373ee876f92a43f683983c9bd3e5a263a899169830e1e8a56f2918e8f6e68a75`  
**Status:** Packaged and locally regression-tested; Windows installation and operator acceptance pending.

## 1. Incident and justification

On December 3, 2026, the operator attempted to republish `library/encyclopedia/biographies/entertainment-figures/ada-bricktop-smith.md`. A Python script had previously modified the corresponding production HTML. Git reported no uncommitted changes to that HTML. A subsequent attempt to restore the HTML from the known earlier publication commit `ae3d0a3a8` did not resolve the failure.

The observed console output included:

```text
VALIDATED library/encyclopedia/biographies/entertainment-figures/ada-bricktop-smith.md -> .mgu-build/encyclopedia/preview/library/encyclopedia/biographies/entertainment-figures/ada-bricktop-smith.html
Incremental: 1 rendered, 0 reused, 0 stale record(s).
Collection: 1 validated page(s); global catalog: not generated for a partial scope.
FAIL PRODUCTION_CONFLICT: Managed production HTML was edited outside MEPS: library/encyclopedia/biographies/entertainment-figures/ada-bricktop-smith.html. Preserve/reconcile the edit before publishing.
```

The Markdown rendered and validated. Publication planning failed because the historical production manifest did not match the existing destination's bytes. A clean Git working tree is not evidence that the bytes match MEPS's historical record. The precise differences in the operator's installed HTML and manifest were not inspected; the failure mechanism is confirmed by the archived source. The failed build did not promote production changes.

### Root cause

In v1.0.0, `src/publication.mjs` contained this unconditional historical hash check for an existing managed destination:

```javascript
if(prior&&before!==null)check(beforeHash===prior.outputHash,'PRODUCTION_CONFLICT',`Managed production HTML was edited outside MEPS: ${rel}. Preserve/reconcile the edit before publishing.`);
```

The guard was designed to avoid overwriting out-of-band HTML edits. It did not distinguish a deliberate operator-authorized overwrite from an unintended overwrite. Even `--replace-existing` could not bypass it. The original test `managed external edit blocks publication even with replacement flag` explicitly enforced that policy. Editing Markdown to match the HTML did not itself resolve the mismatch. This is an operational policy defect for MGU's freely revised academic content, not a Markdown syntax failure.

The same release created persistent before-image backups for every production transaction that changed production state. This duplicated the temporary journal and accumulated files the operator did not want by default.

## 2. Corrective changes

- Remove only the historical managed-output hash gate. Existing managed HTML may be replaced through ordinary `--publish` regardless of earlier external edits. When its bytes already match the desired output, reconcile the production manifest without an unnecessary HTML rewrite.
- Retain the production manifest as a source-to-output map, record of publication and ownership distinction. Its schema is unchanged. Existing valid records are reused; no migration, deletion or manual hash editing is required.
- Stop creating persistent production backups by default. The optional `--backup-production` flag retains the old backup behavior on demand. It requires `--publish` and creates no files with `--dry-run`.
- Retain temporary before/after transaction snapshots for interrupted-write recovery; remove them on normal completion. A failed or interrupted transaction can retain a pending journal. Existing persistent backups are neither removed nor rewritten by the upgrade.
- Retain protection against a destination changing **during** an active publication, unsafe paths, duplicate output routes, malformed state, concurrent writers, invalid rendered output, changed sources/dependencies and pending recovery.
- Keep unmanaged Markdown-backed HTML protected unless `--replace-existing` is explicitly supplied. Unrelated HTML-only content remains untouched. This is not a redesign of preview ownership or state handling.
- Retain existing CLI syntax, shared renderer, templates, source conventions, incremental rendering, collection logic and state schemas. No new npm dependencies, search coupling, SSR implementation or automatic Git operations.
- Update runtime release labels, regression tests and current operating documentation. The installer replaces only the MEPS application directory, with temporary installation staging and no persistent application backup. It does not change articles, production HTML, private state or shared components.

## 3. Operating policy and long-term role

MEPS is a lightweight, independent static Markdown-to-HTML fallback for MGU's encyclopedia when the main sitewide SSR engine is unavailable or undergoing development. Explicit publication authorizes managed-output replacement; historical records must not obstruct authorized scholarly revisions. Edit Markdown freely and retain any intended HTML-only editorial changes in Markdown before regenerating, because publishing overwrites the corresponding generated HTML. Python, PowerShell, manual editing and MEPS may coexist; do not run them against the same destinations during an active publication transaction.

Use narrowly scoped, incident-driven maintenance patches while the implementation remains coherent and reliable. Document each incident, root cause, corrective change and regression evidence; preserve the prior archived release. Consider a ground-up redesign only when cumulative patches materially impair simplicity, stability, maintainability or architectural coherence. MEPS is not intended to duplicate the main SSR project's development roadmap.

## 4. Regression evidence and limitations

Executed on Linux, Node.js 22.16.0, against a fresh extraction of the verified v1.0.0 archive:

| Check | Actual result |
|---|---|
| Production test suite | 20 passed, 0 failed |
| Available repository-independent suites (including production tests) | 100 tests; 98 passed, 0 failed, 2 skipped |
| JavaScript syntax checks | Passed for CLI, source and test modules |
| CLI help / invalid backup-only flag | Help advertises optional backup; flag without `--publish` rejected |

New regression assertions cover an externally changed managed HTML file with revised Markdown, manifest reconciliation without an unnecessary rewrite, default absence of persistent backups (including existing backup directory preservation), and dry-run backup suppression. Existing explicit backup coverage now requests the flag. Existing tests for in-flight modifications, legacy HTML-only protection, source changes, invalid state and rollback remain in place. The two skipped tests require the unavailable `yaml` dependency. The real-repository `acceptance.test.mjs` and `website-renderer.test.mjs` suites were not run here because the full website and shared renderer are outside the MEPS package. No Windows PowerShell installation or actual Ada Bricktop Smith publication has been executed in this environment. Full Windows acceptance is pending; see `local-test-results.txt`.

The full suite adds three tests relative to v1.0.0: expected 123 total, with 122 passes and one filesystem-dependent skip on Windows if the repository and dependencies are unchanged. Actual results govern acceptance.

## 5. Install and verify the original incident

Stop any MEPS builds and preview server. Extract the complete ZIP outside `C:\MGU`. In PowerShell, from the extracted directory:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\install-meps-v1.0.1.ps1 -Root 'C:\MGU'
```

The full application folder is replaced, not merged; local customizations inside that directory would be replaced. No persistent installer backup is created. The archived v1.0.0 package remains the rollback distribution. Installation requires no active write lock or pending recovery transaction.

```powershell
Set-Location C:\MGU
$tests = Get-ChildItem .\tools\encyclopedia-publisher\tests -Filter *.test.mjs -File
node --test $tests.FullName
```

After incorporating desired scholarly or Python-script changes into the Markdown, publish the article directly:

```powershell
node .\tools\encyclopedia-publisher\build.mjs --source library/encyclopedia/biographies/entertainment-figures/ada-bricktop-smith.md --publish
```

Expected: no historical-hash conflict; `PRODUCTION UPDATED` or `PRODUCTION UNCHANGED` and final `PASS` if no independent technical issue exists. No new persistent backup directory or manual reconciliation is required. The HTML will reflect the Markdown and the existing renderer. Review the browser output and rerun the same command to confirm no additional production HTML write is needed. Git/Netlify deployment remains separate.

## 6. Acceptance and release lock

Once installed, the regression suite and incident reproduction have passed in Windows, and representative output is visually accepted, designate v1.0.1 as the new locked maintenance baseline. Do not claim Windows acceptance from the local fixture tests alone. Preserve v1.0.0 as the original archived release; no release files or runtime state from the operator's existing installation were modified while preparing this package.
