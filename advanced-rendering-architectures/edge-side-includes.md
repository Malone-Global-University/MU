# Edge-Side Includes

**Subject:** Computer Science → Web Development → Rendering and Content Delivery → Advanced Rendering Architectures  
**Article type:** Technical encyclopedia reference  
**Common abbreviation:** ESI  
**Related concepts:** Fragment caching, CDN, surrogate processing, server-side includes, edge computing, HTTP caching

## Overview

**Edge-Side Includes (ESI)** is a markup-based approach to assembling web responses from multiple content fragments at an HTTP intermediary, often a content delivery network (CDN) or other **surrogate** server. Instead of requiring the application origin to generate a finished page for every request, an intermediary can retrieve a base document, interpret inclusion instructions, fetch relevant fragments, and deliver the assembled representation.

ESI is useful when different sections of a page have different freshness or caching requirements. A largely stable product or article page might include frequently updated stock data or a rotating notice. The base content and each included fragment can be given separate caching policies, avoiding unnecessary regeneration of the whole page when one part changes. This possibility also introduces substantial responsibility: fragments must not expose user-specific information across cache boundaries.

ESI differs from browser-side inclusion because the **intermediary performs the assembly**. The browser normally receives already assembled markup. It differs from conventional SSI because the processing location is an intermediary or edge cache rather than the origin web server, although both use a concept of reusable fragments. The ESI Language Specification 1.0 was published as a **W3C Note**, not a W3C Recommendation or a mandatory browser standard [1]. Actual directive support and configuration remain provider-specific.

---

## 1. Definition and Terminology

In HTTP architecture, a **surrogate** is an intermediary that acts on behalf of an origin or downstream client for caching or transformation. An ESI-capable surrogate interprets ESI markup embedded in a response rather than simply forwarding it unchanged. Instructions can identify external resources that should be included in the final representation.

A typical ESI installation has three roles: (1) an origin serving a page template or base document; (2) origins or endpoints supplying fragments; and (3) a configured intermediary that recognizes and processes the markup. The last role is essential. Ordinary browsers do not implement ESI directives; if the intermediary has not been configured correctly, the browser may receive literal markup or otherwise incomplete output.

The term **edge-side** refers to processing nearer the content distribution network than the application origin, but not every deployed surrogate is geographically close to every visitor. The term does not guarantee a speed improvement. A fragmented page can be slower than a monolithic response if it requires many uncached origin requests.

## 2. Historical Development

As high-traffic websites adopted distributed caches, page-level caching proved too coarse for some applications. A page might be mostly public and stable, yet contain a small region requiring frequent refresh. Without fragment-level composition, the entire page could become uncachable or expensive to regenerate for every request.

The ESI initiative introduced an XML-based markup language intended to let intermediaries assemble responses and handle fragment-level caching. The ESI Language Specification 1.0, published in 2001 as a W3C Note, described include instructions and related processing constructs [1]. A W3C Note records submitted technical material; it is not the same standards status as a Recommendation.

Commercial CDN and reverse-proxy products subsequently incorporated ESI or ESI-like functionality with varying configuration and supported features. Akamai documents an ESI processing capability in its platform rules [2]. ESI coexists with modern edge functions, server-side rendering, and API aggregation; none is an automatic successor to the others.

## 3. Request and Assembly Lifecycle

```text
Browser              ESI-enabled surrogate           Origin(s)
   | GET /catalog          |                            |
   |---------------------->| GET base document          |
   |                       |--------------------------->|
   |                       | Base HTML with ESI tags     |
   |                       |<---------------------------|
   |                       | GET /fragments/notice      |
   |                       |--------------------------->|
   |                       | Notice fragment            |
   |                       |<---------------------------|
   | HTML assembled        |                            |
   |<----------------------|                            |
```

A cache hit can eliminate one or more origin requests. Depending on the provider, included fragments may also be processed recursively, constrained by depth limits or feature availability. The response may be streamed, buffered, or assembled using other vendor-specific rules.

From the browser's perspective, the final page is simply HTML. This is a server/intermediary content assembly mechanism, not a new browser rendering engine.

## 4. Core ESI Markup

The most familiar directive is `esi:include`, which identifies a resource to substitute into the containing response:

```html
<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Reference catalog</title></head>
<body>
  <header><h1>Reference catalog</h1></header>
  <main>
    <p>This introductory text belongs to the base document.</p>
    <esi:include src="/fragments/current-notice" />
  </main>
</body>
</html>
```

An ESI-capable surrogate may fetch `/fragments/current-notice` and substitute its output. The path is interpreted in the deployment's origin and provider configuration, not as a universal instruction to the browser. This snippet is deliberately minimal; ESI will not function if pasted into an ordinary static HTML page without a configured processor.

The ESI specification also describes conditional logic, variables, removal constructs, and error-related inclusion behavior [1]. **Support is not uniform.** A deployment should use the smallest directive subset supported by its actual intermediary and test the resulting bytes. Avoid assuming every CDN supports the entire 1.0 language.

## 5. Fragment Caching and Freshness

The major benefit of ESI is separate caching policy for base content and included content. For example, a base article may remain reusable for a day while a public event banner expires after a minute. These values are illustrative, not recommendations for every application.

| Fragment | Hypothetical freshness | Main risk |
|---|---|---|
| Public article body | 24 hours | Stale editorial corrections |
| Public event notice | 60 seconds | Stale schedule |
| Public category counts | 5 minutes | Inaccurate totals |
| Account-specific status | Private / no shared caching | Cross-account exposure |

The surrogate's effective cache behavior depends on upstream `Cache-Control`, surrogate policies, and platform-specific configuration. Some providers support extra cache-control semantics beyond ordinary browser HTTP caching [3]. An included fragment being short or fast to compute does not imply it can safely be cached publicly.

A fragment's freshness contract should identify its authoritative source, TTL, invalidation events, and fallback behavior. Page composition can produce mixed-age data. Designers should decide whether this is acceptable for the user-facing meaning of the page.

## 6. ESI Versus SSI and CSI

**Server-Side Includes (SSI)** usually runs inside the origin server's request processing pipeline. **Client-Side Includes (CSI)**, as a general browser-side pattern, uses JavaScript or another browser mechanism to obtain and insert content after the initial page is delivered. **ESI** uses an intermediary that acts between the origin and browser.

| Criterion | ESI | SSI | CSI |
|---|---|---|---|
| Assembly location | HTTP intermediary/surrogate | Origin web server | Visitor's browser |
| Browser usually sees includes | No, receives assembled HTML | No, receives assembled HTML | Often sees placeholder until load |
| Distinct fragment caching | Central design advantage | Possible with server configuration | Browser HTTP cache or app cache |
| Requires special infrastructure | ESI-aware surrogate | SSI-enabled server | Browser scripts and hosting |
| Personalized fragment risk | High if shared cache misconfigured | Application-dependent | API authorization still essential |

All three can be used to reuse components, but they have different operational and privacy contracts. Their abbreviations describe mechanism, not universally superior strategies.

## 7. Practical Design: A Public Catalog Page

Consider a catalog containing 50,000 public articles and a small list of recently revised entries. Recomputing the entire page for each revision is unnecessary if the stable article layout can be cached independently. An ESI origin might serve a base document containing the article list and one include directive pointing to a small public `recent-updates` endpoint.

A possible design sequence:

1. Assign the base catalog a stable URL and clear expiry policy.
2. Implement the updates fragment as a separate public route returning safe HTML markup.
3. Configure the surrogate to recognize ESI instructions from the authorized origin.
4. Cache the fragment under a shorter TTL than the base page.
5. Define a fallback if the fragment origin fails.
6. Test cache hits, cache misses, and deliberate invalidation with external requests.

The critical design decision is that both fragments are public. If the updates region instead contains a user's private reading history, a shared intermediary cache must not reuse one account's result for another. Where personalization is required, many deployments simplify the model by loading private data separately with authenticated client-side requests.

## 8. Security and Privacy Risks

ESI adds a powerful composition layer and therefore a new trust boundary. Inclusion directives must not permit attackers to choose arbitrary upstream URLs or internal resources. An unvalidated dynamic `src` can create server-side request forgery (SSRF) risk. Limit include targets to approved hosts and paths, reject dangerous input, and follow the surrogate's documented URL and recursion restrictions.

Cache poisoning can occur if untrusted parameters influence the generated fragment but are omitted from the cache key. Data leakage occurs if user-specific responses are stored in a shared cache. The fact that a response was fetched through an authenticated browser request does not automatically make it safe for a CDN to cache.

Sanitize or contextually escape fragment data at its origin. Assembling individually valid strings does not guarantee a safe final document if fragments are inserted into incompatible HTML, attribute, or script contexts. Apply CSP and other response headers at the final response boundary, considering which origin controls them.

## 9. Performance, Reliability, and Cost

When caches are warm, ESI can reduce origin load and update small page regions without invalidating large documents. It can also reduce duplication between applications sharing the same public fragments. However, a cold request may require multiple origin calls. Deeply nested includes, serial dependencies, and a slow fragment source can increase tail latency.

Assess surrogate cache hit rate, fragment origin latency, composed response latency, failure frequency, and monetary cost of CDN features. A design with twenty fragments is not necessarily better than a server-rendered page with one database query. Performance gains should be measured end to end, including the final content bytes delivered to visitors.

Reliability requires a fallback contract. If a nonessential public notice fails, a safe placeholder may be acceptable. If a fragment contains regulatory disclosures or a decisive transaction status, silently omitting it may be unacceptable. The final page's validity matters more than preserving a high surrogate hit ratio.

## 10. Accessibility, SEO, and Operations

Because the browser generally receives assembled HTML, important content can be exposed without a JavaScript requirement. Nevertheless, fragment boundaries can produce duplicate heading levels, invalid landmark structures, repeated element IDs, inconsistent language attributes, or broken focus order. Validate assembled pages rather than only each fragment in isolation.

Search indexing depends on the delivered page and crawler behavior; ESI is not inherently better or worse than conventional SSR for indexing. A crawl may observe stale fragments if their cache policy permits it. Include URLs must be stable and accessible to the intermediary, but they need not be advertised as separate user-facing pages.

Operational logs should correlate a composed page request with its fragment fetches. Capture cache status and origin errors while avoiding sensitive identifiers in public logs. In a multi-provider deployment, test whether ESI semantics survive provider changes or whether the site must fall back to origin assembly.

## 11. Architectural Comparison and Selection Criteria

| Question | ESI | Traditional SSR | Static page with CSR widget |
|---|---|---|---|
| Who composes initial HTML? | Intermediary | Application server | Build/author, then browser |
| Per-fragment shared caching | Native design emphasis | Possible with application cache | API/HTTP caching |
| Infrastructure portability | Provider-specific | Usually broad | Usually broad |
| User-specific content | Requires rigorous isolation | Natural with proper authorization | Natural with authenticated API |
| Operational complexity | CDN configuration + origins | App runtime + cache | JS + API + static hosting |
| Strong use case | Public fragments with different TTLs | Dynamic page generation | Small private widget on stable page |

Use ESI when the infrastructure supports it, fragments are well-defined, and separate caching produces measurable operational value. Do not choose it merely to avoid writing a reusable template, and do not use it to weaken user-data separation.

### Applied case study: regional public notices

A publication service distributes a national public guide with a notice that varies by region. The guide's main text changes once a month, while the region-specific notice changes daily. With ESI, a CDN could cache the guide body under a long freshness policy and include a separately cached public notice fragment using a controlled region key. The page is assembled at the intermediary rather than requiring the central origin to reconstruct the guide for every visitor.

This design must define the source of the region selection. A CDN-derived geographic hint can be useful for convenience, but users traveling or using a VPN might receive the wrong regional notice. For important disclosures, the visitor needs an explicit region selector and an understandable way to correct the value. The cache key must distinguish regions if the fragment varies by region; otherwise a notice created for one region could be returned in another.

A deployment test should first request the base page through the configured surrogate and inspect the final delivered HTML, ensuring no raw ESI directives remain where fragments should be assembled. Then warm the base and fragment caches independently, change the fragment's authoritative content, and verify when the updated version becomes visible. Finally, take the notice origin offline and ensure the fallback does not invalidate the entire guide.

The same use case can be implemented using origin-side templates or an edge function rather than ESI. ESI is attractive when the CDN already supports it and fragment-level reuse is valuable; otherwise it can become an additional vendor-specific maintenance surface.

### Operational readiness checklist

Document which origin hosts may be contacted by ESI directives and reject user-controlled arbitrary targets. Verify the intermediary's directive support rather than assuming the full W3C Note is implemented. Determine whether nested includes are permitted, which failures are recoverable, and what maximum processing depth or timeouts apply.

For each fragment, specify its cache key, cache scope, TTL, invalidation method, and expected fallback. An account-specific fragment must be kept out of shared caches or delivered through a separate authenticated mechanism. Include a cross-user test even when the base document is public, because the final assembled response inherits the sensitivity of its most private included data.

Inspect the composed HTML for duplicate IDs, broken headings, CSP conflicts, and incorrect character encoding. A valid fragment in isolation can still damage the final page when placed in an unsuitable markup context. Monitor surrogate cache status and fragment fetch latency separately so an increase in page time can be traced to the responsible dependency.


## 12. Exercises, Review Questions, Glossary, and Further Reading

### Practical exercises

1. Diagram an ESI system containing an article page, a rotating public notice, and an account-only widget.
2. Classify which fragments can be publicly cached and which require private delivery.
3. Write a cache-key policy for a fragment varying by language and locale.
4. Evaluate what happens when an included fragment returns HTTP 500.
5. Design safeguards against attacker-controlled include URLs.
6. Compare network calls for a warm-cache ESI request and a cold-cache request.

### Review questions

1. Why do browsers not need to understand ESI markup?
2. How does an ESI surrogate differ from an origin performing SSI?
3. What is the standards status of the ESI 1.0 document?
4. Which threat arises when include URLs are unvalidated?
5. Can two public fragments have different TTLs?
6. Why might a personalized fragment be inappropriate for a shared cache?
7. How can a cold ESI request become slower than buffered SSR?
8. What should be audited after fragments are assembled into a final document?

### Glossary

- **ESI:** Markup language for assembling web responses at a surrogate intermediary.
- **Surrogate:** HTTP intermediary carrying out caching or transformation on behalf of an origin.
- **Fragment:** Independently retrieved or generated region of a webpage.
- **TTL:** Time during which cached content is considered fresh.
- **Cache key:** Attributes used to identify a stored representation.
- **Cache poisoning:** Attack that manipulates what a shared cache stores or returns.
- **SSRF:** Server-side request forgery, often involving unsafe upstream URL selection.
- **Origin:** Server or service providing the authoritative resource.

### Related encyclopedia articles

`server-side-includes.md`, `client-side-includes.md`, `edge-rendering.md`, `content-delivery-networks.md`, `web-caching.md`, `cache-invalidation.md`.

### References and technical documentation

1. W3C. [*ESI Language Specification 1.0*](https://www.w3.org/TR/esi-lang/). — ESI language, purposes and Note status.
2. Akamai. [*Edge Side Includes*](https://techdocs.akamai.com/property-mgr/docs/esi-edge-side-includes). — Provider implementation.
3. Akamai. [*Learn About Caching*](https://techdocs.akamai.com/property-mgr/docs/know-caching). — Edge caching and origin cache controls.
4. MDN Web Docs. [*HTTP caching*](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching). — Cache freshness and revalidation principles.
5. MDN Web Docs. [*Cache-Control*](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control). — Public versus private reuse.
6. OWASP. [*Server Side Request Forgery Prevention Cheat Sheet*](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html). — Safe upstream requests.
7. OWASP. [*Cross Site Scripting Prevention Cheat Sheet*](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html). — Context-aware output encoding.

---

**Editorial scope:** ESI is described as a specific intermediary markup mechanism, not as a synonym for all edge rendering. The markup example requires configured ESI infrastructure. Documentation checked November 30, 2026.
