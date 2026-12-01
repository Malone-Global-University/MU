# Advanced Rendering Architectures — Markdown Encyclopedia Bundle

This archive contains eight stand-alone, institution-neutral Markdown articles, a Markdown series index, a final editorial audit, and a SHA-256 integrity manifest.

## Package layout

```text
advanced-rendering-architectures/
├── advanced-rendering-architectures-index.md
├── streaming-server-side-rendering.md
├── partial-prerendering.md
├── islands-architecture.md
├── edge-side-includes.md
├── edge-rendering.md
├── universal-rendering.md
├── on-demand-rendering.md
├── component-based-rendering.md
├── advanced-rendering-architectures-audit-final.md
├── manifest-sha256.txt
└── README.md
```

## Intended workflow

Extract the archive into an editorial staging directory, inspect the eight source articles, and copy or import the Markdown files into the encyclopedia's actual article-source directory. The archive does not create HTML pages, modify a site's navigation, alter publishing configuration, or automatically commit files to version control.

Example for Windows PowerShell:

```powershell
Expand-Archive -LiteralPath "$env:USERPROFILE\Downloads\advanced-rendering-architectures-encyclopedia-bundle.zip" -DestinationPath "C:\MGU\" -Force
Get-ChildItem -LiteralPath "C:\MGU\advanced-rendering-architectures" -Filter "*.md"
```

The destination above is only a **staging example**. Adjust the extraction directory to the repository's current file organization; do not assume these articles should live directly at the repository root.

## Formatting conventions

Each article contains an introductory overview, twelve numbered technical sections, practical code or markup examples, an architectural comparison, exercises, review questions, a glossary, related article filenames, and bibliographic links. Related file names referring to the foundational collection or planned articles are descriptive pointers and may not yet be available in the final repository.

## Verification scope

The separate audit reports the checks actually performed. In particular, the Python standard-library demos were executed locally, JavaScript syntax was checked, and the Worker-style handler was exercised using native Request and Response APIs. Astro, Nuxt, Next.js, Cloudflare's HTMLRewriter, and CDN-based ESI require framework or infrastructure-specific integration tests that are not represented as completed.

## License and attribution

The prose and educational examples in this package were newly written for the requested publication workflow. Vendor documentation is cited by link; framework names and API identifiers belong to their respective projects.
