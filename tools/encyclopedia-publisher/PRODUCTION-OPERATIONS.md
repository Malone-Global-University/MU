# MEPS v1.0.1 — Production Operations

## Install and accept

Stop active builds and previews. Extract the full release outside `C:\MGU`, then run from its extracted directory:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\install-meps-v1.0.1.ps1 -Root 'C:\MGU'
```

The installer replaces only the application directory using temporary staging. It does not retain a permanent backup or merge local custom publisher code. It does not change articles, HTML, components, dependencies, manifests, existing backups or Git configuration. Preserve the prior archived release. Active locks and pending transactions must be resolved before installation.

```powershell
Set-Location C:\MGU
$tests = Get-ChildItem .\tools\encyclopedia-publisher\tests -Filter *.test.mjs -File
node --test $tests.FullName
```

Expected full Windows suite: 123 tests, 122 pass, zero fail, one filesystem-dependent skip, subject to the actual repository environment. Local test evidence is in the package root; Windows acceptance is not yet established.

## Daily operation

Edit Markdown freely. Normal `--publish` regenerates selected managed HTML even if it has been edited by Python, PowerShell or manually. Put intended editorial changes in Markdown before publishing, because generated output is replaceable. Stop concurrent writers during a build. No manual manifest reconciliation or history restoration is needed for prior external production edits.

```powershell
Set-Location C:\MGU
$article = 'library/encyclopedia/biographies/entertainment-figures/ada-bricktop-smith.md'
node .\tools\encyclopedia-publisher\build.mjs --source $article --publish
```

For a read-only publication plan, add `--dry-run`. For a collection, use `--collection $folder --publish`; for recursive articles without indexes, use `--folder $folder --publish`. Publication is incremental automatically. Preview-only builds remain the default. Use the existing `--diagnostics` flag only when optional editorial diagnostics are useful. To intentionally replace previously unmanaged HTML with corresponding Markdown, add `--replace-existing`. Unrelated HTML-only content is never automatically replaced or deleted.

Optional persistent before-images are enabled only by adding `--backup-production` to a publication command. No new permanent backups are created by ordinary publication. Successful temporary transaction journals are cleaned up. Existing backups are untouched by this release; if no longer needed, their historical subtree can be managed separately after checking that no MEPS writer is active. Do not confuse `publication-backups` with `recovery` or `state`. Keep all private build material out of public deployment.

## Output and troubleshooting

| Output | Meaning / response |
|---|---|
| `VALIDATED` / `REUSED` | Rendering or verified preview reuse succeeded. Check final publication result. |
| `PRODUCTION CREATED` / `UPDATED` | New or previously managed HTML written or planned. |
| `PRODUCTION UNCHANGED` | Current HTML already matches; historical record may still be reconciled. |
| `PRODUCTION PROTECTED` | Unmanaged existing HTML retained; add `--replace-existing` for intentional adoption. |
| `PRODUCTION REPLACED` / `ADOPTED` | Explicit replacement / matching existing unmanaged bytes now recorded. |
| `PRODUCTION_CONFLICT` with *destination changed since planning* | Another writer changed a file during the transaction; stop it and rerun. |
| Old *Managed production HTML was edited outside MEPS* error | Verify the patched application is installed; this historical restriction was removed in v1.0.1. |
| `RECOVERY_PENDING` | Stop writers and run recovery. |
| `STATE_INVALID` | Inspect malformed private state; this patch does not redesign state validation. |
| `SOURCE_CHANGED` | Stop concurrent edits and rerun. |
| `BATCH_LIMIT` | Use a smaller selected scope. |

The manifest still records ownership, paths and hashes. Do not delete it merely to republish changed HTML. No output hash is manually edited. If the production manifest is lost, existing HTML may be classified as unmanaged; intentional `--replace-existing` remains available. This release does not remove preview-integrity safeguards or make corrupt state automatically disposable.

## Audit and recovery

```powershell
node .\tools\encyclopedia-publisher\audit-meps.mjs --audit
```

The audit and digest-gated `--prune-stale` apply to private previews, not production HTML. If a pending transaction is reported and all writers are stopped:

```powershell
node .\tools\encyclopedia-publisher\audit-meps.mjs --recover
```

If an interrupted operation leaves a write lock, verify no process owns it before removing only the stale lock. Do not delete pending journals as a shortcut. Temporary snapshots are required for rollback; a successfully completed publication is not a recoverable transaction. Windows directory fsync remains unsupported. Git remains the separate history and deployment mechanism.

## Incident acceptance

Publish the Ada Bricktop Smith article using the command above. Expect a final `PASS`, with `UPDATED` or `UNCHANGED` and no historical-hash failure, assuming no independent technical issue. Verify the page displays correctly and the next publication does not rewrite unchanged production HTML. No new permanent backup should be created. Check `git status --short` and deploy through the existing Git/Netlify process when ready. Do not run a full collection replacement just to verify this incident. Lock v1.0.1 after Windows regression and operator acceptance.
