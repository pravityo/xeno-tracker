# Xenoblade Tracker development

Read README.md, docs/AUDIT.md and docs/CLOUD_HANDOFF.md before changing behavior or quest data.

## Preserve progress and source data

- Keep the localStorage key `xeno-tracker-v1`. Preserve existing imported item IDs, completion, history, pins, exclusions, preferences, custom fields and unknown metadata.
- Imported checklists are the source of user progress. Supplemental quest and Heart-to-Heart data must not overwrite imported items. No automatic replacement import, reset or destructive storage migration.
- The original Google Sheet is read-only. Do not upload browser progress to this public repository.
- Never infer quest availability or expiry from region, location order or chapter. Unknown information stays explicit. Guide review checkpoints are not necessarily earliest unlocks.
- Keep exclusive relationships reversible. Source discrepancies must stay visible; never automatically mark an item missed.

## Interface expectations

- Optimize for compact mobile use while playing. Show useful facts first; keep tracking and source details below.
- Only the completion checkbox changes completion. Titles expand details.
- Quest givers appear in closed quest summaries. Expanded cards put original location, requirements and objectives before tracking tools.
- Keep one searchable story-event editor. Do not restore the confusing three-question/advanced-editor split. Chapter is only a bookmark.
- Heart-to-Heart affinity is relationship affinity, not area reputation. Preserve source matching by title and character pair. Recommended answers remain hidden until requested; publish verified top/bottom numbers rather than reproducing dialogue.
- Keep story spoilers out of progress updates and release summaries. Do not expand spoiler disclosures automatically.

## Checks and release

- Install: `npm ci --ignore-scripts`. Test: `npm test`. No build step.
- For browser previews, serve the repo root with `python3 -m http.server 8000 --bind 0.0.0.0`. Use synthetic progress in an isolated origin, never overwrite real browser storage to test.
- New or changed runtime assets must work with the existing service worker. Update cache versions and versioned asset URLs as needed to prevent mixing old logic with new HTML.
- Verify GitHub checks and Pages deployment after publishing. Do not claim real iPhone rendering was tested unless it was.
- Routine documentation-only changes do not need a new app version or a repeated full test run.
