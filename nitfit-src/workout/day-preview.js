// The page of one day before he starts: its exercises, and changing them.

// Apple Fitness style: big title, a stat grid, the muscles, then every exercise of the day in one list.
// Text and drawn icons only, so the whole page is there the moment it opens.
function dayPreviewHtml(dk) {
  const d = today(),
    items = itemsForDay(dk, d),
    lab = ssLabels(items),
    wk = programWeek(d),
    kind = kindOfDayKey(dk) || "chest",
    C = KIND_COLORS[kind];
  const mus = {};
  let sets = 0;
  items.forEach(it => {
    const m = tagsOf(it.ex)[0];
    mus[m] = (mus[m] || 0) + it.n;
    sets += it.n;
  });
  const mins = 10 + Math.round(items.reduce((a, it) => a + it.n * (((getEx(it.ex) || {}).rest || 90) + 45), 0) / 60) + 5;
  const act = activeSession(),
    mine = act && act.dayKey === dk,
    art = dayPictureSrc(dk);
  const wd = new Date().toLocaleDateString("en-US", { weekday: "long" });
  let h = '<div class="dp kd-' + kind + '" style="--d1:' + C[0] + ";--d2:" + C[1] + ";--d3:" + C[2] + '">';
  h +=
    '<div class="dp-nav"><button class="gl8 sm" data-a="pageBack" aria-label="Back">' +
    ICON.back +
    '</button><button class="gl8 sm" data-a="prevMenu" data-day="' +
    dk +
    '" aria-label="Options">' +
    ICON.dots +
    "</button></div>";
  h +=
    '<div class="dp-hd">' +
    (art ? '<img class="dp-art' + (kind === "legs" ? " l" : "") + '" alt="" src="' + art + '" decoding="sync">' : "") +
    '<span class="dp-ey">' +
    (mine ? "In progress" : (brainQueue(d, 1)[0] === dk ? "Today · " : "") + "Week " + wk) +
    "</span><h1>" +
    esc(DAYS[dk].name).replace(/ (\S+ \S)$/, ' <span class="nw">$1</span>') +
    "</h1></div>";
  h +=
    '<div class="dp-grid"><div><span>Exercises</span><b>' +
    items.length +
    "</b></div><div><span>Sets</span><b>" +
    sets +
    "</b></div><div><span>Time</span><b>" +
    mins +
    "<small>MIN</small></b></div></div>";
  const ms = Object.keys(mus).sort((a, b) => mus[b] - mus[a]);
  h +=
    '<div class="dp-mus">' +
    ms.map(m => '<button class="dp-m" data-a="muscle" data-m="' + esc(m) + '"><b>' + esc(m) + "</b></button>").join("") +
    "</div>";
  h +=
    '<div class="dp-eh"><h2>Today\'s plan</h2><button class="gl8 sm" data-a="addExDay" data-day="' +
    dk +
    '" aria-label="Add exercise">' +
    ICON.plus +
    "</button></div>";
  h +=
    '<div class="dp-list"><div class="dp-r ph"><span class="dp-n w">W</span><span class="dp-t"><b>Warm-up</b><span>4 moves</span></span><span class="dp-v">5 min</span></div>';
  let n = 0;
  items.forEach((it, i) => {
    const ex = exFor(it);
    if (!ex) return;
    const r = it.rr && it.rr[0] ? it.rr[0] : ex.r,
      rr = r[0] === r[1] ? String(r[0]) : r[0] + "-" + r[1];
    const tag = lab[i] || String(++n);
    if (lab[i]) n++;
    const ssTop = lab[i] && /1$/.test(lab[i]),
      ssEnd = lab[i] && !/1$/.test(lab[i]);
    h +=
      '<button class="dp-r' +
      (ssTop ? " ss1" : ssEnd ? " ss2" : "") +
      '" data-a="exOpts" data-i="' +
      i +
      '" data-day="' +
      dk +
      '"><span class="dp-n">' +
      tag +
      '</span><span class="dp-t"><b>' +
      esc(shortName(ex.n, 30)) +
      "</b><span>" +
      esc(tagsOf(it.ex).slice(0, 2).join(", ")) +
      "</span></span>" +
      '<span class="dp-v">' +
      it.n +
      (it.n === 1 ? " set" : " sets") +
      "</span></button>"; // sets only, no rep range
  });
  h += "</div>";
  // the button sits in the page (sticky), so it can never float up the middle of the page while scrolling
  h +=
    '<div class="dp-go kd-' +
    kind +
    '">' +
    (act
      ? mine
        ? '<button class="dp-btn" data-a="resume">Resume Workout</button>'
        : '<button class="dp-btn soft" data-a="resume">Resume ' + esc(act.name) + "</button>"
      : '<button class="dp-btn" data-a="start" data-day="' + dk + '">Start Workout</button>') +
    "</div></div>";
  return dyeCard(h, PAGE);
}
ACT.addExDay = el => {
  pendingPick = { kind: "add", i: null, day: el.dataset.day };
  openSheet("Add Exercise", "Adds it to " + DAYS[el.dataset.day].name, pickerHtml("picked"), {
    tall: true,
    ios: true,
    right: NEW_EXERCISE_BUTTON,
  });
};
ACT.prevMenu = el => {
  const dk = el.dataset.day;
  openSheet(
    DAYS[dk].name,
    DAYS[dk].sub || "",
    (activeSession() ? "" : optRow(ICON.dumbbellLine, "Start workout", "", "start", ' data-day="' + dk + '"')) +
      optRow(ICON.plus, "Add exercise", "Adds it to this workout from now on", "addExDay", ' data-day="' + dk + '"') +
      (S.program[dk]
        ? optRow(ICON.rotate, "Reset to original plan", "Undo your swaps and changes", "resetDay", ' data-day="' + dk + '"', "red")
        : "")
  );
};
ACT.resetDay = el => {
  if (el.dataset.sure !== "1") {
    el.dataset.sure = "1";
    $("b", el).textContent = "Tap again to reset";
    return;
  }
  addEvent("program.upserted", { dayKey: el.dataset.day, reset: true });
  closeSheet();
  toast("Back to the original plan");
  renderPage();
};
ACT.preview = el => {
  if (!el.dataset.day) return;
  openPage({ kind: "preview", dayKey: el.dataset.day });
};
