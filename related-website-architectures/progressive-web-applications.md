# Progressive Web Applications (PWA)

**Subject:** Computer Science → Web Development → Rendering and Content Delivery → Website Architectures  
**Article type:** Technical encyclopedia reference  
**Related concepts:** web app manifest, service workers, offline caching, HTTPS, installability, progressive enhancement

## Overview

A **progressive web application (PWA)** is a web application designed to offer an app-like experience while remaining accessible through the web. PWAs can use a web app manifest to describe how they should appear when installed and may use service workers for offline access, background behavior, and network request management. Installation support, offline capability, push messaging, and device integration vary across browsers and operating systems. A PWA is not a rendering architecture: it can use static pages, server-rendered documents, an SPA, or a mixture.

The term *website architecture* describes the organization of a website's document navigation, presentation layers, application logic, data access, operational responsibilities, and delivery infrastructure. Unlike a particular rendering method, an architectural style may support several different choices for where and when HTML is produced. An accurate comparison must therefore separate the structure of the application from the rendering technique used in a specific deployment.

---

## 1. Definition, Scope, and Architectural Boundaries

The architectural principle is progressive access to capabilities. A PWA remains a web application reached through a URL, but can integrate with the host operating system where supported. A manifest provides application metadata, including icons, a name, and display behavior. Service workers are scriptable network intermediaries associated with an origin and scope; they can intercept eligible fetches and manage Cache Storage. They are not synonymous with the HTTP cache or the browser’s main-thread JavaScript. Installation criteria vary, and a service worker is not universally required merely for installation. Secure contexts are generally required for service-worker use, with localhost exceptions.

**Boundary of the term.** PWA does not mean SPA, an offline-first application, or a native executable. Installing an app does not guarantee that arbitrary pages or data will work offline. Browser support must be treated as a capability matrix rather than a universal promise.

## 2. Historical Development and Motivating Problems

The web has long supported offline caches and home-screen shortcuts, but different mechanisms offered inconsistent control and update behavior. Service workers and web app manifests supplied more explicit ways for applications to describe resources, network strategies, and installation metadata. Mobile adoption helped make installability and intermittent connectivity important use cases. Progressive enhancement kept the concept broader than single-page frameworks: a multi-page news site can offer a PWA experience while still using standard links. Modern browser and operating system implementations continue to differ in installation prompts, background execution constraints, storage eviction, and notification permissions.

## 3. Architecture and Request Lifecycle

A visitor loads the application through HTTPS. The page may reference a manifest and register a service worker. A successfully installed and activated worker can control eligible future requests within its scope. The application chooses a caching policy appropriate to each resource: immutable assets may use cache-first, frequently changing information may use network-first, and personal records may require storage controls. If users install the application, the operating system may expose it through an app icon and standalone display mode. Worker updates have their own lifecycle and should not silently corrupt files used by an open application.

### Representative request or publication sequence

1. **Serve secure page.** Deliver functional HTML through HTTPS or development localhost.
2. **Read manifest.** Browser discovers installation metadata and available icons.
3. **Register worker.** Client requests service-worker registration within an allowed scope.
4. **Install and activate.** Worker may precache selected resources and later control requests.
5. **Choose request strategy.** Return network responses, cached responses, or deliberate offline fallbacks.
6. **Update safely.** Publish new code and handle version transitions without mixed assets.

The sequence describes one representative deployment, not a universal mandate. Implementations vary in routing, origin ownership, authentication, caching, and the amount of client code they execute. A correct architecture diagram should also mark where trust boundaries are crossed and where a failure can affect users.

## 4. Data, Routing, and Integration Design

A PWA may use a `manifest.webmanifest` file linked from HTML and a separate worker file. The manifest `start_url`, `scope`, `display`, `name`, and icon sizes must match the application. Registration success does not prove the page is controlled immediately; service-worker activation and claiming are distinct stages. Cache Storage is an application-managed store and must have a retention and eviction policy. Private data should not be indiscriminately cached. If an offline fallback page is used, make it informative and avoid presenting stale transaction data as current. Native link semantics and document navigation remain valuable even in an installed PWA.

### Important design choices

Specify the offline promise: reading previously visited public articles, completing a draft, or performing a transaction are very different guarantees. Define whether queued actions may be replayed and how conflicts are reconciled. Choose how version changes affect open tabs, whether background sync is supported, and how visitors can recover from a broken worker. Test actual browser compatibility for installation, storage persistence, and notifications. A service-worker bug can be unusually persistent because the worker influences future requests after an initial failure.

## 5. Practical Technical Example

This manifest and service-worker pair illustrates the two core file types. Both files require a corresponding HTML page served over HTTPS (or local development) and an explicit registration script; this sample is illustrative rather than a complete installable project.

```javascript
// HTML page: <link rel="manifest" href="/manifest.webmanifest">
// The manifest.webmanifest file contains JSON:
// {"name":"Field Guide","short_name":"Guide","start_url":"/",
//  "display":"standalone","icons":[{"src":"/icon-192.png",
//  "sizes":"192x192","type":"image/png"}]}

// In an ordinary page script:
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").catch(console.error);
}

// sw.js is a SEPARATE file, running in the service-worker context:
// self.addEventListener("install", event => {
//   event.waitUntil(caches.open("guide-v1").then(cache =>
//     cache.addAll(["/", "/offline.html"])));
// });
// self.addEventListener("fetch", event => {
//   if (event.request.mode !== "navigate") return;
//   event.respondWith(fetch(event.request).catch(() =>
//     caches.match("/offline.html")));
// });
```

The comment-prefixed worker fragment must be placed as real code in `sw.js`; the manifest JSON must be saved as a separate JSON file and supplied with actual icon assets. The navigation handler uses network-first fallback only when the network promise rejects; a production implementation should also handle unsuccessful HTTP statuses according to its product requirements. It is not an offline-first write queue and should not cache authenticated pages indiscriminately.

**Example validation boundary:** Page JavaScript syntax is checkable; installation, worker control, and offline behavior require HTTPS-hosted browser tests.

## 6. Performance, Caching, and Scalability

A service worker can provide fast repeat visits by serving appropriate stored resources. But installing too many files increases storage use and first-install traffic. A cache-first approach may return stale documents; a network-first approach may delay under poor connectivity. Request interception adds complexity and requires profiling under both cold and warm conditions. Build and deploy strategies must coordinate worker updates with versioned assets. PWAs can improve perceived reliability without solving the performance of their initial HTML, JavaScript execution, or image rendering.

### Measurements and operational indicators

Measure cold start, warm start, offline success rate by route, number of stale responses, service-worker update adoption, storage footprint, failure recovery, and installed-versus-browser journeys. Also test whether the manifest and icon metadata satisfy the target browsers’ installability guidance at the time of deployment.

## 7. Security, Privacy, and Failure Modes

Service workers execute within a scoped origin context and can intercept powerful network paths. Serve them over HTTPS, limit scope, and review update pipelines. A compromised worker script can influence multiple future visits. Private API responses must not be placed in a shared public cache. Cache Storage is not an access-control mechanism; do not persist secrets there assuming they are protected. Browser permission prompts for notifications should follow user intent, and any queued offline writes require explicit authorization and replay safeguards.

### Representative failures and controls

An updated worker can coexist with open pages using older bundles; deleting old assets prematurely can break the interface. Offline pages may falsely imply that live information is available. Storage eviction can remove cached files even after a successful installation. A mistakenly broad fetch handler can interfere with authentication or file downloads. Test worker lifecycle, offline fallbacks, rollback, and “unregister and recover” procedures.

## 8. Accessibility, Discoverability, and User Experience

Installed status does not change accessibility requirements. Provide semantic HTML, labels, adequate touch targets, keyboard operation, and visible focus. An offline error must be understandable without color alone. Network state announcements should not repeatedly interrupt screen readers. If the app opens without browser chrome, in-app navigation and a clear way back become more important. Keep the web version functional on browsers that do not support installation or service workers.

A PWA can be indexable like any other website; search visibility depends on its HTML and route behavior rather than its manifest. Deep links should work in both browser and installed contexts, with appropriate fallback behavior. A service worker must not accidentally return the same cached application shell for URLs that should have distinct canonical pages or meaningful 404 statuses.

## 9. Comparison with Related Architectures

PWA concerns capabilities and user experience beyond ordinary browser tabs. SPA and MPA concern navigation. SSG and SSR concern HTML generation. Offline caching and HTTP caching are related but separate mechanisms.

| Approach | Primary architectural concern | Distinction for this subject |
|---|---|---|
| SPA | In-document navigation | A PWA may use SPA routing or not. |
| MPA | Full-document navigation | Can support installation and offline capabilities. |
| Service worker | Programmable network intermediary | Often used by PWAs but not a synonym for the PWA. |
| Native app | OS-specific installation and runtime | A PWA remains web-origin based with browser-dependent capabilities. |

Use feature detection and documented degradation instead of assuming that every installed PWA has the same APIs, background behavior, or notification support.

## 10. Applied Case Study

Consider a field inspection guide used in buildings with unreliable reception. The public handbook and checklists can be statically published and cached for offline reading. Inspectors may draft notes locally, but submission requires an authenticated API and server confirmation. A careful design visibly distinguishes “saved on device” from “received by the server.” Queued changes need revision IDs or idempotency controls to prevent duplicate submissions. An update should not delete old cached resources while a long inspection is underway. Accessibility testing must cover the standalone view and offline banners as well as normal online operation.

### Decision and operational consequences

A PWA is most useful when installation, continuity, or limited-connectivity support serves a real user task. Its operational contract should state exactly what works offline, what remains network-dependent, and how the app recovers from stale caches or interrupted updates.

## 11. Implementation Checklist and Practical Exercises

### Acceptance checklist

- [ ] Serve the app over HTTPS and provide valid manifest metadata and icons.
- [ ] Define an explicit offline capability contract by route and operation.
- [ ] Separate public cacheable resources from authenticated data.
- [ ] Test worker updates with an existing open application session.
- [ ] Verify graceful operation when service workers or installation are unsupported.
- [ ] Test screen-reader messaging, focus, and offline error recovery.

### Practical exercises

1. **Manifest review.** Create a manifest with name, start URL, scope, display and real icon files.
2. **Offline policy.** Write distinct caching rules for public guide pages and private account pages.
3. **Update scenario.** Describe how open tabs continue working during an asset update.
4. **Capability matrix.** Compare install and offline support across two browsers or devices.

**Assessment standard:** A satisfactory implementation must demonstrate its route and data boundaries, measure at least one relevant operational tradeoff, and document what was actually tested. Syntax checks and local HTTP responses do not certify production security, browser compatibility, accessibility, or deployment resilience.

## 12. Glossary, Review Questions, and Technical References

### Glossary

- **Web app manifest:** Metadata describing presentation and installation properties.
- **Service worker:** Background script able to intercept scoped network requests.
- **Cache Storage:** Script-managed request/response storage accessible through the Cache API.
- **Secure context:** Execution context meeting browser security requirements such as HTTPS.
- **Offline fallback:** Content displayed when a network request cannot be satisfied.
- **Scope:** URL range a service worker may control.
- **Installation prompt:** Browser-mediated offer to install a supported web app.
- **Progressive enhancement:** Using optional capabilities without blocking baseline functionality.

### Review questions

1. Does every PWA need to be an SPA?
2. Why does installation not guarantee offline access?
3. What distinguishes Cache Storage from the HTTP cache?
4. What can go wrong during service-worker update rollout?
5. How should an offline transaction draft describe its server status?

### Technical references

1. [MDN: What is a PWA?](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/What_is_a_progressive_web_app) — Definition and capabilities.
2. [MDN: Making PWAs installable](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable) — Manifest and installability details.
3. [MDN: Using Service Workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers) — Worker lifecycle and caching.
4. [MDN: Progressive Web Apps](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps) — PWA documentation index.
5. [MDN: Create a standalone app](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/How_to/Create_a_standalone_app) — Installed presentation and navigation.
6. [MDN: Cache API](https://developer.mozilla.org/en-US/docs/Web/API/Cache) — Programmatic response storage.
7. [web.dev: Learn PWA](https://web.dev/learn/pwa) — Practical patterns for web apps.

### Related encyclopedia articles

`single-page-applications.md`, `multi-page-applications.md`, `static-websites.md`, `web-caching.md`, `client-side-rendering.md`

---

**Editorial classification:** General, non-branded encyclopedia reference. Configuration and code samples are instructional; production deployment requires independent assessment of security, accessibility, version compatibility, and operations.
