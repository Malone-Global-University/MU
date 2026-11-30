# V. Browser Rendering Fundamentals — Encyclopedia Collection Index

**Series:** Computer Science → Web Development → Rendering and Content Delivery  
**Collection:** V. Browser Rendering Fundamentals  
**Editorial edition:** November 30, 2026  
**Status:** Complete draft manuscripts; publishing integration remains separate

## Editorial introduction

This collection examines how a browser converts fetched documents and style rules into a usable visual interface. It is conceptually distinct from earlier treatments of *where and when HTML is generated*: servers and build systems can generate HTML, but the browser must still parse, style, lay out, paint and compose what the user sees. The familiar DOM → CSSOM → render tree → layout → paint → composite sequence is a teaching abstraction; browser implementations have deeper, parallel and incremental pipelines. Each article identifies those boundaries without conflating DOM elements, CSS boxes, paint records and compositor layers.

## Article register

| # | Article | Canonical filename | Words | Reference entries |
|---:|---|---|---:|---:|
| 1 | [Web Rendering Engines](web-rendering-engines.md) | `web-rendering-engines.md` | 2,101 | 8 |
| 2 | [Critical Rendering Path](critical-rendering-path.md) | `critical-rendering-path.md` | 2,093 | 8 |
| 3 | [Document Object Model (DOM)](document-object-model.md) | `document-object-model.md` | 2,056 | 8 |
| 4 | [CSS Object Model (CSSOM)](css-object-model.md) | `css-object-model.md` | 2,089 | 8 |
| 5 | [Render Tree](render-tree.md) | `render-tree.md` | 2,076 | 8 |
| 6 | [Browser Layout](browser-layout.md) | `browser-layout.md` | 2,056 | 8 |
| 7 | [Browser Painting](browser-painting.md) | `browser-painting.md` | 2,009 | 8 |
| 8 | [Browser Compositing](browser-compositing.md) | `browser-compositing.md` | 1,992 | 8 |
| 9 | [Reflow and Repaint](reflow-and-repaint.md) | `reflow-and-repaint.md` | 2,100 | 8 |

**Collection total:** 9 articles, **18,572 words** (including examples and references), and **72 reference entries**.

## Reading sequence and conceptual map

1. **Web Rendering Engines** — identifies browser-engine boundaries and why cross-engine testing matters.
2. **Critical Rendering Path** — follows the initial dependency chain from HTML and CSS to initial presentation.
3. **Document Object Model (DOM)** — examines the living document tree and scripting interfaces.
4. **CSS Object Model (CSSOM)** — separates stylesheets, rules and computed styles from the DOM.
5. **Render Tree** — explains the useful abstraction of styled, box-producing content.
6. **Browser Layout** — determines geometry, formatting contexts and fragments.
7. **Browser Painting** — describes the creation of visual drawing output.
8. **Browser Compositing** — explains how rendered surfaces are combined for display.
9. **Reflow and Repaint** — examines incremental updates and rendering-performance pitfalls.

### Conceptual distinction table

| Concept | Primary question | Not equivalent to |
|---|---|---|
| Rendering engine | Which implementation processes web content? | JavaScript engine or browser brand |
| Critical rendering path | What blocks initial visible content? | The entire lifetime of a webpage |
| DOM | What is the living document tree? | Raw HTML text or visual boxes |
| CSSOM | What CSS rules and stylesheet APIs exist? | Final layout geometry |
| Render tree | What styled content contributes visual boxes? | A standardized, inspectable browser API |
| Layout | Where and how large are boxes and fragments? | CSS parsing or painting |
| Painting | What graphical output must be drawn? | Necessarily creating a separate GPU layer |
| Compositing | How are rendered surfaces assembled? | A promise of GPU acceleration for every element |
| Reflow/repaint | Which stages must be repeated after change? | Full-document rebuild on every update |

## Publication scope

The included articles are educational and non-branded. Code examples should be treated as instructional demonstrations. The distribution contains no platform executable and does not change existing website sources. A source-level audit and any available local browser tests are recorded separately. Some related filenames refer to other planned or already authored collections; unverified publication URLs are not assumed.
