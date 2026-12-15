# Cloud development handoff

## Repository and baseline

- Repository: https://github.com/pravityo/xeno-tracker
- App: https://pravityo.github.io/xeno-tracker/
- Branch: main
- App version at handoff: 5.7
- Last app change: `73d14b4` (persistent System / Light / Dark theme selector).
- The 26 tests and GitHub Pages deployment passed for that app change. Actual iPhone rendering has not been independently tested.
- No feature implementation is currently unfinished. Cloud setup is the current task; do not invent additional app work.

## Cloud setup

Use the GitHub repository, not the original laptop directory. A recent Node.js LTS runtime (Node 22 is used in CI) and npm are sufficient for automated checks.

```sh
npm ci --ignore-scripts
npm test
```

There is no build process, backend, database or required application secret. The app is a static website. To preview it:

```sh
python3 -m http.server 8000 --bind 0.0.0.0
```

Use the cloud environment's browser/preview capability when available. Package installation needs access to the npm registry; GitHub and public guide access are useful when doing repository or data research. Use the user's connected GitHub account for publishing instead of storing credentials in this repository.

## Files

- `index.html`: interface, import/export, checklist actions and in-app guide.
- `availability.js`: sourced checkpoint, prerequisite, deadline and exclusivity logic.
- `quest-audit.js` and `data/quest-audit.json`: quest metadata, evidence and explicitly unknown fields.
- `data/original-quests.json`: original quest metadata snapshot; source completion flags omitted.
- `heart-to-hearts.js` and `data/heart-to-hearts.json`: 63 sourced affinity requirements, locations, six night restrictions, navigation notes and verified numeric answer sequences.
- `theme.js`: saved appearance preference, sharing the existing progress envelope.
- `sw.js`: offline cache and update behavior.
- `tests/`: automated behavior and compatibility checks.
- `docs/AUDIT.md`: detailed provenance, data limits and release history.

## Product context

The tracker is a playing companion for Xenoblade Chronicles: Definitive Edition. It imports a user-owned checklist, keeps completion on the device, supports pins, deadlines, backtracking, prerequisite navigation, backups and an in-app guide. The user prefers a compact, straightforward mobile interface with essential NPC/quest details visible before technical tracking information. Story descriptions and answer help are opt-in.

The original checklist is https://docs.google.com/spreadsheets/d/1krzh2ZERHbWEJMrW2QUAHh0Nwdi-Q1fc9u4KyO3NveM/edit . It must remain unmodified. The initial audit used RPG Site, indexed Xenoblade Wiki tables, individual Xeno Series Wiki pages and a supplementary trigger guide. Read the audit document before interpreting confidence or coverage counts. Do not label all quests as fully verified earliest unlocks.

The laptop's temporary downloads and research scripts are not required to run the app and are not part of the cloud checkout. Published facts and source references are in the repository. Obtain fresh public source evidence if further research is needed.

## What transfers

GitHub contains the code, tests, documentation and this handoff. A new cloud chat can read these to continue development without the laptop. This document is a project summary, not a transfer of the complete chat transcript. Checklist completion stored in the user's browser is separate from the development environment and must not be migrated as part of cloud setup.
