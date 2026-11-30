---
title: "Server-Side Rendering (SSR): Request-Time HTML Generation"
description: "The request-driven rendering model and its implications for a separate, sitewide-capable MGU platform."
type: technical-article
---

# Server-Side Rendering (SSR): Request-Time HTML Generation

Server-Side Rendering (SSR) generates the substantive HTML for a page in a server execution environment as part of handling an incoming request. A route is resolved, eligible content is retrieved, a server-side template or renderer constructs the response, and the browser receives HTML ready to parse. SSR can support public documents, database-backed records, user-specific experiences, and other pages whose initial representation benefits from server-side generation.

SSR is MGU's next major rendering research and development direction, but it must be defined independently of the existing static encyclopedia generator. The purpose is not to transform MEPS into a dynamic application. It is to develop a separate server-side capability broad enough to serve multiple departments through common standards, while allowing other rendering methods to remain in use where appropriate.

## 1. Defining the server's responsibility

In SSR, the server owns the **initial content-rendering step**. It may load an approved Markdown document, query a database, fetch validated records, or read another permitted source. It then combines those inputs with a template and sends the result as HTML. The browser can enhance the page after delivery, but JavaScript does not have to build its initial article body from scratch.

SSR is distinct from ordinary static file serving. The difference is not whether a server is involved—every hosted webpage needs a delivery mechanism—but whether server-side application logic creates the requested HTML representation. Cached SSR output can sometimes be served without rerendering on every hit; the architectural origin remains server rendering.

## 2. Request lifecycle

1. A visitor requests a URL and sends any relevant HTTP metadata.
2. The routing layer identifies the department, resource type, and permitted operation.
3. The application obtains the correct published content or approved data record.
4. Authorization, publication status, and content visibility are checked where required.
5. The server renderer applies common layout and department-specific presentation rules.
6. The server returns a complete HTML response with correct status, headers, and cache policy.
7. Optional client-side code enhances interactions after the page is readable.

A missing resource should normally return an actual 404 response; an unavailable service should not quietly return an empty successful page. Public and private content need different authorization and caching controls.

## 3. Conceptual system design

```text
HTTP request
    |
    v
Router and department resolver
    |
    v
Published-content service / record adapter
    |
    v
Template and component renderer
    |
    v
HTML response + status + cache headers
    |
    v
Browser (optional progressive enhancement)
```

This is a logical architecture, not a decision to adopt a particular programming language, framework, database, or hosting provider. Those choices should emerge from a separately documented engineering evaluation.

## 4. What SSR makes possible

A server renderer can share presentation components across departments without asking every browser to fetch them separately. It can select content based on a route, compute metadata, render consistent navigation, and produce an HTML-first result for ordinary reading. It can also place security-sensitive logic behind a server boundary rather than shipping it to the browser.

SSR may simplify publication of large structured collections when a finite static build is not the best fit, or when pages need request-specific data. It does not automatically solve editorial governance, accurate content, performance, or application security; those remain design obligations.

## 5. Operational costs and risks

Request-time computation introduces server resource consumption, fault handling, deployment complexity, and observability requirements. Slow dependencies can increase time to first byte. A template flaw may affect many departmental pages simultaneously. Overly broad caching can expose personalized data or preserve stale responses; overly little caching can increase load needlessly.

SSR must also be evaluated for accessibility and initial HTML completeness. Hydration—the process of attaching client-side behavior to server-rendered markup—is optional depending on the interface. When used, it introduces possible mismatch and JavaScript cost. Do not equate SSR with mandatory use of a large client-side framework.

## 6. Difference from SSI, SSG, and CSR

SSI performs a narrower server-side assembly of preauthored fragments. SSR can apply richer routing, data retrieval, templates, and application logic to construct the full page. SSG performs generation before publication; SSR generates in the request-serving environment. CSR constructs substantive content inside the browser. A page can combine SSR for the initial document with CSR for an interactive section.

## 7. MGU project boundaries and architecture principles

The planned MGU SSR system should be **sitewide-capable**, meaning that its content abstractions and component contracts are not hard-coded to the Encyclopedia alone. It should be able to accommodate reference documents, departmental articles, learning material, and other eligible public collections through defined adapters or publication interfaces. Sitewide capability does not require every route to use SSR.

MGU's existing rendering methods remain independently valuable: authored static HTML for stable pages, CSI for shared browser-side components, CSR for the Dictionary, and MEPS for SSG encyclopedia publication. The future SSR project should not mutate MEPS into a different product or silently promote derived JSON indexes into canonical editorial records. For article collections whose authoritative source is Markdown, SSR can read approved source material through a controlled publication layer or from a validated derivative cache without changing source ownership.

The architecture should start with a consistent route model, content-source contract, reusable server components, error semantics, cache design, and observability policy. Framework selection should occur after those requirements are explicit.

## 8. Initial acceptance criteria for a prototype

A successful first SSR prototype should deliver complete HTML for a public page, use a canonical route, return proper 404s, escape untrusted text, maintain semantic layout, and distinguish public from restricted content. It should demonstrate cache behavior, template updates, error logging, and direct URL access with JavaScript disabled. At least two substantially different MGU content categories should be supported by the same documented server rendering contract, so the prototype demonstrates broader applicability rather than an encyclopedia-only implementation.

Keep the prototype's scope bounded: prove reliable request-time rendering before adding a full content-management suite, generalized workflow engine, or optional regeneration architecture.

## 9. Teaching exercise

Build a minimal HTTP route that looks up one approved article by slug and inserts it into a safe HTML template. Compare its response body with the same article served as prebuilt static HTML. Add a second article type through another content adapter without duplicating the entire page shell. The central lesson is the separation of routing, content authority, server rendering, and browser enhancement.

## References

- MDN Web Docs, *Server-side rendering (SSR)*: https://developer.mozilla.org/en-US/docs/Glossary/SSR
- MDN Web Docs, *Client-server overview*: https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/First_steps/Client-Server_overview
- web.dev, *Rendering on the web*: https://web.dev/articles/rendering-on-the-web
