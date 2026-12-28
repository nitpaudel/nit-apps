// The Trump card, what he sees: a page with the card, the time, and one button to hold for 30 seconds.
// He holds: the card opens into one blade of glass for each exercise and his body fills the screen behind it. What the shorter plan
// leaves out turns to dust, what stays closes into one card, and that card flies to its place on the workout page.
// Letting go early changes nothing: the blades fall straight back into the closed card.
// While a card is on, this page shows it, and his finger can turn it round.
// The moments are worked out in workout/trump-story.js, drawn in workout/trump-paint.js, heard in workout/trump-sound.js.

const TRUMP_HOLD =
  /[?&]dev\b/.test(location.search) && +new URLSearchParams(location.search).get("tsec")
    ? +new URLSearchParams(location.search).get("tsec")
    : 30; // test only: a shorter hold
const TRUMP_TIMES = [30, 45];
const TRUMP_CUSTOM = { from: 10, to: 90, row: 40, start: 20 };
const TRUMP_END = 2.85; // seconds after the lock until the page is gone
let trumpPage = null;

ACT.iwTrump = () => {
  haptic();
  closeSheet();
  openTrumpPage();
};
const trumpCount = (n, one) => n + " " + one + (n === 1 ? "" : "s");

// ----- ready before he taps -----
// SPEED: the page may never be black. The pictures and sounds are fetched a moment after a workout is open, and when the menu with the
// Trump card in it opens, the whole card is made ready behind the scenes, in small steps. The tap then only shows it.
const trumpStudio = { painter: null, making: null, sleep: 0, sharp: 0 };
function warmTrumpFiles() {
  if (warmTrumpFiles.done) return;
  warmTrumpFiles.done = true;
  setTimeout(() => {
    TRUMP_LINES.concat(TRUMP_GRAIN_LINES).forEach(trumpPicture);
    fetchTrumpSound();
  }, 2500);
}
function warmTrump() {
  const s = activeSession();
  if (!s || trumpPage) return;
  if (trumpOn(s) || trumpCardsLeft(s.d)) makeTrumpPainter(trumpCastOf(s, trumpOn(s) ? 0 : TRUMP_TIMES[0]).cast, trumpMinutes(s));
  loadTrumpSound();
}
const trumpMinutes = s => (trumpOn(s) ? s.items.find(it => it.trump).trump : TRUMP_TIMES[0]);

// the painter for these exercises. The same one stays for the whole workout, so the second time costs nothing
function makeTrumpPainter(cast, minutes) {
  const X = trumpStudio;
  clearTimeout(X.sleep);
  X.sleep = setTimeout(sleepTrump, 5 * 60000);
  X.want = { cast, minutes };
  if (X.making) return X.making;
  if (X.painter && !X.painter.works()) X.painter = null;
  X.making = (async () => {
    const body = await loadTrumpBody(cast.masks);
    if (!X.painter) {
      let P = null;
      try {
        P = trumpGlassPainter(document.createElement("canvas"), body);
        if (P) {
          P.colours(trumpColours(document.body));
          for (const job of P.jobs) {
            job();
            await trumpBreath();
          }
          if (!P.works()) P = null;
        }
      } catch (_) {
        P = null;
      }
      X.painter = P || trumpFlatPainter(document.createElement("canvas"), body);
    }
    const P = X.painter;
    P.colours(trumpColours(document.body));
    // he may have picked another time meanwhile
    for (let was = null; was !== X.want;) {
      was = X.want;
      await loadTrumpBody(was.cast.masks);
      P.cast(was.cast, was.minutes);
      await trumpBreath();
    }
    return P;
  })();
  X.making.then(
    async P => {
      X.making = null;
      // one picture nobody sees: the graphics chip gets to know every program now and not when he presses
      try {
        rehearseTrump(P, X.want.cast);
      } catch (_) {}
      while (!trumpPage && P.more()) await trumpBreath();
    },
    () => (X.making = null)
  );
  return X.making;
}
function rehearseTrump(P, cast) {
  if (trumpPage && trumpPage.painter) return;
  const T = trumpTimes(cast, TRUMP_HOLD),
    W = Math.round(innerWidth * trumpDots()),
    H = Math.round(innerHeight * trumpDots()),
    out = cast.ex.findIndex(e => !e.n),
    t = out < 0 ? T.at[0] + 0.1 : T.at[out] + 0.75;
  P.size(W, H);
  P.paint(trumpScene(cast, T, { W, H, cardY: 0.4, cardH: H * 0.4, sign: { x: W / 2, y: 0, h: 20 } }, { t, after: 0, clock: 0 }), 0);
}
// nobody needs it any more: the memory goes back
function sleepTrump() {
  if (trumpPage) return;
  const P = trumpStudio.painter;
  trumpStudio.painter = null;
  if (P) P.end();
}
document.addEventListener("visibilitychange", () => document.hidden && !trumpStudio.making && sleepTrump());
// how many dots for one point of the screen. A phone that could not follow once starts with fewer
const TRUMP_SHARP = [2, 1.6, 1.3, 1.1];
const trumpDots = () => Math.min(window.devicePixelRatio || 1, TRUMP_SHARP[trumpStudio.sharp]);

// Who is in the story: every exercise that still has sets to do, with the sets it keeps. Finished ones stay out of it.
// minutes 0: the workout as it is
const trumpCasts = {};
function trumpCastOf(s, minutes) {
  const done = s.items.map(it => Object.keys(loggedByIdx(s, it.ex)).length),
    key = [s.id, minutes, s.items.map((it, i) => it.ex + it.n + "/" + done[i])].join();
  if (trumpCasts.key !== s.id) {
    Object.keys(trumpCasts).forEach(k => delete trumpCasts[k]);
    trumpCasts.key = s.id;
  }
  if (trumpCasts[key]) return trumpCasts[key];
  const plan = minutes ? trumpPlan(s, minutes) : null,
    all = s.items
      .map((it, i) => ({ ex: it.ex, left: Math.max(0, it.n - done[i]), n: plan ? plan.n[i] : it.n }))
      .filter(q => !plan || q.left),
    // the story has room for ten: what stays comes first
    list = all.length > 10 ? all.filter((q, i) => all.filter((o, k) => (o.n && !q.n) || (!o.n === !q.n && k < i)).length < 10) : all,
    cast = trumpCast(list.length ? list : s.items.slice(0, 10).map(it => ({ ex: it.ex, n: it.n, left: it.n })));
  return (trumpCasts[key] = { plan, list, cast, times: trumpTimes(cast, TRUMP_HOLD), same: !!plan && (plan.same || !list.length) });
}

// ----- the page -----
function openTrumpPage() {
  const s = activeSession();
  if (!s || trumpPage) return;
  const on = trumpOn(s),
    left = trumpCardsLeft(s.d),
    play = !on && left > 0,
    used = on ? [] : trumpUsed(s.d).slice(-2), // the last two, if there were more
    el = document.createElement("div"),
    T = (trumpPage = {
      el,
      s,
      left,
      play,
      on,
      used,
      minutes: on ? trumpMinutes(s) : TRUMP_TIMES[0],
      custom: TRUMP_CUSTOM.start,
      isCustom: false,
      hold: 0,
      back: 1,
      up: 0,
      after: 0,
      clock: 0,
      idle: 0,
      state: "rest",
      turn: trumpNewTurn(),
    }),
    tile = (m, big, small) => '<button data-a="trumpTime" data-m="' + m + '"><b>' + big + "</b><span>" + small + "</span></button>",
    keeps = m => {
      const q = trumpCastOf(s, m);
      return trumpCount(q.plan.n.filter(Boolean).length, "exercise");
    };
  el.className = "trp";
  el.innerHTML =
    '<div class="trp-low"></div><div class="trp-top"><button class="trp-x" data-a="trumpClose" aria-label="Close">' +
    ICON.close +
    "</button><h2>Trump card</h2><p>" +
    (on
      ? "On for this workout"
      : left
        ? '<i class="on"></i>'.repeat(left) + "<i></i>".repeat(Math.max(0, 2 - left)) + left + " left this week"
        : "Two new cards on Sunday") +
    '</p></div><div class="trp-stage"></div>' +
    (play
      ? '<div class="trp-time"><div class="trp-up"><h3>Pick your time</h3><div class="trp-pick"><i></i>' +
        TRUMP_TIMES.map(m => tile(m, m + "<small>min</small>", keeps(m))).join("") +
        tile("custom", "Custom", T.custom + " min") +
        '</div></div><div class="trp-whl"><i></i><div class="trp-sc">' +
        Array.from({ length: TRUMP_CUSTOM.to - TRUMP_CUSTOM.from + 1 }, (_, k) => "<b>" + (TRUMP_CUSTOM.from + k) + "</b>").join("") +
        '</div><span>min</span></div></div><div class="trp-say"><p></p><p></p></div>' +
        '<button class="trp-hold"><i></i><span>Hold</span><em></em></button>'
      : '<div class="trp-was' +
        (on ? "" : " two") +
        '">' +
        (on
          ? "<p><b>" + trumpCount(s.items.length, "exercise") + "</b><span>" + T.minutes + " minutes</span></p>"
          : used.map(u => "<p><b>" + trumpDayName(u.d) + "</b><span>" + trumpMinutes(u) + " minutes</span></p>").join("")) +
        "</div>");
  document.body.appendChild(el);
  loadTrumpSound();
  wakeTrumpSound();
  setTrumpCast(T);
  T.col = trumpColours(document.body);
  setTrumpView(T);
  if (play) {
    T.btn = $(".trp-hold", el);
    T.wide = T.btn.clientWidth;
    drawTrumpTime();
    bindTrumpWheel();
    bindTrumpHold();
  }
  if (play || on) bindTrumpTurn();
  // it is ready: the very first picture of this page already has the card on it
  const X = trumpStudio;
  if (X.painter && X.painter.works() && !X.making) {
    X.painter.cast(T.cast, T.minutes);
    showTrumpCard(T, X.painter, true);
  } else
    makeTrumpPainter(T.cast, T.minutes).then(
      P => trumpPage === T && showTrumpCard(T, P),
      e => {
        // the pictures are not here and there is no internet: the button still works, over a quiet light
        console.warn("Trump card without its picture:", e);
      }
    );
  T.last = performance.now();
  T.raf = requestAnimationFrame(now => trumpFrame(T, now));
  requestAnimationFrame(() => {
    el.classList.add("in");
    // what lies behind this page is not drawn any more, so everything the phone has goes into the card
    setTimeout(() => trumpPage === T && T.state !== "done" && document.body.classList.add("trpon"), 260);
  });
}
const trumpDayName = d => noonOf(d).toLocaleDateString("en-GB", { weekday: "long" });

function closeTrumpPage(now) {
  const T = trumpPage;
  if (!T) return;
  trumpPage = null;
  document.body.classList.remove("trpon");
  if (T.unlisten) T.unlisten();
  cancelAnimationFrame(T.raf);
  stopTrumpSound(now ? 1.2 : 0.25);
  T.el.classList.remove("in");
  setTimeout(() => T.el.remove(), now ? 0 : 240);
}
ACT.trumpClose = () => {
  if (trumpPage && (trumpPage.state !== "rest" || trumpPage.hold)) return;
  haptic();
  closeTrumpPage();
};
// where the card stands on this screen
function setTrumpView(T) {
  const el = T.el,
    st = $(".trp-stage", el).getBoundingClientRect(),
    W = el.clientWidth,
    H = el.clientHeight,
    cards = T.play || T.on ? 1 : T.used.length,
    room = st.height + (T.play ? 150 : 0), // the times stand lower while the wheel is away
    h = Math.min(T.play ? room * 0.76 : room * 0.86, W * (cards > 1 ? 0.6 : 1.02));
  T.view = {
    W,
    H,
    cardH: h,
    cardY: (st.top + room * (T.play ? 0.45 : 0.5)) / H,
    // with the wheel: as large as the place that is left
    wheel: { k: Math.min(1, (st.height * 0.86) / h), y: (room * 0.45 - st.height * 0.49) / H },
    sign: { x: W / 2, y: H * 0.1, h: 15 },
  };
  // the used cards, in the colours of their days
  if (T.play || T.on) return;
  const day = noonOf(T.s.d).getDay();
  T.gone = T.used.map(s => {
    const tint = document.createElement("i");
    tint.dataset.work = exerciseKind(s, 0) || "";
    tint.hidden = true;
    el.appendChild(tint);
    return Object.assign(trumpUsedCast(s.items), { back: day / 6, col: trumpColours(tint) });
  });
  T.cast = Object.assign({}, T.cast, { ex: [], masks: T.gone.map(u => ({ side: u.side, m: u.m })) });
}

// ----- the time -----
ACT.trumpTime = el => {
  const T = trumpPage;
  if (!T || T.state !== "rest" || T.hold) return;
  haptic();
  T.isCustom = el.dataset.m === "custom";
  T.minutes = T.isCustom ? T.custom : +el.dataset.m;
  drawTrumpTime();
  setTrumpCast(T);
};
function drawTrumpTime() {
  const T = trumpPage,
    all = $$(".trp-pick button", T.el),
    at = T.isCustom ? all.length - 1 : TRUMP_TIMES.indexOf(T.minutes);
  all.forEach((b, i) => b.classList.toggle("on", i === at));
  // the light glides to the time he picked
  $(".trp-pick > i", T.el).style.transform = "translateX(calc(" + at + " * (100% + 8px)))";
  T.el.classList.toggle("cus", T.isCustom);
}
// a card is never spent on a workout that already fits in the time
function setTrumpCast(T) {
  const q = trumpCastOf(T.s, T.play ? T.minutes : 0);
  clearTimeout(T.check);
  Object.assign(T, { plan: q.plan, list: q.list, cast: q.cast, times: q.times, same: q.same, planned: true });
  if (T.painter) T.painter.cast(T.cast, T.minutes);
  if (!T.play || !T.btn) return;
  T.btn.classList.toggle("off", T.same);
  $("span", T.btn).textContent = T.same ? "Already that short" : "Hold";
}
// Custom: a wheel like the iPhone's timer. A real scrolling strip, so it has the iPhone's own spin; the rows lie on a drum
function bindTrumpWheel() {
  const T = trumpPage,
    R = TRUMP_CUSTOM,
    sc = $(".trp-sc", T.el),
    rows = $$("b", sc),
    small = $(".trp-pick [data-m=custom] span", T.el);
  let raf = 0,
    seen = [];
  const turn = () => {
    raf = 0;
    const at = sc.scrollTop / R.row,
      mid = Math.round(at),
      now = [];
    for (let k = Math.max(0, mid - 4); k <= Math.min(rows.length - 1, mid + 4); k++) {
      const d = k - at,
        a = Math.max(-1.45, Math.min(1.45, d * 0.42)), // a drum with 2.4 rows for its radius
        near = Math.max(0, 1 - Math.abs(d));
      rows[k].style.transform =
        "translateY(" +
        ((Math.sin(a) / 0.42 - d) * R.row).toFixed(1) +
        "px) rotateX(" +
        ((-a * 180) / Math.PI).toFixed(1) +
        "deg) scale(" +
        (0.78 + 0.22 * near).toFixed(3) +
        ")";
      rows[k].style.opacity = (Math.pow(Math.cos(a), 1.7) * (0.42 + 0.58 * near)).toFixed(2);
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
    small.textContent = v + " min";
    // the plan is worked out when the wheel gets slower, not on every number it passes
    T.planned = false;
    clearTimeout(T.check);
    T.check = setTimeout(() => trumpPage === T && setTrumpCast(T), 90);
  };
  rows.forEach(b => (b.style.opacity = 0));
  sc.scrollTop = (T.custom - R.from) * R.row;
  turn();
  sc.addEventListener("scroll", () => raf || (raf = requestAnimationFrame(turn)), { passive: true });
}

// ----- his finger turns the card -----
function bindTrumpTurn() {
  const T = trumpPage,
    q = T.turn,
    st = $(".trp-stage", T.el);
  let id = null,
    x = 0,
    y = 0,
    at = 0,
    from = 0,
    way = 0;
  const side = () => Math.floor(q.want[0] / Math.PI + 0.5);
  st.addEventListener("pointerdown", e => {
    if (id != null || T.state !== "rest" || T.hold) return;
    id = e.pointerId;
    try {
      st.setPointerCapture(id);
    } catch (_) {}
    x = e.clientX;
    y = e.clientY;
    from = at = performance.now();
    way = 0;
    q.held = true;
    q.speed = [0, 0];
  });
  st.addEventListener("pointermove", e => {
    if (e.pointerId !== id) return;
    const now = performance.now(),
      dt = Math.max(4, now - at) / 1000,
      dx = e.clientX - x,
      dy = e.clientY - y,
      was = side(),
      tip = Math.max(-0.7, Math.min(0.7, q.want[1] - dy * 0.0065));
    x = e.clientX;
    y = e.clientY;
    at = now;
    way += Math.abs(dx) + Math.abs(dy);
    [-dx * 0.0112, tip - q.want[1]].forEach((d, i) => {
      q.want[i] += d;
      q.speed[i] = q.speed[i] * 0.6 + (d / dt) * 0.4;
    });
    if (side() !== was) haptic();
  });
  const end = e => {
    if (e.pointerId !== id) return;
    id = null;
    q.held = false;
    const now = performance.now();
    if (now - at > 80) q.speed = [0, 0]; // it stood still before he let go
    if (way < 8 && now - from < 300) {
      // only a tap: the card shows its other side
      haptic();
      q.speed = [11, 0];
    }
    q.speed[0] = Math.max(-16, Math.min(16, q.speed[0]));
    q.speed[1] = Math.max(-5, Math.min(5, q.speed[1]));
  };
  ["pointerup", "pointercancel"].forEach(k => st.addEventListener(k, end));
}

// ----- the hold -----
function bindTrumpHold() {
  const T = trumpPage,
    b = T.btn,
    off = () => {
      if (T.unlisten) T.unlisten();
      T.unlisten = null;
      T.again = false;
      if (T.state !== "hold") return;
      // he held it to the end, only the last picture has not come yet
      if ((performance.now() - T.downAt) / 1000 >= TRUMP_HOLD) return finishTrumpHold(T);
      letTrumpGo(T);
    };
  b.addEventListener("pointerdown", e => {
    if (trumpPage !== T || T.unlisten || T.state === "done") return;
    if (!T.planned) setTrumpCast(T);
    if (T.same) return;
    e.preventDefault();
    haptic();
    const ev = ["pointerup", "pointercancel", "blur", "pagehide"];
    ev.forEach(k => window.addEventListener(k, off));
    document.addEventListener("visibilitychange", off);
    T.unlisten = () => {
      ev.forEach(k => window.removeEventListener(k, off));
      document.removeEventListener("visibilitychange", off);
    };
    if (T.state === "rest") return startTrumpHold(T, e.timeStamp);
    // the blades are still falling back: they hurry, and the new hold begins the moment the card is whole
    T.again = true;
    const gone = performance.now() - T.upAt;
    T.backFor = Math.min(T.backFor, gone / 1000 + 0.18);
  });
}
function startTrumpHold(T, at) {
  const now = performance.now();
  T.state = "hold";
  // the story starts when his finger came down, not when the phone got round to it
  T.downAt = at > now - 120 && at <= now ? at : now;
  T.hold = 0.001;
  T.back = 1;
  T.whole = -9;
  clearTimeout(T.quiet);
  T.el.classList.remove("undo");
  T.el.classList.add("holding");
  $("span", T.btn).textContent = "Keep holding";
  sayTrump(T);
  trumpSoundHold(T, (now - T.downAt) / 1000);
}
function letTrumpGo(T) {
  T.state = "back";
  T.upAt = performance.now();
  // always quick, however long he held. The picture, the bar and the sound arrive together
  T.backFor = T.hold < 0.35 ? 0.3 : 0.62;
  T.el.classList.remove("holding");
  T.el.classList.add("undo");
  $("span", T.btn).textContent = "Hold";
  sayTrump(T);
  trumpSoundBack(T, T.backFor * 0.94);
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
// where the story is now, the words and the button. It always goes by the real clock: a slow phone shows fewer pictures, never a slower story
function trumpStep(T, now, dt) {
  const el = T.el;
  T.clock += dt;
  if (T.play) trumpTurnStep(T.turn, dt, T.state !== "rest");
  else if (T.on) trumpTurnStep(T.turn, dt);
  if (T.state === "hold") {
    T.hold = Math.min(TRUMP_HOLD, Math.max(0.001, (now - T.downAt) / 1000));
    const { i, w } = trumpWalk(T.times, T.hold),
      N = T.times.N;
    if (T.hold < T.times.open * 0.5) sayTrump(T);
    else if (T.hold < T.times.at[N] - 0.05) {
      // the name comes with the turn of the blade, a little before it stands still
      const x = T.list[w - i > 0.55 ? Math.min(N - 1, i + 1) : i];
      if (x) sayTrump(T, (getEx(x.ex) || {}).n || "", x.n ? trumpCount(x.n, "set") : "Out today");
    } else sayTrump(T, "Your plan is closing", trumpKept(T));
    playTrumpPlan(T.hold);
    if (T.hold >= TRUMP_HOLD) finishTrumpHold(T);
  } else if (T.state === "back") {
    const p = Math.min(1, (now - T.upAt) / 1000 / T.backFor);
    T.back = 1 - p;
    if (p >= 1) {
      const long = T.hold > 1;
      T.state = "rest";
      T.hold = 0;
      T.back = 1;
      T.whole = T.clock;
      if (T.again) {
        T.again = false;
        startTrumpHold(T);
      } else {
        // everything stands: now the words, and after them he can pick again
        if (long) sayTrump(T, "Nothing used", "Your plan is the same");
        T.quiet = setTimeout(
          () => {
            sayTrump(T);
            el.classList.remove("undo");
          },
          long ? 1150 : 0
        );
      }
    }
  } else if (T.state === "done") {
    T.after = (now - T.lockAt) / 1000;
    playTrumpPlan(T.after);
    if (T.after > 0.1) sayTrump(T, "Trump card activated", "Good luck", true);
    // The card stands still now: the shorter workout is saved and drawn behind this page
    if (T.after > 1.62 && !T.drawn) {
      T.drawn = true;
      if (!playTrumpCard(T.minutes)) return closeTrumpPage();
      resumeIfPaused(activeSession());
      document.body.classList.remove("trpon");
      renderPage();
      const iw = $(".iw.trump"),
        r = iw && $(".tron svg", iw) && $(".tron svg", iw).getBoundingClientRect();
      if (iw) iw.classList.add("land");
      if (r && r.width) T.view.sign = { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height * 0.68 };
      return;
    }
    if (T.after > 0.95 + TRUMP_LINGER) sayTrump(T);
    if (T.after > 1.6 + TRUMP_LINGER && !T.landed) {
      T.landed = true;
      const iw = $(".iw.trump");
      if (iw) {
        iw.classList.remove("land");
        iw.classList.add("flare");
      }
    }
    if (T.after > TRUMP_END) return closeTrumpPage(true);
  } else wakeTrumpSound();
  if (!T.play) return;
  const sec = T.state === "hold" ? Math.max(1, Math.ceil(TRUMP_HOLD - T.hold)) : "";
  if (sec !== T.sec) $("em", T.btn).textContent = T.sec = sec;
  const f = (T.state === "done" ? 1 : (T.hold / TRUMP_HOLD) * (T.state === "back" ? 1 - trumpEase(0, 0.94, 1 - T.back) : 1)).toFixed(4);
  if (f !== T.fill) {
    // the light is 70 wider than the button, that is its soft end. The middle of it shows how far he is
    const i = T.bar || (T.bar = $("i", T.btn));
    T.fill = f;
    i.style.transform = "translateX(" + ((f - 1) * T.wide + 35).toFixed(1) + "px)";
    i.style.opacity = Math.min(1, f * TRUMP_HOLD * 3).toFixed(2);
  }
}
function finishTrumpHold(T) {
  if (T.unlisten) T.unlisten();
  T.unlisten = null;
  T.state = "done";
  T.hold = TRUMP_HOLD;
  T.lockAt = Math.max(T.downAt + TRUMP_HOLD * 1000, performance.now() - 60);
  haptic();
  trumpSoundLock();
  T.el.classList.remove("holding");
  T.el.classList.add("done");
}
// the app goes away in the last seconds: he held it to the end, so the card counts
document.addEventListener("visibilitychange", () => {
  const T = trumpPage;
  if (!document.hidden || !T || T.state !== "done" || T.drawn) return;
  T.drawn = true;
  playTrumpCard(T.minutes);
  closeTrumpPage(true);
  renderPage();
});

// ----- the drawing -----
function showTrumpCard(T, P, atOnce) {
  T.painter = P;
  P.colours(T.col);
  P.canvas.className = "trp-cv" + (atOnce ? "" : " late");
  T.el.insertBefore(P.canvas, T.el.firstChild);
  P.canvas.onclick = null;
  // the phone took the graphics chip away while the app was in the background: he opens the page again
  P.canvas.addEventListener("webglcontextlost", () => trumpPage === T && T.state === "rest" && closeTrumpPage(), { once: true });
  sizeTrump(T);
  T.clock = 0;
  T.whole = 0.12;
  drawTrump(T);
}
const sizeTrump = T => T.painter.size(Math.round(T.view.W * trumpDots()), Math.round(T.view.H * trumpDots()));
function trumpFrame(T, now) {
  if (trumpPage !== T) return;
  T.raf = requestAnimationFrame(t => trumpFrame(T, t));
  now = performance.now();
  const ms = now - T.last;
  T.last = now;
  if (T.painter && T.state !== "done") watchTrumpSpeed(T, ms);
  trumpStep(T, now, Math.min(ms, 50) / 1000);
  // while he only looks, what is still missing for the hold gets ready, a little at a time
  if (T.painter && T.state === "rest" && !T.turn.held && ++T.idle % 5 === 0) T.painter.more();
  if (trumpPage === T && T.painter) drawTrump(T);
}
// Speed before sharpness: a phone that can not keep up gets fewer dots, at once. If fewer dots do not help (the iPhone's low power mode
// draws 30 pictures a second whatever we do) it gets them back
function watchTrumpSpeed(T, ms) {
  const q = (T.speed = T.speed || { list: [], was: 0, off: false });
  if (q.off || ms > 200) return;
  q.list.push(ms);
  if (q.list.length < 14) return;
  const a = q.list.sort((x, y) => x - y)[7];
  q.list = [];
  if (q.was) {
    if (a > q.was * 0.92) {
      trumpStudio.sharp--;
      q.off = true;
      return sizeTrump(T);
    }
    q.was = 0;
  }
  if (a > 20.5 && trumpStudio.sharp < TRUMP_SHARP.length - 1) {
    q.was = a;
    trumpStudio.sharp++;
    sizeTrump(T);
  }
}
function drawTrump(T) {
  // the wheel for his own time needs room: the card goes up and gets smaller
  const wheel = T.isCustom && T.state === "rest" ? 1 : 0;
  T.up = Math.abs(wheel - T.up) < 0.002 ? wheel : T.up + (wheel - T.up) * 0.16;
  const v = T.view,
    small = T.state === "done" ? 1 : 1 - (1 - v.wheel.k) * T.up,
    res = T.painter.canvas.width / v.W,
    big = {
      W: v.W * res,
      H: v.H * res,
      cardH: v.cardH * res * small,
      cardY: v.cardY - (T.state === "done" ? 0 : T.up * v.wheel.y),
      sign: { x: v.sign.x * res, y: v.sign.y * res, h: v.sign.h * res },
    },
    scene =
      T.play || T.on
        ? trumpScene(T.cast, T.times, big, { t: T.hold, back: T.back, after: T.after, clock: T.clock, turn: T.turn })
        : trumpUsedScene(T.gone, big, T.clock);
  if (T.state === "rest" && T.clock > T.whole) trumpWhole(scene, T.clock - T.whole);
  if (scene.page > 0) T.el.style.setProperty("--room", (1 - scene.page).toFixed(3));
  T.painter.paint(scene, T.clock);
}
