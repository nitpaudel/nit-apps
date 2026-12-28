// The Trump card, what he sees: a page with the cards, the time, and one button to hold for 30 seconds.
// He holds: the card opens into one blade of glass for each exercise and his body fills the screen behind it. What the shorter plan
// leaves out turns to dust, what stays closes into one card, and that card flies to its place on the workout page.
// Letting go early changes nothing: everything runs back into the closed card.
// The moments are worked out in workout/trump-story.js, drawn in workout/trump-paint.js, heard in workout/trump-sound.js.

const TRUMP_HOLD =
  /[?&]dev\b/.test(location.search) && +new URLSearchParams(location.search).get("tsec")
    ? +new URLSearchParams(location.search).get("tsec")
    : 30; // test only: a shorter hold
const TRUMP_TIMES = [20, 30, 40, 50];
const TRUMP_CUSTOM = { from: 10, to: 90, row: 34 };
const TRUMP_END = 3.75; // seconds after the lock until the page is gone
let trumpPage = null;

ACT.iwTrump = () => {
  haptic();
  closeSheet();
  openTrumpPage();
};

// the menu with the Trump card in it is open: its pictures and sounds are fetched now, once, so the page is there at once later
function warmTrump() {
  if (warmTrump.done) return;
  warmTrump.done = true;
  setTimeout(() => {
    ["front", "back"].forEach(v => fetch("pictures/body/lines-" + v + ".webp").catch(() => 0));
    fetchTrumpSound();
  }, 600);
}

const trumpCount = (n, one) => n + " " + one + (n === 1 ? "" : "s");

function openTrumpPage() {
  const s = activeSession();
  if (!s || trumpPage) return;
  const on = trumpOn(s),
    left = trumpCardsLeft(s.d),
    play = !on && left > 0,
    used = on ? [] : trumpUsed(s.d),
    el = document.createElement("div"),
    T = (trumpPage = {
      el,
      s,
      left,
      play,
      on,
      used,
      minutes: on ? s.items.find(it => it.trump).trump : 30,
      custom: 35,
      isCustom: false,
      hold: 0,
      up: 0,
      after: 0,
      clock: 0,
      state: "rest",
    });
  el.className = "trp";
  el.innerHTML =
    '<div class="trp-low"></div><div class="trp-top"><button class="trp-x" data-a="trumpClose" aria-label="Close">' +
    ICON.close +
    "</button><h2>Trump card</h2><p>" +
    (on ? "On for this workout" : left ? left + " left this week" : "Two new cards on Sunday") +
    '</p></div><div class="trp-stage"></div>' +
    (play
      ? '<div class="trp-time"><div class="trp-up"><h3>Pick your time</h3>' +
        glideSwitchHtml(
          "trp-seg",
          TRUMP_TIMES.map(m => '<button data-a="trumpTime" data-m="' + m + '">' + m + "</button>").join("") +
            '<button data-a="trumpTime" data-m="custom">Custom</button>'
        ) +
        '</div><div class="trp-whl"><i></i><div class="trp-sc">' +
        Array.from({ length: TRUMP_CUSTOM.to - TRUMP_CUSTOM.from + 1 }, (_, k) => "<b>" + (TRUMP_CUSTOM.from + k) + "</b>").join("") +
        '</div><span>min</span></div></div><div class="trp-say"><p></p><p></p></div>' +
        '<button class="trp-hold"><i></i><span>Hold</span><em></em></button>'
      : '<div class="trp-was' +
        (on ? "" : " two") +
        '">' +
        (on
          ? "<p><b>" + trumpCount(s.items.length, "exercise") + "</b><span>" + T.minutes + " minutes</span></p>"
          : used
              .map(u => "<p><b>" + trumpDayName(u.d) + "</b><span>" + u.items.find(it => it.trump).trump + " minutes</span></p>")
              .join("")) +
        "</div>");
  document.body.appendChild(el);
  if (play) {
    drawTrumpTime();
    placeThumb($(".trp-seg", el), null, true);
    bindTrumpWheel();
    bindTrumpHold();
    loadTrumpSound();
  } else setTrumpCast(T);
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      el.classList.add("in");
      // the page is on the screen first, then the card is made ready: no stop in the animation
      setTimeout(() => trumpPage === T && startTrumpDrawing(T), 60);
    })
  );
}
const trumpDayName = d => noonOf(d).toLocaleDateString("en-GB", { weekday: "long" });

function closeTrumpPage(now) {
  const T = trumpPage;
  if (!T) return;
  trumpPage = null;
  if (T.unlisten) T.unlisten();
  cancelAnimationFrame(T.raf);
  stopTrumpSound(now ? 1.2 : 0.25);
  if (!now) T.el.classList.add("quick");
  T.el.classList.remove("in");
  setTimeout(
    () => {
      T.el.remove();
      if (T.painter) T.painter.end(); // gives the memory of the graphics chip back at once
    },
    now ? 0 : 320
  );
}
ACT.trumpClose = () => {
  if (trumpPage && (trumpPage.state !== "rest" || trumpPage.hold)) return;
  haptic();
  closeTrumpPage();
};

// ----- the time -----
ACT.trumpTime = el => {
  const T = trumpPage;
  if (!T || T.state !== "rest") return;
  haptic();
  T.isCustom = el.dataset.m === "custom";
  T.minutes = T.isCustom ? T.custom : +el.dataset.m;
  drawTrumpTime();
};
function drawTrumpTime() {
  const T = trumpPage,
    seg = $(".trp-seg", T.el),
    pick = $$("button", seg).find(b => (T.isCustom ? b.dataset.m === "custom" : +b.dataset.m === T.minutes));
  placeThumb(seg, pick);
  T.el.classList.toggle("cus", T.isCustom);
  checkTrumpPlan();
}
// a card is never spent on a workout that already fits in the time
function checkTrumpPlan() {
  const T = trumpPage;
  clearTimeout(T.check);
  T.planned = false;
  T.check = setTimeout(() => trumpPage === T && setTrumpCast(T), 60);
}
// Who is in the story: every exercise that still has sets to do, with the sets it keeps. Finished ones stay out of it
function setTrumpCast(T) {
  const s = T.s,
    P = T.play && trumpPlan(s, T.minutes),
    all = s.items
      .map((it, i) => ({ ex: it.ex, left: Math.max(0, it.n - Object.keys(loggedByIdx(s, it.ex)).length), n: P ? P.n[i] : it.n }))
      .filter(q => !P || q.left),
    // the story has room for ten: what stays comes first
    list = all.length > 10 ? all.filter((q, i) => all.filter((o, k) => (o.n && !q.n) || (!o.n === !q.n && k < i)).length < 10) : all;
  clearTimeout(T.check);
  T.planned = true;
  T.plan = P;
  T.list = list;
  T.cast = trumpCast(list.length ? list : s.items.map(it => ({ ex: it.ex, n: it.n, left: it.n })));
  T.times = trumpTimes(T.cast, TRUMP_HOLD);
  if (T.painter) T.painter.cast(T.cast, T.minutes);
  if (!P) return;
  T.same = P.same || !list.length;
  const b = $(".trp-hold", T.el);
  b.classList.toggle("off", T.same);
  $("span", b).textContent = T.same ? "Already that short" : "Hold";
}
// Custom: a wheel like the iPhone's timer. A real scrolling strip, so it has the iPhone's own spin; the rows lie on a drum
function bindTrumpWheel() {
  const T = trumpPage,
    R = TRUMP_CUSTOM,
    sc = $(".trp-sc", T.el),
    rows = $$("b", sc);
  let raf = 0,
    seen = [];
  const turn = () => {
    raf = 0;
    const at = sc.scrollTop / R.row,
      mid = Math.round(at),
      now = [];
    for (let k = Math.max(0, mid - 4); k <= Math.min(rows.length - 1, mid + 4); k++) {
      const d = k - at,
        a = Math.max(-1.45, Math.min(1.45, d * 0.4)); // a drum with 2.5 rows for its radius
      rows[k].style.transform =
        "translateY(" + ((Math.sin(a) / 0.4 - d) * R.row).toFixed(1) + "px) rotateX(" + ((-a * 180) / Math.PI).toFixed(1) + "deg)";
      rows[k].style.opacity = (Math.pow(Math.cos(a), 1.6) * (Math.abs(d) < 0.5 ? 1 : 0.62)).toFixed(2);
      now.push(k);
    }
    seen.forEach(k => now.includes(k) || (rows[k].style.opacity = 0));
    seen = now;
    const v = R.from + Math.max(0, Math.min(rows.length - 1, mid));
    if (v === T.custom) return;
    T.custom = v;
    if (!T.isCustom || T.state !== "rest") return;
    haptic();
    T.minutes = v;
    checkTrumpPlan();
  };
  rows.forEach(b => (b.style.opacity = 0));
  sc.scrollTop = (T.custom - R.from) * R.row;
  turn();
  sc.addEventListener("scroll", () => raf || (raf = requestAnimationFrame(turn)), { passive: true });
}

// ----- the hold -----
function bindTrumpHold() {
  const T = trumpPage,
    b = $(".trp-hold", T.el),
    letGo = () => {
      if (T.state !== "hold") return;
      T.state = "rest";
      T.from = T.hold;
      T.backAt = 0;
      // the longer he held, the longer it takes to run back, but never long
      T.backFor = Math.min(1.7, 0.55 + 1.3 * Math.min(1, T.hold / Math.max(6, TRUMP_HOLD * 0.6)));
      T.el.classList.remove("holding");
      T.el.classList.add("undo");
      $("span", b).textContent = "Hold";
      if (T.hold > 1) sayTrump(T, "Nothing used", "Your plan is the same");
      else sayTrump(T);
      trumpSoundBack(T);
      T.unlisten();
    };
  b.addEventListener("pointerdown", e => {
    if (trumpPage !== T || T.state !== "rest" || T.hold) return;
    if (!T.planned) setTrumpCast(T);
    if (T.same || !T.ready) return;
    e.preventDefault();
    haptic();
    T.state = "hold";
    T.el.classList.remove("undo");
    T.el.classList.add("holding");
    $("span", b).textContent = "Keep holding";
    trumpSoundHold(T);
    const ev = ["pointerup", "pointercancel", "blur", "pagehide"];
    ev.forEach(k => window.addEventListener(k, letGo));
    document.addEventListener("visibilitychange", letGo);
    T.unlisten = () => {
      ev.forEach(k => window.removeEventListener(k, letGo));
      document.removeEventListener("visibilitychange", letGo);
    };
  });
}
// two lines of words above the button. The old ones go while the new ones come
function sayTrump(T, big, small, last) {
  const key = (big || "") + "|" + (small || "");
  if (T.said === key) return;
  T.said = key;
  const p = $$(".trp-say p", T.el);
  if (!p.length) return;
  T.sayAt = T.sayAt ? 0 : 1;
  p[1 - T.sayAt].classList.remove("on");
  if (!big) return p[T.sayAt].classList.remove("on");
  p[T.sayAt].innerHTML = "<b></b><span></span>";
  $("b", p[T.sayAt]).textContent = big;
  $("span", p[T.sayAt]).textContent = small;
  p[T.sayAt].classList.toggle("last", !!last);
  p[T.sayAt].classList.add("on");
}
const trumpKept = T => trumpCount(T.plan.n.filter(Boolean).length, "exercise") + ", " + T.plan.minutes + " minutes";
// one frame of time: how far the hold is, the words and the button
function trumpStep(T, dt) {
  const el = T.el,
    b = $(".trp-hold", el);
  T.clock += dt;
  if (T.state === "hold") {
    T.hold = Math.min(TRUMP_HOLD, T.hold + dt);
    const { i } = trumpWalk(T.times, T.hold),
      q = T.list[i],
      N = T.times.N;
    if (T.hold < T.times.open * 0.55) sayTrump(T);
    else if (T.hold < T.times.at[N] - 0.05) {
      // the name comes with the turn of the blade, a little before it stands still
      const next = trumpWalk(T.times, T.hold).w - i > 0.55 ? Math.min(N - 1, i + 1) : i,
        x = T.list[next] || q;
      sayTrump(T, (getEx(x.ex) || {}).n || "", x.n ? trumpCount(x.n, "set") : "Out today");
    } else sayTrump(T, "Your plan is closing", trumpKept(T));
    trumpSoundStep(T);
    if (T.hold >= TRUMP_HOLD) finishTrumpHold(T);
  } else if (T.state === "rest" && T.hold) {
    T.backAt += dt;
    const p = Math.min(1, T.backAt / T.backFor);
    T.hold = p >= 1 ? 0 : T.from * Math.pow(Math.max(0, 1 - trumpEase(-0.12, 1, p)), 1.25);
    if (!T.hold) {
      T.whole = T.from > 0.6 ? T.clock : -9;
      // the words stay a moment longer, then he can pick again
      const rest = T.from > 1 ? 1300 : 0;
      setTimeout(() => {
        if (T.state !== "rest" || T.hold) return;
        sayTrump(T);
        el.classList.remove("undo");
      }, rest);
    }
  } else if (T.state === "done") {
    T.after += dt;
    playTrumpPlan(T.after);
    if (T.after > 0.12) sayTrump(T, "Trump card activated", "Good luck", true);
    // the shorter workout is drawn behind this page while the words stand still
    if (T.after > 1.25 && !T.drawn) {
      T.drawn = true;
      renderPage();
      const iw = $(".iw.trump"),
        r = iw && $(".tron svg", iw) && $(".tron svg", iw).getBoundingClientRect();
      if (iw) iw.classList.add("land");
      if (r && r.width) T.view.sign = { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height * 0.68 };
      return;
    }
    if (T.after > 0.85 + TRUMP_LINGER) sayTrump(T);
    if (T.after > 1.7 + TRUMP_LINGER && !T.landed) {
      T.landed = true;
      const iw = $(".iw.trump");
      if (iw) {
        iw.classList.remove("land");
        iw.classList.add("flare");
      }
    }
    if (T.after > TRUMP_END) closeTrumpPage(true);
  }
  if (!T.play) return;
  const sec = T.state === "hold" ? Math.max(1, Math.ceil(TRUMP_HOLD - T.hold)) : "";
  if (sec !== T.sec) $("em", b).textContent = T.sec = sec;
  const f = (T.state === "done" ? 1 : T.hold / TRUMP_HOLD).toFixed(4);
  if (f !== T.fill) {
    // the light is 70 wider than the button, that is its soft end. The middle of it shows how far he is
    const i = $("i", b);
    T.fill = f;
    i.style.transform = "translateX(" + ((f - 1) * (T.wide = T.wide || b.clientWidth) + 35).toFixed(1) + "px)";
    i.style.opacity = Math.min(1, f * TRUMP_HOLD * 3).toFixed(2);
  }
}
function finishTrumpHold(T) {
  T.unlisten();
  T.state = "done";
  haptic();
  trumpSoundLock();
  if (!playTrumpCard(T.minutes)) return closeTrumpPage();
  T.el.classList.remove("holding");
  T.el.classList.add("done");
  resumeIfPaused(activeSession());
}

// ----- the drawing -----
function startTrumpDrawing(T) {
  const el = T.el,
    st = $(".trp-stage", el).getBoundingClientRect(),
    W = el.clientWidth,
    H = el.clientHeight,
    cards = T.play ? 1 : T.on ? 1 : T.used.length,
    room = st.height + (T.play ? 118 : 0), // the switch stands lower while the wheel is away
    h = Math.min(T.play ? room * 0.7 : room * 0.86, W * (cards > 1 ? 0.6 : 0.99));
  T.view = {
    W,
    H,
    cardH: h,
    cardY: (st.top + room * (T.play ? 0.41 : 0.5)) / H,
    // with the wheel: as large as the place that is left
    wheel: { k: Math.min(1, (st.height * 0.78) / h), y: (room * 0.41 - st.height * 0.48) / H },
    sign: { x: W / 2, y: H * 0.1, h: 15 },
  };
  // the used cards: ten and eleven are their places among the muscle pictures
  const day = noonOf(T.s.d).getDay();
  T.gone = T.used.map((s, n) => {
    const tint = document.createElement("i");
    tint.dataset.work = exerciseKind(s, 0) || "";
    tint.hidden = true;
    el.appendChild(tint);
    return Object.assign(trumpUsedCast(s.items), { k: 10 + n, back: day / 6, col: trumpColours(tint) });
  });
  // until the first card is worked out there is nothing to draw
  if (!T.cast) setTrumpCast(T);
  loadTrumpBody(T.cast, T.gone)
    .then(body => {
      if (trumpPage !== T) return;
      const cv = document.createElement("canvas"),
        col = trumpColours(document.body);
      let P = null;
      try {
        P = trumpGlassPainter(cv, body, T.gone, col);
      } catch (_) {}
      T.painter = P || trumpFlatPainter(document.createElement("canvas"), body, T.gone, col);
      T.painter.cast(T.cast, T.minutes);
      T.cv = T.painter.canvas;
      T.cv.className = "trp-cv";
      // the phone took the graphics chip away while the app was in the background: he opens the page again
      T.cv.addEventListener("webglcontextlost", () => trumpPage === T && T.state === "rest" && closeTrumpPage());
      runTrump(T, W, H);
    })
    .catch(e => {
      console.warn("Trump card without its picture:", e);
      // the pictures are not here and there is no internet: the button still works, over a quiet light
      if (trumpPage !== T) return;
      el.classList.add("plain");
      runTrump(T, W, H);
    });
}
function runTrump(T, W, H) {
  const dpr = window.devicePixelRatio || 1,
    top = Math.min(dpr, 2);
  let res = top,
    last = 0,
    sum = 0,
    n = 0,
    was = 0;
  const size = () => T.painter && T.painter.size(Math.round(W * res), Math.round(H * res)),
    // Speed before sharpness: a phone that can not keep up gets fewer dots. If fewer dots do not help (the iPhone's low power mode
    // draws 30 pictures a second whatever we do) it gets them back
    measure = ms => {
      if (ms > 90) return;
      sum += ms;
      if (++n < 30) return;
      const a = sum / n;
      sum = n = 0;
      if (was && a > was * 0.93) {
        res = Math.min(top, res / 0.82);
        was = -1;
        return size();
      }
      if (was < 0) return;
      was = 0;
      if (a > 20 && res > 1.2) {
        was = a;
        res *= 0.82;
        size();
      }
    },
    frame = now => {
      if (trumpPage !== T) return;
      T.raf = requestAnimationFrame(frame);
      const ms = last ? now - last : 16;
      last = now;
      if (T.state !== "done") measure(ms);
      // while he holds the clock is the real one, after that a slow frame never makes the picture jump
      trumpStep(T, T.state === "hold" ? Math.min(ms, 1000) / 1000 : Math.min(ms, 34) / 1000);
      if (trumpPage === T) drawTrump(T);
    };
  size();
  if (T.painter) T.el.insertBefore(T.cv, T.el.firstChild);
  T.ready = true;
  T.raf = requestAnimationFrame(frame);
  requestAnimationFrame(() => requestAnimationFrame(() => T.el.classList.add("card")));
}
function drawTrump(T) {
  if (!T.painter) return;
  // the wheel for his own time needs room: the card goes up and gets smaller
  const wheel = T.isCustom && T.state === "rest" && !T.hold ? 1 : 0;
  T.up = Math.abs(wheel - (T.up || 0)) < 0.002 ? wheel : T.up + (wheel - T.up) * 0.16;
  const v = T.view,
    small = T.state === "done" ? 1 : 1 - (1 - v.wheel.k) * T.up,
    res = T.cv.width / v.W,
    big = {
      W: v.W * res,
      H: v.H * res,
      cardH: v.cardH * res * small,
      cardY: v.cardY - (T.state === "done" ? 0 : T.up * v.wheel.y),
      sign: { x: v.sign.x * res, y: v.sign.y * res, h: v.sign.h * res },
    };
  let scene = null;
  if (!T.play && !T.on) scene = trumpUsedScene(T.gone, big, T.clock);
  else scene = trumpScene(T.cast, T.times, big, T.hold, T.after, T.clock, T.play && T.left > 1, T.play && T.gone[0]);
  if (T.whole > 0) trumpWhole(scene, T.clock - T.whole);
  T.painter.paint(scene, T.clock);
}
