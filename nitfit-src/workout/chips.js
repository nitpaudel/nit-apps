// The row of buttons under an exercise and their sheets: Info, Last Time, the weights to load, Notes, and the list of exercises.

function chipRow(s, i, it) {
  const d = ' data-i="' + i + '"',
    ex = getEx(it.ex) || {},
    nk = s.id + ":" + i + ":",
    R = rowsFor(s, i);
  const has = R && R.rows.some((r, k) => (R.logged[k] && R.logged[k].note) || (typedSets[nk + k] && typedSets[nk + k].note));
  return (
    '<button data-a="iwHist"' +
    d +
    ">" +
    ICON.history +
    "History</button>" +
    '<button class="' +
    (has ? "has" : "") +
    '" data-a="iwNoteSet"' +
    d +
    ">" +
    ICON.note +
    "Notes</button>" +
    '<button data-a="iwLast"' +
    d +
    ">" +
    ICON.calendar +
    "Last Time</button>" +
    '<button data-a="swapEx"' +
    d +
    ">" +
    ICON.swap +
    "Swap</button>" +
    '<button data-a="iwRec"' +
    d +
    ">" +
    ICON.trophy +
    "Records</button>"
  );
}

// Tap-to-load: bar and plates, or a pair of dumbbells (chest exercises for now)
const LOADABLE_EXERCISES = (() => {
  try {
    return JSON.parse(localStorage.getItem("nitfit:load") || "{}");
  } catch (_) {
    return {};
  }
})();
const PRESS_EXERCISES = ["mach_inc_press", "mach_chest_press"];
function loadKindOf(ex) {
  if (tagsOf(ex.id)[0] !== "Chest") return null;
  if (ex.eq === "db") return "db";
  if (ex.eq === "bb" || ex.eq === "smith") return ex.eq;
  if (ex.eq === "plate" || PRESS_EXERCISES.includes(ex.id)) return "machine";
  if (ex.eq === "machine" || ex.eq === "cable") return "stack";
  return null;
}
const sumOf = a => (a || []).reduce((x, y) => x + y, 0);

// the extra room under the picture goes once the plate sheet is closed
["click", "touchend"].forEach(t =>
  document.addEventListener(t, () =>
    setTimeout(() => {
      if (document.body.classList.contains("iwlift") && !$("#sheet").classList.contains("on")) document.body.classList.remove("iwlift");
    }, 450)
  )
);

// Info: two tabs (History has its own page now), a full how-to for every exercise
ACT.infoSheet = el => {
  if (el.dataset.ex) infoExercise = el.dataset.ex;
  infoTab = el.dataset.tab === "Details" ? "Details" : "Instructions";
  const id = infoExercise,
    e = getEx(id) || { n: id, r: [8, 12], rest: 90 },
    tags = tagsOf(id),
    T = HOWTO[id];
  let h =
    '<div class="ptabs sheet-tabs">' +
    ["Instructions", "Details"]
      .map(t => '<button class="' + (t === infoTab ? "on" : "") + '" data-a="infoSheet" data-tab="' + t + '">' + t + "</button>")
      .join("") +
    "</div>";
  if (infoTab === "Instructions") {
    h +=
      '<div class="if-pic"><img alt="" src="' +
      heroPicture(id) +
      '" onerror="this.onerror=null;this.src=\'' +
      exThumbSrc(id) +
      "'\"></div>";
    if (T)
      h +=
        '<h4 class="if-h">How to do it</h4><p class="if-p">' +
        esc(T.how) +
        '</p><h4 class="if-h">Do it better</h4><p class="if-p">' +
        esc(T.tips) +
        "</p>";
    else
      h +=
        '<h4 class="if-h">How to do it</h4><p class="if-p">' +
        esc(e.cue || "Move slowly and with control through the full range. Stop the set when your form starts to slip.") +
        "</p>";
    h +=
      '<div class="if-kv"><div><span>Reps</span><b>' +
      e.r[0] +
      " to " +
      e.r[1] +
      (e.t ? " seconds" : "") +
      (e.each ? ", each side" : "") +
      "</b></div><div><span>Rest</span><b>" +
      fmtRest(e.rest || 90) +
      "</b></div></div>";
  } else {
    h +=
      '<div class="tm" style="margin-top:12px">' +
      tags
        .map(
          (m, k) =>
            '<button class="tmc press" data-a="muscle" data-m="' +
            esc(m) +
            '"><div class="thumb">' +
            muscleThumb(m) +
            "</div><div><b>" +
            esc(m) +
            "</b><span>" +
            (k ? "Helps" : "Main muscle") +
            "</span></div></button>"
        )
        .join("") +
      "</div>";
    const row = (a, b) => '<div class="kv"><span>' + a + "</span><b>" + b + "</b></div>";
    h +=
      '<div class="sl">About this exercise</div>' +
      row("Type", e.kind === "c" ? "Big lift (many muscles)" : e.kind === "core" ? "Core" : "Single muscle") +
      row("Equipment", EQ_NAME[e.eq] || e.eq || "None") +
      row("Sides", e.each ? "One side at a time" : "Both sides at once") +
      row("You log", e.t ? "Time" : e.eq === "bw" ? "Reps" : "Weight and reps") +
      row("Weight jumps", e.eq === "bw" ? "Body weight only" : fmtKg(e.step || 2.5) + " kg") +
      row("Rep range", e.r[0] + " to " + e.r[1] + (e.t ? " seconds" : " reps")) +
      row("Rest between sets", fmtRest(e.rest || 90));
  }
  openSheet(e.n, "", h, { tall: true, name: "info" });
};

// Notes, opened from the chip: the set you are on (or the last one you did)
ACT.iwNoteSet = el => {
  const s = activeSession();
  if (!s) return;
  const i = +el.dataset.i,
    R = rowsFor(s, i);
  if (!R) return;
  const c = currentSet(s, i);
  let k = c ? c.k : -1;
  if (k < 0)
    for (let q = R.rows.length - 1; q >= 0; q--)
      if (R.logged[q]) {
        k = q;
        break;
      }
  if (k < 0) k = 0;
  if (setPad) closeSetPad(true);
  setPad = { i, k, f: "reps", buf: "", typed: false };
  ACT.kpNote();
};

// Notes, the way Apple Notes looks: Done in yellow, the date, a big title, then your words
ACT.noteSave = () => {
  const t = $("#noteIn"),
    v = ((t && t.value) || "").trim();
  if (!noteKey) return closeSheet();
  if (noteKey.ref) addEvent("set.note", { ref: noteKey.ref, note: v });
  else (typedSets[noteKey.key] = typedSets[noteKey.key] || {}).note = v;
  noteKey = null;
  if (t) t.blur();
  haptic();
  closeSheet();
  renderPage(true);
};

// Apple Notes: a round glass back button on the left, a round yellow tick on the right that saves
ACT.kpNote = () => {
  if (!setPad) return;
  commitSetPad();
  const c = setPadContext(),
    key = setPadKey(),
    cur = c.st ? c.st.note || "" : (typedSets[key] || {}).note || "";
  noteKey = { key, ref: c.st ? c.st.id : null, i: setPad.i, k: setPad.k };
  const now = new Date(),
    dt =
      now.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) +
      " at " +
      now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  closeSetPad(true);
  openSheet(
    "",
    "",
    '<div class="nt15 nt19"><div class="nt19-bar"><button class="nt19-bk" data-a="closeSheet" aria-label="Back">' +
      ICON.back +
      "</button>" +
      '<span class="nt20-sp"></span><button class="nt20-b off" data-a="ntUndo" aria-label="Undo">' +
      ICON.undo +
      "</button>" +
      '<button class="nt19-ok" data-a="noteSave" aria-label="Save"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 12.5l4.2 4.2 8.8-9.4"/></svg></button></div>' +
      '<p class="nt15-dt">' +
      dt +
      '</p><h3 class="nt15-h">' +
      esc(shortName(c.ex.n, 22)) +
      " · Set " +
      (noteKey.k + 1) +
      '</h3><textarea id="noteIn" class="nt15-tx" rows="7" placeholder="How did it feel?">' +
      esc(cur) +
      "</textarea></div>",
    { name: "note", ios: true, tall: true }
  );
  const t = $("#noteIn"),
    undo = $("#sheet .nt20-b");
  noteUndo = [];
  try {
    t.focus({ preventScroll: true });
    const n = t.value.length;
    t.setSelectionRange(n, n);
  } catch (_) {}
  // one undo step per burst of typing, like Apple Notes, not one per letter
  let last = t.value,
    tm = 0;
  t.addEventListener("input", () => {
    const at = Date.now();
    if (at - tm > 700 && noteUndo[noteUndo.length - 1] !== last) {
      noteUndo.push(last);
      if (noteUndo.length > 60) noteUndo.shift();
    }
    tm = at;
    last = t.value;
    undo.classList.toggle("off", !noteUndo.length);
  });
  t.__nt20 = v => {
    last = v;
    undo.classList.toggle("off", !noteUndo.length);
  };
};

// Notes: the buttons sit like Apple Notes: back on the left; undo, then share and more together, then the yellow tick
let noteUndo = [];
ACT.ntUndo = () => {
  const t = $("#noteIn");
  if (!t || !noteUndo.length) return;
  const v = noteUndo.pop();
  t.value = v;
  if (t.__nt20) t.__nt20(v);
  haptic();
  try {
    t.focus({ preventScroll: true });
  } catch (_) {}
};

const lastWorkoutOf = exId =>
  workoutsOfExercise(exId)
    .filter(x => !x.today)
    .pop() || null; // the workout before today

const daysAgoText = d => {
  const n = Math.round((noonOf(isoDate(new Date())) - noonOf(d)) / 864e5);
  return n <= 0
    ? "today"
    : n === 1
      ? "yesterday"
      : n < 14
        ? n + " days ago"
        : n < 60
          ? Math.round(n / 7) + " weeks ago"
          : Math.round(n / 30) + " months ago";
};

// an Apple Calendar style date tile: red weekday, big day number
function dateTile(d) {
  const t = noonOf(d);
  return '<span class="dt-t"><i>' + WEEKDAY_NAMES[t.getDay()].slice(0, 3).toUpperCase() + "</i><b>" + t.getDate() + "</b></span>";
}
function shortAgoText(d) {
  const n = Math.round((noonOf(isoDate(new Date())) - noonOf(d)) / 864e5);
  return n <= 0
    ? "Today"
    : n === 1
      ? "Yesterday"
      : n < 7
        ? n + "d ago"
        : n < 30
          ? Math.floor(n / 7) + "w ago"
          : n < 365
            ? Math.floor(n / 30) + "mo ago"
            : Math.floor(n / 365) + "y ago";
}

// Last Time, drawn again: the day, then each set in an Apple Health style list
ACT.iwLast = el => {
  const s = activeSession();
  if (!s) return;
  const i = +el.dataset.i,
    it = s.items[i],
    ex = getEx(it.ex) || {},
    bw = ex.eq === "bw",
    L = lastWorkoutOf(it.ex),
    C = KIND_COLORS[exerciseKind(s, i)] || AQUA;
  let h;
  if (!L)
    h =
      '<p class="lt9-empty">This is your first time doing ' +
      esc(shortName(ex.n || "this exercise", 30)) +
      ". Next time, this shows what you did today.</p>";
  else {
    const now = sessionSets(s.id)
      .filter(x => x.exId === it.ex && !x.w)
      .sort((a, b) => a.idx - b.idx);
    const H = workoutsOfExercise(it.ex),
      past = H.filter(x => !x.today && x.d < L.d),
      P = past[past.length - 1];
    const top = x =>
      x.sets.reduce((b, z) =>
        (bw ? z.reps > b.reps : (z.kg || 0) > (b.kg || 0) || ((z.kg || 0) === (b.kg || 0) && z.reps > b.reps)) ? z : b
      );
    const t = top(L),
      tot = L.sets.reduce((a, z) => a + (z.reps || 0), 0);
    h =
      '<div class="lt9-hd">' +
      dateTile(L.d) +
      '<div class="lt9-ht"><b>' +
      WEEKDAY_NAMES[noonOf(L.d).getDay()] +
      "</b><span>" +
      daysAgoText(L.d).replace(/^./, c => c.toUpperCase()) +
      "</span></div>" +
      "</div>";
    const cmp = "";
    h +=
      '<div class="lt9-top" style="--c1:' +
      C[0] +
      ";--c2:" +
      C[1] +
      '"><span class="lt9-l">Top set</span><b class="lt9-v">' +
      (bw ? t.reps + "<small>R</small>" : fmtKg(t.kg || 0) + "<small>kg</small><u>×</u>" + t.reps + "<small>R</small>") +
      "</b>" +
      cmp +
      "</div>";
    // every set, one row each; today's set shows under it once you log it
    h +=
      '<div class="lt9-g">' +
      L.sets
        .map((z, k) => {
          const n = now[k];
          let td = "";
          if (n) {
            const up = bw ? n.reps - z.reps : (n.kg || 0) - (z.kg || 0) || ((n.reps || 0) - (z.reps || 0)) / 100;
            td = '<span class="lt9-td ' + (up > 0 ? "up" : up < 0 ? "dn" : "eq") + '">Today ' + setText(n, bw) + "</span>";
          }
          return (
            '<div class="lt9-r"><span class="lt9-n">Set ' +
            (k + 1) +
            '</span><span class="lt9-rv"><b>' +
            setText(z, bw) +
            "</b>" +
            td +
            "</span>" +
            (z.rir != null ? '<span class="rir ' + rirClass(z.rir) + '">' + rirText(z.rir) + "</span>" : '<span class="lt9-nr"></span>') +
            "</div>"
          );
        })
        .join("") +
      "</div>";
    h +=
      '<div class="lt9-g lt9-s"><div class="lt9-r"><span class="lt9-n">Total reps</span><span class="lt9-rv"><b>' +
      tot +
      "R</b></span></div>" +
      (bw
        ? ""
        : '<div class="lt9-r"><span class="lt9-n">Total weight</span><span class="lt9-rv"><b>' +
          niceNumber(L.sets.reduce((a, z) => a + (z.kg || 0) * (z.reps || 0), 0)) +
          " kg</b></span></div>") +
      "</div>";
  }
  openSheet("Last Time", shortName(ex.n || "", 30), '<div class="iw-sheet iw8 lt9">' + h + "</div>", { ios: true, name: "iwlast" });
};
ACT.iwList = () => {
  const s = activeSession();
  if (!s) return;
  const lab = ssLabels(s.items),
    fixAll = fixDone(s, "f", BACK_FIX.length).every(Boolean);
  const row = (i, img, name, sub, on, done) =>
    '<button class="iw-lr' +
    (on ? " on" : "") +
    '" data-a="iwGo" data-i="' +
    i +
    '">' +
    img +
    '<span class="m"><b>' +
    esc(name) +
    "</b><span>" +
    sub +
    "</span></span>" +
    (done ? '<span class="okc">' + ICON.tick + "</span>" : "") +
    "</button>";
  let h = row(
    -1,
    '<span class="iw-lt w" style="color:' + KIND_COLORS[exerciseKind(s, 0)][0] + '">' + warmUpFigure() + "</span>",
    "Warm-up",
    PHASES.w.sub,
    openExercise === -1,
    phaseIsDone(s, "w")
  );
  s.items.forEach((it, i) => {
    const n = Object.keys(loggedByIdx(s, it.ex)).length;
    h += row(
      i,
      '<img class="iw-lt" alt="" src="' + heroPicture(it.ex) + '">',
      (getEx(it.ex) || {}).n || it.ex,
      (lab[i] ? lab[i] + " · " : "") + n + " of " + it.n + " sets",
      openExercise === i,
      exDone(s, i)
    );
  });
  h += row(
    s.items.length,
    '<span class="iw-lt w" style="color:' + KIND_COLORS[exerciseKind(s, s.items.length - 1)][0] + '">' + coolDownFigure() + "</span>",
    "Cool-down",
    PHASES.c.sub,
    openExercise === s.items.length,
    phaseIsDone(s, "c")
  );
  openSheet(
    "Exercises",
    s.name || "",
    '<div class="iw-sheet">' +
      h +
      '<button class="iw-sb" data-a="addEx" style="margin-top:10px">' +
      ICON.plus +
      "Add Exercise</button></div>",
    { ios: true, tall: true, name: "iwlist" }
  );
};

const niceNumber = v => Math.round(v).toLocaleString("en-US");
