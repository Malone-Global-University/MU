---
title: "Incremental Static Regeneration (ISR): Controlled Page Revalidation"
description: "How selected static outputs can be regenerated after deployment and why ISR remains optional for MGU."
type: technical-article
---

# Incremental Static Regeneration (ISR): Controlled Page Revalidation

Incremental Static Regeneration (ISR) is a strategy for updating selected statically delivered pages after deployment without rebuilding and redeploying an entire website. Instead of assuming that every page remains unchanged until the next full static build, a regeneration system can decide that one route needs a newer HTML representation and generate or publish an updated version. The result is generally cached and served as static content until another refresh is required.

The label **ISR** is strongly associated with Next.js, whose implementations support different forms of revalidation. The broader architectural idea—selectively regenerating cached pages—can be understood independently of that framework, but the precise lifecycle, freshness guarantees, and API names are implementation-specific. MGU should not adopt framework-specific promises as universal properties of the term.

## 1. Static delivery with a refresh contract

Ordinary SSG builds page output ahead of deployment. ISR adds a controlled mechanism to replace **some** previously generated representations after that initial deployment. A refresh can be triggered by a defined time interval, a content-change event, an administrative action, or another supported invalidation signal. Some systems revalidate when a request arrives; others also support explicit on-demand regeneration.

A page may be served from cache while a newer version is being prepared. In some implementations, stale content is served during revalidation; in others, requests may block or experience different fallback behavior. The correct operational contract must be established from the actual selected platform.

## 2. Typical lifecycle

1. A page is initially generated and cached or published.
2. Visitors receive the stored representation without a fresh render on every hit.
3. A revalidation rule indicates that the representation is eligible for refresh.
4. The system obtains current approved content and regenerates the page.
5. If generation succeeds, it replaces or versions the cached representation.
6. Subsequent requests receive the updated page according to cache propagation rules.

A failed regeneration must have an explicit policy. The system might continue serving a previously valid page, return an error, or retry, depending on configuration. This decision affects how editorial updates become public and how quickly emergency corrections propagate.

## 3. Conceptual state model

```text
Published page (cached HTML)
          |
          v
Freshness or invalidation check
      /             \
   valid           refresh due
     |                 |
     v                 v
serve cached      regenerate from approved source
                          |
                     validate result
                          |
                     replace cached page
```

This diagram describes an idea, not a universal algorithm. Real deployments may use asynchronous regeneration, cache tags, distributed caches, explicit webhooks, or platform-specific consistency controls.

## 4. Advantages of selective regeneration

ISR can lower the work associated with updating a very large static collection when only a small portion has changed. It can retain many benefits of cached HTML delivery while reducing dependence on sitewide builds. It is suitable for content with moderate update frequency and tolerable freshness windows, provided the platform supports reliable invalidation.

For a large academic reference site, potential examples include periodically refreshed index pages, public catalogs, or other content whose publication semantics permit bounded staleness. These are *hypothetical uses*, not approved MGU implementations.

## 5. Tradeoffs and editorial risk

ISR increases operational complexity. The system must track which page was generated from which source version, when cached variants expire, and how changes propagate across multiple servers or CDNs. A delayed cache invalidation can cause visitors to receive different document versions. A failed refresh can leave an outdated page visible. These outcomes may be unacceptable for urgent corrections or legally significant documents.

Editorial governance must still prevent drafts from becoming public simply because a regeneration timer ran. A refresh should use an **approved publication snapshot**, not whichever working file happens to be newest. Monitoring should distinguish successful regeneration, invalidation, delivery, and origin-content approval.

## 6. ISR versus SSG and SSR

ISR is not identical to rebuilding a static site on a schedule. Its defining value is selective page regeneration and cache management after deployment. SSR normally renders request-specific HTML in the server environment, though caching can make SSR delivery resemble static output. ISR commonly relies on server-side generation to produce new cache entries, but its intent is to serve reusable static representations between refreshes.

Client-side rendering is a separate concern: a regenerated HTML page may still contain interactive client-side JavaScript. These techniques describe different axes of the overall web architecture.

## 7. MGU status and future decision gate

MGU currently categorizes ISR as **optional and not implemented**. It should not be added to MEPS as a mandatory feature, and it should not be assumed to follow automatically from the planned SSR project. The appropriate decision point comes after MGU has measured how frequently published pages change, the cost of full builds, the acceptable delay for public corrections, and the operational capabilities of its future hosting environment.

A future proposal should first define the scope of pages eligible for regeneration. It should then specify the source approval requirement, cache freshness service level, emergency invalidation path, rollback rule, and audit trail. Without those controls, automatic regeneration could weaken rather than improve publication governance.

## 8. Acceptance criteria if evaluated

A meaningful experiment should demonstrate one page updated without a sitewide rebuild; a predictable stale/fresh policy; failure-safe behavior; correct cache handling across replicas; no exposure of draft content; and audit records linking each public revision to an approved source version. Validate both the origin response and the CDN response if both are in use.

## 9. Teaching exercise

Simulate a catalog of one hundred static pages and modify only two source records. Compare a full rebuild with selective regeneration. Introduce a failed update and decide whether to preserve the previous valid page. Record why the correct policy depends on the institution's freshness and publication requirements, not solely on performance.

## References

- Next.js, *Incremental Static Regeneration (App Router guide)*: https://nextjs.org/docs/app/guides/incremental-static-regeneration
- Next.js, *Incremental Static Regeneration (Pages Router guide)*: https://nextjs.org/docs/pages/guides/incremental-static-regeneration
- web.dev, *Rendering on the web*: https://web.dev/articles/rendering-on-the-web
