# Web Caching

**Encyclopedia category:** Computer Science → Web Development → Rendering and Content Delivery → Content Delivery Infrastructure  
**Article type:** Technical reference and applied learning  
**Canonical filename:** `web-caching.md`  
**Technical source review:** 2026-11-30

> **Overview.** Web caching stores eligible responses or derived representations so subsequent requests can reuse previous work instead of retrieving or computing the same content again.

## 1. Definition and Scope

Caching is a resource-reuse strategy applied at several independent layers: the browser's HTTP cache, shared proxy caches, CDN edge nodes, application memory, data stores, and generated pages. An HTTP cache stores a response for reuse under rules described by HTTP semantics; an application cache may store query results or computed fragments under entirely separate rules. A cached response is not automatically fresh, publicly reusable, or correct for every requester. Correctness depends on the cache key, authentication context, response metadata, content variant, and invalidation policy.

A cache *hit* avoids some upstream work; a *miss* requires fetching or generating an answer. A cached object may be fresh, stale but revalidatable, or ineligible for storage. Hit rate matters, but a high hit rate is not a substitute for correctness. A shared cache that accidentally stores private account data is dangerous even if it reduces latency.

A useful operational boundary is the distinction between what this technique accomplishes and the adjacent systems it may depend on. Its configuration should be specified in terms of requests, representations, inputs, outputs and the authorities responsible for changes. A feature name alone cannot establish correctness, especially across vendors and runtime environments.

## 2. Historical Development and Conceptual Foundations

Early web browsers and intermediary proxies cached frequently requested files to reduce bandwidth and delay. As HTTP evolved, validators, expiration metadata, and shared-cache controls made reuse more predictable. Large CDNs extended these mechanisms geographically; modern applications additionally cache rendered routes, API results, database computations, and immutable bundles. RFC 9111 specifies the HTTP cache model and constraints, while implementations may layer on vendor-specific cache tags, tiers, and origin shields.

The emergence of personalized web applications changed the central design problem from “can a resource be stored?” to “under which identity and variation conditions is it safe to reuse?” That question links caching to privacy, authorization, release engineering, and content publishing.

The underlying principles remain relevant independently of any one framework. Technology-specific commands and hosting features should therefore be treated as examples of an architectural idea, not as the definition of that idea. Documentation for particular implementations may change more rapidly than standards-level HTTP concepts.

## 3. Architecture and Principal Components

- **Cache key.** The identifying request dimensions, usually method and target URI plus nominated variants; an incomplete key can confuse users or representations.
- **Cache entry.** Stored response metadata, body and timestamps, possibly retained in browser, intermediary, or application storage.
- **Freshness lifetime.** A period in which a stored response can normally be used without contacting its origin.
- **Validator.** An ETag or Last-Modified date that helps determine whether stale content changed.
- **Origin and edge.** The authoritative source and an intermediary that may serve replicas near users.
- **Variant metadata.** Vary and related policies that distinguish responses negotiated by request headers.

These components may exist in one process or across several services. Boundaries should be mapped explicitly, including where a request changes trust domain, where content is generated or copied, and which system is authoritative when different copies disagree. Clear diagrams of ownership are more useful than diagrams that show boxes without data flow.

## 4. Operational Lifecycle

1. **Request arrives.** The cache constructs the relevant key and determines whether a stored response exists.
2. **Eligibility is checked.** Storage and reuse constraints, authorization, method and Vary matching are evaluated.
3. **Fresh object is served.** An eligible fresh entry can be returned without an origin fetch.
4. **Stale object is validated.** A conditional request can ask the origin whether the representation changed.
5. **Representation is updated.** A 200 response may replace content; a 304 updates relevant metadata while keeping the body.
6. **Metrics are recorded.** Hit, miss, revalidation, age, origin load and errors indicate the cache’s real operational effect.

A lifecycle analysis identifies both the normal path and the exceptional path. A complete design also specifies what happens on a missing resource, permission rejection, stale dependency, timeout or publication rollback. Tests should cover these paths because defects frequently occur at transitions rather than during ordinary successful requests.

## 5. Technical Implementation Example

This standard-library demonstration represents a public page with a stable body, explicit freshness and a strong entity tag. Save it as `demo.py`, run `python demo.py`, and examine the response using `curl -i http://127.0.0.1:8761/guide`. Then supply the returned ETag in an `If-None-Match` request. The conditional response should be `304 Not Modified` without a response body.

```python
from hashlib import sha256
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

BODY = b"<h1>Public reference page</h1>"
ETAG = '"' + sha256(BODY).hexdigest() + '"'

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path != "/guide":
            self.send_error(404)
            return
        if self.headers.get("If-None-Match") == ETAG:
            self.send_response(304)
            self.send_header("ETag", ETAG)
            self.send_header("Cache-Control", "public, max-age=60")
            self.end_headers()
            return
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Cache-Control", "public, max-age=60")
        self.send_header("ETag", ETAG)
        self.send_header("Content-Length", str(len(BODY)))
        self.end_headers()
        self.wfile.write(BODY)

if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 8761), Handler).serve_forever()
```

The code deliberately implements only one public resource; a general HTTP server needs correct parsing for multiple entity tags, weak validation, HEAD requests and more. It should not be deployed as a production server. A cache implementation also requires policy enforcement beyond the origin's illustrative response. Test `Cache-Control: no-store` on hypothetical personal pages and observe how that changes the permitted storage model.

**Verification boundary:** The example illustrates a specific mechanism in a small teaching environment. It is not a drop-in production configuration. Where the sample is hosted in a framework-specific runtime, syntax validation alone cannot establish platform behavior, network security or deployment readiness.

## 6. Design Strategies and Tradeoffs

| Decision | Consequence and evaluation |
|---|---|
| **What to cache** | Start with immutable, public assets; review HTML and APIs individually instead of applying a global cache rule. |
| **Key construction** | Include relevant representation dimensions; avoid user-supplied headers becoming unkeyed output influences. |
| **Freshness selection** | Choose a lifetime from business tolerance for stale data, not from an arbitrary one-size-fits-all number. |
| **Revalidation** | Provide validators so a stale representation can be checked without always transferring the full body. |
| **Placement** | Browser, CDN and application caches have different privacy scope, latency, invalidation and control tradeoffs. |

A design review should make each decision testable: identify its assumptions, the alternative considered, the measurable consequence and the failure mode if the assumption proves false. In many web systems, a locally faster path is not globally better if it makes public output stale, creates more origin traffic, or makes a release impossible to reproduce.

## 7. Performance and Scalability

- **Latency.** A hit can eliminate origin network round trips and expensive rendering, but misses and revalidation still contribute delay.
- **Capacity.** Origin request reduction can increase throughput, especially for high-traffic public content; low reuse yields little benefit.
- **Variations.** Excessive cache keys fragment the working set and decrease hit rate; under-keying is a correctness problem.
- **Cost.** Storage, purging and prewarming add operational cost that must be balanced against avoided computation.

Performance should be assessed with representative traffic patterns rather than a single idealized request. Compare cold and warm paths, high-percentile latency, total work performed, and the pressure placed on shared dependencies. Evaluate error rates during demand spikes and deployment transitions, not only when resources are healthy.

## 8. Security, Privacy, and Accessibility

- **Private responses.** Treat authentication-dependent pages and credentials carefully; prohibit shared reuse unless explicitly safe under HTTP rules.
- **Cache poisoning.** Reject untrusted response modifiers and normalize key construction so attacker-controlled input cannot corrupt shared results.
- **Accessibility.** Caching should preserve correct content types, language and encoding; stale client resources can create broken interactions.
- **Failure containment.** Set appropriate stale policies; do not allow a resilience setting to expose revoked or sensitive information.

Security controls must apply at the correct boundary, including the browser, shared intermediaries, execution environments and deployment system. Accessibility applies to delivered outcomes rather than merely authored source: if a publishing or delivery mechanism breaks language metadata, scripts, focus order or essential resources, the resulting page can be unusable despite valid intermediate files.

## 9. Operations, Observability, and Reliability

- **Hit and miss metrics.** Measure by content class and geography; one aggregate hit ratio obscures problems in important paths.
- **Origin health.** Track latency, 5xx responses, request volume, and revalidation traffic during purge or cache cold starts.
- **Release coordination.** Version immutable assets and ensure HTML points to assets that remain available during deployment overlap.
- **Policy inventory.** Maintain an explicit matrix of route, cache location, privacy classification, TTL and invalidation owner.

Operational records should distinguish a *successful command* from a *verified user-visible outcome*. A job can exit successfully while serving an obsolete page, and an origin can report success while an intermediary returns another response. Instrument each important boundary and document the evidence required to close an incident or release.

## 10. Applied Case Study

Consider a public documentation site with a frequently visited article and an interactive account dashboard. A sensible policy gives hashed CSS bundles long-lived immutable caching, permits public article HTML to use a short freshness period with validators, and prohibits shared caching for the personalized dashboard. The site can achieve a high hit rate without making the dashboard public. If the article is corrected urgently, operators invalidate the article's relevant shared cache entry and ensure browser caches revalidate on their next request.

A mistaken blanket `public, max-age=86400` policy on every HTML route would appear fast in a basic benchmark yet create a serious privacy and editorial risk. The case therefore requires a test matrix with anonymous and authenticated requests, language variants, and staged publication updates. Monitoring must confirm not just the first response but also subsequent cache reuse, 304 handling, and propagation of corrected text.

The case illustrates a general evaluation sequence: classify the content and audience; identify the authoritative source; choose generation and reuse boundaries; define acceptable staleness and failure behavior; automate checks; then verify the actual result along the delivery path. Each decision should be revisited if the audience, content sensitivity or architecture changes.

## 11. Comparison, Limitations, and Common Misconceptions

Compared with *cache invalidation*, web caching describes the overall storage and reuse system. Compared with *cache revalidation*, it includes fresh hits that need no conditional request. A CDN is a geographic delivery architecture in which caching is common but not obligatory; application-level memoization is another form of reuse not governed solely by HTTP Cache-Control.

An effective evaluation asks whether content may safely be shared, whether origin costs justify storage, how quickly changes must appear, and whether failures should serve old content or fail closed. These questions should be answered for each response class rather than for the entire website as one unit.

**Common misconceptions**

- `no-cache` does **not** mean no storage; it requires validation before reuse.
- `no-store` addresses storage; it is not synonymous with short freshness.
- A cached response is not automatically shared between users; scope matters.
- Caching and CDN deployment are not equivalent technical decisions.

**Selection questions:** Who owns the authoritative data? Can a response be reused across visitors? What event should cause a refresh or rebuild? How can operators verify global correctness after a change? Which safeguards prevent the same optimization from becoming a privacy or availability problem?

## 12. Practical Exercises, Glossary, and References

### Practical exercises

1. Capture a 200 and 304 response and explain the transfer savings.
2. Compare a public HTML cache policy with a personalized account-route policy.
3. Design a key that accounts for language negotiation without caching arbitrary request headers.
4. Model the effect of a simultaneous purge on the origin request rate.
5. Inspect an actual site using browser developer tools and classify each cache layer.

For each exercise, preserve the commands used, expected outcome, actual observation and any unresolved exceptions. A defensible test report states exactly what was executed and does not infer distributed production behavior from a local test.

### Key terminology

- **Hit:** A request served from a cache entry without generating a new representation.
- **Miss:** A lookup that requires upstream fetching or computation.
- **TTL:** Time to live: an expiration duration selected by policy.
- **ETag:** A version identifier used in conditional HTTP requests.
- **Vary:** A header naming request fields that select stored response variants.
- **Shared cache:** A cache serving more than one user, such as a proxy or CDN.

### Further reading and primary references

1. [IETF, RFC 9111 — HTTP Caching](https://www.rfc-editor.org/rfc/rfc9111.html)
2. [MDN — HTTP Caching](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching)
3. [MDN — Cache-Control](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control)
4. [MDN — ETag](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/ETag)
5. [IETF, RFC 5861 — HTTP Cache-Control Extensions for Stale Content](https://www.rfc-editor.org/rfc/rfc5861.html)
6. [OWASP — Web Cache Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Web_Cache_Security_Cheat_Sheet.html)
7. [web.dev — Content Delivery Networks](https://web.dev/articles/content-delivery-networks)
8. [Cloudflare — CDN Reference Architecture](https://developers.cloudflare.com/reference-architecture/architectures/cdn/)

### Related encyclopedia articles

[Cache Invalidation](cache-invalidation.md) · [Cache Revalidation](cache-revalidation.md) · [Content Delivery Networks](content-delivery-networks.md)
