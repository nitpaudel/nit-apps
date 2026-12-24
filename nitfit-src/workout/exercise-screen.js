// The open workout: one page per exercise with its picture, sets and buttons. workoutHtml() draws it, exerciseHtml() one exercise.

// Muscle card with only the main muscle lit, sets with kg, reps and reps in reserve, drop sets joined
// by a line, a strength page you swipe to, a training score ring, a floating bar at the bottom, and a
// tap-to-load bar and plates for chest exercises. All saving still goes through the same events.
const KIND_COLORS = {
  chest: ["#FF7A9A", "#FF2D5A", "#5C1024"],
  back: ["#A99BFF", "#6A58FF", "#2A2366"],
  legs: ["#FFC75A", "#FF9500", "#5E3606"],
};

// the big picture of an exercise: the muscles it hits, lit on the body
const heroPicture = id => (FOCUS[id] ? "pictures/exercises/" + id + ".webp" : exThumbSrc(id));
const rirText = v => (v == null ? "" : v <= 0 ? "F" : v >= 6 ? "6+" : String(v));
const rirClass = v => (v == null ? "" : v <= 1 ? "rr" : v <= 4 ? "ry" : "rg");
const estimatedMax = (kg, reps) => (kg || 0) * (1 + reps / 30);
function smallRing(sz, w, fr, C) {
  const r = (sz - w) / 2,
    L = 2 * Math.PI * r,
    c = sz / 2;
  return (
    '<svg viewBox="0 0 ' +
    sz +
    " " +
    sz +
    '"><circle cx="' +
    c +
    '" cy="' +
    c +
    '" r="' +
    r +
    '" fill="none" stroke="' +
    C[2] +
    '" stroke-width="' +
    w +
    '"/>' +
    '<circle class="iw-arc" cx="' +
    c +
    '" cy="' +
    c +
    '" r="' +
    r +
    '" fill="none" stroke="' +
    C[1] +
    '" stroke-width="' +
    w +
    '" stroke-linecap="round" stroke-dasharray="' +
    L.toFixed(2) +
    '" stroke-dashoffset="' +
    (L * (1 - Math.max(0, Math.min(1, fr)))).toFixed(2) +
    '" transform="rotate(-90 ' +
    c +
    " " +
    c +
    ')"/></svg>'
  );
}
function exerciseScore(s) {
  const plan = s.items.reduce((a, it) => a + (it.n || 0), 0),
    done = sessionSets(s.id).length;
  return plan ? Math.min(1, done / plan) : 0;
}
let exercisePart = 0,
  lastSetTap = { k: null, t: 0 },
  flipDirection = 0;

// the set to log next: a planned drop after a logged set comes first, then the first set not logged
function currentSet(s, i) {
  const it = s.items[i],
    R = rowsFor(s, i);
  if (!R) return null;
  for (let k = 0; k < R.rows.length; k++) {
    const pl = plannedDrops[s.id + ":" + i + ":" + k];
    if (R.logged[k] && pl && pl.length) return { k, d: loggedDrops(s, i, k).length };
  }
  for (let k = 0; k < R.rows.length; k++) if (!R.logged[k]) return { k, d: -1 };
  return null;
}
function loggedDrops(s, i, k) {
  const it = s.items[i],
    w = warmLogged(s, it.ex),
    out = [];
  Object.keys(w).forEach(x => {
    const n = +x;
    if (n >= 100 && Math.floor((n - 100) / 10) === k) out.push(w[x]);
  });
  return out.sort((a, b) => a.idx - b.idx);
}

// one mark on the number that matters most: beat last time's weight or reps
function bestMark(s, i, R) {
  const h = brainHist(s.items[i].ex, s.id),
    last = h[h.length - 1];
  if (!last) return null; // real workouts only, like the brain
  for (let k = 0; k < R.rows.length; k++) {
    const r = R.rows[k],
      p = last.sets[k];
    if (!p || R.logged[k]) continue;
    if (r.kg != null && p.kg != null && r.kg > p.kg)
      return { k, f: "kg", why: "More weight than last time (" + fmtKg(p.kg) + " kg). This is the one that matters." };
    if (r.reps != null && r.reps > p.reps && (r.kg == null || r.kg >= (p.kg || 0)))
      return {
        k,
        f: "reps",
        why: "Beat last time: " + p.reps + " reps" + (p.kg ? " at " + fmtKg(p.kg) + " kg" : "") + ". This is the one that matters.",
      };
  }
  return null;
}
function exerciseHtml(s, i, kind) {
  kind = kind || exerciseKind(s, i);
  const it = s.items[i],
    R = rowsFor(s, i);
  if (!R) return "";
  planDropsFromBrain(s, i, R);
  const ex = R.ex,
    bw = ex.eq === "bw",
    lab = ssLabels(s.items)[i],
    rirOn = setOn("rirTrack"),
    cur = currentSet(s, i),
    ast = bestMark(s, i, R);
  if (0) {
    const L = LOADABLE_EXERCISES[it.ex],
      kind = loadKindOf(ex);
    if (L && L.sid === s.id && kind) {
      const tot = kind === "db" ? L.db : kind === "stack" ? L.st : (L.bar || 0) + sumOf(L.L) + sumOf(L.R);
      if (tot != null)
        R.rows.forEach((r, k) => {
          const key = s.id + ":" + i + ":" + k;
          if (R.logged[k] || (typedSets[key] && typedSets[key].kg != null && typedSets[key].kg !== "")) return;
          (typedSets[key] = typedSets[key] || {}).kg = String(tot);
        });
    }
  }
  const wk = s.id + ":" + i,
    warm = !!warmTicks[wk],
    wsets = !bw && R.rows[0] && R.rows[0].kg ? warmupSets(ex, R.rows[0].kg) : [],
    wl = warmLogged(s, it.ex);
  let h =
    '<div class="iw-mc kd-' +
    kind +
    (flipDirection ? " in" + (flipDirection > 0 ? "r" : "l") : "") +
    '"><img src="' +
    heroPicture(it.ex) +
    '" alt="" loading="eager" decoding="sync" fetchpriority="high" onerror="this.onerror=null;this.src=\'' +
    exThumbSrc(it.ex) +
    '\'"><div class="tx">' +
    '<button class="no" data-a="iwList">' +
    (lab ? "<b>" + lab + "</b>Superset" : i + 1 + " of " + s.items.length) +
    "</button>" +
    "<h2>" +
    esc(ex.n) +
    '</h2><span class="ps">' +
    it.n +
    " set" +
    (it.n === 1 ? "" : "s") +
    "</span></div></div>";
  h +=
    '<div class="iw-chips8"><button data-a="infoSheet" data-ex="' +
    it.ex +
    '">' +
    ICON.info +
    "Info</button>" +
    (wsets.length && i < 3
      ? '<button class="' + (warm ? "on" : "") + '" data-a="warm" data-i="' + i + '">' + ICON.flame + "Warm Up</button>"
      : "") +
    chipRow(s, i, it) +
    "</div>";
  if (it.tip)
    h +=
      '<div class="iw-tip" style="margin:10px 16px 0;padding:10px 12px;border-radius:12px;background:#1C1C1E;font-size:14px;line-height:1.35">' +
      esc(it.tip) +
      "</div>";
  h += '<div class="iw-pages" id="iwpages"><section class="iw-page" aria-label="Sets"><div class="iw-list">';
  if (warm && wsets.length) h += '<div class="iw-wsep top"><span>Warm-up</span></div>';
  if (warm)
    wsets.forEach((w, k) => {
      const st = wl[k];
      h +=
        '<div class="iw-row warm' +
        (st ? " iwd" : "") +
        (k ? " sep" : "") +
        '"><span class="no">W</span><span class="fd ro"><span class="nv">' +
        fmtKg(w[0]) +
        '</span><small>kg</small></span><span class="x">×</span><span class="fd ro"><span class="nv">' +
        w[1] +
        "</span></span>" +
        '<button class="ck" data-a="warmTick" data-i="' +
        i +
        '" data-k="' +
        k +
        '" data-kg="' +
        w[0] +
        '" data-r="' +
        w[1] +
        '"><span>' +
        ICON.tick +
        "</span></button></div>";
    });
  if (warm && wsets.length) h += '<div class="iw-wsep"><span>Work sets</span></div>';
  R.rows.forEach((r, k) => {
    const st = R.logged[k],
      dk = s.id + ":" + i + ":" + k,
      dr = typedSets[dk] || {},
      pr = pendingRir[dk],
      rirShow = st ? (st.rir != null ? st.rir : r.rir) : pr !== undefined ? pr : r.rir;
    const isCur = cur && cur.k === k && cur.d < 0,
      A = f => (ast && ast.k === k && ast.f === f ? '<i class="ast" data-a="iwWhy" data-w="' + esc(ast.why) + '">*</i>' : "");
    const kgV = st ? fmtKg(st.kg) : dr.kg != null && dr.kg !== "" ? dr.kg : r.kg != null ? fmtKg(r.kg) : "",
      kgPh = !(st || (dr.kg != null && dr.kg !== ""));
    const rpV = st
        ? st.reps + (st.p ? "+" + st.p : "")
        : dr.reps != null && dr.reps !== ""
          ? dr.reps + (dr.p ? "+" + dr.p : "")
          : String(r.reps != null ? r.reps : r.lo),
      rpPh = !(st || (dr.reps != null && dr.reps !== ""));
    h +=
      '<div class="tr iw-row' +
      (st ? " iwd done" : "") +
      (isCur ? " cur" : "") +
      (k ? " sep" : "") +
      '" data-i="' +
      i +
      '" data-k="' +
      k +
      '"><span class="no">' +
      (k + 1) +
      "</span>" +
      (bw
        ? '<span class="fd ro"><span class="nv">BW</span></span>'
        : '<button class="cellb fd' +
          (kgPh ? " ph" : "") +
          '" data-a="kpOpen" data-i="' +
          i +
          '" data-k="' +
          k +
          '" data-f="kg"><span class="nv">' +
          esc(String(kgV)) +
          A("kg") +
          "</span><small>kg</small></button>") +
      '<span class="x">×</span><button class="cellb fd' +
      (rpPh ? " ph" : "") +
      '" data-a="kpOpen" data-i="' +
      i +
      '" data-k="' +
      k +
      '" data-f="reps"><span class="nv">' +
      esc(String(rpV)) +
      A("reps") +
      "</span>" +
      (rirOn && rirShow != null ? '<span class="rir ' + rirClass(rirShow) + '">' + rirText(rirShow) + "</span>" : "") +
      "</button>" +
      '<button class="ck" data-a="tick" data-i="' +
      i +
      '" data-k="' +
      k +
      '" aria-label="' +
      (st ? "Logged" : "Log set " + (k + 1)) +
      '"><span>' +
      ICON.tick +
      "</span></button></div>";
    {
      const nt = st ? st.note : dr.note;
      if (nt) h += '<div class="iw-note" data-a="kpOpen" data-i="' + i + '" data-k="' + k + '" data-f="reps">' + esc(nt) + "</div>";
    }
    // drop sets: logged ones, then planned ones
    const dl = loggedDrops(s, i, k),
      pl = plannedDrops[dk] || [];
    dl.concat(pl.map(x => Object.assign({ plan: 1 }, x))).forEach((x, d) => {
      const done = !x.plan,
        on = !done && st && d === dl.length,
        key = "dr:" + dk + ":" + (d - dl.length);
      const kv = done
          ? fmtKg(x.kg)
          : padValues[key + ":kg"] != null && padValues[key + ":kg"] !== ""
            ? padValues[key + ":kg"]
            : fmtKg(x.kg),
        rv = done ? x.reps : padValues[key + ":r"] != null && padValues[key + ":r"] !== "" ? padValues[key + ":r"] : x.reps;
      h +=
        '<div class="iw-row drop' +
        (done ? " iwd" : "") +
        (on ? " cur" : "") +
        '" data-i="' +
        i +
        '" data-k="' +
        k +
        '"><span class="lk"></span><span class="dk"></span>' +
        (done
          ? '<span class="fd ro"><span class="nv">' +
            kv +
            '</span><small>kg</small></span><span class="x">×</span><span class="fd ro"><span class="nv">' +
            rv +
            '</span><span class="rir rr">F</span></span>'
          : '<button class="gfield fd" data-a="gpOpen" data-k="' +
            key +
            ':kg" data-unit="" data-label="Drop set kg" data-step="2.5" data-ph="' +
            fmtKg(x.kg) +
            '"><span class="gv nv">' +
            esc(String(kv)) +
            '</span><small>kg</small></button><span class="x">×</span>' +
            '<button class="gfield fd" data-a="gpOpen" data-k="' +
            key +
            ':r" data-int="1" data-unit="" data-label="Drop set reps" data-ph="' +
            x.reps +
            '"><span class="gv nv">' +
            esc(String(rv)) +
            '</span><span class="rir rr">F</span></button>') +
        '<button class="ck" data-a="iwDropTick" data-i="' +
        i +
        '" data-k="' +
        k +
        '" data-d="' +
        d +
        '" aria-label="' +
        (done ? "Logged drop set" : "Log drop set") +
        '"><span>' +
        ICON.tick +
        "</span></button></div>";
    });
  });
  h += '<button class="iw-add" data-a="addSet" data-i="' + i + '">' + ICON.plus + "Add Set</button>";
  h += "</div>";
  h += '</section><section class="iw-page" aria-label="Strength">' + strengthHtml(s, it, ex) + "</section></div>";
  h +=
    '<div class="iw-dots" id="iwdots">' +
    [0, 1]
      .map(
        k =>
          '<button data-a="iwPg" data-pg="' +
          k +
          '" class="' +
          (k === exercisePart ? "on" : "") +
          '" aria-label="' +
          (k ? "Strength" : "Sets") +
          '"><i></i></button>'
      )
      .join("") +
    "</div>";
  return h;
}
function bindExercisePage() {
  document.body.classList.remove("iwhide");
  flipDirection = 0;
  swipeExercises();
  bindStrengthGlide();
  const p = $("#iwpages");
  if (!p) return;
  p.scrollLeft = exercisePart * p.clientWidth;
  p.onscroll = () => {
    const k = Math.round(p.scrollLeft / p.clientWidth);
    if (k !== exercisePart) {
      exercisePart = k;
      $$("#iwdots [data-pg]").forEach(b => b.classList.toggle("on", +b.dataset.pg === k));
    }
  };
}

// swipe left or right anywhere outside the sets to flip to the next or the last exercise, any time
ACT.iwSkip = () => {
  const s = activeSession();
  if (!s) return;
  closeSheet();
  flipExercise(1);
};

// the bar gets out of the way while you scroll down, and comes back when you scroll up or reach the end
(() => {
  let last = 0;
  document.addEventListener(
    "scroll",
    e => {
      const p = e.target;
      if (!p || p.id !== "page" || !PAGE || PAGE.kind !== "log") return;
      const y = p.scrollTop,
        end = p.scrollHeight - p.clientHeight - y < 6;
      if (end || y < 30 || y < last - 6) document.body.classList.remove("iwhide");
      else if (y > last + 6) document.body.classList.add("iwhide");
      last = y;
    },
    true
  );
})();
ACT.iwPg = el => {
  exercisePart = +el.dataset.pg;
  const p = $("#iwpages");
  if (p) p.scrollTo({ left: p.clientWidth * exercisePart, behavior: "smooth" });
  $$("#iwdots [data-pg]").forEach(b => b.classList.toggle("on", +b.dataset.pg === exercisePart));
};
ACT.iwWhy = el => {
  haptic();
  toast(el.dataset.w);
};

// the workout time with hundredths, like Apple: 00:32.29, and 1:01:05.23 past an hour
const hundredthsClock = ms => {
  const t = Math.max(0, ms),
    cs = Math.floor(t / 10) % 100,
    sec = Math.floor(t / 1000),
    h = Math.floor(sec / 3600),
    m = Math.floor(sec / 60) % 60;
  return (h ? h + ":" + pad2(m) : pad2(m)) + ":" + pad2(sec % 60) + "." + pad2(cs);
};

// the whole exercise page (card, chips, sets and graph) moves as one when you swipe anywhere on it
function workoutHtml() {
  const s = activeSession();
  openExercise = pickOpenExercise(s);
  preloadPictures(s);
  const kind = exerciseKind(s, openExercise),
    C = KIND_COLORS[kind],
    P = pauseOf(s),
    sc = exerciseScore(s);
  let h = '<div class="iw" style="--d1:' + C[0] + ";--d2:" + C[1] + ";--d3:" + C[2] + '">';
  h +=
    '<div class="iw-top"><span class="iw-ring" role="img" aria-label="Training score today ' +
    Math.round(sc * 100) +
    '">' +
    smallRing(44, 8, sc, C) +
    "</span>" +
    '<button class="iw-mn" data-a="iwMenu" aria-label="More">' +
    ICON.menu +
    "</button></div>";
  const dir = flipDirection;
  flipDirection = 0;
  h += '<div class="iw-sw' + (dir ? " in" + (dir > 0 ? "r" : "l") : "") + '" id="iwsw">';
  if (openExercise === s.items.length || openExercise === -1) h += phaseHtml(s, openExercise === -1 ? "w" : "c", kind);
  else h += exerciseHtml(s, openExercise, kind);
  h += "</div>";
  const endP = openExercise >= s.items.length;
  h +=
    '<div class="iw-bar v8' +
    (P.at ? " paused" : "") +
    '" id="iwbar"><button class="iwb" data-a="iwPause" aria-label="' +
    (P.at ? "Resume" : "Pause") +
    '">' +
    (P.at ? ICON.play : ICON.pause) +
    "</button>" +
    '<div class="tm"><span class="clk"><span id="iwclk">' +
    hundredthsClock(elapsed(s)) +
    "</span></span></div>" +
    '<div class="rt"><button class="iwb sx" data-a="' +
    (endP ? "finish" : "iwSkip") +
    '" aria-label="' +
    (endP ? "Finish workout" : "Skip exercise") +
    '">' +
    (endP ? ICON.flag : ICON.skip) +
    "</button>" +
    "</div></div>";
  setTimeout(() => {
    bindExercisePage();
  }, 0);
  return h + "</div>";
}
function swipeExercises() {
  const w = $(".iw");
  if (!w || w.dataset.sw) return;
  w.dataset.sw = "1";
  let x0 = null,
    y0 = 0,
    t0 = 0,
    lx = 0,
    lt = 0,
    v = 0,
    mv = false,
    dead = false;
  const sw = () => $("#iwsw"),
    W = () => innerWidth;
  const edge = dx => {
    const s = activeSession();
    if (!s) return false;
    return (dx > 0 && openExercise <= -1) || (dx < 0 && openExercise >= s.items.length);
  };
  const put = dx => {
    const el = sw();
    if (!el) return;
    const e = edge(dx) ? dx * 0.28 : dx;
    el.style.transition = "none";
    el.style.transform = "translate3d(" + e.toFixed(1) + "px,0,0)";
    el.style.opacity = String(1 - Math.min(0.35, (Math.abs(e) / W()) * 0.6));
  };
  w.addEventListener(
    "touchstart",
    e => {
      const t = e.target;
      x0 = null;
      mv = false;
      dead = false;
      if (e.touches.length > 1 || openSheetName || setPad || t.closest(".iw-chips8,#sch,.iw-bar,#iwfix,input,textarea")) return;
      x0 = lx = e.touches[0].clientX;
      y0 = e.touches[0].clientY;
      t0 = lt = Date.now();
      v = 0;
    },
    { passive: true }
  );
  w.addEventListener(
    "touchmove",
    e => {
      if (x0 == null || dead) return;
      const x = e.touches[0].clientX,
        dx = x - x0,
        dy = e.touches[0].clientY - y0;
      if (!mv) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
          dead = true;
          return;
        }
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15) mv = true;
        else return;
      }
      e.preventDefault();
      const now = Date.now();
      v = (x - lx) / Math.max(1, now - lt);
      lx = x;
      lt = now;
      put(dx);
    },
    { passive: false }
  );
  const end = e => {
    if (x0 == null) return;
    const dx = (e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientX : lx) - x0;
    x0 = null;
    if (!mv) return;
    mv = false;
    const el = sw(),
      go = !edge(dx) && (Math.abs(dx) > W() * 0.22 || (Math.abs(dx) > 30 && Math.abs(v) > 0.45 && Math.sign(v) === Math.sign(dx)));
    if (!el) return;
    if (!go) {
      el.style.transition = "transform .42s cubic-bezier(.32,.72,0,1),opacity .3s";
      el.style.transform = "";
      el.style.opacity = "";
      return;
    }
    haptic();
    el.style.transition = "transform .2s cubic-bezier(.4,0,1,1),opacity .2s";
    el.style.transform = "translate3d(" + (dx < 0 ? -W() : W()) + "px,0,0)";
    el.style.opacity = "0";
    setTimeout(() => flipExercise(dx < 0 ? 1 : -1), 170);
  };
  w.addEventListener("touchend", end, { passive: true });
  w.addEventListener("touchcancel", end, { passive: true });
}
function flipExercise(dir) {
  const s = activeSession();
  if (!s) return;
  const n = Math.max(-1, Math.min(s.items.length, openExercise + dir));
  const el = $("#iwsw");
  if (n === openExercise) {
    if (el) {
      el.style.transition = "transform .35s cubic-bezier(.32,.72,0,1)";
      el.style.transform = "";
      el.style.opacity = "";
    }
    return;
  }
  resumeIfPaused(s);
  exercisePart = 0;
  flipDirection = dir;
  $("#page").scrollTop = 0;
  ACT.goEx({ dataset: { i: String(n) } });
  flipDirection = 0;
}

// the bar and its dots live outside the page, so nothing on the page can move them off the bottom
function moveBarOutside() {
  let f = document.getElementById("iwfix");
  const pg = document.getElementById("page"),
    w = PAGE && PAGE.kind === "log" && pg ? pg.querySelector(".iw") : null;
  if (!w) {
    if (f) f.remove();
    document.body.classList.remove("iwhide");
    return;
  }
  if (!f) {
    f = document.createElement("div");
    f.id = "iwfix";
    document.body.appendChild(f);
  }
  f.setAttribute("style", w.getAttribute("style") || "");
  const bar = pg.querySelector("#iwbar"),
    dots = pg.querySelector("#iwdots");
  if (bar || dots) {
    f.innerHTML = "";
    if (bar) f.appendChild(bar);
    if (dots) f.appendChild(dots);
  }
}

// the big muscle pictures of today's workout load once, up front
let preloadedFor = "";

// Pictures: keep the preloaded ones alive and decoded, so every exercise opens ready
const preloadedPictures = [];
function preloadPictures(s) {
  if (!s || preloadedFor === s.id) return;
  preloadedFor = s.id;
  preloadedPictures.length = 0;
  s.items.forEach(it => {
    const im = new Image();
    im.decoding = "async";
    try {
      im.fetchPriority = "high";
    } catch (_) {}
    im.src = heroPicture(it.ex);
    preloadedPictures.push(im);
    if (im.decode) im.decode().catch(() => {});
  });
}
ACT.goEx = el => {
  closeSetPad(true);
  openExercise = +el.dataset.i;
  haptic();
  $("#page").scrollTop = 0;
  renderPage();
};
const tallThumb = id => thumbFor(id);

// Ticks: any tick or untick plays its own animation, forward or back
const isTicked = r => !!r && (r.classList.contains("iwd") || r.classList.contains("done"));
document.addEventListener(
  "click",
  e => {
    const b = e.target.closest(".ck[data-a]");
    if (!b) return;
    const was = isTicked(b.closest(".iw-row")),
      sel =
        '.ck[data-a="' +
        b.dataset.a +
        '"]' +
        ["i", "k", "d"]
          .filter(x => b.dataset[x] != null)
          .map(x => "[data-" + x + '="' + b.dataset[x] + '"]')
          .join("");
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const nb = document.querySelector(sel);
        if (!nb) return;
        const now = isTicked(nb.closest(".iw-row"));
        if (now === was) return;
        nb.classList.remove("pop", "unpop");
        void nb.offsetWidth;
        nb.classList.add(now ? "pop" : "unpop");
      })
    );
  },
  true
);

// A set ticked: the circle pops and a ring of the day colour ripples out
function popTick(b) {
  if (!b) return;
  b.classList.remove("pop");
  void b.offsetWidth;
  b.classList.add("pop");
}

// open on the warm-up until a set is logged or the warm-up is done
// Which exercise is on screen: -1 warm-up, 0.. the exercises, items.length cool-down. Kept on the phone, so NitFit opens where he was.
function pickOpenExercise(s) {
  if (openExercise != null && OPEN_EXERCISE_KEY != null && OPEN_EXERCISE_KEY !== s.id) openExercise = null;
  if (openExercise == null)
    try {
      const v = localStorage.getItem(openExerciseFor(s));
      if (v != null && +v >= -1 && +v <= s.items.length) openExercise = +v;
    } catch (_) {}
  let i = openExercise;
  if (i == null || i < -1 || i > s.items.length) {
    if (!sessionSets(s.id).length && !phaseIsDone(s, "w")) i = -1;
    else {
      i = s.items.findIndex((_, k) => !exDone(s, k));
      if (i < 0) i = s.items.length;
    }
  }
  OPEN_EXERCISE_KEY = s.id;
  try {
    if (localStorage.getItem(openExerciseFor(s)) !== String(i)) localStorage.setItem(openExerciseFor(s), String(i));
  } catch (_) {}
  return i;
}
ACT.iwGo = el => {
  closeSheet();
  resumeIfPaused(activeSession());
  exercisePart = 0;
  ACT.goEx(el);
};
