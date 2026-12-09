# Quest audit — 8 December 2026

The original [completionist checklist](https://docs.google.com/spreadsheets/d/1krzh2ZERHbWEJMrW2QUAHh0Nwdi-Q1fc9u4KyO3NveM/edit) was read without editing it. All 480 quest rows are represented in `data/quest-audit.json`. `data/original-quests.json` preserves original metadata and spelling, including apparent typos; personal completion flags are omitted from the published snapshot. The existing imported checklist remains the source of progress, original comments and details. The audit is a separate sidecar joined by area and quest name, with source row IDs retained only for provenance and source-to-source relationships.

## Coverage and limits

| Evidence | Rows |
| --- | ---: |
| Original quest rows reviewed | 480 |
| Matching individual Xeno Series Wiki pages | 477 |
| Explicit story-point prerequisite on individual wiki page | 124 |
| Supplementary guide review checkpoint (not earliest unlock) | 314 |
| Unlock checkpoint unresolved | 42 |
| Sourced expiry condition | 129 |
| Mutually exclusive pairs | 25 |
| Rows matched to RPG Site sections | 428 |

These are coverage counts, **not 480 fully verified earliest-unlock dates**. Most individual wiki pages omit a story point, and some explicitly identify themselves as data stubs. A guide checkpoint indicates a useful time to revisit a quest, not necessarily when it first becomes acceptable. Missing expiry means **unknown**, not permanent availability. Story quests are included in the 480 rows; many unresolved checkpoints belong to those quests.

Xenoblade Wiki direct page requests were blocked. Its search-indexed Timed Quest and Mutually Exclusive Quest tables were inspected for relationships, exceptions and specific expiry cutoffs. Individual prerequisite fields were additionally read from Xeno Series Wiki. The app does not claim that all 480 quests were individually corroborated by both requested sources. Each row records the sources actually matched; absent fields remain unknown.

## Sources

- [RPG Site quest guide](https://www.rpgsite.net/feature/9776-xenoblade-chronicles-definitive-edition-quest-guide-where-to-find-all-quests-and-which-choices-to-make): ordered quest sections, choices, backtracking and cutoff warnings. Several sections explicitly group quests later for convenient completion. Sections are retained as context and never converted to exact unlock milestones.
- [Xenoblade Wiki: Timed Quest](https://xenoblade.fandom.com/wiki/Timed_Quest): named expiry conditions and exceptions, read through indexed results.
- [Xenoblade Wiki: Mutually Exclusive Quest](https://xenoblade.fandom.com/wiki/Mutually_Exclusive_Quest): all 25 pairs, including cross-area pairs and same-title variants distinguished by giver.
- [Xenoblade Wiki: Colony 9](https://xenoblade.fandom.com/wiki/Colony_9_Quests), [Tephra Cave](https://xenoblade.fandom.com/wiki/Tephra_Cave_Quests), [Alcamoth](https://xenoblade.fandom.com/wiki/Alcamoth_Quests), and [Fallen Arm](https://xenoblade.fandom.com/wiki/Fallen_Arm_Quests): indexed availability tables used to cross-check examples and guide limitations.
- [Xeno Series Wiki quest index](https://www.xenoserieswiki.org/wiki/Quest_(XC1)): individual quest links and structured prerequisites. Each matched quest links directly to its own source page. Descriptive source metadata is attributed to Xeno Series Wiki contributors under its [CC BY-SA terms](https://www.xenoserieswiki.org/wiki/Xeno_Series_Wiki:Copyrights), and Xenoblade Wiki contributors under [CC BY-SA](https://www.fandom.com/licensing). The audit transforms and combines those factual fields; source text is not a new original guide.
- [Shaun Inman's quest trigger checklist](https://shauninman.com/utils/xenoblade/): supplementary per-quest review checkpoints, explicitly labeled as guide checkpoints.

## Behavior

Chapter is now a saved bookmark only. No availability decision uses region order, quest location or guessed chapter numbers. Confirm independent story checkpoints in **Story checkpoints & backtracking**; descriptions are behind an explicit story-details disclosure. Check each applicable event independently. Confirming one event does not silently assume optional events, equivalent-looking descriptions or expiry conditions occurred.

A reached checkpoint creates a **check requirements** candidate. Tracked completed/accepted quest prerequisites can still block it. Affinity, NPC links, route choices, inventory, party leader and other conditions need in-game confirmation. The app labels an objective **Available (confirmed by you)** only after that confirmation. A guide checkpoint never becomes a claim of earliest acceptance.

**Newly available** spans all areas and shows newly eligible review candidates until **Mark current unlocks reviewed** is pressed. It includes changes caused by tracked prerequisites and manual confirmation. It is not an automatic game-state detector. Unknown timing stays in the main quest list. Search and original imported details may contain spoilers; the compact audit labels contain no story event names.

Completing a verified exclusive partner derives an alternative status without rewriting the other item's saved status. Undo or restoring the partner reverses that result. Contradictory existing completions remain stored and are labeled for review. Reported expiry checkpoints add warnings; they never automatically mark progress missed or delete objectives. Source discrepancies remain explicit and use conservative warnings rather than inventing a single definitive cutoff.

`xeno-tracker-v1` is unchanged. Saves and exports retain unknown top-level properties and item fields. Existing IDs, completion flags, history, pins and exclusions are retained. An explicit replacement spreadsheet import still replaces checklist progress as before, after its existing confirmation.

## Validation

Run `npm ci && npm test`. Tests cover all 480 source identities, all 25 symmetric exclusive pairs, backtracking, unknown timing, prerequisites, expiry warnings, cross-area new views, review acknowledgement, v1 storage compatibility, unknown fields, title/checkbox separation and persistent undo. Automated DOM tests use a synthetic v1 save; they do not access or change the user's actual browser storage. Offline assets include the audit sidecar and availability engine. Real iPhone rendering is not covered by the automated checks.

## Version 5.1 usability update

Quick progress setup asks up to three relevant checkpoint questions per check-in. Answers are Yes, Not yet, Unsure, or left unanswered. Only Yes confirms an event. Story unlock checkpoints and cutoffs/optional events are reviewed separately; no answer implies an earlier or optional event. Descriptions stay behind a story-details disclosure. The advanced checklist remains available for corrections and full review.

**Before moving on** reviews unfinished quests by a cutoff you select. Cutoffs are numbered until you reveal the condition. It bypasses the ordinary availability filter so a pending prerequisite cannot hide a deadline. Unverified deadlines and source disagreements remain labeled. Completed quests, manual exclusions and completed alternatives are omitted. Choosing a cutoff is a local view choice, not a claim that the event has happened.

**Prerequisite chain** shows only individually linked acceptance and completion requirements from the existing audit. It distinguishes met requirements, unfinished requirements, and references missing from an imported checklist. Cycles are guarded. Tapping a quest opens its original entry regardless of filters; Back restores the prior category, area, search, availability filter, completion filter and scroll position. Branching routes and unlinked conditions remain explicitly unresolved in the evidence/original requirements. No new quest timing facts were inferred or added by this UI update.

Version 5.3 keeps each quick-checkpoint description and its answer control inside the same disclosure, so answering always has the event description in view.

## Version 5.4 simplification

The three-question editor is replaced by one searchable **Update story progress** list. Existing checkpoint confirmations and saved answers are retained. The removed question interface no longer competes with an advanced editor.

Quest givers are read from imported fields and shown in the closed quest summary. Expanded cards put original giver, time/location, requirements and objectives before tracking actions, prerequisite links and source evidence. Unknown original fields remain present. Sorting is display-only; imported item details are never rewritten. Routine setup status is removed from summaries while expiry, conflict, alternative and user-confirmed availability notices remain.

Chapter and availability controls move into More filters; active optional filters are labeled. Manual missed/exclusion controls are under More actions. Immediate prerequisites are displayed with plain status labels; deeper chains open separately. No quest timing or completion data changes in this release.

## Heart-to-Heart affinity repair — 9 December 2026

All 63 original Heart-to-Hearts rows have no readable text value in column E (Affinity), as checked using native Sheet cell values, formatting and notes. The existing text-based import skips those empty values. No relationship level was inferred from row color, location, completion state or chapter.

The source-linked `data/heart-to-hearts.json` supplements missing requirements, matched against the original title and character pair. Every one of the 63 titles and character pairs matched [RPG Site's Heart-to-Heart guide](https://www.rpgsite.net/feature/9773-xenoblade-chronicles-definitive-edition-heart-to-heart-locations-answers-guide). Only affinity labels are copied from that guide; dialogue answers and story details are omitted. Original Sheet completion flags are not included in the published supplemental data.

Required affinity appears in the closed card and at the beginning of expanded details. It means the relationship between the participating characters, not area reputation; original story prerequisites still apply. Explicit imported affinity fields take precedence. A missing title or conflicting character pair remains Unknown rather than being matched by area. The sidecar works with existing saves, so no replacement import is necessary. Imported IDs, completion, custom fields and original details remain unchanged.

## Heart-to-Heart location, time and answer help — version 5.6

All 63 entries include landmark references from their individual Xeno Series Wiki pages. Compact navigation notes supplement 27 entries using RPG Site's directions; the original imported Location and Prerequisites fields are retained separately. Some sources use different nearby landmark names; supplemental notes preserve that distinction.

Six night-only requirements were independently matched between RPG Site and each page's Restrictions field. For other entries the UI says no time restriction is listed, rather than treating missing guide information as a verified anytime unlock. No hours or story unlocks are inferred.

For all 63 conversations, RPG Site's two recommended choices were matched to individual dialogue branches on Xeno Series Wiki. Each choice was converted to 1 (top) or 2 (bottom), and the second choice was checked to belong to the branch selected by the first. Published data includes numeric recommendations, source URLs, factual location names and concise navigation notes; it omits dialogue scripts and answer text. The recommendation assumes the source's standard conversation and first choice. If the in-game prompt differs, the linked dialogue reference should be checked.

Answer help is collapsed by default and is not included in compact summaries. It opens only on request; completing or pinning an entry does not reveal it. Existing imported values, completion flags, IDs, source metadata and custom fields are not rewritten.

## Version 5.7 appearance preference

A header selector supports System, Light and Dark. Explicit modes override device appearance; System responds to appearance changes. Theme is stored alongside the existing `xeno-tracker-v1` data and included in exports, without rewriting imported items. The theme helper loads before styles and is cached for offline use. It also works before importing a checklist.
