# Content Delivery Infrastructure — Encyclopedia Series Index

**Collection:** VI. Content Delivery Infrastructure  
**Discipline:** Computer Science → Web Development → Rendering and Content Delivery  
**Format:** Non-branded, standalone Markdown technical reference articles  
**Publication state:** Editorial staging; not deployed  
**Editorial review date:** 2026-11-30

## Purpose and boundaries

This collection explains the infrastructure that stores, validates, distributes, executes, builds and publishes web content. It complements separate collections on rendering models, rendering mechanisms, website architectures and browser rendering. The topic order progresses from HTTP response reuse to distribution, compute placement, build processing and controlled publication.

The articles intentionally distinguish three pairs that are often confused: **expiration/invalidation/revalidation** are different cache operations; **edge caching/edge computing** are different capabilities; and **incremental builds/incremental static regeneration** operate at different lifecycle stages. The series does not prescribe a vendor or an institutional deployment architecture.

## Article register

| No. | Article | Canonical filename | Article words | References |
|---:|---|---|---:|---:|
| 1 | [Web Caching](web-caching.md) | `web-caching.md` | 2,161 | 8 |
| 2 | [Cache Invalidation](cache-invalidation.md) | `cache-invalidation.md` | 2,113 | 8 |
| 3 | [Cache Revalidation](cache-revalidation.md) | `cache-revalidation.md` | 2,032 | 8 |
| 4 | [Content Delivery Networks (CDNs)](content-delivery-networks.md) | `content-delivery-networks.md` | 2,068 | 8 |
| 5 | [Edge Computing](edge-computing.md) | `edge-computing.md` | 2,049 | 8 |
| 6 | [HTTP Streaming](http-streaming.md) | `http-streaming.md` | 2,008 | 8 |
| 7 | [Static Site Generators](static-site-generators.md) | `static-site-generators.md` | 2,052 | 8 |
| 8 | [Incremental Builds](incremental-builds.md) | `incremental-builds.md` | 1,976 | 8 |
| 9 | [Web Application Servers](web-application-servers.md) | `web-application-servers.md` | 2,046 | 8 |
| 10 | [Web Publishing Pipelines](web-publishing-pipelines.md) | `web-publishing-pipelines.md` | 2,057 | 8 |
| **Total** | **10 articles** | | **20,562** | **80** |

## Suggested instructional sequence

1. **Reuse and freshness:** Web Caching, Cache Invalidation, Cache Revalidation.
2. **Distributed delivery:** Content Delivery Networks, Edge Computing, HTTP Streaming.
3. **Publishing computation:** Static Site Generators, Incremental Builds, Web Application Servers.
4. **Operational integration:** Web Publishing Pipelines.

Each article contains twelve numbered sections: definition and scope; history; architecture; lifecycle; implementation; design tradeoffs; performance; security/privacy/accessibility; operations; case study; comparisons; and exercises/glossary/references. All article-to-article relative links in this bundle point to included files.

## Acceptance limitations

These are ready for editorial staging, not an assertion of full production acceptance. Local examples and structural checks are documented in [the separate final audit](content-delivery-infrastructure-audit-final.md). CDN regional behavior, real edge deployment, hosted CI execution, browser accessibility, and site integration remain outside this release's verification scope.
