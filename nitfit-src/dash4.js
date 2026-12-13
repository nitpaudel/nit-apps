// ---------------------------------------------------------------------------
// NitFit 14.0: the new dashboard section (Dec 2026 design, built in Figma).
// The screens come from dash4data.js (made by dash4/build_dash4.py).
// Every number on these screens is a dummy number for now, on purpose.
// Only the Home tab and the pages it opens use this. Workout, Progress,
// profile and the bottom tab bar are untouched.
// ---------------------------------------------------------------------------
const N4RK = ["D", "W", "M", "6M", "Y"];
const N4ST = {};                                    // per page: { r: range, avg: on/off, pick: bar index }
const n4st = k => N4ST[k] || (N4ST[k] = { r: (N4P[k].i || {}).def || "W", avg: false, pick: null });
function n4fmt(v) { if (v == null) return ""; const p = (Math.round(v * 10) / 10).toString().split("."); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ","); return p.join("."); }
const n4axis = v => v >= 1000 ? (v / 1000) + "k" : n4fmt(v);
function n4bars(r, avgOn, pick) {
  // 14.2: drawn like Apple's Steps chart. Grid lines stop where the numbers start, bars have a soft
  // light top, the Average line only covers the time that has data and fades in over grey bars.
  const n = r.bars.length, b0 = r.min || 0, top = r.max - b0, bw = r.bw || .6;
  let h = '<div class="n4-ch' + (avgOn ? " n4-avg" : "") + '"><div class="n4-pl" data-a="n4pick">';
  r.ticks.forEach(t => { h += '<span class="n4-hl" style="bottom:' + ((t - b0) / top * 100) + '%"><b>' + n4axis(t) + "</b></span>"; });
  (r.vl || []).forEach(x => { h += '<span class="n4-vl" style="left:' + (x * 100) + '%"></span>'; });
  h += '<div class="n4-bars">';
  if (r.line) h += n4line(r, n, b0, top, pick);
  else if (r.dots) r.bars.forEach((v, i) => { if (!v) return; const lo = r.lo[i], hi = r.hi[i];
    // weight, like Apple Health: a dot for one weigh-in, a soft capsule from lowest to highest for many
    h += '<em data-i="' + i + '" class="n4-dot' + (i === pick ? " n4-sel" : "") + '" style="left:' + ((i + .5) / n * 100) + "%;bottom:calc(" + ((lo - b0) / top * 100) + "% - 4px);height:calc(" + ((hi - lo) / top * 100) + '% + 8px)"></em>'; });
  else r.bars.forEach((v, i) => { if (!v) return; const w = bw / n * 100, l = (i + (1 - bw) / 2) / n * 100;
    h += '<em data-i="' + i + '"' + (i === pick ? ' class="n4-sel"' : "") + ' style="left:' + l + "%;width:" + w + "%;height:" + Math.max(.6, (v - b0) / top * 100) + '%"></em>'; });
  h += "</div>";
  if (r.avg && !r.line) { const f = r.avg.from || 0, l = (f + (1 - bw) / 2) / n * 100;
    h += '<span class="n4-av" style="bottom:' + ((r.avg.v - b0) / top * 100) + "%;left:" + l + '%"><b>' + r.avg.text + "</b></span>"; }
  if (r.empty) h += '<div class="n4-empty">' + r.empty + "</div>";
  h += '</div><div class="n4-xl">';
  (r.xl || []).forEach(s => { h += '<span class="' + (s.c ? "n4-c" : "") + (s.on ? " n4-on" : "") + '" style="left:' + (s.x * 100) + '%">' + s.t + "</span>"; });
  return h + "</div></div>";
}
// smooth curve through points (Catmull-Rom as cubic curves), like the dashboard Scale weight card
function n4smooth(P) {
  if (P.length < 2) return P.length ? "M" + P[0][0] + " " + P[0][1] : "";
  let d = "M" + P[0][0].toFixed(1) + " " + P[0][1].toFixed(1);
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    d += " C" + [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]].map(v => v.toFixed(1)).join(" ");
  }
  return d;
}
// 14.3: scale weight as a real line graph with very tiny dots; the Average curve draws in from the left
function n4line(r, n, b0, top, pick) {
  const X = i => (i + .5) / n * 1000, Y = v => (1 - (v - b0) / top) * 1000;
  const P = [], A = []; r.bars.forEach((v, i) => { if (v) { P.push([X(i), Y(v)]); A.push([X(i), Y(r.av[i])]); } });
  let h = '<svg class="n4-lg" viewBox="0 0 1000 1000" preserveAspectRatio="none"><path d="' + n4smooth(P) + '" vector-effect="non-scaling-stroke"/></svg>';
  if (A.length > 1) h += '<div class="n4-lgav"><svg viewBox="0 0 1000 1000" preserveAspectRatio="none"><path d="' + n4smooth(A) + '" vector-effect="non-scaling-stroke"/></svg></div>';
  if (!r.nodots) r.bars.forEach((v, i) => { if (v) h += '<i class="n4-lgd' + (i === pick ? " n4-sel" : "") + '" style="left:' + ((i + .5) / n * 100) + "%;bottom:" + ((v - b0) / top * 100) + '%"></i>'; });
  return h;
}
// the part of an inside page under the D W M 6M Y switch
function n4inner(k) {
  const cfg = N4P[k].i, st = n4st(k), r = cfg.ranges[st.r];
  const canAvg = !!r.avg && (cfg.avgRanges || []).indexOf(st.r) >= 0; if (!canAvg) st.avg = false;
  const unit = r.unit === undefined ? cfg.unit : r.unit;
  let lbl, val, u = unit, picked = false;
  if (!st.avg && st.pick != null && r.tips && r.kind === "bars" && r.bars[st.pick]) { lbl = r.tips[st.pick]; val = n4fmt(r.bars[st.pick]); picked = true; }
  else { st.pick = null; lbl = r.label; val = r.value; }
  if (picked && r.pu) u = r.pu;   // 14.5: Workouts bars are minutes (or hours), the heading counts workouts
  if (val === "1" && u && /s$/.test(u)) u = u.slice(0, -1);
  let h = '<div class="n4-hd' + (picked ? " n4-pick" : "") + '"><span>' + lbl + "</span><b>" + val + (u ? "<small>" + u + "</small>" : "") + "</b></div>";
  h += '<div id="n4viz">' + (r.kind === "html" ? r.html : n4bars(r, st.avg, st.pick)) + "</div>";
  h += '<div id="n4pill">' + (canAvg ? '<button class="n4-pill' + (st.avg ? " n4-on" : "") + '" data-a="n4avg">Average</button>'
    : (r.pill !== undefined ? r.pill : (cfg.avgRanges && cfg.avgRanges.length ? '<div class="n4-pill n4-off">Average</div>' : ""))) + "</div>";
  h += '<div id="n4below">' + ((cfg.below && (cfg.below[st.r] !== undefined ? cfg.below[st.r] : cfg.below.all)) || "") + "</div>";
  return h;
}
function n4seg(k) {
  const st = n4st(k), i = N4RK.indexOf(st.r);
  return '<div class="n4-seg"><i class="n4-th" style="transform:translateX(' + (i * 100) + '%)"></i>'
    + N4RK.map(x => '<button data-a="n4r" data-r="' + x + '" style="font-weight:' + (x === st.r ? 600 : 500) + '">' + x + "</button>").join("") + "</div>";
}
function n4wrap(k, body) { return '<div class="n4 ' + (N4P[k].c || "") + '" data-n4="' + k + '">' + body + "</div>"; }
// Home tab
function vDash4() {
  let h = N4P.n4dash.h;
  // 14.5 Morning weigh-in row: today's weight and how it moved, or a Log button when it is not in yet
  const t = today(), w = S.weights[t];
  let sub, rv;
  if (w) {
    const m = n4wmap(), pk = n4wprev(m, t), kg = +w.kg, df = pk ? Math.round((kg - m[pk]) * 10) / 10 : null;
    const when = pk === n4add(t, -1) ? "yesterday" : "last time";
    sub = df == null ? "Logged today" : df > 0 ? "Up " + df.toFixed(1) + " kg from " + when : df < 0 ? "Down " + (-df).toFixed(1) + " kg from " + when : "Same as " + when;
    rv = '<b class="n4-cc">' + kg.toFixed(1) + "<small>kg</small></b>" + N4RCH;
  } else { sub = "Not logged yet today"; rv = '<span class="n4-wlog">Log</span>'; }
  h = h.replace("@WSUB@", sub).replace("@WRV@", rv);
  // real things that still have to work: a workout in progress, and a storage warning
  let live = "";
  if (storageBroken) live += '<div class="d2bk"><i></i>' + esc(storageBroken) + "</div>";
  if (activeSession()) live += '<button class="d2p press" data-a="resume"><div class="m"><b>' + esc(activeSession().name) + "</b><span>Workout in progress</span></div><em>Resume</em></button>";
  if (live) h = h.replace('<div class="n4-dpad">', '<div class="n4-dpad"><div class="n4-live">' + live + "</div>");
  return n4wrap("n4dash", h);
}
// pages opened from the Home tab
function vPage4(k) {
  const P = N4P[k]; if (!P) return "";
  if (k === "n4score") return n4wrap(k, n4scorePage((PAGE && PAGE.day) || N4TODAY));
  if (k === "n4weighin") return n4wrap(k, P.h.replace('<div id="n4wi"></div>', '<div id="n4wi">' + n4wiBody() + "</div>"));
  let h = P.h.replace(/NitFit @VER@/g, "NitFit " + APP_VERSION);
  if (P.i) h = h.replace('<div id="app"></div>', n4seg(k) + '<div id="n4in">' + n4inner(k) + "</div>");
  return n4wrap(k, h);
}
// redraw only the part under the switch, so the switch can slide
function n4redraw() {
  const k = PAGE && PAGE.kind, box = $("#n4in"); if (!k || !box || !N4P[k] || !N4P[k].i) return;
  const st = n4st(k), seg = $("#page .n4-seg");
  if (seg) { $(".n4-th", seg).style.transform = "translateX(" + (N4RK.indexOf(st.r) * 100) + "%)"; $$("button", seg).forEach(b => { b.style.fontWeight = b.dataset.r === st.r ? "600" : "500"; }); }
  // Speed: the lists under the chart often stay the same when only the range or a bar changes.
  // Keep them and redraw only the chart part above them.
  const h = n4inner(k), j = h.indexOf('<div id="n4below">'), nb = $("#n4below", box);
  if (j > 0 && nb && box._n4b === h.slice(j)) {
    while (box.firstChild && box.firstChild !== nb) box.removeChild(box.firstChild);
    nb.insertAdjacentHTML("beforebegin", h.slice(0, j));
  } else { box.innerHTML = h; box._n4b = j > 0 ? h.slice(j) : null; }
}
ACT.n4go = el => openPage({ kind: el.dataset.k });
ACT.n4acct = () => openPage({ kind: "n4account" });
ACT.n4soon = () => toast("Not built yet");
ACT.n4you = () => { PAGE = null; STACK = []; TAB = "profile"; render(); };
ACT.n4r = el => { const k = PAGE && PAGE.kind; if (!k) return; const st = n4st(k); if (st.r === el.dataset.r) return; st.r = el.dataset.r; st.pick = null; haptic(); n4redraw(); };
ACT.n4avg = () => {
  const k = PAGE && PAGE.kind; if (!k) return; const st = n4st(k); st.avg = !st.avg; haptic();
  const ch = $("#n4in .n4-ch"), pill = $("#n4in .n4-pill"), hadPick = st.pick != null; st.pick = null;
  if (!ch || !pill || hadPick) return n4redraw();
  ch.classList.toggle("n4-avg", st.avg); pill.classList.toggle("n4-on", st.avg);
};
ACT.n4pick = (el, e) => {
  const k = PAGE && PAGE.kind; if (!k || !e) return; const st = n4st(k), r = N4P[k].i.ranges[st.r];
  if (st.avg || !r.tips || r.kind !== "bars") return;
  const rc = el.getBoundingClientRect(), i = Math.floor((e.clientX - rc.left) / rc.width * r.bars.length);
  if (i < 0 || i >= r.bars.length || !r.bars[i]) return;
  st.pick = st.pick === i ? null : i; n4redraw();
};

// ---------------------------------------------------------------------------
// 14.2: the Training score page works for any day, like Apple Fitness's day page:
// week strip of rings, swipe, a month ring calendar and a Share button.
// Dummy numbers come from N4DAY (one record per day, made by build_dash4.py).
// ---------------------------------------------------------------------------
const N4MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const N4WD = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const n4dt = s => { const p = s.split("-").map(Number); return new Date(p[0], p[1] - 1, p[2]); };
const n4iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const n4add = (s, n) => { const d = n4dt(s); d.setDate(d.getDate() + n); return n4iso(d); };
const n4mon0 = s => { const d = n4dt(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return n4iso(d); };   // Monday of that week
// 14.3: the Training score page uses the real today. Dummy days run to 11 Dec; any later day up to
// today gets a quiet dummy day (today itself: the day has only just begun, like Apple's morning ring)
(function n4fill() {
  const t = new Date(), real = t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
  let d = Object.keys(N4DAY).sort().pop();
  while (d < real) {
    const p = d.split("-").map(Number), x = new Date(p[0], p[1] - 1, p[2] + 1);
    d = x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0");
    let a = (+d.replace(/-/g, "")) >>> 0; const R = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
    const st = d === real ? 245 : 1500 + Math.round(R() * 5000), k = d === real ? 21 : 110 + Math.round(R() * 170);
    N4DAY[d] = { f: d === real ? .04 : +(.12 + R() * .2).toFixed(3), s: 0, x: [], t: "", k, kt: k + (d === real ? 380 : 800), st, di: +(st * .00073).toFixed(2), el: d === real ? 1 : 3 + Math.round(R() * 30), h: 0 };
  }
  window.N4REAL = real;
})();
const N4TODAY = window.N4REAL;
// a ring, the same maths as dial() in build_dash4.py. still: drawn finished, with no animation
function n4dial(size, w, f, kcls, arrow, still) {
  const m = size / 2, r = (size - w) / 2, c = 2 * Math.PI * r; f = Math.max(0, Math.min(1, f || 0));
  const half = (w / 2) / r * 180 / Math.PI, L = Math.max(.01, c * f - w), off = c - L, rot = Math.max(half, f * 360 - half);
  let s = '<svg class="dsv ' + kcls + '"' + (still ? "" : ' data-f="' + f.toFixed(5) + '" data-off="' + off.toFixed(3) + '" data-rot="' + rot.toFixed(3) + '"')
    + ' width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + " " + size + '">'
    + '<circle cx="' + m + '" cy="' + m + '" r="' + r.toFixed(2) + '" fill="none" stroke="var(--trk)" stroke-width="' + w + '"/>';
  if (f > 0) s += '<circle class="arc" cx="' + m + '" cy="' + m + '" r="' + r.toFixed(2) + '" fill="none" stroke="var(--c)" stroke-width="' + w + '" stroke-linecap="round" stroke-dasharray="' + c.toFixed(3)
    + '" stroke-dashoffset="' + (still ? off : c).toFixed(3) + '" transform="rotate(' + (-90 + half).toFixed(4) + " " + m + " " + m + ')"' + (still ? "" : ' style="transition:stroke-dashoffset .9s cubic-bezier(.25,.46,.2,1)"') + "/>";
  if (arrow && f > .004) s += '<g class="dbg" style="transform-origin:' + m + "px " + m + "px;" + (still ? "transform:rotate(" + rot + "deg)" : "transition:transform .9s cubic-bezier(.25,.46,.2,1)") + '"><g transform="translate(' + m + " " + (m - r).toFixed(2) + ") scale(" + (w / 19).toFixed(3)
    + ')"><g' + (still ? "" : ' class="n4-pop"') + '><path d="M-4.4 0h7.6M0.2 -3.4L3.6 0L0.2 3.4" fill="none" stroke="#000" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></g></g></g>';
  return s + "</svg>";
}
function n4rnd(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const n4pickOf = (R, a) => a[Math.floor(R() * a.length)];
// calories through the day: Apple's thin Move graph
function n4move(rec, iso) {
  const R = n4rnd(+iso.replace(/-/g, "")), v = [];
  for (let q = 0; q < 96; q++) {
    const h = q / 4; let x = 0;
    if (h >= 21) x = 0;
    else if (rec.h && h >= 7 && h < 7.85) x = n4pickOf(R, [38, 44, 52, 47, 41, 55, 49]);
    else if (rec.h && (h >= 6.5 && h < 7 || h >= 7.85 && h < 8.5)) x = n4pickOf(R, [14, 18, 11, 0]);
    else if (h >= 12.5 && h < 13.25 || h >= 17.5 && h < 18.25) x = n4pickOf(R, [9, 12, 16, 7]);
    else if (h >= 8.5 && h < 21) x = n4pickOf(R, [0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 5, 2, 6]);
    v.push(x);
  }
  const bars = v.map(x => "<i>" + (x ? '<em style="height:' + (x / 60 * 100).toFixed(1) + '%"></em>' : "<s></s>") + "</i>").join("");
  return '<div class="n4-mvg"><span class="n4-dl" style="top:0"></span><span class="n4-sc">60KCAL</span><span class="n4-dl" style="top:33%"></span><span class="n4-dl" style="top:66%"></span>'
    + '<div class="n4-gb" style="grid-template-columns:repeat(96,1fr)">' + bars + '</div></div><div class="n4-mgx"><span>12:00</span><span>6:00</span><span>12:00</span><span>6:00</span></div>'
    + '<div class="n4-mgt">TOTAL ' + n4fmt(rec.kt) + " KCAL</div>";
}
// week strip: M to S, a small ring per day; the day you are looking at sits in a grey circle, today's letter is orange
function n4week(iso) {
  const m0 = n4mon0(iso); let h = "";
  for (let i = 0; i < 7; i++) {
    const d = n4add(m0, i), rec = N4DAY[d], fu = d > N4TODAY;
    h += '<button class="n4-swd' + (d === iso ? " n4-on" : "") + (d === N4TODAY ? " n4-td" : "") + (fu || !rec ? " n4-fu" : "") + '"' + (fu || !rec ? "" : ' data-a="n4day" data-d="' + d + '"') + "><b>" + "MTWTFSS"[i] + "</b>"
      + n4dial(40, 8, rec && !fu ? rec.f : 0, "n4-k-score") + "</button>";
  }
  return h;
}
function n4ord(n) { const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
function n4dayword(iso) { return iso === N4TODAY ? "Today" : iso === n4add(N4TODAY, -1) ? "Yesterday" : n4dt(iso).getDate() + " " + N4MON[n4dt(iso).getMonth()].slice(0, 3); }
function n4title(iso) { const d = n4dt(iso); return (iso === N4TODAY ? "Today " : N4WD[d.getDay()] + " ") + d.getDate() + " " + N4MON[d.getMonth()].slice(0, 3) + " " + d.getFullYear(); }
function n4scorePage(iso) {
  const rec = N4DAY[iso] || N4DAY[N4TODAY];
  const body = rec.t ? '<div class="n4-bodyday' + (rec.t === "l" ? " n4-legs" : "") + '"><img decoding="async" src="r4/day-' + rec.t + '-front.webp" alt=""><img decoding="async" src="r4/day-' + rec.t + '-back.webp" alt=""></div>' : '<div class="n4-rest">' + (iso === N4TODAY ? "No workout yet" : "Rest day") + "</div>";
  const mx = Math.max(5, ...rec.x);
  const exd = rec.x.length ? '<div class="n4-eb" style="grid-template-columns:repeat(' + rec.x.length + ',1fr)">' + rec.x.map(v => '<i><em style="height:' + (v / mx * 100).toFixed(1) + '%"></em></i>').join("")
    + '</div>' + n4exAxis(rec.x.length) : '<div class="n4-rest">' + (iso === N4TODAY ? "No workout yet" : "Rest day") + "</div>";
  return N4P.n4score.h.replace("@TITLE@", n4title(iso)).replace("@WEEK@", n4week(iso)).replace("@DIAL@", n4dial(256, 50, rec.f, "n4-k-score", true))
    .replace("@SCORE@", Math.round(rec.f * 100)).replace(/@DAYW@/g, n4dayword(iso)).replace("@SETS@", rec.s).replace("@BODY@", body)
    .replace("@EXN@", rec.x.length).replace("@EXD@", exd).replace("@KCAL@", rec.k).replace("@MOVE@", n4move(rec, iso))
    .replace("@STEPS@", n4fmt(rec.st)).replace("@DIST@", (+rec.di).toFixed(2)).replace("@ELEV@", rec.el);
}
// go to another day. dir: -1 = an earlier day (slides in from the left), 1 = a later day
function n4goDay(iso, dir) {
  if (!PAGE || PAGE.kind !== "n4score" || !N4DAY[iso] || iso > N4TODAY) return;
  const cur = PAGE.day || N4TODAY; if (iso === cur) return;
  PAGE.day = iso; haptic(); renderPage();
  const b = $("#n4day"); if (b) b.classList.add(dir == null ? (iso < cur ? "n4-inl" : "n4-inr") : dir < 0 ? "n4-inl" : "n4-inr");
}
ACT.n4day = el => n4goDay(el.dataset.d);
// swipe like Apple's day page: finger left to right = yesterday, right to left = the next day
let N4SX = 0, N4SY = 0;
document.addEventListener("touchstart", e => { if (!PAGE || PAGE.kind !== "n4score" || !e.touches[0] || $("#n4cal") || e.touches[0].clientX < 22) return; N4SX = e.touches[0].clientX; N4SY = e.touches[0].clientY; }, { passive: true });
document.addEventListener("touchend", e => {
  if (!PAGE || PAGE.kind !== "n4score" || !N4SX || !e.changedTouches[0]) return;
  const dx = e.changedTouches[0].clientX - N4SX, dy = e.changedTouches[0].clientY - N4SY; N4SX = 0;
  if (Math.abs(dx) < 56 || Math.abs(dy) > Math.abs(dx) * .7) return;
  const cur = PAGE.day || N4TODAY; n4goDay(n4add(cur, dx > 0 ? -1 : 1), dx > 0 ? -1 : 1);
}, { passive: true });

// ----- the ring calendar sheet (Apple Fitness's calendar), opened from the calendar button -----
function n4calHTML() {
  const first = Object.keys(N4DAY).sort()[0], cur = (PAGE && PAGE.day) || N4TODAY;
  let d = n4dt(first.slice(0, 8) + "01"), end = n4dt(N4TODAY); end = new Date(end.getFullYear(), end.getMonth() + 2, 0);   // through next month
  let h = "";
  while (d <= end) {
    const y = d.getFullYear(), mo = d.getMonth(), n = new Date(y, mo + 1, 0).getDate(), lead = (new Date(y, mo, 1).getDay() + 6) % 7;
    // like Apple: the month's short name on its own row, over the column of its first day
    h += '<section class="n4-cm" data-t="' + N4MON[mo] + " " + y + '"><div class="n4-cmh"><span style="grid-column:' + (lead + 1) + '">' + N4MON[mo].slice(0, 3) + '</span></div><div class="n4-cg">';
    for (let i = 0; i < lead; i++) h += "<i></i>";
    for (let k = 1; k <= n; k++) {
      const iso = n4iso(new Date(y, mo, k)), rec = N4DAY[iso], fu = iso > N4TODAY;
      h += '<button class="n4-cd' + (fu ? " n4-fu" : "") + (iso === N4TODAY ? " n4-td" : "") + (iso === cur ? " n4-cur" : "") + '"' + (rec && !fu ? ' data-a="n4calday" data-d="' + iso + '"' : "")
        + "><b>" + k + "</b>" + n4dial(36, 9, rec && !fu ? rec.f : 0, "n4-k-score", false, true) + "</button>";
    }
    h += "</div></section>"; d = new Date(y, mo + 1, 1);
  }
  return '<div class="n4 n4-calov" id="n4cal"><div class="n4-calsh"><div class="n4-calhd"><button class="n4-circ n4-calx" data-a="n4calx" aria-label="Close">'
    + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2 id="n4calt"></h2></div>'
    + '<div class="n4-calwk">' + "MTWTFSS".split("").map(l => "<span>" + l + "</span>").join("") + '</div><div class="n4-calsc" id="n4calsc">' + h + "</div></div></div>";
}
function n4calTitle() {
  const sc = $("#n4calsc"), t = $("#n4calt"); if (!sc || !t) return;
  const top = sc.getBoundingClientRect().top + sc.clientHeight * .3; let name = "";
  sc.querySelectorAll(".n4-cm").forEach(s => { if (s.getBoundingClientRect().top <= top) name = s.dataset.t; });
  if (!name) name = sc.querySelector(".n4-cm").dataset.t;
  if (t.textContent !== name) t.textContent = name;
}
ACT.n4cal = () => {
  if ($("#n4cal")) return; haptic();
  document.body.insertAdjacentHTML("beforeend", n4calHTML());
  const ov = $("#n4cal"), sc = $("#n4calsc"), cur = (PAGE && PAGE.day) || N4TODAY;
  // open on the month of the day you are looking at, with that week in view
  const el = sc.querySelector(".n4-cur") || sc.querySelector(".n4-td");
  if (el) sc.scrollTop = Math.max(0, el.offsetTop - sc.clientHeight * .45);
  n4calTitle(); sc.addEventListener("scroll", n4calTitle, { passive: true });
  requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add("n4-open")));
};
ACT.n4calx = () => { const ov = $("#n4cal"); if (!ov) return; ov.classList.remove("n4-open"); setTimeout(() => ov.remove(), 380); };
ACT.n4calday = el => { const d = el.dataset.d; ACT.n4calx(); if (PAGE && PAGE.kind === "n4score") n4goDay(d); };

// ----- Share: like Apple, the iPhone share sheet with a picture of that day's ring and the date -----
ACT.n4share = async () => {
  const iso = (PAGE && PAGE.day) || N4TODAY, rec = N4DAY[iso]; if (!rec) return;
  const d = n4dt(iso), long = d.getDate() + " " + N4MON[d.getMonth()] + " " + d.getFullYear(), short = d.getDate() + " " + N4MON[d.getMonth()].slice(0, 3);
  const text = "Check out my training score from " + short;
  let file = null;
  try {
    const S = 720, cv = document.createElement("canvas"); cv.width = S; cv.height = S;
    let g; try { g = cv.getContext("2d", { colorSpace: "display-p3" }); } catch (e) { g = null; } if (!g) g = cv.getContext("2d");
    const p3 = CSS.supports && CSS.supports("color", "color(display-p3 1 1 1)");
    const col = p3 ? "color(display-p3 .924 .400 .130)" : "#FA5F00", trk = p3 ? "color(display-p3 .27 .12 .05)" : "#43200C";
    g.fillStyle = "#000"; g.fillRect(0, 0, S, S);
    const cx = S / 2, cy = S * .45, w = 150, r = 300 - w / 2, f = Math.max(0, Math.min(1, rec.f));
    g.lineWidth = w; g.lineCap = "round"; g.strokeStyle = trk; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
    const a0 = -Math.PI / 2, a1 = a0 + Math.PI * 2 * f;
    if (f > 0) { g.strokeStyle = col; g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke();
      // the arrow on the start of the ring, like Apple's ring
      g.save(); g.translate(cx + r * Math.cos(a0), cy + r * Math.sin(a0)); g.rotate(a0 + Math.PI / 2); g.scale(w / 19, w / 19);
      g.strokeStyle = "#000"; g.lineWidth = 1.65; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(-4.4, 0); g.lineTo(3.2, 0); g.moveTo(.2, -3.4); g.lineTo(3.6, 0); g.lineTo(.2, 3.4); g.stroke(); g.restore(); }
    g.textAlign = "center"; g.fillStyle = col; g.font = "600 92px -apple-system, system-ui, sans-serif"; g.fillText(Math.round(f * 100) + "/100", cx, S * .86);
    g.fillStyle = "rgba(235,235,245,.6)"; g.font = "400 44px -apple-system, system-ui, sans-serif"; g.fillText(long, cx, S * .935);
    const blob = await new Promise(res => cv.toBlob(res, "image/png"));
    if (blob) file = new File([blob], "Training score.png", { type: "image/png" });
  } catch (e) { file = null; }
  try {
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: text, text });
    else if (navigator.share) await navigator.share({ text });
    else if (file) { const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
  } catch (e) { /* closed the share sheet */ }
};

// 14.4: back swipe on the inside pages, like iOS: a finger moving left to right from anywhere on the
// page (the middle too, either thumb) drags the page and lets go back. Up-and-down scrolling still wins
// when the finger moves more up or down. Not on the Training score page, where a swipe changes the day.
let N4EX = null, N4EY = 0, N4EDX = 0, N4ET = 0, N4EON = false;
document.addEventListener("touchstart", e => {
  N4EX = null; N4EON = false; const t = e.touches[0];
  if (!t || e.touches.length > 1 || !PAGE || !PAGE.kind || !PAGE.kind.startsWith("n4") || PAGE.kind === "n4score" || $("#n4cal")) return;
  N4EX = t.clientX; N4EY = t.clientY; N4EDX = 0; N4ET = Date.now();
}, { passive: true });
document.addEventListener("touchmove", e => {
  if (N4EX == null || !e.touches[0]) return;
  const dx = e.touches[0].clientX - N4EX, dy = e.touches[0].clientY - N4EY, pg = $("#page");
  if (!N4EON) {
    if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { N4EX = null; return; }   // scrolling
    if (dx > 10 && dx > Math.abs(dy) * 1.2) { N4EON = true; pg.style.transition = "none"; }
    else return;
  }
  e.preventDefault();
  N4EDX = Math.max(0, dx); pg.style.transform = "translateX(" + N4EDX + "px)";
}, { passive: false });
document.addEventListener("touchend", () => {
  if (N4EX == null) return; N4EX = null; if (!N4EON) return; N4EON = false;
  const pg = $("#page"), w = pg.clientWidth || 390, fast = N4EDX > 50 && Date.now() - N4ET < 260;
  pg.style.transition = "transform .28s cubic-bezier(.25,1,.5,1)";
  if (N4EDX > w * .3 || fast) {
    pg.style.transform = "translateX(" + w + "px)";
    setTimeout(() => { pg.style.transition = "none"; pg.style.transform = ""; ACT.pageBack(); setTimeout(() => { pg.style.transition = ""; }, 30); }, 240);
  } else { pg.style.transform = ""; setTimeout(() => { pg.style.transition = ""; }, 300); }
});
document.addEventListener("touchcancel", () => { if (N4EON) { const pg = $("#page"); pg.style.transition = ""; pg.style.transform = ""; } N4EX = null; N4EON = false; });

// ---------------------------------------------------------------------------
// 14.5 (Nit, 13 Dec): date axes like the Scale weight card: a tall tick at the start, the middle and
// the end, each with its label, and calm, evenly spaced small dots between them (never crowded).
// ---------------------------------------------------------------------------
function n4exAxis(n) {
  const pad = "padding:0 calc(50% / " + n + ")";
  if (n < 3) return '<div class="n4-ebt" style="' + pad + '"><i></i><span></span>' + (n > 1 ? "<i></i>" : "") + '</div><div class="n4-ebx" style="' + pad + '"><span>1st</span>' + (n > 1 ? "<span>" + n4ord(n) + "</span>" : "") + "</div>";
  const m = Math.round((n - 1) / 2), f = m / (n - 1);
  return '<div class="n4-ebt" style="' + pad + '"><i></i><span style="flex:' + m + '"></span><i></i><span style="flex:' + (n - 1 - m) + '"></span><i></i></div>'
    + '<div class="n4-ebx n4-ebx3" style="' + pad + '"><div><span>1st</span><span style="left:' + (f * 100).toFixed(2) + '%">' + n4ord(m + 1) + "</span><span>" + n4ord(n) + "</span></div></div>";
}

// ---------------------------------------------------------------------------
// 14.5 Weigh-in page, rebuilt in Apple's style (Nit, 13 Dec): a week strip at the top that shows which
// days have a weigh-in, the picked day's weight, one month at a time, and the streak.
// Sample weigh-ins come from N4WT; anything Nit really logs in NitFit wins over the sample.
// ---------------------------------------------------------------------------
const N4RCH = '<svg class="n4-rch" viewBox="0 0 8 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5l5 5-5 5"/></svg>';
function n4wmap() {
  const m = Object.assign({}, N4WT);
  try { Object.keys(S.weights || {}).forEach(k => { const w = S.weights[k]; if (w && +w.kg && !w.demo) m[k] = Math.round(+w.kg * 10) / 10; }); } catch (e) {}
  return m;
}
function n4wprev(m, iso) { let b = null; for (const k in m) if (k < iso && (b === null || k > b)) b = k; return b; }
// up = weighed more or the same as last time (full teal), dn = less (faded teal), miss = no weigh-in,
// td = today with nothing yet, fu = still to come
function n4wstate(m, iso) {
  if (iso > N4TODAY) return "fu";
  if (m[iso] == null) return iso === N4TODAY ? "td" : "miss";
  const p = n4wprev(m, iso); return p && m[iso] < m[p] ? "dn" : "up";
}
function n4wiBody() {
  const m = n4wmap(), sel = (PAGE && PAGE.wsel) || N4TODAY, mon = (PAGE && PAGE.wmon) || sel.slice(0, 7);
  // week strip, like the Training score page
  const m0 = n4mon0(sel); let wk = "";
  for (let i = 0; i < 7; i++) {
    const d = n4add(m0, i), s = n4wstate(m, d);
    wk += '<button class="n4-wid n4-w-' + s + (d === sel ? " n4-on" : "") + (d === N4TODAY ? " n4-td" : "") + '"' + (s === "fu" ? "" : ' data-a="n4wsel" data-d="' + d + '"')
      + "><b>" + "MTWTFSS"[i] + "</b><i>" + n4dt(d).getDate() + "</i></button>";
  }
  // the picked day
  const sd = n4dt(sel), kg = m[sel], p = n4wprev(m, sel), st = n4wstate(m, sel);
  const lbl = (sel === N4TODAY ? "Today" : N4WD[sd.getDay()]) + ", " + sd.getDate() + " " + N4MON[sd.getMonth()].slice(0, 3);
  let hd = '<div class="n4-wihd"><span>' + lbl + "</span>";
  if (kg != null) {
    const df = p ? Math.round((kg - m[p]) * 10) / 10 : null, pd = p ? n4dt(p) : null;
    const from = p === n4add(sel, -1) ? (sel === N4TODAY ? "yesterday" : N4WD[pd.getDay()]) : p ? pd.getDate() + " " + N4MON[pd.getMonth()].slice(0, 3) : "";
    hd += "<b>" + kg.toFixed(1) + "<small>kg</small></b><em>" + (df == null ? "First weigh-in" : df > 0 ? "Up " + df.toFixed(1) + " kg from " + from : df < 0 ? "Down " + (-df).toFixed(1) + " kg from " + from : "Same as " + from) + "</em></div>";
  } else if (st === "td") hd += '<b class="n4-no">Not logged yet</b></div><button class="n4-pill n4-c n4-wilog" data-a="weightSheet">Log today\'s weight</button>';
  else hd += '<b class="n4-no">No weigh-in</b><em>You did not weigh in this day</em></div>';
  // one month
  const y = +mon.slice(0, 4), mo = +mon.slice(5, 7) - 1, n = new Date(y, mo + 1, 0).getDate(), lead = (new Date(y, mo, 1).getDay() + 6) % 7;
  const first = Object.keys(N4WT).sort()[0].slice(0, 7), canPrev = mon > first, canNext = mon < N4TODAY.slice(0, 7);
  let g = ""; for (let i = 0; i < lead; i++) g += "<i></i>";
  let got = 0, past = 0;
  for (let k = 1; k <= n; k++) {
    const d = n4iso(new Date(y, mo, k)), s = n4wstate(m, d);
    if (s === "up" || s === "dn") got++;
    if (s !== "fu") past++;
    g += '<button class="n4-wic n4-w-' + s + (d === sel ? " n4-on" : "") + '"' + (s === "fu" ? "" : ' data-a="n4wsel" data-d="' + d + '"') + ">" + k + "</button>";
  }
  const CH = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="' + (d < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7") + '"/></svg>';
  const cal = '<div class="n4-wimc"><div class="n4-wimh"><h3>' + N4MON[mo] + " " + y + "</h3>"
    + '<button class="n4-wiar" data-a="n4wmon" data-m="-1" aria-label="Previous month"' + (canPrev ? "" : " disabled") + ">" + CH(-1) + "</button>"
    + '<button class="n4-wiar" data-a="n4wmon" data-m="1" aria-label="Next month"' + (canNext ? "" : " disabled") + ">" + CH(1) + "</button></div>"
    + '<div class="n4-wimw">' + "MTWTFSS".split("").map(l => "<span>" + l + "</span>").join("") + '</div><div class="n4-wimg" id="n4wimg">' + g + "</div>"
    + '<div class="n4-wileg"><span><i class="n4-w-up"></i>Up</span><span><i class="n4-w-dn"></i>Down</span><span><i class="n4-w-miss"></i>Missed</span></div></div>';
  // streak (up to today, or yesterday when today is not in yet) and this month
  let streak = 0, x = m[N4TODAY] != null ? N4TODAY : n4add(N4TODAY, -1); while (m[x] != null) { streak++; x = n4add(x, -1); }
  const tiles = '<div class="n4-witl"><div><span>Day streak</span><b>' + streak + "<small>" + (streak === 1 ? "day" : "days") + "</small></b></div>"
    + "<div><span>" + N4MON[mo] + "</span><b>" + got + "<small>of " + past + " days</small></b></div></div>";
  return '<div class="n4-wiwk">' + wk + "</div>" + hd + cal + tiles;
}
function n4wiRedraw(anim) {
  const box = $("#n4wi"); if (!box) return;
  box.innerHTML = n4wiBody();
  const g = $("#n4wimg"); if (g && anim) g.classList.add(anim);
}
ACT.n4wsel = el => {
  if (!PAGE || PAGE.kind !== "n4weighin") return; const d = el.dataset.d; if (!d || d > N4TODAY) return;
  const oldMon = PAGE.wmon || (PAGE.wsel || N4TODAY).slice(0, 7);
  PAGE.wsel = d; PAGE.wmon = d.slice(0, 7); haptic(); n4wiRedraw(PAGE.wmon === oldMon ? null : PAGE.wmon < oldMon ? "n4-inl" : "n4-inr");
};
ACT.n4wmon = el => {
  if (!PAGE || PAGE.kind !== "n4weighin") return;
  const cur = PAGE.wmon || (PAGE.wsel || N4TODAY).slice(0, 7), dir = +el.dataset.m;
  const d = new Date(+cur.slice(0, 4), +cur.slice(5, 7) - 1 + dir, 1), nm = n4iso(d).slice(0, 7);
  if (nm > N4TODAY.slice(0, 7) || nm < Object.keys(N4WT).sort()[0].slice(0, 7)) return;
  PAGE.wmon = nm; haptic(); n4wiRedraw(dir < 0 ? "n4-inl" : "n4-inr");
};
// after a weight is saved, the Weigh-in page shows it straight away
(function () {
  const sw = saveWeight; saveWeight = function (v) { const r = sw.apply(this, arguments); if (PAGE && PAGE.kind === "n4weighin") n4wiRedraw(); return r; };
  const sv = ACT.saveW; if (sv) ACT.saveW = function () { const r = sv.apply(this, arguments); if (PAGE && PAGE.kind === "n4weighin") n4wiRedraw(); return r; };
})();
