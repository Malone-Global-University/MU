---
title: "MGU Rendering Architecture: Article Series Index"
description: "A reference guide to eight rendering and content delivery strategies and their present or potential use at Malone Global University."
type: technical-reference-index
---

# MGU Rendering Architecture: Article Series

**Series scope:** eight independent technical articles, prepared 2026-11-29 for MGU Website Architecture. The articles distinguish general engineering principles from the project classifications supplied by MGU. They are Markdown editorial source drafts, **not yet published HTML**.

## Reading order and article index

| No. | Article | Rendering or assembly boundary | MGU status |
| --- | --- | --- | --- |
| 1 | [Authored Static HTML](authored-static-html.md) | Directly authored file; served as stored HTML | Implemented |
| 2 | [Client-Side Includes (CSI)](client-side-includes-csi.md) | Browser retrieves and inserts reusable fragments | Implemented |
| 3 | [Client-Side Rendering (CSR)](client-side-rendering-csr.md) | Browser constructs substantive content | Implemented: Dictionary |
| 4 | [Static Site Generation (SSG)](static-site-generation-ssg.md) | Build process creates static HTML before publication | Implemented: MEPS |
| 5 | [Server-Side Includes (SSI)](server-side-includes-ssi.md) | Web server resolves fragments before delivery | Optional; not implemented |
| 6 | [Server-Side Rendering (SSR)](server-side-rendering-ssr.md) | Application server generates HTML for a request | Planned independent project |
| 7 | [Incremental Static Regeneration (ISR)](incremental-static-regeneration-isr.md) | Selected cached/static pages refreshed after deployment | Optional; not implemented |
| 8 | [Hybrid Rendering](hybrid-rendering.md) | Platform selects or combines appropriate mechanisms | Future integrated direction |

## Classification cautions

- **Static file and static generation are not the same production process.** An authored HTML file and an SSG output may look identical when served.
- **CSI is MGU's descriptive name for a browser-side include implementation.** It is not a dedicated HTML standard or a synonym for CSR.
- **SSR is not merely SSI with a new name.** SSR can integrate routing, content sources, application rules, and templates; SSI primarily expands server-recognized directives.
- **ISR is implementation-dependent.** Exact revalidation behavior and cache semantics require a specified platform.
- **Hybrid is a policy across systems.** It does not mandate implementing every available strategy.

## MGU editorial and engineering policy recorded in this series

MGU retains authored static pages, CSI shared components, the Dictionary's CSR model, and MEPS as its independent SSG. MEPS should be completed through v1.0.0, documented, and taught as an educational example. The sitewide-capable SSR project is separate and follows that milestone. SSI and ISR are optional candidates requiring a specific future use case.

For collections where Markdown is designated authoritative, preserve that source-of-truth distinction. Derived JSON may support cataloging, indexing, metadata, and search without becoming a universal mandatory intermediary for article bodies. Avoid confusing **how content is written**, **how HTML is initially produced**, **how common fragments are assembled**, and **how cached representations are refreshed**.

## Proposed repository destination

`library/reference/mgu-public-records/website-architecture/rendering-models/`

The folder provides an independent article series beneath the Website Architecture reference area. Integration into an existing `index.html` or publication pipeline should be performed only after reviewing its current navigation and layout structure; no existing page is overwritten by this package.

## External technical references

- [MDN — Client-side rendering](https://developer.mozilla.org/en-US/docs/Glossary/CSR)
- [MDN — Server-side rendering](https://developer.mozilla.org/en-US/docs/Glossary/SSR)
- [MDN — Static site generator](https://developer.mozilla.org/en-US/docs/Glossary/SSG)
- [Apache — Introduction to Server Side Includes](https://httpd.apache.org/docs/2.4/en/howto/ssi.html)
- [Next.js — Incremental Static Regeneration](https://nextjs.org/docs/app/guides/incremental-static-regeneration)
- [web.dev — Rendering on the web](https://web.dev/articles/rendering-on-the-web)
