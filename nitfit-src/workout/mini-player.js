// The small player above the tab bar while a workout runs, like Apple Music: it grows into the workout and shrinks back.

// y0, v: where the finger let go and how fast it went
ACT.minimize = (y0, v) => {
  const leave = () => {
    closeSheet();
    PAGE = null;
    pageStack = [];
    renderPage();
  };
  if (!(PAGE && PAGE.kind === "log") || reducedMotion()) {
    leave();
    return render();
  }
  shrinkToMini(leave, typeof y0 === "number" ? y0 : 0, typeof v === "number" ? v : 0);
};

// SPEED: the tab under a running workout is brought up to date while his finger is off the screen, so that pushing the workout down
// never has to wait for it
let underTimer = 0;
function warmTabUnderWorkout() {
  clearTimeout(underTimer);
  if (!PAGE || PAGE.kind !== "log") return;
  underTimer = setTimeout(warmTabUnderWorkout, 700);
  if (document.hidden || Date.now() - lastTouch < 1300 || openSheetName || setPad || document.body.classList.contains("ringing")) return;
  const m = $("#main");
  if (m.__tab !== TAB || paneIsFresh(m) || (!isStandalone() && !/dev/.test(location.search))) return;
  const y = m.scrollTop;
  paneFill(m, TAB);
  m.scrollTop = y;
}
// the tab when the workout has come down: as it stands if nothing changed, else drawn new
function showTabAgain() {
  if (PAGE) return;
  const m = $("#main"),
    y = m.scrollTop;
  tabSwitching = paneIsFresh(m);
  try {
    render();
  } finally {
    tabSwitching = false;
  }
  $("#main").scrollTop = y;
}

// Apple Music style motion
const APPLE_EASE = "cubic-bezier(.32,.72,0,1)";
function rectOf(el) {
  if (!el || el.hidden) return null;
  const r = el.getBoundingClientRect();
  return r.width ? r : null;
}
// where the small bar will stand, asked before it is there (the numbers are the ones in styles/mini-player.css)
function miniPlayerBox() {
  const small = document.body.classList.contains("tsmall"),
    p = document.createElement("div");
  p.style.cssText =
    "position:fixed;visibility:hidden;contain:strict;" +
    (small
      ? "left:calc(50% - 96px);width:256px;height:56px;bottom:var(--tbB)"
      : "left:calc(50% - 140px);width:280px;height:52px;bottom:calc(var(--tbB) + 70px)");
  document.body.appendChild(p);
  const r = p.getBoundingClientRect();
  p.remove();
  return r;
}
const reducedMotion = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

// open: the workout grows up out of the mini bar; its edges open out from the bar's box
const clipTo = (R, r) =>
  "inset(" +
  R.top.toFixed(1) +
  "px " +
  (innerWidth - R.left - R.width).toFixed(1) +
  "px " +
  (innerHeight - R.top - R.height).toFixed(1) +
  "px " +
  R.left.toFixed(1) +
  "px round " +
  r +
  "px)";
const CLIP_FULL = "inset(0px 0px 0px 0px round 0px)";
function flyBar(F, R, out) {
  // the floating bar and the mini bar are the same glass: one turns into the other
  if (!F) return;
  const bar = F.querySelector("#iwbar"),
    B = rectOf(bar);
  if (!B) return;
  const sx = R.width / B.width,
    sy = R.height / B.height,
    tx = R.left + R.width / 2 - (B.left + B.width / 2),
    ty = R.top + R.height / 2 - (B.top + B.height / 2);
  const cs = getComputedStyle(bar).transform,
    base = cs && cs !== "none" ? cs : "";
  const away = "translate(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px) " + base + " scale(" + sx.toFixed(3) + "," + sy.toFixed(3) + ")",
    home = base || "none";
  bar.style.transformOrigin = "50% 50%";
  return bar.animate(
    out
      ? [
          { transform: home, opacity: 1 },
          { opacity: 1, offset: 0.7 },
          { transform: away, opacity: 0 },
        ]
      : [
          { transform: away, opacity: 0 },
          { opacity: 1, offset: 0.35 },
          { transform: home, opacity: 1 },
        ],
    { duration: out ? 470 : 540, easing: APPLE_EASE, fill: out ? "forwards" : "none" }
  );
}
function growFromMini(R, mini) {
  const pg = $("#page"),
    M = $("#main"),
    F = $("#iwfix"),
    w = pg.querySelector(".iw");
  pg.style.transformOrigin = "";
  pg.animate(
    [
      { clipPath: clipTo(R, 28), webkitClipPath: clipTo(R, 28), backgroundColor: "#3A3A3E" },
      { backgroundColor: "#1C1C1E", offset: 0.4 },
      { clipPath: CLIP_FULL, webkitClipPath: CLIP_FULL, backgroundColor: "#000" },
    ],
    { duration: 560, easing: APPLE_EASE }
  );
  if (w)
    w.animate(
      [
        { transform: "translateY(" + Math.round((R.top - innerHeight * 0.5) * 0.35) + "px) scale(.94)", opacity: 0 },
        { opacity: 1, offset: 0.45 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 560, easing: APPLE_EASE }
    );
  if (M)
    M.animate(
      [
        { transform: "none", opacity: 1 },
        { transform: "scale(.93)", opacity: 0.4 },
      ],
      { duration: 560, easing: APPLE_EASE }
    );
  flyBar(F, R, false);
  if (mini) {
    const g = mini.cloneNode(true);
    g.removeAttribute("id");
    g.className = "iwghost";
    g.hidden = false;
    g.setAttribute("style", "left:" + R.left + "px;top:" + R.top + "px;width:" + R.width + "px;height:" + R.height + "px");
    document.body.appendChild(g);
    g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: "ease-out" }).onfinish = () => g.remove();
  }
}
let workoutFalling = 0;

// close, like Apple Music: the whole page slides down off the screen, the app behind comes forward,
// and the floating bar flies into the mini bar. The pull-down and the minimize button do the same thing.
// SPEED: the fall begins at once, in the same frame the finger lets go. Only then the app closes the page, and the tab behind is
// drawn again (if it has to be) when everything stands still. It used to be the other way round, and that was the short stop he felt.
function shrinkToMini(leave, y0, v) {
  const pg = $("#page"),
    M = $("#main"),
    F = $("#iwfix"),
    Hh = innerHeight,
    ease = "cubic-bezier(.25,.75,.3,1)";
  const mt = (M && M.style.transform) || "scale(.93)",
    mo = (M && M.style.opacity) || ".4",
    left = Math.max(80, Hh - y0),
    dur = Math.round(Math.max(280, Math.min(480, v > 0.35 ? (left / v) * 1.3 : 330 + (150 * left) / Hh))),
    R = miniPlayerBox(),
    Fc = F ? F.cloneNode(true) : null;
  pg.classList.add("vup");
  workoutFalling = Date.now();
  // only moves and fades here: the iPhone runs those by itself, also while the app is busy
  const a = pg.animate([{ transform: "translate3d(0," + y0.toFixed(1) + "px,0)" }, { transform: "translate3d(0," + (Hh + 30) + "px,0)" }], {
    duration: dur,
    easing: ease,
    fill: "forwards",
  });
  pg.style.borderRadius = "38px";
  if (M) {
    M.animate(
      [
        { transform: mt, opacity: mo },
        { transform: "none", opacity: 1 },
      ],
      { duration: dur, easing: ease }
    );
    M.style.transform = "";
    M.style.opacity = "";
    M.style.transition = "";
  }
  if (Fc) {
    Fc.id = "iwfixg";
    Fc.style.pointerEvents = "none";
    Fc.style.zIndex = "46";
    document.body.appendChild(Fc);
    F.style.visibility = "hidden";
    const fa = flyBar(Fc, R, true);
    if (fa) fa.onfinish = () => Fc.remove();
    else Fc.remove();
  }
  a.onfinish = () => {
    pg.style.transform = "";
    pg.style.borderRadius = "";
    a.cancel();
    workoutFalling = 0;
    requestAnimationFrame(() => {
      if (!PAGE || PAGE.kind !== "log") pg.classList.remove("vup");
      requestAnimationFrame(showTabAgain);
    });
  };
  // two frames later the fall is on its way
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (!PAGE || PAGE.kind !== "log") return;
      leave();
      pg.style.transform = "";
      const m = $("#mini");
      if (m && !m.hidden)
        m.animate(
          [
            { opacity: 0, transform: "translateY(10px)" },
            { opacity: 0, transform: "translateY(10px)", offset: 0.3 },
            { opacity: 1, transform: "none" },
          ],
          { duration: dur + 30, easing: "ease-out", fill: "backwards" }
        );
      const T = $("#tabs");
      if (T && !T.hidden) T.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: Math.round(dur * 0.35), fill: "backwards" });
    })
  );
}

// pull down anywhere on the workout when it is scrolled to the top: the page follows your finger one to one,
// its corners round, and the app behind comes forward. Let go past a quarter of the screen, or flick, and it closes.
(() => {
  let y0 = null,
    x0 = 0,
    on = false,
    dy = 0,
    lt = 0,
    ly = 0,
    v = 0;
  const rad = d => Math.min(38, d * 0.6);
  const paint = d => {
    const pg = $("#page"),
      M = $("#main"),
      F = $("#iwfix"),
      p = Math.min(1, d / (innerHeight * 0.8));
    pg.style.transformOrigin = "";
    pg.style.transform = "translate3d(0," + d.toFixed(1) + "px,0)";
    pg.style.borderRadius = rad(d).toFixed(1) + "px";
    if (M) {
      M.style.transition = "none";
      M.style.transform = "scale(" + (0.93 + 0.07 * p).toFixed(4) + ")";
      M.style.opacity = (0.4 + 0.6 * p).toFixed(3);
    }
    if (F) F.style.transform = "translate3d(0," + d.toFixed(1) + "px,0)";
  };
  const clear = () => {
    const pg = $("#page"),
      M = $("#main"),
      F = $("#iwfix");
    pg.style.transform = "";
    pg.style.borderRadius = "";
    if (M) {
      M.style.transform = "";
      M.style.opacity = "";
      M.style.transition = "";
    }
    if (F) F.style.transform = "";
  };
  document.addEventListener(
    "touchstart",
    e => {
      const pg = $("#page");
      y0 = null;
      on = false;
      if (
        !PAGE ||
        PAGE.kind !== "log" ||
        !pg ||
        pg.scrollTop > 1 ||
        openSheetName ||
        setPad ||
        e.touches.length > 1 ||
        e.target.closest(".iw-chips8,#sch,.iw-bar,#iwfix,input,textarea")
      )
        return;
      y0 = ly = e.touches[0].clientY;
      x0 = e.touches[0].clientX;
      lt = Date.now();
      v = 0;
      dy = 0;
    },
    { passive: true }
  );
  document.addEventListener(
    "touchmove",
    e => {
      if (y0 == null) return;
      const y = e.touches[0].clientY,
        d = y - y0,
        dx = Math.abs(e.touches[0].clientX - x0),
        pg = $("#page");
      if (!on) {
        if (d < 0 || dx > Math.max(d, 4) || pg.scrollTop > 1) {
          if (d < 0 || dx > 8) y0 = null;
          return;
        }
        if (d < 2) {
          if (e.cancelable) e.preventDefault();
          return;
        }
        on = true;
      }
      if (e.cancelable) e.preventDefault();
      const now = Date.now();
      v = (y - ly) / Math.max(1, now - lt);
      ly = y;
      lt = now;
      dy = Math.max(0, d);
      paint(dy);
    },
    { passive: false }
  );
  const end = () => {
    if (y0 == null) return;
    y0 = null;
    if (!on) return;
    on = false;
    if (dy > innerHeight * 0.25 || (dy > 50 && v > 0.45)) {
      haptic();
      ACT.minimize(dy, Math.max(0, v));
      return;
    }
    const pg = $("#page"),
      M = $("#main"),
      F = $("#iwfix"),
      t0 = pg.style.transform,
      r0 = pg.style.borderRadius,
      mt = M ? M.style.transform : "",
      mo = M ? M.style.opacity : "",
      ft = F ? F.style.transform : "";
    clear();
    pg.animate(
      [
        { transform: t0, borderRadius: r0 },
        { transform: "none", borderRadius: "0px" },
      ],
      { duration: 440, easing: APPLE_EASE }
    );
    if (M && mt)
      M.animate(
        [
          { transform: mt, opacity: mo },
          { transform: "scale(.93)", opacity: 0.4 },
        ],
        { duration: 440, easing: APPLE_EASE }
      );
    if (F && ft) F.animate([{ transform: ft }, { transform: "none" }], { duration: 440, easing: APPLE_EASE });
  };
  document.addEventListener("touchend", end, { passive: true });
  document.addEventListener("touchcancel", end, { passive: true });
})();

// The mini bar: pause and skip, like Apple Music
ACT.miniSkip = () => {
  const s = activeSession();
  if (!s) return;
  const cur = pickOpenExercise(s);
  let n = s.items.length;
  for (let j = cur + 1; j < s.items.length; j++)
    if (!exDone(s, j)) {
      n = j;
      break;
    }
  openExercise = Math.min(s.items.length, n);
  haptic();
  drawMiniPlayer();
};

// The mini player, like Apple Music on iOS 26
// At rest: one glass bar above the tab bar with the exercise, the set you are on, the time, pause and next.
// Scroll down: the tab bar shrinks into one round button on the left, and the player slides into the
// same row next to it. Scroll up, or tap the round button, and the tab bar comes back.
function drawMiniPlayer() {
  const m = $("#mini"),
    s = activeSession(),
    show = !!(s && !PAGE && (isStandalone() || /dev/.test(location.search)));
  m.hidden = !show;
  document.body.classList.toggle("hasmini", show);
  if (!show) return;
  // while a Trump card is on, its light goes around this bar too
  m.classList.toggle("trump", trumpOn(s));
  m.dataset.work = s.dayKey ? pictureKindOf(s.dayKey) : "";
  const ci = pickOpenExercise(s),
    P = pauseOf(s),
    n = s.items.length,
    inEx = ci >= 0 && ci < n,
    it = inEx ? s.items[ci] : null,
    ex = it ? getEx(it.ex) || {} : null;
  const R = inEx ? rowsFor(s, ci) : null,
    done = R ? R.rows.filter((r, k) => R.logged[k]).length : 0,
    tot = it ? it.n || (R ? R.rows.length : 0) : 0;
  // warm-up and cool-down show their real progress (moves ticked) like an exercise shows its sets
  const ph = inEx ? null : ci >= n ? "c" : "w",
    PL = ph ? phaseMoves(s, ph) : null,
    pd = ph ? fixDone(s, ph, PL.length).filter(Boolean).length : 0;
  const p = tot ? done / tot : ph ? pd / PL.length : 0,
    L = 2 * Math.PI * 20;
  const name = inEx ? shortName(ex.n || "", 17) : ph === "c" ? "Cool-down" : "Warm-up",
    sub = inEx ? "Set " + Math.min(tot, done + 1) + " of " + tot : "Move " + Math.min(PL.length, pd + 1) + " of " + PL.length;
  m.innerHTML =
    '<button class="m19" data-a="resume" aria-label="Open workout"><span class="m19-t"><svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="20" class="tr"/><circle cx="23" cy="23" r="20" class="pr" stroke-dasharray="' +
    L.toFixed(1) +
    '" stroke-dashoffset="' +
    (L * (1 - p)).toFixed(1) +
    '"/></svg>' +
    (it
      ? '<span class="m19-i">' + tallThumb(it.ex) + "</span>"
      : '<span class="m19-i e' + (ph === "c" ? " cool" : "") + '">' + (ph === "c" ? coolDownFigure(s) : warmUpFigure(s)) + "</span>") +
    '</span><span class="m19-x"><b>' +
    esc(name) +
    "</b><small>" +
    sub +
    ' · <span class="clock' +
    (P.at ? " paused" : "") +
    '" id="mclock">' +
    fmtClock(elapsed(s)) +
    "</span></small></span></button>" +
    '<button class="mb" data-a="pauseToggle" aria-label="' +
    (P.at ? "Resume" : "Pause") +
    '">' +
    (P.at ? ICON.play : ICON.pause) +
    '</button><button class="mb m19n" data-a="miniSkip" aria-label="Next exercise">' +
    ICON.skip +
    "</button>";
}
function syncFoldedTab() {
  let f = document.getElementById("fold");
  const T = $("#tabs");
  if (!T) return;
  const ico = t => {
    const b = T.querySelector('[data-tab="' + t + '"] .tic svg.f') || T.querySelector('[data-tab="' + t + '"] .tic svg');
    return b ? b.outerHTML : "";
  };
  if (!f) {
    f = document.createElement("div");
    f.id = "fold";
    document.body.appendChild(f);
  }
  if (f.dataset.tab !== TAB || !f.querySelector(".fb"))
    f.innerHTML = '<button class="fb" data-a="iwUnfold" aria-label="Show tabs">' + ico(TAB) + "</button>";
  f.dataset.tab = TAB;
}
ACT.iwUnfold = () => {
  haptic();
  foldTabBar(false);
};

// The mini player opens the exact exercise you left, and remembers it even after the app closes
let OPEN_EXERCISE_KEY = null; // the workout openExercise belongs to
const openExerciseFor = s => "nitfit:logi:" + s.id;

const HALF_SHEETS = ["note", "Swap"];
