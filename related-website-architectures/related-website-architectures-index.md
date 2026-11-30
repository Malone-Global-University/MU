# Related Website Architectures — Encyclopedia Collection Index

**Series:** Computer Science → Web Development → Rendering and Content Delivery  
**Collection:** IV. Related Website Architectures  
**Editorial edition:** November 30, 2026  
**Status:** Completed as a draft source collection; publisher integration is a separate acceptance phase

## Editorial introduction

Website architecture describes how navigation, content, frontend responsibility, services, state, and deployment boundaries are organized. These ten subjects are not ten mutually exclusive renderers. A single product can have a static public MPA, an SPA dashboard, a headless CMS, serverless functions, and full-stack transactional workflows. The articles distinguish these architectural dimensions while connecting them to the preceding Rendering Models, Advanced Rendering Architectures, and Rendering Mechanisms collections.

## Complete article register

| Order | Article | Canonical filename | Words | References |
|---:|---|---|---:|---:|
| 1 | [Static Websites](static-websites.md) | `static-websites.md` | 2,339 | 7 |
| 2 | [Dynamic Websites](dynamic-websites.md) | `dynamic-websites.md` | 2,201 | 7 |
| 3 | [Single-Page Applications (SPA)](single-page-applications.md) | `single-page-applications.md` | 2,304 | 7 |
| 4 | [Multi-Page Applications (MPA)](multi-page-applications.md) | `multi-page-applications.md` | 2,186 | 7 |
| 5 | [Progressive Web Applications (PWA)](progressive-web-applications.md) | `progressive-web-applications.md` | 2,207 | 7 |
| 6 | [Jamstack Architecture](jamstack-architecture.md) | `jamstack-architecture.md` | 2,171 | 7 |
| 7 | [Headless Architecture](headless-architecture.md) | `headless-architecture.md` | 2,101 | 7 |
| 8 | [Microfrontend Architecture](microfrontend-architecture.md) | `microfrontend-architecture.md` | 2,188 | 7 |
| 9 | [Serverless Web Architecture](serverless-web-architecture.md) | `serverless-web-architecture.md` | 2,105 | 7 |
| 10 | [Full-Stack Web Architecture](full-stack-web-architecture.md) | `full-stack-web-architecture.md` | 2,253 | 7 |

**Collection total:** 10 articles · **22,055 words** including headings, examples, tables and bibliographies · **70 reference entries**.

## Conceptual map

| Architecture | Primary architectural question | Important distinction |
|---|---|---|
| Static website | Are principal pages stored before requests? | May include interactive browser features and API calls |
| Dynamic website | Does presented information change with state or input? | Does not mandate SSR or a database |
| SPA | Does the application keep one main document through internal navigation? | Rendering location is a separate decision |
| MPA | Do major routes navigate between distinct documents? | Documents may be static or server-generated |
| PWA | What installation, offline and device-integrated capabilities are supported? | Can be an SPA or MPA; offline behavior varies |
| Jamstack | How are prebuilt frontend output and backend services separated? | Prerender-first principle, not “no servers anywhere” |
| Headless | Who owns structured content versus its presentation? | Backend/presentation separation, not a renderer |
| Microfrontends | Which teams own and release distinct frontend domains? | More than a component library |
| Serverless | Who operates the runtime and how is work invoked? | An execution model, not inherently edge or SSR |
| Full-stack | How do browser, domain logic, persistence and operations cooperate? | End-to-end system design, not one framework |

## Recommended reading sequence

Read **Static Websites** and **Dynamic Websites** first to establish document and state distinctions. Study **SPAs** and **MPAs** together, then **PWAs** to distinguish navigation architecture from installability. Continue with **Jamstack** and **Headless Architecture** to understand content and backend separation. Examine **Microfrontend Architecture** for organizational frontend decomposition, and **Serverless Web Architecture** for managed execution. Finish with **Full-Stack Web Architecture** as the integration of all necessary application responsibilities.

## Editorial and publication boundaries

- Each article is general and neutral, with twelve numbered sections, practical code, architecture comparisons, a case study, a checklist, four exercises, eight glossary terms, five review questions, and primary technical references.
- Some related-article filenames refer to separately authored collections. They are shown as plain text filenames rather than unverified links in this index.
- Code samples distinguish local executable demonstrations from illustrative browser and managed-platform snippets.
- This collection does not modify existing article registries, renderers, static site generators, routing, indexes, or live content.
- The accompanying audit documents local validation and publication tasks that remain open.

**Disposition:** Ready for editorial staging, subject to publication-system rendering, browser, accessibility, and deployment acceptance.
