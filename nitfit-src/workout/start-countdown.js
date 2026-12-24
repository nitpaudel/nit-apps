// Start: the card grows, 3, 2, 1, and the workout opens.

// Apple Fitness style. A ring draws in with "Ready", then 3, 2, 1 while the ring runs
// down, with the workout's name under it, then the workout opens. About 4.5 seconds. Taps do not
// skip it (a double tap used to cut it short).
const countdown = {
  back: ["#A99BFF", "#6A58FF", "#2A2366"],
  chest: ["#FF7A9A", "#FF2D5A", "#5C1024"],
  legs: ["#FFC75A", "#FF9500", "#5E3606"],
  rest: ["#D8D8DE", "#9A9AA2", "#3A3A3E"],
};
ACT.w5go = el => {
  if (activeSession()) return ACT.resume();
  const dk = el.dataset.day;
  if (!dk || !DAYS[dk]) return;
  if (document.querySelector(".w8-cd")) return;
  haptic();
  try {
    unlockAudio();
    ensureAudio();
  } catch (_) {}
  const kind = pictureKindOf(dk),
    col = countdown[kind] || countdown.rest,
    R = 112,
    C = 2 * Math.PI * R,
    GAP = 0,
    LR = (C * (360 - GAP)) / 360;
  // rings drawn as paths so they always run clockwise: Ready starts at the bottom, the countdown at the top
  const ringD = top => (top ? "M130 18A112 112 0 1 1 130 242A112 112 0 1 1 130 18" : "M130 242A112 112 0 1 1 130 18A112 112 0 1 1 130 242");
  const ov = document.createElement("div");
  ov.className = "w8-cd w8-" + kind;
  ov.innerHTML =
    '<div class="w8-mid"><svg class="w8-ring" viewBox="0 0 260 260" aria-hidden="true"><defs><linearGradient id="w8g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' +
    col[1] +
    '"/><stop offset="1" stop-color="' +
    col[0] +
    '"/></linearGradient></defs>' +
    '<circle class="w8-trk" cx="130" cy="130" r="' +
    R +
    '" stroke="' +
    col[2] +
    '"/>' +
    '<path class="w8-rdy" d="' +
    ringD(false) +
    '" stroke="url(#w8g)" stroke-dasharray="0 ' +
    C.toFixed(1) +
    '" transform="rotate(' +
    GAP / 2 +
    ' 130 130)"/>' +
    '<path class="w8-arc" d="' +
    ringD(true) +
    '" stroke="url(#w8g)" stroke-dasharray="' +
    C.toFixed(1) +
    " " +
    C.toFixed(1) +
    '"/></svg>' +
    '<b class="w8-txt w8-ready">Ready</b><b class="w8-txt w8-num" aria-live="polite"></b></div>' +
    '<div class="w8-name">' +
    esc(DAYS[dk].name) +
    "</div>";
  ov.addEventListener(
    "click",
    e => {
      e.stopPropagation();
      e.preventDefault();
    },
    true
  );
  ov.addEventListener(
    "dblclick",
    e => {
      e.stopPropagation();
      e.preventDefault();
    },
    true
  );
  document.body.appendChild(ov);
  const rdy = ov.querySelector(".w8-rdy"),
    arc = ov.querySelector(".w8-arc"),
    num = ov.querySelector(".w8-num"),
    rt = ov.querySelector(".w8-ready");
  const T_READY = 1400,
    T_CD = 3000,
    t0 = performance.now();
  let shown = 0,
    done = false;
  const FREEZE = /[?&]dev\b/.test(location.search) ? +(new URLSearchParams(location.search).get("cdt") || 0) : 0; // test only: hold one moment
  const go = () => {
    if (done) return;
    done = true;
    countdownTone(true);
    ov.classList.add("w8-out");
    setTimeout(() => ov.remove(), 380);
    ACT.start({ dataset: { day: dk } });
  };
  const setNum = n => {
    if (n === shown) return;
    shown = n;
    num.classList.remove("w8-in");
    void num.offsetWidth;
    num.textContent = String(n);
    num.classList.add("w8-in");
    haptic();
    if (!FREEZE) countdownTone(false);
  };
  requestAnimationFrame(() => {
    ov.classList.add("w8-on");
  });
  const frame = now => {
    if (!ov.isConnected || done) return;
    const t = FREEZE || now - t0;
    if (t < T_READY) {
      const p = Math.min(1, t / 520),
        e = 1 - Math.pow(1 - p, 3); // the ring draws in, clockwise from the bottom
      rdy.setAttribute("stroke-dasharray", (LR * e).toFixed(1) + " " + C.toFixed(1));
      rdy.style.opacity = LR * e < 2 ? "0" : "";
      rt.classList.toggle("w8-in", t > 240);
      rt.classList.toggle("w8-gone", t > T_READY - 150);
    } else {
      ov.classList.add("w8-run");
      const q = Math.min(1, (t - T_READY) / T_CD);
      arc.setAttribute("stroke-dasharray", (C * (1 - q)).toFixed(1) + " " + C.toFixed(1)); // the ring runs down toward the top
      arc.style.opacity = C * (1 - q) < 26 ? String(Math.max(0, (C * (1 - q)) / 26)) : ""; // no dot left on the ring at the end
      if (q < 1) setNum(Math.max(1, 3 - Math.floor((t - T_READY) / 1000)));
      if (q >= 1 && !FREEZE) return setTimeout(go, 120);
    }
    if (FREEZE) return;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
};

ACT.resume = () => {
  const m = $("#mini"),
    from = !PAGE && !reducedMotion() ? rectOf(m) : null; // the workout grows out of the small bar
  if (from) $("#page").classList.add("vup");
  closeSheet();
  closeDialog();
  pageStack = [];
  PAGE = { kind: "log" };
  openExercise = null;
  renderPage();
  if (from && PAGE) growFromMini(from, m);
};
ACT.start = el => {
  if (activeSession()) return ACT.resume();
  const dk = el.dataset.day,
    d = today();
  addEvent("session.started", { v2: 1, dayKey: dk, name: dayFull(dk), items: itemsForDay(dk, d) });
  haptic();
  closeSheet();
  pageStack = [];
  PAGE = { kind: "log" };
  openExercise = -1;
  $("#page").scrollTop = 0;
  renderPage();
};
ACT.emptyWorkout = () => {
  if (activeSession()) return ACT.resume();
  addEvent("session.started", { v2: 1, dayKey: null, name: "Empty Workout", items: [] });
  closeSheet();
  pageStack = [];
  PAGE = { kind: "log" };
  openExercise = 0;
  renderPage();
  ACT.addEx();
};
