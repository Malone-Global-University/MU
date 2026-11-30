---
title: "Server-Side Includes (SSI): Request-Time Fragment Assembly"
description: "How a web server expands reusable HTML fragments before delivering a page, and where SSI fits in MGU's optional architecture."
type: technical-article
---

# Server-Side Includes (SSI): Request-Time Fragment Assembly

Server-Side Includes (SSI) provide a limited way for a web server to assemble a document before sending it to a browser. A page can contain an include directive referring to a shared header, footer, or another fragment. When the configured web server processes the page, it resolves the directive and returns the resulting HTML. To the visitor, the included markup is already part of the response; the browser does not need a separate JavaScript fetch merely to obtain the fragment.

SSI belongs between purely stored HTML delivery and full application-driven SSR. It can reduce repeated markup without introducing a complete dynamic application. The term refers to a family of server-side include capabilities; specific syntax, configuration, and security characteristics depend on the web server. Apache HTTP Server's `mod_include` is a well-documented example.

## 1. Definition and execution boundary

SSI uses **server-side processing of directives embedded in a document**. Those directives can insert other files or values at the time the response is prepared. The host must be configured to recognize and process them; an ordinary static file server will not interpret SSI directives unless it supports and enables the feature.

The included fragment is normally shared, already authored markup. This differs from a server application that selects records from a database, applies business logic, and renders an entire page according to a request. SSI may support limited conditional behavior, but it is not a substitute for a general request-handling architecture.

## 2. Delivery lifecycle

1. An author saves a document with an SSI directive in a supported location.
2. A browser requests the document.
3. The configured web server recognizes the file as SSI-processed content.
4. The server resolves permitted include directives and inserts the referenced fragments.
5. The assembled HTML is sent to the browser as the response body.

Because processing occurs before delivery, the initial HTML can include the complete common navigation. The result may still be cached, subject to the server's caching configuration and invalidation rules.

## 3. Apache illustration

A server configured with Apache `mod_include` may process an example such as:

```html
<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>MGU Example</title></head>
<body>
  <!--#include virtual="/components/header.html" -->
  <main><h1>Website Architecture</h1><p>Primary article text.</p></main>
  <!--#include virtual="/components/footer.html" -->
</body>
</html>
```

This is a conceptual example, **not** a deployment-ready Apache configuration. The host must enable the appropriate handler and scope it safely; many setups distinguish processed files with the `.shtml` extension. If SSI processing is disabled, the comment-like directive may remain in source without producing the shared navigation. Apache documents both `virtual` and `file` include modes, with different path semantics.

## 4. Advantages

SSI offers centralized fragments while preserving an HTML-first response. It can serve a traditionally authored content collection with relatively little application code. Where hosting already supports SSI, the technique may be economical for consistent headers and footers. Compared with CSI, it avoids a browser-side include request solely to assemble those elements.

SSI's limited scope can also be an advantage: the publishing and application layers remain understandable. Authors do not need to adopt a JavaScript framework for basic shared layout reuse.

## 5. Constraints, security, and caching

SSI requires server support and compatible hosting configuration. It is not available on every static hosting platform, and inappropriate configuration may introduce security risks. Some implementations support directives broader than simple includes, including features that should not be exposed to untrusted authors. Restrict which files can be processed and which directives are permitted; do not enable command execution merely to render headers and footers.

Caching must account for included fragments. A page assembled from a shared header may need to be refreshed when that header changes. Incorrect cache policy can preserve stale navigation even though the component file has been updated. Test the actual deployment environment, not only local file previews.

## 6. SSI, CSI, and SSR compared

CSI resolves fragments **in the browser**. SSI resolves them **on the server**. Both can reuse prewritten markup. SSR goes further: an application server can generate the page from records, templates, request parameters, and application logic. SSI and SSR can both produce initial HTML, but their complexity, data dependencies, and operational contracts differ.

SSI is not SSG. Its include processing occurs when serving the document, not necessarily in a prior controlled publication build. Some hosting setups may cache the result, but caching does not change the core mechanism.

## 7. MGU status and decision criteria

MGU identifies SSI as an available **future option**, not as an implemented system or committed production milestone. It may be useful if MGU needs HTML-first reusable fragments on routes that remain otherwise static. However, the organization already has CSI for client-side components and plans an independent SSR system for broader request-time rendering.

Before introducing SSI, MGU should establish a specific operational gap that existing CSI or the future SSR layer cannot address efficiently. Adding SSI solely to complete a checklist would increase the number of supported architectures without a demonstrated institutional benefit.

## 8. Acceptance and governance

If adopted, SSI requires a hosting compatibility record, restricted directive policy, fragment ownership, fallback and error behavior, cache invalidation rules, and a documented test environment. Inspect the HTML actually returned by the server to confirm inclusion; a visual browser check alone is insufficient. Test updates to shared fragments and confirm that downstream pages refresh in accordance with policy.

## 9. Teaching exercise

Prepare one page containing an SSI include directive and a shared footer file. Serve it first on a host that does not process SSI, then on a development server configured to process it safely. Compare the HTTP response body in each case. Explain why the second response requires no JavaScript to obtain the footer.

## References

- Apache HTTP Server, *Introduction to Server Side Includes*: https://httpd.apache.org/docs/2.4/en/howto/ssi.html
- Apache HTTP Server, *mod_include*: https://httpd.apache.org/docs/2.4/mod/mod_include.html
- MDN Web Docs, *Introduction to the server side*: https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/First_steps/Introduction
