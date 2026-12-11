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
  const n = r.bars.length, b0 = r.min || 0, top = r.max - b0, bw = r.bw || .6;
  let h = '<div class="n4-ch' + (avgOn ? " n4-avg" : "") + '"><div class="n4-pl" data-a="n4pick">';
  r.ticks.forEach(t => { h += '<span class="n4-hl" style="bottom:' + ((t - b0) / top * 100) + '%"><b>' + n4axis(t) + "</b></span>"; });
  (r.vl || []).forEach(x => { h += '<span class="n4-vl" style="left:' + (x * 100) + '%"></span>'; });
  h += '<div class="n4-bars">';
  r.bars.forEach((v, i) => { if (!v) return; const w = bw / n * 100, l = (i + (1 - bw) / 2) / n * 100;
    h += '<em data-i="' + i + '"' + (i === pick ? ' class="n4-sel"' : "") + ' style="left:' + l + "%;width:" + w + "%;height:" + Math.max(.6, (v - b0) / top * 100) + '%"></em>'; });
  h += "</div>";
  if (r.avg) h += '<span class="n4-av" style="bottom:' + ((r.avg.v - b0) / top * 100) + '%"><b>' + r.avg.text + "</b></span>";
  if (r.empty) h += '<div class="n4-empty">' + r.empty + "</div>";
  h += '</div><div class="n4-xl">';
  (r.xl || []).forEach(s => { h += '<span class="' + (s.c ? "n4-c" : "") + (s.on ? " n4-on" : "") + '" style="left:' + (s.x * 100) + '%">' + s.t + "</span>"; });
  return h + "</div></div>";
}
// the part of an inside page under the D W M 6M Y switch
function n4inner(k) {
  const cfg = N4P[k].i, st = n4st(k), r = cfg.ranges[st.r];
  const canAvg = !!r.avg && (cfg.avgRanges || []).indexOf(st.r) >= 0; if (!canAvg) st.avg = false;
  const unit = r.unit === undefined ? cfg.unit : r.unit;
  let lbl, val, u = unit, picked = false;
  if (st.avg) { lbl = r.avg.label; val = r.avg.text; u = r.avg.unit || cfg.unit; }
  else if (st.pick != null && r.tips && r.kind === "bars" && r.bars[st.pick]) { lbl = r.tips[st.pick]; val = n4fmt(r.bars[st.pick]); picked = true; }
  else { st.pick = null; lbl = r.label; val = r.value; }
  if (val === "1" && u && /s$/.test(u)) u = u.slice(0, -1);
  let h = '<div class="n4-hd' + (picked ? " n4-pick" : "") + '"><span>' + lbl + "</span><b>" + val + (u ? "<small>" + u + "</small>" : "") + "</b></div>";
  h += '<div id="n4viz">' + (r.kind === "html" ? r.html : n4bars(r, st.avg, st.pick)) + "</div>";
  h += '<div id="n4pill">' + (canAvg ? '<button class="n4-pill' + (st.avg ? " n4-on" : "") + '" data-a="n4avg">Average<em>' + (st.avg ? "On" : "Off") + "</em></button>"
    : (r.pill !== undefined ? r.pill : (cfg.avgRanges && cfg.avgRanges.length ? '<div class="n4-pill" style="opacity:.55">Average<em>Unavailable</em></div>' : ""))) + "</div>";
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
  const w = S.weights[today()];
  h = h.replace("@WKG@", w ? (+w.kg).toFixed(1) : "0.0").replace(" n4-@WCLS@", w ? "" : " n4-nowt");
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
ACT.n4avg = () => { const k = PAGE && PAGE.kind; if (!k) return; const st = n4st(k); st.avg = !st.avg; st.pick = null; haptic(); n4redraw(); };
ACT.n4pick = (el, e) => {
  const k = PAGE && PAGE.kind; if (!k || !e) return; const st = n4st(k), r = N4P[k].i.ranges[st.r];
  if (st.avg || !r.tips || r.kind !== "bars") return;
  const rc = el.getBoundingClientRect(), i = Math.floor((e.clientX - rc.left) / rc.width * r.bars.length);
  if (i < 0 || i >= r.bars.length || !r.bars[i]) return;
  st.pick = st.pick === i ? null : i; n4redraw();
};
