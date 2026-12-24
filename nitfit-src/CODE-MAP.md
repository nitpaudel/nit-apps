# NitFit code map

NitFit is one web app. `build.py` joins the files below, in this order, into one script
(`nitfit/app.<hash>.js`) and one style file. They share one scope, so a name defined in a
later file replaces the same name in an earlier file.

Build: `cd nitfit-src && python3 tools/home-builder/build_dash4.py && python3 build.py . ../nitfit`

## Folders (15.22)

```
nitfit-src/
  build.py              joins everything into nitfit/ (also bans em dashes and other app names)
  index.tpl.html        the page shell
  sw.js                 offline copy; bump CACHE together with APP_VERSION in app/core.js
  manifest.webmanifest  home screen app settings
  handover.md           text shown in Settings > Handover
  CODE-MAP.md           this file
  app/                  the base every screen uses
    data.js             exercise library, the six plan days, muscle names
    bodymap.js          the 3D body map
    coach.js            next weight and reps
    core.js             saved events, rebuild of state S, app version
    ui.js               tabs, sheets, number pad, settings, sample weeks (demoFill)
    style.css           base look
  home/                 the Home tab and its inside pages
    dash4data.js        made by tools/home-builder (page shells, steps and weigh-in samples). Do not edit by hand
    dash4.css           made by tools/home-builder too
    dash4.js            Home cards, inside pages (D W M 6M Y), Training score, Weigh-in
    dash4p.js           card order, Customize Dashboard, Settings pages
    dash4g.js           Google Fit / Fitbit bridge
    dash5.js, dash5.css Workout tab day cards, Start, + sheet, Progress tab, 3-2-1 beeps
    live.js             15.22: every Home number read from the workout log (see below)
  workout/              the workout screen
    iw.data.js          muscles each exercise hits (FOCUS) and tags
    iw.howto.js         how-to text for every exercise
    iw.js, iw.css       the workout screen and everything inside it
  tools/                scripts that make files; the app never loads them
    home-builder/       build_dash4.py + emit.py (make home/dash4data.js, home/dash4.css), make_imgs.py, orig/
    progress-pictures/  make_w5.py (Progress tab muscle pictures)
    tests/icons.py      app icons
  assets/               pictures copied into nitfit/ as they are
  fonts/                the two fonts, put inside the style file
```

## How the Home tab gets its numbers (15.22, `home/live.js`)
Before 15.22 Home drew a sample world frozen on 12 Dec with old day names. Now:

1. `lvSync()` runs before Home or any inside page draws, and again only when the log changes.
2. It reads `S.sets` and `S.sessions` (the same log the Workout tab writes) and fills, per day,
   `N4DAY[d]` = sets `s`, sets per exercise `x`, day kind `t` (c chest, b back, l legs), name `n`,
   start hour `h`, minutes `m`, and score `f` = sets done / sets planned (same maths as the
   workout ring). Steps, distance and kcal stay from the sample day.
3. It rebuilds `N4XH` (sets by exercise name) and `N4XMUS` (muscles per exercise, from FOCUS), so
   every muscle card in Customize Dashboard counts real sets (main muscle 1, helper muscle half).
4. It rebuilds the D W M 6M Y data of the Sets, Exercises and Workouts pages, one page per muscle
   (`n4m_<muscle>`), and Scale weight. Under each graph is the list of what was done in that range;
   a workout row opens its summary.
5. 15.27: only with ?demo=1 does `demoFill()` in app/ui.js put sample weeks of his real plan into S
   (nothing saved), so Home looks lived in. The first real workout switches it all to his own log.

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

## 15.22 (Dec 20)
- Folders as above. Removed: `iw.head.js` (never loaded), two one-off picture scripts, the whole
  Plates sheet (`ACT.iwPlates`, `iwPlatesFor`, `iwBar3d`, `iwPlateSvg`, `.pl-*`, `.pl2-*`, `.pl3*`
  styles), 13 old button handlers a later one replaced, the older `iwStack` and two older
  `vIwRec`, and 9 helpers nothing used. Tap-to-load plates on the weight pad stays.
- workout/iw.js end blocks "15.22": day page `vPreview` (class .dp), mid-height sheets (IWMID),
  Notes bar, Records sheet `ACT.iwRec`, Settings `IWSET22`, strength graph PR dot / average dot /
  centred date (`iwStrGeo`), the workout summary `vWSum` (kind "wsum", opens after End Workout
  and from any workout row), new warm-up and cool-down figures in `IWFIGS`.
- home/dash5.js: `cdTone()` 3-2-1 beeps; one tap on the open day card opens the day page.
- build.py: a font path that already exists is not joined to the folder again (this broke the
  GitHub check). `.github/workflows/nitfit-build.yml` now only checks the build, it commits nothing.

## 15.23 (21 Dec 2026)
- End-of-workout card: `vWSum` in workout/iw.js (Apple-style hero, four numbers, X closes; `.w23*` in iw.css). Shows only after End Workout (`finishNow` wrapper).
- Workout rows on the Sets / Workouts pages open their own page: `vWLog` + `ACT.wlogOpen` (workout/iw.js, `.wl*` styles); home/live.js rows use `wlogOpen`.
- Records / Last Time / Swap / Notes sheets: `#sheet.mid` is 75% tall; with the keyboard up it shrinks to fit (visualViewport `fit` in iw.js).
- History month stacks: `iwNSPrep`, `nsToggle`, `iwStack` (folded slivers, bottom tuck, top fade).
- Test switch: `?demo=1` shows the sample weeks even when real workouts exist (home/live.js).

## 15.26 (21 Dec 2026)
- Warm-up and cool-down: A and B days have their own four moves (`IWPH.w.list.chestB` etc.); `iwPhList` picks by day key.
  Header figure per day from `IWHDF` (never the runner). Figures: `IWICO`/`IWICV`/`IWICN` in iw.js (Gemini set; my
  redraws kept only for dead hang, glute bridge, band dislocate, neck side stretch).
- Mini player on warm-up/cool-down: "Move n of 4", real progress ring, white figure on a day-colour tile.
- End card (`vWSum`, last copy at the end of iw.js, CSS `.w26`): picture on top, one glass card with everything, share button
  (`ACT.wsShare`). `ACT.finish` and `ACT.finishDone` never throw a workout away any more, so the card always shows.
- Trump Card row in the three-line menu (`ACT.iwTrump`, does nothing yet).
- Notes and other 75% sheets: with the keyboard up the top edge stays put (height = 75% minus the keyboard).
- Workout tab: the first card is always today (`w7days`). Day page (`vPreview`): neutral colours, sets only, sticky Start.
- Training score: `r.f` capped at 0.95 in live.js until the real algorithm; `n4dial` draws a full ring as one circle.
- Ring calendar: thinner rings (`n4dial(36, 6 ...)`), no rings on future days.
- Strength graph: always about 90 days; sample history fills the weeks before his first logged workout of that exercise.

## 15.27 (21 Dec 2026): a plain app with zero data
- `NF_DEMO` (app/ui.js) is true only with `?demo=1` in the address. Without it nothing fake is shown: no sample weeks
  (`demoFill`), no sample weigh-ins (`N4WT`, `lvWeighFill`), steps, distance, elevation, calories or sleep (0 unless Fitbit
  synced that day), no measurement values, no made-up exercise history (`iwLong` returns nothing, `iwHistAll` reads only
  his log). The zero block sits at the end of home/live.js and workout/iw.js.
- Weigh-in card dots (`lvCal35`) and the Insights page cards are drawn from the real log now (the builder baked samples in).
- Strength graph with no real workouts: numbers 0, graph shows only its date axis (`.iw-str.st0`).
- The old "Demo data" localStorage switch is gone. `?dev` opens the app in a browser with zero data; `?dev&demo=1` shows the samples.

## 15.28 (21 Dec 2026): one-time fresh start on his phone
- `nfFreshStart()` in app/core.js runs once (IndexedDB kv flag `wipe1528`) before the log loads: removes the GitHub key and
  sync notes first (nothing uploads, nothing is pulled back), empties the `events` store, removes every localStorage key that
  starts with `nitfit:`. Daily (`nit.daily.v1...`) and Settle (`settle.v1`) keys are never touched. A hidden copy of the old
  log stays in kv `wipedEvents-1528`; the app never reads it.
- Update check: when the app comes to the front (`visibilitychange`), it fetches `index.html?nfcheck=...` (sw.js lets
  `nfcheck` go to the internet) and reloads once if the app file is newer and no workout is running.

## 15.29 (21 Dec 2026): one year of logical history in the real log
- `nfSeed()` in app/core.js (runs once, kv flag `seed1529`, only when the log has no past workouts) writes about a year of
  real-looking events up to yesterday: his 6-day plan, missed days, two short breaks, skipped exercises and sets, bad and
  good days, double progression from a year-ago to now weights (`NF_SEED_KG`), RIR, start times, and morning weigh-ins
  (about 58 kg to 61 kg). Every event has `p.src = "seed"`; `syncMonth` and `monthlyBackup` never upload those.
  Today stays empty. The last 3 days before today are never missed.
- home/live.js: N4DAY gets a record for every day from the first workout to today (ring calendar reaches back);
  `w5data` (Progress tab) is rebuilt from the log: sets per muscle from FOCUS (main 1, helpers half), Strength and
  Records from real sets. The old made-up W5LIFTS version only runs with ?demo=1.

## 15.30 (22 Dec 2026): the brain, step 1 (next weight and reps)
- New `app/brain.js`, joined right after coach.js. One brain for every person; it only reads the log.
  All numbers are in `BRAIN` at the top. Personal values come from `brainProfile()` (KV.profile, filled by
  onboarding later; until then the defaults).
- `brainTarget()` follows the rulebook, topics 11 to 16: reps to failure = reps + corrected RIR (bias +1, F never
  corrected), e1RM (Epley, only up to 20 reps to failure), predicted reps at the next weight, big jumps (over 10%)
  wait with up to top + 5 reps, skip ahead when every set was 2+ reps easier than planned, hold a heavy lift when it
  was 2+ reps harder, drop a step when that happens twice, one-off spikes and dips are ignored until 2 of 3 sessions agree.
- First time, bodyweight, timed, comeback, bad-day and easy-week cases still use the old coach (later steps).
- `rowsFor()` in ui.js calls `brainTargetCtx()` instead of `smartTarget()`.
- `nfSeed()`: no new phone gets the fake year any more. A phone that already has it keeps it.
- Tests: `node tools/tests/brain.test.js` (rulebook Appendix C tests 1 to 8 plus edge cases).

## 15.31 (22 Dec 2026): Liquid Glass on every D W M 6M Y switch
- One switch builds every range control: `n4seg()` in home/dash4.js (Sets, Exercises, Workouts, Scale weight,
  every muscle page, every exercise History page). The picked button has class `on` and is the tab bar's blue (`--gacc`).
- app/ui.js, block "15.31" after `lgBuild`: `LGS`, `lgsInit`, `lgsBuild`, `lgsAttach`, `lgsScan`. It reuses the tab
  bar's own glass (`lgCore`: same shader, springs and speed stretch) in its own worker, with one canvas that moves
  into the switch on the open page. Touch: lens at once, follows the finger, snaps to the nearest segment on lift;
  the range changes on lift (`ACT.n4r`), the click after it is eaten.
- `lgCore` takes three optional numbers from the switch only: `lw`, `lh` (lens size) and `refK` (less bend at the rim,
  so labels don't show twice on a small switch). The tab bar leaves them out and works exactly as before.
- Testing only, by address: `?lgsoft` draws the same shader on the processor (cloud Chrome has no WebGL),
  `?lgslow=0.05` slow motion, `?lgdbg` writes the glass state in the page title.
- Back swipe ignores a finger that starts on the switch (`.n4-seg`), so dragging the lens never pulls the page.
## 15.32 (22 Dec 2026): the whole brain, from the rulebook
`app/brain.js` now runs every rule that fits the screens NitFit already has. All numbers are in `BRAIN`; personal
values in `brainProfile()` (KV.profile from onboarding later; until then Nit's choices). It only reads the log.
- Next weight and reps (T11 to T16): estimated max from reps + corrected RIR, small and big jumps, skip ahead,
  hold, step down, spikes and dips ignored until 2 of 3 sessions agree. Tiny weights where one step is over 20%
  keep the weight and change the reps instead.
- Plateaus (T17, T18): 3 sessions on the same numbers move the exercise to the next rep band for 4 weeks with a
  new weight; stuck again names a swap. If the weight trend is falling during a bulk, "eat more" comes first.
- First time (T14): week 1 = calibration (2 to 3 reps left), a new exercise starts from a related one (BRAIN_RATIO),
  8+ weeks away = an easy restart. The week counts from your own first workout (`programWeek` -> `brainWeek`).
- The day (T21, T55, T56, T59, T62): Fitbit sleep under 6 h (or a "bad" check-in in KV "checkin:<date>") = one set
  less, no failure, same weights. Comeback ramps after 7+ days off. Deload weeks only from data (2 of 4 signals),
  never in the first 4 weeks, never within 4 weeks of the last. `itemsForDay()` applies the sets for today,
  `brainRir()` the targets, `brainDayNote()` the one line on top of each exercise.
- A weight you type yourself gets its own reps (rowsFor, up to 30). That was the 57.5 -> 35 kg bug.
- Missed days (T38): `brainQueue()` drives the Workout tab cards and today's plan. Saturday stays rest unless 2+ days
  were missed that week.
- Training score (T72): `brainDayScore()` in live.js. The 95 cap is gone; 100 only when every part is full.
  The week's score averages training days only.
- Weekly sets per muscle (T1): hard sets only (RIR 5 or 6+ counts 0). Strength graphs count reps left (T13).
  Streak = weeks with at least 5 of 6 sessions (T73).
- Scale weight (T64, T65): trend weight, weekly rate, eat more / ease off / hold, shown under the Scale weight graph.
- Ready but not on a screen yet (needs the UI work): `brainTrump()` (Trump Card), `brainReplacements()` (Find
  replacement), check-in taps (KV "checkin:<date>"), onboarding profile (KV.profile).
- Settings shows "Version x" under "Built by Nit Paudel".
- Tests: `node tools/tests/brain.test.js` (Appendix C tests, plus a clean test person trained for 20 weeks by
  following the app and checked every session).

## 15.33 (22 Dec 2026): Apple Fitness look and motion for the switch, Apple motion for the tab bar
- Measured frame by frame from Nit's Apple Fitness screen recording (25 s, 1,461 frames): a move is a critically damped
  spring, about 0.42 s to settle (quick start, long soft slow down); the thumb turns into clear glass on the way, turns
  solid again near the end, lands about 15% narrower and relaxes back. Labels stay white, the landing label dims a little.
- lgCore: `shape()` + `LGM` (spring numbers) + `step()` with small time steps. The tab bar uses the same motion and keeps
  its own look (blue, magnifier). Switch-only options from lgsBuild: `mag 0`, `rimK/rimLo`, `shK`, `dim`, `chroma`
  (faint rainbow at the rim), `paLo/paHi` (when the grey thumb fades).
- Switch colours: track #1F1E23, thumb #56555C, labels white 13 px (style.css end, block 15.33).

## 15.34 (22 Dec 2026): brain fixes from Nit's first real workout
- Targets you tap and the corrected RIR inside the estimated max now use the same units (`predReps(e1, kg, tRir, bias)`):
  9 reps at 1 left now predicts about 8 at 2 left, not 9. The plan-vs-tapped gap is in tapped units, so tapping
  2 on a target of 1 is no longer read as "much too easy".
- No rep-range change (plateau block) for small weights where one step is over 10% (12.5 -> 15 kg): those build reps
  past the top (up to top + 5) and the workout screen no longer cuts those reps back to the top.
- Partials (6+3) count the set as failure for the estimated max (T42.3).
- Weight changes inside a session come from the brain (`rowsFor`): much easier -> up at most 2 steps, under the range
  -> down to the heaviest weight that keeps you in the range. A weight you typed yourself is never changed; the note
  says what to expect and what weight would keep you in the range.

## 15.35 (22 Dec 2026): the brain ignores the fake year, bar weight, drop sets
- Sessions from the 15.29 fake year carry `seed: true` (core.js). The brain (`brainSessions`, `brainHist`) learns only
  from real workouts; the fake year still shows on screens for the design work. The Training score still scores fake days.
- Barbell and Smith lifts are logged as plates only. `barOf(ex)` adds the bar for the maths (profile.bar: bb 20 kg,
  Smith 0 until Nit confirms). 40 kg RDL x 8 then 35 kg now predicts about 10 reps, not 14.
- After a real set, the next sets show the honest number even when it is 1 under the range (40 x 8 at 1 left -> 7).
- Drop sets: double tap a drop set to add another one, up to 3 after a set (BRAIN_DROPS_MAX). The brain plans one drop
  on the last set of up to 3 exercises a workout (`brainDropPlan`, rulebook T39/T44: not HEAVY, machines, cables and
  dumbbells only, weak muscles first, never hold muscles, never on a cut, deload, comeback or bad day, not the very
  first time you do an exercise). You can delete it with a long press or add more.

## 15.37 (23 Dec 2026): calendar like Apple, straight rows, glide on every graph
- Ring calendar: its own ring `n4calRing()` in home/dash4.js (38.8 pt wide, 8.3 pt thick, start cap on 12 o'clock, a small
  shadow where a nearly full ring ends), a ring on every day, rows every 74 pt, opens from the first day of the month
  with the week before it above. Styles `.n4-rcal` at the end of home/dash5.css. `n4dial` (all other rings) and the
  weigh-in calendar (same sheet, no `.n4-rcal`) are unchanged.
- Workout rows (`lvSesRow`, `button.n4-li`) are as wide as the card, so sets and arrow line up; long names get dots.
- Lists: D today, W this week, M last 30 days, 6M and Y one row per month (`lvMonRows`), which opens that month's
  workouts (`N4V.n4mon`). 6M is the same 26 weeks as its graph. Going back returns to the same place on the page.
- Glide (`N4G`, `n4gShow`, `n4marks`, `n4head` in home/dash4.js): slide a finger on any D W M 6M Y graph, the number and date
  follow and jump over empty days; lift and the total comes back; a quick tap still keeps a bar; works with Average on.
  The graph (`.n4-gl`) is `touch-action: pan-y` and the back swipe ignores it. Each range needs `tips`; `fv` formats its numbers.
- Average works on W: days of this week so far (Y: months so far). Exercise History W: one workout is averaged with the 3 before it.
  Exercise History W list now covers the same last 7 days as its graph.

## 15.38 (23 Dec 2026): Weigh-in and Scale weight, brand new, in green
- One colour line for both pages and every weight card: `--c-weight` at the top of tools/home-builder/dash4.src.css
  (Apple's green #30D158). Change it there, run the build, done. `--c-weigh` and `--c-scale` only point to it.
- Weigh-in (home/dash4.js, block "15.38"): the picked day's number (`n4whero`), a ruler (`n4wruler`, a real scrolling strip,
  9 pt = 0.1 kg, `n4wscroll` reads it, `n4wgo` moves it), Save / Edit (`n4wbtn`), seven days as a graph (`n4wweek`: tap any
  day, slide to glide, < > for other weeks), one list (`n4wlist`). `PAGE.wv` holds a weight set on the ruler until Save;
  picking another day drops it. Tapping the number or Edit opens the old entry sheet (type, change the date, delete).
- Its calendar sheet: plain numbers, a small dot under each day with a weight, the picked day filled.
- Scale weight (home/live.js `lvScale`): W is now the last 7 days; tighter scale; `fill` (soft area) and `rings` in
  `n4line`; two tiles (`r.tiles`: Average, which switches the average line on and off, and Change over the range).
- `lvFood`: the brain's advice (`brainFood`, nothing in its maths changed) as one short card; ideas open in a sheet.
- Deleting a weigh-in removes every earlier edit of that day too (before, the older number came back).

## 15.39 (23 Dec 2026): Workout tab like Wallet, one-workout page, workout time, D for any day, week rows
- Workout tab cards (home/dash5.js `w7pos`, `w7lay`; styles `.w7-*` in dash5.css): everything on a card hangs from its top
  and is always drawn; cards only slide over each other (.42 s, no fades). The light behind is one ready gradient per colour
  (`.w7-amb i`), no live blur. `w7warm` unpacks the pictures early. A quick tap on another card opens it at once.
- Leg pictures (assets/w8/card-legs*.webp) have a soft waist in the picture itself. `w7pic`: Legs A front, Legs B back.
- Workout time: `sesTime(s)` / `sesMins(s)` in app/ui.js, first set to last set, gaps over 45 minutes not counted. Every
  screen uses it (lists, month and week rows, graphs, one-workout page, end card). Worked out when shown, nothing saved.
- One workout (`vWLog`, `wlBodies`, `ACT.wlTog` in workout/iw.js, `.wl*` in iw.css): body picture with only that workout's main
  muscles lit, three numbers, one row per exercise; a tap on a row shows its sets.
- D for a day: Sets / Exercises / Workouts opened from a Training score page get `PAGE.day` (`n4pday`, `dayR`, `dayBelow`).
  From Home D is today. `lvNewDay` starts the app fresh at midnight (never during a workout or with a sheet open).
- M: Week 1 to Week 4 rows (`lvWeeks` 8 + 8 + 7 + 7 days = the graph's 30, `lvWeekRows`), a tap opens that week (`n4mon`).

## 15.42 (24 Dec): Weigh-in in yellow, a new Profile, more in Settings
- **Weigh-in colour**: `--c-weigh` is Apple's yellow (`#FEE51F`, and the wide-colour value where the screen has it). Words on it are black (Save, Log, today in the calendar). Scale weight stays red.
- **Weigh-in page** (`n4wiBody`): number, how it moved since the last weigh-in (`I.mv`), ruler, Save. Then three cards after Apple's Summary: last 7 days as thin bars on day lines (`n4wweek`), the month (`n4wmonth`, opens the calendar), Scale weight (`n4wscale`). Tap the number to type a weight or delete that day.
- **Log on Home** (`ACT.n4wlog`): the same number and ruler in a sheet. Its state is `N4WQ`; `n4ws()` gives the sheet's or the page's state, `n4wq()` looks inside the right one. The + on Scale weight opens it too.
- **Scale weight line** (`n4line`): one solid path to today, no faded pieces.
- **Training score calendar** (`.n4-rcal`, `home/dash5.css`): same number, month and weekday type as the Weigh-in calendar.
- **Profile** (`#n4ps`, `home/dash4p.js`): Apple's Account sheet. `N4PS` is the list of views on it, `N4PSP` holds the views (root, me, rec, mile, week). Rows that open a page close the sheet; Back opens it again (`N4PSRET`). The e-mail line lives only in `localStorage` (`nitfit:email`), never in the log or a backup.
- **Settings**: `n4c().app` = start tab, `ask` (ruler in the morning), `recap` (last week), `calm` (Less motion). `n4boot` and `n4greet` run them. Also Export to a spreadsheet (`n4csvText`), Storage (`N4V.n4sto`), Check for a new version (`ACT.n4upd`). All start off or unchanged.

## 15.41 (24 Dec): calmer pages, Weigh-in in red
- **One workout** (`vWLog`, `workout/iw.js`, `.wl*` in `workout/iw.css`): `.wl-bg` is a still layer with the day colour (`--d2`) behind the whole page. No grey card, no lines between rows, no arrows. An open row hides its "3 sets". No word PR; the lit block says it. With no history, `wlHist` writes nothing.
- **Average when on** (`.pill.on`): 24% of the page colour over the card grey. One rule for every graph page.
- **Label over a graph** (`.hd span`): normal letters.
- **Calories** (`n4move`, `.kch`): three solid .67pt lines across, dashes 2 on 2 off, as measured on Apple's Steps page.
- **Weigh-in**: `--c-weigh` is the Scale weight red (Home dots, Morning weigh-in row, page, share picture). Top is short date, number, ruler. Calendar (`n4wcalHTML`, `.wcd`): a line over each week, today in a red circle, the weight under the day. `n4-k-weigh` sits on `.n4-calsh`, not on the overlay itself.
- **Scale weight** (`lvScale`): tiles and `lvFood` are gone. `lvWgBelow` lists the weigh-ins (days on W, Week 1 to 4 on M, months on 6M and Y); a week or month opens `N4V.n4wgrp`, a day opens Weigh-in.
- **Line to today**: `r.cy = { pre, to, v, live }` in `n4line`. Pieces over days with no weigh-in get `.fd` (fainter). Only Scale weight sets `cy`.

## 15.40 (24 Dec 2026): red Scale weight, white Weigh-in, Apple's glow, stairs of sets
- Colours: `--c-scale` #FF6482 (page and Home card) and `--c-weigh` #FFFFFF (page, Home dots, Morning weigh-in row), both at the
  top of tools/home-builder/dash4.src.css. `--c-weight` is gone.
- No dots or rings on any line graph at rest (`n4line`); one single value is a short flat line. A dot shows only under a finger.
- Weigh-in (home/dash4.js, block "15.40"): the ruler's marks grow toward the middle (`--hill`, a fixed mask over the moving strip).
  The week is seven levels (`n4wweek`, height from `n4wlevel`), a sideways strip with one page a week (`#n4wks`; only the pages near
  the one on screen are drawn, `n4wfill`). `n4wlive` moves the picked day's level with the ruler. `n4wmonth`: one mark a day, a tap
  opens the calendar. `n4wscale`: the way to Scale weight. The calendar has no dots: white = weighed, grey = not.
- Bars: a picked bar keeps its colour, the others go to half strength (`.ch.gon`). The glow (`.glow::before`) is the whole page's,
  measured from Apple's Steps page (14.7% of the colour, centred on the graph, gone 287 pt above and below).
- Workout rows (`lvSesRow`): the weekday; the start time shows only when that day has more than one workout.
- Exercise page colour: `iwHxFrom` in workout/iw.js (Sets purple, a muscle page's rose, one workout's own colour, else teal). It is the
  last part of the page key, `n4h_<id>__s`.
- One workout: `wlSets` (sets as stairs, as tall as their weight, the best one lit, PR on it) and `wlHist` (last time, a small line,
  opens History). `wlNav`: a dark bar under the back button once you scroll, with the day in it.
- Calories (`n4move`, `.kch`): 134 pt tall (was 178), a base line, a dashed line every 6 hours, 12 6 12 6 0.
- The line graphs' draw-in (`n4wipe`) runs past the end in 1.1 s, so the end never hangs there cut off.

## 15.43 (24 Dec 2026): the final dashboard

From his 37-page color book and his answers to it. New files: `home/dash6.js`, `home/dash6.css` (loaded last),
`tools/home-builder/red_imgs.py` (makes `assets/r5/`: every lit muscle in the Scale weight red, plus the masks and the tap map).

- Colors live in ONE place, the block at the top of `tools/home-builder/dash4.src.css` (`--c-*`, tracks `--t-*`, and a P3 block under it).
  Score, Workouts, tab bar, buttons and links #FF5A00 (ring track #451D0A) / Sets #A98BFF / Exercises #35D0E6 / Weigh-in #5AADFF /
  Scale weight, goal, every muscle and body size #FF6482 / Steps #A5DB55 / Sleep #B4C2E6 / PRs and Strength #E6C594.
  Gone for good: yellow, ember #FF7430, orchid. The Workout tab keeps its own day colors (chest, back, legs).
- Depth: `15.43` block at the end of dash4.src.css. Every small card 180 high, Scale weight 370 (two cards plus the gap), title at 12, label at 42,
  number at 60, graph at 104. Light from the top right corner, 2.5 px bars, 0.67 px guide lines, days to come dimmed.
- Home cards: `N4FIX` (score, work, ex) are always first. `n4dash()` in dash4p.js reads any saved list, old or broken: keeps his cards and their
  order, drops the old Morning weigh-in row (it becomes the Weigh-in card if that was missing) and the old Insights heading.
- Weigh-in card: a blue Log pill until today is in, then today's weight. The whole card opens the ruler page.
- New cards (`N6CARD`): PRs, Strength, Next up, Streak, Goal weight, Steps, Sleep, any muscle, any body size. None is on Home from day one.
- Edit Home (`e6*`): the button under the cards, Settings > Customize Dashboard, or hold any card. Drag, minus, undo for 5 seconds, back to standard.
  Each change is saved at once, so closing the app halfway loses nothing. Add a card (`a6*`): six stacks, swipe inside one, tap a muscle on the body.
- An inside page keeps the color of the card it was opened from (`N6T`, `n6tone`); going back brings the old color back.
- Steps and Sleep have their own pages (`n4steps`, `n4sleep`). Fitbit does not send steps yet, so that page says so.
- The old Insights & analytics page (`n4insights`) is still in the code but nothing opens it now.

## 15.44 (24 Dec 2026): a card's number is the number on the page it opens

- Workouts = saved workouts everywhere (card, page, Progress, Account), so two on one day count as two. The weekly goal counts days and says "days".
- Muscle cards say "Sets this week" and read their number from the page they open (`n4musWk`). They were the last 7 days, the page was this week.
- The Training score page shows the week's score next to the day's (`.scw2`). PRs opens the list of records, Streak opens Consistency in Progress.
- Goal weight starts at the start weight he typed, or else his first weigh-in (`n4start`). 63.4 was a default the app had saved by itself.
- Check with `audit` in the working notes: every card against its page, with several workouts on one day, week from Sunday and from Monday.

## 15.45 (24 Dec 2026): a living sun, real muscle red, lime, and quicker tabs

- Colors: Training score alone is orange #FF5A00. The app (tab bar, buttons, tick, Workouts) is lime `--c-app` #A9EC3A. Muscles and body size `--c-body` #F4452F,
  the red of the muscle pictures. Weigh-in peach #FFB088. Scale weight stays #FF6482. Steps #7FD8A0. Rejected for good: pink muscles, any blue, yellow.
- `home/sun.js` (new): the sky on the Weigh-in card and page. `n6sun(t)` works out the sun from the date and the phone's time zone (`N6ZONE`, no location, no internet),
  and the real moon phase. Full sun or moon = weighed today, thin ring = not yet. Moves once a minute and when the app comes back to the front. `N6NOW` = a test time.
  The moon picture is drawn by `tools/home-builder/moon_img.py`.
- Home: only `score` is fixed (`N4FIX`). Order: score, sets | ex, work | weighin, then his own. `n4dash(L, meas, lay)` moves an older saved list over ONCE (`N4LAY` = 2).
  The Edit Home button and the locks are gone: hold a card, or Settings > Customize Dashboard.
- Tabs (`app/ui.js`): each tab keeps its own ready pane (`PANE`, `TABSW`, `paneWarm`), so a tap only shows it. Any `render()` makes the others old, they are redrawn when idle.
  A hidden pane is `display:none` (opacity 0 was slower in Safari's engine). `#main` is always the pane on screen.
- One workout (`vWLog`): four numbers, then one card per exercise with every set showing, the best one in the page's color. The whole card opens the exercise.
- Workout cards (`dash5.css`): no box-shadow, the shadow is drawn as a gradient. Six moving shadows were most of the Workout tab's lag.
- Muscle pictures moved to `assets/r6` (natural red) and two abs pictures to `f1/e6-*`: a new name, so a phone never shows its saved old copy. `nitfit/r5` is only
  there for a phone that is still on 15.44, it can go later. When a picture changes, give it a new name, and always raise the cache number in `sw.js`.
- Speed test in Safari's own engine on Linux (WebKitGTK + WebKitWebDriver): `wk.mjs` and `wk9.mjs` in the working notes. Longest frame, 15.44 to 15.45:
  Workout tab 385 to 140 ms, Home tab 78 to 56, exercise page 40 to 34, Progress 94 to 93, one workout 111 to 119 (more on it now).

## 15.46 (24 Dec 2026): moon silver, the real moon, and four fixes

- Weigh-in is moon silver `--c-weigh` #C9CED9 (his pick B). Its big numbers use the metal gradient `--mtl` in `dash6.css`. Save is quiet dark glass until he picks its look.
- `n6phase(t)` in `home/sun.js` works out the moon's phase for any moment (Meeus). Checked against the U.S. Naval Observatory list for Jan to Apr 2027: within 4 minutes.
  `n6moon()` draws the lit part from that number, upside down south of the equator. Not weighed yet = the same moon, dim. Sun and moon are smaller and never touch the number (`s0`, `s1`, `yb` in `N6SKY`).
- Two workouts of one exercise on one day are one point and one row (`iwDays` in `iw.js`), so the best set of the day counts. Before, the last workout of the day wrote over the others.
  `histFor` now puts two workouts of one day in the order they were done.
- Workouts page: the bars are time, so Time stands next to the count (`side` in `lvPage`). Progress shows half sets, the same number as Home.
- The ring: line and arrow both follow one number, `--rg`, so the arrow can't run ahead.

## 15.47 (24 Dec 2026): the real weather on Weigh-in

- `home/weather.js` (new, before `sun.js`): Open-Meteo.com, free and without a key, asked at most every 30 minutes, never while a page waits. It starts only after his tap on
  "Show the real weather" (Weigh-in page) or the switch in Settings, Look, and the iPhone's own question. The place is rounded to 1 decimal and stays in
  localStorage `nitfit:sky`: not in the log, a backup or an export. Switching it off wipes it. Another time zone = he is asked again.
- No yes, no internet, an error or news older than 2 hours: a clear sky that follows the clock, no error text. Its sunrise and sunset steer the sun's path.
- Skies: clear, part, cloud, fog, rain, snow, storm (`n6wsky` turns the weather code into one). `N6WX = { k: "rain", q: .7, n: "Rain" }` sets one for a test.
  Clouds are masks from `tools/home-builder/sky_imgs.py`, colored by the hour (`--ca`, `--cb` in `n6skyVars`). Not weighed yet = still a ring or a dim moon behind them.
- Cost: clouds and fog step half a pixel now and then; rain and snow slide on the graphics chip. All of it stands still off screen, under an open page and with Less motion.
  `n6wlook()` checks the phone's own frames and takes a layer away when it can't keep up.

## 15.48 (24 Dec 2026): changing Home exactly like Apple Fitness, blue app, orange Workouts, even graphs

- `home/edit.js` + `home/edit.css` (new; sections 4 and 5 of dash6.js and dash6map.js are gone). Everything is measured from his own recording of Apple Fitness
  (24 Dec, 60 frames a second). "Don't do your own creativity": check the recording before changing a size or a speed. What it does:
  hold 0.5 s = the card lifts 1.145 times, glass menu with Edit and Hide (`e6hold`); Edit = a sheet with the versions of that card (`n6sheet(id)`, `N6K` = the kinds
  and their versions), "Previously Added" or "Swap Current Card"; hold and pull, or Edit on Training score, or Settings > Customize Dashboard = edit mode (`e6open`):
  plus, tick, cards that rock 0.94 degrees at 4 Hz, a minus, tap a card = its sheet, drag = the card under the finger makes room (`e6tick`);
  plus = the list "Add a Card to Your Dashboard", a kind slides in, "Add Card" puts it last. No undo pill, no title, no reset button: Apple has none.
- `--spr` is Apple's sheet spring as a `linear()` curve (critically damped, w = 18.2 per second), `--pop` the menu's. Both have a plain curve for old phones.
- Strength is one card with a lift on it: "strength:<exercise>" in `N6K` is that card with that lift (`c.lift`).
- Colors: the app is blue `--c-app` #3A8DEC = the old lime with only the hue moved (83 to 212 degrees), `--on-app` white on it. Workouts, Next up, Streak and one
  workout opened from there = Training score orange (`--c-work`, tone `l`). Muscles and body size `--c-body` = Scale weight #FF6482; the muscles in the pictures stay red.
- Weigh-in: no horizon line and no dark strip. The sky runs to the bottom of the card, light lies under the sun and goes into a soft shadow (`.n6-gr`), a low sun or
  moon sinks into it (`.n6-lo`). On the page the sky fades out behind the ruler. The moon is only its lit part; new moon = stars (`n6moon` gives nothing).
- Average (`--av`): white on strong colors, Scale weight rose on silver and champagne. The page's own line stays full, and the average number stands on the right.
- Graphs: `n4months(nm, mon)` in dash4.js: 6M and Y are whole calendar months, all the same width, a week stands at its real place in its month (`r.xs`, read with
  `n4at`). M is 30 days in five columns of six (`n4five`). `lvRangeDays("6M")` follows the same months.
- One workout: set boxes all one size, three to a row; more than three = the first ones plus the best one, and "+2 sets" opens the rest (`wlSets`, `wlShown`).
- Calories on the Training score page: one soft light at 7%, before it was two that added up to 28%.

## 15.55 (Nit, 24 Dec: "keep blank the progress page")
- The Progress tab stays in the bar, its page is empty (`vProgress` in app/ui.js) until the new design is picked. The old page, its painting, week slider, records and consistency grid are out, code and style.
- What it shared stays: the body paintings (`W5VIEW`, `w5mk`, `w5/`) for the page of one workout, and `w5data` (now in home/live.js, only his weeks, streak and lifts) for the Streak and Strength cards.
- A tap on the Streak card opens Workouts (it used to open the consistency part of Progress).

## 15.54 (Nit's notes from the call, 24 Dec)
- Cards out: the Streak card with the barbell (only the flame is left, also for a layout that had the barbell) and Weight "Change". `n4dash` drops a card it no longer knows, so an old saved layout opens cleanly.
- Last workout has no icon any more; the day stands at the bottom.
- `n6sheet(id)` (hold, Edit, or a tap on a card in edit mode) opens the whole "Add a Card" list. The card he picks takes the place of the held one (`A6.rep`), never twice on Home.
- Edit Dashboard button: 350 wide like the cards, thin line above, 20 above and under the line, about 30 to the tab bar (measured from Apple's Edit Summary).
- Speed of the list: what lies under the sheet is not drawn (`a6cover`, `.e6-hid`, `body.e6over`), no blur in the bar, the card shadows are steps in place of a blur, the sheet is put together before the tap (`n6mount`). A swipe needs less finger travel and the spring is quicker. Hidden cards in a circle must keep `visibility:hidden`: with `display:none` their SVG gradients are lost for the other cards.

## 15.53 (24 Dec 2026, the final round, part 2: speed, edit like Apple, new cards)
- **SPEED BEFORE EFFECTS** (Nit: "very, very, very lagging" on his iPhone 13). Rules that must stay: nothing moves inside a page while it slides; slides, lines and stacks move by `transform` and `opacity` only;
  nothing may run when it can't be seen; read positions first, then write. What was fixed: inside pages, their ranges and lists are made when first opened (`lvLazy`, `lvMemo` in home/live.js, before all 15 were made at every start and after every set);
  the graph line no longer draws itself for 1.1 s, a page arrives with its graph finished (`N4STILL` in `vPage4`), only a change of range moves it, .34 s (`.n4-lw`, two boxes that slide against each other);
  going back to Home shows it as it stood (`homeSame()`, `LOOKPG` in app/ui.js); the hundredths clock ran 60 times a second on every page, now only while it is on the page (`iwClk`); a closed sheet is hidden, so its blur costs nothing;
  the glass pictures of the tab bar and of the D W M 6M Y switch are used again (`LG.sig`, `LGS.key`); `iwStack` reads once and then writes.
- **Exercise graphs**: no reps on the line in any range, only the line. "Best set" shows kilos and reps of the workout or set under the finger. Workout stack: the words of a card are gone before the card above reaches them.
- **Hold a card** (home/edit.js): Edit and Hide. Edit opens that kind's own screen at once; a swipe turns the cards round, in 3D and without an end; the card he has says "Previously Added", any other "Swap Current Card". The list behind plus has a circle in every row. "Edit Dashboard" at the end of Home does the same as holding.
- **Hold Training score** (home/pause.js): Pause Score (For Today, Until Sunday, Until January, Custom up to 90 days) and Change Goal (3 to 7 days a week). Paused days don't count and don't break the streak. Kept in the dashboard settings (`n4.pause`, `n4.goal`), never in the log.
- **New cards** (home/cards.js, cards.css): Last workout, Workout time, Streak as bars or as the flame, This week's change, weigh-in days, PRs as a gold plate or a list, set sizes, tape for body parts, step goal, distance, bedtime, sleep stages. Steps and sleep cards wait for data. Goal weight and Next up are no longer offered, a card already on Home stays.
- **Haptics** (home/haptic.js): iPhones only play a tap when a finger touches a real `<label>` with a switch in it, so every button carries a clear one (`.hp`). A label never answers outside its own button. Off with Settings, Vibration.
- Wobble measured frame by frame from Apple: turn .93 degrees at 3.9 Hz, up and down and sideways about .5 px at 3.5 and 3.8 Hz.

## 15.52 (24 Dec 2026, the final round, part 1: the pages)
- **No estimated max anywhere he can see.** Exercise pages (`iwN4Build` in workout/iw.js, now one function, not three layers): one point per workout = the heaviest set of that day (more reps wins a tie), real kilos only. D = the last workout set by set, as the same kind of line (Nit: "a graph, not a bar"). Bodyweight, or an exercise with no kilos logged: most reps. Head = two fields only, Heaviest (page colour) and Best set (white), `n4exhead`; no other words (Nit: "that's it"). Reps stand on the graph where they fit (`n4reps`). Average only on M, 6M, Y and off when the page opens. The Strength card and the card inside a workout use the heaviest set too. The brain still does its own maths in app/.
- **Any exercise he adds** opens the same page, found by its id (`data-i`), in the colour of the door. No muscle set: the plain body (`mThumbSrc`).
- **`--sat` starts 18 px lower on an iPhone Home Screen with iOS 26 or later** (`html.n26`, set in index.tpl.html): the phone itself lays a fade and blur over the top of every Home Screen app, down to about 33 px under the clock, and no page can switch that off (`black-translucent` is read once, when the icon is added). `--sat0` is the plain inset for sheets.
- **Going back puts the same page back** (home/stack.js), it is not drawn again: no blinking pictures, no jump. The page under the finger is that same page. If something was logged in between, it is drawn new.
- **Neck**: its own pictures in assets/n1 (tools/home-builder/neck_imgs.py), only the neck is lit.
- Training score page: no week number inside, the calories scale grows (`n4move`), 12 AM to 6 PM, calendar sizes measured again. Weigh-in page: no calendar and share button. Averages say their unit ("15.7 a week").
- One workout (`vWLog`): no coloured light behind the page. The sun or the moon of the hour he trained stands behind the body (`wlSky`): left before noon, right after, between the two figures around noon on upper body days. Never behind a head or between the legs, its light ends close to it. No sharp cut anywhere: a black copy of the body (`.wl-bs.sh`) lies under the fading one, so the sun never shines through it, and light and body fade softly at every edge. Calendar digits are 12 px (Nit: "25% less").

## 15.51 (24 Dec 2026, the sky is back on Home)
- **KEEP THE SKY ON THE HOME WEIGH-IN CARD.** Sun by day, sunset, then the real moon phase and stars at night (`N6CARD.weighin`, `n6sky("card")`). It is Nit's wish ("unique selling point of our app") and must stay: 15.50 took it off and he asked for it back the same day. No weather and no week bars on this card. The code is the 15.49 code, unchanged.
- Everything else of 15.50 stays.

## 15.50 (24 Dec 2026, "keep it normal")
- **Weigh-in card on Home**: was a plain card with week bars in 15.50 only, undone in 15.51 (see above).
- **Weigh-in page**: Last 7 days bars are 5 px with a light top; the month circles are flat (`.wmo`): filled, dark (missed), fainter (to come), one ring for today.
- **Average**: no glow anywhere. Bars go grey, the line draws from today backwards, all in the page's color. The old glow rules of the 15.14 History page (`.n4-hxp`) are gone from workout/iw.css; to see them: commit 6296a6e.

## 15.49 (24 Dec 2026): Average back, one circle a day, a hazy sky by day, clear exercise numbers, short names

- Average: the button and the bar line have the page's own color again, with a soft light behind the line. On a line graph the average is white and the page's line
  steps back to 62%. Only the silver Scale weight page (opened from Weigh-in) keeps its rose average (`--av`). On an exercise page the average number stands inside the button (`n4pillT`).
- Weigh-in, December card: `n4wmonth()` draws one small circle a day, eight to a row (28 to 31): silver = weighed, a clear ring = today, a thin ring = missed, faint = to come.
- Weather is only on the Weigh-in page, never on the Home card (`n6sky("card")`). By day there are no cloud shapes: `.vl` = two soft veils (`r6/veil1.webp`, `veil2.webp`, from
  `sky_imgs.py`; one in rain, snow and storm, that is quicker) and `.gw` = the sun's light spread in them. At night the clouds are as they were (`.nc`). `--nt` turns one into the other.
- Exercise pages: `n4exhead()` in dash4.js. Left "Estimated max", right the real set it was worked out from ("Best set", or "Set 2" under a finger on D), one plain line under both;
  a gliding finger turns that line into the date. The data is `ex` on each range (iw.js). Bodyweight: "Most reps", no second number.
- Names: `DAYS[k].name` is the short name (Legs A, Push A, Pull A, Legs B, Push B, Upper), `full` the long one. `dayShort()` shortens old names from the log when it is read.
  Only for the eye: the log, new workouts (`dayFull`) and the CSV export keep the long names, day keys are the same, and the brain never reads names.
- D and W lists of workouts, and one opened week, run oldest first like the graph. A long unit stands above its number ("Workouts 6", "Exercises 24"), time is 3H 33M.
- Training score calendar: digits 16.5 px, today's circle 24 px, a row every 74 px, measured from Apple. The rings were not touched.
