# Rendering Mechanisms — Archive README

**Package:** `rendering-mechanisms-encyclopedia-bundle.zip`  
**Series:** Rendering and Content Delivery — III. Rendering Mechanisms  
**Generated:** November 30, 2026  
**Contents:** 10 Markdown articles, 1 series index, 1 README, 1 final editorial audit, 1 SHA-256 manifest.

## Archive contents

```text
rendering-mechanisms/
    html-prerendering.md
    hydration.md
    partial-hydration.md
    progressive-hydration.md
    selective-hydration.md
    resumability.md
    dom-manipulation.md
    virtual-dom.md
    html-templating.md
    template-engines.md
    rendering-mechanisms-index.md
    rendering-mechanisms-audit-final.md
    manifest-sha256.txt
    README.md
```

## Installation on Windows PowerShell 5.1

Download the ZIP into the Windows Downloads folder. Adjust `$destination` if your repository uses a different location:

```powershell
$archive = Join-Path $env:USERPROFILE 'Downloads\rendering-mechanisms-encyclopedia-bundle.zip'
$destination = 'C:\MGU\library\encyclopedia\source'
Expand-Archive -LiteralPath $archive -DestinationPath $destination -Force
```

This extracts the `rendering-mechanisms` directory under the selected destination. **Do not assume this proposed location matches your live article directory; inspect the existing source registry first.** The ZIP does not include or modify a publishing engine, navigation index, SSG/SSR configuration, production output, or preexisting website files.

## File integration

1. Keep each `.md` article as an independent canonical source file.
2. Review front matter conventions if the publisher expects machine-readable metadata; these files use human-readable headers.
3. Register routes and navigation with the current encyclopedia production workflow.
4. Preview code fences, tables, inline HTML-like text and Unicode in the actual renderer.
5. Verify all links, interactive examples and accessibility before live publication.
6. Keep the final audit separately as part of the archival record.

## Quality-control scope

The final audit records structural verification and the local executable example checks. Python examples were run, JavaScript examples were syntax-checked, and framework-specific integrations were documentation-checked but not deployed. No claim of full browser acceptance or live-site publication is made.

**Integrity:** Compare SHA-256 values against `manifest-sha256.txt` after extraction.
