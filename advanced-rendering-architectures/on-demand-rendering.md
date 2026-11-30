# On-Demand Rendering

**Subject:** Computer Science → Web Development → Rendering and Content Delivery → Advanced Rendering Architectures  
**Article type:** Technical encyclopedia reference  
**Common abbreviation:** None standardized  
**Related concepts:** Server-side rendering, dynamic routes, request-time computation, on-demand generation, prerendering, caching

## Overview

**On-demand rendering** is the generation of page content when it is needed rather than exclusively during an earlier authoring or build stage. In contemporary web frameworks, the term often describes a server producing HTML in response to an HTTP request. However, the phrase has **no single cross-framework definition**: some systems also use it for generating a previously absent page artifact, refreshing cached output after an event, or rendering a selected route at runtime while the rest of the site is prerendered.

On-demand rendering is closely related to server-side rendering (SSR). The practical distinction is often **emphasis**: SSR identifies the server as the rendering environment; *on-demand* emphasizes that the computation occurs because a route, cache miss, revalidation trigger, or user request requires it. The categories can overlap completely in a given application.

Astro uses *on-demand rendering* specifically for server-side routes that are generated as requested, in contrast to routes produced ahead of time. Its current documentation requires an appropriate server adapter and explains route-level control through `prerender` [1]. The term should not be treated as a distinct browser rendering engine or universally standardized wire protocol.

---

## 1. Definition and Scope

An on-demand route has a mechanism to produce a response after deployment when the route is requested or its output must be renewed. The mechanism may combine templates, structured content, database queries, authenticated identity, API responses, and caching.

Two modes should be distinguished:

1. **Request-rendered responses:** the server computes HTML for a request, potentially reusing cached dependencies.
2. **On-demand artifact generation:** the system builds a reusable page or fragment when a trigger occurs, then stores it for later requests.

The first is a common form of SSR; the second can resemble ISR or lazy static generation. Because the phrase *on-demand* is broad, technical documentation should always specify whether the result is reused, what triggers generation, where it executes, and how long it stays valid.

A browser application that fetches JSON after page load also performs work on demand, but that does not make its page an on-demand *server-rendered* document. Execution location and generated output must be stated.

## 2. Historical Development

Dynamic web pages have been generated in response to requests since early server-side scripting and application-server technologies. Web applications used request parameters and databases to construct personalized, searchable, or frequently updated HTML that could not be fully authored in advance.

As static site generators became more widely used, frameworks needed a way to mix prebuilt content with routes whose values were unknown at build time. Request-time page generation became a route-level decision, while caching and regeneration added intermediate possibilities. The term *on-demand rendering* emerged prominently in framework documentation to distinguish server-generated routes from prerendered output.

Current Astro documentation describes on-demand rendering with server adapters and per-page `prerender` settings [1]. Previous releases used configuration names that changed over time; one should check the deployed version rather than blindly copying older examples. These naming changes do not alter the underlying principle of deciding when a page is generated.

## 3. Request Lifecycle and Routing

```text
GET /article?topic=history
          |
          v
Router selects an on-demand handler
          |
          v
Validate parameters and authorize if needed
          |
          v
Load source data / cache / template
          |
          v
Generate and encode HTML
          |
          v
Set status + cache policy + response headers
          |
          v
Deliver HTML to browser
```

The handler must distinguish a missing page from an unauthorized or temporarily unavailable page. It should return meaningful HTTP statuses, not a successful 200 response containing only an error message. Query parameters and route segments should be validated and bounded before expensive rendering work.

The browser sees ordinary HTML whether it was assembled at build time or at request time. The difference lives in the server-side lifecycle and the application's cache behavior.

## 4. When On-Demand Rendering Is Valuable

**Unbounded routes.** An application may have a vast catalog whose individual URLs are not all known during a build. Generating a requested record when it is first needed avoids creating every possible page in advance.

**Personalized views.** A page showing an authenticated user's orders, draft documents, or account-specific notices must use authorized request context, even if its layout is shared.

**Rapidly changing content.** Search results, inventory, frequently updated statistics, and operational dashboards may need request-time information, although some can be safely cached for a short period.

**Cost-aware hybrid websites.** A content-focused site may keep most articles as generated files and use a server runtime only for search, account features, or APIs that cannot be precomputed.

Do not equate *dynamic* with *uncacheable*. A request-rendered public response can be reused within a defined freshness window. Nor does *on-demand* automatically imply personalization: a public search result or record detail route can be dynamically generated without user identity.

## 5. Practical Example: Astro Route-Level Rendering

In an Astro project using a supported server adapter, a route can explicitly opt out of prerendering:

```astro
---
// src/pages/current-time.astro
export const prerender = false;
const generatedAt = new Date().toISOString();
---
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8" /><title>Request-time page</title></head>
  <body>
    <main>
      <h1>Request-time page</h1>
      <p>Generated at: <time datetime={generatedAt}>{generatedAt}</time></p>
    </main>
  </body>
</html>
```

The route illustrates server runtime evaluation. It requires a suitable adapter and deployment environment; `export const prerender = false` alone does not create a server runtime when none is configured [1]. Astro projects configured to render all pages on demand do not need to repeat the opt-out on every route; exact behavior depends on the selected output mode and version.

The timestamp example is educational rather than a recommendation to generate per-request timestamps in public pages. A stable article should generally not become uncachable merely to show a changing timestamp.

## 6. Framework-Neutral Python Example

The following small server illustrates a bounded, request-time public catalog lookup:

```python
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from html import escape
from urllib.parse import urlsplit, parse_qs

RECORDS = {
    "ssr": "Server-side rendering generates HTML on a server.",
    "ssg": "Static site generation creates HTML before requests.",
}

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        request_url = urlsplit(self.path)
        if request_url.path != "/entry":
            self.send_error(404)
            return
        query = parse_qs(request_url.query)
        slug = query.get("slug", [""])[0]
        if len(slug) > 40:
            self.send_error(400)
            return
        text = RECORDS.get(slug)
        if text is None:
            self.send_error(404)
            return
        body = ("<!doctype html><html lang='en'><head><meta charset='utf-8'>"
                "<title>Entry</title></head><body><main><h1>"
                + escape(slug.upper()) + "</h1><p>" + escape(text)
                + "</p></main></body></html>").encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Cache-Control", "public, max-age=30")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 8080), Handler).serve_forever()
```

Save as `on_demand_demo.py`, start it with Python, and request `http://127.0.0.1:8080/entry?slug=ssr`. A valid slug is rendered into HTML during the request. The data is intentionally public and deterministic, so a short public cache directive is appropriate. Do not reuse this policy for private records. Python's standard-library server is for local education, not production exposure [2].

## 7. Rendering and Caching Are Separate Decisions

An on-demand renderer can compute a page for each request, render only on a cache miss, or produce a reusable artifact for later delivery. These are distinct policies. The correct policy depends on the public/private nature of the data, freshness requirements, traffic volume, and operational cost.

A route with a shared public cache may not execute its rendering logic for every request. Therefore, a timestamp rendered into the HTML is not proof of a fresh server computation on every visit. Compare response headers and cache status to determine what happened.

A private account page may use server-side caching of safe internal queries but should prevent shared HTTP caches from returning one person's completed HTML to another person. Authentication and cache partitioning must be designed together, not as unrelated optimizations.

## 8. On-Demand Rendering Versus ISR and SSG

SSG builds pages ahead of requests. Traditional SSR generates page HTML at request time. ISR updates selected reusable static output after deployment under a revalidation policy. On-demand rendering may describe request-time SSR or generation triggered by demand, so the label by itself does not determine which cache and artifact lifecycle is used.

For example, a product URL generated during the first request and then cached as reusable HTML might be described as on-demand static generation or an incremental generation strategy. A route that creates fresh personalized HTML on each authorized request is ordinary SSR. Both are *on demand* in an everyday sense, but their correctness and capacity profiles differ.

Avoid classifying all on-demand rendering as ISR. ISR requires a defined regeneration mechanism for reusable page output; merely rendering a page after an incoming request is not enough.

## 9. Performance, Scalability, and Cost

The server must have enough capacity to handle cache misses and expensive dynamic routes. Unbounded path parameters, uncontrolled queries, and deliberately expensive render steps can exhaust resources. Apply limits, pagination, query timeouts, and sensible cache strategies.

Measure TTFB, origin render duration, database latency, template work, cache hit rate, queueing time, error rate, and cost per rendered page. For public content, compare the runtime cost with building it once. For authenticated content, compare generating a full page with rendering a static shell plus private API requests.

A full-site rebuild can become burdensome when the content catalog grows, but an on-demand approach transfers some work from the deployment stage to runtime. This is a capacity tradeoff, not automatically an improvement.

## 10. Security, Accessibility, and Operations

Validate route inputs, escape output in the correct HTML context, protect database access with parameterized queries, and enforce authorization on the server. An attacker may deliberately request many distinct URLs to defeat caches and force costly work. Implement quotas, rate limits, and safe error handling appropriate to the risk.

Request-rendered HTML should contain semantic content, logical heading levels, and forms that work without unnecessary client code. Its search visibility depends on the delivered content and crawl policy; SSR can expose article text directly, but bad status codes or broken canonical URLs still harm discoverability.

Log route matching, generation duration, cache behavior, and errors without exposing credentials or private parameters. Ensure deployment adapters, serverless timeouts, and runtime storage limitations match the workload.

## 11. Architectural Comparison and Decision Criteria

| Strategy | Work typically happens | Reusable artifact | Typical motivation |
|---|---|---|---|
| Authored HTML | Authoring | Yes | Small stable pages |
| SSG | Build | Yes | Larger stable content collections |
| On-demand SSR | Request | Maybe, if cached | Dynamic/unknown content |
| ISR | Post-deployment regeneration | Yes | Reusable output needing selective updates |
| CSR | Browser | Depends on data caching | Client-managed interactive UI |

Choose on-demand rendering when the response depends on information unavailable or unsuitable for build-time generation. Choose SSG when content is stable and precomputation is straightforward. Combine both when a site contains fundamentally different route categories.

The key documentation question is: **Does “on demand” mean render every request, render on a cache miss, or regenerate a reusable artifact?** An architecture is not adequately specified until that is answered.

### Applied case study: a large public document registry

A public document registry contains hundreds of thousands of entries, with new records appearing continually. Generating every possible document page during each deployment might make builds excessively long. A hybrid architecture could prerender a small set of high-traffic category pages while using on-demand server rendering for individual document URLs that are requested less frequently.

This strategy requires a clear cost model. If most documents are rarely accessed, generating them only when needed can reduce build time and storage. But if a popular document receives thousands of visits, recomputing identical public HTML each time would be wasteful. A shared cache or a generated reusable artifact may provide a better balance. The architecture must specify which layer owns the cache and how corrections invalidate it.

A registry also needs accurate status handling. A nonexistent document should return 404; a temporarily unavailable data service may warrant an error status rather than an invented empty record. If a document is withdrawn but its old page remains in a cache, the invalidation process should preserve the withdrawal policy and avoid showing content that is no longer authorized for publication.

An operational test could request an existing record, a missing record, and one with an unusually long identifier. It should verify correct statuses, bounded processing, escaped HTML, and predictable cache behavior. When a new document is added, it should become reachable without requiring a full-site rebuild if the chosen on-demand strategy is intended to support newly created routes.

### Implementation controls and audit questions

Define route patterns, input limits, canonical URL rules, data fetch timeouts, and authorized content visibility. Decide whether an on-demand result is uncached, cached temporarily, or stored as a regeneration artifact. Each choice has a distinct invalidation strategy and cost profile.

For large catalogs, test adversarial access patterns that request many unique IDs and force cache misses. Resource limits and rate controls should prevent a low-cost client request from triggering disproportionately expensive server work. Track render time and cache status per route class so the system can identify which routes would benefit from prerendering.

Finally, clarify terminology in architectural documentation. The phrase *on demand* may conceal materially different systems unless the record explains what event triggers work, where HTML is generated, and whether subsequent requests reuse the same output.


## 12. Exercises, Review Questions, Glossary, and Further Reading

### Practical exercises

1. Run the Python example and test valid, unknown, and oversized slug parameters.
2. Add a second record and observe the relationship between query parameters and HTML output.
3. Change the route to `Cache-Control: no-store` and explain the difference from a short public TTL.
4. Classify routes of a hypothetical encyclopedia into prerendered and on-demand categories.
5. Review Astro's current server adapter instructions and determine what runtime is necessary.
6. Design safeguards against a user requesting millions of unique expensive paths.

### Review questions

1. Why is *on-demand rendering* a broader term than a precise execution protocol?
2. How does on-demand SSR differ from ISR?
3. Can an on-demand response be cached publicly?
4. Why must a server adapter exist for an Astro on-demand route?
5. What distinguishes an unknown route from an unauthorized one?
6. Why is rate limiting particularly important for dynamic URLs?
7. When should a route be generated at build time instead?
8. Does request-time HTML generation require hydration?

### Glossary

- **On-demand rendering:** Page generation initiated by runtime need or a defined trigger.
- **Dynamic route:** Route whose response is computed using request-time conditions.
- **Server adapter:** Framework integration that produces code for a particular server runtime.
- **Prerendering:** Producing page output ahead of the request that consumes it.
- **Cache miss:** Request for which no reusable cached representation is available.
- **ISR:** Selective regeneration of reusable static output after deployment.
- **SSR:** HTML generation in a server environment.
- **Cache key:** Attributes used to identify a reusable response.

### Related encyclopedia articles

`server-side-rendering.md`, `static-site-generation.md`, `incremental-static-regeneration.md`, `hybrid-rendering.md`, `cache-invalidation.md`, `web-publishing-pipelines.md`.

### References and technical documentation

1. Astro. [*On-Demand Rendering*](https://docs.astro.build/en/guides/on-demand-rendering/). — Server adapters, route-level prerendering control.
2. Python Software Foundation. [*http.server*](https://docs.python.org/3/library/http.server.html). — Standard-library HTTP example limitations.
3. MDN Web Docs. [*Server-side rendering (SSR)*](https://developer.mozilla.org/en-US/docs/Glossary/SSR). — Server generation of HTML.
4. MDN Web Docs. [*Cache-Control*](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control). — Response caching policies.
5. Next.js. [*Incremental Static Regeneration*](https://nextjs.org/docs/app/guides/incremental-static-regeneration). — Selective regeneration for contrast.
6. Astro. [*Upgrading to Astro v5*](https://docs.astro.build/en/guides/upgrade-to/v5/). — Rendering configuration history.
7. OWASP. [*Cross Site Scripting Prevention Cheat Sheet*](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html). — Dynamic output safety.
8. web.dev. [*Rendering on the Web*](https://web.dev/articles/rendering-on-the-web). — Rendering architecture tradeoffs.

---

**Editorial scope:** The broad, nonstandard term is explicitly distinguished from conventional SSR, cache-triggered rendering, and ISR. Documentation checked November 30, 2026. Python is educational, not production-ready.
