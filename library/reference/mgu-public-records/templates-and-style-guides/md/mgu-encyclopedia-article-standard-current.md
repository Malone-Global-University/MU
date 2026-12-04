# MGU Encyclopedia — Universal Article Standard

**Scope:** One Markdown authoring contract for MGU encyclopedia biographies, used by mass AI production, MEPS v2, and future sitewide SSR. Markdown is the source of truth; HTML is generated presentation. Prioritize clear, contextual biographies and stable automated publication, without arbitrary word or chapter counts.

## 1. YAML authoring contract

```yaml
---
title: "Ada “Bricktop” Smith"
slug: "ada-bricktop-smith"
subtitle: "African American entertainer, cabaret hostess, and international nightclub proprietor whose career connected jazz, vaudeville, and expatriate culture across the United States, France, Mexico, and Italy."
directory: "encyclopedia"
subdirectory: "biographies"
category: "entertainment-figures"
extension: ".html"
ledger_id: "ent_0001"
permanent_id: "f55166b1-97f8-48dd-9c18-bf75aaa2a79a"
tags:
  - jazz
  - vaudeville
  - cabaret
written_by: "ChatGPT Sol-6.0"
written_date: "2026-11-27"
reviewed_by: null
reviewed_date: null
last_edited_by: "Joseph Malone"
last_edited_date: "2026-12-04"
---
```

**Required for new biographies:** `title`, `slug`, `subtitle`, `directory`, `subdirectory`, `category`, `extension`, `tags`, `written_by`, the six attribution fields (including dates), and `permanent_id` once assigned. Set `written_date: null` only when the true creation date is unavailable; quote known dates in `YYYY-MM-DD` format. `ledger_id` is required where the current production ledger has assigned it; when not yet assigned it may be `null` during initial drafting. Preserve legitimate nullable editor and reviewer fields: they **must not cause a warning, error, or publication block**. When an actual review/edit occurs, update the associated name and date together; structural editing is not automatically historical review.

**Identifiers.** `ledger_id` = mutable folder prefix plus four-digit current alphabetical order (`ent_0001`); change it as a folder is renamed or entries are inserted/moved. It is not an immutable identity or publication conflict. `permanent_id` = UUIDv4 assigned to the article once; retain across revisions, relocations, renumbering, and rebuilds. Validate syntax and repository-wide uniqueness for supplied IDs; never regenerate an existing ID. Existing articles can acquire UUIDs in the bulk migration without manufacturing values for unsupplied fields.

**Title, subtitle, tags.** `title` is the **only H1 source**, rendered once by MEPS v2/SSR in the hero. **Do not write any Markdown `#` heading anywhere in the article body.** `subtitle` is a separately editable sentence or brief paragraph rendered once under the hero H1, never as Overview. `description` is **retired** from new YAML; do not combine it with tags. `tags` are classification/search terms, not visible prose. A renderer may derive HTML meta-description text from the subtitle without requiring duplicate authored metadata. Keep `slug` consistent with the filename and `.html` output; hierarchy fields must agree with containing folders. The site-wide `/library/` prefix and domain belong to deployment configuration. Use straightforward YAML strings and standard UTF-8.

**Migration.** The production target is the new schema for all existing 800+ Markdown articles; there is no requirement to preserve legacy `description` authoring. Optional MEPS v2 legacy detection should **count and report** articles needing upgrades, not silently hide missing standard fields. Keep migration diagnostics separate from the publishable article. MEPS v1 remains frozen and need not support the new convention.

## 2. Page anatomy and Markdown structure

The **HTML shell**, not the Markdown article, supplies the hero, subtitle styling, breadcrumb, sidebar table of contents, footer, and sitewide Report a Page link. The **Markdown body begins at H2** and is organized like a miniature biography book:

```markdown
## Overview
[Accessible opening survey and context.]

## Biographical Profile
| Field | Details |
|---|---|
| Birth name | ... |
| Born | ... |

## Childhood and Family
[Chapter 1 narrative.]

## Career and Cultural Context
[Chapter 2 narrative; continue with subject-specific chapters as appropriate.]

## Significance and Legacy
[Overall significance and concluding perspective.]

## Chronology
| Year | Event |
|---|---|
| 1924 | ... |

## Research Gaps
[Clear reader-facing boundary of what is known, debated, and not established.]

## Related Articles
- [Related historical subject](related-subject.html) — How this expands the story.

## Related People
- [Related individual](related-person.html) — Their connection to the subject.

## References
1. Author, [Source title](https://example.org/), year.

## Further Reading
- [External book, archive, or specialist study](https://example.org/) — Why to explore it.
```

**Front matter (body):** `## Overview`, then `## Biographical Profile`. Both appear once, before the narrative. The profile is a useful table of facts, not a complete repeat of the prose. **Narrative:** a flexible, subject-specific sequence of `##` chapters, authored by AI as the story warrants; do not hardcode section names, counts, or lengths. The renderer may number the narrative chapters **1 through N** in HTML and the sidebar, using their order between `Biographical Profile` and `Significance and Legacy`. Keep ordinal numbering out of Markdown heading text to simplify insertion, reordering, and TOC maintenance. Only the narrative chapters receive chapter numbering, not front/back matter.

**Back matter, in the stated order:** `## Significance and Legacy`; `## Chronology` (required, table or suitable equivalent, with wider context only when accurately labeled); `## Research Gaps` (required); `## Related Articles`; `## Related People`; `## References` (required, numbered, with inline `[1]` / `[1–3]` citations); `## Further Reading` (**required, nonempty**). Preserve the heading names and do not add duplicate headings or empty placeholder link lists. Related sections should list genuinely relevant, working destinations; when none exist, omit the empty section without treating it as an article failure. *Related Articles* links MGU events/topics/institutions; *Related People* links individuals, with a concise natural-language connection. The same biography should not appear in both lists. Internal webpage links use explicit `.html`; directory landing pages use `/index.html`.

**Research Gaps** is the reader's boundary of the present survey: where additional direct evidence, historical disagreement, or unresolved questions remain. It is **not** a review checklist, operator instructions, or a demand to delay publication. Retire `## Historical Evidence and Limitations` as a standard section; genuine scope notes can be integrated naturally into Research Gaps. **Further Reading is never optional:** it is how MGU directs readers beyond the encyclopedia to outside sources and perspectives. Prefer a few annotated, varied scholarly or primary resources over a duplicated raw bibliography.

**Editorial copy.** Write clear public-facing prose, not defensive evidentiary disclaimers or administrative instructions. Avoid phrases such as “not evidence of a personal association,” unless a distinction is genuinely important to readers. Never insert an institutional byline or production/release instructions into the published Markdown. Put production notes and migration warnings in a separately delivered `release-notes.txt`, and keep technical diagnostics in reports/logs, not article text. Avoid invented personal achievements when contextualizing periods of limited biography evidence; distinguish general historical context from the subject's actual actions.

## 3. Validation and publishing responsibilities

MEPS v2 and SSR consume the **same YAML + Markdown contract** and render HTML deterministically. Validate schema, date format, section boundaries, required/nonempty Further Reading, link syntax, UUIDv4 format/uniqueness, duplicate headings, and safe output paths. Do not enforce fixed word counts or narrative chapter counts, or attempt automatic factual adjudication. A bad article should be held with an actionable reason while other valid articles continue through publication; maintain a CSV of withheld paths/reasons. Preserve a manifest for integrity, but do not use historical hashes to permanently lock regenerated output. Human/community corrections and later scholarly revisions are handled through normal article editing and attribution updates.
