// The Training score page: the ring, the week, and the day under it.

// a ring. still: drawn finished, with no animation
function ringDial(size, w, f, kcls, arrow, still) {
  const m = size / 2,
    r = (size - w) / 2,
    c = 2 * Math.PI * r;
  f = Math.max(0, Math.min(1, f || 0));
  const half = ((w / 2 / r) * 180) / Math.PI,
    L = Math.max(0.01, c * f - w),
    off = c - L,
    rot = Math.max(half, f * 360 - half);
  let s =
    '<svg class="dsv ' +
    kcls +
    '"' +
    (still ? "" : ' data-f="' + f.toFixed(5) + '"') +
    ' width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 ' +
    size +
    " " +
    size +
    '">' +
    '<circle cx="' +
    m +
    '" cy="' +
    m +
    '" r="' +
    r.toFixed(2) +
    '" fill="none" stroke="var(--trk)" stroke-width="' +
    w +
    '"/>';
  // a full ring is drawn as one whole circle, so it closes with no notch or gap
  if (f >= 0.999)
    s +=
      '<circle class="arc" cx="' + m + '" cy="' + m + '" r="' + r.toFixed(2) + '" fill="none" stroke="var(--c)" stroke-width="' + w + '"/>';
  else if (f > 0)
    s +=
      '<circle class="arc" cx="' +
      m +
      '" cy="' +
      m +
      '" r="' +
      r.toFixed(2) +
      '" fill="none" stroke="var(--c)" stroke-width="' +
      w +
      '" stroke-linecap="round" stroke-dasharray="' +
      c.toFixed(3) +
      '" stroke-dashoffset="' +
      (still ? off : c).toFixed(3) +
      '" transform="rotate(' +
      (-90 + half).toFixed(4) +
      " " +
      m +
      " " +
      m +
      ')"' +
      (still ? "" : ' style="stroke-dashoffset:calc(' + c.toFixed(3) + "px - " + L.toFixed(3) + 'px * var(--rg))"') +
      "/>";
  if (arrow && f > 0.004)
    s +=
      '<g class="dbg" style="transform-origin:' +
      m +
      "px " +
      m +
      "px;" +
      (still ? "transform:rotate(" + rot + "deg)" : "transform:rotate(calc(" + rot.toFixed(3) + "deg * var(--rg)))") +
      '"><g transform="translate(' +
      m +
      " " +
      (m - r).toFixed(2) +
      ") scale(" +
      (w / 19).toFixed(3) +
      ')"><g' +
      (still ? "" : ' class="n4-pop"') +
      '><path d="M-4.4 0h7.6M0.2 -3.4L3.6 0L0.2 3.4" fill="none" stroke="#000" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></g></g></g>';
  return s + "</svg>";
}
function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// calories through the day: Apple's thin Move graph. real-looking days, about 2,000
// to 3,000 kcal in all, the workout as the big block in the morning, walks at lunch and after work.
// Today only counts up to now. The day's numbers (rec.k active, rec.kt total) are made here, once.
function caloriesOfDay(rec, iso) {
  const gd = n4ghDay(iso),
    real = gd && (gd.h || gd.k != null || gd.kt != null);
  if (!DEMO && !real) {
    rec.k = 0;
    rec.kt = 0;
    return Array(96).fill(0);
  } // calories only come from a Fitbit
  if (rec._kb && iso !== TODAY && !gd) return rec._kb;
  const R = seededRandom(+iso.replace(/-/g, "") * 7 + 3),
    work = !!(rec.s || rec.h),
    w = [];
  const walkL = R() < 0.75,
    walkE = R() < 0.8,
    busy = 0.6 + R() * 0.9;
  for (let q = 0; q < 96; q++) {
    const h = q / 4;
    let x = 0;
    if (h < 6 || h >= 22.5) x = R() < 0.08 ? 0.15 : 0;
    else if (work && h >= 7 && h < 8.1) x = 7 + R() * 6;
    else if (work && ((h >= 6.6 && h < 7) || (h >= 8.1 && h < 8.5))) x = 2 + R() * 2.5;
    else if (walkL && h >= 12.5 && h < 13.25) x = 3 + R() * 3;
    else if (walkE && h >= 17.5 && h < 18.5) x = 3.5 + R() * 3.5;
    else x = R() < 0.55 ? R() * 1.6 * busy : 0.2;
    w.push(x);
  }
  const sum = w.reduce((a, b) => a + b, 0),
    act = (work ? 560 : 300) + Math.round(R() * (work ? 520 : 380)) + (R() < 0.12 ? 320 : 0);
  const bars = w.map(x => (x / sum) * act),
    bmr = 1640 + Math.round(R() * 170);
  let k = act,
    kt = bmr + act;
  if (iso === TODAY) {
    // only the part of today that has happened
    const t = new Date(),
      q = Math.min(96, Math.floor((t.getHours() * 60 + t.getMinutes()) / 15));
    for (let i = q; i < 96; i++) bars[i] = 0;
    k = Math.round(bars.reduce((a, b) => a + b, 0));
    kt = Math.round((bmr * q) / 96) + k;
  }
  // real numbers from his Fitbit Air when they have synced (hour by hour where Google has them)
  if (real) {
    let b = bars;
    if (gd.h) b = [...Array(96)].map((_, q) => (gd.h[q >> 2] || 0) / 4);
    else if (gd.k != null) {
      const s0 = bars.reduce((a, x) => a + x, 0) || 1;
      b = bars.map(x => (x / s0) * gd.k);
    }
    const ka = gd.k != null ? gd.k : b.reduce((a, x) => a + x, 0);
    rec.k = Math.round(gd.kt != null ? Math.min(ka, gd.kt) : ka);
    rec.kt = Math.round(gd.kt != null ? gd.kt : kt - k + ka);
    rec._gh = 1;
    return b;
  }
  rec.k = Math.round(k);
  rec.kt = Math.round(kt);
  return (rec._kb = bars);
}

// Calories: no card, an open section like Steps and Distance. Hair-thin bars, one per
// quarter hour, brighter the more you burned. NitFit's own touches: the workout window glows softly behind
// its bars with its name, the busiest moment carries its number, and today shows where "now" is.
function moveGraph(rec, iso) {
  const v = caloriesOfDay(rec, iso),
    mx = Math.max(...v, 1),
    pk = v.indexOf(Math.max(...v)),
    isT = iso === TODAY;
  const t = new Date(),
    nowQ = isT ? Math.min(96, Math.floor((t.getHours() * 60 + t.getMinutes()) / 15)) : 96;
  const rest = Math.max(0, rec.kt - rec.k),
    work = !!(rec.s || rec.h);
  // one bar per hour so every bar is clear, no number over the tallest bar, and dotted lines
  // behind with a kcal scale on the right, the same graph style as the Sets inside page. Scrub to read an hour.
  const nh = Math.ceil(nowQ / 4),
    hv = [...Array(24)].map((_, hr) => {
      let k = 0;
      for (let q = hr * 4; q < Math.min(hr * 4 + 4, nowQ); q++) k += v[q];
      return k;
    });
  // the scale grows with the calories: 25 and 50 slide down and higher numbers come in on top, always 2 to 4 lines, the graph
  // itself never changes its size
  const pkv = Math.max(...hv, 1) * 1.04,
    step = [25, 50, 100, 150, 200, 250, 500, 1000].find(x => pkv <= x * 4) || Math.ceil(pkv / 4000) * 1000,
    top = step * Math.max(2, Math.ceil(pkv / step));
  let g = '<div class="n4-ch n4-kch"><div class="n4-pl n4-mbars" data-d="' + iso + '" data-n="' + nh + '">';
  Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step).forEach(t => {
    g += '<span class="n4-hl' + (t ? "" : " n4-z") + '" style="bottom:' + (t / top) * 100 + '%"><b>' + t + "</b></span>";
  }); // numbers only
  [0, 25, 50, 75, 100].forEach(x => {
    g += '<span class="n4-vl" style="left:' + x + '%"></span>';
  }); // Nit's drawing
  g +=
    '<div class="n4-bars">' +
    hv
      .map((k, hr) =>
        hr >= nh
          ? ""
          : '<i data-h="' +
            hr +
            '" style="left:' +
            (hr / 24) * 100 +
            "%;width:" +
            100 / 24 +
            '%">' +
            (k ? '<em style="height:' + Math.max(1.5, (k / top) * 100).toFixed(1) + '%"></em>' : "") +
            "</i>"
      )
      .join("") +
    "</div>";
  g +=
    '</div><div class="n4-xl">' +
    ["12 AM", "6 AM", "12 PM", "6 PM"].map((t, i) => '<span style="left:' + i * 25 + '%">' + t + "</span>").join("") +
    "</div></div>";
  const sub = fmtNumber(rec.k) + " active, " + fmtNumber(rest) + " resting" + (isT ? " so far" : "");
  return (
    '<span class="n4-bl">Calories</span><b class="n4-bn n4-cc n4-kbig" data-v="' +
    fmtNumber(rec.kt) +
    '">' +
    fmtNumber(rec.kt) +
    "<i>KCAL</i></b>" +
    '<span class="n4-ksub" data-v="' +
    sub +
    '">' +
    sub +
    "</span>" +
    g
  );
}

// scrub the calories graph. The hour under your finger lights up and the number shows that hour's kcal.
let pickedHour = null,
  hourScrub = null;
const hourName = h => (h % 12 || 12) + (h < 12 ? " AM" : " PM");
function showHour(box, hr) {
  const card = box.closest(".n4-kopen") || box.parentElement.parentElement,
    big = card.querySelector(".n4-kbig"),
    sub = card.querySelector(".n4-ksub");
  pickedHour = hr;
  box.classList.toggle("n4-scrub", hr != null);
  box.querySelectorAll("i[data-h]").forEach(i => i.classList.toggle("n4-hon", hr != null && +i.dataset.h === hr));
  if (hr == null) {
    big.innerHTML = big.dataset.v + "<i>KCAL</i>";
    sub.textContent = sub.dataset.v;
    return;
  }
  const iso = box.dataset.d,
    v = caloriesOfDay(dayRecords[iso], iso),
    t = new Date(),
    nq = iso === TODAY ? Math.min(96, Math.floor((t.getHours() * 60 + t.getMinutes()) / 15)) : 96;
  let k = 0;
  for (let q = hr * 4; q < Math.min(hr * 4 + 4, nq); q++) k += v[q];
  big.innerHTML = fmtNumber(Math.round(k)) + "<i>KCAL</i>";
  sub.textContent = hourName(hr) + " to " + hourName((hr + 1) % 24);
}
function hourAt(box, x) {
  const r = box.getBoundingClientRect(),
    nh = +box.dataset.n;
  return Math.max(0, Math.min(nh - 1, Math.floor(((x - r.left) / r.width) * 24)));
}
document.addEventListener("pointerdown", e => {
  const box = e.target.closest && e.target.closest(".n4-mbars");
  if (!box) return;
  hourScrub = { box, x: e.clientX, y: e.clientY, was: pickedHour, h: hourAt(box, e.clientX), moved: false };
  showHour(box, hourScrub.h);
  haptic();
});
document.addEventListener("pointermove", e => {
  if (!hourScrub) return;
  if (Math.abs(e.clientX - hourScrub.x) > 6) hourScrub.moved = true;
  const h = hourAt(hourScrub.box, e.clientX);
  if (h !== pickedHour) {
    showHour(hourScrub.box, h);
    if (navigator.vibrate) navigator.vibrate(3);
  }
});
const endHourScrub = () => {
  if (!hourScrub) return;
  const d = hourScrub;
  hourScrub = null;
  if (!d.moved && d.was === d.h) showHour(d.box, null);
};
document.addEventListener("pointerup", endHourScrub);
document.addEventListener("pointercancel", endHourScrub);

// week strip: M to S, a small ring per day; the day you are looking at sits in a grey circle, today's letter is orange
function scoreWeekStrip(iso) {
  const m0 = weekStartOf(iso);
  let h = "";
  for (let i = 0; i < 7; i++) {
    const d = shiftDay(m0, i),
      rec = dayRecords[d],
      fu = d > TODAY;
    h +=
      '<button class="n4-swd' +
      (d === iso ? " n4-on" : "") +
      (d === TODAY ? " n4-td" : "") +
      (fu || !rec ? " n4-fu" : "") +
      '"' +
      (fu || !rec ? "" : ' data-a="n4day" data-d="' + d + '"') +
      "><b>" +
      weekLetters()[i] +
      "</b>" +
      ringDial(40, 8, rec && !fu ? rec.f : 0, "n4-k-score" + (isPausedDay(d) ? " n7-gr" : "")) +
      "</button>";
  }
  return h;
}
function ordinal(n) {
  const s = ["th", "st", "nd", "rd"],
    v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
function dayWord(iso) {
  return iso === TODAY
    ? "Today"
    : iso === shiftDay(TODAY, -1)
      ? "Yesterday"
      : dateOf(iso).getDate() + " " + MONTHS[dateOf(iso).getMonth()].slice(0, 3);
}
function dayTitle(iso) {
  const d = dateOf(iso);
  return (
    (iso === TODAY ? "Today " : WEEKDAY_NAMES[d.getDay()] + " ") +
    d.getDate() +
    " " +
    MONTHS[d.getMonth()].slice(0, 3) +
    " " +
    d.getFullYear()
  );
}
const DAY_FIGURES = { c: "chest", b: "back", l: "legs" }; // the kind of a workout day and its two pictures
function scorePageHtml(iso) {
  const rec = dayRecords[iso] || dayRecords[TODAY];
  caloriesOfDay(rec, iso); // sets rec.k and rec.kt for this day before they are shown
  const pl = !rec.s && rec.pl; // not trained yet, show the plan with 0 bars
  const body = pl
    ? '<div class="n4-bodyday n4-plan' +
      (pl.t === "l" ? " n4-legs" : "") +
      '"><img decoding="async" src="pictures/workouts-small/figure-' +
      DAY_FIGURES[pl.t] +
      '-front.webp" alt=""><img decoding="async" src="pictures/workouts-small/figure-' +
      DAY_FIGURES[pl.t] +
      '-back.webp" alt=""></div>'
    : rec.t
      ? '<div class="n4-bodyday' +
        (rec.t === "l" ? " n4-legs" : "") +
        '"><img decoding="async" src="pictures/workouts-small/figure-' +
        DAY_FIGURES[rec.t] +
        '-front.webp" alt=""><img decoding="async" src="pictures/workouts-small/figure-' +
        DAY_FIGURES[rec.t] +
        '-back.webp" alt=""></div>'
      : '<div class="n4-rest">' + (iso === TODAY ? "No workout yet" : "Rest day") + "</div>";
  const mx = Math.max(5, ...rec.x);
  const exd = pl
    ? '<div class="n4-eb n4-eb0" style="grid-template-columns:repeat(' +
      pl.x +
      ',1fr)">' +
      "<i><em></em></i>".repeat(pl.x) +
      "</div>" +
      dateAxis(pl.x)
    : rec.x.length
      ? '<div class="n4-eb" style="grid-template-columns:repeat(' +
        rec.x.length +
        ',1fr)">' +
        rec.x.map(v => '<i><em style="height:' + ((v / mx) * 100).toFixed(1) + '%"></em></i>').join("") +
        "</div>" +
        dateAxis(rec.x.length)
      : '<div class="n4-rest">' + (iso === TODAY ? "No workout yet" : "Rest day") + "</div>";
  const off = isPausedDay(iso),
    card = (k, title, val, inner) =>
      '<a class="n4-card n4-mini n4-k-' +
      k +
      '" data-a="n4go" data-k="n4' +
      k +
      '"><b class="n4-ct">' +
      title +
      "</b>" +
      CARD_ARROW +
      '<span class="n4-cs">' +
      dayWord(iso) +
      '</span><b class="n4-big n4-cc">' +
      val +
      "</b>" +
      inner +
      "</a>";
  const line = (title, val, unit) =>
    '<span class="n4-bl">' + title + '</span><b class="n4-bn n4-q">' + val + (unit ? "<i>" + unit + "</i>" : "") + "</b>";
  return (
    '<div class="n4-snav">' +
    backButton +
    '<div class="n4-tt">' +
    dayTitle(iso) +
    '</div><div class="n4-caps"><i data-a="n4cal" aria-label="Calendar">' +
    SCORE_ICONS.cal +
    '</i><i data-a="n4share" aria-label="Share">' +
    SCORE_ICONS.share +
    "</i></div></div>" +
    '<div class="n4-swk n4-k-score">' +
    scoreWeekStrip(iso) +
    '</div><div id="n4day" class="n4-dayb"><div class="n4-sbig">' +
    (off ? grayRing(256, 50) : ringDial(256, 50, rec.f, "n4-k-score", true)) +
    "</div>" +
    '<div class="n4-two n4-scw2 n4-k-score"><div><span class="n4-bl">Training score</span><b class="n4-bn n4-cc">' +
    (off ? "Paused" : Math.round(rec.f * 100) + "/100") +
    "</b></div></div>" +
    '<div class="n4-sg"><div class="n4-g2">' +
    card("sets", "Sets", rec.s, body) +
    card("ex", "Exercises", rec.x.length, exd) +
    "</div></div>" +
    '<div class="n4-blk n4-kopen n4-k-move">' +
    moveGraph(rec, iso) +
    "</div>" +
    '<div class="n4-two"><div class="n4-k-steps">' +
    line("Steps", fmtNumber(rec.st)) +
    '</div><div class="n4-k-dist">' +
    line("Distance", (+rec.di).toFixed(2), "KM") +
    "</div></div>" +
    '<div class="n4-two n4-one n4-k-elev"><div>' +
    line("Elevation gain", rec.el, "M") +
    '</div></div><div style="height:40px"></div></div>'
  );
}
const SCORE_ICONS = {
  cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="M7.5 13h1M11.5 13h1M15.5 13h1M7.5 16.5h1M11.5 16.5h1" stroke-width="2"/></svg>',
  share:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3"/><path d="M8 7l4-4 4 4"/><path d="M6 11H5.5A1.5 1.5 0 0 0 4 12.5v7A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5H18"/></svg>',
};

// go to another day. dir: -1 = an earlier day (slides in from the left), 1 = a later day
function goToDay(iso, dir) {
  if (!PAGE || PAGE.kind !== "n4score" || !dayRecords[iso] || iso > TODAY) return;
  const cur = PAGE.day || TODAY;
  if (iso === cur) return;
  PAGE.day = iso;
  haptic();
  renderPage();
  const b = $("#n4day");
  if (b) b.classList.add(dir == null ? (iso < cur ? "n4-inl" : "n4-inr") : dir < 0 ? "n4-inl" : "n4-inr");
}
ACT.n4day = el => goToDay(el.dataset.d);

// swipe like Apple's day page: finger left to right = yesterday, right to left = the next day
let daySwipeX = 0,
  daySwipeY = 0;
document.addEventListener(
  "touchstart",
  e => {
    if (!PAGE || PAGE.kind !== "n4score" || !e.touches[0] || $("#n4cal") || e.touches[0].clientX < 22) return;
    daySwipeX = e.touches[0].clientX;
    daySwipeY = e.touches[0].clientY;
  },
  { passive: true }
);
document.addEventListener(
  "touchend",
  e => {
    if (!PAGE || PAGE.kind !== "n4score" || !daySwipeX || !e.changedTouches[0]) return;
    const dx = e.changedTouches[0].clientX - daySwipeX,
      dy = e.changedTouches[0].clientY - daySwipeY;
    daySwipeX = 0;
    if (Math.abs(dx) < 56 || Math.abs(dy) > Math.abs(dx) * 0.7) return;
    const cur = PAGE.day || TODAY;
    goToDay(shiftDay(cur, dx > 0 ? -1 : 1), dx > 0 ? -1 : 1);
  },
  { passive: true }
);

// ---------- Swipe on from the end of the page ----------
// back swipe on the inside pages, like iOS: a finger moving left to right from anywhere on the
// page (the middle too, either thumb) drags the page and lets go back. Up-and-down scrolling still wins
// when the finger moves more up or down. Not on the Training score page, where a swipe changes the day.
let backSwipeX = null,
  backSwipeY = 0,
  backSwipeDx = 0,
  backSwipeStart = 0,
  backSwiping = false,
  pageWasSwiped = false; // the page is already gone with his finger
document.addEventListener(
  "touchstart",
  e => {
    backSwipeX = null;
    backSwiping = false;
    const t = e.touches[0];
    if (
      !t ||
      e.touches.length > 1 ||
      !PAGE ||
      !PAGE.kind ||
      !(PAGE.kind.startsWith("n4") || PAGE.kind === "wlog") ||
      PAGE.kind === "n4score" ||
      (t.clientX >= EDGE && swipesDays()) || // there a swipe turns the day (health/drawing.js)
      $("#n4cal") ||
      (e.target.closest && e.target.closest(".n4-seg,.n4-gl,.h-gl,.h-turn,.n4-wrl,#n4wks,.gw"))
    )
      return;
    backSwipeX = t.clientX;
    backSwipeY = t.clientY;
    backSwipeDx = 0;
    backSwipeStart = Date.now();
  },
  { passive: true }
);
document.addEventListener(
  "touchmove",
  e => {
    if (backSwipeX == null || !e.touches[0]) return;
    const dx = e.touches[0].clientX - backSwipeX,
      dy = e.touches[0].clientY - backSwipeY,
      pg = $("#page");
    if (!backSwiping) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
        backSwipeX = null;
        return;
      } // scrolling
      if (dx > 10 && dx > Math.abs(dy) * 1.2) {
        backSwiping = true;
        if (!pageStack.length) uncoverTab(); // his tab shows at the left now, so it starts to grow
        pg.style.transition = "none";
      } else return;
    }
    e.preventDefault();
    backSwipeDx = Math.max(0, dx);
    pg.style.transform = "translateX(" + backSwipeDx + "px)";
  },
  { passive: false }
);
document.addEventListener("touchend", () => {
  if (backSwipeX == null) return;
  backSwipeX = null;
  if (!backSwiping) return;
  backSwiping = false;
  const pg = $("#page"),
    w = pg.clientWidth || 390,
    fast = backSwipeDx > 50 && Date.now() - backSwipeStart < 260;
  pg.style.transition = "transform .28s cubic-bezier(.25,1,.5,1)";
  if (backSwipeDx > w * 0.3 || fast) {
    pg.style.transform = "translateX(" + w + "px)";
    setTimeout(() => {
      pg.style.transition = "none";
      pg.style.transform = "";
      pageWasSwiped = true;
      ACT.pageBack();
      pageWasSwiped = false;
      setTimeout(() => {
        pg.style.transition = "";
      }, 30);
    }, 240);
  } else {
    pg.style.transform = "";
    setTimeout(() => {
      pg.style.transition = "";
      if (!pageStack.length) coverTab();
    }, 300);
  }
});
document.addEventListener("touchcancel", () => {
  if (backSwiping) {
    const pg = $("#page");
    pg.style.transition = "";
    pg.style.transform = "";
  }
  backSwipeX = null;
  backSwiping = false;
});
