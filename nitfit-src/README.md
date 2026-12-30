# NitFit

A gym app for one iPhone. It is a web page that is added to the Home Screen and works without internet.
Plain JavaScript and CSS, no framework, nothing to install.

- **Live:** https://nitpaudel.github.io/nit-apps/nitfit/ (GitHub Pages serves the folder `nitfit/` of `main`)
- **Source:** this folder. `nitfit/` is made from it, so never edit `nitfit/` by hand.

## Start here

```
cd nitfit-src
python3 build.py . ../nitfit                   # makes the app
node tools/tests/brain.test.js                 # checks the weight and rep rules (one check, 2027-01-05, is known to fail)
cd .. && python3 -m http.server 8000           # then open the address below
```

`http://localhost:8000/nitfit/?dev&demo=1`

- `?dev` opens the app in a normal browser. Without it a browser only shows how to add it to the Home Screen.
- `?demo=1` shows example weeks. They live in memory only, the real log is not touched. Leave it out for an empty app.
- Use a window as wide as a phone, 390 x 844.

## Where things are

| Folder | What is in it |
| --- | --- |
| `app/` | what every screen uses: the log, pages, sheets, tab bar, number pad, sounds |
| `home/` | the Dashboard tab, its cards, and the pages behind them |
| `workout/` | the Workout tab and everything in a workout |
| `health/` | the Health tab: what his fitness band sees, on example numbers until a band is linked |
| `settings/` | profile, settings, body details, Fitbit |
| `styles/` | one style file per part, with the same name as the script that draws it where there is one |
| `pictures/`, `icons/`, `sounds/`, `fonts/` | copied into the app as they are (the font goes into the style file) |
| `tools/` | tests, and the scripts that drew some of the pictures. The app never loads them |

Every file starts with one or two lines that say what it does. `build.py` holds the list of files in the order they run.

### "I want to change..."

| ...this | Look here |
| --- | --- |
| a color | `styles/colors.css`, the `--c-...` lines |
| the exercises, the six days, sets and reps | `app/data.js` |
| how the next weight and reps are worked out | `app/brain.js`, all numbers are in `BRAIN` at the top (`app/coach.js` for the first time and comebacks) |
| the cards on Home | `home/dashboard.js`, `home/more-cards.js` |
| the page behind a card | `home/page-shells.js` (the frame), `home/graphs.js` (the graph), `home/page-lists.js` (the list) |
| Training score | `home/score-page.js`, `home/score-calendar.js`. The number itself: `brainDayScore` in `app/brain.js` |
| Weigh-in | `home/weigh-in.js`, the sun and moon in `home/weigh-in-sky.js`, the weather in `home/weather.js` |
| hold a card, edit mode, add a card | `home/edit-mode.js`, `home/card-list.js` |
| the stack of day cards | `workout/workout-tab.js` |
| the open workout, its sets | `workout/exercise-screen.js`, `workout/sets.js` |
| the three day colors (purple, maroon, yellow), and the orange of the app | `styles/colors.css`, the `--work...` and `--day...` lines, and `--orange`. `colorTheDay` in `home/page-colors.js` says which day it is |
| the Trump card: the shorter plan, the page, the moments, the drawing, the sounds | `workout/trump-plan.js`, `trump-card.js`, `trump-story.js`, `trump-paint.js` (`trump-paint-2d.js` without a graphics chip), `trump-sound.js` with `sounds/trump-2.mp3` (a changed sound file needs a new name, phones keep the old one) |
| the Trump card, picking the time: three cards in a hand, and the ruler | `workout/trump-hand.js`, `app/ruler.js` |
| the Trump card on the page of a finished workout | `workout/trump-finish.js` |
| the page of a finished workout | `workout/workout-page.js` |
| its first screen: the body in fine lines, the names, time, weight and sets | `workout/finish-body.js` |
| the profile behind the picture on Home: name, bio, the pencil, the list behind the lines | `settings/profile.js`. The sheet has two stops, 60 % and full (`moveProfile`), and one entry in `PROFILE_VIEWS` for each view |
| all settings, the page behind the lines of the profile | `settingsList` in `settings/settings.js` |
| a page opened from the profile, and the way back to it | `sheetUnderPage` and `backToSheet` in `settings/profile.js`: the sheet stays under the page |
| every on/off switch | `glassSwitch` in `app/glass-switch.js`, colors in `styles/glass-switch.css` |
| a year on the profile, its drawings, Consistency, the ten years | `settings/profile-year.js` |
| At a glance of the training: Yesterday, Last week, Last month | `settings/profile-glance.js` |
| the Health tab: its circles and the order of its cards | `health/summary.js` |
| a card of the Health tab and the page behind it | one file for each: `health/sleep.js`, `health/heart.js`, `health/stress.js` and so on. Every measure has a drawing of its own; the frame of W to Y is `measureRange` in `health/drawing.js` |
| how the lines, soft lights and grids of Health are drawn, the finger on a graph, its five ranges | `health/drawing.js` |
| the ring round the heart in the bar, which follows his energy | `showEnergyOnTab` in `health/summary.js` |
| things on a Health page that move by themselves (the mountain, the Strain ring) | `HEALTH_LIVE` in `health/drawing.js` |
| the three lines beside Summary and the sheet behind them | `health/menu.js`. It is the same sheet as the profile on Home, with views of its own in `PROFILE_VIEWS` |
| At a glance of Health: Today, Yesterday and Last week | `health/glance.js`. Every line of the picture is one entry of `GLANCE_STRIPS` |
| naps: the card on days with a nap, and the page | `health/naps.js` |
| a small picture for each day or month (bodies, roots, naps) | `measureCells` in `health/drawing.js` |
| the three times under a night, like the Scale weight ruler | `threeTimes` in `health/drawing.js` |
| moving, hiding and bringing back the cards of Health | `HEALTH_BOARD` in `health/order.js`, saved as `health` in the settings. The moving itself is `home/edit-mode.js`, the same one Home uses |
| what a week, a month or a swipe opens | `openHealthSpan` and `healthStep` in `health/drawing.js` |
| Connect with your tracker: the list, the ways to connect, the key, the steps at Garmin, Connected | `health/connect.js`. A new way to connect is one more entry of `BAND_WAYS` |
| the connection to his own band: connect, bring the numbers in, disconnect | `health/real-band.js` on the phone, and the helper on the internet in `../band-helper/` (it has its own README) |
| which numbers Health shows, his own or the examples | `bandSource` in `health/band.js`. The shape of a day is written down there. The examples are `health/example-band.js`, they are worked out each time and never saved |
| NitFit's own recovery and strain | `READY_PARTS` and `effortParts` in `health/band.js` |

## How it works

**Everything is one script.** `build.py` joins the files, so they share all names. A function in one file can call any other.
What runs while the script loads must stand in an earlier file; `app/boot.js` is last and starts the app.

**The log.** Nothing is ever changed or deleted in the storage. Everything that is saved adds one event:

```js
addEvent("weight.logged", { kg: 61.2 });
```

`applyEvent` in `app/log.js` turns events into the state `S` (`S.sets`, `S.sessions`, `S.weights`, settings). `rebuild()` does that for the whole
log when the app opens. For the graphs, `syncDayRecords()` in `home/log-by-day.js` makes one record per day from `S`.

**Drawing.** A screen is one string of HTML. `render()` draws the open tab, `renderPage()` the page over it. After a change, call one of them. What moves as it comes in (the rings, the bars, the lines of a graph) is a CSS animation that `startMoving()` in `app/pages.js` lets go once the first picture is on the screen; on a tab it runs again each time he comes back to it. There is no setting for less motion, and the iPhone's own Reduce Motion is not asked: everybody gets the animations.

```js
openPage({ kind: "n4sets" });        // slides a page in; ACT.pageBack() goes back
openSheet("Title", "", html);        // a panel from the bottom; closeSheet()
```

`renderPage` picks the function by `PAGE.kind`. Kinds that start with `n4` are pages of Home: from `HOME_PAGES` (with a graph) or `PAGE_VIEWS`.

**A tap.** There is one listener for the whole app. A button says what it does in `data-a`, and `ACT` holds the functions:

```js
'<button data-a="wakeUp" data-id="7">'
ACT.wakeUp = el => { ...el.dataset.id... };
```

So to find what a button does: read its `data-a` in the browser and search for `ACT.` and that name.

**Short names.** Class names, `data-a` names and page kinds begin with the part they belong to:

| Begins with | Part |
| --- | --- |
| `n4` | Home and its pages (all of them sit in an element with the class `n4`) |
| `n6`, `n7` | the sky, and the cards from the + list |
| `e6`, `e7` | edit mode, and the circle of cards |
| `w7`, `w8`, `dp` | the day cards, 3 2 1, the page of a day |
| `iw`, `kp` | the open workout, its number pad |
| `wl` | a finished workout, also the page that opens when a workout ends |

**Speed.** Every lag is felt on the phone. Move things with `transform` and `opacity` only, draw nothing that is off the screen, and don't add blur to what moves.
Comments that begin with `SPEED` mark places where this was measured.

## Never change these

They hold the workouts of real people. A new name means an empty app.

- The storage: IndexedDB `nitfit` with `events`, `kv` and `media`, and every `localStorage` key that starts with `nitfit:`.
- The event names in `applyEvent` and what is inside old events. New fields are fine, old ones must stay readable.
- The ids in `app/data.js` (exercises, days) and the ids of the cards on Home. Change the name that is shown, not the id.
- The address `/nit-apps/nitfit/`, and `CACHE` in `sw.js` always beginning with `nitfit-v`. Other apps live next to this one and have their own.
- Example data is only for `?demo=1`. It must never reach the log.

## Release

1. Count up `APP_VERSION` in `app/log.js` and `CACHE` in `sw.js`.
2. A changed picture gets a new file name, or phones keep the old one.
3. Run the build and the test, and open the pages you touched.
4. Commit `nitfit-src/` and `nitfit/` together and push to `main`. GitHub checks that it builds (`.github/workflows/nitfit-build.yml`).

The phone opens the copy it has, looks for a newer one in the background, and shows it at once if the app was just opened, otherwise the next time.

## House rules

- Words in the app are short and simple. No em dashes, and no names of other apps: `build.py` stops when it finds one.
- No template strings (backticks): `build.py` takes the comments out line by line and relies on that.
- Format with Prettier (`.prettierrc.json`). `.prettierignore` lists the files that are left as they are.
- A comment says why, not what, and is true today. The history is in git.
