// The Weigh-in page: the number, the ruler, Save, the week, the month and the calendar.

// Weigh-ins: the numbers behind the Weigh-in page, its calendar, Scale weight and the Home cards.
// Sample weigh-ins come from demoWeights; anything Nit really logs in NitFit wins over the sample.
const LINK_ARROW =
  '<svg class="n4-rch" viewBox="0 0 8 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5l5 5-5 5"/></svg>';
function weightByDay() {
  const m = Object.assign({}, demoWeights);
  try {
    Object.keys(S.weights || {}).forEach(k => {
      const w = S.weights[k];
      if (w && +w.kg && !w.demo) m[k] = Math.round(+w.kg * 10) / 10;
    });
  } catch (e) {}
  return m;
}

// the first weigh-in month, or this month when there are none yet
const firstWeighInMonth = () => Object.keys(weightByDay()).sort()[0] || TODAY;
function weighInBefore(m, iso) {
  // the weigh-in before iso (sorted keys, binary search: fast for a year of days)
  if (!m.__k) Object.defineProperty(m, "__k", { value: Object.keys(m).sort() });
  const k = m.__k;
  let lo = 0,
    hi = k.length - 1,
    b = null;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (k[mid] < iso) {
      b = k[mid];
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return b;
}

// up = weighed more or the same as last time (full green), dn = less (faded green), miss = no weigh-in,
// td = today with nothing yet, fu = still to come
function weighInState(m, iso) {
  if (iso > TODAY) return "fu";
  if (m[iso] == null) return iso === TODAY ? "td" : "miss";
  const p = weighInBefore(m, iso);
  return p && m[iso] < m[p] ? "dn" : "up";
}

// the ruler, in Apple's yellow and rebuilt from Apple's Summary cards. One big number with how it moved
// since the last weigh-in, a ruler you slide to set the weight, one button. Under it three cards: the last 7 days as thin bars on
// day lines (a missed day is only its line; the picked day's bar moves live with the ruler; swipe sideways for older weeks),
// the month as thin day lines (opens the calendar) and Scale weight. The Log button on Home opens the same number and ruler in a
// sheet (n4wlog): there the state lives in rulerSheet, on the page it lives in PAGE.
// PAGE.wsel = the picked day, PAGE.wv = a weight set on the ruler but not saved yet (another day throws it away),
// PAGE.wk = the week on screen (0 = the last 7 days, 1 = the 7 days before them).
const RULER_STEP = 9; // ruler: points for every 0.1 kg
let ruler = null; // the ruler on screen: { lo, hi, auto, raf, t }
let rulerSheet = null; // the ruler sheet's own state while it is open: { wsel, wv }
const weighInView = () => rulerSheet || PAGE || {};
const weighInEl = q => {
  const r = $(rulerSheet ? "#sheet" : "#page");
  return r && r.querySelector(q);
};
const weighInOpen = () => !!rulerSheet || !!(PAGE && PAGE.kind === "n4weighin");
const weighInDay = () => weighInView().wsel || TODAY;
const nearestWeight = (m, d) => {
  const p = weighInBefore(m, d);
  return p ? m[p] : m.__k[0] ? m[m.__k[0]] : null;
}; // the last weight before that day

// everything the top of the page says about the picked day
function weighInInfo() {
  const m = weightByDay(),
    d = weighInDay(),
    x = dateOf(d),
    log = m[d] != null,
    set = weighInView().wv != null,
    near = nearestWeight(m, d);
  const v = set ? weighInView().wv : log ? m[d] : near,
    pk = weighInBefore(m, d),
    df = pk && v != null ? Math.round((v - m[pk]) * 10) / 10 : null,
    when = pk === shiftDay(d, -1) ? (d === TODAY ? "yesterday" : "the day before") : "last time";
  const lab =
    d === TODAY
      ? "Today"
      : d === shiftDay(TODAY, -1)
        ? "Yesterday"
        : WEEKDAY_NAMES[x.getDay()].slice(0, 3) +
          " " +
          x.getDate() +
          " " +
          MONTHS[x.getMonth()].slice(0, 3) +
          (x.getFullYear() !== dateOf(TODAY).getFullYear() ? " " + x.getFullYear() : "");
  const mv =
    df == null
      ? v == null
        ? "Slide to your weight"
        : "Your first weigh-in"
      : !set && !log && d !== TODAY
        ? "No weigh-in"
        : df > 0
          ? "Up " + df.toFixed(1) + " kg from " + when
          : df < 0
            ? "Down " + (-df).toFixed(1) + " kg from " + when
            : "Same as " + when;
  return { d, v, lab, log, mv, dim: !set && !log && d !== TODAY, save: set || !log };
}
const weighInNumberHtml = I =>
  "<span>" +
  I.lab +
  (I.lab === "Today" && !isRedWeighIn() ? '<i class="n6-wl">' + weatherLabel() + "</i>" : "") +
  '</span><button class="n4-wn' +
  (I.dim ? " n4-no" : "") +
  '" data-a="n4wtype" aria-label="Type the weight"><b>' +
  (I.v == null ? "--" : I.v.toFixed(1)) +
  "</b><small>kg</small></button><em>" +
  I.mv +
  "</em>";
const weighInButtonHtml = I =>
  I.save
    ? '<button class="n4-wbtn n4-go" data-a="n4wsave"' + (I.v == null ? " disabled" : "") + ">Save</button>"
    : '<button class="n4-wbtn" disabled>Saved</button>';

// the ruler: a real scrolling strip, so it has the iPhone's own glide. It reaches 15 kg past his lowest and highest weight
function rulerHtml() {
  const m = weightByDay(),
    w = Object.values(m),
    lo = Math.max(35, Math.floor(w.length ? Math.min(...w) : 60) - 15),
    hi = Math.min(150, Math.ceil(w.length ? Math.max(...w) : 60) + 15);
  ruler = { lo, hi, auto: false, raf: 0, t: 0 };
  let l = "";
  for (let k = lo; k <= hi; k++) l += '<b style="left:' + (k - lo) * 10 * RULER_STEP + 'px">' + k + "</b>";
  return (
    '<div class="n4-wrl"><div class="n4-wrs" data-w="rs"><div class="n4-wrt" style="width:' +
    (hi - lo) * 10 * RULER_STEP +
    'px">' +
    l +
    "</div></div><i></i></div>"
  );
}

// The week
const weekIndexOf = d => Math.floor(daysBetween(d, TODAY) / 7); // 0 = the last 7 days, 1 = the 7 days before them
const weekDaysBack = k => {
  const end = shiftDay(TODAY, -7 * k);
  return [...Array(7)].map((_, i) => shiftDay(end, i - 6));
};
const weighInWeekCount = () => weekIndexOf(firstWeighInMonth()) + 1;
const shownWeek = () => (PAGE.wk != null ? PAGE.wk : weekIndexOf(weighInDay()));

// how high a weight stands in its week: at least 1.2 kg from bottom to top, so 0.1 kg is a small step and never a cliff
function weightLevel(m, k) {
  const has = weekDaysBack(k)
    .map(d => m[d])
    .filter(v => v != null);
  if (!has.length) {
    const v = nearestWeight(m, weekDaysBack(k)[0]);
    has.push(v == null ? 60 : v);
  }
  const a = Math.min(...has),
    b = Math.max(...has),
    half = Math.max(0.6, (b - a) / 2),
    mid = (a + b) / 2;
  return v => Math.max(14, Math.min(100, 58 + ((v - mid) / half) * 40)).toFixed(1) + "%";
}
function weighInWeekHtml(k) {
  const m = weightByDay(),
    sel = weighInDay(),
    H = weightLevel(m, k);
  return weekDaysBack(k)
    .map(d => {
      const x = dateOf(d),
        on = d === sel,
        v = on && weighInView().wv != null ? weighInView().wv : m[d],
        prop = on && (weighInView().wv != null || v == null),
        w = v != null ? v : prop ? nearestWeight(m, d) : null;
      return (
        '<button class="n4-wkd' +
        (on ? " n4-on" : "") +
        (m[d] != null ? " n4-has" : "") +
        (d === TODAY ? " n4-td" : "") +
        '" data-a="n4wsel" data-d="' +
        d +
        '" aria-label="' +
        x.getDate() +
        " " +
        MONTHS[x.getMonth()] +
        (m[d] != null ? ", " + m[d].toFixed(1) + " kg" : ", no weigh-in") +
        '"><i>' +
        (w != null ? '<u class="' + (prop ? "n4-pr" : "") + '" style="height:' + H(w) + '"><b>' + w.toFixed(1) + "</b></u>" : "") +
        "</i><span>" +
        DAYS_SHORT[x.getDay()] +
        "</span><em>" +
        x.getDate() +
        "</em></button>"
      );
    })
    .join("");
}
function weighInWeekHead() {
  const m = weightByDay(),
    k = shownWeek(),
    ds = weekDaysBack(k),
    has = ds.map(d => m[d]).filter(v => v != null),
    a = dateOf(ds[0]),
    b = dateOf(ds[6]),
    M = x => MONTHS[x.getMonth()].slice(0, 3);
  return (
    '<b class="n4-ct">' +
    (k
      ? a.getDate() +
        (a.getMonth() !== b.getMonth() ? " " + M(a) : "") +
        " to " +
        b.getDate() +
        " " +
        M(b) +
        (b.getFullYear() !== dateOf(TODAY).getFullYear() ? " " + b.getFullYear() : "")
      : "Last 7 days") +
    '</b><span class="n4-cs">Average</span><b class="n4-big">' +
    (has.length ? (has.reduce((x, y) => x + y, 0) / has.length).toFixed(1) : "--") +
    "<small>kg</small></b>"
  );
}

// only the weeks near the one on screen are drawn, so years of weigh-ins stay light
function fillWeighInWeeks(all) {
  const st = $("#n4wks");
  if (!st) return;
  const n = st.children.length,
    k = shownWeek();
  [...st.children].forEach((s, i) => {
    const w = n - 1 - i,
      near = Math.abs(w - k) < 3;
    if (near && (all || !s.firstChild)) s.innerHTML = weighInWeekHtml(w);
    else if (!near && s.firstChild) s.textContent = "";
  });
}

// The month: one small circle a day, eight to a row (his words: "31, like circles"). Filled = weighed, dark = missed, fainter = still to come, a ring = today. Seven to a row under the weekdays was tried: five or six rows are too tight for this card
function weighInMonthHtml() {
  const m = weightByDay(),
    sel = weighInDay(),
    k = shownWeek(),
    mon = (weekIndexOf(sel) === k ? sel : weekDaysBack(k)[6]).slice(0, 7),
    n = new Date(+mon.slice(0, 4), +mon.slice(5), 0).getDate();
  let got = 0,
    past = 0,
    h = "";
  for (let i = 1; i <= n; i++) {
    const d = mon + "-" + String(i).padStart(2, "0"),
      fu = d > TODAY,
      y = m[d] != null && !fu;
    if (!fu) past++;
    if (y) got++;
    h +=
      '<circle class="' +
      (y ? "n4-y" : fu ? "n4-fu" : "n4-no") +
      '" cx="' +
      (((i - 1) % 8) / 0.07).toFixed(2) +
      '%" cy="' +
      (6.5 + ((i - 1) >> 3) * 17) +
      '" r="5.9"/>' +
      (d === TODAY
        ? '<circle class="n4-td" cx="' +
          (((i - 1) % 8) / 0.07).toFixed(2) +
          '%" cy="' +
          (6.5 + ((i - 1) >> 3) * 17) +
          '" r="' +
          (y ? 7.7 : 5.9) +
          '"/>'
        : "");
  }
  return (
    '<a class="n4-card n4-wca" data-a="n4wcal">' +
    GO_ARROW +
    '<b class="n4-ct">' +
    MONTHS[+mon.slice(5) - 1] +
    '</b><span class="n4-cs">Days weighed</span><b class="n4-big">' +
    got +
    "<small>of " +
    past +
    '</small></b><svg class="n4-wmo" aria-hidden="true">' +
    h +
    "</svg></a>"
  );
}
const GO_ARROW =
  '<span class="n4-chev"><svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.6 1.8L6.8 5L3.6 8.2"/></svg></span>';
function scaleLinkCard() {
  // the way to Scale weight, with its last 30 days as a line in its own colour
  const m = weightByDay(),
    P = [],
    ds = [...Array(30)].map((_, i) => shiftDay(TODAY, i - 29)),
    v = ds.map(d => m[d]).filter(x => x != null);
  if (v.length > 1) {
    const a = Math.min(...v),
      b = Math.max(...v),
      q = Math.max(0.6, b - a);
    ds.forEach((d, i) => {
      if (m[d] != null) P.push([(i / 29) * 130, 41 - ((m[d] - (a + b - q) / 2) / q) * 38]);
    });
    const l = P[P.length - 1];
    if (l[0] < 129) P.push([130, l[1]]);
  }
  const y = Object.keys(m)
    .filter(d => d <= TODAY)
    .sort()
    .pop();
  return (
    '<a class="n4-card n4-wca n4-k-scale" data-a="n4go" data-k="n4scale">' +
    GO_ARROW +
    '<b class="n4-ct">Scale weight</b><span class="n4-cs">' +
    (y === TODAY || !y
      ? "Today"
      : y === shiftDay(TODAY, -1)
        ? "Yesterday"
        : dateOf(y).getDate() + " " + MONTHS[dateOf(y).getMonth()].slice(0, 3)) +
    '</span><b class="n4-big">' +
    (y ? m[y].toFixed(1) : "--") +
    "<small>kg</small></b>" +
    '<svg class="n4-wsv" viewBox="0 0 130 44" preserveAspectRatio="none">' +
    (P.length ? '<path d="' + smoothPath(P) + '" vector-effect="non-scaling-stroke"/>' : "") +
    '</svg><div class="n4-wmx"><span>' +
    dateOf(ds[0]).getDate() +
    " " +
    MONTHS[dateOf(ds[0]).getMonth()].slice(0, 3) +
    "</span><span>Today</span></div></a>"
  );
}
const rulerBlockHtml = (I, sky, ask) =>
  (sky || "") +
  '<div class="n4-wih' +
  (sky ? " n6-wh" : "") +
  '" data-w="ih">' +
  weighInNumberHtml(I) +
  "</div>" +
  rulerHtml() +
  '<div data-w="ib">' +
  weighInButtonHtml(I) +
  "</div>" +
  (ask || "");

// the Weigh-in page: the sky with the weight on it, the ruler and Save, the week, the month. Opened from Scale weight it is red and has no sky
function weighInPageBody() {
  const sky = isRedWeighIn() ? "" : '<div class="n6-hr">' + skyHtml("page", weighedInToday(), { hz: 376, up: 128 }) + "</div>";
  setTimeout(refreshWeather, 900);
  return (
    rulerBlockHtml(weighInInfo(), sky, sky && weatherAskButton()) +
    '<div class="n4-card n4-wwk"><div class="n4-wkh" id="n4wkh">' +
    weighInWeekHead() +
    '</div><div class="n4-wks" id="n4wks">' +
    "<section></section>".repeat(weighInWeekCount()) +
    '</div></div><div class="n4-wtw"><div id="n4wmo">' +
    weighInMonthHtml() +
    "</div>" +
    scaleLinkCard() +
    "</div>"
  );
}

// put the ruler on a weight: at once, or gliding there (fast, then a soft settle, no bounce)
function moveRulerTo(v, now) {
  const sc = weighInEl("[data-w=rs]"),
    R = ruler;
  if (!sc || !R) return;
  cancelAnimationFrame(R.raf);
  clearTimeout(R.t);
  R.auto = true;
  const to = Math.round(((v == null ? 60 : v) - R.lo) * 10) * RULER_STEP,
    done = () => {
      sc.scrollLeft = to;
      R.t = setTimeout(() => {
        R.auto = false;
      }, 90);
    };
  if (now || matchMedia("(prefers-reduced-motion: reduce)").matches) return done();
  let x = sc.scrollLeft,
    t0 = 0;
  const step = t => {
    const dt = t0 ? Math.min(48, t - t0) : 16;
    t0 = t;
    x += (to - x) * (1 - Math.exp(-dt / 85));
    if (Math.abs(to - x) < 0.6) return done();
    sc.scrollLeft = x;
    R.raf = requestAnimationFrame(step);
  };
  R.raf = requestAnimationFrame(step);
}
function updateWeighInTop() {
  const I = weighInInfo(),
    h = weighInEl("[data-w=ih]"),
    b = weighInEl("[data-w=ib]"),
    sky = $("#page .n6-spage"),
    n = weighInButtonHtml(I);
  if (h) h.innerHTML = weighInNumberHtml(I);
  if (b && b._h !== n) {
    b.innerHTML = n;
    b._h = n;
  }
  if (sky) sky.classList.toggle("n6-on", weighedInToday());
  return I;
}

// the ruler moved under his finger: the number and the picked day's level follow live, nothing is saved until he taps Save
function onRulerScroll() {
  const sc = weighInEl("[data-w=rs]"),
    R = ruler;
  if (!sc || !R || R.auto || !weighInOpen()) return;
  const v = Math.round((R.lo + Math.max(0, Math.min((R.hi - R.lo) * 10, Math.round(sc.scrollLeft / RULER_STEP))) / 10) * 10) / 10,
    I = weighInInfo();
  if (v !== (I.v == null ? 60 : I.v)) {
    weighInView().wv = v;
    updateWeighInTop();
    if (!rulerSheet) showLiveWeight(v);
  }
  clearTimeout(R.t);
  R.t = setTimeout(() => {
    if (!R.down && !R.auto) moveRulerTo(v);
  }, 160); // at rest: settle exactly on a line
}
function showLiveWeight(v) {
  const d = weighInDay(),
    i = $('#n4wks [data-d="' + d + '"] i');
  if (!i) return;
  let u = i.firstChild;
  if (!u) {
    i.innerHTML = "<u><b></b></u>";
    u = i.firstChild;
  }
  u.className = "n4-pr";
  u.style.height = weightLevel(weightByDay(), weekIndexOf(d))(v);
  u.firstChild.textContent = v.toFixed(1);
}
function mountWeighIn() {
  const sc = weighInEl("[data-w=rs]");
  if (!sc) return;
  moveRulerTo(weighInInfo().v, true);
  sc.addEventListener("scroll", onRulerScroll, { passive: true });
  const dn = () => {
      const R = ruler;
      if (!R) return;
      R.down = true;
      cancelAnimationFrame(R.raf);
      clearTimeout(R.t);
      R.auto = false;
    },
    up = () => {
      if (ruler) {
        ruler.down = false;
        onRulerScroll();
      }
    };
  sc.addEventListener("touchstart", dn, { passive: true });
  sc.addEventListener("touchend", up, { passive: true });
  sc.addEventListener("touchcancel", up, { passive: true });
  // a mouse can drag it too
  sc.addEventListener("pointerdown", e => {
    if (e.pointerType !== "mouse") return;
    dn();
    const x0 = e.clientX,
      s0 = sc.scrollLeft;
    const mv = q => {
        sc.scrollLeft = s0 - (q.clientX - x0);
      },
      en = () => {
        removeEventListener("pointermove", mv);
        removeEventListener("pointerup", en);
        up();
      };
    addEventListener("pointermove", mv);
    addEventListener("pointerup", en);
  });
  if (rulerSheet) return;
  const st = $("#n4wks");
  PAGE.wk = shownWeek();
  fillWeighInWeeks(true);
  st.scrollLeft = (st.children.length - 1 - PAGE.wk) * st.clientWidth;
  st.addEventListener(
    "scroll",
    () => {
      const w = st.clientWidth;
      if (!w || !PAGE || PAGE.kind !== "n4weighin") return;
      const k = Math.max(0, st.children.length - 1 - Math.round(st.scrollLeft / w));
      if (k === PAGE.wk) return;
      PAGE.wk = k;
      fillWeighInWeeks();
      $("#n4wkh").innerHTML = weighInWeekHead();
      $("#n4wmo").innerHTML = weighInMonthHtml();
    },
    { passive: true }
  );
}
function redrawWeighIn() {
  const box = $("#n4wi");
  if (!box) return;
  box.innerHTML = weighInPageBody();
  mountWeighIn();
}

// pick a day: the top, the week and the month follow; a day in another week slides that week in
function pickWeighInDay(d) {
  if (!PAGE || PAGE.kind !== "n4weighin" || !d || d > TODAY) return;
  if (d === weighInDay() && PAGE.wv == null) return;
  PAGE.wsel = d;
  PAGE.wv = null;
  moveRulerTo(updateWeighInTop().v);
  fillWeighInWeeks(true);
  $("#n4wmo").innerHTML = weighInMonthHtml();
  const st = $("#n4wks"),
    k = weekIndexOf(d);
  if (st && k !== PAGE.wk)
    st.scrollTo({ left: (st.children.length - 1 - k) * st.clientWidth, behavior: Math.abs(k - PAGE.wk) < 3 ? "smooth" : "auto" });
}
ACT.n4wsel = el => {
  haptic();
  pickWeighInDay(el.dataset.d);
};
ACT.n4wtype = () => {
  const d = weighInDay();
  rulerSheet = null;
  haptic();
  ACT.weightSheet({ dataset: { d } });
}; // tap the number itself: type it, or delete that day
ACT.n4wsave = () => {
  const I = weighInInfo(),
    q = rulerSheet;
  if (I.v == null) return;
  addEvent("weight.logged", { kg: I.v }, I.d);
  haptic();
  if (q) {
    closeSheet();
    toast("Saved");
    render();
    if (PAGE) renderPage(true);
    return;
  }
  PAGE.wv = null;
  PAGE.wk = weekIndexOf(I.d);
  toast("Saved");
  render();
  redrawWeighIn();
};

// Log on Home opens the sliding ruler, not the typing sheet. The + on Scale weight opens it too
ACT.n4wlog = () => {
  haptic();
  rulerSheet = { wsel: TODAY, wv: null };
  openSheet(
    "Morning weigh-in",
    "",
    '<div class="n4 n4-shc"><div class="n4-k-weigh n4-wsh">' + rulerBlockHtml(weighInInfo()) + "</div></div>",
    { ios: true, name: "n4wlog" }
  );
  mountWeighIn();
};

// ---------- The calendar ----------
// Weigh-in page: the calendar and share buttons, like the Training score page.
// Calendar: every month as one scrolling sheet, like Apple's Calendar (a line over each week, today in red, the weight under the day);
// tap a day to open it. Share: a picture of the day's weight and date for the iPhone share sheet.
function weighInCalendarHtml() {
  const m = weightByDay(),
    first = firstWeighInMonth(),
    cur = (PAGE && PAGE.wsel) || TODAY;
  let d = dateOf(first.slice(0, 8) + "01");
  const end = dateOf(TODAY);
  let h = "";
  while (d.getFullYear() < end.getFullYear() || (d.getFullYear() === end.getFullYear() && d.getMonth() <= end.getMonth())) {
    const y = d.getFullYear(),
      mo = d.getMonth(),
      n = new Date(y, mo + 1, 0).getDate(),
      lead = (new Date(y, mo, 1).getDay() + 7 - weekStartDay()) % 7;
    h +=
      '<section class="n4-cm" data-t="' +
      MONTHS[mo] +
      " " +
      y +
      '"><div class="n4-cmh"><span style="grid-column:' +
      (lead + 1) +
      '">' +
      MONTHS[mo].slice(0, 3) +
      '</span></div><div class="n4-cg">';
    for (let i = 0; i < lead; i++) h += "<i></i>";
    for (let k = 1; k <= n; k++) {
      const iso = isoOf(new Date(y, mo, k)),
        st = weighInState(m, iso);
      h +=
        '<button class="n4-wcd' +
        (m[iso] != null ? " n4-has" : "") +
        (st === "fu" ? " n4-fu" : "") +
        ([0, 6].includes(dateOf(iso).getDay()) ? " n4-we" : "") +
        (iso === TODAY ? " n4-td" : "") +
        (iso === cur ? " n4-on" : "") +
        '"' +
        (st === "fu" ? "" : ' data-a="n4wcalday" data-d="' + iso + '"') +
        "><b>" +
        k +
        "</b>" +
        (m[iso] != null ? "<small>" + m[iso].toFixed(1) + "</small>" : "") +
        "</button>";
    }
    h += "</div></section>";
    d = new Date(y, mo + 1, 1);
  }
  return reddenWeighIn(
    '<div class="n4 n4-calov" id="n4cal"><div class="n4-calsh n4-k-weigh"><div class="n4-calhd"><button class="n4-circ n4-calx" data-a="n4calx" aria-label="Close">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2 id="n4calt"></h2></div>' +
      '<div class="n4-calwk">' +
      weekLetters()
        .split("")
        .map(l => "<span>" + l + "</span>")
        .join("") +
      '</div><div class="n4-calsc" id="n4calsc">' +
      h +
      "</div></div></div>"
  );
}
ACT.n4wcal = () => {
  if ($("#n4cal")) return;
  haptic();
  document.body.insertAdjacentHTML("beforeend", weighInCalendarHtml());
  const ov = $("#n4cal"),
    sc = $("#n4calsc"),
    el = sc.querySelector(".n4-on") || sc.lastElementChild;
  if (el) sc.scrollTop = Math.max(0, el.offsetTop - sc.clientHeight * 0.45);
  updateCalendarTitle();
  sc.addEventListener("scroll", updateCalendarTitle, { passive: true });
  requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add("n4-open")));
};
ACT.n4wcalday = el => {
  const d = el.dataset.d;
  ACT.n4calx();
  if (PAGE && PAGE.kind === "n4weighin") ACT.n4wsel({ dataset: { d } });
};

function saveWeight(v) {
  const kg = numIn(v);
  if (kg == null) return;
  if (kg < 35 || kg > 150) return toast("Type it in kg");
  addEvent("weight.logged", { kg: Math.round(kg * 10) / 10 });
  haptic();
  toast("Weight saved");
  closeSheet();
  render();
  if (PAGE && PAGE.kind === "n4weighin") redrawWeighIn();
}
