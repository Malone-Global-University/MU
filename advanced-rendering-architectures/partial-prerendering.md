# Partial Prerendering

**Subject:** Computer Science → Web Development → Rendering and Content Delivery → Advanced Rendering Architectures  
**Article type:** Technical encyclopedia reference  
**Common abbreviation:** PPR  
**Related concepts:** Prerendering, static shell, server-side rendering, streaming, Suspense, cache components, hybrid rendering

## Overview

**Partial prerendering (PPR)** is an architectural approach in which a page is divided into portions that can be prepared and reused before a visitor's request and portions that are resolved later, often at request time. A typical implementation produces a static **shell** containing the layout and stable content. Dynamic regions are completed separately and integrated into the page using server-side rendering and, frequently, streaming.

PPR aims to remove an unnecessary tradeoff between a fully static page and a fully dynamic route. A page containing stable navigation, editorial content, and a personalized recommendation panel does not necessarily require every byte to be recomputed for each visitor. The common shell can be prepared once, while the personalized area is generated under a private request context. Whether this is faster depends on the boundary design, cache correctness, data dependencies, infrastructure, and client work.

The term is especially associated with modern Next.js development, but the architectural principle is broader. **PPR is not a browser standard** and its exact runtime mechanics are framework-specific. In Next.js 16, the earlier experimental PPR configuration was replaced by the **Cache Components** model, which opts into PPR through `cacheComponents` and uses explicit caching directives and Suspense boundaries [1][2]. Older examples that rely on `experimental_ppr` may no longer apply.

---

## 1. Definition and Essential Characteristics

A partially prerendered route includes at least one region generated in advance and at least one region whose final value is resolved outside that advance generation phase. The regions share a coherent document or page experience, but they do not necessarily share generation time, cache scope, or data dependencies.

Four properties distinguish a sound design:

1. **Prerenderable shell.** Stable content can be computed without access to private request state.
2. **Explicit dynamic boundaries.** Work that requires a visitor's cookies, fresh data, or other request-time context is isolated.
3. **Consistent assembly.** The shell and dynamic results are combined without invalid markup, unexpected layout shifts, or broken accessibility.
4. **Correct cache partitioning.** Publicly reusable content remains separate from material that should never be shared across users.

PPR is more specific than the general label *hybrid rendering*: hybrid rendering may mix entire static and dynamic routes or add client widgets to static pages without creating a static/dynamic boundary inside the same server-rendered route. PPR focuses on that intra-page relationship.

## 2. Historical Development

Websites have long reused page chrome, templates, and cached fragments. A server-side template could assemble a shared header with dynamic records, and an edge cache could substitute fragments at the intermediary layer. Such systems anticipated the general idea of mixed freshness, but their mechanisms differ from modern framework-level prerendering of component trees.

The growing use of component-based rendering encouraged finer-grained treatment of static and dynamic content. Streaming SSR allowed servers to deliver a shell while deferred content was still loading. Frameworks then integrated static shell construction with the server's ability to finish unresolved regions when the request arrived.

Next.js introduced experimental Partial Prerendering in earlier App Router releases. In Next.js 16, the documented approach changes: the experimental route-level PPR flag and related configuration were removed, and PPR is instead enabled using **Cache Components**. The framework can prerender what is cacheable and defer uncached work behind Suspense boundaries [1][2][3]. This version transition is a notable reminder that architecture concepts outlive specific feature flags.

## 3. The Shell-and-Holes Model

A common explanatory model is a reusable shell with **holes** reserved for later content:

```text
Build / prerender stage
┌──────────────────────────────────────┐
│ Header · navigation · article title │  reusable
│ Introductory text                   │  reusable
│ ┌──────────────────────────────────┐ │
│ │ Personalized recommendations     │ │  dynamic boundary
│ │ (placeholder during prerender)   │ │
│ └──────────────────────────────────┘ │
│ Footer                              │  reusable
└──────────────────────────────────────┘

Request stage
  Shared shell  +  authorized dynamic result
       │                    │
       └──────────┬─────────┘
                  ▼
            HTTP response
```

The holes need not correspond to independent URLs or separate browser fetches. Some PPR implementations use a single streamed document response containing placeholders and subsequent completion instructions. A fully client-generated widget inserted after page load is a different arrangement, even if the visual result resembles the diagram.

The shell should contain useful content rather than only an animated placeholder. Reuse has greatest value when its parts are genuinely stable across users and locales. If the shell depends on account state, the cache must either vary correctly by that state or exclude the sensitive data.

## 4. Data Dependencies and Rendering Boundaries

The most important design operation is classifying each dependency. Public navigation data and a stable article description are candidates for prerendering. A shopper's cart, permissions, account alerts, or region-sensitive pricing may require request-specific computation. Some public data is dynamic but still cacheable under an explicit freshness contract.

A rendering boundary should be drawn where ownership and freshness change, not simply around every component. A nested dynamic component can force an unexpectedly large portion of the page into request-time work if its data is accessed too high in the component tree. Conversely, incorrectly caching a function that reads session-specific information can create a privacy breach.

Treat three categories separately: **build-known data**, **reusable server data**, and **per-request data**. Prerendering often handles the first; framework caches may handle the second; the third needs isolation and appropriate response policies. The architecture should specify what happens when reusable data expires while a dynamic request is in progress.

## 5. Next.js 16 and Cache Components

Next.js documentation describes `cacheComponents` as the entry point for its newer partial-prerendering model. When enabled, the framework attempts to build a reusable shell out of renderable and appropriately cached work. Uncached asynchronous work requiring request-time data is placed within Suspense boundaries so a fallback can be included in the shell [2][4].

A simplified illustrative configuration is:

```ts
// next.config.ts — Next.js 16 Cache Components model
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
}

export default nextConfig
```

A route may then separate a static heading from a deferred server component:

```tsx
// app/page.tsx — conceptual Next.js App Router example
import { Suspense } from 'react'
import { cookies } from 'next/headers'

async function PrivateGreeting() {
  const cookieStore = await cookies()
  const preference = cookieStore.get('displayName')?.value ?? 'visitor'
  // Production code must validate, normalize, and safely limit untrusted input.
  return <p>Welcome, {preference}.</p>
}

export default function Page() {
  return (
    <main>
      <h1>Public reference page</h1>
      <p>This stable introduction can be prerendered.</p>
      <Suspense fallback={<p>Preparing your greeting…</p>}>
        <PrivateGreeting />
      </Suspense>
    </main>
  )
}
```

This example illustrates placement of request-aware work behind `Suspense`; it is not a complete authentication system. Cookie data is not automatically trusted, and a display-name cookie must never become proof of identity or authorization. Exact bundling and streaming behavior should be tested against the deployed Next.js version. The historical `experimental.ppr` / `experimental_ppr` configuration belongs to older releases and should not be substituted here [1].

## 6. Framework-Neutral Demonstration

The following pseudocode deliberately avoids specifying a framework or wire protocol:

```python
# Educational pseudocode: conceptual prerender + request lifecycle.

def build_shell():
    return {
        "before": "<main><h1>Catalog</h1><section>",
        "fallback": "<p>Loading account-specific offers...</p>",
        "after": "</section></main>",
    }

SHELL = build_shell()  # Executed before requests, or cached for reuse.

def respond(request):
    principal = authenticate(request)  # Must occur before private data access.
    stream(SHELL["before"])
    stream(SHELL["fallback"])  # Some frameworks emit a placeholder here.
    offers = load_offers_for(principal)
    # A real PPR framework coordinates insertion and markup safely.
    stream(framework_encoded_completion(offers))
    stream(SHELL["after"])
```

The functions `authenticate`, `load_offers_for`, `stream`, and `framework_encoded_completion` are placeholders, not runnable APIs. The example emphasizes architecture boundaries; it does not purport to reproduce a framework's actual streaming protocol. The latter may contain scripts or structured payloads that safely reconcile placeholders with finished regions.

## 7. Caching and Invalidation

PPR introduces multiple caches: generated shell, reusable data, potentially the final response, and assets required by the page. Each cache needs an explicit key, scope, expiry, and invalidation policy. Revalidation of a public article should not invalidate unrelated private data, and changing a session should not require rebuilding the public shell.

Do not assume that a cached shell makes the whole response public. A shared cache that stores a completed personalized HTML response under a public URL can expose information between users. A safer policy separates globally reusable artifacts from per-user response output; the final response may require `Cache-Control: private` or `no-store` depending on its sensitivity and intended behavior.

Data freshness is not solely an HTTP header decision. It also depends on how the framework caches server functions, fetch results, prerendered artifacts, and streamed completions. Instrument the source of a stale result before attempting to fix it by indiscriminately disabling every cache.

## 8. Failure Modes and Observability

Potential failures include an empty shell that gives little benefit, dynamic content leaking into a shared artifact, a fallback that never resolves, duplicated data requests, a framework hydration mismatch, and visual shifts when deferred regions expand. Another failure occurs when a personalization lookup that should be protected executes during a shared build phase.

Record whether output came from the build artifact, a shared data cache, or request-time computation. Measure fallback duration, dynamic boundary completion time, response aborts, cache-hit ratios, unexpected prerender attempts, and server-side error rates. Observability should make it possible to answer: *Which boundary was slow? What cache supplied this value? Was this output scoped to a user or shared?*

A robust design also specifies the behavior when a dynamic component fails: retain the stable shell, display a meaningful error or alternative content, and avoid presenting the fallback as successful final information.

## 9. Performance, Cost, and Scalability

PPR can improve the initial delivery of stable content while preserving request-time personalization. Its potential benefits are greatest when the reusable shell is meaningful and expensive dynamic work can be isolated. In favorable cases, the server avoids repeating layout work and the browser can show a useful page before the slowest query completes.

The cost is additional complexity: multiple lifecycle phases, cache invalidation, partial failures, stream management, and more demanding tests. Cache keys may multiply if content varies by locale, device class, or other dimensions. A shell assembled with many serialized client dependencies may still transfer substantial JavaScript. Neither PPR nor a cache component feature automatically solves excessive hydration.

Compare PPR with well-cached traditional SSR and a simpler static page plus small client enhancement. The best choice depends on the content's value and sensitivity, not on which framework feature is most recent.

## 10. Accessibility, Security, and Search Visibility

Prerender stable headings, landmarks, and important content where possible. For deferred regions, retain logical reading order and reserve sensible space. Loading messages should communicate status without causing repeated announcements. Form controls must not appear active before their required data and event handling are available.

Output escaping is required in both stages. A safe prerendered shell does not make request-time fragments safe. Avoid interpolating raw strings into HTML, script blocks, CSS, or URLs. Authenticate and authorize dynamic data access before generating any personalized bytes. Ensure cache policy prevents cross-user reuse of sensitive results.

Search crawlers can benefit from substantive HTML available in the shell, but indexing of late-streamed content varies by crawler and timing. Important public text should not be unnecessarily hidden behind a private or delayed boundary.

## 11. Comparison and Selection Criteria

| Criterion | SSG | SSR | PPR | CSR |
|---|---|---|---|---|
| Stable HTML ready before request | Yes | Not necessarily | Yes, for shell | Often shell only |
| Request-specific HTML regions | Not in build artifact | Yes | Yes | Browser fetch / render |
| Intra-route mixed generation timing | Via enhancement | Possible with streaming | Defining characteristic | Client state updates |
| Primary computation | Build | Server runtime | Build/cache + server | Browser |
| Complexity of cache scopes | Often low | Moderate | Potentially high | Data-cache dependent |
| Good fit | Stable pages | Dynamic pages | Stable shell plus dynamic regions | Rich client-driven interfaces |

Use PPR when a page genuinely contains substantial stable material and separately resolvable dynamic regions. Avoid adopting it solely to replace simple SSR pages whose entire content depends on the same request-specific query. Carefully verify framework versions before copying examples: the architecture is stable as a concept, but its configuration surface has changed [1].

### Applied case study: an academic course catalog

Imagine a course-catalog route displaying public course descriptions, stable degree requirements, and a student-specific enrollment panel. The public content can be prerendered and cached as a shared shell. The enrollment panel depends on the visitor's signed-in identity, prerequisites, and available seats; its response cannot safely be computed in a public build artifact. In a PPR design, a fallback reserves the enrollment panel's position while authorized server computation resolves it.

This example exposes an important distinction between **publicly reusable** and merely **relatively stable** content. A course description may change infrequently, but a public enrollment count may change every few seconds. Both may still be shareable across visitors, subject to different cache expirations. The individual student's eligibility is not publicly shareable, however, even if it rarely changes. The cache model needs at least three categories: a shell artifact, reusable-but-expiring public data, and user-specific data.

A safe test signs in as two different students, opens the same course URL, and verifies that one student's eligibility never appears in the other's response or in a shared cache. Another test changes a course description and checks that shell invalidation reaches newly served responses. A third test temporarily disables the enrollment backend and ensures the public catalog remains accessible without falsely announcing that enrollment is open or closed.

An architectural review should also ask whether the enrollment panel truly needs server-side streaming. A simpler static catalog with a private API call after loading may provide an adequate user experience. PPR is most compelling when the server-integrated dynamic region is important to the first-page experience and reusable prerendered content constitutes a meaningful proportion of the page.

### Implementation audit checklist

Document each boundary's data source, generation time, cache scope, expiry, authorization requirements, and fallback behavior. If a component is imported from a shared library, verify that it does not read request-specific values while being prerendered. Confirm that server-only secrets are absent from serialized client payloads and that dynamically generated HTML is encoded safely.

Measure the time until the shell becomes visible, the time each dynamic region resolves, and the overall completion time. Compare these metrics with a conventional well-cached SSR route. A PPR design is not justified if its boundaries introduce considerable complexity without a demonstrable improvement in perceived latency or resource use.

Finally, verify current framework configuration against the exact deployed version. A migration guide for a previous major release may give materially different instructions for caching or partial prerendering. Automated tests should catch accidental changes from prerendered to request-time execution when a dependency is modified.


## 12. Exercises, Review Questions, Glossary, and Further Reading

### Practical exercises

1. Categorize each region of a news page as static, reusable with expiry, or request-specific.
2. Draw cache boundaries for a product page containing public details and a private loyalty discount.
3. Modify the conceptual page to include a placeholder of fixed height and test layout stability.
4. Read the currently installed framework's documentation and identify how it distinguishes cached versus uncached work.
5. Design a regression test that detects cross-account cache leakage.
6. Compare LCP and response-completion time for a fully cached SSR route and a PPR route under a delayed private query.

### Review questions

1. What is the difference between PPR and route-level hybrid rendering?
2. Why does a shell need to be useful rather than merely fast?
3. Does a private dynamic component make a cached shell private?
4. Why is `Suspense` not synonymous with making content dynamic?
5. What changed in the Next.js 16 PPR configuration?
6. Can a static route with an ordinary client fetch be considered a PPR implementation automatically?
7. Which cache boundaries require authorization-sensitive testing?
8. How can late content affect accessibility and layout stability?

### Glossary

- **Partial prerendering:** Combining prerequest reusable output with portions resolved later.
- **Static shell:** Stable HTML prepared in advance for reuse.
- **Dynamic hole:** Region deferred until a later rendering phase.
- **Suspense:** Framework boundary for representing work that has not completed.
- **Cache Components:** Next.js model for explicit caching and partial prerendering.
- **Hydration:** Client activation of markup produced by an earlier rendering phase.
- **Cache scope:** Set of requests or users permitted to reuse a cached artifact.
- **Cache invalidation:** Expiring or replacing an outdated cached value.

### Related encyclopedia articles

`hybrid-rendering.md`, `streaming-server-side-rendering.md`, `static-site-generation.md`, `server-side-rendering.md`, `hydration.md`, `cache-revalidation.md`.

### References and technical documentation

1. Next.js. [*Upgrading: Version 16*](https://nextjs.org/docs/app/guides/upgrading/version-16). — Removal of experimental PPR flags and Cache Components transition.
2. Next.js. [*Migrating to Cache Components*](https://nextjs.org/docs/app/guides/migrating-to-cache-components). — Shell extraction and Suspense boundaries.
3. Next.js. [*Next.js 16*](https://nextjs.org/blog/next-16). — Cache Components and PPR history.
4. Next.js. [*Public Pages with Cache Components*](https://nextjs.org/docs/app/guides/public-static-pages). — Public-page caching and streaming boundaries.
5. Next.js. [*use cache directive*](https://nextjs.org/docs/app/api-reference/directives/use-cache). — Cacheable work.
6. React. [*Suspense*](https://react.dev/reference/react/Suspense). — Loading boundary semantics.
7. web.dev. [*Rendering on the Web*](https://web.dev/articles/rendering-on-the-web). — Rendering strategy tradeoffs.
8. MDN Web Docs. [*HTTP caching*](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching). — Representation reuse and revalidation.
9. OWASP. [*Cross Site Scripting Prevention Cheat Sheet*](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html). — Safe dynamic output encoding.

---

**Editorial scope:** PPR is treated as an architectural concept; Next.js 16 is documented as a specific implementation, not a universal specification. Documentation checked November 30, 2026.
