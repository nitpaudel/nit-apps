// The buttons under an exercise (History, Warm up, Notes, Swap), and the sheets Info, Notes and the list of exercises.

// Warm up is there for the first exercises only. After that he is warm, and the row has three buttons
function chipRow(s, i, hasWarm, warm) {
  const nk = s.id + ":" + i + ":",
    R = rowsFor(s, i),
    has = R && R.rows.some((r, k) => (R.logged[k] && R.logged[k].note) || (typedSets[nk + k] && typedSets[nk + k].note)),
    chip = (act, icon, word, cls) =>
      '<button class="press' + (cls || "") + '" data-a="' + act + '" data-i="' + i + '">' + icon + word + "</button>";
  return (
    '<div class="iw-chips8">' +
    chip("iwHist", ICON.history, "History") +
    (hasWarm ? chip("warm", ICON.flame, "Warm up", " wm" + (warm ? " on" : "")) : "") +
    chip("iwNoteSet", ICON.note, "Notes", has ? " has" : "") +
    chip("swapEx", ICON.swap, "Swap") +
    "</div>"
  );
}

// "Set the bar. Step under it." becomes a list, one line for each sentence
const sentencesOf = t => (t.match(/[^.!?]+[.!?]+(\s+|$)/g) || [t]).map(x => x.trim());

// Info: the picture with reps and rest beside it, the steps, the common mistakes. The second part says what the exercise is
ACT.infoSheet = el => {
  if (el.dataset.ex) infoExercise = el.dataset.ex;
  infoTab = el.dataset.tab === "Details" ? "Details" : "How to";
  const id = infoExercise,
    e = getEx(id) || { n: id, r: [8, 12], rest: 90 },
    T = HOWTO[id],
    now = activeSession(),
    plan = now && now.items.find(it => it.ex === id && it.tip), // what his plan says about it today
    list = (tag, L) => "<" + tag + ' class="if-l">' + L.map(x => "<li>" + esc(x) + "</li>").join("") + "</" + tag + ">";
  let h =
    '<div class="iw-seg if-t">' +
    ["How to", "Details"]
      .map(t => '<button class="' + (t === infoTab ? "on" : "") + '" data-a="infoSheet" data-tab="' + t + '">' + t + "</button>")
      .join("") +
    "</div>";
  if (infoTab === "How to") {
    h +=
      '<div class="if-pic"><span><b>' +
      e.r[0] +
      " to " +
      e.r[1] +
      "</b>" +
      (e.t ? "Seconds" : "Reps") +
      (e.each ? "<br>each side" : "") +
      '</span><img alt="" src="' +
      heroPicture(id) +
      '" onerror="this.onerror=null;this.src=\'' +
      exThumbSrc(id) +
      "'\"><span><b>" +
      fmtRest(e.rest || 90) +
      "</b>Rest</span></div>";
    if (plan) h += '<h4 class="if-h">Today</h4><p class="if-p">' + esc(plan.tip) + "</p>";
    h += '<h4 class="if-h">Steps</h4>';
    if (T) h += list("ol", sentencesOf(T.how)) + '<h4 class="if-h">Do it better</h4>' + list("ul", sentencesOf(T.tips));
    else
      h += list(
        "ol",
        sentencesOf(e.cue || "Move slowly and with control through the full range. Stop the set when your form starts to slip.")
      );
  } else {
    const row = (a, b) => '<div class="if-r"><span>' + a + "</span><b>" + b + "</b></div>";
    h +=
      '<div class="if-g">' +
      tagsOf(id)
        .map(
          (m, k) =>
            '<button class="if-r m" data-a="muscle" data-m="' +
            esc(m) +
            '"><i class="thumb">' +
            muscleThumb(m) +
            "</i><span>" +
            esc(m) +
            "</span><b" +
            (k ? "" : ' class="on"') +
            ">" +
            (k ? "Helps" : "Main muscle") +
            "</b></button>"
        )
        .join("") +
      '</div><div class="if-g">' +
      row("Type", e.kind === "c" ? "Big lift, many muscles" : e.kind === "core" ? "Core" : "Single muscle") +
      row("Equipment", EQ_NAME[e.eq] || e.eq || "None") +
      row("Sides", e.each ? "One at a time" : "Both at once") +
      row("You log", e.t ? "Time" : e.eq === "bw" ? "Reps" : "Weight and reps") +
      row("Weight steps", e.eq === "bw" ? "Body weight only" : fmtKg(e.step || 2.5) + " kg") +
      "</div>";
  }
  openSheet(e.n, "", h, { tall: true, ios: true, name: "info" });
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

// Notes, the way Apple Notes looks: the date, a big title, then your words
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

// Apple Notes: a round glass back button on the left, a round orange tick on the right that saves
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
      '<button class="nt19-ok" data-a="noteSave" aria-label="Save">' +
      ICON.tick +
      "</button></div>" +
      '<p class="nt15-dt">' +
      dt +
      '</p><h3 class="nt15-h">' +
      esc(shortName(c.ex.n, 22)) +
      ", set " +
      (noteKey.k + 1) +
      '</h3><textarea id="noteIn" class="nt15-tx" rows="7" placeholder="How did it feel?">' +
      esc(cur) +
      '</textarea><div class="nt-w">' +
      ["Easy", "Just right", "Hard", "Pain"].map(w => '<button class="press" data-a="noteWord">' + w + "</button>").join("") +
      "</div></div>",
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

// the four words under a note: a tap writes the word behind what is there
ACT.noteWord = el => {
  const t = $("#noteIn");
  if (!t) return;
  const v = t.value.trimEnd();
  t.value = v ? v + (/[.,!?]$/.test(v) ? " " : ", ") + el.textContent.toLowerCase() : el.textContent;
  t.dispatchEvent(new Event("input"));
  haptic();
};

// Notes: the buttons sit like Apple Notes: back on the left; undo, then the orange tick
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

// Hold an exercise in the list: a small glass card next to it, with Superset.
// Moving or scrolling before the half second is over cancels it, so the list still scrolls as always.
(() => {
  let timer = 0,
    x0 = 0,
    y0 = 0,
    eatClick = false;
  const stop = () => {
    clearTimeout(timer);
    timer = 0;
  };
  const closeCard = () => {
    const m = $(".iw-hm");
    if (!m) return;
    $$(".iw-lr.held").forEach(b => b.classList.remove("held"));
    m.classList.remove("in");
    setTimeout(() => m.remove(), 180);
  };
  const openCard = row => {
    const s = activeSession(),
      i = +row.dataset.i,
      it = s && s.items[i];
    if (!it) return; // Warm-up and Cool-down have nothing to pair
    haptic();
    row.classList.add("held");
    const sheet = $("#sheet"),
      box = sheet.getBoundingClientRect(),
      r = row.getBoundingClientRect(),
      tall = it.ss ? 104 : 52,
      below = r.bottom + 6 + tall < box.bottom - 12;
    const line = (act, icon, words) => '<button data-a="' + act + '" data-i="' + i + '">' + icon + "<b>" + words + "</b></button>";
    const m = document.createElement("div");
    m.className = "iw-hm";
    m.innerHTML = line("ssHold", ICON.superset, "Superset") + (it.ss ? line("ssOff", ICON.removeRed, "Remove from superset") : "");
    m.style.top = (below ? r.bottom + 6 : r.top - 6 - tall) - box.top + "px";
    m.style.transformOrigin = below ? "50% 0" : "50% 100%";
    sheet.appendChild(m);
    requestAnimationFrame(() => requestAnimationFrame(() => m.classList.add("in")));
  };
  document.addEventListener(
    "pointerdown",
    e => {
      stop();
      eatClick = false;
      const t = e.target;
      if (!t.closest) return;
      if ($(".iw-hm") && !t.closest(".iw-hm")) {
        // a tap beside the card only closes the card
        closeCard();
        eatClick = true;
        return;
      }
      const row = t.closest('#sheet[data-n="iwlist"] .iw-lr');
      if (!row) return;
      x0 = e.clientX;
      y0 = e.clientY;
      timer = setTimeout(() => {
        eatClick = true;
        openCard(row);
      }, 450);
    },
    true
  );
  document.addEventListener(
    "pointermove",
    e => {
      if (timer && Math.hypot(e.clientX - x0, e.clientY - y0) > 8) stop();
    },
    true
  );
  ["pointerup", "pointercancel", "scroll"].forEach(ev => document.addEventListener(ev, stop, true));
  document.addEventListener(
    "click",
    e => {
      if (!eatClick) return;
      eatClick = false;
      e.stopPropagation();
      e.preventDefault();
    },
    true
  );
  document.addEventListener(
    "contextmenu",
    e => {
      if (e.target.closest && e.target.closest("#sheet .iw-lr")) e.preventDefault();
    },
    true
  );
  ACT.ssHold = el => {
    closeCard();
    ACT.ssPick(el);
  };
  ACT.ssOff = el => {
    closeCard();
    pendingPick = Object.assign({ kind: "ss" }, pickContext(el), { j: -1 });
    applyEditOrAsk();
  };
})();

const niceNumber = v => Math.round(v).toLocaleString("en-US");
