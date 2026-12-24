// ---------------------------------------------------------------------------
// NitFit 14.0: the new dashboard section (Dec 2026 design, built in Figma).
// The screens come from dash4data.js (made by dash4/build_dash4.py).
// Every number on these screens is a dummy number for now, on purpose.
// Only the Home tab and the pages it opens use this. Workout, Progress,
// profile and the bottom tab bar are untouched.
// ---------------------------------------------------------------------------
const N4RK = ["D", "W", "M", "6M", "Y"];
let N4STILL = false;   // 14.7: picking a bar redraws the graph without making it rise again
const N4ST = {};                                    // per page: { r: range, avg: on/off, pick: bar index }
const n4st = k => N4ST[k] || (N4ST[k] = { r: (N4P[k].i || {}).def || "W", avg: false, pick: null });
function n4fmt(v) { if (v == null) return ""; const p = (Math.round(v * 10) / 10).toString().split("."); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ","); return p.join("."); }
const n4axis = v => v >= 1000 ? (v / 1000) + "k" : n4fmt(v);
// 15.37: what a graph needs before a finger can glide on it, and the marks under the finger, like the Strength graph:
// a thin line through the picked point (it stops on top of a bar), a dot on a line graph, and a grey dot on the Average line
// 15.48 (Nit: "some is bigger, some is smaller"): every column of a graph is the same width. 6M and Y are whole calendar months up to
// this one, side by side, and a week stands at its real place inside its month: g = the weeks (their days), xs = where each one stands (0 to 1),
// xl and vl = the letters and lines, now = where today is. M is 30 days in five columns of six days.
function n4months(nm, mon) {
  const T = typeof N4REAL === "string" ? N4REAL : N4TODAY, t = n4dt(T), y = t.getFullYear(), m = t.getMonth(), iso = (a, b) => { const d = new Date(a, b, 1, 12); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); };
  const ms = [...Array(nm)].map((_, i) => iso(y, m - nm + 1 + i)), first = ms[0] + "-01", dim = k => new Date(+k.slice(0, 4), +k.slice(5), 0).getDate(), g = [], xs = [];
  for (let w = n4add(first, -((n4dt(first).getDay() + 7 - mon) % 7)), left = []; w <= T; w = n4add(w, 7)) {
    const ds = [...Array(7)].map((_, k) => n4add(w, k)).filter(d => d >= first), mid = n4add(w, 3); if (mid < first) { left = ds; continue; }
    const mi = Math.min(nm - 1, Math.max(0, ms.indexOf(mid.slice(0, 7)) < 0 ? nm - 1 : ms.indexOf(mid.slice(0, 7)))), inM = mid.slice(0, 7) === ms[mi], day = inM ? +mid.slice(8) : dim(ms[mi]), j = Math.ceil(day / 7) - 1, d0 = (day - 1) % 7 + 1, k = Math.floor((dim(ms[mi]) - d0) / 7) + 1;
    g.push(left.concat(ds)); xs.push((mi + (Math.min(j, k - 1) + .5) / k) / nm); left = [];
  }
  return { g, xs, ms, from: first, now: (nm - 1 + +T.slice(8) / dim(ms[nm - 1])) / nm, xl: ms.map((q, i) => ({ x: i / nm, t: N4MON[+q.slice(5) - 1][0] })), vl: [...Array(nm + 1)].map((_, i) => i / nm) };
}
const n4five = mo => ({ vl: [0, .2, .4, .6, .8, 1], xl: [0, 6, 12, 18, 24].map(i => ({ x: i / 30, t: String(n4dt(mo[i]).getDate()) })) });
const n4at = (r, i) => r.xs ? r.xs[i] : (i + .5) / r.bars.length;   // the middle of bar or point i, from 0 to 1
const n4can = r => !!(r.tips && r.kind === "bars" && r.bars.some(v => v));
function n4marks(r, i, avgOn) {
  const n = r.bars.length, b0 = r.min || 0, top = r.max - b0, v = r.bars[i], x = (n4at(r, i) * 100).toFixed(3) + "%", y = u => Math.max(0, (u - b0) / top * 100).toFixed(3) + "%";
  return '<i class="n4-sl" style="left:' + x + ";bottom:" + (r.line ? "0" : y(v)) + '"></i>'
    + (r.line ? '<i class="n4-sd" style="left:' + x + ";bottom:" + y(v) + '"></i>' : "")
    + (r.line && avgOn && r.av && r.av[i] ? '<i class="n4-sd n4-sa" style="left:' + x + ";bottom:" + y(r.av[i]) + '"></i>' : "");
}
function n4bars(r, avgOn, pick) {
  // 14.2: drawn like Apple's Steps chart. Grid lines stop where the numbers start, bars have a soft
  // light top, the Average line only covers the time that has data and fades in over grey bars.
  const n = r.bars.length, b0 = r.min || 0, top = r.max - b0, bw = r.bw || .6;
  let h = '<div class="n4-ch' + (avgOn ? " n4-avg" : "") + (pick != null ? " n4-gon" : "") + (N4STILL ? " n4-still" : "") + '"><div class="n4-pl' + (n4can(r) ? " n4-gl" : "") + '">';
  r.ticks.forEach(t => { h += '<span class="n4-hl" style="bottom:' + ((t - b0) / top * 100) + '%"><b>' + n4axis(t) + "</b></span>"; });
  (r.vl || []).forEach(x => { h += '<span class="n4-vl" style="left:' + (x * 100) + '%"></span>'; });
  h += '<div class="n4-bars">';
  if (r.line) h += n4line(r, n, b0, top, pick);
  else if (r.dots) r.bars.forEach((v, i) => { if (!v) return; const lo = r.lo[i], hi = r.hi[i];
    // weight, like Apple Health: a dot for one weigh-in, a soft capsule from lowest to highest for many
    h += '<em data-i="' + i + '" class="n4-dot' + (i === pick ? " n4-sel" : "") + '" style="left:' + (n4at(r, i) * 100) + "%;bottom:calc(" + ((lo - b0) / top * 100) + "% - 4px);height:calc(" + ((hi - lo) / top * 100) + '% + 8px)"></em>'; });
  else r.bars.forEach((v, i) => { if (!v) return; const w = bw / n * 100, l = n4at(r, i) * 100 - w / 2;
    h += '<em data-i="' + i + '"' + (i === pick ? ' class="n4-sel"' : "") + ' style="left:' + l + "%;width:" + w + "%;height:" + Math.max(.6, (v - b0) / top * 100) + '%"></em>'; });
  h += "</div>";
  if (r.avg && !r.line) { const f = r.avg.from || 0, l = (n4at(r, f) - bw / n / 2) * 100;
    h += '<span class="n4-av" style="bottom:' + ((r.avg.v - b0) / top * 100) + "%;left:" + l + '%"><b>' + r.avg.text + "</b></span>"; }
  if (r.empty) h += '<div class="n4-empty">' + r.empty + "</div>";
  h += '<div class="n4-mk">' + (pick != null && !avgOn ? n4marks(r, pick, false) : "") + "</div>";
  h += '</div><div class="n4-xl">';
  (r.xl || []).forEach(s => { h += '<span class="' + (s.c ? "n4-c" : "") + (s.on ? " n4-on" : "") + '" style="left:' + (s.x * 100) + '%">' + s.t + "</span>"; });
  return h + "</div></div>";
}
// smooth curve through points (Catmull-Rom as cubic curves), like the dashboard Scale weight card
function n4smooth(P) {
  // 14.6: a monotone curve (Fritsch-Carlson): smooth, but it never dips below or rises above the
  // points it joins, so a flat run that then climbs looks flat and then climbs, with no fake dip
  if (P.length < 2) return P.length ? "M" + P[0][0] + " " + P[0][1] : "";
  const n = P.length, dx = [], m = [], t = [];
  for (let i = 0; i < n - 1; i++) { dx[i] = P[i + 1][0] - P[i][0]; m[i] = dx[i] ? (P[i + 1][1] - P[i][1]) / dx[i] : 0; }
  t[0] = m[0]; t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : 3 * (dx[i - 1] + dx[i]) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]);
  let d = "M" + P[0][0].toFixed(1) + " " + P[0][1].toFixed(1);
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += " C" + [P[i][0] + h, P[i][1] + t[i] * h, P[i + 1][0] - h, P[i + 1][1] - t[i + 1] * h, P[i + 1][0], P[i + 1][1]].map(v => v.toFixed(1)).join(" ");
  }
  return d;
}
// a real line graph, no dots or rings on it (15.40, Nit); the Average curve draws in from the left
function n4line(r, n, b0, top, pick) {
  const cy = r.cy, now = cy ? (r.now != null ? r.now : cy.to / n) * 1000 : 0, X = i => { const x = n4at(r, i) * 1000; return cy ? Math.min(x, now) : x; }, Y = v => (1 - (v - b0) / top) * 1000;
  const P = [], A = [], at = []; r.bars.forEach((v, i) => { if (v) { P.push([X(i), Y(v)]); at.push(i); if (r.av) A.push([P[P.length - 1][0], Y(r.av[i])]); } });
  // 15.42 (Nit, 24 Dec): Scale weight runs to today on every range as one solid line. Over days with no weigh-in the last weight simply carries on
  if (cy && cy.v && (!at.length || at[0] > 0) && cy.pre) { const q = [X(0), Y(cy.pre)]; P.unshift(q); if (A.length) A.unshift([q[0], A[0][1]]); }
  if (cy && cy.v && P.length && now - P[P.length - 1][0] > 1) { P.push([now, P[P.length - 1][1]]); if (A.length) A.push([now, A[A.length - 1][1]]); }
  const one = P.length === 1; if (one) { const [x, y] = P[0]; P.unshift([Math.max(0, x - 70), y]); }   // 15.40: a single value is a short flat line
  let h = "";
  if (r.fill && at.length > 1) h += '<svg class="n4-lg n4-lf" viewBox="0 0 1000 1000" preserveAspectRatio="none"><defs><linearGradient id="n4lf" x1="0" y1="' + Math.min(...P.map(q => q[1])).toFixed(0) + '" x2="0" y2="1000" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="var(--c)" stop-opacity=".28"/><stop offset="1" stop-color="var(--c)" stop-opacity="0"/></linearGradient></defs><path d="' + n4smooth(P) + " L" + P[P.length - 1][0] + " 1000 L" + P[0][0] + ' 1000 Z"/></svg>';   // 15.38: soft fill under the line, like the graph in Apple's new Health app
  h += '<svg class="n4-lg" viewBox="0 0 1000 1000" preserveAspectRatio="none"><path d="' + n4smooth(P) + '" vector-effect="non-scaling-stroke"/></svg>';
  if (A.length === 1) { A[0][0] = 0; A.push([1000, A[0][1]]); }   // 15.37: one workout in the range still gets its Average line
  if (A.length > 1) h += '<div class="n4-lgav"><svg viewBox="0 0 1000 1000" preserveAspectRatio="none"><path d="' + n4smooth(A) + '" vector-effect="non-scaling-stroke"/></svg></div>';
  return h;
}
const n4pday = k => PAGE && PAGE.kind === k && PAGE.day && PAGE.day !== N4TODAY && N4P[k].i.dayR ? PAGE.day : null;   // 15.39: D for the day you came from
const n4rng = (k, st) => { const R = N4P[k].i.ranges, d = st.r === "D" && n4pday(k); if (d) return N4P[k].i.dayR(d); return (n4wsd() && R[st.r + "_m"]) || R[st.r]; };
// the heading over a graph: the range's own total, or the bar or point i with its date
function n4head(cfg, r, i, avgOn) {
  let u = r.unit === undefined ? cfg.unit : r.unit, lbl = r.label, val = r.value; const f = r.fv || n4fmt;
  if (i != null) { lbl = r.tips[i]; val = f(r.bars[i]); if (r.pu) u = r.pu;   // 14.5: Workouts bars are minutes (or hours), the heading counts workouts
  }
  if (r.ex) return n4exhead(r, i, u, f);
  if (u === "workouts" || u === "exercises") { lbl = u[0].toUpperCase() + u.slice(1) + (lbl === "Total" || lbl === "Today" ? "" : ", " + lbl); u = ""; }   // 15.49 (Nit: "it's just too long"): the long word stands small above the number
  if (val === "1" && u && /s$/.test(u)) u = u.slice(0, -1);
  const la = avgOn && r.line && r.av ? r.av.filter(Boolean).pop() : 0;   // 15.48: with Average on, its number stands on the right in the colour of its line
  if (la) return "<div class=\"n4-hd2 n4-hda\"><span>Average</span><b>" + f(i != null && r.av[i] ? r.av[i] : la) + (u ? "<small>" + u + "</small>" : "") + "</b></div><span>" + lbl + "</span><b>" + val + (u ? "<small>" + u + "</small>" : "") + "</b>";
  const sd = i == null && r.side ? '<div class="n4-hd2"><span>' + r.side[0] + "</span><b>" + r.side[1] + "</b></div>" : "";   // 15.46: what the bars show, when that is not what is counted
  return sd + "<span>" + lbl + "</span><b>" + val + (u ? "<small>" + u + "</small>" : "") + "</b>";
}
// 15.49: the head of an exercise page. The big number is what he could lift one time, worked out from a set, so it always says so, and the real
// set stands next to it. Both follow the finger; the date takes the place of the one plain line about the graph. ex: { t, s, sets, days, when, by }
function n4exhead(r, i, u, f) {
  const x = r.ex, j = i != null ? i : r.bars.reduce((b, v, k) => v > (b < 0 ? 0 : r.bars[b]) ? k : b, -1), z = x.sets[j];
  return (z && !x.bw ? '<div class="n4-hd2 n4-hxs"><span>' + (i != null && x.by ? "Set " + (i + 1) : "Best set") + "</span><b>" + n4fmt(z.kg) + "<small>kg</small><u>×</u>" + z.reps + "</b></div>" : "")
    + "<span>" + x.t + "</span><b>" + (j < 0 ? "0" : f(r.bars[j])) + (u ? "<small>" + (x.bw && j >= 0 && r.bars[j] === 1 ? "rep" : u) + "</small>" : "") + "</b>"
    + "<p>" + (i != null ? x.days[i] : (x.when ? x.when + " · " : "") + x.s) + "</p>";
}
// with Average on, an exercise page writes the average number inside the button, at the end of it
const n4pillT = (r, on, i) => { const L = on && r.ex && r.av ? r.av.filter(Boolean) : []; return "Average" + (L.length ? "<em>" + (r.fv || n4fmt)(i != null && r.av[i] ? r.av[i] : L[L.length - 1]) + "<small>" + (r.ex.bw ? "reps" : "kg") + "</small></em>" : ""); };
// the part of an inside page under the D W M 6M Y switch
function n4inner(k) {
  const cfg = N4P[k].i, st = n4st(k), r = n4rng(k, st);
  const canAvg = !!r.avg && (cfg.avgRanges || []).indexOf(st.r) >= 0; if (!canAvg) st.avg = false;
  if (st.avg || st.pick == null || !n4can(r) || !r.bars[st.pick]) st.pick = null;
  let h = '<div class="n4-hd' + (st.pick != null ? " n4-pick" : "") + '">' + n4head(cfg, r, st.pick, st.avg) + "</div>";
  h += '<div id="n4viz">' + (r.kind === "html" ? r.html : n4bars(r, st.avg, st.pick)) + "</div>";
  h += '<div id="n4pill">' + (canAvg ? '<button class="n4-pill' + (st.avg ? " n4-on" : "") + '" data-a="n4avg">' + n4pillT(r, st.avg) + "</button>"
    : (r.pill !== undefined ? r.pill : (cfg.avgRanges && cfg.avgRanges.length ? '<div class="n4-pill n4-off">Average</div>' : ""))) + "</div>";
  h += '<div id="n4below">' + (st.r === "D" && n4pday(k) ? cfg.dayBelow(n4pday(k)) : (cfg.below && (cfg.below[st.r] !== undefined ? cfg.below[st.r] : cfg.below.all)) || "") + "</div>";
  return h;
}
const n4rk = k => (N4P[k] && N4P[k].i && N4P[k].i.rk) || N4RK;   // 14.7: a page can have fewer ranges (Scale weight: W M 6M Y)
function n4seg(k) {
  const st = n4st(k), rk = n4rk(k); if (rk.indexOf(st.r) < 0) st.r = rk[0]; const i = rk.indexOf(st.r);
  return '<div class="n4-seg" style="grid-template-columns:repeat(' + rk.length + ',1fr)"><i class="n4-th" style="width:calc((100% - 4px) / ' + rk.length + ');transform:translateX(' + (i * 100) + '%)"></i>'
    + rk.map(x => '<button data-a="n4r" data-r="' + x + '"' + (x === st.r ? ' class="on"' : "") + ' style="font-weight:' + (x === st.r ? 600 : 500) + '">' + x + "</button>").join("") + "</div>";
}
function n4wrap(k, body) { return '<div class="n4 ' + (N4P[k].c || "") + '" data-n4="' + k + '">' + body + "</div>"; }
// Home tab
function vDash4() {
  let h = n4layout(N4P.n4dash.h);   // 14.8: your card order from Customize Dashboard
  h = h.replace(/(<a class="n4-avatar"[^>]*>)NI<\/a>/, (_, a) => a + n4avatar(44).replace(/^<span class="n4-pav"[^>]*>|<\/span>$/g, "") + "</a>");
  // 14.5 Morning weigh-in row: today's weight and how it moved, or a Log button when it is not in yet
  const t = today(), w = S.weights[t];
  let sub, rv;
  if (w) {
    const m = n4wmap(), pk = n4wprev(m, t), kg = +w.kg, df = pk ? Math.round((kg - m[pk]) * 10) / 10 : null;
    const when = pk === n4add(t, -1) ? "yesterday" : "last time";
    sub = df == null ? "Logged today" : df > 0 ? "Up " + df.toFixed(1) + " kg from " + when : df < 0 ? "Down " + (-df).toFixed(1) + " kg from " + when : "Same as " + when;
    rv = '<b class="n4-cc">' + kg.toFixed(1) + "<small>kg</small></b>" + N4RCH;
  } else { sub = "Not logged yet today"; rv = '<span class="n4-wlog">Log</span>'; }
  h = h.replace("@WSUB@", sub).replace("@WRV@", rv).replace("@WKCARD@", n4wkBody());
  // real things that still have to work: a workout in progress, and a storage warning
  let live = "";
  if (storageBroken) live += '<div class="d2bk"><i></i>' + esc(storageBroken) + "</div>";
  if (0 && activeSession()) live += '<button class="d2p press" data-a="resume"><div class="m"><b>' + esc(activeSession().name) + "</b><span>Workout in progress</span></div><em>Resume</em></button>";
  if (live) h = h.replace('<div class="n4-dpad">', '<div class="n4-dpad"><div class="n4-live">' + live + "</div>");
  return n4wrap("n4dash", h);
}
// pages opened from the Home tab
function vPage4(k) {
  if (k.startsWith("n4x") && !N4P[k]) n4xBuild(k);
  if (N4V[k]) return N4V[k]();   // 14.8: Settings, Customize Dashboard, Body details and their pages
  const P = N4P[k]; if (!P) return "";
  if (k === "n4score") return n4wrap(k, n4scorePage((PAGE && PAGE.day) || N4TODAY));
  if (k === "n4weighin") return n4wrap(k, P.h.replace('<div id="n4wi"></div>', '<div id="n4wi">' + n4wiBody() + "</div>"));
  let h = P.h.replace(/NitFit @VER@/g, "NitFit " + APP_VERSION).replace("@WKCARD@", n4wkBody());
  if (P.i) h = h.replace('<div id="app"></div>', n4seg(k) + '<div id="n4in">' + n4inner(k) + "</div>");
  return n4wrap(k, h);
}
// redraw only the part under the switch, so the switch can slide
function n4redraw() {
  const k = PAGE && PAGE.kind, box = $("#n4in"); if (!k || !box || !N4P[k] || !N4P[k].i) return;
  const st = n4st(k), seg = $("#page .n4-seg");
  if (seg) { $(".n4-th", seg).style.transform = "translateX(" + (n4rk(k).indexOf(st.r) * 100) + "%)"; $$("button", seg).forEach(b => { b.style.fontWeight = b.dataset.r === st.r ? "600" : "500"; b.classList.toggle("on", b.dataset.r === st.r); }); }
  // Speed: the lists under the chart often stay the same when only the range or a bar changes.
  // Keep them and redraw only the chart part above them.
  const h = n4inner(k), j = h.indexOf('<div id="n4below">'), nb = $("#n4below", box);
  if (j > 0 && nb && box._n4b === h.slice(j)) {
    while (box.firstChild && box.firstChild !== nb) box.removeChild(box.firstChild);
    nb.insertAdjacentHTML("beforebegin", h.slice(0, j));
  } else { box.innerHTML = h; box._n4b = j > 0 ? h.slice(j) : null; }
}
ACT.n4go = el => openPage({ kind: el.dataset.k });
ACT.n4soon = () => toast("Not built yet");
ACT.n4you = () => { PAGE = null; STACK = []; TAB = "profile"; render(); };
ACT.n4r = el => { const k = PAGE && PAGE.kind; if (!k) return; const st = n4st(k); if (st.r === el.dataset.r) return; st.r = el.dataset.r; st.pick = null; haptic(); n4redraw(); };
ACT.n4avg = () => {
  const k = PAGE && PAGE.kind; if (!k) return; const st = n4st(k); st.avg = !st.avg; haptic();
  const ch = $("#n4in .n4-ch"), pill = $("#n4in .n4-pill"), hadPick = st.pick != null; st.pick = null;
  if (!ch || !pill || hadPick) return n4redraw();
  ch.classList.toggle("n4-avg", st.avg); pill.classList.toggle("n4-on", st.avg); const hd = $("#n4in .n4-hd"); if (hd) hd.innerHTML = n4head(N4P[k].i, n4rng(k, st), null, st.avg); pill.innerHTML = n4pillT(n4rng(k, st), st.avg);
};
// 15.37 (Nit, 23 Dec): glide a finger along any graph, the same feel as the Strength graph. The number and the date follow
// the finger live, jumping between days that have something (empty days are skipped); let go and the total comes back.
// It works with Average on too. A quick tap still picks a bar and keeps it. Up and down still scrolls the page (pan-y).
let N4G = null;
function n4gAt(pl, r, x) {
  const rc = pl.getBoundingClientRect(), p = (x - rc.left) / rc.width; let k = -1, d = 1e9;
  r.bars.forEach((v, i) => { const q = Math.abs(n4at(r, i) - p); if (v && q < d) { d = q; k = i; } }); return k;
}
function n4gShow(i) {
  const box = $("#n4in"), k = PAGE && PAGE.kind; if (!N4G || !box || N4G.k !== k || !N4P[k] || !N4P[k].i) return;
  const cfg = N4P[k].i, st = n4st(k), r = n4rng(k, st), hd = $(".n4-hd", box), mk = $(".n4-mk", box), ch = $(".n4-ch", box); if (!hd || !mk || !ch) return;
  hd.classList.toggle("n4-pick", i != null); hd.innerHTML = n4head(cfg, r, i, st.avg); const pb = $(".n4-pill.n4-on", box); if (pb && r.ex) pb.innerHTML = n4pillT(r, true, i);
  mk.innerHTML = i != null ? n4marks(r, i, st.avg) : ""; ch.classList.toggle("n4-gon", i != null);
  $$(".n4-bars [data-i]", ch).forEach(b => b.classList.toggle("n4-sel", i != null && b.dataset.i === String(i)));
}
document.addEventListener("pointerdown", e => {
  const pl = e.target.closest && e.target.closest(".n4-gl"), k = PAGE && PAGE.kind; if (!pl || e.button > 0 || N4G || !k || !N4P[k] || !N4P[k].i) return;
  const st = n4st(k), i = n4gAt(pl, n4rng(k, st), e.clientX); if (i < 0) return;
  N4G = { id: e.pointerId, k, x: e.clientX, t: Date.now(), i, was: st.pick, moved: false }; n4gShow(i);
});
document.addEventListener("pointermove", e => {
  if (!N4G || N4G.id !== e.pointerId) return; const pl = $("#n4in .n4-gl"), k = PAGE && PAGE.kind; if (!pl || k !== N4G.k) return;
  if (Math.abs(e.clientX - N4G.x) > 6) N4G.moved = true;
  const i = n4gAt(pl, n4rng(k, n4st(k)), e.clientX); if (i >= 0 && i !== N4G.i) { N4G.i = i; n4gShow(i); }
});
const n4gEnd = e => {
  if (!N4G || N4G.id !== e.pointerId) return; const G = N4G, st = N4P[G.k] && N4P[G.k].i ? n4st(G.k) : null;
  if (!st || !PAGE || PAGE.kind !== G.k) { N4G = null; return; }
  if (e.type === "pointercancel") st.pick = G.was;                                             // the finger was scrolling the page
  else st.pick = !G.moved && Date.now() - G.t < 350 && !st.avg && G.was !== G.i ? G.i : null;   // a quick tap keeps the bar
  n4gShow(st.pick); N4G = null;
};
document.addEventListener("pointerup", n4gEnd); document.addEventListener("pointercancel", n4gEnd);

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
// 14.9: weeks start on Sunday (Nit, 14 Dec); Settings > Week starts on can make it Monday
const n4wsd = () => { try { return S.settings.n4 && S.settings.n4.wkStart === "mon" ? 1 : 0; } catch (_) { return 0; } };
const n4wl = () => n4wsd() ? "MTWTFSS" : "SMTWTFS";
const n4mon0 = s => { const d = n4dt(s); d.setDate(d.getDate() - ((d.getDay() + 7 - n4wsd()) % 7)); return n4iso(d); };   // first day of that week
// 14.3: the Training score page uses the real today. Dummy days run to 11 Dec; any later day up to
// today gets a quiet dummy day (today itself: the day has only just begun, like Apple's morning ring)
(function n4fill() {
  // 14.9.2 (Nit): the sample days run right up to today, in the same push, pull, legs week as the rest
  // (Sun rest, Mon legs, Tue push, Wed pull, Thu legs, Fri push, Sat legs). Today has no workout yet,
  // so its ring and score are 0, but it carries today's plan so the Sets and Exercises cards can show it.
  const t = new Date(), real = t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
  const PLAN = ["", "l", "p", "u", "l", "p", "l"], NX = { l: 5, p: 5, u: 6 }, NM = { l: "Legs", p: "Push", u: "Pull" };
  let d = Object.keys(N4DAY).sort().pop();
  window.N4SAMP = d;   // 14.10.1: the last day of the full sample week, the same data the inside pages show
  while (d < real) {
    const p = d.split("-").map(Number), x = new Date(p[0], p[1] - 1, p[2] + 1);
    d = x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0");
    let a = (+d.replace(/-/g, "")) >>> 0; const R = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
    const ty = PLAN[x.getDay()], isT = d === real, tr = ty && !isT;
    const st = isT ? 245 : 1500 + Math.round(R() * 5000);
    if (tr) {
      const n = NX[ty], sets = 15 + Math.round(R() * 6), xs = Array(n).fill(1);
      for (let i = n; i < sets; i++) xs[Math.floor(R() * n)]++;
      xs.sort((u, v) => v - u);
      const k = 390 + Math.round(R() * 170);
      N4DAY[d] = { f: +(.7 + R() * .22).toFixed(3), s: sets, x: xs, t: ty, k, kt: k + 780 + Math.round(R() * 120), st, di: +(st * .00073).toFixed(2), el: 3 + Math.round(R() * 30), h: 7, m: 50 + Math.round(R() * 15), n: NM[ty] };
    } else {
      const k = isT ? 21 : 110 + Math.round(R() * 170);
      N4DAY[d] = { f: 0, s: 0, x: [], t: "", k, kt: k + (isT ? 380 : 800), st, di: +(st * .00073).toFixed(2), el: isT ? 1 : 3 + Math.round(R() * 30), h: 0 };
      if (isT && ty) N4DAY[d].pl = { t: ty, x: NX[ty] };
    }
  }
  if (N4DAY[real] && !N4DAY[real].s) N4DAY[real].f = 0;   // nothing trained yet today: ring and score at 0
  window.N4REAL = real;
})();
// 14.10.1 (Nit, 14 Dec): following the real week left the dashboard at 0 on a Monday (Sunday rest, today not
// trained yet), while the inside pages showed the sample week. The dashboard is back on the sample week.
// 15.22: the dashboard reads the workout log now (live.js), so it follows the real today again.
const N4TODAY = window.N4REAL;
// a ring, the same maths as dial() in build_dash4.py. still: drawn finished, with no animation
function n4dial(size, w, f, kcls, arrow, still) {
  const m = size / 2, r = (size - w) / 2, c = 2 * Math.PI * r; f = Math.max(0, Math.min(1, f || 0));
  const half = (w / 2) / r * 180 / Math.PI, L = Math.max(.01, c * f - w), off = c - L, rot = Math.max(half, f * 360 - half);
  let s = '<svg class="dsv ' + kcls + '"' + (still ? "" : ' data-f="' + f.toFixed(5) + '" data-off="' + off.toFixed(3) + '" data-rot="' + rot.toFixed(3) + '"')
    + ' width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + " " + size + '">'
    + '<circle cx="' + m + '" cy="' + m + '" r="' + r.toFixed(2) + '" fill="none" stroke="var(--trk)" stroke-width="' + w + '"/>';
  // 15.26: a full ring is drawn as one whole circle, so it closes with no notch or gap
  if (f >= .999) s += '<circle class="arc" cx="' + m + '" cy="' + m + '" r="' + r.toFixed(2) + '" fill="none" stroke="var(--c)" stroke-width="' + w + '"/>';
  else if (f > 0) s += '<circle class="arc" cx="' + m + '" cy="' + m + '" r="' + r.toFixed(2) + '" fill="none" stroke="var(--c)" stroke-width="' + w + '" stroke-linecap="round" stroke-dasharray="' + c.toFixed(3)
    + '" stroke-dashoffset="' + (still ? off : c).toFixed(3) + '" transform="rotate(' + (-90 + half).toFixed(4) + " " + m + " " + m + ')"' + (still ? "" : ' style="transition:stroke-dashoffset .9s cubic-bezier(.25,.46,.2,1)"') + "/>";
  if (arrow && f > .004) s += '<g class="dbg" style="transform-origin:' + m + "px " + m + "px;" + (still ? "transform:rotate(" + rot + "deg)" : "transition:transform .9s cubic-bezier(.25,.46,.2,1)") + '"><g transform="translate(' + m + " " + (m - r).toFixed(2) + ") scale(" + (w / 19).toFixed(3)
    + ')"><g' + (still ? "" : ' class="n4-pop"') + '><path d="M-4.4 0h7.6M0.2 -3.4L3.6 0L0.2 3.4" fill="none" stroke="#000" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></g></g></g>';
  return s + "</svg>";
}
function n4rnd(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// calories through the day: Apple's thin Move graph. 14.6 (Nit, 13 Dec): real-looking days, about 2,000
// to 3,000 kcal in all, the workout as the big block in the morning, walks at lunch and after work.
// Today only counts up to now. The day's numbers (rec.k active, rec.kt total) are made here, once.
function n4kcal(rec, iso) {
  if (rec._kb && iso !== N4TODAY && !(typeof n4ghDay === "function" && n4ghDay(iso))) return rec._kb;
  const R = n4rnd(+iso.replace(/-/g, "") * 7 + 3), work = !!(rec.s || rec.h), w = [];
  const walkL = R() < .75, walkE = R() < .8, busy = .6 + R() * .9;
  for (let q = 0; q < 96; q++) {
    const h = q / 4; let x = 0;
    if (h < 6 || h >= 22.5) x = R() < .08 ? .15 : 0;
    else if (work && h >= 7 && h < 8.1) x = 7 + R() * 6;
    else if (work && (h >= 6.6 && h < 7 || h >= 8.1 && h < 8.5)) x = 2 + R() * 2.5;
    else if (walkL && h >= 12.5 && h < 13.25) x = 3 + R() * 3;
    else if (walkE && h >= 17.5 && h < 18.5) x = 3.5 + R() * 3.5;
    else x = R() < .55 ? R() * 1.6 * busy : .2;
    w.push(x);
  }
  const sum = w.reduce((a, b) => a + b, 0), act = (work ? 560 : 300) + Math.round(R() * (work ? 520 : 380)) + (R() < .12 ? 320 : 0);
  const bars = w.map(x => x / sum * act), bmr = 1640 + Math.round(R() * 170);
  let k = act, kt = bmr + act;
  if (iso === N4TODAY) {   // only the part of today that has happened
    const t = new Date(), q = Math.min(96, Math.floor((t.getHours() * 60 + t.getMinutes()) / 15));
    for (let i = q; i < 96; i++) bars[i] = 0;
    k = Math.round(bars.reduce((a, b) => a + b, 0)); kt = Math.round(bmr * q / 96) + k;
  }
  // 14.10: real numbers from his Fitbit Air when they have synced (hour by hour where Google has them)
  const gd = typeof n4ghDay === "function" ? n4ghDay(iso) : null;
  if (gd && (gd.h || gd.k != null || gd.kt != null)) {
    let b = bars;
    if (gd.h) b = [...Array(96)].map((_, q) => (gd.h[q >> 2] || 0) / 4);
    else if (gd.k != null) { const s0 = bars.reduce((a, x) => a + x, 0) || 1; b = bars.map(x => x / s0 * gd.k); }
    const ka = gd.k != null ? gd.k : b.reduce((a, x) => a + x, 0);
    rec.k = Math.round(gd.kt != null ? Math.min(ka, gd.kt) : ka); rec.kt = Math.round(gd.kt != null ? gd.kt : kt - k + ka); rec._gh = 1;
    return b;
  }
  rec.k = Math.round(k); rec.kt = Math.round(kt);
  return (rec._kb = bars);
}
// 14.7.2 Calories (Nit, 14 Dec): no card, an open section like Steps and Distance. Hair-thin bars, one per
// quarter hour, brighter the more you burned. NitFit's own touches: the workout window glows softly behind
// its bars with its name, the busiest moment carries its number, and today shows where "now" is.
function n4move(rec, iso) {
  const v = n4kcal(rec, iso), mx = Math.max(...v, 1), pk = v.indexOf(Math.max(...v)), isT = iso === N4TODAY;
  const t = new Date(), nowQ = isT ? Math.min(96, Math.floor((t.getHours() * 60 + t.getMinutes()) / 15)) : 96;
  const rest = Math.max(0, rec.kt - rec.k), work = !!(rec.s || rec.h);
  // 14.9.1 (Nit): one bar per hour so every bar is clear, no number over the tallest bar, and dotted lines
  // behind with a kcal scale on the right, the same graph style as the Sets inside page. Scrub to read an hour.
  const nh = Math.ceil(nowQ / 4), hv = [...Array(24)].map((_, hr) => { let k = 0; for (let q = hr * 4; q < Math.min(hr * 4 + 4, nowQ); q++) k += v[q]; return k; });
  const pkv = Math.max(...hv, 1), step = [25, 50, 100, 150, 200, 250, 300, 400, 500].find(x => x * 2 >= pkv * 1.06) || 500, top = step * 2;
  let g = '<div class="n4-ch n4-kch"><div class="n4-pl n4-mbars" data-d="' + iso + '" data-n="' + nh + '">';
  [0, step, top].forEach(t => { g += '<span class="n4-hl' + (t ? "" : " n4-z") + '" style="bottom:' + (t / top * 100) + '%"><b>' + t + "</b></span>"; });   // 14.9.2: numbers only
  [0, 25, 50, 75, 100].forEach(x => { g += '<span class="n4-vl" style="left:' + x + '%"></span>'; });   // 15.40: Nit's drawing
  g += '<div class="n4-bars">' + hv.map((k, hr) => hr >= nh ? "" : '<i data-h="' + hr + '" style="left:' + (hr / 24 * 100) + "%;width:" + (100 / 24) + '%">' + (k ? '<em style="height:' + Math.max(1.5, k / top * 100).toFixed(1) + '%"></em>' : "") + "</i>").join("") + "</div>";
  g += '</div><div class="n4-xl">' + ["12", "6", "12", "6"].map((t, i) => '<span style="left:' + (i * 25) + '%">' + t + "</span>").join("") + "</div></div>";
  const sub = n4fmt(rec.k) + " active, " + n4fmt(rest) + " resting" + (isT ? " so far" : "");
  return '<span class="n4-bl">Calories</span><b class="n4-bn n4-cc n4-kbig" data-v="' + n4fmt(rec.kt) + '">' + n4fmt(rec.kt) + "<i>KCAL</i></b>"
    + '<span class="n4-ksub" data-v="' + sub + '">' + sub + "</span>" + g;
}
// 14.9: scrub the calories graph. The hour under your finger lights up and the number shows that hour's kcal.
let N4MSEL = null, N4MDOWN = null;
const n4hr = h => (h % 12 || 12) + (h < 12 ? " AM" : " PM");
function n4mShow(box, hr) {
  const card = box.closest(".n4-kopen") || box.parentElement.parentElement, big = card.querySelector(".n4-kbig"), sub = card.querySelector(".n4-ksub");
  N4MSEL = hr; box.classList.toggle("n4-scrub", hr != null);
  box.querySelectorAll("i[data-h]").forEach(i => i.classList.toggle("n4-hon", hr != null && +i.dataset.h === hr));
  if (hr == null) { big.innerHTML = big.dataset.v + "<i>KCAL</i>"; sub.textContent = sub.dataset.v; return; }
  const iso = box.dataset.d, v = n4kcal(N4DAY[iso], iso), t = new Date(), nq = iso === N4TODAY ? Math.min(96, Math.floor((t.getHours() * 60 + t.getMinutes()) / 15)) : 96;
  let k = 0; for (let q = hr * 4; q < Math.min(hr * 4 + 4, nq); q++) k += v[q];
  big.innerHTML = n4fmt(Math.round(k)) + "<i>KCAL</i>"; sub.textContent = n4hr(hr) + " to " + n4hr((hr + 1) % 24);
}
function n4mAt(box, x) { const r = box.getBoundingClientRect(), nh = +box.dataset.n; return Math.max(0, Math.min(nh - 1, Math.floor((x - r.left) / r.width * 24))); }
document.addEventListener("pointerdown", e => { const box = e.target.closest && e.target.closest(".n4-mbars"); if (!box) return;
  N4MDOWN = { box, x: e.clientX, y: e.clientY, was: N4MSEL, h: n4mAt(box, e.clientX), moved: false }; n4mShow(box, N4MDOWN.h); haptic(); });
document.addEventListener("pointermove", e => { if (!N4MDOWN) return; if (Math.abs(e.clientX - N4MDOWN.x) > 6) N4MDOWN.moved = true;
  const h = n4mAt(N4MDOWN.box, e.clientX); if (h !== N4MSEL) { n4mShow(N4MDOWN.box, h); if (navigator.vibrate) navigator.vibrate(3); } });
const n4mUp = () => { if (!N4MDOWN) return; const d = N4MDOWN; N4MDOWN = null; if (!d.moved && d.was === d.h) n4mShow(d.box, null); };
document.addEventListener("pointerup", n4mUp); document.addEventListener("pointercancel", n4mUp);
// week strip: M to S, a small ring per day; the day you are looking at sits in a grey circle, today's letter is orange
function n4week(iso) {
  const m0 = n4mon0(iso); let h = "";
  for (let i = 0; i < 7; i++) {
    const d = n4add(m0, i), rec = N4DAY[d], fu = d > N4TODAY;
    h += '<button class="n4-swd' + (d === iso ? " n4-on" : "") + (d === N4TODAY ? " n4-td" : "") + (fu || !rec ? " n4-fu" : "") + '"' + (fu || !rec ? "" : ' data-a="n4day" data-d="' + d + '"') + "><b>" + n4wl()[i] + "</b>"
      + n4dial(40, 8, rec && !fu ? rec.f : 0, "n4-k-score") + "</button>";
  }
  return h;
}
function n4ord(n) { const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
function n4dayword(iso) { return iso === N4TODAY ? "Today" : iso === n4add(N4TODAY, -1) ? "Yesterday" : n4dt(iso).getDate() + " " + N4MON[n4dt(iso).getMonth()].slice(0, 3); }
function n4title(iso) { const d = n4dt(iso); return (iso === N4TODAY ? "Today " : N4WD[d.getDay()] + " ") + d.getDate() + " " + N4MON[d.getMonth()].slice(0, 3) + " " + d.getFullYear(); }
function n4scorePage(iso) {
  const rec = N4DAY[iso] || N4DAY[N4TODAY];
  n4kcal(rec, iso);   // 14.6: sets rec.k and rec.kt for this day before they are shown
  const pl = !rec.s && rec.pl;   // 14.9.2: not trained yet, show the plan with 0 bars
  const body = pl ? '<div class="n4-bodyday n4-plan' + (pl.t === "l" ? " n4-legs" : "") + '"><img decoding="async" src="r4/day-' + pl.t + '-front.webp" alt=""><img decoding="async" src="r4/day-' + pl.t + '-back.webp" alt=""></div>'
    : rec.t ? '<div class="n4-bodyday' + (rec.t === "l" ? " n4-legs" : "") + '"><img decoding="async" src="r4/day-' + rec.t + '-front.webp" alt=""><img decoding="async" src="r4/day-' + rec.t + '-back.webp" alt=""></div>' : '<div class="n4-rest">' + (iso === N4TODAY ? "No workout yet" : "Rest day") + "</div>";
  const mx = Math.max(5, ...rec.x);
  const exd = pl ? '<div class="n4-eb n4-eb0" style="grid-template-columns:repeat(' + pl.x + ',1fr)">' + "<i><em></em></i>".repeat(pl.x) + "</div>" + n4exAxis(pl.x)
    : rec.x.length ? '<div class="n4-eb" style="grid-template-columns:repeat(' + rec.x.length + ',1fr)">' + rec.x.map(v => '<i><em style="height:' + (v / mx * 100).toFixed(1) + '%"></em></i>').join("")
    + '</div>' + n4exAxis(rec.x.length) : '<div class="n4-rest">' + (iso === N4TODAY ? "No workout yet" : "Rest day") + "</div>";
  return N4P.n4score.h.replace("@TITLE@", n4title(iso)).replace("@WEEK@", n4week(iso)).replace("@DIAL@", n4dial(256, 50, rec.f, "n4-k-score", true))
    .replace("@SCORE@", Math.round(rec.f * 100)).replace("@WSCORE@", Math.round(n4weekScore(iso) * 100)).replace("@WWEEK@", n4mon0(iso) === n4mon0(N4TODAY) ? "This week" : "That week").replace(/@DAYW@/g, n4dayword(iso)).replace("@SETS@", rec.s).replace("@BODY@", body)
    .replace("@EXN@", rec.x.length).replace("@EXD@", exd).replace("@KCAL@", n4fmt(rec.k)).replace("@MOVE@", n4move(rec, iso))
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

// 15.37: the calendar's own ring, measured from Apple's calendar: 38.8 pt wide, 8.3 pt thick, the round start sits right on
// 12 o'clock, and when the end comes back round to the start a small shadow shows where it stops
function n4calRing(f) {
  const D = 38.8, w = 8.3, m = D / 2, r = (D - w) / 2, c = 2 * Math.PI * r; f = Math.max(0, Math.min(1, f || 0));
  const ring = '" cx="' + m + '" cy="' + m + '" r="' + r + '" fill="none" stroke-width="' + w + '"';
  let s = '<svg class="n4-crg n4-k-score" viewBox="0 0 ' + D + " " + D + '"><circle class="t' + ring + "/>";
  if (f >= .999) s += '<circle class="a' + ring + "/>";
  else if (f > 0) {
    s += '<circle class="a' + ring + ' stroke-linecap="round" stroke-dasharray="' + (c * f).toFixed(2) + " " + c.toFixed(2) + '" transform="rotate(-90 ' + m + " " + m + ')"/>';
    if (c * (1 - f) < w) { const at = (l, cl) => { const a = l / r - Math.PI / 2; return '<circle class="' + cl + '" cx="' + (m + r * Math.cos(a)).toFixed(2) + '" cy="' + (m + r * Math.sin(a)).toFixed(2) + '" r="' + w / 2 + '"/>'; };
      s += at(c * f + .9, "s") + at(c * f, "e"); }
  }
  return s + "</svg>";
}
// ----- the ring calendar sheet (Apple Fitness's calendar), opened from the calendar button -----
function n4calHTML() {
  const first = Object.keys(N4DAY).sort()[0], cur = (PAGE && PAGE.day) || N4TODAY;
  let d = n4dt(first.slice(0, 8) + "01"), end = n4dt(N4TODAY); end = new Date(end.getFullYear(), end.getMonth() + 2, 0);   // through next month
  let h = "";
  while (d <= end) {
    const y = d.getFullYear(), mo = d.getMonth(), n = new Date(y, mo + 1, 0).getDate(), lead = (new Date(y, mo, 1).getDay() + 7 - n4wsd()) % 7;
    // like Apple: the month's short name on its own row, over the column of its first day
    h += '<section class="n4-cm" data-t="' + N4MON[mo] + " " + y + '"><div class="n4-cmh"><span style="grid-column:' + (lead + 1) + '">' + N4MON[mo].slice(0, 3) + '</span></div><div class="n4-cg">';
    for (let i = 0; i < lead; i++) h += "<i></i>";
    for (let k = 1; k <= n; k++) {
      const iso = n4iso(new Date(y, mo, k)), rec = N4DAY[iso], fu = iso > N4TODAY;
      h += '<button class="n4-cd' + (fu ? " n4-fu" : "") + (iso === N4TODAY ? " n4-td" : "") + (iso === cur ? " n4-cur" : "") + '"' + (rec && !fu ? ' data-a="n4calday" data-d="' + iso + '"' : "")
        + "><b>" + k + "</b>" + n4calRing(rec && !fu ? rec.f : 0) + "</button>";
    }
    h += "</div></section>"; d = new Date(y, mo + 1, 1);
  }
  return '<div class="n4 n4-calov n4-rcal" id="n4cal"><div class="n4-calsh"><div class="n4-calhd"><button class="n4-circ n4-calx" data-a="n4calx" aria-label="Close">'
    + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2 id="n4calt"></h2></div>'
    + '<div class="n4-calwk">' + n4wl().split("").map(l => "<span>" + l + "</span>").join("") + '</div><div class="n4-calsc" id="n4calsc">' + h + "</div></div></div>";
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
  const el = sc.querySelector(".n4-cur") || sc.querySelector(".n4-td");
  // 15.37: like Apple, the month opens from its first day, with the last week of the month before it above
  if (el) { const mo = el.closest(".n4-cm"), pv = mo.previousElementSibling, at = q => q.getBoundingClientRect().top - sc.getBoundingClientRect().top;
    sc.scrollTop = Math.max(0, pv ? at(pv.querySelector(".n4-cg").lastElementChild) : at(mo)); }
  n4calTitle(); sc.addEventListener("scroll", n4calTitle, { passive: true });
  requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add("n4-open")));
};
ACT.n4calx = () => { const ov = $("#n4cal"); if (!ov) return; ov.classList.remove("n4-open"); setTimeout(() => ov.remove(), 380); };
ACT.n4calday = el => { const d = el.dataset.d; ACT.n4calx(); if (PAGE && PAGE.kind === "n4score") n4goDay(d); };

// ----- Share: like Apple, the iPhone share sheet with a picture of that day's ring and the date -----

// 14.4: back swipe on the inside pages, like iOS: a finger moving left to right from anywhere on the
// page (the middle too, either thumb) drags the page and lets go back. Up-and-down scrolling still wins
// when the finger moves more up or down. Not on the Training score page, where a swipe changes the day.
let N4EX = null, N4EY = 0, N4EDX = 0, N4ET = 0, N4EON = false;
document.addEventListener("touchstart", e => {
  N4EX = null; N4EON = false; const t = e.touches[0];
  if (!t || e.touches.length > 1 || !PAGE || !PAGE.kind || !(PAGE.kind.startsWith("n4") || PAGE.kind === "iwrec" || PAGE.kind === "wlog") || PAGE.kind === "n4score" || $("#n4cal") || (e.target.closest && e.target.closest(".r20-ch,.n4-seg,.n4-gl,.n4-wrl,#n4wks"))) return;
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
// Weigh-ins: the numbers behind the Weigh-in page, its calendar, Scale weight and the Home cards.
// Sample weigh-ins come from N4WT; anything Nit really logs in NitFit wins over the sample.
// ---------------------------------------------------------------------------
const N4RCH = '<svg class="n4-rch" viewBox="0 0 8 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5l5 5-5 5"/></svg>';
function n4wmap() {
  const m = Object.assign({}, N4WT);
  try { Object.keys(S.weights || {}).forEach(k => { const w = S.weights[k]; if (w && +w.kg && !w.demo) m[k] = Math.round(+w.kg * 10) / 10; }); } catch (e) {}
  return m;
}
// 15.27: the first weigh-in month, or this month when there are none yet
const n4wfirst = () => Object.keys(n4wmap()).sort()[0] || N4TODAY;
function n4wprev(m, iso) {   // the weigh-in before iso (sorted keys, binary search: fast for a year of days)
  if (!m.__k) Object.defineProperty(m, "__k", { value: Object.keys(m).sort() });
  const k = m.__k; let lo = 0, hi = k.length - 1, b = null;
  while (lo <= hi) { const mid = (lo + hi) >> 1; if (k[mid] < iso) { b = k[mid]; lo = mid + 1; } else hi = mid - 1; }
  return b;
}
// up = weighed more or the same as last time (full green), dn = less (faded green), miss = no weigh-in,
// td = today with nothing yet, fu = still to come
function n4wstate(m, iso) {
  if (iso > N4TODAY) return "fu";
  if (m[iso] == null) return iso === N4TODAY ? "td" : "miss";
  const p = n4wprev(m, iso); return p && m[iso] < m[p] ? "dn" : "up";
}
// ---------------------------------------------------------------------------
// 15.40 the ruler, 15.42 in Apple's yellow and rebuilt from Apple's Summary cards (Nit, 24 Dec). One big number with how it moved
// since the last weigh-in, a ruler you slide to set the weight, one button. Under it three cards: the last 7 days as thin bars on
// day lines (a missed day is only its line; the picked day's bar moves live with the ruler; swipe sideways for older weeks),
// the month as thin day lines (opens the calendar) and Scale weight. The Log button on Home opens the same number and ruler in a
// sheet (n4wlog): there the state lives in N4WQ, on the page it lives in PAGE.
// PAGE.wsel = the picked day, PAGE.wv = a weight set on the ruler but not saved yet (another day throws it away),
// PAGE.wk = the week on screen (0 = the last 7 days, 1 = the 7 days before them).
// ---------------------------------------------------------------------------
const N4WPX = 9;                                  // ruler: points for every 0.1 kg
let N4WR = null;                                  // the ruler on screen: { lo, hi, auto, raf, t }
let N4WQ = null;                                  // the ruler sheet's own state while it is open: { wsel, wv }
const n4ws = () => N4WQ || PAGE || {};
const n4wq = q => { const r = $(N4WQ ? "#sheet" : "#page"); return r && r.querySelector(q); };
const n4won = () => !!N4WQ || !!(PAGE && PAGE.kind === "n4weighin");
const n4wsel0 = () => n4ws().wsel || N4TODAY;
const n4wnear = (m, d) => { const p = n4wprev(m, d); return p ? m[p] : m.__k[0] ? m[m.__k[0]] : null; };   // the last weight before that day
// everything the top of the page says about the picked day
function n4winfo() {
  const m = n4wmap(), d = n4wsel0(), x = n4dt(d), log = m[d] != null, set = n4ws().wv != null, near = n4wnear(m, d);
  const v = set ? n4ws().wv : log ? m[d] : near, pk = n4wprev(m, d), df = pk && v != null ? Math.round((v - m[pk]) * 10) / 10 : null, when = pk === n4add(d, -1) ? (d === N4TODAY ? "yesterday" : "the day before") : "last time";
  const lab = d === N4TODAY ? "Today" : d === n4add(N4TODAY, -1) ? "Yesterday" : N4WD[x.getDay()].slice(0, 3) + " " + x.getDate() + " " + N4MON[x.getMonth()].slice(0, 3) + (x.getFullYear() !== n4dt(N4TODAY).getFullYear() ? " " + x.getFullYear() : "");
  const mv = df == null ? (v == null ? "Slide to your weight" : "Your first weigh-in") : !set && !log && d !== N4TODAY ? "No weigh-in" : df > 0 ? "Up " + df.toFixed(1) + " kg from " + when : df < 0 ? "Down " + (-df).toFixed(1) + " kg from " + when : "Same as " + when;
  return { d, v, lab, log, mv, dim: !set && !log && d !== N4TODAY, save: set || !log };
}
const n4whero = I => '<span>' + I.lab + (I.lab === "Today" && !n6red() ? '<i class="n6-wl">' + n6wlab() + '</i>' : "") + '</span><button class="n4-wn' + (I.dim ? " n4-no" : "") + '" data-a="n4wtype" aria-label="Type the weight"><b>' + (I.v == null ? "--" : I.v.toFixed(1)) + "</b><small>kg</small></button><em>" + I.mv + "</em>";
const n4wbtn = I => I.save ? '<button class="n4-wbtn n4-go" data-a="n4wsave"' + (I.v == null ? " disabled" : "") + ">Save</button>" : '<button class="n4-wbtn" disabled>Saved</button>';
// the ruler: a real scrolling strip, so it has the iPhone's own glide. It reaches 15 kg past his lowest and highest weight
function n4wruler() {
  const m = n4wmap(), w = Object.values(m), lo = Math.max(35, Math.floor(w.length ? Math.min(...w) : 60) - 15), hi = Math.min(150, Math.ceil(w.length ? Math.max(...w) : 60) + 15);
  N4WR = { lo, hi, auto: false, raf: 0, t: 0 };
  let l = ""; for (let k = lo; k <= hi; k++) l += '<b style="left:' + ((k - lo) * 10 * N4WPX) + 'px">' + k + "</b>";
  return '<div class="n4-wrl"><div class="n4-wrs" data-w="rs"><div class="n4-wrt" style="width:' + ((hi - lo) * 10 * N4WPX) + 'px">' + l + "</div></div><i></i></div>";
}
// ----- the week -----
const n4wwin = d => Math.floor(daysBetween(d, N4TODAY) / 7);   // 0 = the last 7 days, 1 = the 7 days before them
const n4wdays = k => { const end = n4add(N4TODAY, -7 * k); return [...Array(7)].map((_, i) => n4add(end, i - 6)); };
const n4wweeks = () => n4wwin(n4wfirst()) + 1;
const n4wwk = () => PAGE.wk != null ? PAGE.wk : n4wwin(n4wsel0());
// how high a weight stands in its week: at least 1.2 kg from bottom to top, so 0.1 kg is a small step and never a cliff
function n4wlevel(m, k) {
  const has = n4wdays(k).map(d => m[d]).filter(v => v != null); if (!has.length) { const v = n4wnear(m, n4wdays(k)[0]); has.push(v == null ? 60 : v); }
  const a = Math.min(...has), b = Math.max(...has), half = Math.max(.6, (b - a) / 2), mid = (a + b) / 2;
  return v => Math.max(14, Math.min(100, 58 + (v - mid) / half * 40)).toFixed(1) + "%";
}
function n4wweek(k) {
  const m = n4wmap(), sel = n4wsel0(), H = n4wlevel(m, k);
  return n4wdays(k).map(d => { const x = n4dt(d), on = d === sel, v = on && n4ws().wv != null ? n4ws().wv : m[d], prop = on && (n4ws().wv != null || v == null), w = v != null ? v : prop ? n4wnear(m, d) : null;
    return '<button class="n4-wkd' + (on ? " n4-on" : "") + (m[d] != null ? " n4-has" : "") + (d === N4TODAY ? " n4-td" : "") + '" data-a="n4wsel" data-d="' + d + '" aria-label="' + x.getDate() + " " + N4MON[x.getMonth()] + (m[d] != null ? ", " + m[d].toFixed(1) + " kg" : ", no weigh-in") + '"><i>'
      + (w != null ? '<u class="' + (prop ? "n4-pr" : "") + '" style="height:' + H(w) + '"><b>' + w.toFixed(1) + "</b></u>" : "") + "</i><span>" + LV_SAB[x.getDay()] + "</span><em>" + x.getDate() + "</em></button>"; }).join("");
}
function n4wkhead() {
  const m = n4wmap(), k = n4wwk(), ds = n4wdays(k), has = ds.map(d => m[d]).filter(v => v != null), a = n4dt(ds[0]), b = n4dt(ds[6]), M = x => N4MON[x.getMonth()].slice(0, 3);
  return '<b class="n4-ct">' + (k ? a.getDate() + (a.getMonth() !== b.getMonth() ? " " + M(a) : "") + " to " + b.getDate() + " " + M(b) + (b.getFullYear() !== n4dt(N4TODAY).getFullYear() ? " " + b.getFullYear() : "") : "Last 7 days") + '</b><span class="n4-cs">Average</span><b class="n4-big">'
    + (has.length ? (has.reduce((x, y) => x + y, 0) / has.length).toFixed(1) : "--") + "<small>kg</small></b>";
}
// only the weeks near the one on screen are drawn, so years of weigh-ins stay light
function n4wfill(all) {
  const st = $("#n4wks"); if (!st) return; const n = st.children.length, k = n4wwk();
  [...st.children].forEach((s, i) => { const w = n - 1 - i, near = Math.abs(w - k) < 3; if (near && (all || !s.firstChild)) s.innerHTML = n4wweek(w); else if (!near && s.firstChild) s.textContent = ""; });
}
// ----- the month: one small circle a day, eight to a row (15.49, Nit: "31, like circles"): filled = weighed, a clear ring = today, faint = still to come -----
function n4wmonth() {
  const m = n4wmap(), sel = n4wsel0(), k = n4wwk(), mon = (n4wwin(sel) === k ? sel : n4wdays(k)[6]).slice(0, 7), n = new Date(+mon.slice(0, 4), +mon.slice(5), 0).getDate();
  let got = 0, past = 0, h = ""; for (let i = 1; i <= n; i++) { const d = mon + "-" + String(i).padStart(2, "0"), fu = d > N4TODAY, y = m[d] != null && !fu; if (!fu) past++; if (y) got++; h += '<circle class="' + (y ? "n4-y" : fu ? "n4-fu" : "n4-no") + '" cx="' + ((i - 1) % 8 / .07).toFixed(2) + '%" cy="' + (6.5 + ((i - 1) >> 3) * 17) + '" r="' + (y || fu ? 5.9 : 5.3) + '"/>' + (d === N4TODAY ? '<circle class="n4-td" cx="' + ((i - 1) % 8 / .07).toFixed(2) + '%" cy="' + (6.5 + ((i - 1) >> 3) * 17) + '" r="' + (y ? 7.7 : 5.3) + '"/>' : ""); }
  return '<a class="n4-card n4-wca" data-a="n4wcal">' + N4WGO + '<b class="n4-ct">' + N4MON[+mon.slice(5) - 1] + '</b><span class="n4-cs">Days weighed</span><b class="n4-big">' + got + "<small>of " + past + '</small></b><svg class="n4-wmo" aria-hidden="true"><defs><linearGradient id="n4wmg" x1=".3" y1="0" x2=".7" y2="1"><stop offset=".05" stop-color="#F3F5F8"/><stop offset=".5" stop-color="#C9CED9"/><stop offset="1" stop-color="#8D95A4"/></linearGradient></defs>' + h + "</svg></a>";
}
const N4WGO = '<span class="n4-chev"><svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.6 1.8L6.8 5L3.6 8.2"/></svg></span>';
function n4wscale() {   // the way to Scale weight, with its last 30 days as a line in its own colour
  const m = n4wmap(), P = [], ds = [...Array(30)].map((_, i) => n4add(N4TODAY, i - 29)), v = ds.map(d => m[d]).filter(x => x != null);
  if (v.length > 1) { const a = Math.min(...v), b = Math.max(...v), q = Math.max(.6, b - a); ds.forEach((d, i) => { if (m[d] != null) P.push([i / 29 * 130, 41 - (m[d] - (a + b - q) / 2) / q * 38]); }); const l = P[P.length - 1]; if (l[0] < 129) P.push([130, l[1]]); }
  const y = Object.keys(m).filter(d => d <= N4TODAY).sort().pop();
  return '<a class="n4-card n4-wca n4-k-scale" data-a="n4go" data-k="n4scale">' + N4WGO + '<b class="n4-ct">Scale weight</b><span class="n4-cs">' + (y === N4TODAY || !y ? "Today" : y === n4add(N4TODAY, -1) ? "Yesterday" : n4dt(y).getDate() + " " + N4MON[n4dt(y).getMonth()].slice(0, 3)) + '</span><b class="n4-big">' + (y ? m[y].toFixed(1) : "--") + "<small>kg</small></b>"
    + '<svg class="n4-wsv" viewBox="0 0 130 44" preserveAspectRatio="none">' + (P.length ? '<path d="' + n4smooth(P) + '" vector-effect="non-scaling-stroke"/>' : "") + '</svg><div class="n4-wmx"><span>' + n4dt(ds[0]).getDate() + " " + N4MON[n4dt(ds[0]).getMonth()].slice(0, 3) + "</span><span>Today</span></div></a>";
}
const n4wset = I => '<div class="n4-wih" data-w="ih">' + n4whero(I) + "</div>" + n4wruler() + '<div data-w="ib">' + n4wbtn(I) + "</div>";
function n4wiBody() {
  return n4wset(n4winfo()) + '<div class="n4-card n4-wwk"><div class="n4-wkh" id="n4wkh">' + n4wkhead() + '</div><div class="n4-wks" id="n4wks">' + "<section></section>".repeat(n4wweeks()) + '</div></div><div class="n4-wtw"><div id="n4wmo">' + n4wmonth() + "</div>" + n4wscale() + "</div>";
}
// put the ruler on a weight: at once, or gliding there (fast, then a soft settle, no bounce)
function n4wgo(v, now) {
  const sc = n4wq("[data-w=rs]"), R = N4WR; if (!sc || !R) return; cancelAnimationFrame(R.raf); clearTimeout(R.t); R.auto = true;
  const to = Math.round(((v == null ? 60 : v) - R.lo) * 10) * N4WPX, done = () => { sc.scrollLeft = to; R.t = setTimeout(() => { R.auto = false; }, 90); };
  if (now || matchMedia("(prefers-reduced-motion: reduce)").matches) return done();
  let x = sc.scrollLeft, t0 = 0;
  const step = t => { const dt = t0 ? Math.min(48, t - t0) : 16; t0 = t; x += (to - x) * (1 - Math.exp(-dt / 85)); if (Math.abs(to - x) < .6) return done(); sc.scrollLeft = x; R.raf = requestAnimationFrame(step); };
  R.raf = requestAnimationFrame(step);
}
function n4wtop() { const I = n4winfo(), h = n4wq("[data-w=ih]"), b = n4wq("[data-w=ib]"); if (h) h.innerHTML = n4whero(I); const n = n4wbtn(I); if (b && b._h !== n) { b.innerHTML = n; b._h = n; } return I; }
// the ruler moved under his finger: the number and the picked day's level follow live, nothing is saved until he taps Save
function n4wscroll() {
  const sc = n4wq("[data-w=rs]"), R = N4WR; if (!sc || !R || R.auto || !n4won()) return;
  const v = Math.round((R.lo + Math.max(0, Math.min((R.hi - R.lo) * 10, Math.round(sc.scrollLeft / N4WPX))) / 10) * 10) / 10, I = n4winfo();
  if (v !== (I.v == null ? 60 : I.v)) { n4ws().wv = v; n4wtop(); if (!N4WQ) n4wlive(v); }
  clearTimeout(R.t); R.t = setTimeout(() => { if (!R.down && !R.auto) n4wgo(v); }, 160);   // at rest: settle exactly on a line
}
function n4wlive(v) {
  const d = n4wsel0(), i = $('#n4wks [data-d="' + d + '"] i'); if (!i) return; let u = i.firstChild; if (!u) { i.innerHTML = "<u><b></b></u>"; u = i.firstChild; }
  u.className = "n4-pr"; u.style.height = n4wlevel(n4wmap(), n4wwin(d))(v); u.firstChild.textContent = v.toFixed(1);
}
function n4wiMount() {
  const sc = n4wq("[data-w=rs]"); if (!sc) return; n4wgo(n4winfo().v, true); sc.addEventListener("scroll", n4wscroll, { passive: true });
  const dn = () => { const R = N4WR; if (!R) return; R.down = true; cancelAnimationFrame(R.raf); clearTimeout(R.t); R.auto = false; }, up = () => { if (N4WR) { N4WR.down = false; n4wscroll(); } };
  sc.addEventListener("touchstart", dn, { passive: true }); sc.addEventListener("touchend", up, { passive: true }); sc.addEventListener("touchcancel", up, { passive: true });
  // a mouse can drag it too
  sc.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; dn(); const x0 = e.clientX, s0 = sc.scrollLeft; const mv = q => { sc.scrollLeft = s0 - (q.clientX - x0); }, en = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", en); up(); }; addEventListener("pointermove", mv); addEventListener("pointerup", en); });
  if (N4WQ) return;
  const st = $("#n4wks"); PAGE.wk = n4wwk(); n4wfill(true); st.scrollLeft = (st.children.length - 1 - PAGE.wk) * st.clientWidth;
  st.addEventListener("scroll", () => { const w = st.clientWidth; if (!w || !PAGE || PAGE.kind !== "n4weighin") return; const k = Math.max(0, st.children.length - 1 - Math.round(st.scrollLeft / w)); if (k === PAGE.wk) return;
    PAGE.wk = k; n4wfill(); $("#n4wkh").innerHTML = n4wkhead(); $("#n4wmo").innerHTML = n4wmonth(); }, { passive: true });
}
function n4wiRedraw() { const box = $("#n4wi"); if (!box) return; box.innerHTML = n4wiBody(); n4wiMount(); }
// pick a day: the top, the week and the month follow; a day in another week slides that week in
function n4wpick(d) {
  if (!PAGE || PAGE.kind !== "n4weighin" || !d || d > N4TODAY) return; if (d === n4wsel0() && PAGE.wv == null) return;
  PAGE.wsel = d; PAGE.wv = null; n4wgo(n4wtop().v); n4wfill(true); $("#n4wmo").innerHTML = n4wmonth();
  const st = $("#n4wks"), k = n4wwin(d); if (st && k !== PAGE.wk) st.scrollTo({ left: (st.children.length - 1 - k) * st.clientWidth, behavior: Math.abs(k - PAGE.wk) < 3 ? "smooth" : "auto" });
}
ACT.n4wsel = el => { haptic(); n4wpick(el.dataset.d); };
ACT.n4wtype = () => { const d = n4wsel0(); N4WQ = null; haptic(); ACT.weightSheet({ dataset: { d } }); };   // tap the number itself: type it, or delete that day
ACT.n4wsave = () => {
  const I = n4winfo(), q = N4WQ; if (I.v == null) return; addEvent("weight.logged", { kg: I.v }, I.d); haptic();
  if (q) { closeSheet(); toast("Saved"); render(); if (PAGE) renderPage(true); return; }
  PAGE.wv = null; PAGE.wk = n4wwin(I.d); toast("Saved"); render(); n4wiRedraw();
};
// 15.42 (Nit, 24 Dec): Log on Home opens the sliding ruler, not the typing sheet. The + on Scale weight opens it too
ACT.n4wlog = () => {
  haptic(); N4WQ = { wsel: N4TODAY, wv: null };
  openSheet("Morning weigh-in", "", '<div class="n4 n4-shc"><div class="n4-k-weigh n4-wsh">' + n4wset(n4winfo()) + "</div></div>", { ios: true, name: "n4wlog" }); n4wiMount();
};
{ const _cs = closeSheet; closeSheet = function () { N4WQ = null; return _cs.apply(this, arguments); }; }
{ const _rp = renderPage; renderPage = function () { const r = _rp.apply(this, arguments); if (PAGE && PAGE.kind === "n4weighin") { PAGE.wv = null; n4wtop(); n4wiMount(); } return r; }; }
// after a weight is saved, the Weigh-in page shows it straight away
(function () {
  const sw = saveWeight; saveWeight = function (v) { const r = sw.apply(this, arguments); if (PAGE && PAGE.kind === "n4weighin") n4wiRedraw(); return r; };
  const sv = ACT.saveW; if (sv) ACT.saveW = function () { const r = sv.apply(this, arguments); if (PAGE && PAGE.kind === "n4weighin") n4wiRedraw(); return r; };
})();

// ---------------------------------------------------------------------------
// 14.6 Exercise detail page (Nit, 13 Dec: progressive overload). Tap an exercise row on the Sets or
// Exercises page: a graph of the heaviest weight each session (reps for body-weight moves), with
// D W M 6M Y, and every session below with each set's weight and reps. Sample data: N4XH.
// ---------------------------------------------------------------------------
const N4XN = Object.keys(N4XH);
const n4xSets = str => str.split(",").map(x => { const p = x.split("x"); return { kg: +p[0], r: +p[1] }; });
function n4xNice(lo, hi, step) {
  const span = hi - lo, pad = Math.max(step, span * .2); let a = Math.floor((lo - pad) / step) * step, b = Math.ceil((hi + pad) / step) * step;
  if (a < 0) a = 0; if (((b - a) / step) % 2) b += step; return [a, b];
}
function n4xBuild(k) {
  const name = N4XN[+k.slice(3)]; if (!name) return;
  const hist = N4XH[name].map(([d, s]) => ({ d, sets: n4xSets(s) })).filter(x => x.d <= N4TODAY);
  const bw = hist.every(x => x.sets.every(z => !z.kg)), unit = bw ? "reps" : "kg";
  const top = x => bw ? Math.max(...x.sets.map(z => z.r)) : Math.max(...x.sets.map(z => z.kg));
  const best = x => { let b = x.sets[0]; x.sets.forEach(z => { if (bw ? z.r > b.r : z.kg > b.kg || z.kg === b.kg && z.r > b.r) b = z; }); return b; };
  const step = bw ? 1 : Math.min(...hist.map(top).map((v, i, a) => i ? Math.abs(v - a[i - 1]) : 99).filter(v => v > 0).concat([2.5]));
  const by = {}; hist.forEach(x => { by[x.d] = x; });
  const fmtD = d => { const t = n4dt(d); return N4WD[t.getDay()].slice(0, 3) + " " + t.getDate() + " " + N4MON[t.getMonth()].slice(0, 3); };
  const setTxt = z => (bw ? "Body weight" : n4fmt(z.kg) + " kg") + " × " + z.r;
  // every session; "New best" when it beat every session before it
  let run = -1; const isPB = {}; hist.forEach(x => { const t = top(x); if (t > run && run >= 0) isPB[x.d] = true; run = Math.max(run, t); });
  const sessRows = list => list.slice().reverse().slice(0, 12).map(x => {
    const vol = x.sets.reduce((a, z) => a + z.kg * z.r, 0);
    return '<div class="n4-xs"><div class="n4-xsh"><b>' + fmtD(x.d) + "</b>" + (isPB[x.d] ? '<em>New PR</em>' : "") + "<span>" + x.sets.length + " sets" + (bw ? "" : " · " + n4fmt(vol) + " kg") + "</span></div>"
      + x.sets.map((z, i) => '<div class="n4-xsr"><i>' + (i + 1) + "</i><b>" + (bw ? "Body weight" : n4fmt(z.kg) + "<small>kg</small>") + "</b><span>" + z.r + " reps</span></div>").join("") + "</div>";
  }).join("");
  const tiles = (a, b) => '<div class="n4-xtl"><div><span>' + a[0] + "</span><b>" + a[1] + "</b></div><div><span>" + b[0] + "</span><b>" + b[1] + "</b></div></div>";
  const below = (list, shown) => {
    if (!list.length) return '<h2 class="n4-sh">Sessions</h2><p class="n4-xno">No sessions in this time.</p>';
    const f = list[0], l = list[list.length - 1], ch = top(l) - top(f), bs = list.map(best).reduce((a, z) => (bw ? z.r > a.r : z.kg > a.kg || z.kg === a.kg && z.r > a.r) ? z : a);
    const chTxt = list.length < 2 ? "First session" : ch > 0 ? "+" + n4fmt(ch) + " " + unit : ch < 0 ? "−" + n4fmt(-ch) + " " + unit : "Same";
    return tiles(["Top set", setTxt(bs)], [list.length < 2 ? "Progress" : "Since " + fmtD(f.d).slice(4), chTxt]) + '<h2 class="n4-sh">Sessions</h2>' + sessRows(shown || list);
  };
  // the graph for each range
  const slot = (days, tips, xl, vl, bwid) => {
    const bars = days.map(g => { let m = 0; g.forEach(d => { if (by[d]) m = Math.max(m, top(by[d])); }); return m; });
    const got = bars.filter(v => v), [lo, hi] = got.length ? n4xNice(Math.min(...got), Math.max(...got), step) : [0, 10];
    const list = hist.filter(x => x.d >= days[0][0] && x.d <= days[days.length - 1][days[days.length - 1].length - 1]);
    return { kind: "bars", line: true, label: "Heaviest", value: got.length ? n4fmt(Math.max(...got)) : "0", bars, min: lo, max: hi, ticks: [lo, (lo + hi) / 2, hi],
      bw: bwid, xl, vl, tips, empty: got.length ? undefined : "No sessions in this time", _list: list };
  };
  const day = d => [d], wk0 = n4mon0(N4TODAY), R = {};
  // D: the last session, one bar per set (its reps), the weight on the tip
  const last = hist[hist.length - 1], ls = last.sets, mr = Math.max(...ls.map(z => z.r)), mx = mr <= 8 ? 8 : mr <= 12 ? 12 : 16;
  R.D = { kind: "bars", label: last.d === N4TODAY ? "Today" : "Last session, " + fmtD(last.d), value: bw ? String(mr) : n4fmt(top(last)), bars: ls.map(z => z.r), max: mx, ticks: [0, mx / 2, mx], bw: .5, pu: "reps",
    tips: ls.map((z, i) => "Set " + (i + 1) + (bw ? "" : ", " + n4fmt(z.kg) + " kg")), xl: ls.map((z, i) => ({ x: i / ls.length, t: "Set " + (i + 1) })), vl: ls.map((z, i) => i / ls.length).concat([1]), _list: [last] };
  const wd = [...Array(7)].map((_, i) => n4add(wk0, i));
  R.W = slot(wd.map(day), wd.map(fmtD), wd.map((d, i) => ({ x: i / 7, t: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i], on: d === N4TODAY })), [...Array(8)].map((_, i) => i / 7), .62);
  const md = [...Array(30)].map((_, i) => n4add(N4TODAY, i - 29)), mon = md.map((d, i) => n4dt(d).getDay() === n4wsd() ? i : -1).filter(i => i >= 0);
  R.M = slot(md.map(day), md.map(fmtD), n4five(md).xl, n4five(md).vl, .66);
  const weeks = (n, end) => [...Array(n)].map((_, i) => [...Array(7)].map((_, j) => n4add(end, (i - n + 1) * 7 + j)));
  const w6 = weeks(26, wk0), f6 = w6.map((w, i) => i === 0 || n4dt(w[0]).getMonth() !== n4dt(w6[i - 1][0]).getMonth() ? i : -1).filter(i => i >= 0);
  R["6M"] = slot(w6, w6.map(w => "Week of " + fmtD(w[0]).slice(4)), f6.map(i => ({ x: i / 26, t: N4MON[n4dt(w6[i][6]).getMonth()][0] })), f6.map(i => i / 26).concat([1]), .66);
  const wy = weeks(53, wk0), fy = wy.map((w, i) => i === 0 || n4dt(w[6]).getMonth() !== n4dt(wy[i - 1][6]).getMonth() ? i : -1).filter(i => i > 0);
  R.Y = slot(wy, wy.map(w => "Week of " + fmtD(w[0]).slice(4)), fy.map(i => ({ x: i / 53, t: N4MON[n4dt(wy[i][6]).getMonth()][0] })), fy.map(i => i / 53).concat([1]), .66);
  R["6M"].nodots = R.Y.nodots = true;
  const bl = {}; N4RK.forEach(r => { bl[r] = below(R[r]._list); delete R[r]._list; });
  // D: the last session against the one before it
  if (hist.length > 1) bl.D = below([hist[hist.length - 2], last], [last]);
  const h = N4P.n4ex.h.replace("n4-k-ex", "n4-k-ex n4-xpg").replace(/<h1>[^<]*<\/h1>/, "<h1>" + esc(name) + "</h1>");
  N4P[k] = { h, c: N4P.n4ex.c, i: { unit, ranges: R, avgRanges: [], below: bl, def: "M" } };
}

// ---------------------------------------------------------------------------
// 14.6 Weigh-in page: the calendar and share buttons, like the Training score page.
// Calendar: every month as one scrolling sheet, like Apple's Calendar (15.41: a line over each week, today in red, the weight under the day);
// tap a day to open it. Share: a picture of the day's weight and date for the iPhone share sheet.
// ---------------------------------------------------------------------------
function n4wcalHTML() {
  const m = n4wmap(), first = n4wfirst(), cur = (PAGE && PAGE.wsel) || N4TODAY;
  let d = n4dt(first.slice(0, 8) + "01"); const end = n4dt(N4TODAY); let h = "";
  while (d.getFullYear() < end.getFullYear() || d.getFullYear() === end.getFullYear() && d.getMonth() <= end.getMonth()) {
    const y = d.getFullYear(), mo = d.getMonth(), n = new Date(y, mo + 1, 0).getDate(), lead = (new Date(y, mo, 1).getDay() + 7 - n4wsd()) % 7;
    h += '<section class="n4-cm" data-t="' + N4MON[mo] + " " + y + '"><div class="n4-cmh"><span style="grid-column:' + (lead + 1) + '">' + N4MON[mo].slice(0, 3) + '</span></div><div class="n4-cg">';
    for (let i = 0; i < lead; i++) h += "<i></i>";
    for (let k = 1; k <= n; k++) {
      const iso = n4iso(new Date(y, mo, k)), st = n4wstate(m, iso);
      h += '<button class="n4-wcd' + (m[iso] != null ? " n4-has" : "") + (st === "fu" ? " n4-fu" : "") + ([0, 6].includes(n4dt(iso).getDay()) ? " n4-we" : "") + (iso === N4TODAY ? " n4-td" : "") + (iso === cur ? " n4-on" : "") + '"' + (st === "fu" ? "" : ' data-a="n4wcalday" data-d="' + iso + '"') + "><b>" + k + "</b>" + (m[iso] != null ? "<small>" + m[iso].toFixed(1) + "</small>" : "") + "</button>";
    }
    h += "</div></section>"; d = new Date(y, mo + 1, 1);
  }
  return '<div class="n4 n4-calov" id="n4cal"><div class="n4-calsh n4-k-weigh"><div class="n4-calhd"><button class="n4-circ n4-calx" data-a="n4calx" aria-label="Close">'
    + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2 id="n4calt"></h2></div>'
    + '<div class="n4-calwk">' + n4wl().split("").map(l => "<span>" + l + "</span>").join("") + '</div><div class="n4-calsc" id="n4calsc">' + h + "</div></div></div>";
}
ACT.n4wcal = () => {
  if ($("#n4cal")) return; haptic();
  document.body.insertAdjacentHTML("beforeend", n4wcalHTML());
  const ov = $("#n4cal"), sc = $("#n4calsc"), el = sc.querySelector(".n4-on") || sc.lastElementChild;
  if (el) sc.scrollTop = Math.max(0, el.offsetTop - sc.clientHeight * .45);
  n4calTitle(); sc.addEventListener("scroll", n4calTitle, { passive: true });
  requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add("n4-open")));
};
ACT.n4wcalday = el => { const d = el.dataset.d; ACT.n4calx(); if (PAGE && PAGE.kind === "n4weighin") ACT.n4wsel({ dataset: { d } }); };
ACT.n4wshare = async () => {
  const m = n4wmap(), iso = (PAGE && PAGE.wsel) || N4TODAY, kg = m[iso], d = n4dt(iso);
  const long = d.getDate() + " " + N4MON[d.getMonth()] + " " + d.getFullYear(), short = d.getDate() + " " + N4MON[d.getMonth()].slice(0, 3);
  if (kg == null) return toast("No weigh-in on " + short);
  const text = "My weigh-in on " + short + ": " + kg.toFixed(1) + " kg";
  let file = null;
  try {
    const S = 720, cv = document.createElement("canvas"); cv.width = S; cv.height = S;
    let g; try { g = cv.getContext("2d", { colorSpace: "display-p3" }); } catch (e) { g = null; } if (!g) g = cv.getContext("2d");
    const col = getComputedStyle($("#page .n4")).getPropertyValue("--c-weigh").trim() || "#fff";   // the page's own colour
    g.fillStyle = "#000"; g.fillRect(0, 0, S, S); g.textAlign = "center";
    g.fillStyle = "rgba(235,235,245,.6)"; g.font = "600 34px -apple-system, system-ui, sans-serif"; g.fillText("WEIGH-IN", S / 2, S * .33);
    g.fillStyle = col; g.font = "600 150px ui-rounded, -apple-system, system-ui, sans-serif"; g.fillText(kg.toFixed(1), S / 2, S * .56);
    g.fillStyle = "rgba(235,235,245,.6)"; g.font = "500 48px -apple-system, system-ui, sans-serif"; g.fillText("kg", S / 2, S * .66);
    g.font = "400 40px -apple-system, system-ui, sans-serif"; g.fillText(long, S / 2, S * .8);
    const blob = await new Promise(res => cv.toBlob(res, "image/png")); if (blob) file = new File([blob], "Weigh-in.png", { type: "image/png" });
  } catch (e) { file = null; }
  try {
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: text, text });
    else if (navigator.share) await navigator.share({ text });
    else toast(text);
  } catch (e) { /* closed the share sheet */ }
};

// ---------------------------------------------------------------------------
// 14.7 dashboard Workouts card (Nit, 14 Dec): "Workouts this week". A bar per day, Monday to Sunday;
// a full bar is 100 and each bar is that day's Training score. Tap a day: how long you trained that day.
// Tap the card again: back to the week, with the number of workouts and the average training time a week.
// The tap on the arrow, or on the card while it shows the week, opens the Workouts page.
// ---------------------------------------------------------------------------
let N4WKSEL = null;
function n4wkBody(still) {
  // 14.7.1 (Nit): the same thin bars as the Sets and Exercises cards, no average line, the normal card size.
  // The number sits on one line with "this week" (or the day's time with the day), so the bars keep their full length.
  const days = [...Array(7)].map((_, i) => n4add(n4mon0(N4TODAY), i)), recs = days.map(d => N4DAY[d]);
  const n = lvSes(days.filter(d => d <= N4TODAY)).length, sel = N4WKSEL, sr = sel != null ? recs[sel] : null;
  let top;
  // 15.43: the same order as every other card: a white label, then the number. 15.44: saved workouts, not days, the same count as the page behind it
  if (sel == null) top = '<span class="n4-cs">This week</span><b class="n4-big n4-cc">' + n + "</b>";
  else { const d = n4dt(days[sel]); top = '<span class="n4-cs">' + N4WD[d.getDay()].slice(0, 3) + " " + d.getDate() + " " + N4MON[d.getMonth()].slice(0, 3) + '</span><b class="n4-big n4-cc">' + (sr && sr.s ? Math.max(1, sr.m) + "<small>min</small>" : "Rest") + "</b>"; }
  const ti = days.indexOf(N4TODAY);
  const cols = recs.map((r, i) => { const v = r && r.m && days[i] <= N4TODAY ? Math.round(r.f * 100) : 0;   // 14.9: rest day = empty
    return '<i data-a="n4wkbar" data-i="' + i + '" class="' + (sel != null && sel !== i ? "n4-dim" : "") + (sel === i ? " n4-on" : "") + '">' + (v ? '<em style="height:' + v + '%"></em>' : "") + "</i>"; }).join("");
  const lab = n4wl().split("").map((l, i) => '<span class="' + (i === sel ? "n4-sel" : i === ti && sel == null ? "n4-on" : i > ti ? "n4-ft" : "") + '">' + l + "</span>").join("");
  return top + '<div class="n4-wk n4-wkw' + (still ? " n4-still" : "") + '"><div class="n4-wp">' + cols + '</div><div class="n4-wx">' + lab + "</div></div>";
}
function n4wkRedraw() { $$(".n4-wkcard").forEach(c => { const chev = c.querySelector(".n4-chev"), ct = c.querySelector(".n4-ct"); c.innerHTML = ""; c.append(ct, chev); c.insertAdjacentHTML("beforeend", n4wkBody(true)); }); }
ACT.n4wkbar = el => { const i = +el.dataset.i; N4WKSEL = N4WKSEL === i ? null : i; haptic(); n4wkRedraw(); };
ACT.n4wkcard = () => { if (N4WKSEL != null) { N4WKSEL = null; haptic(); n4wkRedraw(); return; } openPage({ kind: "n4workouts" }); };
