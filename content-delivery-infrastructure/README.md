# Content Delivery Infrastructure — Release Package

**Series:** VI of VI, Rendering and Content Delivery encyclopedia curriculum  
**Release date:** 2026-11-30  
**Package contents:** 10 Markdown articles, series index, this README, final audit and SHA-256 manifest (14 files)  
**Article words:** 20,562  
**Primary technical references listed across articles:** 80

## Contents and intended usage

All ten articles are platform-neutral educational references. They are suitable for review in an encyclopedia Markdown source library; they do not require a particular static site generator, runtime renderer or content directory naming convention. See [the series index](content-delivery-infrastructure-index.md) for article order and canonical filenames. Examples embedded in the articles are teaching-scale demonstrations and are not production-ready infrastructure.

## Extracting

Extract the ZIP into a **staging directory** and preserve the `content-delivery-infrastructure/` folder and the `.md` filenames. Confirm that existing articles with the same filenames have been reviewed before overwriting them. Use the editorial index to place links in the encyclopedia taxonomy; this package does not modify a live index, generate HTML or deploy source material.

Example on Windows PowerShell:

```powershell
Expand-Archive -LiteralPath "$env:USERPROFILE\Downloads\content-delivery-infrastructure-encyclopedia-bundle.zip" -DestinationPath "$env:TEMP\encyclopedia-staging" -Force
Get-ChildItem "$env:TEMP\encyclopedia-staging\content-delivery-infrastructure" -File
```

## Integrity verification

`SHA256SUMS.txt` contains hashes of the other 13 files. The manifest itself is intentionally not self-hashed. The ZIP container is also checked for entry integrity during production. For optional local verification, open a terminal in the extracted `content-delivery-infrastructure` directory and run:

```powershell
Get-Content .\SHA256SUMS.txt
Get-FileHash .\web-caching.md -Algorithm SHA256
```

Compare the printed `web-caching.md` hash with the manifest entry. On Unix-like environments, `sha256sum -c SHA256SUMS.txt` verifies all 13 files.

## Editorial and engineering limitations

The source review relies on RFC 9110, RFC 9111, RFC 5861 and the linked MDN, web.dev, Cloudflare, OWASP, Eleventy, Hugo, NGINX, Python and GitHub documentation. Framework and vendor features may change; revisit their official documentation before production deployment. Source-link availability was not exhaustively tested one URL at a time.

Local Python tests, HTTP requests, Node Web API behavior and YAML parsing passed as recorded in the [final audit](content-delivery-infrastructure-audit-final.md). No CDN, third-party cloud service, public production server or hosted CI workflow was deployed. Browser accessibility testing, cross-region cache consistency checks and release integration remain outstanding.
