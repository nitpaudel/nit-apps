# NitFit code map

NitFit is one web app. `build.py` joins the files below, in this order, into one script
(`nitfit/app.<hash>.js`) and one style file. They share one scope, so a name defined in a
later file replaces the same name in an earlier file.

| File | What it holds |
| --- | --- |
| `data.js` | Exercise library, plan days, muscle names |
| `bodymap.js` | The 3D body map on Progress |
| `coach.js` | Smart progression: next weight and reps |
| `core.js` | Saved events, state rebuild, app version |
| `ui.js` | App shell: tabs, sheets, number pad, settings, older pages |
| `dash4data.js`, `dash4.css` | Made by `dash4/build_dash4.py` (dashboard sample data). Do not edit by hand |
| `dash4.js`, `dash4p.js`, `dash4g.js` | Dashboard, Insights and Training score pages |
| `dash5.js`, `dash5.css` | Workout tab (day cards, Start, + sheet) |
| `iw.data.js`, `iw.howto.js` | Warm-up and cool-down moves, the how-to text for every exercise |
| `iw.js`, `iw.css` | The workout screen and everything inside it |
| `style.css` | Base look for the whole app |
| `sw.js` | Offline copy and updates (bump `CACHE` with `APP_VERSION` in `core.js`) |

## How `iw.js` is laid out
It grew release by release (15.0 to 15.19). Each release adds a block at the end that starts
with a `// ===== 15.x =====` header. A later block changes an earlier one in two ways:

1. It defines a function again (`function vIwRec()`); the last one wins.
2. It wraps one: `{ const _old = fn; fn = function () { ... _old.apply(this, arguments) ... }; }`.

So to find what really runs, search for the name from the bottom of the file up.

## Clean-up in 15.19.1 (20 Dec 2026)
Removed only code that nothing could run. Checked by parsing every file:

- 53 old copies of functions that a later copy always replaced (for example 5 old
  `vIwRec`, 6 old `iwStrength`, 5 old `iwChart`, 3 old `iwChipsMore`, the old `paintMini`,
  `padGrid`, `vLog`, `vExPage` in `ui.js`).
- 13 old `ACT.x = ...` button handlers that a later one replaced before the app started.
- 65 functions and constants that nothing used at all: the first dashboard (`vDash`,
  `d2chart`, `heroHtml`, `barChart` and helpers), old week charts, the old tutorial, the old
  dialog, old fix-row and range helpers, the old Records chart, the old workout loader.

Every name the app still uses was checked to exist once, the app was built, and each main
screen was opened in a browser at phone width.

## 15.20 (end of iw.js / iw.css)
- Music: chime uses the "ambient" sound mode and sleeps when no rest timer runs, so it never stops background music.
- Pause card arrow: `ACT.iwPzResume` only resumes (never toggles back to paused).
- Mini player: `pickLogi` wrapper remembers the open exercise per workout in localStorage (`nitfit:logi:<id>`).
- Records: `vIwRec` (class .r20), scrub bars `iwR20Chart` / `iwR20Pick` / `iwR20Glow`. Back swipe allowed on `iwrec` in dash4.js.
- History: month stacks like iPhone notifications, `iwNSPrep` / `nsToggle` / `iwStack` (.ns-g, .cl = folded).
- Notes: Apple Notes buttons, `ACT.ntUndo` / `ntShare` / `ntMore`.

## 15.21 (Dec 20)
- iw.js end block "15.21": SF-style icon set (sfS/sfF/SF) pushed into IWI, IWI2, IWI3, IWI19, IWNT, W5I, W7SF and ui.js I with Object.assign (IWI.check and W5I.tick kept for the draw-in animation). Source copy of the glyphs lives in this block only.
- Bottom workout bar: vLog wrapper swaps #clock for #iwclk with hundredths (rAF loop iwClk). Styles: .iw-bar.v8 in iw.css 15.21 block.
- Pause card: openSheet/closeSheet wrappers toggle body.pzgray (black and white behind the card); resume arrow colour from IWPZC by day (chest red, back blue, legs yellow) via --pzc.
- Records: vIwRec redefined (.r21): PR card with the date tile and "x weeks ago" only.
- "Best" -> "PR" in labels; History graph says "Estimated max", range tiles say "Top set".
- Dashboard: 15.19 shared day pick removed; dash4p.js tap-outside rule keeps each card's own pick. Workouts card picked day shows only minutes.
- Mini player: paintMini wrapper puts SF.flameF (warm-up) or SF.snow (cool-down) in #mini .m19-i.e (svg needs position:static because .m19-t svg is absolute and rotated).
- Muscle map (/home/claude/nitui/lib3.py, not in repo): glutes traced round, biceps bottom rounded, triceps front tail trimmed.
