// The Strength card under the sets: the heaviest weight of each workout, as a line he can slide a finger along.
// It is always exactly as big as the card with the sets above it. The Average button stands under
// it, the same button as under the graphs of Home.

let strengthGraph = null;

// on a computer keyboard, Escape minimizes the workout the same way a swipe down does
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && PAGE && PAGE.kind === "log" && !openSheetName && !setPad && !numberPad) ACT.minimize();
});

// the drawing: as wide as the card inside its edges, the line between T and Bm, the days under it
let strengthTall = 270;
const strengthBox = () => {
  const W = Math.max(240, Math.min(innerWidth, 500) - 64),
    H = strengthTall - 92;
  return { W, H, T: 14, Bm: H - 40, Lx: 2, Rx: W - 2 };
};

let strengthAverageOn = false;
function strengthHtml(s, it, ex, tall) {
  strengthTall = Math.max(270, tall);
  let H = histFor(it.ex, s.id);
  const bw = ex.eq === "bw";
  const from = new Date();
  from.setDate(from.getDate() - 92);
  const f = isoDate(from),
    T0 = isoDate(new Date());
  H = oneRowPerDay(H.filter(x => x.d <= T0));
  const recent = H.filter(x => x.d >= f);
  H = recent.length >= 2 ? recent : H.slice(-12);
  // one workout: a flat line. None yet: an empty graph at 0
  if (H.length < 2) {
    const one = H[0] || { d: T0, sets: [{ kg: 0, reps: 0, rir: null }] };
    H = [one, one];
  }
  const B = H.map(x =>
      heaviestSet(
        x.sets.map(z => ({ kg: z.kg || 0, reps: z.reps || 0 })),
        bw
      )
    ), // the heaviest set he really did
    V = B.map(b => (bw ? b.reps : b.kg)),
    U = bw ? "reps" : "kg",
    DT = H.map(x => noonOf(x.d).toLocaleDateString("en-US", { month: "short", day: "numeric" })),
    AV = smoothAverage(V),
    mean = V.reduce((a, b) => a + b) / V.length,
    f1 = v => (bw ? String(Math.round(v)) : fmtNumber(v)) + "<small>" + U + "</small>";
  strengthGraph = { V, AV, DT, B, bw, f: f1, top: Math.max(...V), mean };
  return (
    '<div class="iw-card iw-str' +
    (V.every(v => !v) ? " st0" : "") +
    (strengthAverageOn ? " av" : "") +
    '" style="height:' +
    strengthTall +
    'px"><div class="st-hd"><div class="st-ht"><b>Strength</b><span id="stday" aria-live="polite">Last 3 months</span></div>' +
    '<div class="st-n"><b id="stavg">' +
    f1(mean) +
    '</b><span>Average</span></div><div class="st-n"><b id="stval">' +
    f1(strengthGraph.top) +
    '</b><span id="stlab">' +
    (bw ? "Most reps" : "Heaviest") +
    '</span></div></div><div class="sch" id="sch">' +
    strengthChart(V, DT, AV) +
    '</div></div><button class="st-av" data-a="iwStrAv" aria-pressed="' +
    strengthAverageOn +
    '">Average</button>'
  );
}

// where a value of the Strength graph stands: X(k) of workout k, Y(v) of a weight
function strengthScale(V, AV) {
  const { T, Bm, Lx, Rx } = strengthBox(),
    n = V.length,
    all = V.concat(AV),
    lo = Math.min(...all),
    hi = Math.max(...all),
    pad = Math.max(1, (hi - lo) * 0.5),
    mn = lo - pad,
    mx = hi;
  return { n, X: k => Lx + (k * (Rx - Lx)) / Math.max(1, n - 1), Y: v => T + (1 - (v - mn) / (mx - mn || 1)) * (Bm - T) };
}
function strengthChart(V, DT, AV) {
  const { W, H, Bm, Lx, Rx } = strengthBox(),
    { n, X, Y } = strengthScale(V, AV),
    d = smoothPath(V.map((v, k) => [X(k), Y(v)])),
    da = smoothPath(AV.map((v, k) => [X(k), Y(v)]));
  // three days under the line: the first, the last and the middle one, when they don't touch
  const lab = [];
  [
    [0, "start"],
    [n - 1, "end"],
    [n >= 5 ? Math.round((n - 1) / 2) : -1, "middle"],
  ].forEach(([k, anc]) => {
    if (k >= 0 && !lab.some(l => DT[l.k] === DT[k] || Math.abs(X(l.k) - X(k)) < 70)) lab.push({ k, anc });
  });
  const id = "sfv" + ++gradientCount,
    line = (x, a, b, c) => '<path class="' + c + '" d="M' + x.toFixed(1) + " " + a + "V" + b + '"/>';
  let ticks = "";
  const step = (Rx - Lx) / 14;
  for (let q = 0; q <= 14; q++) {
    const x = Lx + q * step;
    if (!lab.some(l => Math.abs(X(l.k) - x) < 5)) ticks += line(x, Bm + 9, Bm + 12, "stt");
  }
  lab.forEach(l => {
    const x = l.anc === "start" ? 0 : l.anc === "end" ? W : X(l.k);
    ticks +=
      line(X(l.k), Bm + 6, Bm + 14, "stt on") +
      '<text x="' +
      x.toFixed(1) +
      '" y="' +
      (Bm + 32) +
      '" class="sct" text-anchor="' +
      l.anc +
      '">' +
      DT[l.k] +
      "</text>";
  });
  return (
    '<svg width="' +
    W +
    '" height="' +
    H +
    '" viewBox="0 0 ' +
    W +
    " " +
    H +
    '"><defs><linearGradient id="' +
    id +
    '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sg1"/><stop offset="1" class="sg2"/></linearGradient></defs>' +
    '<path class="sar" d="' +
    d +
    "L" +
    X(n - 1).toFixed(1) +
    " " +
    Bm +
    "L" +
    Lx +
    " " +
    Bm +
    'Z" fill="url(#' +
    id +
    ')"/><path class="sln" d="' +
    d +
    '"/><path class="sav" pathLength="1" d="' +
    da +
    '"/><g class="scrub">' +
    line(0, 0, Bm, "sl") +
    '<circle class="sp" r="5"/></g>' +
    ticks +
    "</svg>"
  );
}

// a finger on the graph: the day, that workout's heaviest set, and the average there
function bindStrengthGlide() {
  const box = document.getElementById("sch");
  if (!box || box._sb || !strengthGraph) return;
  box._sb = 1;
  const D = strengthGraph,
    { n, X, Y } = strengthScale(D.V, D.AV),
    { Lx, Rx } = strengthBox(),
    svg = box.querySelector("svg"),
    mark = svg.querySelector(".scrub"),
    dot = svg.querySelector(".sp"),
    day = $("#stday"),
    val = $("#stval"),
    lab = $("#stlab"),
    avg = $("#stavg"),
    word = lab.textContent;
  let on = false,
    last = -1;
  const show = e => {
    const k = Math.max(
      0,
      Math.min(n - 1, Math.round((e.clientX - svg.getBoundingClientRect().left - Lx) / ((Rx - Lx) / Math.max(1, n - 1))))
    );
    if (k === last) return;
    if (last >= 0) haptic();
    last = k;
    mark.style.opacity = "1";
    mark.style.transform = "translateX(" + X(k).toFixed(1) + "px)";
    dot.setAttribute("cy", Y(D.V[k]).toFixed(1));
    day.textContent = D.DT[k];
    val.innerHTML = D.f(D.V[k]);
    lab.textContent = D.bw ? word : D.B[k].reps + " reps";
    if (strengthAverageOn) avg.innerHTML = D.f(D.AV[k]);
  };
  const done = () => {
    on = false;
    last = -1;
    mark.style.opacity = "0";
    day.textContent = "Last 3 months";
    val.innerHTML = D.f(D.top);
    lab.textContent = word;
    avg.innerHTML = D.f(D.mean);
  };
  box.addEventListener("pointerdown", e => {
    on = true;
    show(e);
  });
  box.addEventListener("pointermove", e => {
    if (on || e.pointerType === "mouse") show(e);
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach(ev => box.addEventListener(ev, done));
}

// a tap on Average draws the average line over the graph
ACT.iwStrAv = el => {
  strengthAverageOn = !strengthAverageOn;
  el.setAttribute("aria-pressed", strengthAverageOn);
  el.previousElementSibling.classList.toggle("av", strengthAverageOn);
  haptic();
};
const smoothAverage = V =>
  V.map((v, k) => {
    const w = V.slice(Math.max(0, k - 1), k + 2);
    return w.reduce((a, b) => a + b) / w.length;
  });
