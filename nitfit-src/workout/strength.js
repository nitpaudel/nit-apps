// The Strength part under the sets: his heaviest weight over time, as a line he can slide along.

// Strength, one page under the sets, three numbers, a soft line you can slide along
let strengthGraph = null;

// slide a finger along the graph: the three numbers show that day
// on a computer keyboard, Escape minimizes the workout the same way a swipe down does
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && PAGE && PAGE.kind === "log" && !openSheetName && !setPad && !numberPad) ACT.minimize();
});

const STRENGTH_BOX = { W: 330, T: 22, Bm: 136, Lx: 8, Rx: 322 };

// Strength: show or hide it, and a graph drawn like the Scale weight card
const STRENGTH_OPEN_KEY = "nitfit:strOpen";
const strengthIsOpen = () => {
  try {
    return localStorage.getItem(STRENGTH_OPEN_KEY) === "1";
  } catch (_) {
    return false;
  }
};

const easeOut = t => 1 - Math.pow(1 - t, 4);

let strengthAverageOn = false;
function strengthHtml(s, it, ex) {
  let H = histFor(it.ex, s.id);
  const bw = ex.eq === "bw",
    C = KIND_COLORS[exerciseKind(s, s.items.indexOf(it))];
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
  const best = x =>
    heaviestSet(
      x.sets.map(z => ({ kg: z.kg || 0, reps: z.reps || 0 })),
      bw
    ); // the heaviest set he really did
  const B = H.map(best),
    V = B.map(b => (bw ? b.reps : b.kg)),
    U = bw ? "reps" : "kg";
  const DT = H.map(x => noonOf(x.d).toLocaleDateString("en-US", { month: "short", day: "numeric" }));
  const AV = smoothAverage(V);
  const mean = V.reduce((a, b) => a + b) / V.length,
    pr = Math.max(...V),
    fm = v => (bw ? String(Math.round(v)) : fmtNumber(v));
  strengthGraph = { V, AV, DT, B, U, bw, f: fm, pr, mean, C };
  const n = V.length,
    last = n - 1,
    open = strengthIsOpen();
  return (
    '<div class="iw-card iw-str' +
    (V.every(v => !v) ? " st0" : "") +
    " s15" +
    (open ? "" : " cl") +
    (strengthAverageOn ? " av" : "") +
    '" style="--sc:' +
    C[0] +
    '"><div class="st-hd"><div class="st-ht"><span class="ct">Strength</span><span class="cs">' +
    (bw ? "Most reps each workout" : "Heaviest set each workout") +
    ", last 3 months</span></div>" +
    '<button class="st-tg" data-a="iwStrTg" aria-expanded="' +
    open +
    '" aria-label="Show or hide the graph">' +
    EYE_ICON +
    "</button></div>" +
    '<div class="st-bd"><div class="st-in"><div class="sc3"><div><span><i></i><em id="s3l">Last time</em></span><b class="pk" id="s3a">' +
    fm(V[last]) +
    "<small>" +
    U +
    "</small>" +
    (bw ? "" : '<small class="rp">× ' + B[last].reps + "</small>") +
    "</b></div>" +
    '<div><span><i class="g"></i>Average</span><b id="s3b">' +
    fm(mean) +
    "<small>" +
    U +
    "</small></b></div>" +
    '<div><span><i class="y"></i>PR</span><b id="s3c">' +
    fm(pr) +
    "<small>" +
    U +
    "</small></b></div></div>" +
    '<div class="st-date" id="s3d" aria-live="polite"></div><div class="sch" id="sch">' +
    strengthChart(V, DT, AV, C) +
    '</div><button class="st-av" data-a="iwStrAv">Average</button></div></div></div>'
  );
}

// where a value of the Strength graph stands: X(k) of workout k, Y(v) of a weight
function strengthScale(V, AV) {
  const { T, Bm, Lx, Rx } = STRENGTH_BOX,
    n = V.length,
    all = V.concat(AV),
    lo = Math.min(...all),
    hi = Math.max(...all),
    pad = Math.max(1, (hi - lo) * 0.18),
    mn = lo - pad,
    mx = hi + pad;
  return { n, X: k => Lx + (k * (Rx - Lx)) / Math.max(1, n - 1), Y: v => T + (1 - (v - mn) / (mx - mn)) * (Bm - T) };
}
function strengthChart(V, DT, AV, C) {
  C = C || KIND_COLORS.chest;
  const { W, T, Bm, Lx, Rx } = STRENGTH_BOX,
    n = V.length,
    { X, Y } = strengthScale(V, AV);
  const d = smoothPath(V.map((v, k) => [X(k), Y(v)])),
    da = smoothPath(AV.map((v, k) => [X(k), Y(v)]));
  const lab = [];
  const add = (k, anc) => {
    if (k < 0 || k >= n) return;
    if (lab.some(l => DT[l.k] === DT[k] || Math.abs(X(l.k) - X(k)) < 70)) return;
    lab.push({ k, anc });
  };
  add(0, "start");
  add(n - 1, "end");
  if (n >= 5) add(Math.round((n - 1) / 2), "middle");
  const ty = Bm + 11,
    tx = l => (l.anc === "start" ? Lx - 1 : l.anc === "end" ? Rx + 1 : X(l.k));
  let tl = lab
    .map(
      l =>
        '<line x1="' +
        X(l.k).toFixed(1) +
        '" x2="' +
        X(l.k).toFixed(1) +
        '" y1="' +
        (ty - 5) +
        '" y2="' +
        (ty + 5) +
        '" stroke="rgba(235,235,245,.6)" stroke-width="1.6" stroke-linecap="round"/>'
    )
    .join("");
  const step = (Rx - Lx) / Math.max(8, Math.round((Rx - Lx) / 12));
  for (let x = Lx; x <= Rx + 0.5; x += step)
    if (!lab.some(l => Math.abs(X(l.k) - x) < 5))
      tl += '<circle cx="' + x.toFixed(1) + '" cy="' + ty + '" r="1.15" fill="rgba(235,235,245,.38)"/>';
  const pr = V.lastIndexOf(Math.max(...V)); // the latest workout that reached the record
  const id = "sfv" + ++gradientCount;
  return (
    '<svg viewBox="0 0 ' +
    W +
    " " +
    (Bm + 36) +
    '" width="100%" style="display:block;margin-top:6px;overflow:visible">' +
    '<defs><linearGradient id="' +
    id +
    '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' +
    C[1] +
    '" stop-opacity=".34"/><stop offset=".75" stop-color="' +
    C[1] +
    '" stop-opacity=".07"/><stop offset="1" stop-color="' +
    C[1] +
    '" stop-opacity="0"/></linearGradient></defs>' +
    '<path class="sar" d="' +
    d +
    " L" +
    X(n - 1).toFixed(1) +
    " " +
    Bm +
    " L" +
    Lx +
    " " +
    Bm +
    ' Z" fill="url(#' +
    id +
    ')"/>' +
    '<path class="sln" d="' +
    d +
    '" fill="none" stroke="' +
    C[0] +
    '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<g class="sav"><path pathLength="1" d="' +
    da +
    '" fill="none" stroke="rgba(235,235,245,.66)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="' +
    X(n - 1).toFixed(1) +
    '" cy="' +
    Y(AV[n - 1]).toFixed(1) +
    '" r="3.6" fill="#8E8E93" stroke="#1C1C1E" stroke-width="2"/></g>' +
    '<circle class="sdot" cx="' +
    X(n - 1).toFixed(1) +
    '" cy="' +
    Y(V[n - 1]).toFixed(1) +
    '" r="4.5" fill="' +
    C[0] +
    '" stroke="#1C1C1E" stroke-width="2.5"/>' +
    '<g class="scrub" style="opacity:0"><line class="sl" x1="0" x2="0" y1="' +
    (T - 10) +
    '" y2="' +
    Bm +
    '" stroke="rgba(235,235,245,.45)" stroke-width="1"/>' +
    '<circle class="sp" r="5" fill="' +
    C[0] +
    '" stroke="#1C1C1E" stroke-width="2.5"/></g>' +
    tl +
    lab
      .map(l => '<text x="' + tx(l).toFixed(1) + '" y="' + (ty + 21) + '" class="sct" text-anchor="' + l.anc + '">' + DT[l.k] + "</text>")
      .join("") +
    '<circle class="sprd" cx="' +
    X(pr).toFixed(1) +
    '" cy="' +
    Y(V[pr]).toFixed(1) +
    '" r="3.4" fill="#30D158" stroke="#1C1C1E" stroke-width="1.6"/>' +
    '<circle class="savd" r="4.2" fill="#E5E5EA" stroke="#1C1C1E" stroke-width="2" style="opacity:0"/>' +
    "</svg>"
  );
}

// sliding along the graph shows that workout's real best set
// a finger on the Strength graph: the day, that workout's best set, and the average there
function bindStrengthGlide() {
  const box = document.getElementById("sch");
  if (!box || box._sb || !strengthGraph) return;
  box._sb = 1;
  const D = strengthGraph,
    { n, X, Y } = strengthScale(D.V, D.AV),
    { W, Lx, Rx } = STRENGTH_BOX,
    svg = box.querySelector("svg"),
    line = svg.querySelector(".scrub"),
    dot = svg.querySelector(".sdot"),
    avDot = svg.querySelector(".savd");
  const word = $("#s3l"),
    val = $("#s3a"),
    avg = $("#s3b"),
    day = $("#s3d"),
    u = "<small>" + D.U + "</small>",
    reps = b => (D.bw ? "" : '<small class="rp">× ' + b.reps + "</small>");
  let on = false,
    last = -1;
  const show = e => {
    const r = svg.getBoundingClientRect(),
      x = ((e.clientX - r.left) / r.width) * W,
      k = Math.max(0, Math.min(n - 1, Math.round((x - Lx) / ((Rx - Lx) / Math.max(1, n - 1)))));
    if (k === last) return;
    last = k;
    const sl = line.querySelector(".sl"),
      sp = line.querySelector(".sp"),
      b = D.B[k];
    line.style.opacity = "1";
    dot.style.opacity = "0";
    sl.setAttribute("x1", X(k));
    sl.setAttribute("x2", X(k));
    sp.setAttribute("cx", X(k));
    sp.setAttribute("cy", Y(D.V[k]));
    word.textContent = "That day";
    day.textContent = D.DT[k];
    day.classList.add("on");
    val.innerHTML = D.bw ? b.reps + "<small>reps</small>" : fmtKg(b.kg || 0) + "<small>kg</small>" + reps(b);
    if (strengthAverageOn) {
      avDot.setAttribute("cx", X(k).toFixed(1));
      avDot.setAttribute("cy", Y(D.AV[k]).toFixed(1));
      avDot.style.opacity = "1";
      avg.innerHTML = D.f(D.AV[k]) + u;
    }
  };
  const done = () => {
    on = false;
    last = -1;
    line.style.opacity = "0";
    dot.style.opacity = "1";
    avDot.style.opacity = "0";
    day.classList.remove("on");
    word.textContent = "Last time";
    val.innerHTML = D.f(D.V[n - 1]) + u + reps(D.B[n - 1]);
    avg.innerHTML = D.f(D.mean) + u;
  };
  box.addEventListener("pointerdown", e => {
    on = true;
    last = -1;
    show(e);
  });
  box.addEventListener("pointermove", e => {
    if (on || e.pointerType === "mouse") show(e);
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach(ev => box.addEventListener(ev, done));
}
ACT.iwStrAv = el => {
  const c = el.closest(".iw-str");
  strengthAverageOn = !strengthAverageOn;
  if (c) c.classList.toggle("av", strengthAverageOn);
  haptic();
};

// open and close in one smooth move: the card grows or shrinks, the graph fades, and the page follows
ACT.iwStrTg = el => {
  const c = el.closest(".iw-str");
  if (!c || c._run) return;
  const opening = c.classList.contains("cl"),
    pg = $("#page"),
    inner = c.querySelector(".st-in");
  el.setAttribute("aria-expanded", String(opening));
  try {
    localStorage.setItem(STRENGTH_OPEN_KEY, opening ? "1" : "0");
  } catch (_) {}
  haptic();
  const ys = pg ? pg.scrollTop : 0,
    h0 = c.offsetHeight;
  c.classList.toggle("cl", !opening);
  const h1 = c.offsetHeight;
  c.classList.toggle("cl", opening);
  if (pg) pg.scrollTop = ys;
  if (reducedMotion()) {
    c.classList.toggle("cl", !opening);
    return;
  }
  if (opening) c.classList.remove("cl");
  c.classList.add("anim");
  c._run = 1;
  c.style.height = h0 + "px";
  const y0 = pg ? pg.scrollTop : 0,
    r = c.getBoundingClientRect(),
    over = opening ? Math.max(0, r.top + h1 - (innerHeight - 110)) : 0;
  const D = opening ? 520 : 420,
    t0 = performance.now();
  if (inner) {
    inner.style.opacity = opening ? "0" : "1";
    inner.style.transform = opening ? "translateY(-10px)" : "none";
  }
  const tick = now => {
    const t = Math.min(1, (now - t0) / D),
      e = easeOut(t);
    c.style.height = (h0 + (h1 - h0) * e).toFixed(1) + "px";
    if (inner) {
      const o = opening ? Math.min(1, Math.max(0, (t - 0.12) / 0.6)) : Math.max(0, 1 - t / 0.45);
      inner.style.opacity = o.toFixed(3);
      inner.style.transform = "translateY(" + ((opening ? 1 - e : e) * -10).toFixed(1) + "px)";
    }
    if (over && pg) pg.scrollTop = y0 + over * e;
    if (t < 1) requestAnimationFrame(tick);
    else {
      c._run = 0;
      c.classList.remove("anim");
      c.style.height = "";
      if (!opening) c.classList.add("cl");
      if (inner) {
        inner.style.opacity = "";
        inner.style.transform = "";
      }
    }
  };
  requestAnimationFrame(tick);
};

// Strength: an eye to show or hide, an average that sits on the line, a green Best
const EYE_ICON =
  '<svg class="eo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.2"/></svg>' +
  '<svg class="ec" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.2"/><path d="M4 3.5l16 17" stroke-width="2.2"/></svg>';
const smoothAverage = V =>
  V.map((v, k) => {
    const w = V.slice(Math.max(0, k - 1), k + 2);
    return w.reduce((a, b) => a + b) / w.length;
  });
