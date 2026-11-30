---
title: "Client-Side Includes (CSI): Browser-Assembled Shared Components"
description: "A practical explanation of browser-side HTML fragment inclusion and its use in MGU shared website components."
type: technical-article
---

# Client-Side Includes (CSI): Browser-Assembled Shared Components

A multi-page website often needs the same header, navigation, and footer on every page. Copying those components into each document makes global changes repetitive. **Client-Side Includes (CSI)** addresses that problem by keeping shared markup in separate files and asking browser-side JavaScript to retrieve and insert those files into designated positions after the main document is loaded.

In this series, *CSI* is the name of MGU's implementation pattern. It is a useful descriptive label, but not a universal web platform standard comparable to the standardized HTML elements. The technique itself is straightforward: browser fetch, trusted fragment, DOM insertion. It is conceptually narrower than CSR because the main article or page can already be authored and present before any fragment is injected.

## 1. What CSI includes—and what it does not

CSI centralizes **reusable interface fragments**. Typical examples are the global masthead, navigation menus, departmental footer, and common utility links. A browser loads the primary page and later fetches each referenced fragment. The main content need not be generated from JSON and need not be rendered through a client-side application framework.

The distinction matters for governance. A dictionary that constructs entry content from structured records is using CSR for those entries, even if it also uses CSI for the header. One page can legitimately use both techniques without conflating them.

## 2. Runtime sequence

1. The server delivers an authored or generated HTML document with placeholders for shared components.
2. A browser script finds each placeholder and its component path.
3. The browser requests the fragment using `fetch()` or an equivalent mechanism.
4. The script verifies a successful response and inserts the trusted markup.
5. Optional component initialization adds behaviors such as expanded menus.

Because these steps occur after the primary response, the visitor can briefly see an incomplete shell. A missing fragment, network failure, disabled JavaScript, or incorrect path can leave navigation unavailable unless a fallback exists.

## 3. Illustrative implementation

```html
<header id="site-header" data-include="/components/header.html">
  <nav aria-label="Fallback navigation"><a href="/">MGU Home</a></nav>
</header>

<script type="module">
  for (const mount of document.querySelectorAll('[data-include]')) {
    try {
      const url = mount.getAttribute('data-include');
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Include failed: ${response.status}`);
      // Only insert HTML maintained and approved by the same trusted site.
      mount.innerHTML = await response.text();
    } catch (error) {
      console.error('Shared component unavailable', error);
      // Preserve the authored fallback in the mount.
    }
  }
</script>
```

The sample assumes that `/components/header.html` is a **trusted, first-party** fragment. `innerHTML` must never become a general mechanism for inserting untrusted input. A robust implementation also needs conventions for failure logging, component initialization, dependency ordering, and accessibility testing.

## 4. Advantages for a distributed website

CSI provides a comparatively light way to standardize common components across otherwise independent HTML documents. A single fragment edit can update many pages without rebuilding all their article bodies. It preserves flexibility: departments may have distinct page content while participating in a common site navigation system.

Component files are also easy to inspect and version. Browser caching can reduce repeated transfers, though update behavior must be coordinated when cached fragments and scripts change at different times.

## 5. Constraints and operational risks

The shared component is not necessarily present in the initial HTML response. This has consequences for **navigation resilience**, **layout stability**, **accessibility**, and search-system discovery. Search crawlers may execute scripts, but essential navigation should not depend on that assumption. Reserving space for a fragment or providing meaningful fallback markup can reduce disruptive layout shifts.

CSI introduces extra requests and can create ordering problems when one component depends on another. It must not indiscriminately execute scripts embedded in fetched markup. Cross-origin requests have additional security and browser restrictions. Errors should be visible in development logs, rather than silently leaving blank regions.

A central fragment also has a wide blast radius: malformed shared HTML can affect many pages simultaneously. A small, tested component contract is safer than an ungoverned collection of nested includes.

## 6. Comparison with SSI and CSR

**CSI versus SSI:** both reuse fragments, but CSI fetches and inserts them in the browser after delivery; SSI resolves include directives on the server before the browser receives the response. SSI can provide complete initial HTML without requiring the browser to fetch and assemble the shared navigation.

**CSI versus CSR:** CSI adds already-authored fragments to a page. CSR generates significant document content from data, application state, or templates in the browser. The two can coexist but have different editorial and performance implications.

## 7. MGU architecture and status

MGU reports CSI as implemented for shared headers, footers, and navigation. Its role is deliberately limited: centralize common website components without redefining how every department authors substantive content. The MGU Dictionary may use CSI for shared chrome and CSR for entry content; those responsibilities should remain separately documented.

As MGU develops an independent sitewide SSR capability, some routes may later receive shared components in the initial server-generated response. That possibility does not invalidate CSI or require immediate conversion of functioning pages.

## 8. Component governance and acceptance

Each shared fragment should have a stable path, ownership, semantic purpose, predictable markup structure, and defined fallback behavior. Test on cold cache and warm cache, with slow network conditions, on small screens, and with JavaScript disabled. Verify that links are correct from pages at different URL depths. Ensure only approved same-origin fragments are loaded and content cannot inject unreviewed scripts.

Adopt a simple principle: **reuse shared structure without making essential content dependent on accidental runtime success**.

## 9. Teaching exercise

Write three authored HTML pages with the same footer. Extract the footer into a single fragment, add a client-side include to each page, and change one footer link. Next, deliberately make the fragment URL invalid. Observe the failure and design a fallback. The exercise distinguishes *reuse of already-authored HTML* from *client-side generation of the page's core content*.

## References

- MDN Web Docs, *Fetch API*: https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API
- MDN Web Docs, *Element.innerHTML*: https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML
- web.dev, *Rendering on the web*: https://web.dev/articles/rendering-on-the-web
