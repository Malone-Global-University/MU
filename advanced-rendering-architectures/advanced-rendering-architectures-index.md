# Advanced Rendering Architectures — Encyclopedia Series Index

**Subject:** Computer Science → Web Development → Rendering and Content Delivery  
**Collection:** Advanced Rendering Architectures  
**Article type:** Neutral encyclopedia technical references  
**Edition date:** November 30, 2026

## Series purpose

This collection examines eight advanced approaches to creating, assembling, distributing, and maintaining web interfaces. The articles are **independent encyclopedia entries** intended to be meaningful without a particular organization's implementation history. Each explains its mechanisms, use cases, tradeoffs, representative code patterns, security and accessibility implications, exercises, glossary, and technical references.

The collection treats the phrase *rendering architecture* broadly. Not every listed technique is a mutually exclusive method of HTML generation: streaming is a delivery process, islands and component-based rendering are composition patterns, edge rendering describes an execution location, and ESI is an intermediary fragment-assembly mechanism. The articles explicitly distinguish these dimensions.

## Article register

| Order | Article | Filename | Words | Focus |
|---:|---|---|---:|---|
| 1 | [Streaming Server-Side Rendering](streaming-server-side-rendering.md) | `streaming-server-side-rendering.md` | 3,015 | Server-generated HTML delivered in stages; progressive content, backpressure, and failure management |
| 2 | [Partial Prerendering](partial-prerendering.md) | `partial-prerendering.md` | 2,923 | Reusable page shells combined with deferred request-time regions; Next.js 16 Cache Components |
| 3 | [Islands Architecture](islands-architecture.md) | `islands-architecture.md` | 2,702 | Mostly static or server-rendered documents with selectively hydrated client widgets |
| 4 | [Edge-Side Includes](edge-side-includes.md) | `edge-side-includes.md` | 2,849 | Markup-driven HTML fragment assembly at an HTTP surrogate or CDN |
| 5 | [Edge Rendering](edge-rendering.md) | `edge-rendering.md` | 2,742 | HTML generation or transformation executed in distributed edge runtimes |
| 6 | [Universal Rendering](universal-rendering.md) | `universal-rendering.md` | 2,603 | Server/browser UI lifecycles with shared component logic and hydration |
| 7 | [On-Demand Rendering](on-demand-rendering.md) | `on-demand-rendering.md` | 2,612 | Server computation or artifact generation triggered by runtime need |
| 8 | [Component-Based Rendering](component-based-rendering.md) | `component-based-rendering.md` | 2,546 | Reusable interface composition independent of execution location |

**Article count:** 8  
**Combined words:** 21,992  
**Included source links:** 64

## Conceptual classification

| Technique | Primary architectural dimension | Commonly combined with |
|---|---|---|
| Streaming SSR | Progressive response delivery | SSR, Suspense, hydration, PPR |
| Partial prerendering | Generation time and intra-page boundaries | SSG, SSR, streaming, caching |
| Islands architecture | Selective client activation | Static HTML, SSG, SSR |
| Edge-Side Includes | Fragment assembly at intermediary | CDN caching, static/SSR origins |
| Edge rendering | Execution location | SSR, HTML transformation, caching |
| Universal rendering | Shared server/browser UI lifecycle | SSR, hydration, client routing |
| On-demand rendering | Runtime trigger and generation timing | SSR, hybrid routing, artifact caches |
| Component-based rendering | Interface organization | All major rendering strategies |

## Editorial ordering

Read Streaming SSR and Partial Prerendering together to understand the difference between progressive delivery and precomputed shells. Islands Architecture and Universal Rendering offer contrasting ways of managing client activation and shared components. Edge-Side Includes and Edge Rendering describe distinct intermediary versus programmable edge techniques. On-Demand Rendering provides a terminology reference for runtime generation. Component-Based Rendering explains the composition principle that can underlie any of the other approaches.

For introductory background, consult the separate foundational entries `web-rendering.md`, `server-side-rendering.md`, `static-site-generation.md`, `client-side-rendering.md`, `incremental-static-regeneration.md`, and `hybrid-rendering.md`, when those files are available in the publication repository. Their presence and paths are not assumed by this package.

## Publication guidance

1. Preserve the exact article filenames to maintain predictable Markdown links.
2. Review repository-local metadata and article routing conventions before publication; this bundle does not alter an index page or publishing configuration.
3. Verify examples using the actual framework and runtime versions before presenting them as deployment templates.
4. Test external links, code rendering, and accessibility within the final publishing pipeline.
5. Keep the separate final audit as an archival quality-control record.

## Editorial classification notes

- **Partial Prerendering:** Next.js 16 uses Cache Components instead of older experimental PPR configuration.
- **ESI:** The ESI/1.0 W3C publication is a Note, not a W3C Recommendation; platform implementations vary.
- **On-demand rendering:** A broad term overlapping request-time SSR and sometimes lazy artifact generation.
- **Universal rendering:** Not all code executes in both environments; server-only and client-only boundaries remain necessary.
- **Component-based rendering:** Does not itself prescribe SSG, SSR, CSR, or a particular framework.

---

**Editorial scope:** General reference material; no institutional implementation claims. Source review and bundle audit completed November 30, 2026.
