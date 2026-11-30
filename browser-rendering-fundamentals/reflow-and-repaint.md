# Reflow and Repaint

**Subject:** Computer Science → Web Development → Rendering and Content Delivery → Browser Rendering Fundamentals  
**Article type:** Technical encyclopedia reference  
**Related concepts:** reflow, repaint, forced synchronous layout, layout thrashing, style invalidation, DOM measurements, interaction responsiveness

## Overview

**Reflow** and **repaint** are commonly used terms for work a browser repeats after a document or style change. Reflow generally refers to recalculating layout geometry; repaint refers to producing updated visual drawing output. The two often occur together, but they are not synonymous: a color change can require painting without changing layout, while a composited transform may update the frame without new layout or paint. Modern engines use more detailed processing stages and incremental invalidation than these traditional labels suggest.

---

## 1. Definition, Scope, and Conceptual Boundaries

After a page has been displayed, interactions, fonts, images, animations and script updates can alter what the browser must present. Some changes affect the size or position of boxes and require layout recalculation. Others change only appearance or compositing parameters. Understanding these distinctions helps prevent unnecessary work and diagnose slow interactions.

The terms *reflow* and *repaint* are descriptive, not exhaustive pipeline specifications. Style recalculation can occur before layout; painting may create records while rasterization occurs elsewhere; compositing may reuse prior output. A repaint is not necessarily a complete redraw of the viewport, and a reflow is not necessarily a layout pass over every element. Browser-specific invalidation determines the actual scope.

## 2. Historical Development and Web-Platform Context

Early browser performance advice often warned against changing many DOM attributes or using table-based layouts because such operations could trigger expensive recalculation. As browsers gained increasingly rich CSS and scripting, developers learned to batch changes and avoid repeatedly requesting geometry after modifications. The expression *layout thrashing* became common for alternating writes and reads that force repeated synchronous layout.

Modern browsers are more capable of incremental work, containment and compositor-only animation, but fundamental dependencies remain. Geometry cannot always be known without evaluating changed layout constraints. Contemporary profiling tools help locate forced reflows, long frames and interaction delays. Best practice is no longer simply “never touch the DOM”; it is to identify the actual stage, affected subtree and timing problem before optimizing.

## 3. Architecture and Processing Lifecycle

The browser typically accumulates style and DOM changes and schedules necessary rendering work. A class change may mark elements for style recalculation. If a property affects geometry, layout follows; if only color or decoration changes, paint may be sufficient. If eligible compositing parameters change, existing painted surfaces may be reused. The process repeats whenever input or application state requires a new visual frame.

JavaScript can disrupt batching. After modifying a dimension, reading `offsetWidth`, `getBoundingClientRect()` or other geometry-dependent values may require the browser to flush pending style and layout calculations synchronously. Alternating these operations inside a loop can result in multiple layouts that would otherwise have been batched into one. A frame deadline is not a guarantee that work will happen only once; measurement access can force work sooner.

## 4. Internal Mechanisms and Data Structures

Property classes provide a useful preliminary mental model. Changing width, padding, font size or layout mode usually affects geometry. Changing background color or box-shadow usually affects visual paint. Changing transform or opacity may be eligible for compositor-only updates. Yet implementation details, overlapping effects and animation context can alter the actual path. A measurement should confirm the suspected stage.

Avoiding forced synchronous layout often means reading all necessary measurements before writing styles. A single `getBoundingClientRect()` call is not automatically a performance defect; the problem arises when a dirty layout must be resolved repeatedly at scale. `requestAnimationFrame()` schedules work near a rendering update but does not automatically repair a badly ordered read/write loop. CSS containment and virtualization can reduce dependency scope when they fit the content model.

## 5. Practical Technical Example

This example shows an intentionally inefficient pattern followed by a batched alternative. Save as `reflow-demo.html` and use Performance tools to inspect each button click. The output reports elapsed JavaScript time, which is not a direct count of layout passes.

```html
<!doctype html>
<html lang="en"><meta charset="utf-8">
<title>Reflow experiment</title>
<style>
  #items { display: flex; flex-wrap: wrap; gap: 4px; }
  .box { width: 15px; height: 15px; background: #4e79a7; }
</style>
<h1>Geometry reads and writes</h1>
<button type="button" id="slow">Alternating</button>
<button type="button" id="fast">Batched</button>
<div id="items"></div><output id="report" role="status"></output>
<script>
  const parent = document.querySelector('#items');
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 120; i++) {
    const box = document.createElement('div');
    box.className = 'box'; frag.append(box);
  }
  parent.append(frag);
  const boxes = Array.from(parent.children);
  function run(alternating) {
    const start = performance.now();
    if (alternating) {
      for (const box of boxes) {
        box.style.width = '20px';
        void box.getBoundingClientRect().width;
      }
    } else {
      const widths = boxes.map(box => box.getBoundingClientRect().width);
      boxes.forEach((box, i) => { box.style.width = `${widths[i] + 1}px`; });
    }
    document.querySelector('#report').textContent =
      `${alternating ? 'Alternating' : 'Batched'}: ` +
      `${(performance.now() - start).toFixed(2)} ms script time`;
  }
  document.querySelector('#slow').onclick = () => run(true);
  document.querySelector('#fast').onclick = () => run(false);
</script>
</html>
```

For a fairer experiment, reset box widths between trials and repeat under the same environment. Browser heuristics and the small workload may obscure differences. The meaningful evidence is the number and duration of Layout events in a trace, not which button wins one timing test.

## 6. Performance, Measurement, and Optimization

Reflow cost depends on the number of affected elements, their layout dependencies and the frequency of recalculation. Large tables, deep formatting contexts, dynamic font metrics and repeated measurement loops can increase work. Repaint cost depends on damaged area and graphical complexity. Compositing cost depends on surfaces and effects. These burdens are separate, though user interactions can combine them.

Inspect DevTools traces for Recalculate Style, Layout, Paint and Composite or related engine-specific labels. Track Interaction to Next Paint and frame consistency, not just raw script execution time. Reduce repeated synchronous geometry reads; batch or restructure dependent work; reserve image dimensions; choose transform-based motion where appropriate. Browser APIs such as `ResizeObserver` or `IntersectionObserver` can avoid some polling, but observers still need careful scheduling and do not remove layout dependencies by themselves.

## 7. Security, Privacy, and Failure Modes

DOM and CSS updates can cause visual mistakes even when they are fast. An element that appears to have moved out of view may still be focusable; a transparent overlay can block interaction; content moved into a private region is not protected by styling. Security requirements for untrusted content and authorization remain unchanged by any reflow optimization.

Performance failures also become reliability failures when controls stop responding under load. A forced layout loop can monopolize the main thread, delaying keyboard events, focus updates and assistive-technology notifications. Keep loops bounded, avoid infinite animation work and provide resilient fallbacks. When profiling real users, collect aggregate performance signals without capturing sensitive text or unrestricted page contents.

## 8. Accessibility, Interoperability, and User Experience

Layout shifts make reading and interaction difficult. Inserting content above a button just as someone presses it can cause an accidental action. Reserve media space, manage asynchronously inserted banners thoughtfully and preserve focus after updates. Avoid continuously changing dimensions of text-bearing controls and provide a reduced-motion alternative to animated geometry changes.

Users with magnification or large text settings can magnify the cost of poor reflow behavior because more content wraps and geometry dependencies change. WCAG's *reflow* accessibility concept concerns whether content remains usable at narrow widths; it is related linguistically but not identical to the browser's layout-recalculation event. Test both: performance reflow in a trace and responsive content reflow at high zoom.

## 9. Comparison with Related Browser Concepts

| Change | Typical rendering consequences | Caveat |
|---|---|---|
| `width` / `font-size` | Style → layout → paint → composite | Invalidation scope varies |
| `background-color` | Style → paint → composite | Some optimizations may differ |
| `transform` / `opacity` | Often compositing eligible | Does not guarantee a layer |
| DOM insertion | Style and possible layout/paint | Placement and containment matter |
| Geometry read after a write | May force synchronous layout | Depends on dirty state and accessed property |

These examples are diagnostic starting points, not a complete browser property-to-stage table. Cross-engine and version-specific profiling is needed before promising a performance result.

## 10. Applied Case Study

A live results dashboard updates counters, card sizes and a summary chart every second. Its author first adjusts each card's width and then reads every card's height, repeating the process dozens of times. Users see delayed input during refreshes. A browser trace reveals many Layout events inside one JavaScript task, a characteristic of forced synchronous reflow.

The team separates measurement from mutation, updates only changed cards, avoids geometry polling where layout can be expressed directly in CSS and moves decorative motion to compositor-eligible properties. A follow-up audit checks focus stability, screen-reader status messages and high-zoom behavior. The case shows why reflow and repaint are useful practical terms but insufficient without observing the precise sequence of expensive work.

### Repeatable performance experiment

The most useful experiment controls initial conditions. Before each measurement, return every box to the same width, allow the browser to settle and run several repetitions. Capture a performance trace, not merely `performance.now()` around JavaScript. The elapsed callback time includes scripting and any forced style or layout that happened inside it, but it does not directly enumerate the engine's layout passes or future drawing work.

For the alternating pattern, inspect whether a Layout event appears between a style write and the next geometry read. For the batched pattern, note whether writes can be deferred until after all reads. Vary element count and nesting depth to observe how dependency footprint changes the result. Repeat on a slower device or with CPU throttling so an expensive path is not hidden by a fast workstation.

Do not optimize away valid requirements. If the user resizes a panel, current geometry may be necessary; the correct engineering response could be restructuring the code around a single authoritative measurement rather than avoiding geometry APIs altogether. Verify layout stability and keyboard responsiveness alongside CPU improvements.

## 11. Implementation Checklist and Practical Exercises

### Acceptance checklist

- [ ] Identify whether an observed update changes geometry, paint output or compositing parameters.
- [ ] Capture a trace before and after any performance optimization.
- [ ] Avoid repeated read-after-write geometry measurements in large loops.
- [ ] Test image dimensions and inserted content for layout shifts.
- [ ] Verify interaction and keyboard responsiveness on slower devices.
- [ ] Distinguish performance reflow from accessible narrow-width content reflow.

### Practical exercises

1. **Profile forced layout.** Run both demo buttons and identify Layout events within scripting tasks.
2. **Reset and repeat.** Create a repeatable benchmark and document measurement variability.
3. **Paint-only update.** Replace width changes with background-color changes and compare traces.
4. **Accessibility reflow.** Test the page at high zoom and verify it remains operable without horizontal loss of content.

**Assessment standard:** The learner must explain the governing browser mechanisms, demonstrate observable behavior in a real browser, report measurements and limitations, and distinguish source-level checks from browser and production acceptance.

## 12. Glossary, Review Questions, and Technical References

### Glossary

- **Reflow:** Recalculation of layout geometry after changes.
- **Repaint:** Updated drawing output after visual changes.
- **Layout thrashing:** Repeated forced layout caused by interleaved geometry reads and writes.
- **Forced synchronous layout:** Immediate layout work triggered to satisfy a script measurement.
- **Invalidation:** Marking prior rendering results as no longer current.
- **Frame budget:** Time available to prepare a displayed update.
- **requestAnimationFrame:** Callback scheduling near a browser rendering update.
- **INP:** Interaction to Next Paint, a user-perceived responsiveness metric.

### Review questions

1. What is the principal difference between reflow and repaint?
2. How can JavaScript force layout inside a loop?
3. Why can `requestAnimationFrame()` fail to fix layout thrashing by itself?
4. How do compositor-eligible changes differ from geometry changes?
5. How is accessibility reflow at high zoom different from a performance reflow event?

### Technical references

1. [web.dev: Avoid large complex layouts and thrashing](https://web.dev/articles/avoid-large-complex-layouts-and-layout-thrashing) — Identifying forced reflow.
2. [web.dev: Optimize INP](https://web.dev/articles/optimize-inp) — Rendering work and interaction latency.
3. [web.dev: Rendering performance](https://web.dev/articles/rendering-performance) — Change classes across the pixel pipeline.
4. [MDN: How browsers work](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work) — Rendering steps and updates.
5. [MDN: getBoundingClientRect](https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect) — Geometry reads.
6. [MDN: requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) — Rendering-aligned scheduling.
7. [Microsoft Edge: Rendering tools](https://learn.microsoft.com/en-us/microsoft-edge/devtools/rendering-tools/) — Browser performance diagnostics.
8. [Chrome DevTools: Performance reference](https://developer.chrome.com/docs/devtools/performance/reference) — Tracing layout and paint operations.

### Related encyclopedia articles

`browser-layout.md`, `browser-painting.md`, `browser-compositing.md`, `document-object-model.md`, `render-tree.md`

---

**Editorial classification:** General, non-branded encyclopedia article. Illustrative examples are not a guarantee of identical browser execution, platform compatibility, security, or accessibility in every production environment.
