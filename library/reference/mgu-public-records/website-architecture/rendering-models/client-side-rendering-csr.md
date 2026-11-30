---
title: "Client-Side Rendering (CSR): Browser-Generated Content"
description: "How browsers construct webpage content from data and how the approach applies to the MGU Dictionary."
type: technical-article
---

# Client-Side Rendering (CSR): Browser-Generated Content

Client-Side Rendering (CSR) shifts the work of constructing some or all of a page's substantive HTML to the visitor's browser. Instead of receiving every article paragraph as completed HTML, the browser may receive an application shell, download JavaScript, retrieve structured content, and generate DOM elements to display that content. This is particularly useful for interactive interfaces and collections whose records share a predictable display structure.

CSR is not synonymous with client-side interactivity. An authored static page with a small dropdown script remains primarily authored static HTML. A page that loads a dictionary entry from structured data and builds its headings, fields, and definitions in JavaScript is using CSR for the entry.

## 1. Definition and data relationship

The defining action is **browser-side creation or reconciliation of content markup**. A CSR application can retrieve JSON from the same origin, a remote API, local storage, or another permitted source. It can also use structured data packaged with its JavaScript bundle. Frameworks can help manage state, but plain JavaScript is sufficient for the underlying pattern.

Data format and rendering location are distinct decisions. JSON may be a derived catalog or transport format without being the canonical editorial source. For MGU, the decision about what constitutes an authoritative record should remain separate from the decision to render its display in the browser.

## 2. Page lifecycle

1. The host returns an HTML shell with links to JavaScript and CSS.
2. The browser loads and executes the required scripts.
3. The application resolves a URL or user action into a record identifier.
4. The application fetches or reads structured content and validates its expected shape.
5. JavaScript creates or updates DOM nodes, renders the entry, and handles subsequent interactions.

This sequence may entail additional network requests and a visible loading state. It must accommodate missing records, offline failures, invalid data, and slow devices. Rendering may occur on initial navigation and again after filters, searches, or selection changes.

## 3. Minimal record-rendering example

```html
<main>
  <h1>Dictionary Entry</h1>
  <article id="entry" aria-live="polite">Loading entry…</article>
</main>
<script type="module">
  const container = document.querySelector('#entry');
  try {
    const response = await fetch('/dictionary/data/example.json');
    if (!response.ok) throw new Error('Entry not found');
    const record = await response.json();
    if (typeof record.headword !== 'string' ||
        typeof record.definition !== 'string') {
      throw new Error('Invalid entry record');
    }
    const heading = document.createElement('h2');
    heading.textContent = record.headword;
    const definition = document.createElement('p');
    definition.textContent = record.definition;
    container.replaceChildren(heading, definition);
  } catch {
    container.textContent = 'This entry could not be loaded.';
  }
</script>
```

Using `textContent` avoids treating ordinary dictionary data as executable HTML. Rich text requires a separate, deliberate trusted-markup policy. Production systems also need stable entry URLs, appropriate heading structure, and a consistent loading and error experience.

## 4. Benefits and suitable applications

CSR works well for interfaces that are naturally interactive, such as searchable record lists, dictionaries, filters, dashboards, editors, and forms. Once initialized, an application can update only the affected section of a page rather than replacing the entire document. A shared display template can standardize large collections of similarly shaped entries.

It can also separate presentation logic from structured data and reduce the need to maintain a unique HTML document for every record. That benefit must be weighed against the editorial cost of maintaining the data model and the client application.

## 5. Constraints and quality requirements

CSR depends on JavaScript execution for the content that it generates. A user may initially receive only placeholders, and poorly optimized bundles can delay meaningful content. Some search systems execute JavaScript, but crawling and indexing behavior varies; canonical URLs and discoverable content should be tested rather than assumed. Accessibility is not automatic: state changes, focus handling, headings, announcement regions, and keyboard interaction must be designed.

Security controls remain essential. When rendered records contain user-contributed text, do not interpolate them into raw HTML strings without appropriate sanitization and output encoding. Cache behavior and application versioning matter when a script expects a different schema from a cached JSON record.

## 6. CSR is not CSI or SSR

CSI inserts a known, pre-authored interface fragment, such as a footer. CSR generates substantive content based on a record or application state. SSR generates HTML on the server and delivers it to the browser; the browser can still run scripts afterward. A hybrid page may start with SSR content and subsequently apply client-side interactivity, but that is not the same as a client-only first render.

## 7. MGU Dictionary implementation

MGU classifies its Dictionary as a CSR application. The dictionary's presentation can remain deliberately simple: a browser-side renderer displays curated entry data, while shared page components may be provided separately through CSI. This account does **not** require that every dictionary word be accepted from a source list, nor that specialized terminology be included in the general-language collection.

Editorial selection and rendering are different responsibilities. Candidate entries should be curated before publication; approved records should be validated against the display schema; and the renderer should not silently determine lexical inclusion based on technical convenience. The Dictionary's existing CSR identity should not be altered merely because MGU is separately exploring SSR for the broader website.

## 8. Operational acceptance criteria

A reliable CSR page must support direct navigation to an entry URL, useful loading and error states, schema validation, safe output handling, keyboard access, readable typography, and correct browser history behavior. Test with cache disabled, a missing record, malformed JSON, slow devices, and JavaScript unavailable. Determine and document what non-JavaScript or search-index fallback is required for the intended audience.

Review content changes and rendering code changes independently. Where JSON is derived from another source, the source-of-truth relationship should be explicit and reproducible.

## 9. Teaching exercise

Create a tiny dictionary of five approved records. Render one record using DOM methods, then add previous/next navigation and search filtering. Finally compare the initial HTML response against the browser's final DOM. Identify which content existed on the server and which content the browser created.

## References

- MDN Web Docs, *Client-side rendering (CSR)*: https://developer.mozilla.org/en-US/docs/Glossary/CSR
- MDN Web Docs, *DOM scripting introduction*: https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/DOM_scripting
- web.dev, *Rendering on the web*: https://web.dev/articles/rendering-on-the-web
