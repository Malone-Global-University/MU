# MGU Encyclopedia — Universal Article Standard

**Purpose.** Write accessible, substantial, context-rich accounts of people, events, places, and ideas. Explain their setting and significance, not just dates. Preserve useful depth without a fixed word count. Distinguish established facts from disputed accounts and refer readers to specialist sources.

## 1. YAML front matter

Use UTF-8, lowercase kebab-case filenames, and consistent field names.

```yaml
---
title: "Ada “Bricktop” Smith"
slug: "ada-bricktop-smith"
subtitle: "African American entertainer, cabaret hostess, and international nightclub proprietor whose career connected jazz, vaudeville, and expatriate culture across the United States, France, Mexico, and Italy."
directory: "encyclopedia"
subdirectory: "biographies"
category: "entertainment-figures"
extension: ".html"
tags: ["jazz", "vaudeville", "nightclubs", "Paris"]
ledger_id: "ent_0001"
permanent_id: "f55166b1-97f8-48dd-9c18-bf75aaa2a79a"
written_by: "ChatGPT Sol-6.0"
written_date: "2026-12-04"
reviewed_by: null
reviewed_date: null
last_edited_by: null
last_edited_date: null
---
```

**Required for new articles:** `title`, `slug`, `subtitle`, `directory`, `category`, `extension`, `written_by`, `written_date` (when known), `ledger_id` (when assigned), and `permanent_id` (for newly assigned UUIDs). **Conditional:** `subdirectory` where that hierarchy level exists. **Identifiers:** `ledger_id` is the current production-ledger position; `permanent_id` is the immutable article identifier. Include both for newly assigned articles. Existing legacy articles may be migrated incrementally; absence of an as-yet-unassigned permanent ID must not prevent publication during migration. **Optional discovery metadata:** `tags` and other approved fields. **Nullable attribution fields:** include `reviewed_by`, `reviewed_date`, `last_edited_by`, and `last_edited_date` with `null` until those activities occur. Unreviewed, unedited articles **must publish normally**: these `null` values are valid and must not trigger warnings, errors, or publication holds.

**Identifier rules.** `ledger_id` follows the production ledger’s folder designation, underscore, and four-digit alphabetical ordinal (`ent_0001` means the current `entertainment-figures` position 0001). It is **mutable**: renumber it when alphabetical order changes, an article moves, or a folder designation changes. MEPS/SSR must not treat a changed `ledger_id` as a new article, identity conflict, or publication defect. `permanent_id` is a **UUIDv4**, generated once per distinct article and preserved across edits, moves, category changes, renames, ledger renumbering, and HTML rebuilds. Never derive it from title, path, date, or ledger position; never regenerate it during conversion. Validate UUIDv4 syntax and repository-wide uniqueness when populated. Different articles must not share a `permanent_id`; an actual duplicate should be reported for correction. A permanent ID identifies the article record, not necessarily the historical person. These fields serve different purposes and must coexist; do not use `record_id` as an ambiguous substitute.

**Subtitle contract.** For new articles, `subtitle` is **required** and supplies the readable sentence or short paragraph displayed **directly beneath the H1 in the hero**, as shown in the supplied MGU page. It is distinct from the Markdown `## Overview` and must appear **once only**. `description` is retired from new YAML; do not store both. `tags` remains a separate list of search/classification terms, not a replacement for prose. MEPS/SSR may derive HTML meta descriptions or structured-data descriptions from `subtitle` as needed; do not introduce a second competing author-maintained field. MEPS v2/SSR render `title` as the hero H1 and `subtitle` as its subtitle paragraph; never synthesize an extra Overview or subtitle from tags. Example output:

```html
<section class="hero">
  <h1>Ada “Bricktop” Smith</h1>
  <p class="hero-subtitle">African American entertainer, cabaret hostess, and international nightclub proprietor.</p>
</section>
```

**Legacy migration.** MEPS v1 rendered the old `description` field as the hero subtitle. Leave locked v1 behavior unchanged. Until all articles are migrated, MEPS v2 may accept legacy `description` **only when `subtitle` is absent**, using it as a nonblocking compatibility fallback. If both exist, render `subtitle` and ignore `description` (optional nonblocking migration notice). Convert existing YAML to `subtitle` in a controlled migration; do not introduce dual-field authoring or block otherwise valid legacy publication solely for this rename. A subtitle-only article must not be sent through unchanged MEPS v1 without a compatible adapter.

Use known dates in quoted `YYYY-MM-DD` format; use `null` for an unknown original writing date rather than inventing one. Record genuine authorship, review, and subsequent editing only; a review without an edit does not populate `last_edited_by`. Once a review or edit occurs, update the corresponding name and date together. Do not fabricate human approval or revision. Attribution is editorial provenance, not independent proof of accuracy.

`directory` and `subdirectory` identify the first and second content levels; `category` identifies the article's immediate containing folder. `slug` excludes `.html`. Metadata and file location must agree. Domain and deployment prefix (e.g., `/library/`) belong to website configuration. Use straight YAML quotation delimiters; smart punctuation is permitted within string values and preferred in prose. Do not repeat document-type labels that the folder hierarchy already supplies.

## 2. Markdown construction

```markdown
# Article Title

## Overview
[Introduction and historical or conceptual setting.]

## Biographical Profile
[Structured table for biographies; omit for other subjects.]

## Early Life and Setting
[Substantive subject-specific sections; headings and length may vary.]

## Significance and Legacy
[Why this subject matters.]

## Related Articles
- [Deeper story](related-article.html) — What it expands.

## Related People
- [Associated person](related-person.html) — Their connection.

## References
1. Author, [Source title](https://example.org/), date.

## Further Reading
- [Specialist source](https://example.org/) — What readers will learn.
```

Use **one H1 matching `title`**, a **YAML `subtitle` displayed only in the hero**, **one explicit Overview**, and a **References** section for sourced work. Use numbered inline citations, e.g., `[1]` or `[1–3]`. Other sections are flexible; omit empty optional sections. Do not add an institutional byline, duplicate title, manual contents list, or automatic-style heading numbers. **Related Articles** develops events and ideas beyond the canonical survey; **Related People** connects associates and networks. **References** supports factual claims; **Further Reading** points to deeper external scholarship. Keep link lists in Markdown rather than duplicating them in YAML. Internal webpage URLs end in `.html`; directory landing pages use `/index.html`.

## 3. Publishing responsibilities

ChatGPT authors and checks the scholarship; MEPS and future SSR use this **same Markdown source** to validate structure and render HTML deterministically. Neither renderer adjudicates historical truth. Withhold and report genuinely noncompliant files while continuing to publish compliant articles. Empty review/edit attribution is **not** noncompliance. Fix source Markdown, not disposable generated HTML. A sitewide **Report a Page** link belongs in the shared footer or navigation, not in each article's YAML.
