// The page of one finished workout: the lit body in its sky, the numbers, the sets.

// one workout from a list, drawn new. The page is a picture first: the front and back of the body with
// only the muscles this workout trained lit up, the name, three numbers, then one quiet row per exercise.
// The sets are behind a tap: a row opens and shows each set's weight and reps side by side.
const LOWER_BODY = ["Glutes", "Quads", "Hamstrings", "Adductors", "Calves"];
function litBodies(s) {
  const lit = {};
  sessionSets(s.id).forEach(x => {
    const m = (FOCUS[x.exId] || tagsOf(x.exId))[0],
      k = BODY_MASK_OF[m] || m;
    lit[k] = 1;
  });
  const on = Object.keys(lit).filter(m => BODY_VIEWS.front.includes(m) || BODY_VIEWS.back.includes(m));
  if (!on.length) return { h: "", c: "none" };
  // legs only: from the waist down; upper body only: from the head to the hips; both: the whole body
  const low = on.some(m => LOWER_BODY.includes(m)),
    up = on.some(m => !LOWER_BODY.includes(m) && m !== "Abs" && m !== "Obliques" && m !== "Lower Back" && m !== "Neck");
  const view = v =>
    '<div class="wl-b"><img alt="" decoding="sync" src="pictures/body/' +
    v +
    '-dark.webp">' +
    BODY_VIEWS[v]
      .filter(m => lit[m])
      .map(m => {
        const u = "url(" + bodyMaskSrc(v, m) + ")";
        return '<i style="background-image:url(pictures/body/' + v + "-lit.webp);-webkit-mask-image:" + u + ";mask-image:" + u + '"></i>';
      })
      .join("") +
    "</div>";
  return { h: view("front") + view("back"), c: low && !up ? "low" : low ? "all" : "up" };
}

// nothing hides behind a tap any
// more. Every set stands there with its weight and reps, the best one in the page's colour. The whole card, with Apple's round
// arrow, opens that exercise.
// every box has the same size and stands under the one above it, three to a row. With more than three sets three show, his best
// one always among them, and the small "+2 sets" beside the name opens the others in place
function shownSets(L, x) {
  if (L.length <= 3) return L.map(() => true);
  const b = L.findIndex(z => z.id === x.top.id);
  return L.map((_, i) => (b > 2 ? i < 2 || i === b : i < 3));
}
function setBoxes(L, e, x) {
  const on = shownSets(L, x);
  return (
    '<span class="wl-ss">' +
    L.map((z, i) => {
      const r = (z.reps || 0) + (z.p ? "+" + z.p : ""),
        kg = z.kg && e.eq !== "bw",
        t = z.id === x.top.id && (L.length > 1 || x.pr),
        c = (t ? "t" : "") + (on[i] ? "" : " h");
      return (
        "<i" +
        (c ? ' class="' + c.trim() + '"' : "") +
        "><b>" +
        (kg ? fmtKg(z.kg) + "<small>kg</small>" : r) +
        "</b><span>" +
        (kg ? r + (e.t ? " sec" : r === "1" ? " rep" : " reps") : e.t ? "sec" : r === "1" ? "rep" : "reps") +
        "</span></i>"
      );
    }).join("") +
    "</span>"
  );
}

// behind the muscles stands the sun or the moon of the hour he trained, large, like on
// the Weigh-in card. Before noon on the left, later on the right, the higher the sun the higher it stands; around noon, over an upper body,
// between the two figures. Never behind a head, never between the legs. Its light ends close to it, the page stays plain black.
function workoutSky(t, c) {
  const q = sunNow(t),
    v = skyVars(SKY_COLORS.page, q),
    up = c === "up",
    night = q.alt < -4,
    h = night ? 0 : clamp(Math.sin((Math.max(0, q.alt) * Math.PI) / 180) / Math.sin((q.top * Math.PI) / 180));
  const right = night ? q.n > 0.5 : q.pm,
    mid = up && !night && h > 0.8,
    lo = up ? 214 : 306,
    hi = up ? 170 : 190,
    r = mid ? 25 : 44 - 12 * h,
    x = mid ? 50 : (right ? 100 : 0) + (right ? -1 : 1) * (night ? 11 : up ? 16 : 15.5 + 1.5 * h),
    y = mid ? 132 : night ? (up ? 172 : 210) : lo - (lo - hi) * h;
  Object.assign(v, {
    "--x": x + "%",
    "--mx": x + "%",
    "--y": y.toFixed(0) + "px",
    "--my": y.toFixed(0) + "px",
    "--r": r.toFixed(0) + "px",
    "--gr": (r * 2).toFixed(0) + "px",
    "--h": "999px",
  });
  return (
    '<div class="n6-sky n6-fix n6-swl n6-on" style="' +
    skyStyle(v) +
    '"><div class="n6-air"><u></u><b>' +
    STARS_HTML.page.map(p => '<i style="left:' + p[0] + "%;top:" + p[1] + "%;width:" + p[2] + "px;height:" + p[2] + 'px"></i>').join("") +
    '</b><i class="n6-ml" style="--lt:' +
    moonHalo(q, 26) +
    '"></i><i class="n6-sun"></i>' +
    moonSvg(26, q.moon, q.south) +
    "</div></div>"
  );
}
const workoutStage = (s, B) =>
  !B.h
    ? '<div class="wl-bs none"></div>'
    : '<div class="wl-st">' +
      workoutSky(new Date(sesTime(s).a || s.d + "T08:00:00").getTime(), B.c) +
      '<div class="wl-bs sh ' +
      B.c +
      '" aria-hidden="true">' +
      B.h +
      '</div><div class="wl-bs ' +
      B.c +
      '">' +
      B.h +
      "</div></div>";
const moreSetsText = n => "+" + n + (n === 1 ? " set" : " sets"),
  moreSetsButton = L =>
    L.length > 3
      ? '<span class="wl-mo" role="button" data-a="wlmore" data-n="' + (L.length - 3) + '">' + moreSetsText(L.length - 3) + "</span>"
      : "";
// the sets that beat every one before, three at most: the page shows them all again further down
const newBestsHtml = L =>
  L.length
    ? '<div class="wl-nb">' +
      L.slice(0, 3)
        .map(
          x =>
            "<div><span>New best<i>" +
            esc(x.n) +
            "</i></span><b>" +
            (x.bw || !x.top.kg ? x.top.reps + "<small>reps</small>" : fmtKg(x.top.kg) + "<small>kg</small> × " + x.top.reps) +
            "</b></div>"
        )
        .join("") +
      "</div>"
    : "";
ACT.wlmore = el => {
  const x = el.closest(".wl-x"),
    o = x.classList.toggle("op");
  haptic();
  el.textContent = o ? "Less" : moreSetsText(+el.dataset.n);
};
// just: the workout has only just ended, so a cross closes the page, and a share button and the new bests come with it
function workoutPageHtml(id, just) {
  const s = S.sessions[id];
  if (!s) return "";
  const kind = kindOfDayKey(s.dayKey) || exerciseKind(s, 0),
    C = just ? WORK : ORANGE,
    D = summaryData(s),
    dt = noonOf(s.d),
    by = {};
  sessionSets(s.id).forEach(x => (by[x.exId] = by[x.exId] || []).push(x));
  const T = sesTime(s),
    ap = t => String(t || "").replace(/\s*([ap]m)$/i, (_, q) => " " + q.toUpperCase()),
    t1 = ap(timeText(T.a)),
    t2 = ap(timeText(T.b)),
    when = t1 && t2 && t1 !== t2 ? (t1.slice(-2) === t2.slice(-2) ? t1.slice(0, -2).trim() : t1) + " to " + t2 : t1 || "";
  const num = (l, v, u) => "<div><span>" + l + "</span><b>" + v + (u ? "<small>" + u + "</small>" : "") + "</b></div>",
    list = D.ex.filter(x => (by[x.id] || []).length);
  let h =
    '<div class="wl" style="--d1:' +
    C[0] +
    ";--d2:" +
    C[1] +
    '"' +
    (just ? ' data-work="' + esc(exerciseKind(s, 0) || "") + '"' : "") +
    '><div class="wl-nav">' +
    (just
      ? '<button class="gl8 sm" data-a="wsDone" aria-label="Close">' + ICON.close + "</button>"
      : '<button class="gl8 sm" data-a="pageBack" aria-label="Back">' + ICON.back + "</button>") +
    "<b>" +
    WEEKDAY_NAMES[dt.getDay()] +
    " " +
    dt.getDate() +
    " " +
    MONTHS[dt.getMonth()].slice(0, 3) +
    "</b>" +
    (just ? '<button class="gl8 sm r" data-a="wsShare" data-id="' + s.id + '" aria-label="Share">' + ICON.share + "</button>" : "") +
    "</div>";
  // ended just now: the first screen is the body in fine lines (workout/finish-body.js)
  if (just) h += finishTopHtml(s, D, dt, list);
  else
    h +=
      workoutStage(s, litBodies(s)) +
      '<div class="wl-hd"><h1>' +
      esc(
        (s.name || "Workout")
          .split(" + ")
          .map(p => p.replace(/ /g, "\u00a0"))
          .join("\u00a0+ ")
      ) +
      "</h1><span>" +
      WEEKDAY_NAMES[dt.getDay()] +
      " " +
      dt.getDate() +
      " " +
      MONTHS[dt.getMonth()] +
      (when ? "<br>" + when : "") +
      "</span></div>" +
      trumpFinishHtml(s, D.sets, list.length);
  h +=
    (just
      ? ""
      : '<div class="wl-n">' +
        num("Workout time", sesMins(s), "min") +
        (D.vol ? num("Volume", niceNumber(D.vol), "kg") : num("Reps", niceNumber(D.reps), "")) +
        num("Sets", D.sets, "") +
        num("Exercises", list.length, "") +
        "</div>") +
    (just ? newBestsHtml(D.prs) : "") +
    (list.length ? '<h2 class="wl-h2">Exercises</h2>' : "") +
    '<div class="wl-l">';
  list.forEach(x => {
    const L = by[x.id].sort((a, b) => a.idx - b.idx),
      e = getEx(x.id) || {};
    h +=
      '<button class="wl-x" data-a="n4exd" data-k="l" data-i="' +
      esc(x.id) +
      '" data-x="' +
      esc(x.n) +
      '"><span class="wl-r"><img alt="" decoding="sync" src="' +
      exThumbSrc(x.id) +
      '"><b>' +
      esc(x.n) +
      "</b>" +
      moreSetsButton(L) +
      CARD_ARROW +
      "</span>" +
      setBoxes(L, e, x) +
      "</button>";
  });
  return dyeCard(h + '</div><div class="w23-end"></div></div>', PAGE);
}

// once the page moves, the list goes under a dark bar, so the back button never sits on a number; the day shows in it
// when the big title has gone
function updateWorkoutNav() {
  const pg = $("#page"),
    n = $("#page .wl-nav"),
    h = $("#page .wl-hd");
  if (!n || !h) return;
  const y = pg.scrollTop;
  n.classList.toggle("sc", y > 4);
  n.classList.toggle("tt", h.getBoundingClientRect().bottom < n.firstChild.getBoundingClientRect().bottom);
}
document.addEventListener(
  "scroll",
  e => {
    if (PAGE && /^w(log|sum)$/.test(PAGE.kind) && e.target === $("#page")) updateWorkoutNav();
  },
  { passive: true, capture: true }
);
ACT.wlogOpen = el => {
  haptic();
  openPage({ kind: "wlog", id: el.dataset.id });
};
