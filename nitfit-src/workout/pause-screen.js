// The pause screen and its clock, and the workout's own settings.

const pauseKey = s => "nitfit:pause:" + s.id;
function pauseOf(s) {
  try {
    return JSON.parse(localStorage.getItem(pauseKey(s)) || "null") || { at: null, total: 0 };
  } catch (_) {
    return { at: null, total: 0 };
  }
}
function elapsed(s) {
  const P = pauseOf(s);
  return (P.at || Date.now()) - Date.parse(s.startTs) - (P.total || 0);
}
ACT.pauseToggle = () => {
  const s = activeSession();
  if (!s) return;
  const P = pauseOf(s);
  if (P.at) {
    P.total = (P.total || 0) + Date.now() - P.at;
    P.at = null;
    toast("Workout resumed");
  } else {
    P.at = Date.now();
    toast("Workout paused");
  }
  try {
    localStorage.setItem(pauseKey(s), JSON.stringify(P));
  } catch (_) {}
  closeSheet();
  haptic();
  if (PAGE) renderPage(true);
  else drawMiniPlayer();
};

// The pause sheet, the score, the list of exercises
ACT.iwPause = () => {
  const s = activeSession();
  if (!s) return;
  const P = pauseOf(s);
  if (P.at) return ACT.pauseToggle();
  P.at = Date.now();
  try {
    localStorage.setItem(pauseKey(s), JSON.stringify(P));
  } catch (_) {}
  haptic();
  renderPage(true);
  pauseScreenHtml();
};

// the menu: three things only. Skip is the button in the bar, Settings is on the pause card
ACT.iwMenu = () => {
  const s = activeSession();
  if (!s) return;
  const row = (ic, t, a, end) =>
      '<button class="iw-mr" data-a="' + a + '">' + ic + "<b>" + t + "</b>" + (end == null ? "" : "<em>" + end + "</em>") + "</button>",
    cards = trumpCardsLeft(s.d);
  let h =
    '<div class="iw-mg">' +
    row(ICON.list, "All exercises", "iwList") +
    row(ICON.plus, "Add exercises", "addEx") +
    row(trumpIcon(cards), "Trump card", "iwTrump", trumpOn(s) ? "On" : cards) +
    "</div>";
  openSheet("", "", '<div class="iw-sheet iw8">' + h + "</div>", { ios: true, name: "iwmenu" });
  warmTrump();
};
// settings, in the same Apple style as the rest of the workout
ACT.iwSetTog = el => {
  const k = el.dataset.k,
    cur = setOn(k, el.dataset.def === "1");
  addEvent("settings.upserted", { [k]: !cur });
  haptic();
  if (k === "keepAlive" && cur) wakeOff();
  ACT.iwSettings();
};
ACT.iwDropMenu = () => {
  const s = activeSession(),
    i = openExercise,
    R = rowsFor(s, i);
  closeSheet();
  resumeIfPaused(s);
  let k = -1;
  for (let q = R.rows.length - 1; q >= 0; q--)
    if (R.logged[q]) {
      k = q;
      break;
    }
  if (k < 0) k = (currentSet(s, i) || { k: 0 }).k;
  addDropSet(s, i, k);
};
function pauseScreenHtml() {
  const s = activeSession();
  if (!s) return;
  const i = openExercise,
    inEx = i >= 0 && i < s.items.length,
    d = ' data-i="' + i + '"',
    t = hundredthsClock(elapsed(s));
  let h =
    '<div class="pz-top"><button class="gl8 pz-go" data-a="iwPzResume" aria-label="Resume workout">' +
    ICON.restart +
    '</button><div class="pz-t' +
    (t.length > 8 ? " lg" : "") +
    '" id="pzclock">' +
    t +
    "</div>" +
    '<button class="gl8" data-a="iwPzAll" aria-label="All exercises">' +
    ICON.list +
    "</button></div>";
  h += '<button class="iw-sb red" data-a="finish">' + ICON.close + "End workout</button>";
  if (inEx)
    h +=
      '<div class="iw-half"><button class="iw-sb" data-a="iwDropMenu">' +
      ICON.arrowDown +
      'Drop set</button><button class="iw-sb" data-a="ssPick"' +
      d +
      ">" +
      ICON.superset +
      "Superset</button></div>";
  h +=
    '<div class="iw-half">' +
    (inEx ? '<button class="iw-sb red2" data-a="removeEx"' + d + ">" + ICON.trash + "Remove</button>" : "") +
    '<button class="iw-sb" data-a="iwSettings">' +
    ICON.gear +
    "Settings</button></div>";
  openSheet("", "", '<div class="iw-sheet iw8 pz">' + h + "</div>", { ios: true, name: "iwpause" });
  tickPauseScreen();
}
function tickPauseScreen() {
  const el = document.getElementById("pzclock"),
    s = activeSession();
  if (!el || !s || openSheetName !== "iwpause") return;
  const t = hundredthsClock(elapsed(s));
  if (el.textContent !== t) {
    el.textContent = t;
    el.classList.toggle("lg", t.length > 8);
  }
  requestAnimationFrame(tickPauseScreen);
}
ACT.iwPzAll = () => {
  haptic();
  ACT.iwList();
};

// The pause card: the round arrow resumes the workout, every time (it never pauses again)
let pauseResuming = 0;
ACT.iwPzResume = () => {
  const s = activeSession();
  if (!s) return;
  const t = Date.now();
  if (t - pauseResuming < 700) return;
  pauseResuming = t;
  resumeIfPaused(s);
  closeSheet();
  haptic();
  if (PAGE) renderPage(true);
  else drawMiniPlayer();
};

// Settings: things that change how a workout feels. The Reps in Reserve switch is gone (the colours always show).
const WORKOUT_OPTIONS = [
  ["vibe", "Vibration", "When you finish a set", true],
  ["cdBeep", "Countdown sound", "3, 2, 1, go", true],
  ["ssScroll", "Jump to the partner exercise", "For supersets", true],
  ["autoNext", "Next exercise by itself", "When every set is done", true],
  ["keepAlive", "Keep the screen on", "During a workout", true],
];
ACT.iwSettings = () => {
  const s = activeSession(),
    vol = S.settings.vol == null ? 1 : S.settings.vol;
  let h =
    '<p class="iw-cap s22">Sound</p>' +
    glideSwitchHtml(
      "s22",
      [
        ["0", "Off"],
        ["0.35", "Soft"],
        ["0.6", "Normal"],
        ["1", "Loud"],
      ]
        .map(
          ([v, n]) =>
            '<button class="' + (Math.abs(vol - +v) < 0.01 ? "on" : "") + '" data-a="iwSetVol22" data-v="' + v + '">' + n + "</button>"
        )
        .join("")
    );
  h +=
    '<div class="iw-mg">' +
    WORKOUT_OPTIONS.map(r => {
      const on = setOn(r[0], r[3]);
      return (
        '<button class="iw-mr sw8" data-a="iwSetTog" data-k="' +
        r[0] +
        '" data-def="' +
        (r[3] ? 1 : 0) +
        '"><span class="m"><b>' +
        r[1] +
        "</b><span>" +
        r[2] +
        '</span></span><i class="tg8' +
        (on ? " on" : "") +
        '"><i></i></i></button>'
      );
    }).join("") +
    "</div>";
  openSheet("Settings", "", '<div class="iw-sheet iw8">' + h + "</div>", { ios: true, name: "iwset" });
};
ACT.iwSetVol22 = el => {
  addEvent("settings.upserted", { vol: +el.dataset.v });
  if (+el.dataset.v) beep();
  placeThumb(el.closest(".gsw"), el); // only the thumb moves, the sheet is not drawn again
};

// The bar at the bottom of a workout, like Apple Fitness: a grabber, a round pause, the time with hundredths
// this clock used to run 60 times a second on every page, also with no workout open. Now it runs only while the clock is on the page,
// and looks the workout up a few times a second instead of on every frame.
let barClockFrame = 0;
function drawBarClock() {
  const el = document.getElementById("iwclk"),
    s = el && activeSession();
  if (!s || document.hidden) {
    barClockFrame = 0;
    return;
  }
  const at = performance.now(),
    e0 = elapsed(s),
    run = !pauseOf(s).at,
    f = now => {
      if (!el.isConnected || document.hidden) {
        barClockFrame = 0;
        return void setTimeout(runBarClock, 0);
      }
      const t = hundredthsClock(e0 + (run ? now - at : 0));
      if (el.textContent !== t) el.textContent = t;
      if (now - at > 400) return drawBarClock();
      barClockFrame = requestAnimationFrame(f);
    };
  barClockFrame = requestAnimationFrame(f);
}
function runBarClock() {
  if (!barClockFrame && document.getElementById("iwclk")) drawBarClock();
}
document.addEventListener("visibilitychange", runBarClock);
