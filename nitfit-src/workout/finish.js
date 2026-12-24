// Finishing a workout and its summary page.

// finishing goes straight home with a short note, no summary page
function finishNow() {
  const s = activeSession();
  if (!s) return;
  addEvent("session.finished", { sessionId: s.id });
  wakeOff();
  haptic();
  syncNow();
  try {
    localStorage.removeItem(pauseKey(s));
  } catch (_) {}
  PAGE = null;
  pageStack = [];
  openExercise = null;
  TAB = "dashboard";
  render();
  toast("Workout saved");
  if (S.sessions[s.id]) openPage({ kind: "wsum", id: s.id });
}

// End Workout ends it at once and keeps only the sets that were ticked
ACT.finish = () => {
  const s = activeSession();
  if (!s) return;
  if (setPad) closeSetPad();
  closeSheet();
  closeDialog();
  // the end card always comes, even when no set was ticked (End Workout, the flag, finishing, after skips)
  finishNow();
};

// workout summary: opens when a workout ends, like Apple Fitness's summary, built for lifting.
// Also opens from any finished workout (kind "wsum"). Ring timing matches the app (0.9s).
function summaryData(s) {
  const sets = sessionSets(s.id),
    by = {};
  sets.forEach(x => (by[x.exId] = by[x.exId] || []).push(x));
  const order = s.items ? s.items.map(it => it.ex).filter(x => by[x]) : [];
  Object.keys(by).forEach(x => {
    if (!order.includes(x)) order.push(x);
  });
  const mus = {};
  let vol = 0,
    reps = 0;
  const prs = [];
  const ex = order.map(id => {
    const e = getEx(id) || { n: id },
      bw = e.eq === "bw",
      L = by[id].sort((a, b) => a.idx - b.idx);
    L.forEach(z => {
      vol += (z.kg || 0) * (z.reps || 0);
      reps += z.reps || 0;
      const m = tagsOf(id)[0];
      if (m) mus[m] = (mus[m] || 0) + 1;
    });
    const top = L.reduce(
      (b, z) => ((bw ? z.reps > b.reps : (z.kg || 0) > (b.kg || 0) || ((z.kg || 0) === (b.kg || 0) && z.reps > b.reps)) ? z : b),
      L[0]
    );
    const past = histFor(id, s.id).filter(x => x.d <= s.d);
    let pr = false;
    if (past.length) {
      const pb = past
        .flatMap(x => x.sets)
        .reduce((b, z) => ((bw ? z.reps > b.reps : (z.kg || 0) > (b.kg || 0) || ((z.kg || 0) === (b.kg || 0) && z.reps > b.reps)) ? z : b));
      pr = bw ? top.reps > pb.reps : (top.kg || 0) > (pb.kg || 0) || ((top.kg || 0) === (pb.kg || 0) && top.reps > pb.reps);
    }
    if (pr) prs.push({ id, n: e.n, top, bw });
    return { id, n: e.n, sets: L.length, top, bw, pr };
  });
  const ms = sesTime(s).ms; // from the first set to the last
  const plan = (s.items || []).reduce((a, it) => a + (it.n || 0), 0);
  return { sets: sets.length, vol, reps, ex, prs, mus, ms, plan, score: plan ? Math.min(1, sets.length / plan) : 1 };
}
const timeText = iso => new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(" ", "").toLowerCase();
ACT.wsDone = () => {
  if (pageStack.length) return ACT.pageBack();
  PAGE = null;
  pageStack = [];
  TAB = "dashboard";
  render();
}; // opened from a list: back to it

// the end card again. The muscle picture big and whole at the top, nothing written over it.
// Everything else sits in one glass card below the lower back: Strength Training, the day name, date and time,
// then Workout Time, Volume, Sets, Reps, Exercises and New PRs. A share button top right. Soft edges only.
function summaryPageHtml(id) {
  const s = S.sessions[id];
  if (!s) return "";
  const D = summaryData(s),
    kind = kindOfDayKey(s.dayKey) || exerciseKind(s, 0),
    C = KIND_COLORS[kind] || AQUA,
    art = s.dayKey ? dayPictureSrc(s.dayKey) : "";
  const dt = noonOf(s.d),
    day = dt.getDate() + " " + MONTHS[dt.getMonth()] + " " + dt.getFullYear();
  const t = Math.max(0, Math.round(D.ms / 1000)),
    hms = Math.floor(t / 3600) + ":" + pad2(Math.floor(t / 60) % 60) + ":" + pad2(t % 60);
  const T = sesTime(s),
    w1 = timeText(T.a),
    w2 = timeText(T.b),
    when = w1 === w2 ? w1 : (w1.slice(-2) === w2.slice(-2) ? w1.slice(0, -2) : w1) + "–" + w2;
  const cell = (lab, v, u) => "<div><span>" + lab + "</span><b>" + v + (u ? "<small>" + u + "</small>" : "") + "</b></div>";
  const legs = kind === "legs";
  return (
    '<div class="w26 kd-' +
    kind +
    '" style="--d1:' +
    C[0] +
    ";--d2:" +
    C[1] +
    ";--d3:" +
    C[2] +
    '">' +
    '<div class="w26-bar"><button class="w26-b" data-a="wsDone" aria-label="Close">' +
    ICON.close +
    '</button><button class="w26-b" data-a="wsShare" data-id="' +
    s.id +
    '" aria-label="Share">' +
    ICON.share +
    "</button></div>" +
    '<div class="w26-hero' +
    (legs ? " l" : "") +
    '">' +
    (art ? '<img class="w26-art" alt="" src="' + art + '" decoding="sync">' : "") +
    "</div>" +
    '<div class="w26-card"><span class="w26-k">Strength Training</span><h1>' +
    esc(s.name) +
    '</h1><span class="w26-when">' +
    day +
    ", " +
    when +
    "</span>" +
    '<div class="w26-grid">' +
    cell("Workout Time", hms) +
    cell("Volume", niceNumber(D.vol), "KG") +
    cell("Sets", D.sets) +
    cell("Reps", niceNumber(D.reps)) +
    cell("Exercises", D.ex.length) +
    cell(D.prs.length === 1 ? "New PR" : "New PRs", D.prs.length) +
    "</div></div>" +
    '<div class="w23-end"></div></div>'
  );
}
ACT.wsShare = async el => {
  const s = S.sessions[el.dataset.id];
  if (!s) return;
  haptic();
  const D = summaryData(s),
    dt = noonOf(s.d),
    t = Math.max(0, Math.round(D.ms / 1000));
  const tx =
    s.name +
    "\n" +
    dt.getDate() +
    " " +
    MONTHS[dt.getMonth()] +
    " " +
    dt.getFullYear() +
    "\n" +
    "Workout Time " +
    Math.floor(t / 3600) +
    ":" +
    pad2(Math.floor(t / 60) % 60) +
    ":" +
    pad2(t % 60) +
    "\nVolume " +
    niceNumber(D.vol) +
    " kg\nSets " +
    D.sets +
    "\nReps " +
    niceNumber(D.reps) +
    "\nExercises " +
    D.ex.length +
    "\nNew PRs " +
    D.prs.length;
  try {
    if (navigator.share) await navigator.share({ title: s.name, text: tx });
    else if (navigator.clipboard) {
      await navigator.clipboard.writeText(tx);
      toast("Copied");
    }
  } catch (_) {}
};

// Trump Card in the three-line menu, under Skip Exercise. two tilted cards, after the picture he sent.
// What it does comes later (Nit will say); for now a tap only says so.
const TRUMP_CARD =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><mask id="iwtrm" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff" stroke="none"/><rect x="2.85" y="7.65" width="11" height="13.4" rx="2.7" transform="rotate(-5 8.35 14.35)" fill="#000" stroke="none"/></mask><g mask="url(#iwtrm)"><rect x="11.55" y="3.15" width="9.7" height="13.1" rx="2.6" transform="rotate(7 16.4 9.7)"/></g><rect x="2.85" y="7.65" width="11" height="13.4" rx="2.7" transform="rotate(-5 8.35 14.35)"/></svg>';
ACT.iwTrump = () => {
  haptic();
  closeSheet();
  toast("Trump Card is coming soon");
};
