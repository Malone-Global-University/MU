---
title: "Static Site Generation (SSG): Build-Time HTML Publication"
description: "The architecture, lifecycle, and operational scope of static site generation, including MGU's independent MEPS project."
type: technical-article
---

# Static Site Generation (SSG): Build-Time HTML Publication

Static Site Generation (SSG) separates the writing of source material from the production of public HTML files. An editor maintains source content; a generator reads that content, applies templates and rules, and writes complete HTML documents **before visitors request them**. The published result can be served by ordinary static hosting without invoking the generator for each page view.

SSG is a publishing workflow and rendering method, not necessarily a particular framework. A small script that converts Markdown articles into HTML through a controlled template is an SSG. A larger system may add batch processing, asset management, link validation, metadata generation, and a deployment manifest. The critical boundary is the time of generation: the HTML is created during a controlled build rather than in response to each user request.

## 1. Source, build, and output

A sound SSG design maintains three distinct objects. **Editorial sources** contain the material that authors are allowed to change. **Build logic** transforms those sources into presentation artifacts according to explicit rules. **Published outputs** are derived files distributed to the public site. A generated HTML document should not silently become an independent editorial source when the next build could overwrite it.

Supporting JSON may serve indexing, metadata, search, or manifest purposes without becoming an obligatory intermediary for article bodies. The generator can render Markdown directly into templates if that aligns with the project's source-of-truth policy.

## 2. Lifecycle and processing sequence

1. An approved source file is added or changed.
2. The build system discovers eligible sources under defined paths.
3. It validates required metadata, syntax, route uniqueness, and publication status.
4. It converts content and applies a consistent HTML shell and shared components.
5. It writes deterministic output files and any derived indexes or manifests.
6. Tests check links, layout contracts, and content completeness.
7. An explicit deployment step publishes accepted output.

After publication, the server does not need the generation program to deliver the existing HTML. A future source change ordinarily requires a new build and deployment for affected pages unless another refresh model is adopted.

## 3. Conceptual build example

```text
Authoritative Markdown
  library/encyclopedia/biographies/example.md
          |
          v
MEPS: parse -> validate -> template -> write HTML
          |
          v
Generated output
  .mgu-build/.../example.html
          |
          v
Acceptance and deployment
  public library/.../example.html
```

The paths illustrate the MGU operational separation described for MEPS. The precise deployment destination and output naming policy must be taken from the current MEPS release configuration. The diagram is not a command to copy all unreviewed build files directly into production.

## 4. Benefits of build-time rendering

SSG offers strong control over publication consistency. Templates can enforce common structural patterns across many articles, while a batch process can check metadata and routes at scale. Readers generally receive substantive HTML immediately, without waiting for a browser application to construct each article. Static output works well with CDNs, conventional caching, backups, and simple rollback strategies.

A separate build environment also gives editors an opportunity to inspect changes before making them public. The runtime delivery surface can remain smaller than that of a dynamic server application.

## 5. Costs and failure modes

Large builds can become slow; incremental build optimizations can mitigate this but increase complexity. Content that changes very frequently requires repeated builds and deployments. Template defects can affect many outputs, while stale builds can publish content older than the source repository. Content discovery rules may inadvertently omit files or include ineligible drafts. A successful exit code is not proof that the generated pages are correct.

Publication systems should distinguish **build success** from **editorial approval** and **deployment success**. They must also avoid treating generated directories as hand-maintained canonical content.

## 6. SSG versus authored HTML, SSR, and ISR

Authored static HTML is maintained as a directly edited final document. SSG creates that final document from sources using software. SSR constructs the HTML at request time. ISR is a family of regeneration strategies for selected cached or static pages after deployment; it is not the same as an ordinary scheduled full SSG build.

All of these methods may produce similar HTML for the visitor. Identifying the architecture therefore requires examining *when and where the HTML was produced*, not merely viewing page source.

## 7. MGU and the MEPS boundary

MGU's **Encyclopedia Publishing System (MEPS)** is the institution's SSG project. The approved direction is to finish the existing MEPS production milestones through v1.0.0, document its design, and use it as a teaching case for coding and web publishing. MEPS is not to be repurposed into the planned SSR system.

MGU's editorial principle is that Markdown remains authoritative for encyclopedia article content. JSON can be generated where useful for catalogs, manifests, metadata, or search indexes, but it need not become the universal intermediary for article text. MEPS-generated files in `.mgu-build/` are production artifacts, not independently edited source documents. An explicit acceptance and deployment boundary should remain visible.

The planned SSR development work will be a **separate project**, designed for potentially broader departmental coverage. MEPS can remain a finished, teachable SSG even if some future MGU routes adopt another delivery strategy.

## 8. Engineering controls and acceptance criteria

Production criteria should cover deterministic output, clear source ownership, stable URL mapping, duplicate route detection, metadata validation, HTML semantics, link integrity, output completeness, reproducible builds, and straightforward rollback. Test one article and an entire batch. Compare build output against a known accepted page shell, and confirm that no hidden runtime requirement has been introduced.

Archive tagged releases and their documented build procedures. When teaching MEPS, distinguish the deliberately small SSG problem from the wider problems of data services, authentication, dynamic request handling, and distributed caching.

## 9. Teaching exercise

Write two Markdown articles and a common HTML template. Build them into two complete HTML files, then change the template and rebuild. Contrast the resulting one-to-many transformation with the manual edits required in the authored static HTML model. Finally confirm that the generated files still load when the build script is not running.

## References

- MDN Web Docs, *Static site generator (SSG)*: https://developer.mozilla.org/en-US/docs/Glossary/SSG
- MDN Web Docs, *Introduction to client-side frameworks*: https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Frameworks_libraries/Introduction
- web.dev, *Rendering on the web*: https://web.dev/articles/rendering-on-the-web
