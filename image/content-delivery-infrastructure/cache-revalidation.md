# Cache Revalidation

**Encyclopedia category:** Computer Science → Web Development → Rendering and Content Delivery → Content Delivery Infrastructure  
**Article type:** Technical reference and applied learning  
**Canonical filename:** `cache-revalidation.md`  
**Technical source review:** 2026-11-30

> **Overview.** Cache revalidation tests whether a stored response still represents the current resource, often using conditional HTTP requests and representation validators.

## 1. Definition and Scope

Revalidation is not the same as fetching the complete resource. When a stored response becomes stale, a client or intermediary may ask the origin whether the representation has changed. The server can respond with `304 Not Modified`, allowing the cache to retain its body and update relevant metadata, or `200 OK` with a new representation. A 304 saves response-body transfer; it does not erase round-trip latency or all origin computation.

The two common HTTP validators are entity tags (`ETag`) and modification timestamps (`Last-Modified`). Entity tags can reflect content identity more precisely than timestamps; Last-Modified has coarser resolution and can be unreliable for rapid updates. Conditional requests with `If-None-Match` take precedence over `If-Modified-Since` when both are supplied in a normal GET/HEAD validation scenario. Validation and freshness are distinct: validators do not themselves set a time-to-live.

A useful operational boundary is the distinction between what this technique accomplishes and the adjacent systems it may depend on. Its configuration should be specified in terms of requests, representations, inputs, outputs and the authorities responsible for changes. A feature name alone cannot establish correctness, especially across vendors and runtime environments.

## 2. Historical Development and Conceptual Foundations

HTTP/1.1 developed conditional requests as a response to the cost of repeatedly moving unchanged representations. The modern HTTP Semantics and Caching specifications (RFC 9110 and RFC 9111) define validators and cache behavior, while RFC 5861 describes extensions for controlled stale serving. Browser, reverse-proxy and CDN caches may use these mechanisms differently depending on configuration, but their interoperability rests on consistent origin metadata.

Content delivery networks made validator efficiency significant at high scale: a small conditional exchange may avoid transferring a large asset from an origin to a distant cache. Revalidation nevertheless creates upstream traffic. This is why systems combine validators with suitable freshness intervals, request collapsing, and event-driven invalidation.

The underlying principles remain relevant independently of any one framework. Technology-specific commands and hosting features should therefore be treated as examples of an architectural idea, not as the definition of that idea. Documentation for particular implementations may change more rapidly than standards-level HTTP concepts.

## 3. Architecture and Principal Components

- **Stored representation.** The payload retained by a cache after a previous response.
- **Entity tag.** An opaque validator identifying a selected representation version, strong or weak.
- **Conditional request.** A request carrying a precondition, such as If-None-Match.
- **304 response.** A metadata response indicating that the selected representation need not be retransmitted.
- **Freshness policy.** Metadata controlling how soon a cache must consider validation.
- **Age tracking.** The mechanism by which caches account for the age of stored responses over time.

These components may exist in one process or across several services. Boundaries should be mapped explicitly, including where a request changes trust domain, where content is generated or copied, and which system is authoritative when different copies disagree. Clear diagrams of ownership are more useful than diagrams that show boxes without data flow.

## 4. Operational Lifecycle

1. **Initial fetch.** The client receives a 200 response with a representation and its validator.
2. **Entry becomes stale.** Freshness lifetime elapses or policy requires validation before reuse.
3. **Validator is sent.** The client sends an If-None-Match or If-Modified-Since conditional request.
4. **Origin compares versions.** The server determines whether the selected representation still matches.
5. **Cache updates metadata.** A 304 retains stored bytes; a 200 replaces them with an updated response.
6. **New freshness applies.** The cache resumes reuse within the permitted limits, subject to later changes.

A lifecycle analysis identifies both the normal path and the exceptional path. A complete design also specifies what happens on a missing resource, permission rejection, stale dependency, timeout or publication rollback. Tests should cover these paths because defects frequently occur at transitions rather than during ordinary successful requests.

## 5. Technical Implementation Example

Run this origin on `127.0.0.1:8762`. The first GET returns content and an ETag; a second GET that supplies `If-None-Match` with the exact ETag returns status 304. This sample uses `Cache-Control: no-cache`, which permits storage but requires successful validation before reuse. This deliberate choice makes the conditional exchange easy to observe.

```python
from hashlib import sha256
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

DOCUMENT = b"A revision-controlled public document.\n"
TAG = '"' + sha256(DOCUMENT).hexdigest() + '"'

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path != "/document":
            self.send_error(404)
            return
        # Demonstrates the simple exact-match ETag case only.
        if self.headers.get("If-None-Match") == TAG:
            self.send_response(304)
            self.send_header("ETag", TAG)
            self.send_header("Cache-Control", "no-cache")
            self.end_headers()
            return
        self.send_response(200)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("Cache-Control", "no-cache")
        self.send_header("ETag", TAG)
        self.send_header("Content-Length", str(len(DOCUMENT)))
        self.end_headers()
        self.wfile.write(DOCUMENT)

if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 8762), Handler).serve_forever()
```

A real implementation must handle lists of entity tags, weak comparisons, `If-None-Match: *`, date validators, HEAD methods and complete conditional semantics as specified by RFC 9110. ETags are opaque: clients should not assume a particular hash format or interpret their contents. A server that calculates an ETag from compressed versus uncompressed representations must ensure its validators and Vary policy match the actual selected representation.

**Verification boundary:** The example illustrates a specific mechanism in a small teaching environment. It is not a drop-in production configuration. Where the sample is hosted in a framework-specific runtime, syntax validation alone cannot establish platform behavior, network security or deployment readiness.

## 6. Design Strategies and Tradeoffs

| Decision | Consequence and evaluation |
|---|---|
| **ETag generation** | Select validators that accurately represent the served variant; avoid sharing one strong tag across unequal payloads. |
| **Weak versus strong** | Weak ETags permit semantic equivalence for validation but are not suitable for every range-request use. |
| **Validation frequency** | Choose between validating every reuse and allowing a bounded freshness window. |
| **Origin load** | 304 responses save bandwidth but may still require application execution or database checks. |
| **Intermediary correctness** | Carry required cache metadata on 304 responses and respect Vary and authorization constraints. |

A design review should make each decision testable: identify its assumptions, the alternative considered, the measurable consequence and the failure mode if the assumption proves false. In many web systems, a locally faster path is not globally better if it makes public output stale, creates more origin traffic, or makes a release impossible to reproduce.

## 7. Performance and Scalability

- **Bandwidth.** Large unchanged files benefit from validators because 304 omits the representation body.
- **Round trips.** Conditional network requests still require connectivity and can add delay compared with fresh cache hits.
- **Computation.** Avoid expensive full rendering merely to decide whether a version changed; stable revision IDs may help.
- **Scale.** Many simultaneously stale entries can cause revalidation bursts unless caches collapse requests or stagger lifetimes.

Performance should be assessed with representative traffic patterns rather than a single idealized request. Compare cold and warm paths, high-percentile latency, total work performed, and the pressure placed on shared dependencies. Evaluate error rates during demand spikes and deployment transitions, not only when resources are healthy.

## 8. Security, Privacy, and Accessibility

- **Private content.** Validation does not make personalized responses safe in shared caches.
- **Variant identity.** ETags must not accidentally validate a different language, encoding or authorization-dependent representation.
- **Accessibility.** Correctly cached content still requires language, character encoding and accessible markup.
- **Integrity.** If content is updated, clients must receive a 200 with new bytes rather than a mistaken 304.

Security controls must apply at the correct boundary, including the browser, shared intermediaries, execution environments and deployment system. Accessibility applies to delivered outcomes rather than merely authored source: if a publishing or delivery mechanism breaks language metadata, scripts, focus order or essential resources, the resulting page can be unusable despite valid intermediate files.

## 9. Operations, Observability, and Reliability

- **200/304 ratio.** Measure how many validations discover unchanged content and whether the savings justify the requests.
- **Header inspection.** Log ETag, Age, Cache-Control and Vary when diagnosing inconsistent representations.
- **Last-Modified accuracy.** Avoid fabricated timestamps and review second-granularity races during rapid edits.
- **Test cases.** Exercise unchanged, changed, absent validator and mismatched-variant requests.

Operational records should distinguish a *successful command* from a *verified user-visible outcome*. A job can exit successfully while serving an obsolete page, and an origin can report success while an intermediary returns another response. Instrument each important boundary and document the evidence required to close an incident or release.

## 10. Applied Case Study

A documentation service permits storage of its public HTML but insists that readers check for revisions on each navigation. It serves `Cache-Control: no-cache` and an ETag representing the selected language-specific version. When the article has not changed, the browser receives a 304 and reuses its local body. After an editor updates the article, the validator changes and the origin returns a 200 with revised text.

The service also serves large immutable CSS files using long freshness lifetimes and content-hashed URLs. Those assets should not require routine revalidation; otherwise the browser would incur unnecessary round trips. A performance investigation shows that the HTML validation requests are small but frequent, while the CSS is effectively reused. The team adjusts only the HTML freshness policy, preserving both editorial reliability and efficient asset delivery.

The case illustrates a general evaluation sequence: classify the content and audience; identify the authoritative source; choose generation and reuse boundaries; define acceptable staleness and failure behavior; automate checks; then verify the actual result along the delivery path. Each decision should be revisited if the audience, content sensitivity or architecture changes.

## 11. Comparison, Limitations, and Common Misconceptions

Revalidation asks whether a cached object remains current; invalidation proactively removes or retires a cached object; expiration makes a cached object stale according to time. These techniques compose rather than compete. A `304 Not Modified` is not a redirect to a new URL, and it should not be treated as a fresh document body. The client must already possess a suitable stored representation.

A good design uses a validator stable for unchanged output, inexpensive for the server to compute, and specific to the chosen representation. It then selects an appropriate freshness interval for the business need and tests behavior across browsers, proxies and CDNs.

**Common misconceptions**

- `304 Not Modified` contains no replacement representation body.
- `no-cache` does not forbid storage.
- An ETag is an opaque validator, not a mandatory SHA-256 checksum.
- Revalidation is not a substitute for protecting authenticated information.

**Selection questions:** Who owns the authoritative data? Can a response be reused across visitors? What event should cause a refresh or rebuild? How can operators verify global correctness after a change? Which safeguards prevent the same optimization from becoming a privacy or availability problem?

## 12. Practical Exercises, Glossary, and References

### Practical exercises

1. Send two HTTP requests, capture 200 then 304, and compare response sizes.
2. Modify the sample document and explain why the ETag must change.
3. Explain why Last-Modified can miss rapid updates.
4. Design validators for language and content-encoding variants.
5. Compare `no-store`, `no-cache`, and `max-age=300` for three route classes.

For each exercise, preserve the commands used, expected outcome, actual observation and any unresolved exceptions. A defensible test report states exactly what was executed and does not infer distributed production behavior from a local test.

### Key terminology

- **Validator:** Metadata that allows conditional comparison.
- **ETag:** An opaque HTTP entity tag representing a selected version.
- **If-None-Match:** Request condition used to validate against ETags.
- **Last-Modified:** HTTP timestamp identifying the server-reported last modification.
- **304:** Status indicating that the stored representation remains applicable.
- **Weak validator:** A tag permitting semantic rather than byte-for-byte equivalence.

### Further reading and primary references

1. [IETF, RFC 9110 — HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
2. [IETF, RFC 9111 — HTTP Caching](https://www.rfc-editor.org/rfc/rfc9111.html)
3. [MDN — HTTP Conditional Requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Conditional_requests)
4. [MDN — ETag](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/ETag)
5. [MDN — HTTP Caching](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching)
6. [MDN — Cache-Control](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control)
7. [IETF, RFC 5861 — HTTP Cache-Control Extensions for Stale Content](https://www.rfc-editor.org/rfc/rfc5861.html)
8. [OWASP — Web Cache Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Web_Cache_Security_Cheat_Sheet.html)

### Related encyclopedia articles

[Web Caching](web-caching.md) · [Cache Invalidation](cache-invalidation.md) · [Http Streaming](http-streaming.md)
