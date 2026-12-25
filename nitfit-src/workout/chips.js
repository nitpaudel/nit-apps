// The three buttons under an exercise (History, Notes, Swap), and the sheets Info, Notes and the list of exercises.

function chipRow(s, i, it) {
  const nk = s.id + ":" + i + ":",
    R = rowsFor(s, i),
    has = R && R.rows.some((r, k) => (R.logged[k] && R.logged[k].note) || (typedSets[nk + k] && typedSets[nk + k].note)),
    chip = (act, icon, word, on) =>
      '<button class="press' + (on ? " has" : "") + '" data-a="' + act + '" data-i="' + i + '">' + icon + word + "</button>";
  return (
    '<div class="iw-chips8">' +
    chip("iwHist", ICON.history, "History") +
    chip("iwNoteSet", ICON.note, "Notes", has) +
    chip("swapEx", ICON.swap, "Swap") +
    "</div>"
  );
}

// Info: two tabs (History has its own page now), a full how-to for every exercise
ACT.infoSheet = el => {
  if (el.dataset.ex) infoExercise = el.dataset.ex;
  infoTab = el.dataset.tab === "Details" ? "Details" : "Instructions";
  const id = infoExercise,
    e = getEx(id) || { n: id, r: [8, 12], rest: 90 },
    tags = tagsOf(id),
    T = HOWTO[id],
    now = activeSession(),
    plan = now && now.items.find(it => it.ex === id && it.tip); // what his plan says about it today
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
    if (plan) h += '<h4 class="if-h">Today</h4><p class="if-p">' + esc(plan.tip) + "</p>";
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
  let h = row(-1, '<span class="iw-lt w">' + warmUpFigure() + "</span>", "Warm-up", PHASES.w.sub, openExercise === -1, phaseIsDone(s, "w"));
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
    '<span class="iw-lt w">' + coolDownFigure() + "</span>",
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
