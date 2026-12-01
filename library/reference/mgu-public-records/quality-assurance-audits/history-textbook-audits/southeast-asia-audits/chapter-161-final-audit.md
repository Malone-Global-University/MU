# Chapter 161 — Final Editorial and Quality-Control Audit

**Canonical HTML:** `chapter-161-cambodian-independence-and-sihanouks-cambodia.html`  
**Canonical audit:** `chapter-161-final-audit.md`  
**Textbook:** *Southeast Asian History: Crossroads of the Indian and Pacific Oceans*  
**Placement:** Volume VIII, Part XXV, *Cambodia, Laos, Vietnam, and the Cold War*  
**Audit date:** 30 November 2026 (America/Los_Angeles)  
**Disposition:** Consolidated editorial revision complete; the canonical HTML was structurally and visually tested subject to caveats documented below.

## 1. Scope and provenance

This final revision uses Claude's supplied complete HTML draft, uploaded as `Pasted text(20261201-071549).txt`, and preserves the established Chapter 1 CSS, sidebar, sidebar scroll-highlighting script, five divisions, twenty sections, ten assigned instructional features, five integrated conceptual figures, and full opening and review apparatus. The editorial changes were made directly to the uploaded chapter, not by redrafting the entire manuscript from scratch.

The governing question remains Cambodia's independence from France, the formation and operation of the Sangkum political system, rural and cultural change, neutralist diplomacy, domestic political opposition, and the mounting pressures of the Indochina conflicts through 1965. Later Cambodian war and Khmer Rouge history are treated only as boundary-setting references.

## 2. Final production measurements

| Measure | Final result |
|---|---:|
| Rendered words, including sidebar, front/back matter and instructional features | 27,546 |
| Direct narrative words, numbered sections only | 16,776 |
| Shortest numbered narrative | 759 words |
| Longest numbered narrative | 968 words |
| Divisions | 5 |
| Numbered sections | 20 |
| Required feature boxes | 10 |
| Integrated figures | 5 |
| Chapter Opening paragraphs | 7 |
| Chapter Summary paragraphs | 10 |
| Chapter Reflection paragraphs | 3 |
| HTML IDs / distinct IDs | 59 / 59 |
| Internal navigation links / unresolved | 54 / 0 |
| File size | 239,997 bytes |
| HTML SHA-256 | `166ec01cc2b3faa46f94e8feead993be87349d3d30b0f754f934f66444d7a723` |

**Word-count disposition:** The final HTML exceeds the preferred 21,000–24,000 rendered-word band, primarily because the chapter carries substantial narrative together with the full instructional apparatus, navigation text, diagrams, and repeated review vocabulary. No padded material was deliberately introduced merely to force a numerical target. Each of the 20 narratives independently satisfies the 750–1,050-word target. This is a documented editorial exception, not a claim that the preferred range was met.

### Direct narrative words by section

| Section | Words |
|---|---:|
| 161.1 | 925 |
| 161.2 | 759 |
| 161.3 | 968 |
| 161.4 | 808 |
| 161.5 | 909 |
| 161.6 | 773 |
| 161.7 | 794 |
| 161.8 | 809 |
| 161.9 | 945 |
| 161.10 | 860 |
| 161.11 | 800 |
| 161.12 | 836 |
| 161.13 | 794 |
| 161.14 | 786 |
| 161.15 | 799 |
| 161.16 | 839 |
| 161.17 | 929 |
| 161.18 | 761 |
| 161.19 | 879 |
| 161.20 | 803 |

## 3. Factual corrections and documentary verification

1. **Sisowath Yuthevong and the Democratic Party (161.2).** Corrected the unsupported January 1947 date to July 1947 following David Chandler's account; removed the unsubstantiated suggestion of political poisoning. Published accounts are not wholly uniform on the exact month (some give April). The substantial historical point is his death in 1947 following illness, rather than a proven assassination. The final text follows Chandler and does not present rumor as fact.
2. **Geneva, July 1954 (161.5 and Primary Source Window).** Distinguished two separate Royal Government of Cambodia declarations of 21 July: the declaration referenced to **Article 3** (document **IC/44 Rev. 1**) on integration and participation in secret-ballot elections, and the declaration referenced to **Articles 4 and 5** (**IC/46 Rev. 2**) on aggression, alliances, foreign bases, peaceful settlement and conditional defensive aid. The **Final Declaration** itself refers to elections during **1955**. Replaced the previous composite paraphrase with a carefully attributed, explicitly non-verbatim paraphrase of IC/46 Rev. 2 and companion-document analysis.
3. **1955 National Assembly election (161.7).** Replaced an imprecise vote-share summary with the commonly tabulated official returns: approximately **82.7%** for Sangkum and **91 of 91 seats**, while emphasizing evidence of harassment and unequal competition. Official totals are not treated as reliable measures of how a fully open election would have turned out. Contemporary U.S. diplomatic reporting independently described the campaign as less than free.
4. **The 1960 head-of-state settlement (161.8).** Distinguished King Norodom Suramarit's death (3 April), the interim Regency Council, constitutional changes, the 5 June referendum, and Sihanouk's assumption of the head-of-state office on 20 June. Avoided implying he had resumed the kingship.
5. **Economic reorganization and aid (161.10, 161.15, 161.19 and chronology).** Distinguished the termination of U.S. aid on **20 November 1963**, the 1963 nationalization and foreign-trade decisions, and financial-sector implementation continuing into **1964**. The revision does not conflate announcing a policy with fully operationalizing it.
6. **Separate diplomatic relationships (161.15, 161.19 and chronology).** Clarified Cambodia's break with **South Vietnam in August 1963**, separate from its termination of U.S. aid in November 1963 and its diplomatic break with the **United States on 3 May 1965**. These were different bilateral relationships and decisions.
7. **Dap Chhuon and the 1959 plot (161.16).** Clarified contemporary reporting of the February operation, his attempt to escape, capture on **3 March**, and subsequent death. Distinguished documented activities and contacts from allegations of foreign operational control, and did not present a definitive description of the manner of death where accounts diverge.
8. **Cambodian communist organization (161.17).** Distinguished the legal Pracheachon from clandestine party networks; identified the secret gathering from **30 September to 2 October 1960**, Tou Samouth's disappearance in **1962**, and Saloth Sar's leadership transition in **February 1963**, with explicit caution about retrospective naming and disputed events.
9. **Chantrea frontier incident (161.19).** Identified **Chantrea (Chantréa), Svay Rieng Province, 19 March 1964**; distinguished the documented crossing by South Vietnamese troops accompanied by U.S. advisers from disputed accounts of responsibility, casualties and intent.
10. **Targeted analytical development (161.7, 161.12–161.14, 161.20).** Added focused treatment of election evidence, provincial differences in the experience of authority, security challenges of colonial frontiers, Bandung diplomacy, and the coexistence of postcolonial achievement and constraint. Preserved substantive rural-society and cultural sections rather than imposing an unnecessary new writing cycle.

## 4. Final structural and technical inspection

- Parsed the standalone HTML using BeautifulSoup and lxml. **No HTML parser errors were reported.**
- All 20 named narrative section anchors (`s161-1` through `s161-20`) exist and are unique.
- All **59 IDs are unique**; all **54 fragment links resolve** to an existing ID.
- Verified exactly five division banners, ten feature boxes, five figures, and the inherited sidebar script.
- Responsive repair: chronology tables are wrapped in accessible horizontal-scroll regions (`.mgu-table-scroll`); the existing figure-table wrappers remain intact. Wide tables scroll *inside the page* rather than widening the entire document.
- Rendered the HTML in headless Chromium with viewports of **1440 × 900**, **768 × 1024**, **390 × 844**, and **320 × 720**. At each viewport the document scroll width equaled the viewport width; **no horizontal document overflow** and **no browser JavaScript page errors** were detected.
- Reviewed generated desktop/mobile opening, Geneva-area, and summary screenshots. The Chapter 1 visual architecture is retained, including sidebar styling on desktop, navigation collapse on small screens, and responsive figures.
- The source remains self-contained, with no external network dependencies added by this revision.

**Browser-test qualification:** Chromium testing used the exact standalone HTML via in-memory page rendering because local `file://` browsing was denied in the test environment. This checks layout and client JavaScript but is not a test of a future production website, external web-server configuration, or sitewide navigation integration.

## 5. Historical verification sources

These sources support the targeted factual corrections. Dates refer to the historical documents discussed, not the contemporary web crawl date. This list is part of the audit record, rather than student-facing HTML citation markup.

1. U.S. Department of State, *Foreign Relations of the United States* (FRUS), 1952–1954, vol. XVI, **Cambodian declaration referenced to Article 3**, 21 July 1954 (IC/44 Rev. 1): https://history.state.gov/historicaldocuments/frus1952-54v16/d1040
2. FRUS, same volume, **Cambodian declaration referenced to Articles 4 and 5**, 21 July 1954 (IC/46 Rev. 2): https://history.state.gov/historicaldocuments/frus1952-54v16/d1042
3. FRUS, **Final Declaration of the Geneva Conference**, 21 July 1954 (including provision on 1955 elections): https://history.state.gov/historicaldocuments/frus1952-54v16/d1038
4. FRUS, 1955–1957, vol. XXI, **U.S. Embassy analysis of Cambodia's September 1955 election**, describing Sangkum's total seat victory and campaign coercion: https://history.state.gov/historicaldocuments/frus1955-57v21/d218
5. David P. Chandler, *A History of Cambodia*, discussion of the Democratic Party and Prince Yuthevong's 1947 death: https://djvu.online/file/4gJTgZq1Tw6cs
6. FRUS, 1958–1960, vol. XVI, **June 1960 head-of-state and Regency Council summary**: https://history.state.gov/historicaldocuments/frus1958-60v16/d137
7. FRUS, 1958–1960, vol. XVI, **editorial chronology of Dap Chhuon and the 1959 coup attempt**: https://history.state.gov/historicaldocuments/frus1958-60v16/d97
8. FRUS, 1961–1963, vol. XXIII, **termination of American aid, 20 November 1963**: https://history.state.gov/historicaldocuments/frus1961-63v23/d117
9. FRUS, 1961–1963, vol. XXIII, **economic and diplomatic aftermath, December 1963**: https://history.state.gov/historicaldocuments/frus1961-63v23/d139
10. International Monetary Fund, *Cambodia: Selected Issues and Statistical Appendix* (2003), historical discussion of the 1963 economic intervention: https://www.elibrary.imf.org/view/journals/002/2003/059/article-A004-en.xml
11. U.S. Department of State, *Guide to U.S. History of Recognition, Diplomatic and Consular Relations—Cambodia*, recording the 3 May 1965 rupture: https://history.state.gov/countries/cambodia
12. U.S. Army historical study, *The United States Army in Vietnam: Advice and Support*, discussion of Cambodia–South Vietnam relations in August 1963 (used for date only; verify in additional bilateral records for a future source-critical edition).
13. Extraordinary Chambers in the Courts of Cambodia (ECCC), **Historical Context: Who Were the Khmer Rouge?**, 1960–1963 organizational and leadership chronology: https://timeline.eccc.gov.kh/en/section/who-were-the-khmer-rouge
14. FRUS, 1964–1968, **Chantrea incident and U.S./South Vietnamese presence, 19 March 1964**: https://history.state.gov/historicaldocuments/frus1964-68v01/d103
15. FRUS, 1964–1968, vol. XXVII, **U.S. investigation of Chantrea**, 21 March 1964: https://history.state.gov/historicaldocuments/frus1964-68v27/d120

## 6. Editorial limits and release disposition

The historical verification was prioritized for the publication-critical claims identified in the draft audit; it is not an exhaustive independent source note for every general claim across 27,000+ words. Contemporary official records, especially U.S. diplomatic material, carry institutional perspectives and should not be treated as a neutral substitute for Cambodian testimony. The figures are accessible conceptual instructional diagrams and comparison tables, **not cartographically surveyed historical maps**. A map-intensive illustrated edition could later add sourced geography without reopening this first-edition chapter's narrative.

**Final disposition:** The consolidated manuscript revision is complete. All five divisions, twenty developed sections, ten pedagogical features, five integrated figures, and back matter are retained. The historical inaccuracies flagged in the draft-stage audit have been corrected or qualified, technical checks passed, and the separate archival audit is delivered in tandem with the canonical HTML. The documented over-target rendered length and schematic-figure limitation are editorial exceptions, not unreported failures.
