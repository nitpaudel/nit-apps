# NitFit audit handover

## Request and boundaries
The requested audit was to find and fix confirmed bugs and improve performance without changing the UI or unrelated features. The user then asked to stop project work and leave handover notes. The audit is unfinished; do not resume it unless asked.

Preserve the bottom navigation, score rules, ring animation, event history, demo-data safety check, build guards, and token privacy. Do not touch `daily/` or `settle/`. Never request or write Nit’s GitHub token. Do not commit or push unless asked.

## Repositories and status
- App/source repository: `nit-apps/` (`https://github.com/nitpaudel/nit-apps`), branch `main`.
- Separate backup/data repository: `NITFIT/` (`nitfit-data`).
- At handoff, `nit-apps` was clean and up to date with `origin/main`, at `c4fc874` (`NitFit 13.6: drop the permanent will-change that pinned a graphics layer for every ring on screen, halve the scroll blur radius and remove saturate, and make the scroll handler do nothing unless the state actually changed`).
- No bug fixes, commits, pushes, or pull requests were made. `NITFIT/` was not changed.
- A temporary exercise-list UI edit was reverted; `nit-apps/nitfit-src/ui.js` and `nit-apps/nitfit-src/style.css` matched their committed versions at handoff.

## Work and verification so far
Read parts of `nit-apps/nitfit-src/ui.js`, `core.js`, `sw.js`, `coach.js`, `bodymap.js`, and `style.css`. The generated `nit-apps/nitfit/index.html` was not changed.

Preview publishing failed with:

`ERROR: nit-apps could not be published to its preview: nitfit-src/assets/body-v4/back.bin: .bin files can't be published.`

Those `.bin` files are required by the body map and are fetched from `nit-apps/nitfit-src/ui.js`; do not remove or rename them to bypass publishing.

No JavaScript syntax check, app build, or device test was run. There is no automated test suite; `nit-apps/nitfit-src/tests/` contains `icons.py`.

## Suggested continuation, if authorized
1. Inspect `dayRatingCalc()` in `nit-apps/nitfit-src/ui.js`. It appears to repeatedly scan finished sessions and past sets for each day, while the score calendar can inspect up to 120 months. Confirm whether this is actually costly before changing it.
2. Review `weekStatsCalc()` and `weekRecords()` for repeated history scans. Any optimization must preserve exact results and refresh correctly after saved events, imports, and sync.
3. Continue auditing for confirmed bugs, keeping changes minimal and the UI and protected rules unchanged.
4. Build with `python3 build.py . ../nitfit` from inside `nit-apps/nitfit-src/`, or from the repository root with `python3 nitfit-src/build.py nitfit-src nitfit`.
5. If possible, run `node --check nitfit-src/ui.js` and test the iPhone 13 standalone PWA. Preview publishing needs a safe, supported way to handle the required `.bin` assets; do not work around the restriction by breaking the body map.
