# Single-Page Applications (SPA)

**Subject:** Computer Science → Web Development → Rendering and Content Delivery → Website Architectures  
**Article type:** Technical encyclopedia reference  
**Related concepts:** client routing, History API, Fetch API, client-side rendering, hydration, application state

## Overview

A **single-page application (SPA)** is a web application that generally keeps the same top-level document loaded while changing the displayed interface through JavaScript as users navigate between application views. The browser may fetch new data and code, update the DOM, and create history entries without requesting a new HTML document for each internal route. This can preserve application state and produce fluid transitions, but moves important responsibilities—navigation, focus management, loading indicators, error boundaries, and sometimes initial rendering—to application code. An SPA is a navigation architecture, not simply another name for client-side rendering.

The term *website architecture* describes the organization of a website's document navigation, presentation layers, application logic, data access, operational responsibilities, and delivery infrastructure. Unlike a particular rendering method, an architectural style may support several different choices for where and when HTML is produced. An accurate comparison must therefore separate the structure of the application from the rendering technique used in a specific deployment.

---

## 1. Definition, Scope, and Architectural Boundaries

The defining feature is **in-document navigation** for much of the application. One entry document hosts a UI whose view changes in response to navigation and state. Some SPAs initially serve only a shell and generate content in the browser; others serve meaningful prerendered or server-rendered HTML and hydrate it. Frameworks may combine client navigation with SSR on direct entry to a route. A single-file website that merely contains a button is not necessarily an SPA: the defining behavior is application-style view changes within an existing document.

**Boundary of the term.** SPA does not mean “one URL,” no server, no SEO, or mandatory client-only rendering. The app can expose many distinct URLs and can depend on server APIs. Nor does it imply a PWA: installation and offline behavior are separate capabilities.

## 2. Historical Development and Motivating Problems

Early websites typically performed a complete document navigation when a reader followed a link. Browser scripting and asynchronous HTTP requests enabled portions of a page to update without reloading the whole document. This pattern expanded from isolated widgets to application-wide interfaces with client-side routers. Frameworks standardized component lifecycles, state stores, and code splitting. The tradeoff became evident as some SPA bundles grew, increasing startup cost and complicating first-load accessibility and discoverability. Modern routing systems often retain SPA transitions while using SSR or static rendering for first visits, illustrating why navigation behavior and rendering location must be described separately.

## 3. Architecture and Request Lifecycle

The browser first requests an application route. Depending on deployment, the origin returns a JavaScript shell or server-generated HTML. A client router maps the current location to an interface view, retrieves any required code and data, and updates the live document. Internal navigation may call the History API to change the URL without a full reload. Back and Forward actions must be handled explicitly. Directly opening a nested URL must still work at the server, or the application will fail on refresh. Network errors and delayed requests must not silently leave users in a blank or wrong state.

### Representative request or publication sequence

1. **Initial navigation.** Return the application shell or prerendered route document.
2. **Initialize router.** Resolve the current path and establish view state.
3. **Request dependencies.** Fetch route modules or API records as needed.
4. **Render view.** Update the existing document and accessible page heading.
5. **Update history.** Use navigation or history APIs for internal route changes.
6. **Handle restoration.** Restore state, focus, scroll, and failures on Back or direct entry.

The sequence describes one representative deployment, not a universal mandate. Implementations vary in routing, origin ownership, authentication, caching, and the amount of client code they execute. A correct architecture diagram should also mark where trust boundaries are crossed and where a failure can affect users.

## 4. Data, Routing, and Integration Design

A client router must define route matching, parameter decoding, link interception, nested layouts, not-found behavior, and transitions. Browser `pushState()` changes the URL but does not independently render a view; the application must do that. `popstate` communicates relevant history transitions and is not fired simply by calling `pushState`. Native anchors should remain meaningful destinations; intercepted navigation must respect modifier keys and external links. APIs should return typed responses and validate access controls. Code splitting avoids downloading every feature before it is used, but excessive fragmentation can increase network waterfalls.

### Important design choices

Decide which routes need unique titles, canonical URLs, and indexable content; whether a direct request should return HTML or an application shell; and whether view state belongs in the URL, local memory, or a server. Avoid losing form entries on unexpected navigation. For public search and filtering, query parameters often improve shareability. Choose a strategy for data races: a slow request for the previous route should not overwrite a newer view. Provide a meaningful error state and an accessible loading state rather than a perpetual spinner.

## 5. Practical Technical Example

This framework-free example shows an internal client route using real anchors and the History API. Save as `index.html` and serve from an HTTP origin. It is deliberately restricted to two views; a production app needs direct-entry route support and more comprehensive focus and state handling.

```html
<!doctype html>
<html lang="en"><meta charset="utf-8"><title>Small SPA</title>
<nav aria-label="Main"><a href="/">Home</a> <a href="/help">Help</a></nav>
<main id="view" tabindex="-1"></main>
<script>
const pages = {"/": ["Home", "Welcome to the app."],
               "/help": ["Help", "Guidance for visitors."]};
const view = document.getElementById("view");
function render() {
  const [title, text] = pages[location.pathname] || ["Not found", "Unknown route."];
  view.replaceChildren();
  const h = document.createElement("h1"); h.textContent = title;
  const p = document.createElement("p"); p.textContent = text;
  view.append(h, p);
  document.title = title;
  view.focus();
}
document.addEventListener("click", event => {
  const a = event.target.closest("a");
  if (!a || event.defaultPrevented || event.button !== 0 || event.metaKey ||
      event.ctrlKey || event.shiftKey || event.altKey ||
      a.origin !== location.origin || !pages[a.pathname]) return;
  event.preventDefault(); history.pushState({}, "", a.pathname); render();
});
window.addEventListener("popstate", render);
render();
</script></html>
```

The route changes without loading another document and the page heading receives focus after the update. A real SPA should also preserve native click behavior for download and target attributes, provide loading and error states, manage scroll restoration, and configure a host fallback or route-aware SSR. Directly visiting `/help` will return 404 on a file server unless the host maps the route correctly.

**Example validation boundary:** Inline JavaScript syntax can be checked; full routing and assistive-technology behavior require a browser test.

## 6. Performance, Caching, and Scalability

SPAs often pay an initial JavaScript cost to initialize routing, state, and components, then benefit from reusing the document across later views. Performance therefore depends on both initial loads and **client transitions**. Route-level code splitting, data prefetching, API caching, and deferring nonessential scripts can improve interaction. Excessive shared state, large dependencies, and long-running client tasks may freeze the UI. SSR or prerendering may improve initial content display but introduces a hydration or handoff cost. A small SPA is not inherently slow; a complex MPA is not inherently fast.

### Measurements and operational indicators

Measure initial HTML completeness, bundle size, JavaScript execution time, interaction latency, route transition duration, failure and cancellation behavior, and memory use after prolonged navigation. Record accessible focus and browser history behavior, not merely route-render microbenchmarks. Confirm performance on slow phones and throttled networks.

## 7. Security, Privacy, and Failure Modes

SPA code is visible to users and cannot contain secrets or enforce trusted authorization. All API methods must check the authenticated actor’s permissions. Avoid inserting API strings with `innerHTML`; prefer text nodes or an audited sanitizer for trusted rich markup. Session handling, CSRF rules for cookies, and cross-origin request policy depend on the backend. The router must not treat untrusted path segments as safe file paths, and redirects should use allowlisted destinations. Protect against stale state exposing data when accounts change in the same browser session.

### Representative failures and controls

A host missing nested-route fallback produces 404 after refresh. An API error can make a route appear blank. Poor event handling may intercept modified clicks or external links. `pushState` can update a URL while the view remains stale; Back can be broken if `popstate` handling is omitted. A JavaScript error at startup may eliminate the entire interface. Use tested error boundaries, truthful HTTP response behavior where possible, and user-visible recovery paths.

## 8. Accessibility, Discoverability, and User Experience

Changing views without a real document navigation removes the browser’s usual accessibility cues. Update the main heading and document title, move focus appropriately, and provide a sensible announcement of navigation or loading. Preserve keyboard access, visible focus, and link semantics. Do not force focus unexpectedly on every minor state update. Manage the difference between a route transition and a widget update; each needs different announcements. Interactive elements should be operable before or without hydration when the product requirements make that possible.

Search indexing depends on the output visible to crawlers and the routing strategy, not just on the SPA label. Public article content that is only fetched after client startup can be harder to process than stable HTML. Direct URL entry and sharing require the host and router to agree on route paths. Generate per-route titles, canonical URLs, and meaningful status codes where the hosting architecture supports them. Avoid representing every distinct document only as an opaque hash fragment.

## 9. Comparison with Related Architectures

SPA contrasts most directly with MPA navigation. CSR describes a rendering location; PWA describes an installation and capability model; SSR describes server-created HTML. These dimensions can coexist. A site with an SPA administrative console and ordinary content pages is an intentionally hybrid navigation architecture.

| Approach | Primary architectural concern | Distinction for this subject |
|---|---|---|
| MPA | Navigates through distinct HTML documents | SPA reuses a main document for internal views. |
| CSR | Creates UI content in the browser | Common in SPAs but not required for initial HTML. |
| PWA | Installability and enhanced web capabilities | An SPA may or may not satisfy PWA requirements. |
| SSR | Creates HTML on a server | Can provide the SPA’s first response before client transitions. |

A router library cannot by itself solve content freshness, API authorization, keyboard navigation, or correct HTTP status responses. Architecture selection must address those requirements explicitly.

## 10. Applied Case Study

Consider an authenticated project-management workspace where users switch between boards, a calendar, and message threads throughout the day. Replacing the document on every navigation may repeatedly initialize expensive controls and discard unsaved local state. An SPA can reuse a shared layout, load route modules on demand, and preserve selected view state. However, the application must handle an expired login, a network outage during a board change, and Back navigation from a detail pane. A safe design stores durable edits on the server, keeps ephemeral selections in well-defined client state, and uses URL state for shareable filtered views. Deep links must resolve correctly after a refresh.

### Decision and operational consequences

An SPA is suitable when frequent in-app navigation and persistent interactive state are central. Its benefits are conditional on disciplined routing, state ownership, API design, accessibility, and first-load resource budgets.

## 11. Implementation Checklist and Practical Exercises

### Acceptance checklist

- [ ] Serve deep links correctly on direct HTTP entry.
- [ ] Update heading, title, and focus on route transitions.
- [ ] Test Back, Forward, refresh, modified links, and external links.
- [ ] Cancel or discard stale asynchronous route responses.
- [ ] Authorize every API operation independently of the client router.
- [ ] Measure both first load and repeated route transitions.

### Practical exercises

1. **Navigation demo.** Serve the sample through a route-aware host and test in-document navigation.
2. **History behavior.** Add a third route and test Back and Forward repeatedly.
3. **Failure handling.** Simulate a failed API request and design a recoverable error view.
4. **Accessibility audit.** Use keyboard-only navigation and observe focus after each route change.

**Assessment standard:** A satisfactory implementation must demonstrate its route and data boundaries, measure at least one relevant operational tradeoff, and document what was actually tested. Syntax checks and local HTTP responses do not certify production security, browser compatibility, accessibility, or deployment resilience.

## 12. Glossary, Review Questions, and Technical References

### Glossary

- **Client router:** Browser logic mapping URLs to application views.
- **History API:** Browser interface for managing navigation entries without necessarily loading a document.
- **Deep link:** A URL addressing a specific view, not just the application root.
- **Route module:** Code loaded for a particular view.
- **Hydration:** Attaching framework behavior to previously rendered markup.
- **Application shell:** Shared interface structure around route content.
- **State restoration:** Reconstructing view and interaction state after navigation.
- **Code splitting:** Dividing JavaScript into independently loadable bundles.

### Review questions

1. Why is a SPA not equivalent to CSR?
2. What must a server do to support direct SPA deep links?
3. How should focus behave after an in-document route transition?
4. What is the difference between `pushState` and `popstate`?
5. Why can a small SPA still require server authorization?

### Technical references

1. [MDN: SPA](https://developer.mozilla.org/en-US/docs/Glossary/SPA) — Definition and tradeoffs.
2. [MDN: Working with the History API](https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API) — Navigation events and state.
3. [MDN: pushState](https://developer.mozilla.org/en-US/docs/Web/API/History/pushState) — History manipulation.
4. [MDN: Navigation API](https://developer.mozilla.org/en-US/docs/Web/API/Navigation_API) — Modern same-document navigation.
5. [MDN: Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch) — Network request behavior.
6. [web.dev: Rendering on the Web](https://web.dev/articles/rendering-on-the-web) — Rendering choices.
7. [OWASP: Web Frontend Security](https://cheatsheetseries.owasp.org/cheatsheets/Web_Frontend_Security_Cheat_Sheet.html) — Client injection and security boundaries.

### Related encyclopedia articles

`multi-page-applications.md`, `client-side-rendering.md`, `progressive-web-applications.md`, `hybrid-rendering.md`, `web-rendering.md`

---

**Editorial classification:** General, non-branded encyclopedia reference. Configuration and code samples are instructional; production deployment requires independent assessment of security, accessibility, version compatibility, and operations.
