# IV. Related Website Architectures — Encyclopedia Bundle

This ZIP contains ten **non-branded** Markdown encyclopedia articles on website architectures, together with their collection index, README, final editorial audit, and SHA-256 manifest. The articles are educational source files. They do not change any existing website or application code.

## Archive contents

```text
related-website-architectures/
  static-websites.md
  dynamic-websites.md
  single-page-applications.md
  multi-page-applications.md
  progressive-web-applications.md
  jamstack-architecture.md
  headless-architecture.md
  microfrontend-architecture.md
  serverless-web-architecture.md
  full-stack-web-architecture.md
  related-website-architectures-index.md
  related-website-architectures-audit-final.md
  manifest-sha256.txt
  README.md
```

## Installation using Windows PowerShell 5.1

Choose your repository's **actual Markdown source root** before extraction. The path below is illustrative and must be changed if your production repository uses another layout:

```powershell
$archive = Join-Path $env:USERPROFILE 'Downloads\related-website-architectures-encyclopedia-bundle.zip'
$destination = 'C:\MGU\library\encyclopedia\source'
Expand-Archive -LiteralPath $archive -DestinationPath $destination -Force
```

This creates a `related-website-architectures` subdirectory under the destination. The archive contains no publisher configuration, router files, runtime code, or existing encyclopedia pages. Check for file name conflicts before integrating the Markdown into the site's article registry.

## Publication procedure

1. Preserve canonical filenames and ensure your renderer handles fenced code, tables and Unicode.
2. Match the existing article metadata and index conventions; article headers are human-readable, not YAML front matter.
3. Preview all ten articles and evaluate semantic headings, keyboard navigation, table rendering, and links.
4. Run code samples under their advertised runtime and verify actual behavior in browsers or provider environments where applicable.
5. Confirm citations, routes, content registry mappings, and deployment rollback before publishing.
6. Archive the audit and integrity manifest alongside the release.

## Technical scope

Python examples use the standard library and are suitable for isolated local testing. The SPA, PWA, microfrontend and serverless snippets demonstrate individual browser or platform concepts and are not complete production packages. Browser integration, PWA installation, remote frontend composition, real managed-serverless deployment, and screen-reader tests require separate verification.
