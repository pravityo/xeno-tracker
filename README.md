# Xenoblade Tracker

A mobile checklist using the original imported spreadsheet and local device progress.

Version 5.2 includes an in-app **Guide · how to use this checklist**, available above the list and before import. It explains sections, filters, labels, a playing routine, prerequisite navigation, progress and backups.

Version 5.1 adds a guided three-question progress check, a **Before moving on** cutoff review, and linked prerequisite chains with return navigation. It also includes a source-linked quest audit and cross-area **Newly available** review. Open **Progress setup & backtracking** to confirm progress. Chapter is a bookmark; it does not determine availability. Unknown timing is explicit, and other prerequisites still need checking in-game.

See [audit methodology, coverage and limitations](docs/AUDIT.md). The [live tracker](https://pravityo.github.io/xeno-tracker/) retains the `xeno-tracker-v1` storage key. Export a backup from Settings & backup when needed.

Development: `npm ci && npm test`. No build step is required. Serve this directory as a static site.
