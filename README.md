# Xenoblade Tracker

A mobile checklist using the original imported spreadsheet and local device progress.

Version 5.10 adds an illustrated overall progress banner and bottom navigation. Use More for the full category list, the sliders beside search for filters, and the gear for theme, Undo, backups and the guide.

Version 5.7 adds a header theme selector: System, Light and Dark. The preference is remembered on this device, works before import, and is included in progress backups.

Version 5.6 adds Heart-to-Heart landmark guidance, verified night-only labels and optional answer help. Reveal recommended answers shows top/bottom option numbers; dialogue text is not reproduced. All existing imported progress remains compatible.

Version 5.5 displays required relationship affinity beneath every Heart-to-Heart title. Missing import values are supplemented from a source-linked table without changing saved checklist items.

Version 5.4 simplifies quest cards: the giver appears beneath the title, original quest details come first, and tracking tools stay below. **Update story progress** is one searchable event list. Chapter bookmarks and availability filters are under **More filters**. The in-app guide describes the current controls.

Use **Before moving on** for cutoff review, **Newly available** for return visits, and prerequisite links to open blocking quests. Chapter is a bookmark; it does not determine availability. Unknown timing remains explicit.

See [audit methodology, coverage and limitations](docs/AUDIT.md). The [live tracker](https://pravityo.github.io/xeno-tracker/) retains the `xeno-tracker-v1` storage key. Export a backup from Settings & backup when needed.

Development: `npm ci && npm test`. No build step is required. Serve this directory as a static site.
