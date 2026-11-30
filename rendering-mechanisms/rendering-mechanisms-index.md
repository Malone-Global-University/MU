# Rendering Mechanisms — Encyclopedia Article Series Index

**Subject:** Computer Science → Web Development → Rendering and Content Delivery → Rendering Mechanisms  
**Collection:** Section III of the Rendering and Content Delivery encyclopedia roadmap  
**Status:** Ten standalone article drafts completed for editorial staging  
**Editorial date:** November 30, 2026

## Purpose and editorial scope

This reference collection examines the methods that convert data and code into interface markup, attach interactivity, and update browser document trees. These are *mechanisms*, not ten mutually exclusive alternatives for constructing a website. A single application may prerender HTML, use a template engine to assemble content, hydrate an interactive region, and perform DOM mutations in response to user actions. The articles use general technical language without organization-specific implementation claims.

## Complete article register

| Order | Article | Canonical filename | Words | Technical references |
|---:|---|---|---:|---:|
| 1 | [HTML Prerendering](html-prerendering.md) | `html-prerendering.md` | 2,395 | 7 |
| 2 | [Hydration](hydration.md) | `hydration.md` | 2,316 | 7 |
| 3 | [Partial Hydration](partial-hydration.md) | `partial-hydration.md` | 2,274 | 7 |
| 4 | [Progressive Hydration](progressive-hydration.md) | `progressive-hydration.md` | 2,260 | 7 |
| 5 | [Selective Hydration](selective-hydration.md) | `selective-hydration.md` | 2,276 | 7 |
| 6 | [Resumability](resumability.md) | `resumability.md` | 2,265 | 7 |
| 7 | [DOM Manipulation](dom-manipulation.md) | `dom-manipulation.md` | 2,311 | 8 |
| 8 | [Virtual DOM](virtual-dom.md) | `virtual-dom.md` | 2,299 | 7 |
| 9 | [HTML Templating](html-templating.md) | `html-templating.md` | 2,255 | 7 |
| 10 | [Template Engines](template-engines.md) | `template-engines.md` | 2,323 | 9 |

**Collection total:** 10 articles · 22,974 words, including headings, code and bibliographies · 73 technical reference entries.

## Conceptual boundaries

| Term | Main question | Distinction |
|---|---|---|
| HTML prerendering | When is initial HTML computed? | Generates markup ahead of ordinary requests |
| Hydration | How does client behavior attach to existing markup? | Activates an existing component representation |
| Partial hydration | Which portions of the page activate? | Restricts activation coverage |
| Progressive hydration | When do regions activate? | Stages work over time or triggers |
| Selective hydration | Which boundaries receive priority? | Prioritizes or targets hydration work; React Suspense is a prominent example |
| Resumability | What runtime state crosses the server–browser boundary? | Defers code using serialized continuity rather than conventional startup replay |
| DOM manipulation | How is the real document changed? | Uses the browser's actual DOM nodes and APIs |
| Virtual DOM | How are desired changes modeled and reconciled? | May generate concrete DOM operations |
| HTML templating | How is reusable markup parameterized? | Technique independent of a particular engine or runtime |
| Template engines | What processes template languages? | Software providing interpolation, logic and escaping contracts |

## Recommended reading order

Start with **HTML Prerendering** to understand when markup can be produced. Read **Hydration** next to understand how previously generated markup becomes interactive. Compare **Partial**, **Progressive**, and **Selective Hydration** together; the most useful distinctions are coverage, scheduling and prioritization. Read **Resumability** as a contrasting server–browser handoff model. Then study **DOM Manipulation** and **Virtual DOM** to distinguish the browser's concrete document from an intermediate interface representation. Close with **HTML Templating** and **Template Engines** to understand the data-to-markup construction process.

## Publication and integration notes

- Preserve all ten canonical filenames. The series index uses links relative to this bundle directory.
- Other related article filenames cited inside the entries may belong to the separately produced foundational and advanced collections. They are shown as plain filenames, not assumed relative links.
- Integrate the files through the website's existing content registry and rendering system only after the publisher's markup, accessibility, and routing tests.
- Use the included `README.md` for archive handling and `rendering-mechanisms-audit-final.md` for the archival editorial audit.
- Verify the external reference links and framework code against deployed versions during publication review; local tests do not establish final site integration.

## Classification notes

**Prerendering** can refer to unrelated navigation-speculation technologies; this series focuses on generating reusable HTML output. **Hydration** requires a compatible framework handoff and is not interchangeable with a generic script assigning event listeners. **Partial**, **progressive**, and **selective** are overlapping descriptions; each article emphasizes a different decision dimension. **Resumability** does not imply no client JavaScript. **Virtual DOM** does not describe the browser's render tree. **Templating** is a technique; a **template engine** is the program that interprets a template language.

---

**Disposition:** General encyclopedia draft series, ready for editorial staging and publication integration testing.
