// The page of one finished workout: the lit body in its sky, the numbers, the sets.

// one workout from a list, drawn new. The page is a picture first: the front and back of the body with
// only the muscles this workout trained lit up, the name, three numbers, then one quiet row per exercise.
// The sets are behind a tap: a row opens and shows each set's weight and reps side by side.
const WLLOW = ["Glutes", "Quads", "Hamstrings", "Adductors", "Calves"];
function wlBodies(s) {
  const lit = {};
  sessionSets(s.id).forEach(x => {
    const m = (FOCUS[x.exId] || tagsOf(x.exId))[0],
      k = LV_W5M[m] || m;
    lit[k] = 1;
  });
  const on = Object.keys(lit).filter(m => W5VIEW.front.includes(m) || W5VIEW.back.includes(m));
  if (!on.length) return { h: "", c: "none" };
  // legs only: from the waist down; upper body only: from the head to the hips; both: the whole body
  const low = on.some(m => WLLOW.includes(m)),
    up = on.some(m => !WLLOW.includes(m) && m !== "Abs" && m !== "Obliques" && m !== "Lower Back" && m !== "Neck");
  const view = v =>
    '<div class="wl-b"><img alt="" decoding="sync" src="pictures/body/' +
    v +
    '-dark.webp">' +
    W5VIEW[v]
      .filter(m => lit[m])
      .map(m => {
        const u = "url(" + w5mk(v, m) + ")";
        return '<i style="background-image:url(pictures/body/' + v + "-lit.webp);-webkit-mask-image:" + u + ";mask-image:" + u + '"></i>';
      })
      .join("") +
    "</div>";
  return { h: view("front") + view("back"), c: low && !up ? "low" : low ? "all" : "up" };
}

// (Nit: "since I know that I need to click, I can click... could have been way more better") nothing hides behind a tap any
// more. Every set stands there with its weight and reps, the best one in the page's colour. The whole card, with Apple's round
// arrow, opens that exercise.
// every box has the same size and stands under the one above it, three to a row. With more than three sets three show, his best
// one always among them, and the small "+2 sets" beside the name opens the others in place
function wlShown(L, x) {
  if (L.length <= 3) return L.map(() => true);
  const b = L.findIndex(z => z.id === x.top.id);
  return L.map((_, i) => (b > 2 ? i < 2 || i === b : i < 3));
}
function wlSets(L, e, x) {
  const on = wlShown(L, x);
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
function wlSky(t, c) {
  const q = n6sun(t),
    v = n6skyVars(N6SKY.page, q),
    up = c === "up",
    night = q.alt < -4,
    h = night ? 0 : n6cl(Math.sin((Math.max(0, q.alt) * Math.PI) / 180) / Math.sin((q.top * Math.PI) / 180));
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
    n6st(v) +
    '"><div class="n6-air"><u></u><b>' +
    N6STARS.page.map(p => '<i style="left:' + p[0] + "%;top:" + p[1] + "%;width:" + p[2] + "px;height:" + p[2] + 'px"></i>').join("") +
    '</b><i class="n6-ml" style="--lt:' +
    n6halo(q, 26) +
    '"></i><i class="n6-sun"></i>' +
    n6moon(26, q.moon, q.south) +
    "</div></div>"
  );
}
const wlStage = (s, B) =>
  !B.h
    ? '<div class="wl-bs none"></div>'
    : '<div class="wl-st">' +
      wlSky(new Date(sesTime(s).a || s.d + "T08:00:00").getTime(), B.c) +
      '<div class="wl-bs sh ' +
      B.c +
      '" aria-hidden="true">' +
      B.h +
      '</div><div class="wl-bs ' +
      B.c +
      '">' +
      B.h +
      "</div></div>";
const wlMoreT = n => "+" + n + (n === 1 ? " set" : " sets"),
  wlMore = L =>
    L.length > 3
      ? '<span class="wl-mo" role="button" data-a="wlmore" data-n="' + (L.length - 3) + '">' + wlMoreT(L.length - 3) + "</span>"
      : "";
ACT.wlmore = el => {
  const x = el.closest(".wl-x"),
    o = x.classList.toggle("op");
  haptic();
  el.textContent = o ? "Less" : wlMoreT(+el.dataset.n);
};
function vWLog(id) {
  const s = S.sessions[id];
  if (!s) return "";
  const kind = iwKindDk(s.dayKey) || iwKind(s, 0),
    C = IWC[kind] || IWTEAL,
    D = iwSumData(s),
    dt = iwDT(s.d),
    B = wlBodies(s),
    by = {};
  sessionSets(s.id).forEach(x => (by[x.exId] = by[x.exId] || []).push(x));
  const T = sesTime(s),
    ap = t => String(t || "").replace(/\s*([ap]m)$/i, (_, q) => " " + q.toUpperCase()),
    t1 = ap(iwTime(T.a)),
    t2 = ap(iwTime(T.b)),
    when = t1 && t2 && t1 !== t2 ? (t1.slice(-2) === t2.slice(-2) ? t1.slice(0, -2).trim() : t1) + " to " + t2 : t1 || "";
  const num = (l, v, u) => "<div><span>" + l + "</span><b>" + v + (u ? "<small>" + u + "</small>" : "") + "</b></div>",
    list = D.ex.filter(x => (by[x.id] || []).length);
  let h =
    '<div class="wl kd-' +
    kind +
    '" style="--d1:' +
    C[0] +
    ";--d2:" +
    C[1] +
    '"><div class="wl-nav"><button class="gl8 sm" data-a="pageBack" aria-label="Back">' +
    ICON.back +
    "</button><b>" +
    N4WD[dt.getDay()] +
    " " +
    dt.getDate() +
    " " +
    N4MON[dt.getMonth()].slice(0, 3) +
    "</b></div>" +
    wlStage(s, B) +
    '<div class="wl-hd"><h1>' +
    esc(
      (s.name || "Workout")
        .split(" + ")
        .map(p => p.replace(/ /g, "\u00a0"))
        .join("\u00a0+ ")
    ) +
    "</h1><span>" +
    N4WD[dt.getDay()] +
    " " +
    dt.getDate() +
    " " +
    N4MON[dt.getMonth()] +
    (when ? "<br>" + when : "") +
    "</span></div>" +
    '<div class="wl-n">' +
    num("Workout time", sesMins(s), "min") +
    (D.vol ? num("Volume", iwNum(D.vol), "kg") : num("Reps", iwNum(D.reps), "")) +
    num("Sets", D.sets, "") +
    num("Exercises", list.length, "") +
    '</div><h2 class="wl-h2">Exercises</h2><div class="wl-l">';
  list.forEach(x => {
    const L = by[x.id].sort((a, b) => a.idx - b.idx),
      e = getEx(x.id) || {};
    h +=
      '<button class="wl-x" data-a="n4exd" data-k="' +
      kind +
      '" data-i="' +
      esc(x.id) +
      '" data-x="' +
      esc(x.n) +
      '"><span class="wl-r"><img alt="" decoding="sync" src="' +
      exThumbSrc(x.id) +
      '"><b>' +
      esc(x.n) +
      "</b>" +
      wlMore(L) +
      N4CHV +
      "</span>" +
      wlSets(L, e, x) +
      "</button>";
  });
  return n6dye(h + '</div><div class="w23-end"></div></div>', PAGE);
}

// once the page moves, the list goes under a dark bar, so the back button never sits on a number; the day shows in it
// when the big title has gone
function wlNav() {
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
    if (PAGE && PAGE.kind === "wlog" && e.target === $("#page")) wlNav();
  },
  { passive: true, capture: true }
);
ACT.wlogOpen = el => {
  haptic();
  openPage({ kind: "wlog", id: el.dataset.id });
};
