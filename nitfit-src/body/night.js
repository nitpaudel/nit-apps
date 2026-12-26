// One night: the stages as steps from awake down to deep sleep, and under them heart rate, HRV, breathing, oxygen and movement on the
// same clock. A finger on the page picks one moment in all of them at once.

const STAGES = [
  ["awake", "Awake"],
  ["rem", "REM"],
  ["light", "Light"],
  ["deep", "Deep"],
];
const stageName = s => (STAGES.find(x => x[0] === s) || ["", ""])[1];

// the steps. Every stage is a rounded piece in its row, thin lines join them
function nightSteps(n, row, gap) {
  const y = s => STAGES.findIndex(x => x[0] === s) * (row + gap),
    X = m => ((m / n.inBed) * 100).toFixed(2);
  let h = "";
  n.seg.forEach((s, i) => {
    const p = n.seg[i - 1];
    if (p) {
      const a = y(p[0]) + row / 2,
        b = y(s[0]) + row / 2,
        down = b > a;
      h +=
        '<u style="left:' +
        X(s[1]) +
        "%;top:" +
        Math.min(a, b) +
        "px;height:" +
        Math.abs(b - a) +
        "px;--a:var(--s-" +
        (down ? p[0] : s[0]) +
        ");--b:var(--s-" +
        (down ? s[0] : p[0]) +
        ')"></u>';
    }
    h += '<i class="s-' + s[0] + '" style="left:' + X(s[1]) + "%;width:" + X(s[2]) + "%;top:" + y(s[0]) + "px;height:" + row + 'px"></i>';
  });
  return '<div class="b-steps" style="height:' + (row * 4 + gap * 3) + 'px">' + h + "</div>";
}

// a band that doesn't send the stages by the clock: the same night as one bar, with its parts side by side
function plainNight(n, h) {
  const P = n.min ? ["deep", "light", "rem", "awake"].map(s => [s, n.min[s]]) : [["whole", n.asleep]];
  return (
    '<div class="b-nbar" style="height:' +
    h +
    'px">' +
    P.map(p => '<i class="s-' + p[0] + '" style="flex:' + p[1] + '"></i>').join("") +
    '</div><div class="b-nx"><span>' +
    hourClock(n.bed).join(" ") +
    "</span><span>" +
    hourClock(n.up).join(" ") +
    "</span></div>"
  );
}

const NIGHT_LANES = [
  ["hr", "Heart rate", "bpm", "heart", v => Math.round(v), n => n.hr],
  ["hrv", "HRV", "ms", "hrv", v => Math.round(v), n => n.hrv],
  ["br", "Breathing", "a min", "breath", v => v.toFixed(1), n => n.br],
  ["ox", "Blood oxygen", "%", "breath", v => Math.round(v), n => n.ox],
  ["move", "Movement", "", "sleep", v => (v > 0.4 ? "A lot" : v > 0.1 ? "A little" : "Still"), null],
];
const laneValue = (L, v) => L[4](v) + (L[2] ? "<small" + (L[2] === "a min" ? ' class="lo"' : "") + ">" + L[2] + "</small>" : "");
function laneSvg(id, V) {
  const n = V.length;
  if (id === "move")
    return (
      '<svg viewBox="0 0 1000 100" preserveAspectRatio="none"><path class="bars" d="' +
      V.map((v, i) => "M" + (((i + 0.5) / n) * 1000).toFixed(0) + " 100V" + (100 - Math.max(5, v * 96)).toFixed(0)).join("") +
      '"/></svg>'
    );
  const lo = Math.min(...V),
    hi = Math.max(...V),
    d = Math.max(hi - lo, 1);
  return (
    '<svg viewBox="0 0 1000 100" preserveAspectRatio="none"><path d="' +
    smoothPath(V.map((v, i) => [((i + 0.5) / n) * 1000, 92 - ((v - lo) / d) * 84])) +
    '"/></svg>'
  );
}

// the hours under the night: every second full hour, not too close to the two ends
function nightHours(n) {
  const h = [],
    len = n.up - n.bed;
  for (let t = Math.ceil(n.bed); t < n.up; t++) if (t % 2 === 0 && t - n.bed > 0.8 && n.up - t > 0.8) h.push([(t - n.bed) / len, t]);
  return h;
}
const nightAxis = n =>
  '<div class="b-nx"><span>' +
  hourClock(n.bed).join(" ") +
  "</span>" +
  nightHours(n)
    .filter(x => x[0] > 0.2 && x[0] < 0.8) // the two clock times at the ends need their room
    .map(x => '<span class="c" style="left:' + (x[0] * 100).toFixed(2) + '%">' + (((x[1] % 12) + 12) % 12 || 12) + "</span>")
    .join("") +
  '<span class="e">' +
  hourClock(n.up).join(" ") +
  "</span></div>";

function nightGraph(d) {
  const n = bandDay(d).night,
    C = n.curves;
  return (
    '<div class="b-night" data-d="' +
    d +
    '"><div class="b-nb"><div class="b-nl">' +
    STAGES.map(s => "<span>" + s[1] + "</span>").join("") +
    '</div><div class="b-np">' +
    nightHours(n)
      .map(x => '<s style="left:' + (x[0] * 100).toFixed(2) + '%"></s>')
      .join("") +
    nightSteps(n, 32, 16) +
    "</div></div>" +
    nightAxis(n) +
    NIGHT_LANES.filter(L => C[L[0]])
      .map(
        L =>
          '<div class="b-lane bk-' +
          L[3] +
          '"><p><span>' +
          L[1] +
          '</span><b data-l="' +
          L[0] +
          '">' +
          (L[5] ? laneValue(L, L[5](n)) : "") +
          '</b></p><div class="b-np">' +
          laneSvg(L[0], C[L[0]]) +
          "</div></div>"
      )
      .join("") +
    '<em class="b-cur"></em></div>'
  );
}

// ---------- A finger along the night ----------
let nightGlide = null;
function showNight(box, x) {
  const n = bandDay(box.dataset.d).night,
    pl = $(".b-np", box).getBoundingClientRect(),
    hd = $("#n4in .n4-hd"),
    cur = $(".b-cur", box);
  if (x == null) {
    box.classList.remove("on");
    hd.classList.remove("n4-pick");
    hd.innerHTML = box.__hd;
    NIGHT_LANES.forEach(L => {
      const b = $('[data-l="' + L[0] + '"]', box);
      if (b) b.innerHTML = L[5] ? laneValue(L, L[5](n)) : "";
    });
    return;
  }
  const f = Math.max(0, Math.min(0.999, (x - pl.left) / pl.width)),
    m = f * n.inBed,
    s = n.seg.filter(q => q[1] <= m).pop() || n.seg[0];
  cur.style.transform = "translateX(" + (pl.left - box.getBoundingClientRect().left + f * pl.width).toFixed(1) + "px)";
  box.classList.add("on");
  hd.classList.add("n4-pick");
  hd.innerHTML =
    '<div class="n4-hd2"><span>In this piece</span><b>' +
    s[2] +
    "<small>min</small></b></div><span>" +
    hourClock(n.bed + m / 60).join(" ") +
    '</span><b class="t-' +
    s[0] +
    '">' +
    stageName(s[0]) +
    "</b>";
  NIGHT_LANES.forEach(L => {
    const b = $('[data-l="' + L[0] + '"]', box),
      V = n.curves[L[0]];
    if (b && V) b.innerHTML = laneValue(L, V[Math.floor(f * V.length)]);
  });
}
document.addEventListener("pointerdown", e => {
  const box = e.target.closest && e.target.closest(".b-night");
  if (!box || e.button > 0 || nightGlide) return;
  if (!box.classList.contains("on")) box.__hd = $("#n4in .n4-hd").innerHTML;
  nightGlide = { id: e.pointerId, box, f: 0 };
  showNight(box, e.clientX);
});
document.addEventListener("pointermove", e => {
  const G = nightGlide;
  if (!G || G.id !== e.pointerId) return;
  G.x = e.clientX;
  if (G.f) return; // at most once for every picture on the screen
  G.f = requestAnimationFrame(() => {
    G.f = 0;
    if (nightGlide === G && G.box.isConnected) showNight(G.box, G.x);
  });
});
const endNightGlide = e => {
  const G = nightGlide;
  if (!G || G.id !== e.pointerId) return;
  nightGlide = null;
  if (G.box.isConnected) showNight(G.box, null);
};
document.addEventListener("pointerup", endNightGlide);
document.addEventListener("pointercancel", endNightGlide);
