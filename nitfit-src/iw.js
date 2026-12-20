// ===== 15.7: the inside of a workout, Apple Fitness style =====
// Muscle card with only the main muscle lit, sets with kg, reps and reps in reserve, drop sets joined
// by a line, a strength page you swipe to, a training score ring, a floating bar at the bottom, and a
// tap-to-load bar and plates for chest exercises. All saving still goes through the same events.
const IWC = { chest: ["#FF7A9A", "#FF2D5A", "#5C1024"], back: ["#A99BFF", "#6A58FF", "#2A2366"], legs: ["#FFC75A", "#FF9500", "#5E3606"] };
const IWI = {
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="5.5" y="4" width="4.6" height="16" rx="1.4"/><rect x="13.9" y="4" width="4.6" height="16" rx="1.4"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.9v14.2c0 .9 1 1.4 1.7.9l10.6-7.1c.6-.4.6-1.4 0-1.8L8.7 4C8 3.5 7 4 7 4.9z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.6l4.4 4.4L19 7.4"/></svg>',
  skip: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 6.2v11.6c0 .8.9 1.3 1.6.8l8.2-5.8c.6-.4.6-1.2 0-1.6L5.6 5.4C4.9 4.9 4 5.4 4 6.2z"/><rect x="16.2" y="5" width="3.6" height="14" rx="1.2"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  resume: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5A7 7 0 1 0 18.75 10.2"/><path d="M9.6 2.4L12.3 5L9.6 7.6"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  drop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v15M6.5 13.5L12 19l5.5-5.5"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 9.5A8 8 0 0118 6.2L20 8M19.5 14.5A8 8 0 016 17.8L4 16"/><path d="M20 3.5V8h-4.5M4 20.5V16h4.5"/></svg>',
  target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 10.8v6" stroke-linecap="round" stroke-width="2.3"/><circle cx="12" cy="7.4" r="1.3" fill="currentColor" stroke="none"/></svg>',
  dup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V7a3 3 0 00-3-3H7a3 3 0 00-3 3v6a3 3 0 003 3h1"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6.5h16M9.5 6.5V4.8c0-.7.5-1.3 1.3-1.3h2.4c.8 0 1.3.6 1.3 1.3v1.7M6.5 6.5l.9 12.6c.1 1 .9 1.9 2 1.9h5.2c1.1 0 1.9-.9 2-1.9l.9-12.6"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.6" cy="6.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="4.6" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="4.6" cy="17.5" r="1.3" fill="currentColor" stroke="none"/></svg>',
  flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 21V4.5M5.5 4.5h11l-2.2 4 2.2 4h-11"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3L5.5 5.5" stroke-linecap="round"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M4.5 7h15M4.5 12h15M4.5 17h15"/></svg>',
  fire: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.6 2.6c.4 2.9-1 4.6-2.5 6.3C8.6 10.6 7 12.4 7 15.1A5 5 0 0012 20a5 5 0 005-5c0-2-1-3.6-2-4.7.1 1.6-.5 2.7-1.5 3.1.6-3.4-.2-7.3-.9-9.8z"/></svg>',
  ss: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14l4-4"/><path d="M8.5 11.5l-2 2a3.5 3.5 0 005 5l2-2M15.5 12.5l2-2a3.5 3.5 0 00-5-5l-2 2"/></svg>',
  mini: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9.5l6 6 6-6"/></svg>'
};
const iwKind = (s, i) => {
  const dk = s.dayKey || "";
  if (dk.startsWith("chest")) return "chest"; if (dk.startsWith("back")) return "back"; if (dk.startsWith("legs")) return "legs";
  const it = s.items[Math.max(0, Math.min(s.items.length - 1, i))], m = it ? tagsOf(it.ex)[0] : "Chest";
  return ["Quads", "Hamstrings", "Glutes", "Calves", "Adductors", "Abductors"].includes(m) ? "legs" : ["Chest", "Biceps", "Triceps", "Abs", "Obliques"].includes(m) ? "chest" : "back";
};
const iwPic = (dk, kind) => { const p = DAYPIC[dk] || DAYPIC[kind === "back" ? "backA" : kind === "legs" ? "legsA" : "chestA"]; return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>"; };
const iwHero = id => FOCUS[id] ? "f1/e-" + id + ".webp" : exThumbSrc(id);
const iwRir = v => v == null ? "" : v <= 0 ? "F" : v >= 6 ? "6+" : String(v);
const iwRirC = v => v == null ? "" : v <= 1 ? "rr" : v <= 4 ? "ry" : "rg";
const iwE1 = (kg, reps) => (kg || 0) * (1 + reps / 30);
function iwRing(sz, w, fr, C) {
  const r = (sz - w) / 2, L = 2 * Math.PI * r, c = sz / 2;
  return '<svg viewBox="0 0 ' + sz + " " + sz + '"><circle cx="' + c + '" cy="' + c + '" r="' + r + '" fill="none" stroke="' + C[2] + '" stroke-width="' + w + '"/>'
    + '<circle class="iw-arc" cx="' + c + '" cy="' + c + '" r="' + r + '" fill="none" stroke="' + C[1] + '" stroke-width="' + w + '" stroke-linecap="round" stroke-dasharray="' + L.toFixed(2) + '" stroke-dashoffset="' + (L * (1 - Math.max(0, Math.min(1, fr)))).toFixed(2) + '" transform="rotate(-90 ' + c + " " + c + ')"/></svg>';
}
function iwScore(s) {
  const plan = s.items.reduce((a, it) => a + (it.n || 0), 0), done = sessionSets(s.id).length;
  return plan ? Math.min(1, done / plan) : 0;
}
let IWPG = 0, IWTAP = { k: null, t: 0 }, IWDIR = 0;
const IWDROP = {};      // planned drop sets not logged yet, by session:item:set

// ----- the screen -----
function vLog() {
  const s = activeSession(); LOGI = pickLogi(s);
  const kind = iwKind(s, LOGI), C = IWC[kind], P = pauseOf(s), sc = iwScore(s);
  let h = '<div class="iw" style="--d1:' + C[0] + ";--d2:" + C[1] + ";--d3:" + C[2] + '">';
  h += '<div class="iw-top"><span class="iw-ring" role="img" aria-label="Training score today ' + Math.round(sc * 100) + '">' + iwRing(44, 8, sc, C) + "</span>"
    + '<button class="iw-mn" data-a="iwMenu" aria-label="More">' + IWI.menu + "</button></div>";
  if (LOGI === s.items.length || LOGI === -1) h += iwPhase(s, LOGI === -1 ? "w" : "c", kind);
  else h += vExPage(s, LOGI, kind);
  const cur = LOGI >= 0 && LOGI < s.items.length ? iwCur(s, LOGI) : null, allDone = LOGI >= 0 && LOGI < s.items.length && exDone(s, LOGI) && !cur;
  const endP = LOGI >= s.items.length;
  h += '<div class="iw-bar v8' + (P.at ? " paused" : "") + '" id="iwbar"><button class="iwb" data-a="iwPause" aria-label="' + (P.at ? "Resume" : "Pause") + '">' + (P.at ? IWI.play : IWI.pause) + "</button>"
    + '<div class="tm"><span class="clk"><span id="clock">' + fmtClock(elapsed(s)) + '</span></span><span class="rst"><small>REST</small><b id="restt">0:00</b></span></div>'
    + '<div class="rt"><button class="iwb sx" data-a="' + (endP ? "finish" : "iwSkip") + '" aria-label="' + (endP ? "Finish workout" : "Skip exercise") + '">' + (endP ? IWI.flag : IWI.skip) + "</button>"
    + '<button class="iwb sk" data-a="restSkip" aria-label="Skip rest">' + IWI.skip + "</button></div></div>";
  setTimeout(() => { paintRest(); iwBind(); }, 0);
  return h + "</div>";
}
// the set to log next: a planned drop after a logged set comes first, then the first set not logged
function iwCur(s, i) {
  const it = s.items[i], R = rowsFor(s, i); if (!R) return null;
  for (let k = 0; k < R.rows.length; k++) { const pl = IWDROP[s.id + ":" + i + ":" + k]; if (R.logged[k] && pl && pl.length) return { k, d: iwDropsLogged(s, i, k).length }; }
  for (let k = 0; k < R.rows.length; k++) if (!R.logged[k]) return { k, d: -1 };
  return null;
}
function iwDropsLogged(s, i, k) {
  const it = s.items[i], w = warmLogged(s, it.ex), out = [];
  Object.keys(w).forEach(x => { const n = +x; if (n >= 100 && Math.floor((n - 100) / 10) === k) out.push(w[x]); });
  return out.sort((a, b) => a.idx - b.idx);
}
// one mark on the number that matters most: beat last time's weight or reps
function iwAst(s, i, R) {
  const h = histFor(s.items[i].ex, s.id), last = h[h.length - 1]; if (!last) return null;
  for (let k = 0; k < R.rows.length; k++) {
    const r = R.rows[k], p = last.sets[k]; if (!p || R.logged[k]) continue;
    if (r.kg != null && p.kg != null && r.kg > p.kg) return { k, f: "kg", why: "More weight than last time (" + fmtKg(p.kg) + " kg). This is the one that matters." };
    if (r.reps != null && r.reps > p.reps && (r.kg == null || r.kg >= (p.kg || 0))) return { k, f: "reps", why: "Beat last time: " + p.reps + " reps" + (p.kg ? " at " + fmtKg(p.kg) + " kg" : "") + ". This is the one that matters." };
  }
  return null;
}
function vExPage(s, i, kind) {
  kind = kind || iwKind(s, i);
  const it = s.items[i], R = rowsFor(s, i); if (!R) return "";
  const ex = R.ex, bw = ex.eq === "bw", lab = ssLabels(s.items)[i], rirOn = setOn("rirTrack"), cur = iwCur(s, i), ast = iwAst(s, i, R);
  if (0) { const L = IWLOAD[it.ex], kind = iwLoadKind(ex); if (L && L.sid === s.id && kind) { const tot = kind === "db" ? L.db : kind === "stack" ? L.st : (L.bar || 0) + iwSum(L.L) + iwSum(L.R);
    if (tot != null) R.rows.forEach((r, k) => { const key = s.id + ":" + i + ":" + k; if (R.logged[k] || (DRAFT[key] && DRAFT[key].kg != null && DRAFT[key].kg !== "")) return; (DRAFT[key] = DRAFT[key] || {}).kg = String(tot); }); } }
  const wk = s.id + ":" + i, warm = !!WARM[wk], wsets = (!bw && R.rows[0] && R.rows[0].kg) ? warmupSets(ex, R.rows[0].kg) : [], wl = warmLogged(s, it.ex);
  let h = '<div class="iw-mc kd-' + kind + (IWDIR ? " in" + (IWDIR > 0 ? "r" : "l") : "") + '"><img src="' + iwHero(it.ex) + '" alt="" loading="eager" decoding="sync" fetchpriority="high" onerror="this.onerror=null;this.src=\'' + exThumbSrc(it.ex) + '\'"><div class="tx">'
    + '<button class="no" data-a="iwList">' + (lab ? "<b>" + lab + "</b>Superset" : (i + 1) + " of " + s.items.length) + "</button>"
    + "<h2>" + esc(ex.n) + '</h2><span class="ps">' + it.n + " set" + (it.n === 1 ? "" : "s") + "</span></div></div>";
  h += '<div class="iw-chips8"><button data-a="infoSheet" data-ex="' + it.ex + '">' + IWI.info + "Info</button>"
    + (wsets.length && i < 3 ? '<button class="' + (warm ? "on" : "") + '" data-a="warm" data-i="' + i + '">' + IWI.fire + "Warm Up</button>" : "")
    + iwChipsMore(s, i, it) + "</div>";
  h += '<div class="iw-pages" id="iwpages"><section class="iw-page" aria-label="Sets"><div class="iw-list">';
  if (warm && wsets.length) h += '<div class="iw-wsep top"><span>Warm-up</span></div>';
  if (warm) wsets.forEach((w, k) => {
    const st = wl[k];
    h += '<div class="iw-row warm' + (st ? " iwd" : "") + (k ? " sep" : "") + '"><span class="no">W</span><span class="fd ro"><span class="nv">' + fmtKg(w[0]) + "</span><small>kg</small></span><span class=\"x\">×</span><span class=\"fd ro\"><span class=\"nv\">" + w[1] + "</span></span>"
      + '<button class="ck" data-a="warmTick" data-i="' + i + '" data-k="' + k + '" data-kg="' + w[0] + '" data-r="' + w[1] + '"><span>' + IWI.check + "</span></button></div>";
  });
  if (warm && wsets.length) h += '<div class="iw-wsep"><span>Work sets</span></div>';
  R.rows.forEach((r, k) => {
    const st = R.logged[k], dk = s.id + ":" + i + ":" + k, dr = DRAFT[dk] || {}, pr = PENDRIR[dk], rirShow = st ? (st.rir != null ? st.rir : r.rir) : (pr !== undefined ? pr : r.rir);
    const isCur = cur && cur.k === k && cur.d < 0, A = f => ast && ast.k === k && ast.f === f ? '<i class="ast" data-a="iwWhy" data-w="' + esc(ast.why) + '">*</i>' : "";
    const kgV = st ? fmtKg(st.kg) : (dr.kg != null && dr.kg !== "" ? dr.kg : (r.kg != null ? fmtKg(r.kg) : "")), kgPh = !(st || (dr.kg != null && dr.kg !== ""));
    const rpV = st ? st.reps + (st.p ? "+" + st.p : "") : (dr.reps != null && dr.reps !== "" ? dr.reps + (dr.p ? "+" + dr.p : "") : String(r.reps != null ? r.reps : r.lo)), rpPh = !(st || (dr.reps != null && dr.reps !== ""));
    h += '<div class="tr iw-row' + (st ? " iwd done" : "") + (isCur ? " cur" : "") + (k ? " sep" : "") + '" data-i="' + i + '" data-k="' + k + '"><span class="no">' + (k + 1) + "</span>"
      + (bw ? '<span class="fd ro"><span class="nv">BW</span></span>' : '<button class="cellb fd' + (kgPh ? " ph" : "") + '" data-a="kpOpen" data-i="' + i + '" data-k="' + k + '" data-f="kg"><span class="nv">' + esc(String(kgV)) + A("kg") + "</span><small>kg</small></button>")
      + '<span class="x">×</span><button class="cellb fd' + (rpPh ? " ph" : "") + '" data-a="kpOpen" data-i="' + i + '" data-k="' + k + '" data-f="reps"><span class="nv">' + esc(String(rpV)) + A("reps") + "</span>"
      + (rirOn && rirShow != null ? '<span class="rir ' + iwRirC(rirShow) + '">' + iwRir(rirShow) + "</span>" : "") + "</button>"
      + '<button class="ck" data-a="tick" data-i="' + i + '" data-k="' + k + '" aria-label="' + (st ? "Logged" : "Log set " + (k + 1)) + '"><span>' + IWI.check + "</span></button></div>";
    { const nt = st ? st.note : dr.note; if (nt) h += '<div class="iw-note" data-a="kpOpen" data-i="' + i + '" data-k="' + k + '" data-f="reps">' + esc(nt) + "</div>"; }
    // drop sets: logged ones, then planned ones
    const dl = iwDropsLogged(s, i, k), pl = IWDROP[dk] || [];
    dl.concat(pl.map(x => Object.assign({ plan: 1 }, x))).forEach((x, d) => {
      const done = !x.plan, on = !done && st && d === dl.length, key = "dr:" + dk + ":" + (d - dl.length);
      const kv = done ? fmtKg(x.kg) : (GV[key + ":kg"] != null && GV[key + ":kg"] !== "" ? GV[key + ":kg"] : fmtKg(x.kg)), rv = done ? x.reps : (GV[key + ":r"] != null && GV[key + ":r"] !== "" ? GV[key + ":r"] : x.reps);
      h += '<div class="iw-row drop' + (done ? " iwd" : "") + (on ? " cur" : "") + '"><span class="lk"></span><span class="dk"></span>'
        + (done ? '<span class="fd ro"><span class="nv">' + kv + '</span><small>kg</small></span><span class="x">×</span><span class="fd ro"><span class="nv">' + rv + '</span><span class="rir rr">F</span></span>'
          : '<button class="gfield fd" data-a="gpOpen" data-k="' + key + ':kg" data-unit="" data-label="Drop set kg" data-step="2.5" data-ph="' + fmtKg(x.kg) + '"><span class="gv nv">' + esc(String(kv)) + '</span><small>kg</small></button><span class="x">×</span>'
          + '<button class="gfield fd" data-a="gpOpen" data-k="' + key + ':r" data-int="1" data-unit="" data-label="Drop set reps" data-ph="' + x.reps + '"><span class="gv nv">' + esc(String(rv)) + '</span><span class="rir rr">F</span></button>')
        + '<button class="ck" data-a="iwDropTick" data-i="' + i + '" data-k="' + k + '" data-d="' + d + '" aria-label="' + (done ? "Logged drop set" : "Log drop set") + '"><span>' + IWI.check + "</span></button></div>";
    });
  });
  h += '<button class="iw-add" data-a="addSet" data-i="' + i + '">' + IWI.plus + "Add Set</button>";
  h += "</div>";
  h += '</section><section class="iw-page" aria-label="Strength">' + iwStrength(s, it, ex) + "</section></div>";
  h += '<div class="iw-dots" id="iwdots">' + [0, 1].map(k => '<button data-a="iwPg" data-pg="' + k + '" class="' + (k === IWPG ? "on" : "") + '" aria-label="' + (k ? "Strength" : "Sets") + '"><i></i></button>').join("") + "</div>";
  return h;
}
function iwBind() {
  document.body.classList.remove("iwhide"); IWDIR = 0; iwSwipe();
  const p = $("#iwpages"); if (!p) return;
  p.scrollLeft = IWPG * p.clientWidth;
  p.onscroll = () => { const k = Math.round(p.scrollLeft / p.clientWidth); if (k !== IWPG) { IWPG = k; $$("#iwdots [data-pg]").forEach(b => b.classList.toggle("on", +b.dataset.pg === k)); } };
}
// swipe left or right anywhere outside the sets to flip to the next or the last exercise, any time
function iwSwipe() {
  const w = $(".iw"); if (!w || w.dataset.sw) return; w.dataset.sw = "1";
  let x0 = null, y0 = 0, mv = false;
  w.addEventListener("touchstart", e => { const t = e.target; if (t.closest("#iwpages,.iw-bar,.iw-dots") || e.touches.length > 1) { x0 = null; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; mv = false; }, { passive: true });
  w.addEventListener("touchmove", e => { if (x0 == null) return; const dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0, c = $(".iw-mc");
    if (!mv && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.1) mv = true;
    if (mv && c) { c.style.transition = "none"; c.style.transform = "translateX(" + dx * 0.9 + "px) rotate(" + (dx / 60).toFixed(2) + "deg)"; c.style.opacity = String(1 - Math.min(.5, Math.abs(dx) / 500)); } }, { passive: true });
  w.addEventListener("touchend", e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0, c = $(".iw-mc"); x0 = null;
    if (mv && Math.abs(dx) > 44) return iwFlip(dx < 0 ? 1 : -1);
    if (c) { c.style.transition = "transform .3s cubic-bezier(.25,.46,.2,1),opacity .3s"; c.style.transform = ""; c.style.opacity = ""; } });
}
function iwFlip(dir) {
  const s = activeSession(); if (!s) return; const n = Math.max(-1, Math.min(s.items.length, LOGI + dir));
  const c = $(".iw-mc"); if (n === LOGI) { if (c) { c.style.transition = "transform .3s"; c.style.transform = ""; c.style.opacity = ""; } return; }
  iwResume(s); IWPG = 0; IWDIR = dir; ACT.goEx({ dataset: { i: String(n) } }); IWDIR = 0;
}
ACT.iwSkip = () => { const s = activeSession(); if (!s) return; closeSheet(); if (REST) stopRest(); iwFlip(1); };
// the bar gets out of the way while you scroll down, and comes back when you scroll up or reach the end
(() => { let last = 0; document.addEventListener("scroll", e => { const p = e.target; if (!p || p.id !== "page" || !PAGE || PAGE.kind !== "log") return;
  const y = p.scrollTop, end = p.scrollHeight - p.clientHeight - y < 6;
  if (end || y < 30 || y < last - 6) document.body.classList.remove("iwhide"); else if (y > last + 6) document.body.classList.add("iwhide");
  last = y; }, true); })();
ACT.iwPg = el => { IWPG = +el.dataset.pg; const p = $("#iwpages"); if (p) p.scrollTo({ left: p.clientWidth * IWPG, behavior: "smooth" }); $$("#iwdots [data-pg]").forEach(b => b.classList.toggle("on", +b.dataset.pg === IWPG)); };
ACT.iwWhy = el => { haptic(); toast(el.dataset.w); };

// ----- strength page: best set of each workout, as an estimated max -----
function iwStrength(s, it, ex) {
  let H = histFor(it.ex, s.id).slice(-8), demo = false;
  if (H.length < 2 && ex.eq !== "bw" && /Chest/.test(tagsOf(it.ex)[0] || "")) { H = iwSample(s, it, ex); demo = true; }
  if (ex.eq === "bw" || H.length < 2) return '<div class="iw-card"><span class="ct">Strength</span><span class="cs">Best set each workout</span><p class="iw-empty">' + (H.length ? "One workout so far. Your line starts after the next one." : "Your strength line starts after this workout.") + "</p></div>";
  const best = x => x.sets.reduce((a, b) => iwE1(b.kg, b.reps) > iwE1(a.kg, a.reps) ? b : a);
  const STR = H.map(x => Math.round(iwE1(best(x).kg, best(x).reps) * 2) / 2), DT = H.map(x => { const d = new Date(x.d + "T12:00:00"); return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }); });
  const avg = STR.reduce((a, b) => a + b) / STR.length;
  let h = '<div class="iw-card"><span class="ct">Strength' + (demo ? '<em class="iw-demo">Sample</em>' : "") + '</span><span class="cs">Best set each workout</span><div class="scs"><div><span><i></i>Last time</span><b class="pk">' + fmtKg(STR[STR.length - 1]) + '<small>kg</small></b></div><div><span><i class="g"></i>Average</span><b>' + fmtKg(Math.round(avg * 10) / 10) + "<small>kg</small></b></div></div>" + iwChart(STR, DT) + "</div>";
  h += '<div class="iw-tiles">' + H.slice(-3).reverse().map((x, k) => { const b = best(x); return '<div class="tile' + (k ? "" : " now") + '"><div class="d">' + DT[DT.length - 1 - k] + '</div><div class="w">' + fmtKg(b.kg) + "<small> × " + b.reps + '</small></div><div class="pp">' + x.sets.map(y => '<i class="' + (y === b ? "b" : "") + '"></i>').join("") + "</div></div>"; }).join("") + "</div>";
  return h;
}
// made-up history so the strength page can be seen before real workouts exist; never saved
function iwSample(s, it, ex) {
  const R = rowsFor(s, s.items.indexOf(it)), top = (R && R.rows[0] && R.rows[0].kg) || 20, st = ex.step || 2.5, out = [], d0 = new Date();
  const steps = [-4, -3.5, -3, -3, -2, -1.5, -1, 0].map(x => x / 2);
  steps.forEach((k, q) => { const dt = new Date(d0); dt.setDate(d0.getDate() - (8 - q) * 7);
    const kg = Math.max(st, Math.round((top + k * st * 0.6) / st) * st), reps = [8, 9, 8, 9, 8, 10, 9, 9][q];
    out.push({ d: dt.toISOString().slice(0, 10), sets: [{ kg, reps }, { kg, reps: reps - 1 }, { kg, reps: reps - 2 }] }); });
  return out;
}
function iwChart(STR, DT) {
  const W = 330, T = 10, B = 150, Lx = 6, Rx = W - 6, mn = Math.min(...STR) - 2, mx = Math.max(...STR) + 2, n = STR.length;
  const X = k => Lx + k * (Rx - Lx) / (n - 1), Y = v => T + (1 - (v - mn) / (mx - mn)) * (B - T), P = STR.map((v, k) => [X(k), Y(v)]);
  let d = "M" + P[0][0].toFixed(1) + " " + P[0][1].toFixed(1);
  for (let k = 0; k < n - 1; k++) { const a = P[k - 1] || P[k], b = P[k], c = P[k + 1], e = P[k + 2] || c; d += " C" + (b[0] + (c[0] - a[0]) / 6).toFixed(1) + " " + (b[1] + (c[1] - a[1]) / 6).toFixed(1) + " " + (c[0] - (e[0] - b[0]) / 6).toFixed(1) + " " + (c[1] - (e[1] - b[1]) / 6).toFixed(1) + " " + c[0].toFixed(1) + " " + c[1].toFixed(1); }
  const xm = (n - 1) / 2, ym = STR.reduce((a, b) => a + b) / n, den = STR.reduce((a, v, k) => a + (k - xm) ** 2, 0), sl = den ? STR.reduce((a, v, k) => a + (k - xm) * (v - ym), 0) / den : 0, mid = Math.round(xm);
  let ticks = ""; for (let k = 0; k < n; k++) ticks += '<line x1="' + X(k) + '" x2="' + X(k) + '" y1="' + (B + 4) + '" y2="' + (B + 10) + '" stroke="rgba(235,235,245,' + (k === 0 || k === n - 1 || k === mid ? ".45" : ".22") + ')" stroke-width="1.6" stroke-linecap="round"/>';
  return '<svg viewBox="0 0 ' + W + " " + (B + 30) + '" width="100%" style="margin-top:10px;overflow:visible"><path d="' + d + " L" + Rx + " " + B + " L" + Lx + " " + B + ' Z" fill="#FF6482" fill-opacity=".14"/>'
    + '<path d="M' + Lx + " " + Y(ym - sl * xm).toFixed(1) + " L" + Rx + " " + Y(ym + sl * xm).toFixed(1) + '" stroke="rgba(235,235,245,.42)" stroke-width="2" stroke-linecap="round"/>'
    + '<path d="' + d + '" fill="none" stroke="#FF6482" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="' + P[n - 1][0] + '" cy="' + P[n - 1][1] + '" r="5" fill="#FF6482" stroke="#1C1C1E" stroke-width="2.5"/>' + ticks
    + '<text x="' + (Lx - 2) + '" y="' + (B + 26) + '" class="sct">' + DT[0] + '</text><text x="' + X(mid) + '" y="' + (B + 26) + '" class="sct" text-anchor="middle">' + DT[mid] + '</text><text x="' + (Rx + 2) + '" y="' + (B + 26) + '" class="sct" text-anchor="end">' + DT[n - 1] + "</text></svg>";
}

// ----- logging from the bar, drop sets, moving on -----
ACT.iwLog = () => {
  const s = activeSession(); if (!s || LOGI < 0 || LOGI >= s.items.length) return; const c = iwCur(s, LOGI);
  if (!c) return ACT.iwNext();
  if (c.d >= 0) return ACT.iwDropTick({ dataset: { i: String(LOGI), k: String(c.k), d: String(c.d) } });
  ACT.tick({ dataset: { i: String(LOGI), k: String(c.k) }, closest: () => null });
};
function iwResume(s) { const P = pauseOf(s); if (!P.at) return; P.total = (P.total || 0) + Date.now() - P.at; P.at = null; try { localStorage.setItem(pauseKey(s), JSON.stringify(P)); } catch (_) {} }
ACT.iwNext = () => {
  const s = activeSession(); if (!s) return; closeSheet(); iwResume(s);
  let n = -1; for (let j = LOGI + 1; j < s.items.length; j++) if (!exDone(s, j)) { n = j; break; }
  if (n < 0) for (let j = 0; j < s.items.length; j++) if (!exDone(s, j)) { n = j; break; }
  IWPG = 0; ACT.goEx({ dataset: { i: String(n < 0 ? s.items.length : n) } });
};
ACT.iwFixNext = () => { IWPG = 0; ACT.goEx({ dataset: { i: "0" } }); };
function iwAddDrop(s, i, k) {
  const it = s.items[i], R = rowsFor(s, i), ex = R.ex, key = s.id + ":" + i + ":" + k, pl = (IWDROP[key] = IWDROP[key] || []), dl = iwDropsLogged(s, i, k);
  const st = R.logged[k], D = DRAFT[key] || {}, prev = pl.length ? pl[pl.length - 1] : dl.length ? dl[dl.length - 1] : { kg: st ? st.kg : (numIn(D.kg) != null ? numIn(D.kg) : R.rows[k].kg), reps: st ? st.reps : R.rows[k].reps };
  if (!prev.kg) return toast("Type the weight first");
  const step = ex.step || 2.5;
  pl.push({ kg: Math.max(step, Math.round(prev.kg * 0.8 / step) * step), reps: prev.reps || R.rows[k].lo });
  if (st && REST) stopRest();
  haptic(); renderPage(true); toast("Drop set added. Go straight away.");
}
ACT.iwDropTick = el => {
  const s = activeSession(); if (!s) return; if (GP) gpClose();
  const i = +el.dataset.i, k = +el.dataset.k, d = +el.dataset.d, it = s.items[i], dk = s.id + ":" + i + ":" + k, dl = iwDropsLogged(s, i, k);
  if (d < dl.length) { addEvent("entity.deleted", { ref: dl[d].id }); rebuild(); haptic(); renderPage(true); return; }
  const R = rowsFor(s, i); if (!R.logged[k]) return toast("Log set " + (k + 1) + " first, then the drop");
  const pl = IWDROP[dk] || [], j = d - dl.length, x = pl[j]; if (!x) return;
  const key = "dr:" + dk + ":" + j, kg = numIn(GV[key + ":kg"]) != null ? numIn(GV[key + ":kg"]) : x.kg, reps = numIn(GV[key + ":r"]) != null ? Math.round(numIn(GV[key + ":r"])) : x.reps;
  if (!reps) return toast("Type your reps");
  // drop sets are saved like warm-up sets (their own numbers, kept out of scores and history for now)
  addEvent("set.logged", { sessionId: s.id, exId: it.ex, idx: 100 + k * 10 + dl.length, kg, reps, rir: 0, w: true, note: "drop" });
  pl.splice(j, 1); delete GV[key + ":kg"]; delete GV[key + ":r"];
  // the planned drops after this one shift up a slot
  pl.forEach((p, q) => { const a = "dr:" + dk + ":" + (q + j + 1), b = "dr:" + dk + ":" + (q + j); ["kg", "r"].forEach(f => { if (GV[a + ":" + f] != null) { GV[b + ":" + f] = GV[a + ":" + f]; delete GV[a + ":" + f]; } }); });
  rebuild(); haptic();
  if (!pl.length && setOn("restOn")) startRest(it.rest || R.ex.rest || 90);
  renderPage(true);
};
// double tap a set (not its tick) = a drop set after it
document.addEventListener("click", e => {
  if (!PAGE || PAGE.kind !== "log") return;
  const row = e.target.closest(".iw-row.tr"); if (!row || e.target.closest(".ck,.ast")) { IWTAP = { k: null, t: 0 }; return; }
  const key = row.dataset.i + ":" + row.dataset.k, now = Date.now();
  if (IWTAP.k === key && now - IWTAP.t < 330) {
    e.stopPropagation(); e.preventDefault(); IWTAP = { k: null, t: 0 };
    if (KP) kpClose(true); if (GP) gpClose();
    iwAddDrop(activeSession(), +row.dataset.i, +row.dataset.k); return;
  }
  IWTAP = { k: key, t: now };
}, true);

// ----- the pause sheet, the score, the list of exercises -----
ACT.iwPause = () => {
  const s = activeSession(); if (!s) return; const P = pauseOf(s);
  if (P.at) return ACT.pauseToggle();
  P.at = Date.now(); try { localStorage.setItem(pauseKey(s), JSON.stringify(P)); } catch (_) {}
  haptic(); renderPage(true); iwPauseSheet();
};
function iwPauseSheet() {
  const s = activeSession(), i = LOGI, inEx = i >= 0 && i < s.items.length, d = ' data-i="' + i + '"';
  let h = '<div class="iw-srow"><button class="iwb y" data-a="pauseToggle" aria-label="Resume">' + IWI.resume + '</button><div class="tm" id="mclock">Paused</div><span></span></div>';
  h += '<button class="iw-sb red" data-a="finish">' + IWI.flag + "End Workout</button>";
  if (inEx) h += '<div class="iw-half"><button class="iw-sb" data-a="iwDropMenu">' + IWI.drop + 'Drop Set</button><button class="iw-sb" data-a="ssPick"' + d + ">" + IWI.ss + "Superset</button></div>";
  h += '<div class="iw-half">' + (inEx ? '<button class="iw-sb red2" data-a="removeEx"' + d + ">" + IWI.trash + "Remove</button>" : "") + '<button class="iw-sb" data-a="iwSettings">' + IWI.gear + "Settings</button></div>";
  openSheet("", "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + h + "</div>", { ios: true, name: "iwpause" });
}
// the three-line menu: everything else
ACT.iwMenu = () => {
  const s = activeSession(); if (!s) return; const i = LOGI, inEx = i >= 0 && i < s.items.length, d = ' data-i="' + i + '"';
  const row = (ic, t, a, x, c) => '<button class="iw-mr' + (c ? " " + c : "") + '" data-a="' + a + '"' + (x || "") + ">" + ic + "<b>" + t + "</b></button>";
  let h = '<div class="iw-mg">' + row(IWI.list, "All Exercises", "iwList") + row(IWI.plus, "Add Exercise", "addEx")
    + (inEx ? row(IWI.swap, "Swap Exercise", "swapEx", d) + row(IWI.skip, "Skip Exercise", "iwSkip") : "") + "</div>";
  openSheet("", "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + h + "</div>", { ios: true, name: "iwmenu" });
};
const iwVars = s => { const C = IWC[iwKind(s, LOGI)]; return "--d1:" + C[0] + ";--d2:" + C[1] + ";--d3:" + C[2]; };
// settings, in the same Apple style as the rest of the workout
const IWSET = [["restOn", "Rest Timer", "Counts down after every set", true], ["rirTrack", "Reps in Reserve", "Show the colour badge on each set", true],
  ["ssScroll", "Superset Auto-Scroll", "Go to the paired exercise after each set", true], ["autoNext", "Auto Next", "Move on when every set is done", true],
  ["keepAlive", "Keep Screen On", "During a workout", true]];
ACT.iwSettings = () => {
  const s = activeSession(), vol = S.settings.vol == null ? 0.6 : S.settings.vol;
  let h = '<div class="iw-mg">' + IWSET.map(r => { const on = setOn(r[0], r[3]); return '<button class="iw-mr sw8" data-a="iwSetTog" data-k="' + r[0] + '" data-def="' + (r[3] ? 1 : 0) + '"><span class="m"><b>' + r[1] + "</b><span>" + r[2] + '</span></span><i class="tg8' + (on ? " on" : "") + '"><i></i></i></button>'; }).join("") + "</div>";
  h += '<div class="iw-seg">' + [["0", "Off"], ["0.35", "Soft"], ["0.6", "Normal"], ["1", "Loud"]].map(([v, n]) => '<button class="' + (Math.abs(vol - +v) < 0.01 ? "on" : "") + '" data-a="iwSetVol" data-v="' + v + '">' + n + "</button>").join("") + '</div><p class="iw-cap">Rest chime</p>';
  openSheet("Settings", "", '<div class="iw-sheet iw8" style="' + (s ? iwVars(s) : "") + '">' + h + "</div>", { ios: true, name: "iwset" });
};
ACT.iwSetTog = el => { const k = el.dataset.k, cur = setOn(k, el.dataset.def === "1"); addEvent("settings.upserted", { [k]: !cur }); haptic(); if (k === "keepAlive" && cur) wakeOff(); ACT.iwSettings(); };
ACT.iwSetVol = el => { addEvent("settings.upserted", { vol: +el.dataset.v }); if (+el.dataset.v) beep(); ACT.iwSettings(); };
ACT.iwPauseLog = () => { iwResume(activeSession()); closeSheet(); ACT.iwLog(); };
ACT.iwDropMenu = () => {
  const s = activeSession(), i = LOGI, R = rowsFor(s, i); closeSheet(); iwResume(s);
  let k = -1; for (let q = R.rows.length - 1; q >= 0; q--) if (R.logged[q]) { k = q; break; }
  if (k < 0) k = (iwCur(s, i) || { k: 0 }).k;
  iwAddDrop(s, i, k);
};
ACT.iwScoreSheet = () => {
  const s = activeSession(); if (!s) return; const C = IWC[iwKind(s, LOGI)], sc = iwScore(s), sets = sessionSets(s.id), vol = sets.reduce((a, x) => a + (x.kg || 0) * x.reps, 0);
  openSheet("Training score today", "", '<div class="iw-sheet"><div class="iw-big">' + iwRing(190, 22, sc, C) + '<div class="v"><div><b>' + Math.round(sc * 100) + '</b><span>of 100</span></div></div></div>'
    + '<div class="iw-three"><div><b>' + sets.length + '</b><span>Sets</span></div><div><b>' + Math.round(vol).toLocaleString() + '</b><span>kg lifted</span></div><div><b>' + Math.round(elapsed(s) / 60000) + '</b><span>Minutes</span></div></div>'
    + '<p class="iw-foot">Goes up with every set you log today. It feeds the training score on your dashboard.</p></div>', { ios: true, name: "iwscore" });
};
ACT.iwHow = () => { const s = activeSession(); if (!s) return; const it = s.items[Math.max(0, Math.min(s.items.length - 1, LOGI))]; if (it) ACT.infoSheet({ dataset: { ex: it.ex } }); };
ACT.iwList = () => {
  const s = activeSession(); if (!s) return; const lab = ssLabels(s.items), fixAll = fixDone(s, "f", BACK_FIX.length).every(Boolean);
  const row = (i, img, name, sub, on, done) => '<button class="iw-lr' + (on ? " on" : "") + '" data-a="iwGo" data-i="' + i + '">' + img + '<span class="m"><b>' + esc(name) + "</b><span>" + sub + "</span></span>" + (done ? '<span class="okc">' + IWI.check + "</span>" : "") + "</button>";
  let h = row(-1, '<span class="iw-lt w">' + IWI.fire + "</span>", "Warm-up", IWPH.w.sub, LOGI === -1, iwPhDone(s, "w"));
  s.items.forEach((it, i) => { const n = Object.keys(loggedByIdx(s, it.ex)).length; h += row(i, '<img class="iw-lt" alt="" src="' + iwHero(it.ex) + '">', (getEx(it.ex) || {}).n || it.ex, (lab[i] ? lab[i] + " · " : "") + n + " of " + it.n + " sets", LOGI === i, exDone(s, i)); });
  h += row(s.items.length, '<span class="iw-lt w">' + IWI.flag + "</span>", "Cool-down", IWPH.c.sub, LOGI === s.items.length, iwPhDone(s, "c"));
  openSheet("Exercises", s.name || "", '<div class="iw-sheet">' + h + '<button class="iw-sb" data-a="addEx" style="margin-top:10px">' + IWI.plus + "Add Exercise</button></div>", { ios: true, tall: true, name: "iwlist" });
};
ACT.iwGo = el => { closeSheet(); iwResume(activeSession()); IWPG = 0; ACT.goEx(el); };

// ----- rest and clock in the floating bar -----
function paintRest() {
  const bar = $("#iwbar"), t = $("#restt");
  if (!REST) { if (bar) bar.classList.remove("rest", "go"); return; }
  const left = REST.end - Date.now();
  if (left <= 0 && !REST.rang) { REST.rang = true; beep(); haptic(); setTimeout(() => { if (REST && REST.rang) { stopRest(); toast("Rest done. Next set."); } }, 5000); }
  if (bar) { bar.classList.add("rest"); bar.classList.toggle("go", !!REST.rang); }
  if (t) t.textContent = REST.rang ? "Go" : restLeft();
  if (SHEET === "rest") { const x = $("#restBig"); if (x) x.textContent = REST.rang ? "0:00" : restLeft(); }
}
// keypad typing shows in the number only, so "kg" and the reps-in-reserve badge stay put
function kpShow() {
  const cell = $('.tr[data-i="' + KP.i + '"][data-k="' + KP.k + '"] .cellb[data-f="' + (KP.f === "kg" ? "kg" : "reps") + '"]'); if (!cell) return;
  const t = $(".nv", cell) || cell, c = kpCtx(), D = DRAFT[kpKey()] || {};
  $$(".cellb.act").forEach(x => x.classList.remove("act"));
  if (!KP.typed && KP.f !== "p") { t.textContent = kpCur(); cell.classList.add("ph", "act"); return; }
  if (KP.f === "kg") { t.textContent = KP.buf; cell.classList.remove("ph"); }
  else { const full = KP.f === "reps" ? (KP.typed ? KP.buf : "") : (c.st ? c.st.reps : (D.reps || (c.r.reps != null ? c.r.reps : c.r.lo))), pp = KP.f === "p" ? (KP.typed ? KP.buf : "") : (c.st ? c.st.p : D.p); t.innerHTML = esc(String(full)) + (KP.f === "p" || +pp ? '<em class="pp">+' + esc(String(pp || "")) + "</em>" : ""); cell.classList.remove("ph"); }
  cell.classList.add("act");
}

// ----- tap-to-load: bar and plates, or a pair of dumbbells (chest exercises for now) -----
const IWLOAD = (() => { try { return JSON.parse(localStorage.getItem("nitfit:load") || "{}"); } catch (_) { return {}; } })();
const iwLoadSave = () => { try { localStorage.setItem("nitfit:load", JSON.stringify(IWLOAD)); } catch (_) {} };
const IWPLATES = [25, 20, 15, 10, 5, 2.5, 1.25];
const IWPRESS = ["mach_inc_press", "mach_chest_press"];
function iwLoadKind(ex) {
  if (tagsOf(ex.id)[0] !== "Chest") return null;
  if (ex.eq === "db") return "db";
  if (ex.eq === "bb" || ex.eq === "smith") return ex.eq;
  if (ex.eq === "plate" || IWPRESS.includes(ex.id)) return "machine";
  if (ex.eq === "machine" || ex.eq === "cable") return "stack";
  return null;
}
const iwSum = a => (a || []).reduce((x, y) => x + y, 0);
function iwPlateSvg(list, side, lit) {
  // plates from the inside out; height by weight
  const Hh = { 25: 92, 20: 92, 15: 80, 10: 68, 5: 50, 2.5: 40, 1.25: 32 }, Ww = { 25: 13, 20: 12, 15: 11, 10: 10, 5: 8, 2.5: 7, 1.25: 6 };
  let x = 5, out = "";
  list.forEach((p, q) => { const h = Hh[p] || 40, w = Ww[p] || 8, px = side < 0 ? -x - w : x; out += '<rect class="pt' + (lit ? " on" : "") + '" style="--o:' + (0.55 + 0.45 * (h / 92)).toFixed(2) + '" x="' + px + '" y="' + (-h / 2) + '" width="' + w + '" height="' + h + '" rx="2.6"/>'; x += w + 1.6; });
  return out;
}
function iwLoader(s, i, ex) {
  const kind = iwLoadKind(ex); if (!kind) return "";
  const L = IWLOAD[ex.id] || {}, lit = L.bar != null && L.sid === s.id;
  if (kind === "db") {
    const w = L.db; const on = w != null && L.sid === s.id;
    const c = on ? " on" : "", bell = x => '<g transform="translate(' + x + ',46)"><rect class="hd' + c + '" x="-26" y="-3.5" width="52" height="7" rx="3.5"/>'
      + [-1, 1].map(sd => '<rect class="pt' + c + '" style="--o:1" x="' + (sd < 0 ? -40 : 26) + '" y="-21" width="14" height="42" rx="4"/><rect class="pt' + c + '" style="--o:.8" x="' + (sd < 0 ? -50 : 41) + '" y="-15" width="9" height="30" rx="3.5"/><rect class="col' + c + '" x="' + (sd < 0 ? -28 : 24) + '" y="-8" width="4" height="16" rx="1.5"/>').join("") + "</g>";
    return '<div class="iw-load' + (on ? " lit" : "") + '"><button class="iw-eq" data-a="iwDb" aria-label="Set the dumbbell weight"><svg viewBox="0 0 320 92">' + bell(92) + bell(228) + "</svg></button>"
      + '<div class="iw-tot">' + (on ? '<b>' + fmtKg(w) + '<small> kg each hand</small></b><span>' + fmtKg(w * 2) + " kg in total</span>" : "<b class=\"q\">Tap the dumbbells</b><span>Pick the weight you grabbed</span>") + "</div></div>";
  }
  if (kind === "stack") {
    const w = L.st, on = w != null && L.sid === s.id, N = 12, top = ex.eq === "cable" ? 60 : 120, n = on ? Math.max(1, Math.min(N, Math.round(w / top * N))) : 0;
    let pl = ""; for (let q = 0; q < N; q++) pl += '<rect class="pt' + (q < n ? " on" : "") + '" style="--o:1" x="116" y="' + (14 + q * 8.6) + '" width="88" height="6.8" rx="2.2"/>';
    const svg = '<svg viewBox="0 0 320 130"><rect class="fr" x="100" y="4" width="7" height="122" rx="3"/><rect class="fr" x="213" y="4" width="7" height="122" rx="3"/><rect class="fr" x="96" y="2" width="128" height="7" rx="3.5"/>'
      + '<rect class="col' + (on ? " on" : "") + '" x="158" y="9" width="4" height="' + (on ? 8 + n * 8.6 : 112) + '" rx="2"/>' + pl
      + (on ? '<rect class="hd on" x="204" y="' + (11 + (n - 1) * 8.6 + 3.4) + '" width="26" height="6" rx="3"/>' : "") + "</svg>";
    return '<div class="iw-load' + (on ? " lit" : "") + '"><button class="iw-eq" data-a="iwStack" aria-label="Set the weight on the stack">' + svg + "</button>"
      + '<div class="iw-tot">' + (on ? "<b>" + fmtKg(w) + '<small> kg</small></b><span>On the stack</span>' : '<b class="q">Tap the stack</b><span>Pick where you put the pin</span>') + "</div></div>";
  }
  const Lp = L.L || [], Rp = L.R || [], bar = L.bar || 0, tot = bar + iwSum(Lp) + iwSum(Rp);
  // the picture: a bar with two sleeves; a Smith bar sits in its rails; a plate machine has its frame in the middle
  let mid = "";
  if (kind === "smith") mid = '<rect class="fr" x="70" y="6" width="7" height="118" rx="3"/><rect class="fr" x="243" y="6" width="7" height="118" rx="3"/>';
  if (kind === "machine") mid = '<rect class="fr" x="96" y="114" width="128" height="10" rx="5"/><rect class="fr" x="118" y="18" width="8" height="100" rx="4"/><rect class="fr" x="194" y="18" width="8" height="100" rx="4"/>'
    + '<rect class="fr2" x="136" y="26" width="48" height="66" rx="12"/><rect class="fr2" x="130" y="95" width="60" height="13" rx="6.5"/>'
    + '<path class="arm' + (lit ? " on" : "") + '" d="M122 24 L78 58 M198 24 L242 58" stroke-width="9" stroke-linecap="round" fill="none"/>'
    + '<path class="arm' + (lit ? " on" : "") + '" d="M100 41 L112 64 M220 41 L208 64" stroke-width="6" stroke-linecap="round" fill="none"/>';
  const svg = '<svg viewBox="0 0 320 130">' + mid
    + (kind === "machine" ? "" : '<rect class="bar' + (lit ? " on" : "") + '" x="52" y="61" width="216" height="8" rx="4"/>')
    + '<g transform="translate(' + (kind === "machine" ? 80 : 48) + ',' + (kind === "machine" ? 62 : 65) + ')"><rect class="sl' + (lit ? " on" : "") + '" x="-44" y="-5" width="44" height="10" rx="4"/><rect class="col' + (lit ? " on" : "") + '" x="-2" y="-13" width="6" height="26" rx="2"/>' + iwPlateSvg(Lp, -1, lit) + "</g>"
    + '<g transform="translate(' + (kind === "machine" ? 240 : 272) + ',' + (kind === "machine" ? 62 : 65) + ')"><rect class="sl' + (lit ? " on" : "") + '" x="0" y="-5" width="44" height="10" rx="4"/><rect class="col' + (lit ? " on" : "") + '" x="-4" y="-13" width="6" height="26" rx="2"/>' + iwPlateSvg(Rp, 1, lit) + "</g></svg>";
  return '<div class="iw-load' + (lit ? " lit" : "") + '"><div class="iw-eq">' + svg
    + '<button class="hit l" data-a="iwSide" data-s="L" aria-label="Load the left side"></button><button class="hit m" data-a="iwBar" aria-label="Set the ' + (kind === "machine" ? "machine" : "bar") + ' weight"></button><button class="hit r" data-a="iwSide" data-s="R" aria-label="Load the right side"></button></div>'
    + '<div class="iw-tot">' + (lit ? "<b>" + fmtKg(tot) + '<small> kg</small></b><span>' + (kind === "machine" ? "Machine " : "Bar ") + fmtKg(bar) + " kg + plates " + fmtKg(iwSum(Lp) + iwSum(Rp)) + " kg" + (iwSum(Lp) !== iwSum(Rp) ? " · sides differ" : "") + "</span>"
      : '<b class="q">Tap the ' + (kind === "machine" ? "machine" : "bar") + "</b><span>Then tap each side to load plates</span>") + "</div></div>";
}
function iwApplyLoad(total) {
  const s = activeSession(); if (!s || LOGI < 0 || LOGI >= s.items.length) return;
  const i = LOGI, R = rowsFor(s, i); let first = null;
  R.rows.forEach((r, k) => { if (R.logged[k]) return; const key = s.id + ":" + i + ":" + k, D = (DRAFT[key] = DRAFT[key] || {}); D.kg = String(total); D.prop = false; if (first == null) first = k; });
}
ACT.iwBar = () => {
  const s = activeSession(), ex = getEx(s.items[LOGI].ex), kind = iwLoadKind(ex), L = IWLOAD[ex.id] || {};
  const opts = kind === "machine" ? [0, 5, 10, 15, 20, 25, 30] : kind === "smith" ? [0, 5, 7.5, 10, 15, 20] : [10, 15, 20];
  openSheet(kind === "machine" ? "How much does the machine weigh?" : "How much does the bar weigh?", kind === "machine" ? "With no plates on. Pick 0 if you only count plates." : "Most gym bars are 20 kg", '<div class="iw-sheet"><div class="iw-chips">' + opts.map(v => '<button class="' + (L.bar === v ? "on" : "") + '" data-a="iwBarSet" data-v="' + v + '"><b>' + fmtKg(v) + "</b><small>kg</small></button>").join("") + "</div></div>", { ios: true, name: "iwbar" });
};
ACT.iwBarSet = el => {
  const s = activeSession(), ex = getEx(s.items[LOGI].ex), L = (IWLOAD[ex.id] = IWLOAD[ex.id] || { L: [], R: [] });
  L.bar = +el.dataset.v; L.sid = s.id; iwLoadSave(); haptic(); closeSheet(); iwApplyLoad(L.bar + iwSum(L.L) + iwSum(L.R)); renderPage(true);
};
ACT.iwSide = el => {
  const s = activeSession(), ex = getEx(s.items[LOGI].ex), L = IWLOAD[ex.id] || {}, side = el.dataset.s;
  if (L.bar == null || L.sid !== s.id) return ACT.iwBar();
  const list = L[side] || [];
  openSheet(side === "L" ? "Left side" : "Right side", list.length ? "On it: " + list.map(fmtKg).join(" + ") + " kg" : "Tap a plate to put it on",
    '<div class="iw-sheet"><div class="iw-chips plt">' + IWPLATES.map(v => '<button data-a="iwPlate" data-s="' + side + '" data-v="' + v + '"><b>' + fmtKg(v) + "</b><small>kg</small></button>").join("") + "</div>"
    + '<div class="iw-half"><button class="iw-sb" data-a="iwPlate" data-s="' + side + '" data-v="undo">Take one off</button><button class="iw-sb" data-a="iwPlate" data-s="' + side + '" data-v="same">Same as other side</button></div>'
    + '<button class="iw-sb wt" data-a="closeSheet">Done</button></div>', { ios: true, name: "iwside" });
  iwShowLoad();
};
function iwShowLoad() {
  document.body.classList.add("iwlift");
  requestAnimationFrame(() => { const l = $(".iw-load"), pg = $("#page"), sh = $("#sheet .sbody"); if (!l || !pg) return;
    const top = l.getBoundingClientRect().top, room = window.innerHeight - ($("#sheet").offsetHeight || 380) - l.offsetHeight - 8;
    pg.scrollTo({ top: pg.scrollTop + top - Math.max(8, room), behavior: "smooth" }); });
}
ACT.iwPlate = el => {
  const s = activeSession(), ex = getEx(s.items[LOGI].ex), L = (IWLOAD[ex.id] = IWLOAD[ex.id] || { L: [], R: [] }), side = el.dataset.s, o = side === "L" ? "R" : "L", v = el.dataset.v;
  L[side] = L[side] || []; L[o] = L[o] || [];
  L.sid = s.id; if (v === "undo") L[side].pop(); else if (v === "same") L[side] = L[o].slice(); else if (L[side].length < 8) L[side].push(+v);
  iwLoadSave(); haptic(); iwApplyLoad((L.bar || 0) + iwSum(L.L) + iwSum(L.R)); renderPage(true);
  if (v === "same") closeSheet(); else ACT.iwSide({ dataset: { s: side } });
};
ACT.iwStack = () => {
  const s = activeSession(), ex = getEx(s.items[LOGI].ex), L = IWLOAD[ex.id] || {}, opts = [], st = ex.eq === "cable" ? 2.5 : 5, top = ex.eq === "cable" ? 60 : 120;
  for (let v = st; v <= top; v += st) opts.push(v);
  openSheet("Weight on the stack", "Where you put the pin", '<div class="iw-sheet"><div class="iw-chips db">' + opts.map(v => '<button class="' + (L.st === v ? "on" : "") + '" data-a="iwStackSet" data-v="' + v + '"><b>' + fmtKg(v) + "</b></button>").join("") + "</div></div>", { ios: true, name: "iwdb" });
};
ACT.iwStackSet = el => {
  const s = activeSession(), ex = getEx(s.items[LOGI].ex), L = (IWLOAD[ex.id] = IWLOAD[ex.id] || {});
  L.st = +el.dataset.v; L.sid = s.id; iwLoadSave(); haptic(); closeSheet(); iwApplyLoad(L.st); renderPage(true);
};
ACT.iwDb = () => {
  const s = activeSession(), ex = getEx(s.items[LOGI].ex), L = IWLOAD[ex.id] || {}, opts = [];
  for (let v = 2.5; v <= 50; v += 2.5) opts.push(v);
  openSheet("Dumbbell weight", "Weight of one dumbbell", '<div class="iw-sheet"><div class="iw-chips db">' + opts.map(v => '<button class="' + (L.db === v ? "on" : "") + '" data-a="iwDbSet" data-v="' + v + '"><b>' + fmtKg(v) + "</b></button>").join("") + "</div></div>", { ios: true, name: "iwdb" });
};
ACT.iwDbSet = el => {
  const s = activeSession(), ex = getEx(s.items[LOGI].ex), L = (IWLOAD[ex.id] = IWLOAD[ex.id] || {});
  L.db = +el.dataset.v; L.sid = s.id; iwLoadSave(); haptic(); closeSheet(); iwApplyLoad(L.db); renderPage(true);
};
// the extra room under the picture goes once the plate sheet is closed
["click", "touchend"].forEach(t => document.addEventListener(t, () => setTimeout(() => { if (document.body.classList.contains("iwlift") && !$("#sheet").classList.contains("on")) document.body.classList.remove("iwlift"); }, 450)));

// 15.8: no back fix page; the workout opens on the first exercise not done
function pickLogi(s) {
  if (LOGI != null && LOGI >= 0 && LOGI <= s.items.length) return LOGI;
  for (let i = 0; i < s.items.length; i++) if (!exDone(s, i)) return i;
  return s.items.length;
}
// 15.8: finishing goes straight home with a short note, no summary page
function finishNow() {
  const s = activeSession(); if (!s) return;
  addEvent("session.finished", { sessionId: s.id }); stopRest(); wakeOff(); haptic(); syncNow();
  try { localStorage.removeItem(pauseKey(s)); } catch (_) {}
  PAGE = null; STACK = []; LOGI = null; TAB = "dashboard"; render(); toast("Workout saved");
}
// 15.8 swipe down to minimize: replaced in 15.10 (the page follows the finger and falls into the mini bar)
// 15.8: the old Workout settings page is gone; every way in opens the new settings sheet
ACT.wsettings = () => ACT.iwSettings();

// ===== 15.9 =====
// End Workout ends it at once and keeps only the sets that were ticked
ACT.finish = () => {
  const s = activeSession(); if (!s) return; if (KP) kpClose(); closeSheet(); closeDialog();
  if (!sessionSets(s.id).length) { addEvent("entity.deleted", { ref: s.id }); try { localStorage.removeItem(pauseKey(s)); } catch (_) {} rebuild(); stopRest(); wakeOff(); PAGE = null; STACK = []; LOGI = null; render(); toast("Nothing was logged, so the workout was removed"); return; }
  finishNow();
};
// the bar and its dots live outside the page, so nothing on the page can move them off the bottom
function iwPortal() {
  let f = document.getElementById("iwfix");
  const pg = document.getElementById("page"), w = PAGE && PAGE.kind === "log" && pg ? pg.querySelector(".iw") : null;
  if (!w) { if (f) f.remove(); document.body.classList.remove("iwhide"); return; }
  if (!f) { f = document.createElement("div"); f.id = "iwfix"; document.body.appendChild(f); }
  f.setAttribute("style", w.getAttribute("style") || "");
  const bar = pg.querySelector("#iwbar"), dots = pg.querySelector("#iwdots");
  if (bar || dots) { f.innerHTML = ""; if (bar) f.appendChild(bar); if (dots) f.appendChild(dots); }
}
{ const _rp = renderPage; renderPage = function () { const r = _rp.apply(this, arguments); iwPortal(); return r; }; }
{ const _r = render; render = function () { const r = _r.apply(this, arguments); iwPortal(); return r; }; }
// the big muscle pictures of today's workout load once, up front
let IWPRE = "";
function iwPreload(s) { if (!s || IWPRE === s.id) return; IWPRE = s.id; s.items.forEach(it => { const im = new Image(); im.decoding = "async"; im.src = iwHero(it.ex); }); }
{ const _v = vLog; vLog = function () { const h = _v.apply(this, arguments); try { iwPreload(activeSession()); } catch (_) {} return h; }; }
// press and hold a set to delete it
(() => { let t = null, x0 = 0, y0 = 0, eat = false;
  const stop = () => { if (t) { clearTimeout(t); t = null; } };
  document.addEventListener("pointerdown", e => {
    if (!PAGE || PAGE.kind !== "log") return; const row = e.target.closest(".iw-row.tr"); if (!row || e.target.closest(".ck")) return;
    x0 = e.clientX; y0 = e.clientY; stop();
    t = setTimeout(() => { t = null; eat = true; haptic(); row.classList.add("held"); if (KP) kpClose(true); iwDelAsk(+row.dataset.i, +row.dataset.k); setTimeout(() => row.classList.remove("held"), 400); }, 480);
  }, true);
  document.addEventListener("pointermove", e => { if (t && (Math.abs(e.clientX - x0) > 10 || Math.abs(e.clientY - y0) > 10)) stop(); }, true);
  ["pointerup", "pointercancel", "scroll"].forEach(ev => document.addEventListener(ev, stop, true));
  document.addEventListener("click", e => { if (eat) { eat = false; e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener("contextmenu", e => { if (PAGE && PAGE.kind === "log" && e.target.closest(".iw-row")) e.preventDefault(); }, true);
})();
function iwDelAsk(i, k) {
  const s = activeSession(); if (!s) return;
  openSheet("", "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '"><button class="iw-sb red" data-a="iwDelSet" data-i="' + i + '" data-k="' + k + '">' + IWI.trash + "Delete Set " + (k + 1) + '</button><button class="iw-sb" data-a="closeSheet" style="margin-top:10px">Cancel</button></div>', { ios: true, name: "iwdel" });
}
ACT.iwDelSet = el => {
  const s = activeSession(); if (!s) return; closeSheet();
  const i = +el.dataset.i, k = +el.dataset.k, it = s.items[i], L = loggedByIdx(s, it.ex);
  if (L[k]) addEvent("entity.deleted", { ref: L[k].id });
  // the sets after it move up one place
  Object.keys(L).map(Number).filter(n => n > k && n < 100).sort((a, b) => a - b).forEach(n => {
    const x = L[n]; addEvent("entity.deleted", { ref: x.id });
    const e = { sessionId: s.id, exId: it.ex, idx: n - 1, kg: x.kg, reps: x.reps }; ["rir", "p", "note", "q"].forEach(f => { if (x[f] != null) e[f] = x[f]; });
    addEvent("set.logged", e);
  });
  for (let q = k; q < it.n; q++) { const a = s.id + ":" + i + ":" + q, b = s.id + ":" + i + ":" + (q + 1); if (DRAFT[b]) DRAFT[a] = DRAFT[b]; else delete DRAFT[a]; }
  rebuild();
  if (it.n > 1) editItems(items => { items[i].n -= 1; });
  haptic(); renderPage(true); toast("Set deleted");
};

// ===== 15.10 =====
// Deleting a set also takes its drop sets with it, and the sets after it carry their drops up one place.
// Before, a planned drop stayed parked on the old set number, so Add Set brought the deleted set back.
function iwShiftSet(s, i, k) {
  const it = s.items[i], pre = s.id + ":" + i + ":";
  for (let q = k; q < it.n + 1; q++) {
    const a = pre + q, b = pre + (q + 1);
    if (IWDROP[b]) IWDROP[a] = IWDROP[b]; else delete IWDROP[a];
    if (PENDRIR[b] !== undefined) PENDRIR[a] = PENDRIR[b]; else delete PENDRIR[a];
    Object.keys(GV).forEach(g => { if (g.indexOf("dr:" + a + ":") === 0) delete GV[g]; });
    Object.keys(GV).forEach(g => { if (g.indexOf("dr:" + b + ":") === 0) { GV["dr:" + a + ":" + g.slice(("dr:" + b + ":").length)] = GV[g]; delete GV[g]; } });
  }
  // logged drop sets: the deleted set's go, later ones move up
  const w = warmLogged(s, it.ex);
  Object.keys(w).map(Number).filter(n => n >= 100).sort((x, y) => x - y).forEach(n => {
    const sk = Math.floor((n - 100) / 10), x = w[n];
    if (sk < k) return;
    addEvent("entity.deleted", { ref: x.id });
    if (sk === k) return;
    const e = { sessionId: s.id, exId: it.ex, idx: n - 10, kg: x.kg, reps: x.reps, rir: x.rir != null ? x.rir : 0, w: true, note: x.note || "drop" };
    addEvent("set.logged", e);
  });
}
{ const _del = ACT.iwDelSet; ACT.iwDelSet = el => { const s = activeSession(); if (s) { const i = +el.dataset.i, k = +el.dataset.k; iwShiftSet(s, i, k); } return _del(el); }; }
// Add Set always adds a fresh set: nothing left over from a set that was deleted
{ const _add = ACT.addSet; ACT.addSet = el => {
  const s = activeSession(); if (s) { const i = +el.dataset.i, it = s.items[i], key = s.id + ":" + i + ":" + it.n;
    delete IWDROP[key]; delete PENDRIR[key]; delete DRAFT[key]; Object.keys(GV).forEach(g => { if (g.indexOf("dr:" + key + ":") === 0) delete GV[g]; });
  }
  return _add(el); }; }
// press and hold a drop set to delete it
(() => { let t = null, x0 = 0, y0 = 0, eat = false;
  const stop = () => { if (t) { clearTimeout(t); t = null; } };
  document.addEventListener("pointerdown", e => {
    if (!PAGE || PAGE.kind !== "log") return; const row = e.target.closest(".iw-row.drop"); if (!row || e.target.closest(".ck")) return;
    const ck = row.querySelector(".ck"); if (!ck) return; x0 = e.clientX; y0 = e.clientY; stop();
    t = setTimeout(() => { t = null; eat = true; haptic(); row.classList.add("held"); if (GP) gpClose(); if (KP) kpClose(true);
      const s = activeSession(); if (s) openSheet("", "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '"><button class="iw-sb red" data-a="iwDelDrop" data-i="' + ck.dataset.i + '" data-k="' + ck.dataset.k + '" data-d="' + ck.dataset.d + '">' + IWI.trash + 'Delete Drop Set</button><button class="iw-sb" data-a="closeSheet" style="margin-top:10px">Cancel</button></div>', { ios: true, name: "iwdel" });
      setTimeout(() => row.classList.remove("held"), 400); }, 480);
  }, true);
  document.addEventListener("pointermove", e => { if (t && (Math.abs(e.clientX - x0) > 10 || Math.abs(e.clientY - y0) > 10)) stop(); }, true);
  ["pointerup", "pointercancel", "scroll"].forEach(ev => document.addEventListener(ev, stop, true));
  document.addEventListener("click", e => { if (eat) { eat = false; e.stopPropagation(); e.preventDefault(); } }, true);
})();
ACT.iwDelDrop = el => {
  const s = activeSession(); if (!s) return; closeSheet();
  const i = +el.dataset.i, k = +el.dataset.k, d = +el.dataset.d, it = s.items[i], dk = s.id + ":" + i + ":" + k, dl = iwDropsLogged(s, i, k), pl = IWDROP[dk] || [];
  if (d < dl.length) {
    // logged drops after it move up so the numbers stay in a row
    dl.forEach((x, q) => { if (q < d) return; addEvent("entity.deleted", { ref: x.id });
      if (q > d) addEvent("set.logged", { sessionId: s.id, exId: it.ex, idx: 100 + k * 10 + q - 1, kg: x.kg, reps: x.reps, rir: x.rir != null ? x.rir : 0, w: true, note: x.note || "drop" }); });
  } else {
    const j = d - dl.length; if (j < pl.length) pl.splice(j, 1);
    for (let q = j; q <= pl.length; q++) { const a = "dr:" + dk + ":" + q, b = "dr:" + dk + ":" + (q + 1); ["kg", "r"].forEach(f => { if (GV[b + ":" + f] != null) GV[a + ":" + f] = GV[b + ":" + f]; else delete GV[a + ":" + f]; }); }
  }
  rebuild(); haptic(); renderPage(true); toast("Drop set deleted");
};

// ----- Apple Music style motion -----
const IWE = "cubic-bezier(.32,.72,0,1)", IWSP = "cubic-bezier(.3,1.25,.5,1)";
function iwRectOf(el) { if (!el || el.hidden) return null; const r = el.getBoundingClientRect(); return r.width ? r : null; }
function iwMiniBox() { return iwRectOf($("#mini")) || { left: innerWidth / 2 - 140, width: 280, top: innerHeight - 150, height: 56 }; }
function iwInto(R) { // the transform that puts the full page into the mini bar's box
  const s = R.width / innerWidth, tx = R.left + R.width / 2 - innerWidth / 2;
  return { s, t: "translate(" + tx.toFixed(1) + "px," + R.top.toFixed(1) + "px) scale(" + s.toFixed(4) + ")", r: (28 / s).toFixed(1) + "px", tx };
}
const iwReduce = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
// open: the workout grows up out of the mini bar; its edges open out from the bar's box (15.12)
const iwClip = (R, r) => "inset(" + R.top.toFixed(1) + "px " + (innerWidth - R.left - R.width).toFixed(1) + "px " + (innerHeight - R.top - R.height).toFixed(1) + "px " + R.left.toFixed(1) + "px round " + r + "px)";
const IWFULL = "inset(0px 0px 0px 0px round 0px)";
function iwBarFly(F, R, out) { // the floating bar and the mini bar are the same glass: one turns into the other
  if (!F) return; const bar = F.querySelector("#iwbar"), B = iwRectOf(bar); if (!B) return;
  const sx = R.width / B.width, sy = R.height / B.height, tx = R.left + R.width / 2 - (B.left + B.width / 2), ty = R.top + R.height / 2 - (B.top + B.height / 2);
  const cs = getComputedStyle(bar).transform, base = cs && cs !== "none" ? cs : "";
  const away = "translate(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px) " + base + " scale(" + sx.toFixed(3) + "," + sy.toFixed(3) + ")", home = base || "none";
  bar.style.transformOrigin = "50% 50%";
  return bar.animate(out ? [{ transform: home, opacity: 1 }, { opacity: 1, offset: .7 }, { transform: away, opacity: 0 }] : [{ transform: away, opacity: 0 }, { opacity: 1, offset: .35 }, { transform: home, opacity: 1 }], { duration: out ? 470 : 540, easing: IWE, fill: out ? "forwards" : "none" });
}
function iwRise(R, mini) {
  const pg = $("#page"), M = $("#main"), F = $("#iwfix"), w = pg.querySelector(".iw");
  pg.style.transformOrigin = "";
  pg.animate([{ clipPath: iwClip(R, 28), webkitClipPath: iwClip(R, 28), backgroundColor: "#3A3A3E" }, { backgroundColor: "#1C1C1E", offset: .4 }, { clipPath: IWFULL, webkitClipPath: IWFULL, backgroundColor: "#000" }], { duration: 560, easing: IWE });
  if (w) w.animate([{ transform: "translateY(" + Math.round((R.top - innerHeight * .5) * .35) + "px) scale(.94)", opacity: 0 }, { opacity: 1, offset: .45 }, { transform: "none", opacity: 1 }], { duration: 560, easing: IWE });
  if (M) M.animate([{ transform: "none", opacity: 1 }, { transform: "scale(.93)", opacity: .4 }], { duration: 560, easing: IWE });
  iwBarFly(F, R, false);
  if (mini) { const g = mini.cloneNode(true); g.removeAttribute("id"); g.className = "iwghost"; g.hidden = false;
    g.setAttribute("style", "left:" + R.left + "px;top:" + R.top + "px;width:" + R.width + "px;height:" + R.height + "px");
    document.body.appendChild(g);
    g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: "ease-out" }).onfinish = () => g.remove(); }
}
let IWFALL = 0;
{ const _res = ACT.resume; ACT.resume = function () {
  const m = $("#mini"), R = !PAGE && !iwReduce() ? iwRectOf(m) : null;
  if (R) $("#page").classList.add("vup");
  const out = _res.apply(this, arguments);
  if (R && PAGE && PAGE.kind === "log") iwRise(R, m);
  return out; }; }
// close, like Apple Music: the whole page slides down off the screen, the app behind comes forward,
// and the floating bar flies into the mini bar. The pull-down and the minimize button do the same thing.
function iwSlideDown(_min, y0, v) {
  const pg = $("#page"), M = $("#main"), F = $("#iwfix"), Hh = innerHeight;
  const mt = M ? (M.style.transform || "scale(.93)") : "", mo = M ? (M.style.opacity || ".4") : "", r0 = y0 > 0 ? (pg.style.borderRadius || "38px") : "0px";
  const Fc = F ? F.cloneNode(true) : null;
  pg.classList.add("vup"); IWFALL = Date.now();
  const out = _min.call(ACT);
  pg.style.transform = ""; pg.style.borderRadius = ""; pg.style.transformOrigin = ""; if (M) { M.style.transform = ""; M.style.opacity = ""; M.style.transition = ""; }
  const R = iwMiniBox(), left = Math.max(80, Hh - y0);
  const dur = Math.round(Math.max(280, Math.min(480, v > .35 ? left / v * 1.3 : 330 + 150 * left / Hh)));
  const a = pg.animate([{ transform: "translate3d(0," + y0.toFixed(1) + "px,0)", borderRadius: r0 }, { borderRadius: "38px", offset: .2 }, { transform: "translate3d(0," + (Hh + 30) + "px,0)", borderRadius: "38px" }],
    { duration: dur, easing: "cubic-bezier(.25,.75,.3,1)", fill: "forwards" });
  a.onfinish = () => { a.cancel(); IWFALL = 0; requestAnimationFrame(() => { if (!PAGE || PAGE.kind !== "log") pg.classList.remove("vup"); }); };
  if (M) M.animate([{ transform: mt, opacity: mo }, { transform: "none", opacity: 1 }], { duration: dur, easing: "cubic-bezier(.25,.75,.3,1)" });
  if (Fc) { Fc.id = "iwfixg"; Fc.style.pointerEvents = "none"; Fc.style.zIndex = "46"; document.body.appendChild(Fc); const fa = iwBarFly(Fc, R, true); if (fa) fa.onfinish = () => Fc.remove(); else Fc.remove(); }
  const m = $("#mini"); if (m && !m.hidden) m.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 0, transform: "translateY(10px)", offset: .35 }, { opacity: 1, transform: "none" }], { duration: dur + 60, easing: "ease-out", fill: "backwards" });
  const T = $("#tabs"); if (T && !T.hidden) T.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: Math.round(dur * .4), fill: "backwards" });
  return out;
}
{ const _min = ACT.minimize; ACT.minimize = function (y0, v) {
  if (!(PAGE && PAGE.kind === "log") || iwReduce()) return _min.apply(this, arguments);
  return iwSlideDown(_min, typeof y0 === "number" ? y0 : 0, typeof v === "number" ? v : 0); }; }
{ const _rp2 = renderPage; renderPage = function () { const r = _rp2.apply(this, arguments); if (!PAGE && !IWFALL) $("#page").classList.remove("vup"); return r; }; }
// pull down anywhere on the workout when it is scrolled to the top: the page follows your finger one to one,
// its corners round, and the app behind comes forward. Let go past a quarter of the screen, or flick, and it closes.
(() => { let y0 = null, x0 = 0, on = false, dy = 0, lt = 0, ly = 0, v = 0;
  const rad = d => Math.min(38, d * .6);
  const paint = d => { const pg = $("#page"), M = $("#main"), F = $("#iwfix"), p = Math.min(1, d / (innerHeight * .8));
    pg.style.transformOrigin = ""; pg.style.transform = "translate3d(0," + d.toFixed(1) + "px,0)"; pg.style.borderRadius = rad(d).toFixed(1) + "px";
    if (M) { M.style.transition = "none"; M.style.transform = "scale(" + (.93 + .07 * p).toFixed(4) + ")"; M.style.opacity = (.4 + .6 * p).toFixed(3); }
    if (F) F.style.transform = "translate3d(0," + d.toFixed(1) + "px,0)"; };
  const clear = () => { const pg = $("#page"), M = $("#main"), F = $("#iwfix"); pg.style.transform = ""; pg.style.borderRadius = ""; if (M) { M.style.transform = ""; M.style.opacity = ""; M.style.transition = ""; } if (F) F.style.transform = ""; };
  document.addEventListener("touchstart", e => { const pg = $("#page"); y0 = null; on = false;
    if (!PAGE || PAGE.kind !== "log" || !pg || pg.scrollTop > 1 || SHEET || KP || e.touches.length > 1 || e.target.closest(".iw-chips8,#sch,.iw-bar,#iwfix,input,textarea")) return;
    y0 = ly = e.touches[0].clientY; x0 = e.touches[0].clientX; lt = Date.now(); v = 0; dy = 0; }, { passive: true });
  document.addEventListener("touchmove", e => { if (y0 == null) return; const y = e.touches[0].clientY, d = y - y0, dx = Math.abs(e.touches[0].clientX - x0), pg = $("#page");
    if (!on) { if (d < 0 || dx > Math.max(d, 4) || pg.scrollTop > 1) { if (d < 0 || dx > 8) y0 = null; return; } if (d < 2) { if (e.cancelable) e.preventDefault(); return; } on = true; }
    if (e.cancelable) e.preventDefault(); const now = Date.now(); v = (y - ly) / Math.max(1, now - lt); ly = y; lt = now; dy = Math.max(0, d); paint(dy); }, { passive: false });
  const end = () => { if (y0 == null) return; y0 = null; if (!on) return; on = false;
    if (dy > innerHeight * .25 || (dy > 50 && v > .45)) { haptic(); ACT.minimize(dy, Math.max(0, v)); return; }
    const pg = $("#page"), M = $("#main"), F = $("#iwfix"), t0 = pg.style.transform, r0 = pg.style.borderRadius, mt = M ? M.style.transform : "", mo = M ? M.style.opacity : "", ft = F ? F.style.transform : "";
    clear();
    pg.animate([{ transform: t0, borderRadius: r0 }, { transform: "none", borderRadius: "0px" }], { duration: 440, easing: IWE });
    if (M && mt) M.animate([{ transform: mt, opacity: mo }, { transform: "scale(.93)", opacity: .4 }], { duration: 440, easing: IWE });
    if (F && ft) F.animate([{ transform: ft }, { transform: "none" }], { duration: 440, easing: IWE }); };
  document.addEventListener("touchend", end, { passive: true }); document.addEventListener("touchcancel", end, { passive: true }); })();
// scroll down with a workout running: the tab bar folds into one row, round Home on the left,
// the workout in the middle, round Progress on the right. Scroll up and it springs back.
function iwFold() {
  let f = document.getElementById("fold"); const T = $("#tabs"); if (!T) return;
  if (!f) { const ico = t => { const b = T.querySelector('[data-tab="' + t + '"] .tic svg.f') || T.querySelector('[data-tab="' + t + '"] .tic svg'); return b ? b.outerHTML : ""; };
    f = document.createElement("div"); f.id = "fold";
    f.innerHTML = '<button class="fb" data-a="tab" data-tab="dashboard" aria-label="Home">' + ico("dashboard") + '</button><button class="fb r" data-a="tab" data-tab="levels" aria-label="Progress">' + ico("levels") + "</button>";
    document.body.appendChild(f); }
  f.dataset.tab = TAB;
}
{ const _r2 = render; render = function () { const r = _r2.apply(this, arguments); try { iwFold(); } catch (_) {} return r; }; }

// ----- Strength, 15.10: one page under the sets, three numbers, a soft line you can slide along -----
function iwSeed(str) { let h = 2166136261; for (let k = 0; k < str.length; k++) { h ^= str.charCodeAt(k); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; }; }
// made-up history so every exercise shows a line before real workouts exist; never saved
function iwSample(s, it, ex) {
  const R = rowsFor(s, s.items.indexOf(it)), bw = ex.eq === "bw", top = bw ? 0 : ((R && R.rows[0] && R.rows[0].kg) || 20), st = ex.step || 2.5, rnd = iwSeed(it.ex), out = [], d0 = new Date(), n = 10;
  for (let q = 0; q < n; q++) {
    // a steady climb to about one step under today's weight, with real-looking ups and downs
    const trend = (q - (n - 1)) * .42 - 1, wob = Math.sin(q * 1.7 + rnd() * 2) * .7 + (rnd() - .5) * .8, lv = Math.min(0, trend + wob);
    const dt = new Date(d0); dt.setDate(d0.getDate() - (n - q) * 7 + Math.round(rnd() * 2));
    const reps = 8 + Math.round(rnd() * 3), kg = bw ? null : Math.max(st, Math.round((top + lv * st) / st) * st);
    out.push({ d: dt.toISOString().slice(0, 10), sets: [{ kg, reps: bw ? Math.max(4, 12 + Math.round(trend + wob * 2)) : reps }, { kg, reps: Math.max(1, reps - 1) }, { kg, reps: Math.max(1, reps - 2) }] });
  }
  return out;
}
function iwStrength(s, it, ex) {
  let H = histFor(it.ex, s.id).slice(-12), demo = false; const bw = ex.eq === "bw";
  if (H.length < 2) { H = iwSample(s, it, ex); demo = true; }
  const best = x => x.sets.reduce((a, b) => (bw ? b.reps > a.reps : ((b.kg || 0) > (a.kg || 0) || ((b.kg || 0) === (a.kg || 0) && b.reps > a.reps))) ? b : a);
  const B = H.map(best), V = B.map(b => bw ? b.reps : b.kg), U = bw ? "reps" : "kg";
  const DT = H.map(x => new Date(x.d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }));
  // a rolling average that follows the line, not a straight ruler
  const AV = V.map((v, k) => { const w = V.slice(Math.max(0, k - 2), k + 1); return w.reduce((a, b) => a + b) / w.length; });
  const pr = Math.max(...V), f = v => bw ? String(Math.round(v)) : fmtKg(Math.round(v * 10) / 10);
  IWSTR = { V, AV, DT, B, U, bw, f, pr };
  const n = V.length, last = n - 1;
  return '<div class="iw-card iw-str"><span class="ct">Strength' + (demo ? '<em class="iw-demo">Sample</em>' : "") + '</span><span class="cs">' + (bw ? "Most reps each workout" : "Heaviest set each workout") + "</span>"
    + '<div class="sc3"><div><span><i></i><em id="s3l">Last time</em></span><b class="pk" id="s3a">' + f(V[last]) + "<small>" + U + '</small></b></div>'
    + '<div><span><i class="g"></i>Average</span><b id="s3b">' + f(AV[last]) + "<small>" + U + "</small></b></div>"
    + '<div><span><i class="y"></i>PR</span><b id="s3c">' + f(pr) + "<small>" + U + "</small></b></div></div>"
    + '<div class="sch" id="sch">' + iwChart(V, DT, AV) + "</div></div>";
}
let IWSTR = null;
function iwChart(V, DT, AV) {
  const W = 330, T = 12, Bm = 132, Lx = 8, Rx = W - 8, n = V.length, all = V.concat(AV || []), lo = Math.min(...all), hi = Math.max(...all), pad = Math.max(1, (hi - lo) * .18), mn = lo - pad, mx = hi + pad;
  const X = k => Lx + k * (Rx - Lx) / Math.max(1, n - 1), Y = v => T + (1 - (v - mn) / (mx - mn)) * (Bm - T);
  const curve = arr => { const P = arr.map((v, k) => [X(k), Y(v)]); let d = "M" + P[0][0].toFixed(1) + " " + P[0][1].toFixed(1);
    for (let k = 0; k < P.length - 1; k++) { const a = P[k - 1] || P[k], b = P[k], c = P[k + 1], e = P[k + 2] || c;
      d += " C" + (b[0] + (c[0] - a[0]) / 6).toFixed(1) + " " + (b[1] + (c[1] - a[1]) / 6).toFixed(1) + " " + (c[0] - (e[0] - b[0]) / 6).toFixed(1) + " " + (c[1] - (e[1] - b[1]) / 6).toFixed(1) + " " + c[0].toFixed(1) + " " + c[1].toFixed(1); }
    return d; };
  const d = curve(V), da = AV ? curve(AV) : "";
  // dates: never two on top of each other
  const lab = []; const add = (k, anc) => { if (k < 0 || k >= n) return; if (lab.some(l => DT[l.k] === DT[k] || Math.abs(X(l.k) - X(k)) < 70)) return; lab.push({ k, anc }); };
  add(0, "start"); add(n - 1, "end"); if (n >= 5) add(Math.round((n - 1) / 2), "middle");
  const tx = l => l.anc === "start" ? Lx - 2 : l.anc === "end" ? Rx + 2 : X(l.k);
  return '<svg viewBox="0 0 ' + W + " " + (Bm + 26) + '" width="100%" style="display:block;margin-top:6px;overflow:visible">'
    + '<defs><linearGradient id="sfv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF6482" stop-opacity=".26"/><stop offset="1" stop-color="#FF6482" stop-opacity="0"/></linearGradient>'
    + '<linearGradient id="sfh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".12" stop-color="#fff"/><stop offset=".88" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
    + '<mask id="sfm" maskContentUnits="userSpaceOnUse"><rect x="0" y="0" width="' + W + '" height="' + (Bm + 26) + '" fill="url(#sfh)"/></mask></defs>'
    + '<path d="' + d + " L" + Rx + " " + Bm + " L" + Lx + " " + Bm + ' Z" fill="url(#sfv)" mask="url(#sfm)"/>'
    + (da ? '<path d="' + da + '" fill="none" stroke="rgba(235,235,245,.5)" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 5"/>' : "")
    + '<path d="' + d + '" fill="none" stroke="#FF6482" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
    + '<circle class="sdot" cx="' + X(n - 1).toFixed(1) + '" cy="' + Y(V[n - 1]).toFixed(1) + '" r="4.5" fill="#FF6482" stroke="#1C1C1E" stroke-width="2.5"/>'
    + '<g class="scrub" style="opacity:0"><line class="sl" x1="0" x2="0" y1="' + (T - 6) + '" y2="' + Bm + '" stroke="rgba(235,235,245,.45)" stroke-width="1"/>'
    + (da ? '<circle class="sa" r="4" fill="#8E8E93" stroke="#1C1C1E" stroke-width="2"/>' : "") + '<circle class="sp" r="5" fill="#FF6482" stroke="#1C1C1E" stroke-width="2.5"/></g>'
    + lab.map(l => '<text x="' + tx(l).toFixed(1) + '" y="' + (Bm + 20) + '" class="sct" text-anchor="' + l.anc + '">' + DT[l.k] + "</text>").join("")
    + "</svg>";
}
// slide a finger along the graph: the three numbers show that day
function iwScrubBind() {
  const box = document.getElementById("sch"); if (!box || box._sb || !IWSTR) return; box._sb = 1;
  const S = IWSTR, n = S.V.length, svg = box.querySelector("svg"), g = svg.querySelector(".scrub"), dot = svg.querySelector(".sdot");
  const W = 330, T = 12, Bm = 132, Lx = 8, Rx = W - 8, all = S.V.concat(S.AV), lo = Math.min(...all), hi = Math.max(...all), pad = Math.max(1, (hi - lo) * .18), mn = lo - pad, mx = hi + pad;
  const X = k => Lx + k * (Rx - Lx) / Math.max(1, n - 1), Y = v => T + (1 - (v - mn) / (mx - mn)) * (Bm - T);
  const l = $("#s3l"), a = $("#s3a"), b = $("#s3b"), u = "<small>" + S.U + "</small>";
  let on = false, lastK = -1;
  const show = e => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, k = Math.max(0, Math.min(n - 1, Math.round((x - Lx) / ((Rx - Lx) / Math.max(1, n - 1)))));
    if (k === lastK) return; lastK = k;
    g.style.opacity = "1"; dot.style.opacity = "0"; g.querySelector(".sl").setAttribute("x1", X(k)); g.querySelector(".sl").setAttribute("x2", X(k));
    const sp = g.querySelector(".sp"); sp.setAttribute("cx", X(k)); sp.setAttribute("cy", Y(S.V[k]));
    const sa = g.querySelector(".sa"); if (sa) { sa.setAttribute("cx", X(k)); sa.setAttribute("cy", Y(S.AV[k])); }
    const bs = S.B[k]; l.textContent = S.DT[k]; a.innerHTML = S.f(S.V[k]) + u + (S.bw ? "" : '<small class="rp">× ' + bs.reps + "</small>"); b.innerHTML = S.f(S.AV[k]) + u; };
  const done = () => { on = false; lastK = -1; g.style.opacity = "0"; dot.style.opacity = "1"; l.textContent = "Last time"; a.innerHTML = S.f(S.V[n - 1]) + u; b.innerHTML = S.f(S.AV[n - 1]) + u; };
  box.addEventListener("pointerdown", e => { on = true; lastK = -1; show(e); });
  box.addEventListener("pointermove", e => { if (on || e.pointerType === "mouse") show(e); });
  ["pointerup", "pointercancel", "pointerleave"].forEach(ev => box.addEventListener(ev, done));
}
{ const _ib = iwBind; iwBind = function () { const r = _ib.apply(this, arguments); try { iwScrubBind(); } catch (_) {} return r; }; }
// on a computer keyboard, Escape minimizes the workout the same way a swipe down does
document.addEventListener("keydown", e => { if (e.key === "Escape" && PAGE && PAGE.kind === "log" && !SHEET && !KP && !GP) ACT.minimize(); });

// ===== 15.11 =====
// No pop-up messages anywhere in the app
function toast() {}
const IWI2 = {
  hist: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3.5 4.5v4h4"/><path d="M12 7.5V12l3 2"/></svg>',
  note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4.5l5 5L9 20H4v-5z"/><path d="M12.5 6.5l5 5"/></svg>',
  rest: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.5M9.5 3h5"/></svg>',
  rec: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4.5v1.5A3.5 3.5 0 0 0 8 11M17 6h2.5v1.5A3.5 3.5 0 0 1 16 11M12 14v3.5M8.5 20.5h7"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  wave: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 8c2.2-2 4.3-2 6.5 0s4.3 2 6.5 0 3.9-1.6 5-.8"/><path d="M3 13c2.2-2 4.3-2 6.5 0s4.3 2 6.5 0 3.9-1.6 5-.8"/><path d="M3 18c2.2-2 4.3-2 6.5 0s4.3 2 6.5 0 3.9-1.6 5-.8"/></svg>'
};
// ----- the extra chips: History, Notes, Rest, Swap, Records -----
const iwNoteKey = ex => "nitfit:exnote:" + ex;
const iwNoteOf = ex => { try { return localStorage.getItem(iwNoteKey(ex)) || ""; } catch (_) { return ""; } };
function iwChipsMore(s, i, it) {
  const d = ' data-i="' + i + '"', nt = iwNoteOf(it.ex);
  return '<button data-a="iwHist"' + d + ">" + IWI2.hist + "History</button>"
    + '<button class="' + (nt ? "has" : "") + '" data-a="iwNote"' + d + ">" + IWI2.note + "Notes</button>"
    + '<button data-a="iwRest"' + d + ">" + IWI2.rest + "Rest " + iwRestTxt(iwRestOf(s, i)) + "</button>"
    + '<button data-a="swapEx"' + d + ">" + IWI.swap + "Swap</button>"
    + '<button data-a="iwRec"' + d + ">" + IWI2.rec + "Records</button>";
}
const iwRestOf = (s, i) => { const it = s.items[i], ex = getEx(it.ex) || {}; return it.rest || ex.rest || 90; };
const iwRestTxt = v => v < 60 ? v + "s" : Math.floor(v / 60) + ":" + String(v % 60).padStart(2, "0");
const iwDate = d => new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
ACT.iwHist = el => {
  const s = activeSession(); if (!s) return; const it = s.items[+el.dataset.i], ex = getEx(it.ex) || {}, H = histFor(it.ex, s.id).slice(-12).reverse();
  const body = H.length ? '<div class="iw-mg">' + H.map(x => '<div class="iw-mr iw-hr"><span class="m"><b>' + iwDate(x.d) + "</b><span>" + x.sets.map(y => (y.kg != null ? fmtKg(y.kg) + " × " : "") + y.reps).join("  ·  ") + "</span></span></div>").join("") + "</div>"
    : '<p class="iw-empty8">No past workouts for this exercise yet. They show here after you log one.</p>';
  openSheet("History", ex.n || "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + body + "</div>", { ios: true, tall: H.length > 5, name: "iwhist" });
};
ACT.iwNote = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i], ex = getEx(it.ex) || {};
  openSheet("Notes", ex.n || "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '"><textarea class="iw-ta" id="iwNoteIn" rows="5" placeholder="Seat height, grip, machine number, anything to remember next time">' + esc(iwNoteOf(it.ex)) + '</textarea><button class="iw-sb pri" data-a="iwNoteSave" data-i="' + i + '">Save</button></div>', { ios: true, name: "iwnote" });
};
ACT.iwNoteSave = el => {
  const s = activeSession(); if (!s) return; const it = s.items[+el.dataset.i], v = ($("#iwNoteIn").value || "").trim();
  try { if (v) localStorage.setItem(iwNoteKey(it.ex), v); else localStorage.removeItem(iwNoteKey(it.ex)); } catch (_) {}
  $("#iwNoteIn").blur(); closeSheet(); haptic(); renderPage(true);
};
ACT.iwRest = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, cur = iwRestOf(s, i), ex = getEx(s.items[i].ex) || {};
  const opts = [45, 60, 90, 120, 150, 180, 240, 300];
  openSheet("Rest time", ex.n || "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '"><div class="iw-rgrid">' + opts.map(v => '<button class="' + (v === cur ? "on" : "") + '" data-a="iwRestSet" data-i="' + i + '" data-v="' + v + '">' + iwRestTxt(v) + "</button>").join("") + '</div><p class="iw-cap">The timer starts by itself after every set of this exercise.</p></div>', { ios: true, name: "iwrest" });
};
ACT.iwRestSet = el => { const i = +el.dataset.i, v = +el.dataset.v; editItems(items => { items[i].rest = v; }); haptic(); ACT.iwRest(el); renderPage(true); };
ACT.iwRec = el => {
  const s = activeSession(); if (!s) return; const it = s.items[+el.dataset.i], ex = getEx(it.ex) || {}, bw = ex.eq === "bw", H = histFor(it.ex, s.id);
  const now = sessionSets(s.id).filter(x => x.exId === it.ex); if (now.length) H.push({ d: s.d || new Date().toISOString().slice(0, 10), sets: now });
  let body;
  if (!H.length) body = '<p class="iw-empty8">No records yet. Your first workout of ' + esc(ex.n || "this exercise") + " sets them.</p>";
  else {
    let hv = null, mr = null, e1 = null, vol = null;
    H.forEach(x => { let v = 0; x.sets.forEach(y => { const kg = y.kg || 0;
      if (!hv || kg > hv.kg || (kg === hv.kg && y.reps > hv.reps)) hv = { kg, reps: y.reps, d: x.d };
      if (!mr || y.reps > mr.reps) mr = { kg, reps: y.reps, d: x.d };
      const e = iwE1(kg, y.reps); if (!e1 || e > e1.v) e1 = { v: e, d: x.d }; v += kg * y.reps; });
      if (!vol || v > vol.v) vol = { v, d: x.d }; });
    const r = (t, v, d) => '<div class="iw-mr iw-rr"><span class="m"><b>' + t + "</b><span>" + iwDate(d) + '</span></span><em>' + v + "</em></div>";
    body = '<div class="iw-mg">' + (bw ? "" : r("Heaviest weight", fmtKg(hv.kg) + " kg × " + hv.reps, hv.d)) + r("Most reps", (bw ? "" : fmtKg(mr.kg) + " kg × ") + mr.reps, mr.d)
      + (bw ? "" : r("Best estimated max", fmtKg(Math.round(e1.v * 2) / 2) + " kg", e1.d) + r("Most weight in one workout", Math.round(vol.v).toLocaleString() + " kg", vol.d)) + "</div>";
  }
  openSheet("Records", ex.n || "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + body + "</div>", { ios: true, name: "iwrec" });
};
// ----- Warm-up page before the first exercise, Cool-down page after the last -----
const IWPH = {
  w: { title: "Warm-up", eyebrow: "Before you lift", sub: "4 moves · about 5 min", pre: "w",
    list: { chest: [["Arm circles", "30 sec each way"], ["Band pull-aparts", "15 reps"], ["Scap push-ups", "10 reps"], ["Push-ups", "10 easy reps"]],
      back: [["Arm circles", "30 sec each way"], ["Cat-cow", "8 slow reps"], ["Band pull-aparts", "15 reps"], ["Dead hang", "20 sec"]],
      legs: [["Bodyweight squats", "15 reps"], ["Leg swings", "10 each side"], ["Hip circles", "10 each way"], ["Walking lunges", "8 each side"]] } },
  c: { title: "Cool-down", eyebrow: "After you lift", sub: "4 moves · about 5 min", pre: "c",
    list: { chest: [["Doorway chest stretch", "45 sec each side"], ["Overhead triceps stretch", "30 sec each side"], ["Cross-body shoulder stretch", "30 sec each side"], ["Child's pose", "45 sec"]],
      back: [["Lat stretch", "45 sec each side"], ["Cross-body shoulder stretch", "30 sec each side"], ["Biceps wall stretch", "30 sec each side"], ["Child's pose", "45 sec"]],
      legs: [["Hip flexor stretch", "45 sec each side"], ["Hamstring stretch", "45 sec each side"], ["Quad stretch", "30 sec each side"], ["Child's pose", "45 sec"]] } }
};
const iwPhList = (s, w) => IWPH[w].list[iwKind(s, w === "w" ? 0 : s.items.length - 1)] || IWPH[w].list.legs;
const iwPhDone = (s, w) => { const L = iwPhList(s, w); return fixDone(s, w, L.length).every(Boolean); };
function iwPhase(s, w, kind) {
  const P = IWPH[w], L = iwPhList(s, w), done = fixDone(s, w, L.length), n = done.filter(Boolean).length;
  let h = '<div class="iw-mc kd-' + (kind || iwKind(s, 0)) + " iw-ph" + (IWDIR ? " in" + (IWDIR > 0 ? "r" : "l") : "") + '"><div class="phic">' + (w === "w" ? IWI.fire : IWI2.wave) + '</div><div class="tx">'
    + '<button class="no" data-a="iwList">' + P.eyebrow + "</button><h2>" + P.title + '</h2><span class="ps">' + (n ? n + " of " + L.length + " done" : P.sub) + "</span></div></div>";
  h += '<div class="iw-pages one" id="iwpages"><section class="iw-page"><div class="iw-list">';
  L.forEach((m, k) => { h += '<div class="iw-row ph' + (done[k] ? " iwd done" : "") + (k ? " sep" : "") + '"><span class="no">' + (k + 1) + '</span><span class="m"><b>' + esc(m[0]) + "</b><span>" + esc(m[1]) + '</span></span><button class="ck" data-a="fix" data-k="' + w + k + '" aria-label="' + (done[k] ? "Done" : "Mark done") + '"><span>' + IWI.check + "</span></button></div>"; });
  h += "</div></section></div>";
  return h;
}
// open on the warm-up until a set is logged or the warm-up is done
function pickLogi(s) {
  if (LOGI != null && LOGI >= -1 && LOGI <= s.items.length) return LOGI;
  if (!sessionSets(s.id).length && !iwPhDone(s, "w")) return -1;
  for (let i = 0; i < s.items.length; i++) if (!exDone(s, i)) return i;
  return s.items.length;
}
{ const _fix = ACT.fix; ACT.fix = el => { _fix(el); const s = activeSession(); if (!s) return;
  const b = document.querySelector('.iw-row.ph .ck[data-k="' + el.dataset.k + '"]'); if (b && b.closest(".iw-row").classList.contains("done")) iwPop(b);
  if (el.dataset.k[0] === "w" && LOGI === -1 && iwPhDone(s, "w")) setTimeout(() => { if (LOGI === -1 && PAGE && PAGE.kind === "log") iwFlip(1); }, 650); }; }
// ----- a set ticked: the circle pops and a ring of the day colour ripples out -----
function iwPop(b) { if (!b) return; b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); }
{ const _tick = ACT.tick; ACT.tick = function (el) { const i = el.dataset.i, k = el.dataset.k; const r = _tick.apply(this, arguments);
  try { iwUnlockAudio(); const b = document.querySelector('.iw-row.tr[data-i="' + i + '"][data-k="' + k + '"] .ck'); if (b && b.closest(".iw-row").classList.contains("done")) iwPop(b); } catch (_) {}
  return r; }; }
// ----- rest timer: a draining day-colour line in the bar, a loud chime when it ends -----
let IWAU = false;
function iwUnlockAudio() { if (IWAU) return; IWAU = true; try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (_) {}
  try { ensureAudio(); if (!AC) return; const b = AC.createBuffer(1, 1, 22050), src = AC.createBufferSource(); src.buffer = b; src.connect(AC.destination); src.start(0); } catch (_) {} }
document.addEventListener("touchend", iwUnlockAudio, { once: true, passive: true });
document.addEventListener("click", iwUnlockAudio, { once: true });
function beep() {
  try { iwUnlockAudio(); ensureAudio(); if (!AC) return; const now = AC.currentTime, vol = S.settings.vol == null ? 1 : S.settings.vol; if (!vol) return;
    // three bright notes, loud enough to hear in earbuds over gym music
    [[0, 1318.5], [0.12, 1760], [0.24, 2093]].forEach(([dt, f]) => { [1, 2].forEach(h => { const o = AC.createOscillator(), g = AC.createGain(); o.type = "sine"; o.frequency.value = f * h;
      const pk = (h === 1 ? 0.55 : 0.12) * vol; g.gain.setValueAtTime(0.0001, now + dt); g.gain.exponentialRampToValueAtTime(pk, now + dt + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, now + dt + 0.55);
      o.connect(g).connect(AC.destination); o.start(now + dt); o.stop(now + dt + 0.6); }); }); } catch (_) {}
}
function paintRest() {
  const bar = $("#iwbar"), t = $("#restt");
  if (!REST) { if (bar) { bar.classList.remove("rest", "go"); bar.style.removeProperty("--rp"); } return; }
  const left = REST.end - Date.now();
  if (left <= 0 && !REST.rang) { REST.rang = true; beep(); haptic(); setTimeout(() => { if (REST && REST.rang) stopRest(); }, 4000); }
  if (bar) { bar.classList.add("rest"); bar.classList.toggle("go", !!REST.rang); bar.style.setProperty("--rp", REST.rang ? "0" : String(Math.max(0, Math.min(1, left / REST.total)))); }
  if (t) t.textContent = REST.rang ? "Go" : restLeft();
}
// ----- the mini bar: pause and skip, like Apple Music -----
function paintMini() {
  const m = $("#mini"), s = activeSession(), show = !!(s && !PAGE && (isStandalone() || /dev/.test(location.search)));
  m.hidden = !show; document.body.classList.toggle("hasmini", show);
  if (!show) return;
  const ci = pickLogi(s), P = pauseOf(s), th = [];
  [ci, ci + 1].forEach(i => { if (i >= 0 && i < s.items.length) th.push('<span class="thumb">' + tallThumb(s.items[i].ex) + "</span>"); });
  m.innerHTML = '<button class="mm" data-a="resume"><span class="clock" id="mclock">' + fmtClock(elapsed(s)) + '</span><span class="mth">' + th.join("") + "</span></button>"
    + '<button class="mb" data-a="pauseToggle" aria-label="' + (P.at ? "Resume" : "Pause") + '">' + (P.at ? I.play : I.pause) + '</button><button class="mb" data-a="miniSkip" aria-label="Next exercise">' + IWI.skip + "</button>";
}
ACT.miniSkip = () => { const s = activeSession(); if (!s) return; const cur = pickLogi(s); let n = s.items.length;
  for (let j = cur + 1; j < s.items.length; j++) if (!exDone(s, j)) { n = j; break; }
  LOGI = Math.min(s.items.length, n); haptic(); paintMini(); };
// ----- Apple-style number pad, with Notes and Full / Partial reps -----
function padGrid(act, hideAct, extra, corner, go, note) {
  const L = { 2: "ABC", 3: "DEF", 4: "GHI", 5: "JKL", 6: "MNO", 7: "PQRS", 8: "TUV", 9: "WXYZ" };
  const k = v => '<button class="kk" data-a="' + act + '" data-v="' + v + '"><b>' + v + "</b>" + (L[v] ? "<small>" + L[v] + "</small>" : "") + "</button>";
  const del = '<button class="kk fn del" data-a="' + act + '" data-v="del" aria-label="Delete"><svg viewBox="0 0 28 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 1.5h15a2.5 2.5 0 0 1 2.5 2.5v12a2.5 2.5 0 0 1-2.5 2.5H9L1.5 10z"/><path d="M13 6.5l7 7M20 6.5l-7 7"/></svg></button>';
  const dot = /data-v="\."/.test(corner || "") ? '<button class="kk fn" data-a="' + act + '" data-v="."><b>.</b></button>' : '<span class="kk fn nil"></span>';
  const fp = /data-a="kpMode"/.test(extra || "") ? '<div class="kp-fp">' + extra.replace(/^<div class="ks pm fp">|<\/div>$/g, "").replace(">F<", ">Full<").replace(">P<", ">Partial<") + "</div>" : "";
  const nt = /kpNote/.test(note || "") ? '<button class="kp-ac" data-a="kpNote">' + IWI2.note + "Notes</button>" : "";
  const nx = go ? go.replace('class="ks go"', 'class="kp-go"') : "";
  const acc = '<div class="kp-acc">' + nt + fp + '<span class="sp"></span><button class="kp-hide" data-a="' + hideAct + '" aria-label="Hide keypad"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button>' + nx + "</div>";
  return acc + '<div class="kp-grid ap">' + k(1) + k(2) + k(3) + k(4) + k(5) + k(6) + k(7) + k(8) + k(9) + dot + k(0) + del + "</div>";
}
// ----- Strength: day colour, the true average, a gold PR dot on the graph -----
function iwSample(s, it, ex) {
  const R = rowsFor(s, s.items.indexOf(it)), bw = ex.eq === "bw", top = bw ? 0 : ((R && R.rows[0] && R.rows[0].kg) || 20), st = top && top < 30 ? 0.5 : (ex.step || 2.5), rnd = iwSeed(it.ex), out = [], d0 = new Date(), n = 10;
  for (let q = 0; q < n; q++) {
    const wob = Math.sin(q * 1.9 + rnd() * 2) * .6 + (rnd() - .5) * .7, fr = Math.min(1, .82 + .15 * q / (n - 1) + wob * .035);
    const dt = new Date(d0); dt.setDate(d0.getDate() - (n - q) * 7 + Math.round(rnd() * 2));
    const reps = 8 + Math.round(rnd() * 3), kg = bw ? null : Math.max(st, Math.round(top * fr / st) * st);
    out.push({ d: dt.toISOString().slice(0, 10), sets: [{ kg, reps: bw ? Math.max(4, Math.round(8 + q * .6 + wob * 2)) : reps }, { kg, reps: Math.max(1, reps - 1) }, { kg, reps: Math.max(1, reps - 2) }] });
  }
  return out;
}
function iwStrength(s, it, ex) {
  let H = histFor(it.ex, s.id).slice(-12), demo = false; const bw = ex.eq === "bw", C = IWC[iwKind(s, s.items.indexOf(it))];
  if (H.length < 2) { H = iwSample(s, it, ex); demo = true; }
  const best = x => x.sets.reduce((a, b) => (bw ? b.reps > a.reps : ((b.kg || 0) > (a.kg || 0) || ((b.kg || 0) === (a.kg || 0) && b.reps > a.reps))) ? b : a);
  const B = H.map(best), V = B.map(b => bw ? b.reps : b.kg), U = bw ? "reps" : "kg";
  const DT = H.map(x => new Date(x.d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }));
  const AV = V.map((v, k) => { const w = V.slice(Math.max(0, k - 2), k + 1); return w.reduce((a, b) => a + b) / w.length; });
  const mean = V.reduce((a, b) => a + b) / V.length, pr = Math.max(...V), pk = V.lastIndexOf(pr), f = v => bw ? String(Math.round(v)) : fmtKg(Math.round(v * 10) / 10);
  IWSTR = { V, AV, DT, B, U, bw, f, pr, mean, C };
  const n = V.length, last = n - 1;
  return '<div class="iw-card iw-str" style="--sc:' + C[0] + '"><span class="ct">Strength' + (demo ? '<em class="iw-demo">Sample</em>' : "") + '</span><span class="cs">' + (bw ? "Most reps each workout" : "Heaviest set each workout") + "</span>"
    + '<div class="sc3"><div><span><i></i><em id="s3l">Last time</em></span><b class="pk" id="s3a">' + f(V[last]) + "<small>" + U + '</small></b></div>'
    + '<div><span><i class="g"></i>Average</span><b id="s3b">' + f(mean) + "<small>" + U + "</small></b></div>"
    + '<div><span><i class="y"></i>PR</span><b id="s3c">' + f(pr) + "<small>" + U + "</small></b></div></div>"
    + '<div class="sch" id="sch">' + iwChart(V, DT, AV, C, pk) + "</div></div>";
}
const IWCH = { W: 330, T: 22, Bm: 136, Lx: 8, Rx: 322 };
function iwChart(V, DT, AV, C, pk) {
  C = C || IWC.chest; const { W, T, Bm, Lx, Rx } = IWCH, n = V.length, all = V.concat(AV || []), lo = Math.min(...all), hi = Math.max(...all), pad = Math.max(1, (hi - lo) * .18), mn = lo - pad, mx = hi + pad;
  const X = k => Lx + k * (Rx - Lx) / Math.max(1, n - 1), Y = v => T + (1 - (v - mn) / (mx - mn)) * (Bm - T);
  const curve = arr => { const P = arr.map((v, k) => [X(k), Y(v)]); let d = "M" + P[0][0].toFixed(1) + " " + P[0][1].toFixed(1);
    for (let k = 0; k < P.length - 1; k++) { const a = P[k - 1] || P[k], b = P[k], c = P[k + 1], e = P[k + 2] || c;
      d += " C" + (b[0] + (c[0] - a[0]) / 6).toFixed(1) + " " + (b[1] + (c[1] - a[1]) / 6).toFixed(1) + " " + (c[0] - (e[0] - b[0]) / 6).toFixed(1) + " " + (c[1] - (e[1] - b[1]) / 6).toFixed(1) + " " + c[0].toFixed(1) + " " + c[1].toFixed(1); }
    return d; };
  const d = curve(V), da = AV ? curve(AV) : "";
  const lab = []; const add = (k, anc) => { if (k < 0 || k >= n) return; if (lab.some(l => DT[l.k] === DT[k] || Math.abs(X(l.k) - X(k)) < 70)) return; lab.push({ k, anc }); };
  add(0, "start"); add(n - 1, "end"); if (n >= 5) add(Math.round((n - 1) / 2), "middle");
  const tx = l => l.anc === "start" ? Lx - 2 : l.anc === "end" ? Rx + 2 : X(l.k);
  const px = pk >= 0 ? X(pk) : -99, py = pk >= 0 ? Y(V[pk]) : -99, pa = px > Rx - 14 ? "end" : px < Lx + 14 ? "start" : "middle";
  return '<svg viewBox="0 0 ' + W + " " + (Bm + 26) + '" width="100%" style="display:block;margin-top:4px;overflow:visible">'
    + '<defs><linearGradient id="sfv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C[1] + '" stop-opacity=".34"/><stop offset="1" stop-color="' + C[1] + '" stop-opacity="0"/></linearGradient>'
    + '<linearGradient id="sfh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".12" stop-color="#fff"/><stop offset=".88" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
    + '<mask id="sfm" maskContentUnits="userSpaceOnUse"><rect x="0" y="0" width="' + W + '" height="' + (Bm + 26) + '" fill="url(#sfh)"/></mask></defs>'
    + '<path d="' + d + " L" + Rx + " " + Bm + " L" + Lx + " " + Bm + ' Z" fill="url(#sfv)" mask="url(#sfm)"/>'
    + (da ? '<path d="' + da + '" fill="none" stroke="rgba(235,235,245,.5)" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 5"/>' : "")
    + '<path d="' + d + '" fill="none" stroke="' + C[0] + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
    + '<circle class="sdot" cx="' + X(n - 1).toFixed(1) + '" cy="' + Y(V[n - 1]).toFixed(1) + '" r="4.5" fill="' + C[0] + '" stroke="#1C1C1E" stroke-width="2.5"/>'
    + (pk >= 0 ? '<g class="sprg"><circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="5.5" fill="#FFD60A" stroke="#1C1C1E" stroke-width="2.5"/><text x="' + px.toFixed(1) + '" y="' + (py - 10).toFixed(1) + '" text-anchor="' + pa + '" class="sprt">PR</text></g>' : "")
    + '<g class="scrub" style="opacity:0"><line class="sl" x1="0" x2="0" y1="' + (T - 10) + '" y2="' + Bm + '" stroke="rgba(235,235,245,.45)" stroke-width="1"/>'
    + '<circle class="sp" r="5" fill="' + C[0] + '" stroke="#1C1C1E" stroke-width="2.5"/></g>'
    + lab.map(l => '<text x="' + tx(l).toFixed(1) + '" y="' + (Bm + 20) + '" class="sct" text-anchor="' + l.anc + '">' + DT[l.k] + "</text>").join("")
    + "</svg>";
}
function iwScrubBind() {
  const box = document.getElementById("sch"); if (!box || box._sb || !IWSTR) return; box._sb = 1;
  const S2 = IWSTR, n = S2.V.length, svg = box.querySelector("svg"), g = svg.querySelector(".scrub"), dot = svg.querySelector(".sdot");
  const { W, T, Bm, Lx, Rx } = IWCH, all = S2.V.concat(S2.AV), lo = Math.min(...all), hi = Math.max(...all), pad = Math.max(1, (hi - lo) * .18), mn = lo - pad, mx = hi + pad;
  const X = k => Lx + k * (Rx - Lx) / Math.max(1, n - 1), Y = v => T + (1 - (v - mn) / (mx - mn)) * (Bm - T);
  const l = $("#s3l"), a = $("#s3a"), u = "<small>" + S2.U + "</small>";
  let on = false, lastK = -1;
  const show = e => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, k = Math.max(0, Math.min(n - 1, Math.round((x - Lx) / ((Rx - Lx) / Math.max(1, n - 1)))));
    if (k === lastK) return; lastK = k;
    g.style.opacity = "1"; dot.style.opacity = "0"; g.querySelector(".sl").setAttribute("x1", X(k)); g.querySelector(".sl").setAttribute("x2", X(k));
    const sp = g.querySelector(".sp"); sp.setAttribute("cx", X(k)); sp.setAttribute("cy", Y(S2.V[k]));
    const bs = S2.B[k]; l.textContent = S2.DT[k]; a.innerHTML = S2.f(S2.V[k]) + u + (S2.bw ? "" : '<small class="rp">× ' + bs.reps + "</small>"); };
  const done = () => { on = false; lastK = -1; g.style.opacity = "0"; dot.style.opacity = "1"; l.textContent = "Last time"; a.innerHTML = S2.f(S2.V[n - 1]) + u; };
  box.addEventListener("pointerdown", e => { on = true; lastK = -1; show(e); });
  box.addEventListener("pointermove", e => { if (on || e.pointerType === "mouse") show(e); });
  ["pointerup", "pointercancel", "pointerleave"].forEach(ev => box.addEventListener(ev, done));
}
// ----- sheets: a back arrow instead of X; back goes to the sheet you came from -----
let SHSTK = [], SHCUR = null, SHBACK = false;
{ const _os = openSheet; openSheet = function (title, sub, html, opts) {
  const nm = (opts && opts.name) || title, open = $("#sheet").classList.contains("on");
  if (!SHBACK && open && SHCUR && SHEET && nm !== SHEET) SHSTK.push(SHCUR); if (!open) SHSTK = [];
  SHCUR = [title, sub, html, opts];
  const r = _os.apply(this, arguments);
  const sh = $("#sheet"); sh.classList.toggle("lst", nm === "iwlist" && !SHBACK && !open);
  if (nm === "iwlist") $$("#sheet .iw-lr").forEach((b, k) => b.style.setProperty("--k", k));
  return r; }; }
{ const _cs = closeSheet; closeSheet = function () { SHSTK = []; SHCUR = null; return _cs.apply(this, arguments); }; }
ACT.closeSheet = closeSheet;
ACT.sheetBack = () => { const p = SHSTK.pop(); if (!p) return closeSheet(); SHBACK = true; try { openSheet.apply(null, p); } finally { SHBACK = false; } haptic(); };
(() => { const b = document.querySelector("#sheet .shd .ib"); if (b) { b.dataset.a = "sheetBack"; b.setAttribute("aria-label", "Back"); b.innerHTML = IWI2.back; } })();

// =====================================================================================
// 15.12 (Nit, 18 Dec 06:01): Apple pause sheet, round glass buttons, swipe anywhere,
// History page, more chips, cool-down pictures, full how-to, smoother sheets and minimize,
// and a new day overview page.
// =====================================================================================
const IWTEAL = ["#5DE0E6", "#00BFCE", "#00474D"];
const iwKindDk = dk => (dk || "").startsWith("chest") ? "chest" : (dk || "").startsWith("back") ? "back" : (dk || "").startsWith("legs") ? "legs" : null;
const IWI3 = {
  resume: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M19.2 12.6A7.3 7.3 0 1 1 16.6 6.4"/><path d="M17.4 2.9v4.2h-4.2"/></svg>',
  all: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.5" cy="6.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="4.5" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="4.5" cy="17.5" r="1.3" fill="currentColor" stroke="none"/></svg>',
  end: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  last: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4M8.5 14h3"/></svg>',
  plates: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12h19"/><rect x="5.5" y="5" width="3.2" height="14" rx="1.2"/><rect x="15.3" y="5" width="3.2" height="14" rx="1.2"/><rect x="9.4" y="7.5" width="1.8" height="9" rx=".9"/><rect x="12.8" y="7.5" width="1.8" height="9" rx=".9"/></svg>',
  goal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>',
  chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  dots: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5.5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="18.5" cy="12" r="1.9"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5.5v13M5.5 12h13"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  stack: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5l8.5 4.5L12 12.5 3.5 8z"/><path d="M3.5 12.2L12 16.7l8.5-4.5M3.5 16.2L12 20.7l8.5-4.5"/></svg>'
};
// the workout time with hundredths, like Apple: 00:32.29, and 1:01:05.23 past an hour
const iwHund = ms => { const t = Math.max(0, ms), cs = Math.floor(t / 10) % 100, sec = Math.floor(t / 1000), h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60;
  return (h ? h + ":" + pad2(m) : pad2(m)) + ":" + pad2(sec % 60) + "." + pad2(cs); };
function iwPauseSheet() {
  const s = activeSession(); if (!s) return; const i = LOGI, inEx = i >= 0 && i < s.items.length, d = ' data-i="' + i + '"', t = iwHund(elapsed(s));
  let h = '<div class="pz-top"><button class="gl8 pz-go" data-a="pauseToggle" aria-label="Resume">' + IWI3.resume + '</button><div class="pz-t' + (t.length > 8 ? " lg" : "") + '" id="pzclock">' + t + '</div>'
    + '<button class="gl8" data-a="iwPzAll" aria-label="All exercises">' + IWI3.all + "</button></div>";
  h += '<button class="iw-sb red" data-a="finish">' + IWI3.end + "End Workout</button>";
  if (inEx) h += '<div class="iw-half"><button class="iw-sb" data-a="iwDropMenu">' + IWI.drop + 'Drop Set</button><button class="iw-sb" data-a="ssPick"' + d + ">" + IWI.ss + "Superset</button></div>";
  h += '<div class="iw-half">' + (inEx ? '<button class="iw-sb red2" data-a="removeEx"' + d + ">" + IWI.trash + "Remove</button>" : "") + '<button class="iw-sb" data-a="iwSettings">' + IWI.gear + "Settings</button></div>";
  openSheet("", "", '<div class="iw-sheet iw8 pz" style="' + iwVars(s) + '">' + h + "</div>", { ios: true, name: "iwpause" });
  iwPzTick();
}
function iwPzTick() {
  const el = document.getElementById("pzclock"), s = activeSession(); if (!el || !s || SHEET !== "iwpause") return;
  const t = iwHund(elapsed(s)); if (el.textContent !== t) { el.textContent = t; el.classList.toggle("lg", t.length > 8); }
  requestAnimationFrame(iwPzTick);
}
ACT.iwPzAll = () => { haptic(); ACT.iwList(); };
// the floating sheet and the pause sheet get the glass look; the pause sheet has no header
{ const _os3 = openSheet; openSheet = function (title, sub, html, opts) {
  const nm = (opts && opts.name) || title, sh = $("#sheet"), was = sh.classList.contains("on");
  sh.classList.toggle("pz", nm === "iwpause");
  const r = _os3.apply(this, arguments);
  // big lists: let the sheet slide up first, then the rows ease in
  if (!was && !SHBACK && (opts && opts.tall)) { sh.classList.remove("rise"); void sh.offsetWidth; sh.classList.add("rise"); $$(".sbody .iw-lr, .sbody .xp-r", sh).slice(0, 14).forEach((b, k) => b.style.setProperty("--k", k)); }
  return r; }; }

// the whole exercise page (card, chips, sets and graph) moves as one when you swipe anywhere on it
function vLog() {
  const s = activeSession(); LOGI = pickLogi(s);
  const kind = iwKind(s, LOGI), C = IWC[kind], P = pauseOf(s), sc = iwScore(s);
  let h = '<div class="iw" style="--d1:' + C[0] + ";--d2:" + C[1] + ";--d3:" + C[2] + '">';
  h += '<div class="iw-top"><span class="iw-ring" role="img" aria-label="Training score today ' + Math.round(sc * 100) + '">' + iwRing(44, 8, sc, C) + "</span>"
    + '<button class="iw-mn" data-a="iwMenu" aria-label="More">' + IWI.menu + "</button></div>";
  const dir = IWDIR; IWDIR = 0;
  h += '<div class="iw-sw' + (dir ? " in" + (dir > 0 ? "r" : "l") : "") + '" id="iwsw">';
  if (LOGI === s.items.length || LOGI === -1) h += iwPhase(s, LOGI === -1 ? "w" : "c", kind);
  else h += vExPage(s, LOGI, kind);
  h += "</div>";
  const endP = LOGI >= s.items.length;
  h += '<div class="iw-bar v8' + (P.at ? " paused" : "") + '" id="iwbar"><button class="iwb" data-a="iwPause" aria-label="' + (P.at ? "Resume" : "Pause") + '">' + (P.at ? IWI.play : IWI.pause) + "</button>"
    + '<div class="tm"><span class="clk"><span id="clock">' + fmtClock(elapsed(s)) + '</span></span><span class="rst"><small>REST</small><b id="restt">0:00</b></span></div>'
    + '<div class="rt"><button class="iwb sx" data-a="' + (endP ? "finish" : "iwSkip") + '" aria-label="' + (endP ? "Finish workout" : "Skip exercise") + '">' + (endP ? IWI.flag : IWI.skip) + "</button>"
    + '<button class="iwb sk" data-a="restSkip" aria-label="Skip rest">' + IWI.skip + "</button></div></div>";
  setTimeout(() => { paintRest(); iwBind(); }, 0);
  return h + "</div>";
}
function iwSwipe() {
  const w = $(".iw"); if (!w || w.dataset.sw) return; w.dataset.sw = "1";
  let x0 = null, y0 = 0, t0 = 0, lx = 0, lt = 0, v = 0, mv = false, dead = false;
  const sw = () => $("#iwsw"), W = () => innerWidth;
  const edge = dx => { const s = activeSession(); if (!s) return false; return (dx > 0 && LOGI <= -1) || (dx < 0 && LOGI >= s.items.length); };
  const put = dx => { const el = sw(); if (!el) return; const e = edge(dx) ? dx * .28 : dx;
    el.style.transition = "none"; el.style.transform = "translate3d(" + e.toFixed(1) + "px,0,0)"; el.style.opacity = String(1 - Math.min(.35, Math.abs(e) / W() * .6)); };
  w.addEventListener("touchstart", e => {
    const t = e.target; x0 = null; mv = false; dead = false;
    if (e.touches.length > 1 || SHEET || KP || t.closest(".iw-chips8,#sch,.iw-bar,#iwfix,input,textarea")) return;
    x0 = lx = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = lt = Date.now(); v = 0;
  }, { passive: true });
  w.addEventListener("touchmove", e => {
    if (x0 == null || dead) return; const x = e.touches[0].clientX, dx = x - x0, dy = e.touches[0].clientY - y0;
    if (!mv) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { dead = true; return; } if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15) mv = true; else return; }
    e.preventDefault(); const now = Date.now(); v = (x - lx) / Math.max(1, now - lt); lx = x; lt = now; put(dx);
  }, { passive: false });
  const end = e => {
    if (x0 == null) return; const dx = (e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientX : lx) - x0; x0 = null; if (!mv) return; mv = false;
    const el = sw(), go = !edge(dx) && (Math.abs(dx) > W() * .22 || (Math.abs(dx) > 30 && Math.abs(v) > .45 && Math.sign(v) === Math.sign(dx)));
    if (!el) return;
    if (!go) { el.style.transition = "transform .42s cubic-bezier(.32,.72,0,1),opacity .3s"; el.style.transform = ""; el.style.opacity = ""; return; }
    haptic(); el.style.transition = "transform .2s cubic-bezier(.4,0,1,1),opacity .2s"; el.style.transform = "translate3d(" + (dx < 0 ? -W() : W()) + "px,0,0)"; el.style.opacity = "0";
    setTimeout(() => iwFlip(dx < 0 ? 1 : -1), 170);
  };
  w.addEventListener("touchend", end, { passive: true }); w.addEventListener("touchcancel", end, { passive: true });
}
function iwFlip(dir) {
  const s = activeSession(); if (!s) return; const n = Math.max(-1, Math.min(s.items.length, LOGI + dir));
  const el = $("#iwsw"); if (n === LOGI) { if (el) { el.style.transition = "transform .35s cubic-bezier(.32,.72,0,1)"; el.style.transform = ""; el.style.opacity = ""; } return; }
  iwResume(s); IWPG = 0; IWDIR = dir; $("#page").scrollTop = 0; ACT.goEx({ dataset: { i: String(n) } }); IWDIR = 0;
}

// ----- history: real workouts, or a made-up sample (about 2.5 years) until there are two real ones -----
const iwISO = dt => dt.getFullYear() + "-" + pad2(dt.getMonth() + 1) + "-" + pad2(dt.getDate());
const iwDT = d => new Date(d + "T12:00:00");
const iwStepOf = (ex, top) => ex.eq === "bw" ? 1 : top && top < 30 ? (ex.eq === "db" ? 1 : 1.25) : (ex.step || 2.5);
// today's planned weight for this exercise, so the sample ends where you are now
function iwTopFor(exId) {
  const ex = getEx(exId) || {}; if (ex.eq === "bw") return 0;
  const s = activeSession();
  if (s) { const i = s.items.findIndex(it => it.ex === exId); if (i >= 0) { const R = rowsFor(s, i); if (R && R.rows[0] && R.rows[0].kg) return R.rows[0].kg; } }
  const H = histFor(exId); for (let k = H.length - 1; k >= 0; k--) { const m = Math.max(...H[k].sets.map(x => x.kg || 0)); if (m) return m; }
  return { bb: 60, smith: 50, db: 20, machine: 50, plate: 80, cable: 30 }[ex.eq] || 30;
}
const IWLONG = {};
function iwLong(exId) {
  const ex = getEx(exId) || {}, bw = ex.eq === "bw", top = iwTopFor(exId), key = exId + ":" + top;
  if (IWLONG[key]) return IWLONG[key];
  const rnd = iwSeed("long:" + exId), st = iwStepOf(ex, top), r = ex.r || [8, 12], out = [];
  const end = iwDT(iwISO(new Date())), start = new Date(end); start.setDate(end.getDate() - 7 * 130);
  const wd = Math.floor(rnd() * 6); let q = 0, brk = -1;
  for (let wk = 0; wk < 130; wk++) {
    if (brk < 0 && wk > 30 && wk < 90 && rnd() < .025) brk = wk + 2 + Math.floor(rnd() * 2);
    if (brk >= wk || (wk < 128 && rnd() < .12)) continue;
    const dt = new Date(start); dt.setDate(start.getDate() + wk * 7 + wd + (rnd() < .3 ? 1 : 0)); if (dt > end) continue;
    const p = wk / 129, wob = Math.sin(wk * .7 + rnd()) * .012 + (rnd() - .5) * .014, fr = Math.min(.975, (wk >= 117 ? .86 + .11 * (wk - 117) / 12 : .5 + .36 * wk / 117) + wob * 1.4);
    const kg = bw ? null : Math.max(st, Math.round(top * fr / st) * st), n = 3 + (rnd() < .35 ? 1 : 0), base = r[0] + Math.round(rnd() * (r[1] - r[0]));
    const sets = []; for (let k = 0; k < n; k++) sets.push({ kg, reps: bw ? Math.max(3, Math.round(5 + 9 * p + wob * 20) - k) : Math.max(r[0] - 1, base - Math.floor(k * .7) + (rnd() < .2 ? 1 : 0)), rir: Math.max(0, 3 - k) });
    out.push({ d: iwISO(dt), sets, sample: 1 }); q++;
  }
  return (IWLONG[key] = out);
}
// real history (today's sets too) or the sample
function iwHistAll(exId) {
  const s = activeSession(), H = histFor(exId, s ? s.id : undefined).map(x => ({ d: x.d, sets: x.sets }));
  if (s) { const now = sessionSets(s.id).filter(x => x.exId === exId); if (now.length) H.push({ d: s.d || iwISO(new Date()), sets: now, today: 1 }); }
  const past = H.filter(x => !x.today).length;
  if (past >= 2) return { H, demo: false };
  const t = H.find(x => x.today), L = iwLong(exId).filter(x => !t || x.d < t.d);
  return { H: t ? L.concat([t]) : L, demo: true };
}
// Strength card: the last 3 months
function iwSample(s, it, ex) { const L = iwLong(it.ex), from = new Date(); from.setDate(from.getDate() - 92); const f = iwISO(from); return L.filter(x => x.d >= f); }
function iwStrength(s, it, ex) {
  let H = histFor(it.ex, s.id), demo = false; const bw = ex.eq === "bw", C = IWC[iwKind(s, s.items.indexOf(it))];
  const from = new Date(); from.setDate(from.getDate() - 92); const f = iwISO(from), recent = H.filter(x => x.d >= f);
  H = recent.length >= 2 ? recent : H.slice(-12);
  if (H.length < 2) { H = iwSample(s, it, ex); demo = true; }
  const best = x => x.sets.reduce((a, b) => (bw ? b.reps > a.reps : ((b.kg || 0) > (a.kg || 0) || ((b.kg || 0) === (a.kg || 0) && b.reps > a.reps))) ? b : a);
  const B = H.map(best), V = B.map(b => bw ? b.reps : b.kg), U = bw ? "reps" : "kg";
  const DT = H.map(x => iwDT(x.d).toLocaleDateString("en-US", { month: "short", day: "numeric" }));
  const AV = V.map((v, k) => { const w = V.slice(Math.max(0, k - 2), k + 1); return w.reduce((a, b) => a + b) / w.length; });
  const mean = V.reduce((a, b) => a + b) / V.length, pr = Math.max(...V), pk = V.lastIndexOf(pr), fm = v => bw ? String(Math.round(v)) : fmtKg(Math.round(v * 10) / 10);
  IWSTR = { V, AV, DT, B, U, bw, f: fm, pr, mean, C };
  const n = V.length, last = n - 1;
  return '<div class="iw-card iw-str" style="--sc:' + C[0] + '"><span class="ct">Strength' + (demo ? '<em class="iw-demo">Sample</em>' : "") + '</span><span class="cs">' + (bw ? "Most reps each workout" : "Heaviest set each workout") + ", last 3 months</span>"
    + '<div class="sc3"><div><span><i></i><em id="s3l">Last time</em></span><b class="pk" id="s3a">' + fm(V[last]) + "<small>" + U + '</small></b></div>'
    + '<div><span><i class="g"></i>Average</span><b id="s3b">' + fm(mean) + "<small>" + U + "</small></b></div>"
    + '<div><span><i class="y"></i>PR</span><b id="s3c">' + fm(pr) + "<small>" + U + "</small></b></div></div>"
    + '<div class="sch" id="sch">' + iwChart(V, DT, AV, C, pk) + "</div></div>";
}

// ----- History page: every workout of one exercise, D W M 6M Y All, in the day colour from a workout,
// teal from the Exercises page -----
const IWHXR = ["D", "W", "M", "6M", "Y", "All"];
let IWHX = null;
const iwLong2 = d => iwDT(d).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
const iwShort = d => iwDT(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
const iwNum = v => Math.round(v).toLocaleString("en-US");
function iwNice(lo, hi, bw) {
  if (lo === hi) { lo -= bw ? 2 : 5; hi += bw ? 2 : 5; }
  const span = hi - lo, raw = span / 2, mag = Math.pow(10, Math.floor(Math.log10(raw))), st = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= raw) || raw;
  let a = Math.floor(lo / st) * st, b = Math.ceil(hi / st) * st; if (b - a < 2 * st) b = a + 2 * st; if (a < 0) a = 0;
  return [a, (a + b) / 2, b];
}
function iwHxChart(list, R, from, C, avgOn, bw) {
  const W = 340, T = 14, Bm = 172, Lx = 4, Rx = 300, Hh = 196;
  if (!list.length) return '<div class="hx-empty">No workouts in this time.</div>';
  const top = x => bw ? Math.max(...x.sets.map(z => z.reps)) : Math.max(...x.sets.map(z => z.kg || 0));
  // D: one bar per set of the last workout, its reps
  if (R === "D") {
    const ss = list[0].sets, mx = Math.max(8, ...ss.map(z => z.reps)), [, , hi] = iwNice(0, mx, true), bwid = Math.min(46, (Rx - Lx) / ss.length * .56);
    let g = ""; [0, hi / 2, hi].forEach(v => { const y = Bm - v / hi * (Bm - T); g += '<line x1="' + Lx + '" x2="' + Rx + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" class="hx-gl"/><text x="' + (Rx + 8) + '" y="' + (y + 4).toFixed(1) + '" class="hx-yt">' + v + "</text>"; });
    ss.forEach((z, k) => { const cx = Lx + (k + .5) * (Rx - Lx) / ss.length, y = Bm - z.reps / hi * (Bm - T);
      g += '<rect x="' + (cx - bwid / 2).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bwid.toFixed(1) + '" height="' + (Bm - y).toFixed(1) + '" rx="7" fill="url(#hxb)"/>'
        + '<text x="' + cx.toFixed(1) + '" y="' + (y - 8).toFixed(1) + '" class="hx-bt" text-anchor="middle">' + (bw ? z.reps : fmtKg(z.kg || 0) + " kg") + "</text>"
        + '<text x="' + cx.toFixed(1) + '" y="' + (Bm + 20) + '" class="hx-xt" text-anchor="middle">Set ' + (k + 1) + "</text>"; });
    IWHX = null;
    return '<svg class="hx-svg" viewBox="0 0 ' + W + " " + Hh + '"><defs><linearGradient id="hxb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C[0] + '"/><stop offset="1" stop-color="' + C[1] + '"/></linearGradient></defs>' + g + "</svg>";
  }
  const t0 = iwDT(R === "All" ? list[0].d : from).getTime(), t1 = iwDT(iwISO(new Date())).getTime() + (R === "W" ? 864e5 : 0), span = Math.max(864e5, t1 - t0);
  const V = list.map(top), [lo, md, hi] = iwNice(Math.min(...V), Math.max(...V), bw);
  const X = d => Lx + (iwDT(d).getTime() - t0) / span * (Rx - Lx), Y = v => T + (1 - (v - lo) / (hi - lo)) * (Bm - T);
  let g = "";
  [lo, md, hi].forEach(v => { const y = Y(v); g += '<line x1="' + Lx + '" x2="' + Rx + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" class="hx-gl"/><text x="' + (Rx + 8) + '" y="' + (y + 4).toFixed(1) + '" class="hx-yt">' + (bw ? v : fmtKg(v)) + "</text>"; });
  // the dates along the bottom
  const ticks = []; const s0 = new Date(t0), s1 = new Date(t1);
  if (R === "W") { for (let k = 0; k < 7; k++) { const dt = new Date(t0 + k * 864e5); ticks.push([dt.getTime() + 432e5, "SMTWTFS"[dt.getDay()]]); } }
  else if (R === "M") { for (let k = 0; k < 30; k += 7) { const dt = new Date(t0 + k * 864e5); ticks.push([dt.getTime(), iwShort(iwISO(dt))]); } }
  else if (R === "All" && span > 400 * 864e5) { for (let y = s0.getFullYear() + 1; y <= s1.getFullYear(); y++) ticks.push([new Date(y, 0, 1, 12).getTime(), String(y)]); }
  else { const dt = new Date(s0.getFullYear(), s0.getMonth() + 1, 1, 12); const step = R === "Y" || R === "All" ? 1 : 1;
    while (dt.getTime() < t1) { ticks.push([dt.getTime(), R === "6M" ? dt.toLocaleDateString("en-US", { month: "short" }) : dt.toLocaleDateString("en-US", { month: "short" })[0]]); dt.setMonth(dt.getMonth() + step); } }
  ticks.forEach(([t, lab]) => { const x = Lx + (t - t0) / span * (Rx - Lx); if (x < Lx - 1 || x > Rx + 1) return;
    g += '<line x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="' + T + '" y2="' + (Bm + 6) + '" class="hx-vl"/><text x="' + (x + (R === "W" ? 0 : 3)).toFixed(1) + '" y="' + (Bm + 20) + '" class="hx-xt"' + (R === "W" ? ' text-anchor="middle"' : "") + ">" + lab + "</text>"; });
  const P = list.map((x, k) => [X(x.d), Y(V[k])]);
  let d = "M" + P[0][0].toFixed(1) + " " + P[0][1].toFixed(1);
  if (P.length > 2) for (let k = 0; k < P.length - 1; k++) { const a = P[k - 1] || P[k], b = P[k], c = P[k + 1], e = P[k + 2] || c;
    d += " C" + (b[0] + (c[0] - a[0]) / 6).toFixed(1) + " " + (b[1] + (c[1] - a[1]) / 6).toFixed(1) + " " + (c[0] - (e[0] - b[0]) / 6).toFixed(1) + " " + (c[1] - (e[1] - b[1]) / 6).toFixed(1) + " " + c[0].toFixed(1) + " " + c[1].toFixed(1); }
  else for (let k = 1; k < P.length; k++) d += " L" + P[k][0].toFixed(1) + " " + P[k][1].toFixed(1);
  const pr = Math.max(...V), pk = V.lastIndexOf(pr), mean = V.reduce((a, b) => a + b, 0) / V.length;
  g += (P.length > 1 ? '<path d="' + d + " L" + P[P.length - 1][0].toFixed(1) + " " + Bm + " L" + P[0][0].toFixed(1) + " " + Bm + ' Z" fill="url(#hxf)"/>' : "")
    + '<path d="' + d + '" fill="none" stroke="' + C[0] + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
  if (P.length <= 18) P.forEach((p, k) => { if (k !== pk && k !== P.length - 1) g += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.2" fill="' + C[0] + '" stroke="#000" stroke-width="1.6"/>'; });
  if (avgOn) { const y = Y(mean); g += '<line x1="' + Lx + '" x2="' + Rx + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="rgba(235,235,245,.75)" stroke-width="1.6" stroke-dasharray="2 5" stroke-linecap="round"/>'; }
  const L = P[P.length - 1];
  g += '<circle cx="' + L[0].toFixed(1) + '" cy="' + L[1].toFixed(1) + '" r="4.8" fill="' + C[0] + '" stroke="#000" stroke-width="2.2"/>';
  { const p = P[pk]; g += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="5" fill="#FFD60A" stroke="#000" stroke-width="2.2"/>'; }
  g += '<g class="hx-scrub" style="opacity:0"><line class="hx-sl" y1="' + (T - 6) + '" y2="' + Bm + '" stroke="rgba(235,235,245,.5)" stroke-width="1"/><circle class="hx-sp" r="5.5" fill="' + C[0] + '" stroke="#000" stroke-width="2.2"/></g>';
  IWHX = { P, list, V, bw, W };
  return '<svg class="hx-svg" id="hxsvg" viewBox="0 0 ' + W + " " + Hh + '"><defs><linearGradient id="hxf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C[1] + '" stop-opacity=".38"/><stop offset="1" stop-color="' + C[1] + '" stop-opacity="0"/></linearGradient></defs>' + g + "</svg>";
}
function vIwHist() {
  const P = PAGE, ex = getEx(P.ex) || { n: P.ex }, bw = ex.eq === "bw", C = P.k ? IWC[P.k] : IWTEAL, R = P.r || "M";
  const { H, demo } = iwHistAll(P.ex), U = bw ? "reps" : "kg", f = v => bw ? String(Math.round(v)) : fmtKg(Math.round(v * 100) / 100);
  const top = x => bw ? Math.max(...x.sets.map(z => z.reps)) : Math.max(...x.sets.map(z => z.kg || 0));
  const better = (z, b) => bw ? z.reps > b.reps : (z.kg || 0) > (b.kg || 0) || ((z.kg || 0) === (b.kg || 0) && z.reps > b.reps);
  const best = x => x.sets.reduce((a, z) => better(z, a) ? z : a);
  const today = iwDT(iwISO(new Date())), days = { W: 7, M: 30, "6M": 182, Y: 365 }[R];
  let list, from = null;
  if (R === "D") list = H.slice(-1);
  else if (R === "All") list = H.slice();
  else { const fd = new Date(today); fd.setDate(fd.getDate() - days + 1); from = iwISO(fd); list = H.filter(x => x.d >= from); }
  // personal bests across all time, for the "New best" mark
  let run = -1; const isPB = {}; H.forEach(x => { const t = top(x); if (t > run && run >= 0) isPB[x.d] = 1; run = Math.max(run, t); });
  const back = '<button class="gl8 sm" data-a="pageBack" aria-label="Back">' + IWI2.back + "</button>";
  let h = '<div class="hx" style="--h1:' + C[0] + ";--h2:" + C[1] + ";--h3:" + C[2] + '"><div class="hx-nav">' + back + "<h1>" + esc(ex.n) + "</h1><span></span></div>";
  h += '<div class="hx-seg">' + IWHXR.map(r => '<button class="' + (r === R ? "on" : "") + '" data-a="iwHxR" data-r="' + r + '">' + r + "</button>").join("") + "</div>";
  const vals = list.map(top), mx = vals.length ? Math.max(...vals) : 0;
  const lab = R === "D" ? (list[0] ? (list[0].today ? "Today" : "Last workout") : "Last workout") : bw ? "Most reps" : "Top weight";
  const sub = !list.length ? "No workouts in this time" : R === "D" ? iwLong2(list[0].d) : (R === "All" ? iwShort(list[0].d) + ", " + list[0].d.slice(0, 4) : iwShort(from)) + " to today";
  h += '<div class="hx-hd"><span>' + lab + (demo ? '<em class="hx-demo">Sample</em>' : "") + "</span><b>" + (list.length ? f(mx) : "0") + "<small>" + U + "</small></b><i>" + sub + "</i></div>";
  h += '<div class="hx-ch" id="hxch">' + iwHxChart(list, R, from, C, !!P.avg, bw) + '<div class="hx-tip" id="hxtip" hidden></div></div>';
  if (R !== "D" && list.length) {
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    h += '<button class="hx-avg' + (P.avg ? " on" : "") + '" data-a="iwHxAvg"><span>Average</span>' + (P.avg ? "<b>" + f(mean) + " " + U + "</b>" : "<em>Show</em>") + "</button>";
  }
  if (list.length) {
    const all = list.flatMap(x => x.sets), bs = all.reduce((a, z) => better(z, a) ? z : a), e1 = bw ? 0 : Math.max(...all.map(z => iwE1(z.kg || 0, z.reps)));
    const sets = all.length, reps = all.reduce((a, z) => a + z.reps, 0), vol = all.reduce((a, z) => a + (z.kg || 0) * z.reps, 0);
    const spanD = R === "All" ? Math.max(7, (today - iwDT(list[0].d)) / 864e5) : R === "D" ? 7 : days, perW = list.length / (spanD / 7);
    const ch = list.length > 1 ? top(list[list.length - 1]) - top(list[0]) : 0;
    const tile = (t, v, c, s2) => '<div class="hx-t' + (c ? " c" : "") + '"><span>' + t + "</span><b>" + v + "</b>" + (s2 ? "<i>" + s2 + "</i>" : "") + "</div>";
    h += '<div class="hx-tiles">'
      + tile("Best set", (bw ? "" : f(bs.kg || 0) + " kg × ") + bs.reps + (bw ? " reps" : ""), 1)
      + (bw ? tile("Total reps", iwNum(reps), 1) : tile("Strongest 1 rep", "≈ " + fmtKg(Math.round(e1 * 2) / 2) + " kg", 1, "Worked out from your best set"))
      + tile("Workouts", String(list.length), 0, R === "D" ? "" : (perW >= .95 ? perW.toFixed(1) + " a week" : "About " + Math.max(1, Math.round(perW * 4.3)) + " a month"))
      + tile("Sets", String(sets), 0, (sets / list.length).toFixed(1) + " per workout")
      + (bw ? tile("Reps per set", (reps / sets).toFixed(1), 0) : tile("Weight lifted", iwNum(vol) + " kg", 0, iwNum(vol / list.length) + " kg per workout"))
      + tile(R === "D" ? "Reps" : "Change", R === "D" ? String(reps) : (list.length < 2 ? "First workout" : (ch ? (ch > 0 ? "+" : "−") + f(Math.abs(ch)) + " " + U : "No change")), 0, R === "D" || list.length < 2 ? "" : "Top set, first to last")
      + "</div>";
    if (!bw) {
      const B = [[1, 3, "1 to 3 reps"], [4, 6, "4 to 6 reps"], [7, 9, "7 to 9 reps"], [10, 12, "10 to 12 reps"], [13, 999, "13 reps or more"]];
      const rows = B.map(([a, b, t]) => { let m = null, dd = null; list.forEach(x => x.sets.forEach(z => { if (z.reps >= a && z.reps <= b && (!m || (z.kg || 0) > (m.kg || 0) || ((z.kg || 0) === (m.kg || 0) && z.reps > m.reps))) { m = z; dd = x.d; } })); return m ? '<div class="hx-rr"><span>' + t + "</span><b>" + f(m.kg || 0) + " kg × " + m.reps + "</b><i>" + iwShort(dd) + (dd.slice(0, 4) !== String(new Date().getFullYear()) ? ", " + dd.slice(0, 4) : "") + "</i></div>" : ""; }).join("");
      if (rows) h += '<h2 class="hx-h">Heaviest for each rep range</h2><div class="hx-box">' + rows + "</div>";
    }
    const shown = (P.more || 1) * 12, L = list.slice().reverse();
    h += '<h2 class="hx-h">Workouts<span>' + list.length + "</span></h2>";
    h += L.slice(0, shown).map(x => {
      const v = x.sets.reduce((a, z) => a + (z.kg || 0) * z.reps, 0), b = best(x);
      return '<div class="hx-s"><div class="hx-sh"><b>' + iwLong2(x.d) + "</b>" + (isPB[x.d] ? "<em>New best</em>" : "") + "<span>" + x.sets.length + (x.sets.length === 1 ? " set" : " sets") + (bw ? "" : " · " + iwNum(v) + " kg") + "</span></div>"
        + x.sets.map((z, k) => '<div class="hx-sr' + (z === b ? " top" : "") + '"><i>' + (k + 1) + "</i><b>" + (bw ? "Body weight" : f(z.kg || 0) + "<small>kg</small>") + "</b><span>" + z.reps + (z.p ? " + " + z.p + " partial" : "") + " reps</span>"
          + (z.rir != null && !x.sample ? '<em class="rir ' + iwRirC(z.rir) + '">' + iwRir(z.rir) + "</em>" : "") + "</div>").join("") + "</div>";
    }).join("");
    if (L.length > shown) h += '<button class="hx-more" data-a="iwHxMore">Show ' + Math.min(12, L.length - shown) + " more</button>";
  }
  return h + '<div style="height:calc(var(--sab) + 40px)"></div></div>';
}
function iwHxBind() {
  const svg = document.getElementById("hxsvg"), tip = document.getElementById("hxtip"); if (!svg || !IWHX || svg._b) return; svg._b = 1;
  const D = IWHX, g = svg.querySelector(".hx-scrub"), u = D.bw ? " reps" : " kg";
  const show = e => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * D.W; let k = 0, bd = 1e9;
    D.P.forEach((p, q) => { const dd = Math.abs(p[0] - x); if (dd < bd) { bd = dd; k = q; } });
    const p = D.P[k]; g.style.opacity = "1"; g.querySelector(".hx-sl").setAttribute("x1", p[0]); g.querySelector(".hx-sl").setAttribute("x2", p[0]);
    const sp = g.querySelector(".hx-sp"); sp.setAttribute("cx", p[0]); sp.setAttribute("cy", p[1]);
    const x0 = D.list[k], b = x0.sets.reduce((a, z) => (D.bw ? z.reps > a.reps : (z.kg || 0) > (a.kg || 0) || ((z.kg || 0) === (a.kg || 0) && z.reps > a.reps)) ? z : a);
    tip.innerHTML = "<span>" + iwLong2(x0.d) + "</span><b>" + (D.bw ? b.reps + " reps" : fmtKg(b.kg || 0) + " kg × " + b.reps) + "</b>"; tip.hidden = false;
    const px = p[0] / D.W * r.width; tip.style.left = Math.max(6, Math.min(r.width - tip.offsetWidth - 6, px - tip.offsetWidth / 2)) + "px"; };
  const done = () => { g.style.opacity = "0"; tip.hidden = true; };
  svg.addEventListener("pointerdown", show); svg.addEventListener("pointermove", e => { if (e.buttons || e.pointerType !== "mouse") show(e); });
  ["pointerup", "pointercancel", "pointerleave"].forEach(ev => svg.addEventListener(ev, done));
}
{ const _rp12 = renderPage; renderPage = function () {
  const r = _rp12.apply(this, arguments);
  if (PAGE && PAGE.kind === "iwhx") { const pg = $("#page"), y = pg.scrollTop; pg.innerHTML = vIwHist(); pg.dataset.c = ""; if (arguments[0]) pg.scrollTop = y; iwHxBind(); }
  return r; }; }
ACT.iwHxR = el => { if (!PAGE || PAGE.kind !== "iwhx") return; PAGE.r = el.dataset.r; PAGE.more = 1; haptic(); renderPage(true); };
ACT.iwHxAvg = () => { if (!PAGE || PAGE.kind !== "iwhx") return; PAGE.avg = !PAGE.avg; haptic(); renderPage(true); };
ACT.iwHxMore = () => { if (!PAGE || PAGE.kind !== "iwhx") return; PAGE.more = (PAGE.more || 1) + 1; renderPage(true); };
ACT.iwHist = el => { const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i]; closeSheet(); haptic(); openPage({ kind: "iwhx", ex: it.ex, k: iwKind(s, i), r: "M" }); };
// the Exercises page opens the same page in teal
ACT.n4exd = el => { const nm = el.dataset.x, e = allExercises().find(x => x.n === nm) || EXERCISES.find(x => x.n.toLowerCase() === String(nm).toLowerCase()); if (!e) return; haptic(); openPage({ kind: "iwhx", ex: e.id, k: null, r: "M" }); };

// ----- three more chips: Last Time, Goal, Plates (barbell and plate machines only) -----
const IWPLATE_EQ = ["bb", "smith", "plate"];
function iwChipsMore(s, i, it) {
  const d = ' data-i="' + i + '"', nt = iwNoteOf(it.ex), ex = getEx(it.ex) || {};
  return '<button data-a="iwHist"' + d + ">" + IWI2.hist + "History</button>"
    + '<button data-a="iwLast"' + d + ">" + IWI3.last + "Last Time</button>"
    + '<button data-a="iwGoal"' + d + ">" + IWI3.goal + "Goal</button>"
    + '<button class="' + (nt ? "has" : "") + '" data-a="iwNote"' + d + ">" + IWI2.note + "Notes</button>"
    + '<button data-a="iwRest"' + d + ">" + IWI2.rest + "Rest " + iwRestTxt(iwRestOf(s, i)) + "</button>"
    + (IWPLATE_EQ.includes(ex.eq) ? '<button data-a="iwPlates"' + d + ">" + IWI3.plates + "Plates</button>" : "")
    + '<button data-a="swapEx"' + d + ">" + IWI.swap + "Swap</button>"
    + '<button data-a="iwRec"' + d + ">" + IWI2.rec + "Records</button>";
}
const iwAgo = d => { const n = Math.round((iwDT(iwISO(new Date())) - iwDT(d)) / 864e5); return n <= 0 ? "today" : n === 1 ? "yesterday" : n < 14 ? n + " days ago" : n < 60 ? Math.round(n / 7) + " weeks ago" : Math.round(n / 30) + " months ago"; };
const iwSetTxt = (z, bw) => (bw ? "" : fmtKg(z.kg || 0) + " kg × ") + z.reps + (bw ? " reps" : "");
ACT.iwLast = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i], ex = getEx(it.ex) || {}, bw = ex.eq === "bw", H = histFor(it.ex, s.id), L = H[H.length - 1];
  let body;
  if (!L) body = '<p class="iw-empty8">This is your first time doing ' + esc(ex.n || "this exercise") + ". Next time, this shows what you did today.</p>";
  else {
    const now = sessionSets(s.id).filter(x => x.exId === it.ex).sort((a, b) => a.idx - b.idx);
    body = '<div class="lt-hd"><b>' + iwLong2(L.d) + "</b><span>" + iwAgo(L.d) + "</span></div><div class=\"iw-mg\">"
      + L.sets.map((z, k) => { const t = now[k]; let tag = "";
        if (t) { const up = bw ? t.reps - z.reps : ((t.kg || 0) - (z.kg || 0)) || (t.reps - z.reps) / 100; tag = up > 0 ? '<em class="up">Beat it</em>' : up < 0 ? '<em class="dn">Lower today</em>' : '<em>Matched</em>'; }
        return '<div class="iw-mr lt-r"><i>' + (k + 1) + "</i><b>" + iwSetTxt(z, bw) + "</b>" + (z.rir != null ? '<span class="rir ' + iwRirC(z.rir) + '">' + iwRir(z.rir) + "</span>" : "<span></span>") + tag + "</div>"; }).join("") + "</div>"
      + '<p class="iw-cap">Each set you log today is marked against the same set last time.</p>';
  }
  openSheet("Last Time", ex.n || "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + body + "</div>", { ios: true, name: "iwlast" });
};
// what to aim for today, from last time and the rep range: more reps first, then more weight
function iwGoalOf(s, i) {
  const it = s.items[i], ex = getEx(it.ex) || {}, bw = ex.eq === "bw", r = (it.rr && it.rr[0]) || ex.r || [8, 12], H = histFor(it.ex, s.id), L = H[H.length - 1];
  const R = rowsFor(s, i), plan = R && R.rows[0] ? { kg: R.rows[0].kg || 0, reps: R.rows[0].reps || r[0] } : { kg: 0, reps: r[0] };
  if (!L) return { from: null, a: plan, why: "No workout to beat yet. Start with today's plan and make every rep clean." };
  const b = L.sets.reduce((a, z) => (bw ? z.reps > a.reps : (z.kg || 0) > (a.kg || 0) || ((z.kg || 0) === (a.kg || 0) && z.reps > a.reps)) ? z : a);
  const st = iwStepOf(ex, b.kg);
  if (bw) return { from: b, a: { kg: 0, reps: b.reps + 1 }, why: "Last time your best set was " + b.reps + " reps. Get one more rep with the same clean form." };
  if (b.reps >= r[1]) return { from: b, a: { kg: (b.kg || 0) + st, reps: r[0] }, alt: { kg: b.kg || 0, reps: b.reps + 1 },
    why: "You hit " + b.reps + " reps last time, the top of your " + r[0] + " to " + r[1] + " range. Time to add " + fmtKg(st) + " kg and start again at " + r[0] + " reps." };
  return { from: b, a: { kg: b.kg || 0, reps: b.reps + 1 }, alt: { kg: (b.kg || 0) + st, reps: r[0] },
    why: "Stay at " + fmtKg(b.kg || 0) + " kg and get one more rep than last time. When you reach " + r[1] + " reps, add weight." };
}
ACT.iwGoal = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i], ex = getEx(it.ex) || {}, bw = ex.eq === "bw", G = iwGoalOf(s, i);
  let h = '<div class="gl-card"><span>Aim for today</span><b>' + (bw ? G.a.reps + "<small>reps</small>" : fmtKg(G.a.kg) + "<small>kg</small> × " + G.a.reps) + "</b>"
    + (G.from ? "<i>Last time: " + iwSetTxt(G.from, bw) + "</i>" : "") + "</div>";
  h += '<p class="gl-why">' + esc(G.why) + "</p>";
  if (G.alt) h += '<div class="iw-mg"><div class="iw-mr iw-rr"><span class="m"><b>Other way to beat it</b><span>If the jump feels too big or too small</span></span><em>' + iwSetTxt(G.alt, bw) + "</em></div></div>";
  h += '<button class="iw-sb pri" data-a="iwGoalUse" data-i="' + i + '" data-kg="' + G.a.kg + '" data-r="' + G.a.reps + '">Use for my next set</button>';
  openSheet("Goal", ex.n || "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + h + "</div>", { ios: true, name: "iwgoal" });
};
ACT.iwGoalUse = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, R = rowsFor(s, i); if (!R) return;
  let k = R.rows.findIndex((r, q) => !R.logged[q]); if (k < 0) k = R.rows.length - 1;
  const key = s.id + ":" + i + ":" + k, ex = getEx(s.items[i].ex) || {};
  DRAFT[key] = Object.assign({}, DRAFT[key] || {}, ex.eq === "bw" ? {} : { kg: String(fmtKg(+el.dataset.kg)) }, { reps: String(el.dataset.r) });
  haptic(); closeSheet(); renderPage(true);
};
// plate maths: what to put on each side
const IWPC = { 25: "#FF453A", 20: "#0A84FF", 15: "#FFD60A", 10: "#30D158", 5: "#F2F2F7", 2.5: "#FF9F0A", 1.25: "#8E8E93" };
const iwBarKey = ex => "nitfit:bar:" + ex;
function iwPlateTarget(s, i) {
  const R = rowsFor(s, i); if (!R) return 0; let k = R.rows.findIndex((r, q) => !R.logged[q]); if (k < 0) k = R.rows.length - 1;
  const D = DRAFT[s.id + ":" + i + ":" + k] || {}; return +(D.kg != null && D.kg !== "" ? D.kg : (R.rows[k] && R.rows[k].kg) || 0);
}
ACT.iwPlates = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i], ex = getEx(it.ex) || {};
  let bar; try { bar = localStorage.getItem(iwBarKey(it.ex)); } catch (_) {} bar = bar != null ? +bar : ex.eq === "bb" ? 20 : ex.eq === "smith" ? 15 : 0;
  const tg = el.dataset.t != null ? +el.dataset.t : iwPlateTarget(s, i), per = Math.max(0, (tg - bar) / 2);
  let left = per; const P = []; [25, 20, 15, 10, 5, 2.5, 1.25].forEach(p => { while (left >= p - 1e-6) { P.push(p); left = Math.round((left - p) * 100) / 100; } });
  const H = { 25: 96, 20: 96, 15: 84, 10: 70, 5: 52, 2.5: 42, 1.25: 34 }, Wd = { 25: 14, 20: 13, 15: 12, 10: 11, 5: 9, 2.5: 8, 1.25: 7 };
  let x = 0, sv = ""; P.forEach(p => { const w = Wd[p], h2 = H[p];
    sv += '<rect x="' + (172 + x) + '" y="' + (60 - h2 / 2) + '" width="' + w + '" height="' + h2 + '" rx="3" fill="' + IWPC[p] + '"/><rect x="' + (148 - x - w) + '" y="' + (60 - h2 / 2) + '" width="' + w + '" height="' + h2 + '" rx="3" fill="' + IWPC[p] + '"/>'; x += w + 2; });
  const svg = '<svg viewBox="0 0 320 120" class="pl-svg"><rect x="8" y="56" width="304" height="8" rx="4" fill="#636366"/><rect x="140" y="48" width="8" height="24" rx="2" fill="#8E8E93"/><rect x="172" y="48" width="8" height="24" rx="2" fill="#8E8E93" opacity="0"/>'
    + '<rect x="148" y="54" width="24" height="12" rx="3" fill="#AEAEB2"/>' + sv + "</svg>";
  const cnt = {}; P.forEach(p => cnt[p] = (cnt[p] || 0) + 1);
  let h = '<div class="pl-top"><button class="gl8 sm" data-a="iwPlates" data-i="' + i + '" data-t="' + Math.max(bar, tg - 2.5) + '" aria-label="Less">−</button><div class="pl-t"><b>' + fmtKg(tg) + "<small>kg</small></b><span>total on the bar</span></div>"
    + '<button class="gl8 sm" data-a="iwPlates" data-i="' + i + '" data-t="' + (tg + 2.5) + '" aria-label="More">+</button></div>' + svg;
  h += '<div class="iw-mg">' + (P.length ? Object.keys(cnt).map(Number).sort((a, b) => b - a).map(p => '<div class="iw-mr pl-r"><i style="background:' + IWPC[p] + '"></i><b>' + fmtKg(p) + " kg plate</b><em>" + cnt[p] + " each side</em></div>").join("") : '<div class="iw-mr pl-r"><b>No plates, just the bar</b></div>')
    + (left > 0 ? '<div class="iw-mr pl-r"><b>Closest you can load</b><em>' + fmtKg(tg - left * 2) + " kg</em></div>" : "") + "</div>";
  h += '<p class="iw-cap">Bar weight</p><div class="iw-seg">' + [[20, "20 kg"], [15, "15 kg"], [10, "10 kg"], [0, "None"]].map(([v, n]) => '<button class="' + (v === bar ? "on" : "") + '" data-a="iwPlBar" data-i="' + i + '" data-v="' + v + '" data-t="' + tg + '">' + n + "</button>").join("") + "</div>";
  openSheet("Plates", ex.n || "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + h + "</div>", { ios: true, name: "iwplates", keep: true });
};
ACT.iwPlBar = el => { const s = activeSession(); if (!s) return; const it = s.items[+el.dataset.i]; try { localStorage.setItem(iwBarKey(it.ex), el.dataset.v); } catch (_) {} haptic(); ACT.iwPlates(el); };

// ----- Info: two tabs (History has its own page now), a full how-to for every exercise -----
ACT.infoSheet = el => {
  if (el.dataset.ex) INFO_ID = el.dataset.ex; INFOTAB = el.dataset.tab === "Details" ? "Details" : "Instructions";
  const id = INFO_ID, e = getEx(id) || { n: id, r: [8, 12], rest: 90 }, tags = tagsOf(id), T = HOWTO[id];
  let h = '<div class="ptabs sheet-tabs">' + ["Instructions", "Details"].map(t => '<button class="' + (t === INFOTAB ? "on" : "") + '" data-a="infoSheet" data-tab="' + t + '">' + t + "</button>").join("") + "</div>";
  if (INFOTAB === "Instructions") {
    h += '<div class="if-pic"><img alt="" src="' + iwHero(id) + '" onerror="this.onerror=null;this.src=\'' + exThumbSrc(id) + '\'"></div>';
    if (T) h += '<h4 class="if-h">How to do it</h4><p class="if-p">' + esc(T.how) + '</p><h4 class="if-h">Do it better</h4><p class="if-p">' + esc(T.tips) + "</p>";
    else h += '<h4 class="if-h">How to do it</h4><p class="if-p">' + esc(e.cue || "Move slowly and with control through the full range. Stop the set when your form starts to slip.") + "</p>";
    h += '<div class="if-kv"><div><span>Reps</span><b>' + e.r[0] + " to " + e.r[1] + (e.t ? " seconds" : "") + (e.each ? ", each side" : "") + '</b></div><div><span>Rest</span><b>' + fmtRest(e.rest || 90) + "</b></div></div>";
  } else {
    h += '<div class="tm" style="margin-top:12px">' + tags.map((m, k) => '<button class="tmc press" data-a="muscle" data-m="' + esc(m) + '"><div class="thumb">' + muscleThumb(m) + "</div><div><b>" + esc(m) + "</b><span>" + (k ? "Helps" : "Main muscle") + "</span></div></button>").join("") + "</div>";
    const row = (a, b) => '<div class="kv"><span>' + a + "</span><b>" + b + "</b></div>";
    h += '<div class="sl">About this exercise</div>'
      + row("Type", e.kind === "c" ? "Big lift (many muscles)" : e.kind === "core" ? "Core" : "Single muscle")
      + row("Equipment", EQ_NAME[e.eq] || e.eq || "None")
      + row("Sides", e.each ? "One side at a time" : "Both sides at once")
      + row("You log", e.t ? "Time" : e.eq === "bw" ? "Reps" : "Weight and reps")
      + row("Weight jumps", e.eq === "bw" ? "Body weight only" : fmtKg(e.step || 2.5) + " kg")
      + row("Rep range", e.r[0] + " to " + e.r[1] + (e.t ? " seconds" : " reps"))
      + row("Rest between sets", fmtRest(e.rest || 90));
  }
  openSheet(e.n, "", h, { tall: true, name: "info" });
};
// ----- Cool-down: a picture for every stretch, drawn like Apple's workout figures -----
const IWFIG = b => '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + b + "</svg>";
const IWHEAD = (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="4.3" fill="currentColor" stroke="none"/>';
const IWCOOL = {}; // 15.13: the stick figures are gone; rows show numbers like the warm-up
const IWCOOLHD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 12L12.00 2.50M12.00 6.30L14.14 3.92M12.00 6.30L9.86 3.92M12 12L3.77 7.25M7.06 9.15L6.07 6.11M7.06 9.15L3.93 9.82M12 12L3.77 16.75M7.06 14.85L3.93 14.18M7.06 14.85L6.07 17.89M12 12L12.00 21.50M12.00 17.70L9.86 20.08M12.00 17.70L14.14 20.08M12 12L20.23 16.75M16.94 14.85L17.93 17.89M16.94 14.85L20.07 14.18M12 12L20.23 7.25M16.94 9.15L20.07 9.82M16.94 9.15L17.93 6.11"/></svg>';
function iwPhase(s, w, kind) {
  const P = IWPH[w], L = iwPhList(s, w), done = fixDone(s, w, L.length), n = done.filter(Boolean).length, cool = w === "c";
  let h = '<div class="iw-mc kd-' + (kind || iwKind(s, 0)) + " iw-ph" + (cool ? " cool" : "") + '"><div class="phic">' + (cool ? IWCOOLHD : IWI.fire) + '</div><div class="tx">'
    + '<button class="no" data-a="iwList">' + P.eyebrow + "</button><h2>" + P.title + '</h2><span class="ps">' + (n ? n + " of " + L.length + " done" : P.sub) + "</span></div></div>";
  h += '<div class="iw-pages one" id="iwpages"><section class="iw-page"><div class="iw-list">';
  L.forEach((m, k) => { h += '<div class="iw-row ph' + (cool ? " fig" : "") + (done[k] ? " iwd done" : "") + (k ? " sep" : "") + '">' + (cool && IWCOOL[m[0]] ? '<span class="pf">' + IWCOOL[m[0]] + "</span>" : '<span class="no">' + (k + 1) + "</span>")
    + '<span class="m"><b>' + esc(m[0]) + "</b><span>" + esc(m[1]) + '</span></span><button class="ck" data-a="fix" data-k="' + w + k + '" aria-label="' + (done[k] ? "Done" : "Mark done") + '"><span>' + IWI.check + "</span></button></div>"; });
  h += "</div></section></div>";
  return h;
}
// the exercise list: the cool-down row gets its own picture too
{ const _il = ACT.iwList; ACT.iwList = function () { const r = _il.apply(this, arguments); const rows = $$("#sheet .iw-lr"); const last = rows[rows.length - 1]; if (last) { const t = last.querySelector(".iw-lt.w"); if (t) t.innerHTML = IWCOOLHD; } return r; }; }

// ----- the day page (tap today's card once): our own page, in the day colour -----
function vPreview(dk) {
  const d = today(), items = itemsForDay(dk, d), lab = ssLabels(items), wk = programWeek(d), kind = iwKindDk(dk) || "chest", C = IWC[kind];
  const mus = {}; let sets = 0;
  items.forEach(it => { const m = tagsOf(it.ex)[0]; mus[m] = mus[m] || { ex: 0, sets: 0 }; mus[m].ex++; mus[m].sets += it.n; sets += it.n; });
  const mins = 10 + Math.round(items.reduce((a, it) => a + it.n * (((getEx(it.ex) || {}).rest || 90) + 45), 0) / 60) + 5;
  const act = activeSession(), mine = act && act.dayKey === dk, art = typeof w7img === "function" ? w7img(dk) : "";
  const wd = new Date().toLocaleDateString("en-US", { weekday: "long" });
  let h = '<div class="dv" style="--d1:' + C[0] + ";--d2:" + C[1] + ";--d3:" + C[2] + '">';
  h += '<div class="dv-nav"><button class="gl8 sm" data-a="pageBack" aria-label="Back">' + IWI2.back + '</button><span class="dv-nt">' + esc(DAYS[dk].name) + '</span><button class="gl8 sm" data-a="prevMenu" data-day="' + dk + '" aria-label="Options">' + IWI3.dots + "</button></div>";
  // the big card
  h += '<div class="dv-hero kd-' + kind + '">' + (art ? '<img class="dv-art' + (kind === "legs" ? " l" : "") + '" alt="" src="' + art + '">' : "") + '<div class="dv-tx"><span class="dv-ey">' + (mine ? "In progress" : wd + " · Week " + wk) + "</span><h1>" + esc(DAYS[dk].name) + "</h1>"
    + '<div class="dv-st"><div><b>' + items.length + "</b><span>Exercises</span></div><div><b>" + sets + "</b><span>Sets</span></div><div><b>" + mins + "</b><span>Minutes</span></div></div></div></div>";
  // muscles, biggest first, with a bar for how much of the day each one gets
  const ms = Object.keys(mus).sort((a, b) => mus[b].sets - mus[a].sets), top = Math.max(1, ...ms.map(m => mus[m].sets));
  h += '<h2 class="dv-h">Muscles today</h2><div class="dv-mus">' + ms.map(m => '<button class="dv-m" data-a="muscle" data-m="' + esc(m) + '"><span class="dv-mt">' + muscleThumb(m) + '</span><span class="dv-mm"><b>' + esc(m) + "</b><span>" + mus[m].sets + " sets" + '</span><i><em style="width:' + Math.round(mus[m].sets / top * 100) + '%"></em></i></span></button>').join("") + "</div>";
  // the plan
  h += '<div class="dv-eh"><h2 class="dv-h">Plan</h2><button class="gl8 sm" data-a="addExDay" data-day="' + dk + '" aria-label="Add exercise">' + IWI3.plus + "</button></div>";
  h += '<div class="dv-list"><div class="dv-r ph"><span class="dv-ic">' + IWI.fire + '</span><span class="dv-m2"><b>Warm-up</b><span>4 moves · about 5 min</span></span></div>';
  items.forEach((it, i) => {
    const ex = exFor(it); if (!ex) return;
    const rt = rirFor(ex, it, wk, it.n), rr = k => { const x = it.rr && it.rr[k] ? it.rr[k] : ex.r; return x[0] === x[1] ? String(x[0]) : x[0] + "-" + x[1]; };
    h += '<div class="dv-r' + (lab[i] ? " ss" : "") + '"><span class="dv-th">' + thumbFor(it.ex) + '</span><span class="dv-m2">' + (lab[i] ? '<em class="dv-ss">Superset ' + lab[i] + "</em>" : "")
      + "<b>" + esc(ex.n) + "</b><span class=\"dv-sub\">" + it.n + " sets · " + rr(0) + (ex.t ? " sec" : " reps") + (ex.each ? " each side" : "") + " · " + esc(tagsOf(it.ex).slice(0, 3).join(", ")) + "</span>"
      + '<span class="dv-sets">' + rt.map((r, k) => '<i class="' + iwRirC(r) + '"><small>' + (k + 1) + "</small>" + rr(k) + "<u>" + iwRir(r) + "</u></i>").join("") + "</span></span>"
      + '<button class="dv-k" data-a="exOpts" data-i="' + i + '" data-day="' + dk + '" aria-label="Options">' + IWI3.dots + "</button></div>";
  });
  h += '<div class="dv-r ph"><span class="dv-ic">' + IWCOOLHD + '</span><span class="dv-m2"><b>Cool-down</b><span>4 stretches · about 5 min</span></span></div></div>';
  h += '<p class="dv-key"><i class="rr"></i>Close to failure <i class="ry"></i>2 to 4 reps left <i class="rg"></i>Easy</p>';
  h += '<div style="height:calc(var(--sab) + 110px)"></div></div>';
  h += '<div class="dv-go kd-' + kind + '" style="--d1:' + C[0] + ";--d2:" + C[1] + '">' + (act ? (mine ? '<button class="dv-btn" data-a="resume">Resume Workout</button>' : '<button class="dv-btn soft" data-a="resume">Resume ' + esc(act.name) + "</button>")
    : '<button class="dv-btn" data-a="start" data-day="' + dk + '">Start Workout</button>') + "</div>";
  return h;
}
// test aid: ?slowmo plays the open and close moves slowly, to check them frame by frame
if (/slowmo/.test(location.search)) { const _an = Element.prototype.animate; Element.prototype.animate = function () { const a = _an.apply(this, arguments); try { a.playbackRate = .12; } catch (_) {} return a; }; }

// =====================================================================================
// 15.13 (Nit, 18 Dec 11:30): Apple-style figures for every warm-up and cool-down move, real glass pause card,
// real 3D plates with last time, Strength show/hide, graph like Scale weight, Records page, sample data in
// every chip, superset with any exercise, Apple Music pull-down
// =====================================================================================
// Apple Workout style figures: a solid round head, a thick torso and rounded limbs. Where a limb passes over
// another part there is a thin gap, like Apple's pictograms; where it joins the body it flows in with no gap.
let IWFIGN = 0;
function iwFig(F) {
  const id = "ifg" + (++IWFIGN), G = 1.6, LW = F.lw || 4.8, TW = F.tw || 8.6, HR = F.hr || 4.7;
  const pd = L => typeof L === "string" ? L : "M" + L.map(p => (+p[0]).toFixed(2) + " " + (+p[1]).toFixed(2)).join("L");
  const pts = L => L.p || L;
  // the part of a limb that can cross other parts: everything past its first few units
  const trim = (L, t) => { const P = pts(L); if (typeof P === "string") return P; const a = P[0], b = P[1], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= t + .5) return P.slice(1).length > 1 ? P.slice(1) : [b, b]; const f = t / d; return [[a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]].concat(P.slice(1)); };
  const seg = (L, w) => '<path d="' + pd(pts(L)) + '" stroke-width="' + (L.w || w) + '"/>';
  const ko = (L, w, t) => '<path d="' + pd(t ? trim(L, L.t != null ? L.t : t) : pts(L)) + '" stroke-width="' + ((L.w || w) + 2 * G) + '"/>';
  const head = (r, k) => '<circle cx="' + F.head[0] + '" cy="' + F.head[1] + '" r="' + r + '"' + (k ? "" : ' fill="currentColor"') + ' stroke="none"/>';
  const fr = F.front || [], bk = F.back || [], pb = F.pb || [], pf = F.pf || [], torso = F.torso ? [F.torso] : [];
  const kF = fr.map(L => ko(L, LW, 5.5)).join("") + pf.map(L => ko(L, 2.2, 0)).join("");
  const kB = head(HR + G, 1) + (F.tk ? torso.map(L => tor(L, G)).join("") : "") + kF;
  const mask = (k, inner) => '<mask id="' + id + k + '" maskUnits="userSpaceOnUse" x="-6" y="-6" width="60" height="60"><rect x="-6" y="-6" width="60" height="60" fill="#fff"/><g fill="#000" stroke="#000" stroke-linecap="round" stroke-linejoin="round">' + inner + "</g></mask>";
  const quad = (L, w, g) => { const P = pts(L); if (typeof P === "string") return null; const a = P[0], b = P[P.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, ws = (w * 1.14) / 2 - 2 + g, wh = (w * .84) / 2 - 2 + g, ux = dx / d * 2.2, uy = dy / d * 2.2;
    const A = [a[0] - ux, a[1] - uy], B = [b[0] + ux, b[1] + uy], q = [[A[0] + nx * ws, A[1] + ny * ws], [B[0] + nx * wh, B[1] + ny * wh], [B[0] - nx * wh, B[1] - ny * wh], [A[0] - nx * ws, A[1] - ny * ws]];
    return '<path d="M' + q.map(p => p[0].toFixed(2) + " " + p[1].toFixed(2)).join("L") + 'Z" fill="currentColor" stroke-width="4"/>'; };
  const tor = (L, g) => quad(L, TW, g) || (g ? ko(L, TW, 0) : seg(L, TW));
  const backG = pb.map(L => seg(L, 2.2)).join("") + bk.map(L => seg(L, LW)).join(""), bodyG = torso.map(L => tor(L, 0)).join("") + head(HR), frontG = fr.map(L => seg(L, LW)).join("") + pf.map(L => seg(L, 2.2)).join("");
  const open = '<svg viewBox="0 0 48 48" aria-hidden="true" class="ifig"', g0 = '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">';
  return open + "><defs>" + mask("a", kB) + mask("b", kF) + "</defs>" + g0 + '<g mask="url(#' + id + 'a)">' + backG + '</g><g mask="url(#' + id + 'b)">' + bodyG + "</g>" + frontG + "</g></svg>";
}
const IWFIGS = {
  "Arm circles": { head: [24, 7.5], torso: [[24, 15.5], [24, 28]], back: [[[21.5, 17], [15, 22.5], [10, 28.5]], [[22.5, 29], [20, 36.5], [19.5, 44.5]]], front: [[[26.5, 17], [32.5, 11.5], [37.5, 5.5]], [[25.5, 29], [28, 36.5], [28.5, 44.5]]] },
  "Band pull-aparts": { head: [24, 7.5], torso: [[24, 15.5], [24, 28]], back: [[[22.5, 29], [20.5, 36.5], [20, 44.5]]], front: [[[21.5, 17.5], [13.5, 20], [6.5, 22.5]], [[26.5, 17.5], [34.5, 20], [41.5, 22.5]], [[25.5, 29], [28, 36.5], [28.5, 44.5]]], pf: [{ p: [[6.5, 22.5], [41.5, 22.5]], w: 1.8 }] },
  "Scap push-ups": { head: [40, 22], hr: 4.4, torso: [[34.5, 27.5], [20, 32.5]], back: [[[20, 33], [5.5, 38]]], front: [[[34.5, 28.5], [34.5, 41.5]]], pb: [] },
  "Push-ups": { head: [40, 32.5], hr: 4.3, torso: [[32.5, 36], [17, 39]], back: [[[17, 39.5], [4.5, 42.5]]], front: [{ p: [[31, 35], [24.5, 30.5], [30, 43]], t: 7.5 }] },
  "Cat-cow": { head: [38.5, 30.5], hr: 4.4, torso: { p: "M33 26.5Q24 16 15 26.5" }, back: [[[15.5, 27], [15.5, 40.5], [5, 40.5]], [[32.5, 27], [33, 41]]], front: [], tw: 8.2 },
  "Dead hang": { head: [24, 12], torso: [[24, 20], [24, 32]], back: [[[20.5, 18.5], [14, 5]], [[27.5, 18.5], [34, 5]], [[22.5, 33], [21.5, 39], [22, 45.5]]], front: [[[25.5, 33], [26.5, 39], [26, 45.5]]], pb: [{ p: [[6, 4], [42, 4]], w: 2.4 }] },
  "Bodyweight squats": { head: [24.5, 10.5], torso: [[22.5, 18], [17.5, 30]], back: [], front: [[[22.5, 19.5], [39, 19.5]], { p: [[18, 30.5], [29.5, 33.5], [27.5, 44.5], [32, 44.5]], t: 4 }] },
  "Leg swings": { head: [22, 7.5], torso: [[21.5, 15.5], [21.5, 28.5]], back: [[[20.5, 17], [14, 21], [9, 20]], [[21.5, 29.5], [22, 44.5]]], front: [{ p: [[22, 29.5], [37, 22]], t: 3 }], pb: [{ p: [[6.5, 4], [6.5, 46]], w: 2.4 }] },
  "Hip circles": { head: [23, 7.5], torso: [[23.5, 15.5], [25.5, 28]], back: [[[21, 17], [15.5, 22], [21, 26.5]], [[24, 29], [18.5, 36.5], [17, 44.5]]], front: [[[27.5, 17], [33, 21.5], [28.5, 26.5]], [[27, 29], [31.5, 36.5], [34, 44.5]]] },
  "Walking lunges": { head: [22.5, 7.5], torso: [[22, 15.5], [21.5, 28]], back: [[[21, 17], [15.5, 23]], [[20.5, 29], [15, 40.5], [5.5, 40]]], front: [[[22.5, 17.5], [27.5, 23.5], [32, 19.5]], { p: [[22.5, 29], [33, 31], [33, 44.5]], t: 4 }] },
  "Doorway chest stretch": { head: [28, 8.5], torso: [[27, 16.5], [24.5, 29]], back: [[[25, 17.5], [15, 17.5], [14.5, 8.5]], [[23.5, 30], [18.5, 37.5], [17.5, 44.5]]], front: [[[25.5, 30], [30.5, 37.5], [31.5, 44.5]], [[28.5, 18.5], [32, 25.5]]], pb: [{ p: [[11, 3], [11, 46]], w: 2.4 }] },
  "Overhead triceps stretch": { head: [22.5, 13.5], torso: [[23.5, 21.5], [23.5, 33.5]], back: [[[22, 34.5], [20.5, 45.5]], [[27, 21], [29.5, 5], [21, 9.5]]], front: [[[20.5, 22.5], [18.5, 33]], [[25, 34.5], [27, 45.5]]] },
  "Cross-body shoulder stretch": { head: [24, 7.5], torso: [[24, 15.5], [24, 28]], back: [[[22.5, 29], [20.5, 36.5], [19.5, 44.5]]], front: [{ p: [[27, 17.5], [9.5, 19]], t: 4 }, [[21.5, 17.5], [15.5, 26], [18, 19.5]], [[25.5, 29], [27.5, 36.5], [28.5, 44.5]]] },
  "Child's pose": { head: [35, 37.5], hr: 4.3, torso: [[29, 34.5], [13.5, 33.5]], back: [[[13, 34], [26.5, 42.5], [6.5, 42.5]], [[29.5, 36], [30.5, 43.5], [45, 43.5]]], front: [] },
  "Lat stretch": { head: [33.5, 12.5], torso: { p: "M22.5 31Q22.5 23.5 28.5 20" }, back: [[[21.5, 32], [18.5, 38.5], [18, 45]], { p: "M24.5 21C20.5 11 24 3 38.5 4" }], front: [[[28.5, 21.5], [32.5, 29.5]], [[24, 32], [27, 38.5], [28.5, 45]]] },
  "Biceps wall stretch": { head: [29, 7.5], torso: [[28.5, 15.5], [28.5, 28.5]], back: [[[27.5, 29.5], [26, 37], [26.5, 44.5]]], front: [[[27, 17.5], [9, 18.5]], [[29.5, 29.5], [31.5, 37], [32, 44.5]]], pb: [{ p: [[6.5, 4], [6.5, 46]], w: 2.4 }] },
  "Hip flexor stretch": { head: [21.5, 9], torso: [[21.5, 16.5], [21.5, 29]], back: [[[20.5, 30], [15, 43], [5, 43]], [[19, 17.5], [13.5, 4.5]]], front: [{ p: [[22.5, 30], [33, 31.5], [33, 44]], t: 4 }, [[24, 17.5], [29.5, 4.5]]] },
  "Hamstring stretch": { head: [28, 25.5], hr: 4.4, torso: [[23, 30.5], [12.5, 38]], back: [[[11.5, 39], [43.5, 41.5]]], front: [{ p: [[23.5, 31], [32, 36], [40.5, 38]], t: 4 }] },
  "Quad stretch": { head: [24.5, 7.5], torso: [[24, 15.5], [24, 28.5]], back: [[[23.5, 29.5], [23.5, 38.5], [16.5, 31.5]], [[23, 17], [17.5, 24.5], [16, 31]]], front: [[[24.5, 29.5], [25, 44.5]], [[25, 17], [37.5, 14]]] }
};
const iwFigOf = n => IWFIGS[n] ? iwFig(IWFIGS[n]) : "";
const iwCoolHd = () => iwFig(IWFIGS["Lat stretch"]);
// warm-up and cool-down pages: every move has its own figure, in the day colour
function iwPhase(s, w, kind) {
  const P = IWPH[w], L = iwPhList(s, w), done = fixDone(s, w, L.length), n = done.filter(Boolean).length, cool = w === "c";
  let h = '<div class="iw-mc kd-' + (kind || iwKind(s, 0)) + " iw-ph" + (cool ? " cool" : "") + '"><div class="phic">' + (cool ? iwCoolHd() : IWI.fire) + '</div><div class="tx">'
    + '<button class="no" data-a="iwList">' + P.eyebrow + "</button><h2>" + P.title + '</h2><span class="ps">' + (n ? n + " of " + L.length + " done" : P.sub) + "</span></div></div>";
  h += '<div class="iw-pages one" id="iwpages"><section class="iw-page"><div class="iw-list">';
  L.forEach((m, k) => { const f = iwFigOf(m[0]); h += '<div class="iw-row ph' + (f ? " fig" : "") + (done[k] ? " iwd done" : "") + (k ? " sep" : "") + '">' + (f ? '<span class="pf">' + f + "</span>" : '<span class="no">' + (k + 1) + "</span>")
    + '<span class="m"><b>' + esc(m[0]) + "</b><span>" + esc(m[1]) + '</span></span><button class="ck" data-a="fix" data-k="' + w + k + '" aria-label="' + (done[k] ? "Done" : "Mark done") + '"><span>' + IWI.check + "</span></button></div>"; });
  h += "</div></section></div>";
  return h;
}
{ const _il2 = ACT.iwList; ACT.iwList = function () { const r = _il2.apply(this, arguments); const rows = $$("#sheet .iw-lr"); const last = rows[rows.length - 1]; if (last) { const t = last.querySelector(".iw-lt.w"); if (t) t.innerHTML = iwCoolHd(); } return r; }; }
{ const _vp = vPreview; vPreview = function () { return _vp.apply(this, arguments).split(IWCOOLHD).join(iwCoolHd()); }; }

// ----- sample data in every chip until 2 real workouts exist -----
function iwLastOf(exId) { const { H, demo } = iwHistAll(exId), P = H.filter(x => !x.today); return { L: P[P.length - 1] || null, demo }; }
const IWSAMP = '<em class="hx-demo">Sample</em>';
ACT.iwLast = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i], ex = getEx(it.ex) || {}, bw = ex.eq === "bw", { L, demo } = iwLastOf(it.ex);
  let body;
  if (!L) body = '<p class="iw-empty8">This is your first time doing ' + esc(ex.n || "this exercise") + ". Next time, this shows what you did today.</p>";
  else {
    const now = sessionSets(s.id).filter(x => x.exId === it.ex).sort((a, b) => a.idx - b.idx);
    body = '<div class="lt-hd"><b>' + iwLong2(L.d) + (demo ? IWSAMP : "") + "</b><span>" + iwAgo(L.d) + '</span></div><div class="iw-mg">'
      + L.sets.map((z, k) => { const t = now[k]; let tag = "";
        if (t) { const up = bw ? t.reps - z.reps : ((t.kg || 0) - (z.kg || 0)) || (t.reps - z.reps) / 100; tag = up > 0 ? '<em class="up">Beat it</em>' : up < 0 ? '<em class="dn">Lower today</em>' : "<em>Matched</em>"; }
        return '<div class="iw-mr lt-r"><i>' + (k + 1) + "</i><b>" + iwSetTxt(z, bw) + "</b>" + (z.rir != null ? '<span class="rir ' + iwRirC(z.rir) + '">' + iwRir(z.rir) + "</span>" : "<span></span>") + tag + "</div>"; }).join("") + "</div>"
      + '<p class="iw-cap">' + (demo ? "Sample workout until you log this exercise twice. " : "") + "Each set you log today is marked against the same set last time.</p>";
  }
  openSheet("Last Time", ex.n || "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + body + "</div>", { ios: true, name: "iwlast" });
};
function iwGoalOf(s, i) {
  const it = s.items[i], ex = getEx(it.ex) || {}, bw = ex.eq === "bw", r = (it.rr && it.rr[0]) || ex.r || [8, 12], { L, demo } = iwLastOf(it.ex);
  const R = rowsFor(s, i), plan = R && R.rows[0] ? { kg: R.rows[0].kg || 0, reps: R.rows[0].reps || r[0] } : { kg: 0, reps: r[0] };
  if (!L) return { from: null, a: plan, why: "No workout to beat yet. Start with today's plan and make every rep clean." };
  const b = L.sets.reduce((a, z) => (bw ? z.reps > a.reps : (z.kg || 0) > (a.kg || 0) || ((z.kg || 0) === (a.kg || 0) && z.reps > a.reps)) ? z : a);
  const st = iwStepOf(ex, b.kg);
  if (bw) return { demo, from: b, a: { kg: 0, reps: b.reps + 1 }, why: "Last time your best set was " + b.reps + " reps. Get one more rep with the same clean form." };
  if (b.reps >= r[1]) return { demo, from: b, a: { kg: (b.kg || 0) + st, reps: r[0] }, alt: { kg: b.kg || 0, reps: b.reps + 1 },
    why: "You hit " + b.reps + " reps last time, the top of your " + r[0] + " to " + r[1] + " range. Time to add " + fmtKg(st) + " kg and start again at " + r[0] + " reps." };
  return { demo, from: b, a: { kg: b.kg || 0, reps: b.reps + 1 }, alt: { kg: (b.kg || 0) + st, reps: r[0] },
    why: "Stay at " + fmtKg(b.kg || 0) + " kg and get one more rep than last time. When you reach " + r[1] + " reps, add weight." };
}
ACT.iwGoal = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i], ex = getEx(it.ex) || {}, bw = ex.eq === "bw", G = iwGoalOf(s, i);
  let h = '<div class="gl-card"><span>Aim for today' + (G.demo ? IWSAMP : "") + "</span><b>" + (bw ? G.a.reps + "<small>reps</small>" : fmtKg(G.a.kg) + "<small>kg</small> × " + G.a.reps) + "</b>"
    + (G.from ? "<i>Last time: " + iwSetTxt(G.from, bw) + "</i>" : "") + "</div>";
  h += '<p class="gl-why">' + esc(G.why) + "</p>";
  if (G.alt) h += '<div class="iw-mg"><div class="iw-mr iw-rr"><span class="m"><b>Other way to beat it</b><span>If the jump feels too big or too small</span></span><em>' + iwSetTxt(G.alt, bw) + "</em></div></div>";
  h += '<button class="iw-sb pri" data-a="iwGoalUse" data-i="' + i + '" data-kg="' + G.a.kg + '" data-r="' + G.a.reps + '">Use for my next set</button>';
  openSheet("Goal", ex.n || "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + h + "</div>", { ios: true, name: "iwgoal" });
};

// ----- Records: its own page, in the day colour (teal from the Exercises page) -----
function iwRecStats(H, bw) {
  let hv = null, mr = null, e1 = null, vol = null, ms = null, mrw = null, run = -1; const byR = {}, tl = [];
  H.forEach(x => { let v = 0, rw = 0;
    x.sets.forEach(y => { const kg = y.kg || 0, r = y.reps || 0;
      if (!hv || kg > hv.kg || (kg === hv.kg && r > hv.reps)) hv = { kg, reps: r, d: x.d };
      if (!mr || r > mr.reps || (r === mr.reps && kg > mr.kg)) mr = { kg, reps: r, d: x.d };
      const e = bw ? r : iwE1(kg, r); if (!e1 || e > e1.v) e1 = { v: e, kg, reps: r, d: x.d };
      v += kg * r; rw += r;
      if (r >= 1 && r <= 20 && (!byR[r] || kg > byR[r].kg)) byR[r] = { kg, d: x.d }; });
    if (!vol || v > vol.v) vol = { v, d: x.d };
    if (!ms || x.sets.length > ms.v) ms = { v: x.sets.length, d: x.d };
    if (!mrw || rw > mrw.v) mrw = { v: rw, d: x.d };
    const t = bw ? Math.max(...x.sets.map(z => z.reps)) : Math.max(...x.sets.map(z => z.kg || 0));
    if (t > run) { tl.push({ d: x.d, v: t, up: run < 0 ? null : t - run }); run = t; } });
  return { hv, mr, e1, vol, ms, mrw, byR, tl };
}
const iwYD = d => { const t = iwDT(d); return t.toLocaleDateString("en-US", t.getFullYear() !== new Date().getFullYear() ? { month: "short", day: "numeric", year: "numeric" } : { month: "short", day: "numeric" }); };
function iwRecChart(tl, H, C, bw) { // the best you have ever done, as a staircase over time
  const W = 340, T = 16, Bm = 128, Lx = 4, Rx = 336;
  if (tl.length < 2) return "";
  const t0 = iwDT(H[0].d).getTime(), t1 = Math.max(iwDT(iwISO(new Date())).getTime(), iwDT(H[H.length - 1].d).getTime()), lo = tl[0].v, hi = tl[tl.length - 1].v, pad = Math.max(bw ? 1 : 2.5, (hi - lo) * .12);
  const X = d => Lx + (iwDT(d).getTime() - t0) / Math.max(1, t1 - t0) * (Rx - Lx), Y = v => T + (1 - (v - lo + pad) / (hi - lo + 2 * pad)) * (Bm - T);
  let d = "M" + X(tl[0].d).toFixed(1) + " " + Y(tl[0].v).toFixed(1);
  tl.forEach((p, k) => { if (k) d += "H" + X(p.d).toFixed(1) + "V" + Y(p.v).toFixed(1); }); d += "H" + Rx;
  const area = d + "V" + Bm + "H" + X(tl[0].d).toFixed(1) + "Z";
  const dots = tl.map(p => '<circle cx="' + X(p.d).toFixed(1) + '" cy="' + Y(p.v).toFixed(1) + '" r="3.2" fill="' + C[0] + '" stroke="#1C1C1E" stroke-width="2"/>').join("");
  const lab = [[H[0].d, "start"], [iwISO(new Date()), "end"]];
  return '<svg class="rc-ch" viewBox="0 0 ' + W + " " + (Bm + 26) + '"><defs><linearGradient id="rcf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C[1] + '" stop-opacity=".38"/><stop offset="1" stop-color="' + C[1] + '" stop-opacity="0"/></linearGradient></defs>'
    + '<path d="' + area + '" fill="url(#rcf)"/><path d="' + d + '" fill="none" stroke="' + C[0] + '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>' + dots
    + '<line x1="' + Lx + '" x2="' + Rx + '" y1="' + Bm + '" y2="' + Bm + '" stroke="rgba(84,84,88,.6)"/>'
    + lab.map(([dd, a]) => '<text x="' + (a === "start" ? Lx : Rx) + '" y="' + (Bm + 20) + '" text-anchor="' + a + '" class="hx-xt">' + (a === "end" ? "Today" : iwYD(dd)) + "</text>").join("") + "</svg>";
}
function vIwRec() {
  const P = PAGE, ex = getEx(P.ex) || { n: P.ex }, bw = ex.eq === "bw", C = P.k ? IWC[P.k] : IWTEAL, { H, demo } = iwHistAll(P.ex), back = '<button class="gl8 sm" data-a="pageBack" aria-label="Back">' + IWI2.back + "</button>";
  let h = '<div class="hx rc" style="--h1:' + C[0] + ";--h2:" + C[1] + ";--h3:" + C[2] + '"><div class="hx-nav">' + back + "<h1>Records</h1><span></span></div>";
  if (!H.length) return h + '<div class="hx-empty">No records yet. Your first workout sets them.</div></div>';
  const S = iwRecStats(H, bw), f = v => fmtKg(Math.round(v * 2) / 2);
  h += '<div class="rc-hero"><div class="rc-tx"><span class="rc-ey">' + esc(ex.n) + (demo ? IWSAMP : "") + '</span><span class="rc-l">Best set</span>'
    + '<b class="rc-big">' + (bw ? S.mr.reps + "<small>reps</small>" : fmtKg(S.hv.kg) + "<small>kg</small><i>× " + S.hv.reps + "</i>") + '</b><span class="rc-d">' + iwLong2(bw ? S.mr.d : S.hv.d) + "</span></div>"
    + '<span class="rc-cup">' + IWI2.rec + "</span>"
    + (bw ? "" : '<div class="rc-e1"><span>Strongest single rep, estimated</span><b>' + f(S.e1.v) + " kg</b><i>from " + fmtKg(S.e1.kg) + " kg × " + S.e1.reps + "</i></div>") + "</div>";
  const tile = (l, v, d, c) => '<div class="hx-t' + (c ? " c" : "") + '"><span>' + l + "</span><b>" + v + "</b><i>" + d + "</i></div>";
  h += '<div class="hx-tiles">' + (bw ? tile("Most reps in a set", S.mr.reps, iwYD(S.mr.d), 1)
      : tile("Heaviest weight", fmtKg(S.hv.kg) + " kg", "× " + S.hv.reps + " · " + iwYD(S.hv.d), 1) + tile("Most reps in a set", S.mr.reps, "at " + fmtKg(S.mr.kg) + " kg · " + iwYD(S.mr.d)))
    + (bw ? "" : tile("Most weight in a workout", iwNum(S.vol.v) + " kg", iwYD(S.vol.d)))
    + tile("Most reps in a workout", S.mrw.v, iwYD(S.mrw.d)) + tile("Most sets in a workout", S.ms.v, iwYD(S.ms.d))
    + tile("Workouts", H.length, "since " + iwYD(H[0].d)) + "</div>";
  const ch = iwRecChart(S.tl, H, C, bw);
  if (ch) h += '<h2 class="hx-h">Your best over time</h2><div class="hx-box rc-cb">' + ch + "</div>";
  if (!bw) { const R = Object.keys(S.byR).map(Number).sort((a, b) => a - b);
    // keep a rep count only when it beats every higher rep count, so the list reads as real records
    const keep = R.filter(r => !R.some(q => q > r && S.byR[q].kg >= S.byR[r].kg));
    h += '<h2 class="hx-h">Best weight for each rep count</h2><div class="hx-box">' + keep.map(r => '<div class="hx-rr"><span>' + r + (r === 1 ? " rep" : " reps") + "</span><b>" + fmtKg(S.byR[r].kg) + " kg</b><i>" + iwYD(S.byR[r].d) + "</i></div>").join("") + "</div>"; }
  const U = bw ? " reps" : " kg";
  h += '<h2 class="hx-h">Every new best<span>' + S.tl.length + "</span></h2><div class=\"hx-box\">" + S.tl.slice().reverse().slice(0, 12).map(p => '<div class="hx-rr rc-r"><span>' + iwYD(p.d) + "</span><b>" + (bw ? p.v : fmtKg(p.v)) + U + "</b><i>" + (p.up == null ? '<em class="rc-up f">First</em>' : '<em class="rc-up">+' + (bw ? p.up : fmtKg(p.up)) + U + "</em>") + "</i></div>").join("") + "</div>";
  if (demo) h += '<p class="rc-cap">These are sample numbers so you can see how Records looks. Your real records replace them after you log this exercise twice.</p>';
  h += '<div style="height:calc(var(--sab) + 40px)"></div></div>';
  return h;
}
{ const _rp13 = renderPage; renderPage = function () {
  const r = _rp13.apply(this, arguments);
  if (PAGE && PAGE.kind === "iwrec") { const pg = $("#page"), y = pg.scrollTop; pg.innerHTML = vIwRec(); pg.dataset.c = ""; if (arguments[0]) pg.scrollTop = y; }
  return r; }; }
ACT.iwRec = el => { const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i]; closeSheet(); haptic(); openPage({ kind: "iwrec", ex: it.ex, k: iwKind(s, i) }); };

// ----- Plates: a real bar with real plates, and what you loaded last time -----
const IWPL = { 25: ["#D3302D", 122, 15], 20: ["#2463CC", 122, 13.5], 15: ["#EBC023", 109, 12], 10: ["#2E9350", 90, 10.5], 5: ["#EDEDEF", 64, 8.5], 2.5: ["#C9372F", 53, 7.5], 1.25: ["#C3C4CA", 45, 6.5] };
const IWPLS = [25, 20, 15, 10, 5, 2.5, 1.25];
function iwShade(hex, f) { const n = parseInt(hex.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255], t = f < 0 ? 0 : 255, a = Math.abs(f); return "#" + c.map(v => Math.round(v + (t - v) * a).toString(16).padStart(2, "0")).join(""); }
function iwPlatesFor(per) { let left = per; const P = []; IWPLS.forEach(p => { while (left >= p - 1e-6) { P.push(p); left = Math.round((left - p) * 100) / 100; } }); return { P, left }; }
function iwBarOf(it, ex) { let b; try { b = localStorage.getItem(iwBarKey(it.ex)); } catch (_) {} if (b != null) return +b; return /ez/i.test(ex.n || "") ? 10 : ex.eq === "bb" ? 20 : ex.eq === "smith" ? 15 : 0; }
function iwPlateSvg(P) {
  const W = 340, cx = 170, cy = 72, tot = P.reduce((a, p) => a + IWPL[p][2] + 1.2, 0), room = cx - 60 - 14, k = tot > room ? room / tot : 1;
  let defs = '<linearGradient id="pqc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4C4E54"/><stop offset=".22" stop-color="#F2F3F5"/><stop offset=".42" stop-color="#B6B9BF"/><stop offset=".7" stop-color="#6A6D73"/><stop offset="1" stop-color="#26272B"/></linearGradient>'
    + '<linearGradient id="pqv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".30"/><stop offset=".1" stop-color="#fff" stop-opacity=".06"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset=".86" stop-color="#000" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>'
    + '<pattern id="pqk" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.1" height="2.6" fill="#000" opacity=".35"/></pattern>'
    + '<filter id="pqs" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="4"/></filter>';
  IWPLS.forEach(p => { const c = IWPL[p][0], id = "pq" + String(p).replace(".", "_");
    defs += '<linearGradient id="' + id + '" x1="0" x2="1"><stop offset="0" stop-color="' + iwShade(c, -.6) + '"/><stop offset=".16" stop-color="' + iwShade(c, -.12) + '"/><stop offset=".42" stop-color="' + iwShade(c, .26) + '"/><stop offset=".7" stop-color="' + c + '"/><stop offset="1" stop-color="' + iwShade(c, -.62) + '"/></linearGradient>'; });
  const chrome = (x, y, w, h, r) => '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + w.toFixed(1) + '" height="' + h + '" rx="' + r + '" fill="url(#pqc)"/>';
  let g = '<ellipse cx="' + cx + '" cy="' + (cy + 63) + '" rx="150" ry="5" fill="#000" opacity=".7" filter="url(#pqs)"/>';
  g += chrome(4, cy - 7, 332, 14, 3);                                       // sleeves, end to end
  g += chrome(cx - 46, cy - 4, 92, 8, 2) + '<rect x="' + (cx - 32) + '" y="' + (cy - 4) + '" width="64" height="8" fill="url(#pqk)"/>'; // the grip, knurled
  g += chrome(cx - 54, cy - 15, 8, 30, 2) + chrome(cx + 46, cy - 15, 8, 30, 2); // collars
  const side = dir => { let x = cx + dir * 55, s = ""; const parts = [];
    P.forEach(p => { const [c, h, w0] = IWPL[p], w = w0 * k, x0 = dir > 0 ? x : x - w, id = "pq" + String(p).replace(".", "_"), y = cy - h / 2, r = Math.min(3, w / 3);
      parts.push('<g><rect x="' + x0.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h + '" rx="' + r.toFixed(1) + '" fill="url(#' + id + ')"/>'
        + '<rect x="' + x0.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h + '" rx="' + r.toFixed(1) + '" fill="url(#pqv)"/>'
        + '<rect x="' + (x0 + w * .3).toFixed(1) + '" y="' + (y + 3).toFixed(1) + '" width="' + Math.max(.8, w * .1).toFixed(1) + '" height="' + (h - 6) + '" rx=".5" fill="#fff" opacity=".28"/>'
        + '<rect x="' + x0.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h + '" rx="' + r.toFixed(1) + '" fill="none" stroke="#000" stroke-opacity=".5" stroke-width=".7"/></g>');
      x += dir * (w + 1.2); });
    if (P.length) s += chrome(dir > 0 ? x + 1 : x - 7, cy - 11, 6, 22, 2);  // the clip
    return parts.join("") + s; };
  g += side(1) + side(-1);
  // what each plate is, under the right side
  let lx = cx + 55; const seen = [];
  P.forEach(p => { const w = IWPL[p][2] * k; if (w >= 8) seen.push('<text x="' + (lx + w / 2).toFixed(1) + '" y="' + (cy + 75) + '" text-anchor="middle" class="pl-lb">' + fmtKg(p) + "</text>"); lx += w + 1.2; });
  return '<div class="pl-stage"><svg viewBox="0 0 ' + W + ' 156" class="pl-svg"><defs>' + defs + "</defs>" + g + seen.join("") + "</svg></div>";
}
const iwPerSide = (kg, bar) => { const per = Math.max(0, (kg - bar) / 2), { P } = iwPlatesFor(per); if (!P.length) return bar ? "just the bar" : "no plates";
  const c = {}; P.forEach(p => c[p] = (c[p] || 0) + 1); return Object.keys(c).map(Number).sort((a, b) => b - a).map(p => (c[p] > 1 ? c[p] + " × " : "") + fmtKg(p)).join(" + ") + " each side"; };
ACT.iwPlates = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i], ex = getEx(it.ex) || {}, bar = iwBarOf(it, ex);
  const tg = el.dataset.t != null ? +el.dataset.t : iwPlateTarget(s, i), { P, left } = iwPlatesFor(Math.max(0, (tg - bar) / 2));
  let h = '<div class="pl-top"><button class="gl8 sm" data-a="iwPlates" data-i="' + i + '" data-t="' + Math.max(bar, tg - 2.5) + '" aria-label="Less">−</button><div class="pl-t"><b>' + fmtKg(tg) + "<small>kg</small></b><span>" + (bar ? "on the bar, with the " + fmtKg(bar) + " kg bar" : "on the machine") + "</span></div>"
    + '<button class="gl8 sm" data-a="iwPlates" data-i="' + i + '" data-t="' + (tg + 2.5) + '" aria-label="More">+</button></div>' + iwPlateSvg(P);
  const { L, demo } = iwLastOf(it.ex), lk = L ? Math.max(...L.sets.map(z => z.kg || 0)) : 0;
  if (lk) h += '<div class="pl-last"><div><span>Last time · ' + iwAgo(L.d) + (demo ? IWSAMP : "") + "</span><b>" + fmtKg(lk) + " kg</b><i>" + iwPerSide(lk, bar) + "</i></div>"
    + (lk !== tg ? '<button data-a="iwPlates" data-i="' + i + '" data-t="' + lk + '">Load</button>' : '<em>Loaded</em>') + "</div>";
  const cnt = {}; P.forEach(p => cnt[p] = (cnt[p] || 0) + 1);
  h += '<div class="iw-mg">' + (P.length ? Object.keys(cnt).map(Number).sort((a, b) => b - a).map(p => '<div class="iw-mr pl-r"><i style="background:linear-gradient(90deg,' + iwShade(IWPL[p][0], -.45) + "," + iwShade(IWPL[p][0], .2) + " 45%," + iwShade(IWPL[p][0], -.4) + ')"></i><b>' + fmtKg(p) + " kg plate</b><em>" + cnt[p] + " each side</em></div>").join("") : '<div class="iw-mr pl-r"><b>' + (bar ? "No plates, just the bar" : "No plates") + "</b></div>")
    + (left > 0 ? '<div class="iw-mr pl-r"><b>Closest you can load</b><em>' + fmtKg(tg - left * 2) + " kg</em></div>" : "") + "</div>";
  h += '<p class="iw-cap">Bar weight</p><div class="iw-seg">' + [[20, "20 kg"], [15, "15 kg"], [10, "10 kg"], [0, "None"]].map(([v, n]) => '<button class="' + (v === bar ? "on" : "") + '" data-a="iwPlBar" data-i="' + i + '" data-v="' + v + '" data-t="' + tg + '">' + n + "</button>").join("") + "</div>";
  h += '<button class="iw-sb pri" data-a="iwPlUse" data-i="' + i + '" data-kg="' + tg + '">Use ' + fmtKg(tg) + " kg for my next set</button>";
  openSheet("Plates", ex.n || "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + h + "</div>", { ios: true, tall: true, name: "iwplates", keep: true });
};
ACT.iwPlUse = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, R = rowsFor(s, i); if (!R) return;
  let k = R.rows.findIndex((r, q) => !R.logged[q]); if (k < 0) k = R.rows.length - 1;
  const key = s.id + ":" + i + ":" + k; DRAFT[key] = Object.assign({}, DRAFT[key] || {}, { kg: String(fmtKg(+el.dataset.kg)) });
  haptic(); closeSheet(); renderPage(true);
};

// ----- Superset: pair with any exercise, not only the ones in today's plan -----
ACT.ssPick = el => {
  const c = ctxOf(el), items = c.day ? planFor(c.day) : activeSession().items;
  PENDING = Object.assign({ kind: "ss" }, c);
  openSheet("Superset", (getEx(items[c.i].ex) || {}).n, '<p class="hint">Pick the exercise to pair it with. You go straight from one to the other, then rest.</p>'
    + '<button class="opt ss-add" data-a="ssAddEx"><span class="oi">' + IWI3.plus + '</span><div class="m"><b>Add exercise</b><span>Pair it with one that is not in ' + (c.day ? "this plan" : "today's workout") + "</span></div>" + IWI3.chev + "</button>"
    + '<div class="ss-hd">' + (c.day ? "In this plan" : "In today's workout") + "</div>"
    + items.map((it, j) => j === c.i ? "" : '<button class="opt" data-a="ssWith" data-j="' + j + '"><div class="thumb" style="width:44px;height:44px">' + thumbFor(it.ex) + '</div><div class="m"><b>' + esc((getEx(it.ex) || {}).n) + "</b></div></button>").join("")
    + (items[c.i].ss ? '<button class="opt red" data-a="ssWith" data-j="-1"><span class="oi">' + I.remove + '</span><div class="m"><b>Remove from superset</b></div></button>' : ""), { name: "sspick" });
};
ACT.ssAddEx = () => { if (!PENDING) return; haptic(); openSheet("Add to Superset", "", pickerHtml("ssPicked"), { tall: true, ios: true, name: "ssadd" }); };
ACT.ssPicked = el => { if (!PENDING) return; PENDING.kind = "ssadd"; PENDING.ex = el.dataset.ex; applyOrAsk(); };
{ const _ae = applyEditTo; applyEditTo = function (items, P) {
  if (P && P.kind === "ssadd") { const a = items[P.i]; if (!a || !P.ex) return items;
    const old = a.ss; if (old) items.forEach(x => { if (x.ss === old) x.ss = null; });
    const used = new Set(items.map(x => x.ss).filter(Boolean)), L = "ABCDEFGH".split("").find(c => !used.has(c)) || "A";
    const nw = { ex: P.ex, sets: a.sets || a.n || 3, ss: L }; if (a.n != null) nw.n = a.n; a.ss = L; items.splice(P.i + 1, 0, nw); return items; }
  return _ae.apply(this, arguments); }; }

// ----- Strength: show or hide it, and a graph drawn like the Scale weight card -----
const IWSTK = "nitfit:strOpen";
const iwStrOpen = () => { try { return localStorage.getItem(IWSTK) === "1"; } catch (_) { return false; } };
function iwStrength(s, it, ex) {
  let H = histFor(it.ex, s.id), demo = false; const bw = ex.eq === "bw", C = IWC[iwKind(s, s.items.indexOf(it))];
  const from = new Date(); from.setDate(from.getDate() - 92); const f = iwISO(from), recent = H.filter(x => x.d >= f);
  H = recent.length >= 2 ? recent : H.slice(-12);
  if (H.length < 2) { H = iwSample(s, it, ex); demo = true; }
  const best = x => x.sets.reduce((a, b) => (bw ? b.reps > a.reps : ((b.kg || 0) > (a.kg || 0) || ((b.kg || 0) === (a.kg || 0) && b.reps > a.reps))) ? b : a);
  const B = H.map(best), V = B.map(b => bw ? b.reps : b.kg), U = bw ? "reps" : "kg";
  const DT = H.map(x => iwDT(x.d).toLocaleDateString("en-US", { month: "short", day: "numeric" }));
  let e = V[0]; const AV = V.map(v => (e = e + (v - e) * .35));
  const mean = V.reduce((a, b) => a + b) / V.length, pr = Math.max(...V), pk = V.lastIndexOf(pr), fm = v => bw ? String(Math.round(v)) : fmtKg(Math.round(v * 10) / 10);
  IWSTR = { V, AV, DT, B, U, bw, f: fm, pr, mean, C };
  const n = V.length, last = n - 1, open = iwStrOpen();
  return '<div class="iw-card iw-str' + (open ? "" : " cl") + '" style="--sc:' + C[0] + '"><div class="st-hd"><div class="st-ht"><span class="ct">Strength' + (demo ? '<em class="iw-demo">Sample</em>' : "") + '</span><span class="cs">' + (bw ? "Most reps each workout" : "Heaviest set each workout") + ", last 3 months</span></div>"
    + '<button class="st-tg" data-a="iwStrTg" aria-expanded="' + open + '" aria-label="Show or hide the graph"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 9.5l5.5 5.5 5.5-5.5"/></svg></button></div>'
    + '<div class="st-bd"><div class="st-in"><div class="sc3"><div><span><i></i><em id="s3l">Last time</em></span><b class="pk" id="s3a">' + fm(V[last]) + "<small>" + U + '</small></b></div>'
    + '<div><span><i class="g"></i>Average</span><b id="s3b">' + fm(mean) + "<small>" + U + "</small></b></div>"
    + '<div><span><i class="y"></i>PR</span><b id="s3c">' + fm(pr) + "<small>" + U + "</small></b></div></div>"
    + '<div class="sch" id="sch">' + iwChart(V, DT, AV, C, pk) + "</div></div></div></div>";
}
ACT.iwStrTg = el => {
  const c = el.closest(".iw-str"); if (!c) return; const open = c.classList.contains("cl"); c.classList.toggle("cl", !open);
  el.setAttribute("aria-expanded", String(open)); try { localStorage.setItem(IWSTK, open ? "1" : "0"); } catch (_) {} haptic();
  if (open) setTimeout(() => { const pg = $("#page"), r = c.getBoundingClientRect(), over = r.bottom - (innerHeight - 120); if (pg && over > 0) pg.scrollBy({ top: over, behavior: "smooth" }); }, 380);
};
// a smooth line that never swings past the real numbers
function iwMono(P) {
  const n = P.length; if (n < 2) return "M" + P[0][0].toFixed(1) + " " + P[0][1].toFixed(1);
  const dx = [], m = [], t = [];
  for (let k = 0; k < n - 1; k++) { dx[k] = P[k + 1][0] - P[k][0] || 1e-6; m[k] = (P[k + 1][1] - P[k][1]) / dx[k]; }
  t[0] = m[0]; t[n - 1] = m[n - 2];
  for (let k = 1; k < n - 1; k++) t[k] = m[k - 1] * m[k] <= 0 ? 0 : 3 * (dx[k - 1] + dx[k]) / ((2 * dx[k] + dx[k - 1]) / m[k - 1] + (dx[k] + 2 * dx[k - 1]) / m[k]);
  let d = "M" + P[0][0].toFixed(1) + " " + P[0][1].toFixed(1);
  for (let k = 0; k < n - 1; k++) { const h = dx[k] / 3; d += " C" + (P[k][0] + h).toFixed(1) + " " + (P[k][1] + t[k] * h).toFixed(1) + " " + (P[k + 1][0] - h).toFixed(1) + " " + (P[k + 1][1] - t[k + 1] * h).toFixed(1) + " " + P[k + 1][0].toFixed(1) + " " + P[k + 1][1].toFixed(1); }
  return d;
}
function iwChart(V, DT, AV, C, pk) {
  C = C || IWC.chest; const { W, T, Bm, Lx, Rx } = IWCH, n = V.length, all = V.concat(AV || []), lo = Math.min(...all), hi = Math.max(...all), pad = Math.max(1, (hi - lo) * .18), mn = lo - pad, mx = hi + pad;
  const X = k => Lx + k * (Rx - Lx) / Math.max(1, n - 1), Y = v => T + (1 - (v - mn) / (mx - mn)) * (Bm - T);
  const d = iwMono(V.map((v, k) => [X(k), Y(v)])), da = AV ? iwMono(AV.map((v, k) => [X(k), Y(v)])) : "";
  const lab = []; const add = (k, anc) => { if (k < 0 || k >= n) return; if (lab.some(l => DT[l.k] === DT[k] || Math.abs(X(l.k) - X(k)) < 70)) return; lab.push({ k, anc }); };
  add(0, "start"); add(n - 1, "end"); if (n >= 5) add(Math.round((n - 1) / 2), "middle");
  const ty = Bm + 11, tx = l => l.anc === "start" ? Lx - 1 : l.anc === "end" ? Rx + 1 : X(l.k);
  // the timeline under the graph: a tall tick at each date, small dots in between, like Scale weight
  let tl = lab.map(l => '<line x1="' + X(l.k).toFixed(1) + '" x2="' + X(l.k).toFixed(1) + '" y1="' + (ty - 5) + '" y2="' + (ty + 5) + '" stroke="rgba(235,235,245,.6)" stroke-width="1.6" stroke-linecap="round"/>').join("");
  const step = (Rx - Lx) / Math.max(8, Math.round((Rx - Lx) / 12));
  for (let x = Lx; x <= Rx + .5; x += step) if (!lab.some(l => Math.abs(X(l.k) - x) < 5)) tl += '<circle cx="' + x.toFixed(1) + '" cy="' + ty + '" r="1.15" fill="rgba(235,235,245,.38)"/>';
  const px = pk >= 0 ? X(pk) : -99, py = pk >= 0 ? Y(V[pk]) : -99, pa = px > Rx - 14 ? "end" : px < Lx + 14 ? "start" : "middle";
  return '<svg viewBox="0 0 ' + W + " " + (Bm + 36) + '" width="100%" style="display:block;margin-top:6px;overflow:visible">'
    + '<defs><linearGradient id="sfv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C[1] + '" stop-opacity=".36"/><stop offset=".75" stop-color="' + C[1] + '" stop-opacity=".08"/><stop offset="1" stop-color="' + C[1] + '" stop-opacity="0"/></linearGradient></defs>'
    + '<path d="' + d + " L" + X(n - 1).toFixed(1) + " " + Bm + " L" + Lx + " " + Bm + ' Z" fill="url(#sfv)"/>'
    + (da ? '<path d="' + da + '" fill="none" stroke="rgba(235,235,245,.42)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' : "")
    + '<path d="' + d + '" fill="none" stroke="' + C[0] + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
    + (da ? '<circle cx="' + X(n - 1).toFixed(1) + '" cy="' + Y(AV[n - 1]).toFixed(1) + '" r="3.6" fill="#8E8E93" stroke="#1C1C1E" stroke-width="2"/>' : "")
    + '<circle class="sdot" cx="' + X(n - 1).toFixed(1) + '" cy="' + Y(V[n - 1]).toFixed(1) + '" r="4.5" fill="' + C[0] + '" stroke="#1C1C1E" stroke-width="2.5"/>'
    + (pk >= 0 && pk !== n - 1 ? '<g class="sprg"><circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="4" fill="#FFD60A" stroke="#1C1C1E" stroke-width="2"/><text x="' + px.toFixed(1) + '" y="' + (py - 9).toFixed(1) + '" text-anchor="' + pa + '" class="sprt">PR</text></g>' : "")
    + '<g class="scrub" style="opacity:0"><line class="sl" x1="0" x2="0" y1="' + (T - 10) + '" y2="' + Bm + '" stroke="rgba(235,235,245,.45)" stroke-width="1"/>'
    + '<circle class="sp" r="5" fill="' + C[0] + '" stroke="#1C1C1E" stroke-width="2.5"/></g>'
    + tl + lab.map(l => '<text x="' + tx(l).toFixed(1) + '" y="' + (ty + 21) + '" class="sct" text-anchor="' + l.anc + '">' + DT[l.k] + "</text>").join("")
    + "</svg>";
}

// =====================================================================================
// 15.14 (Nit, 18 Dec 17:03): bare Apple-style figures with no box, a real barbell with round plates
// in perspective, and a new History page built like the Exercises page
// =====================================================================================
// the warm-up row on the day page and in the exercise list shows the day's first warm-up move
const iwWarmHd = kind => iwFigOf((IWPH.w.list[kind] || IWPH.w.list.legs)[0][0]);
{ const _vp14 = vPreview; vPreview = function (dk) { const k = iwKindDk(dk) || "chest"; return _vp14.apply(this, arguments).replace('<span class="dv-ic">' + IWI.fire + "</span>", '<span class="dv-ic">' + iwWarmHd(k) + "</span>"); }; }
{ const _il3 = ACT.iwList; ACT.iwList = function () { const r = _il3.apply(this, arguments); const s = activeSession(), rows = $$("#sheet .iw-lr"); if (s && rows[0]) { const t = rows[0].querySelector(".iw-lt.w"); if (t) { t.innerHTML = iwWarmHd(iwKind(s, 0)); t.style.color = IWC[iwKind(s, 0)][0]; } }
  const lt = rows.length > 1 && s ? rows[rows.length - 1].querySelector(".iw-lt.w") : null; if (lt) lt.style.color = IWC[iwKind(s, s.items.length - 1)][0];
  return r; }; }
const IWPL3 = { 25: ["#D2302C", 50, 13], 20: ["#2161C9", 50, 11.5], 15: ["#E8BC22", 45, 10], 10: ["#2D924E", 39, 9], 5: ["#E9E9EC", 29, 7.5], 2.5: ["#C8362F", 23, 6.5], 1.25: ["#C9CAD0", 19, 5.5] };
function iwBar3d(P) {
  const k = .34, cy = 74, X0 = 10, X1 = 330, T = [25, 20, 15, 10, 5, 2.5, 1.25];
  const sc = x => .74 + .26 * (x - X0) / (X1 - X0);           // far end (left) is smaller
  const sh = (hex, f) => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255], t = f < 0 ? 0 : 255, a = Math.abs(f); return "#" + c.map(v => Math.round(v + (t - v) * a).toString(16).padStart(2, "0")).join(""); };
  const f = v => v.toFixed(1);
  let defs = '<linearGradient id="bkc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3E4046"/><stop offset=".2" stop-color="#F4F5F7"/><stop offset=".38" stop-color="#C2C5CB"/><stop offset=".66" stop-color="#6B6E75"/><stop offset="1" stop-color="#202125"/></linearGradient>'
    + '<radialGradient id="bkf" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".45" stop-color="#C9CCD2"/><stop offset="1" stop-color="#5C5F66"/></radialGradient>'
    + '<pattern id="bkk" width="2.2" height="2.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1" height="2.2" fill="#000" opacity=".4"/></pattern>'
    + '<filter id="bks" x="-20%" y="-300%" width="140%" height="700%"><feGaussianBlur stdDeviation="5"/></filter>'
    + '<radialGradient id="bkr" cx=".5" cy=".5" r=".5"><stop offset=".72" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>'
    + '<linearGradient id="bkl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>';
  T.forEach(p => { const c = IWPL3[p][0], id = "be" + String(p).replace(".", "_");
    defs += '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sh(c, -.55) + '"/><stop offset=".14" stop-color="' + sh(c, .18) + '"/><stop offset=".3" stop-color="' + c + '"/><stop offset=".8" stop-color="' + sh(c, -.25) + '"/><stop offset="1" stop-color="' + sh(c, -.7) + '"/></linearGradient>'; });
  // a cylinder along the bar from x0 to x1 (x1 is the face we see), radius r
  const cyl = (x0, x1, r, fill, stroke) => { const r0 = r * sc(x0), r1 = r * sc(x1), a0 = r0 * k;
    return '<path d="M' + f(x0) + " " + f(cy - r0) + "L" + f(x1) + " " + f(cy - r1) + "L" + f(x1) + " " + f(cy + r1) + "L" + f(x0) + " " + f(cy + r0) + "A" + f(a0) + " " + f(r0) + " 0 0 1 " + f(x0) + " " + f(cy - r0) + 'Z" fill="' + fill + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width=".6"' : "") + "/>"; };
  const ell = (x, r, fill, extra) => { const R = r * sc(x); return '<ellipse cx="' + f(x) + '" cy="' + cy + '" rx="' + f(R * k) + '" ry="' + f(R) + '" fill="' + fill + '"' + (extra || "") + "/>"; };
  // one plate: its rim edge, then the face we see: a rubber face with a raised lip, a groove and a steel hub
  const plate = (x0, x1, p) => { const [c, r] = IWPL3[p], id = "be" + String(p).replace(".", "_"), steel = p === 1.25;
    let s = cyl(x0, x1, r, "url(#" + id + ")", "rgba(0,0,0,.55)");
    s += ell(x1, r, sh(c, steel ? -.05 : -.08)) + ell(x1, r, "url(#bkr)");
    s += ell(x1, r * .93, "none", ' stroke="' + sh(c, .22) + '" stroke-width="1" stroke-opacity=".7"');
    s += ell(x1, r * .8, sh(c, -.2), ' stroke="' + sh(c, -.5) + '" stroke-width=".6"');
    s += ell(x1, r * .8, "url(#bkl)");
    if (r > 30) s += ell(x1, r * .34, "url(#bkf)", ' stroke="rgba(0,0,0,.45)" stroke-width=".6"');
    else s += ell(x1, r * .45, "url(#bkf)", ' stroke="rgba(0,0,0,.45)" stroke-width=".6"');
    s += ell(x1, 7.2, "#1a1b1e");
    return s; };
  // layout along the bar
  const gL = 118, gR = 222, sleeveIn = 18;                         // the grip between the collars
  const tot = P.reduce((a, p) => a + IWPL3[p][2] + .8, 0), room = 96, q = tot > room ? room / tot : 1;
  let g = '<ellipse cx="170" cy="' + (cy + 58) + '" rx="150" ry="6" fill="#000" opacity=".75" filter="url(#bks)"/>';
  // left side, far away: sleeve end, plates (outer first), sleeve stub, collar
  let xl = gL - 10 - sleeveIn; const Lp = []; P.forEach(p => { const w = IWPL3[p][2] * q; Lp.push([xl - w, xl, p]); xl -= w + .8; });
  g += cyl(X0, gL - 10, 7.2, "url(#bkc)") ;
  Lp.slice().reverse().forEach(([a, b, p]) => { g += plate(a, b, p); });
  g += cyl(gL - 10 - sleeveIn + .5, gL - 10, 7.2, "url(#bkc)") + cyl(gL - 10, gL, 13, "url(#bkc)") + ell(gL, 13, "url(#bkf)");
  // the grip, knurled in two bands
  g += cyl(gL, gR, 4.3, "url(#bkc)");
  [[gL + 8, gL + 40], [gR - 40, gR - 8]].forEach(([a, b]) => { g += '<rect x="' + a + '" y="' + f(cy - 4.3 * sc(b)) + '" width="' + (b - a) + '" height="' + f(8.6 * sc(b)) + '" fill="url(#bkk)"/>'; });
  // right side, near: collar, sleeve, plates (inner first), sleeve end with its cap
  g += cyl(gR, gR + 10, 13, "url(#bkc)") + ell(gR + 10, 13, "url(#bkf)");
  let xr = gR + 10 + sleeveIn; const Rp = []; P.forEach(p => { const w = IWPL3[p][2] * q; Rp.push([xr, xr + w, p]); xr += w + .8; });
  g += cyl(gR + 10, xr, 7.2, "url(#bkc)");
  Rp.forEach(([a, b, p]) => { g += plate(a, b, p); });
  if (P.length) g += cyl(xr, xr + 6, 10, "url(#bkc)") + ell(xr + 6, 10, "url(#bkf)");   // the clip
  g += cyl(P.length ? xr + 6 : xr, X1, 7.2, "url(#bkc)") + ell(X1, 7.2, "url(#bkf)", ' stroke="rgba(0,0,0,.4)" stroke-width=".5"') + ell(X1, 3.4, "#7d8087");
  // weight labels under the near plates
  const lab = "";
  return '<svg viewBox="0 0 340 152" class="pl-svg"><defs>' + defs + "</defs>" + g + lab + "</svg>";
}
function iwPlateSvg(P) { return '<div class="pl-stage">' + iwBar3d(P) + "</div>"; }
{ const _pl14 = ACT.iwPlates; ACT.iwPlates = function () { const r = _pl14.apply(this, arguments);
  // the plate list: a small round plate in its colour beside each weight
  $$("#sheet .pl-r i").forEach(i => { const m = (i.parentNode.querySelector("b") || {}).textContent || "", p = parseFloat(m); if (IWPL3[p]) { const c = IWPL3[p][0]; i.className = "pl-disc"; i.removeAttribute("style"); i.style.setProperty("--pc", c); } });
  return r; }; }

// ----- History: built like the Exercises page. D W M 6M Y, a big glowing graph, an Average that
// glows in, and the workouts below. Day colour from a workout, teal from the Exercises page. -----
const iwHxKey = (exId, k) => "n4h_" + exId + "__" + (k || "t");
function iwN4Build(key) {
  const m = key.match(/^n4h_(.+)__(\w+)$/); if (!m) return; const exId = m[1], k = m[2] === "t" ? null : m[2];
  const ex = getEx(exId) || { n: exId }, bw = ex.eq === "bw", unit = bw ? "reps" : "kg", C = k ? IWC[k] : IWTEAL, { H, demo } = iwHistAll(exId), T = iwISO(new Date());
  const hist = H.map(x => ({ d: x.d, sets: x.sets.map(z => ({ kg: z.kg || 0, r: z.reps || 0 })) })).filter(x => x.d <= T && x.sets.length);
  const page = N4P.n4ex.h.replace('class="n4-pg n4-glow n4-k-ex"', 'class="n4-pg n4-glow n4-hxp" style="--c:' + C[0] + ";--c2:" + C[1] + ";--trk:color-mix(in oklab," + C[0] + ' 22%,#1C1C1E)"').replace(/<h1>[^<]*<\/h1>/, "<h1>" + esc(ex.n) + "</h1>");
  if (!hist.length) { N4P[key] = { h: page, c: N4P.n4ex.c, i: { unit, ranges: { D: { kind: "bars", label: "Heaviest", value: "0", bars: [0], max: 10, ticks: [0, 5, 10], bw: .6, empty: "No workouts yet" } }, avgRanges: [], below: {}, def: "D", rk: ["D", "W", "M", "6M", "Y"] } };
    ["W", "M", "6M", "Y"].forEach(r => N4P[key].i.ranges[r] = N4P[key].i.ranges.D); return; }
  const top = x => bw ? Math.max(...x.sets.map(z => z.r)) : Math.max(...x.sets.map(z => z.kg));
  const best = x => x.sets.reduce((b, z) => (bw ? z.r > b.r : z.kg > b.kg || (z.kg === b.kg && z.r > b.r)) ? z : b);
  const step = bw ? 1 : iwStepOf(ex, top(hist[hist.length - 1])) || 2.5;
  const by = {}; hist.forEach(x => { by[x.d] = x; });
  const fmtD = d => { const t = iwDT(d); return N4WD[t.getDay()].slice(0, 3) + " " + t.getDate() + " " + N4MON[t.getMonth()].slice(0, 3) + (t.getFullYear() !== new Date().getFullYear() ? " " + t.getFullYear() : ""); };
  const setTxt = z => bw ? z.r + " reps" : n4fmt(z.kg) + " kg × " + z.r;
  let run = -1; const isPB = {}; hist.forEach(x => { const t = top(x); if (t > run && run >= 0) isPB[x.d] = 1; run = Math.max(run, t); });
  const rows = list => list.slice().reverse().slice(0, 14).map(x => { const b = best(x), vol = x.sets.reduce((a, z) => a + z.kg * z.r, 0);
    return '<div class="n4-li hx2-r"><div class="n4-m"><b>' + fmtD(x.d) + (isPB[x.d] ? '<em class="hx2-pb">New best</em>' : "") + "</b><span>" + x.sets.length + (x.sets.length === 1 ? " set" : " sets") + (bw ? "" : " · " + n4fmt(vol) + " kg lifted") + "</span></div><em>" + setTxt(b) + "</em></div>"; }).join("");
  const below = list => (list.length ? '<h2 class="n4-sh">Workouts' + (list.length > 14 ? '<span class="hx2-n">' + list.length + "</span>" : "") + '</h2><div class="n4-list">' + rows(list) + "</div>" : '<h2 class="n4-sh">Workouts</h2><p class="n4-xno">No workouts in this time.</p>')
    + (demo ? '<p class="hx2-cap">Sample workouts, so you can see how History looks. Yours replace them after you log this exercise twice.</p>' : "") + '<div style="height:calc(var(--sab) + 30px)"></div>';
  const nice = (lo, hi) => { const pad = Math.max(step, (hi - lo) * .25); let a = Math.floor((lo - pad) / step) * step, b = Math.ceil((hi + pad) / step) * step; if (a < 0) a = 0; if (b - a < 2 * step) b = a + 2 * step; if (((b - a) / step) % 2) b += step; return [a, b]; };
  const slot = (days, tips, xl, vl, bwid) => {
    const bars = days.map(g => { let v = 0; g.forEach(d => { if (by[d]) v = Math.max(v, top(by[d])); }); return v; });
    const got = bars.filter(v => v), [lo, hi] = got.length ? nice(Math.min(...got), Math.max(...got)) : [0, 10], first = bars.findIndex(v => v);
    const avg = got.length ? got.reduce((a, b) => a + b) / got.length : 0;
    const list = hist.filter(x => x.d >= days[0][0] && x.d <= days[days.length - 1][days[days.length - 1].length - 1]);
    return { kind: "bars", label: "Heaviest", value: got.length ? n4fmt(Math.max(...got)) : "0", bars, min: lo, max: hi, ticks: [lo, (lo + hi) / 2, hi], bw: bwid, xl, vl, tips,
      avg: got.length > 1 ? { v: avg, label: "Average", text: n4fmt(Math.round(avg * 10) / 10) + " " + unit, from: Math.max(0, first) } : undefined, empty: got.length ? undefined : "No workouts in this time", _list: list };
  };
  const day = d => [d], wk0 = n4mon0(T), R = {};
  const last = hist[hist.length - 1], ls = last.sets, mr = Math.max(...ls.map(z => z.r)), mx = mr <= 8 ? 8 : mr <= 12 ? 12 : mr <= 16 ? 16 : 24;
  R.D = { kind: "bars", label: last.d === T ? "Today" : "Last workout, " + fmtD(last.d), value: bw ? String(mr) : n4fmt(top(last)), bars: ls.map(z => z.r), max: mx, ticks: [0, mx / 2, mx], bw: .5, pu: "reps",
    tips: ls.map((z, i) => "Set " + (i + 1) + (bw ? "" : ", " + n4fmt(z.kg) + " kg")), xl: ls.map((z, i) => ({ x: i / ls.length, t: "Set " + (i + 1) })), vl: ls.map((z, i) => i / ls.length).concat([1]), _list: [last] };
  const wd = [...Array(7)].map((_, i) => n4add(wk0, i)), wdn = wd.map(d => N4WD[n4dt(d).getDay()].slice(0, 3));
  R.W = slot(wd.map(day), wd.map(fmtD), wd.map((d, i) => ({ x: i / 7, t: wdn[i], on: d === T })), [...Array(8)].map((_, i) => i / 7), .62);
  const md = [...Array(30)].map((_, i) => n4add(T, i - 29)), mon = md.map((d, i) => n4dt(d).getDay() === n4wsd() ? i : -1).filter(i => i >= 0);
  R.M = slot(md.map(day), md.map(fmtD), mon.map(i => ({ x: i / 30, t: String(n4dt(md[i]).getDate()) })), mon.map(i => i / 30).concat([1]), .66);
  const weeks = (n, end) => [...Array(n)].map((_, i) => [...Array(7)].map((_, j) => n4add(end, (i - n + 1) * 7 + j)));
  const w6 = weeks(26, wk0), f6 = w6.map((w, i) => i === 0 || n4dt(w[0]).getMonth() !== n4dt(w6[i - 1][0]).getMonth() ? i : -1).filter(i => i >= 0);
  R["6M"] = slot(w6, w6.map(w => "Week of " + fmtD(w[0]).slice(4)), f6.map(i => ({ x: i / 26, t: N4MON[n4dt(w6[i][6]).getMonth()][0] })), f6.map(i => i / 26).concat([1]), .62);
  // Y: one bar a month, the heaviest that month
  const y0 = iwDT(T); const months = [...Array(12)].map((_, i) => { const a = new Date(y0.getFullYear(), y0.getMonth() - 11 + i, 1), b = new Date(a.getFullYear(), a.getMonth() + 1, 0); const out = []; for (let d = new Date(a); d <= b; d.setDate(d.getDate() + 1)) out.push(n4iso(d)); return out; });
  R.Y = slot(months, months.map(g => N4MON[n4dt(g[0]).getMonth()] + " " + n4dt(g[0]).getFullYear()), months.map((g, i) => ({ x: i / 12, t: N4MON[n4dt(g[0]).getMonth()][0] })), [...Array(13)].map((_, i) => i / 12), .6);
  const bl = {}; ["D", "W", "M", "6M", "Y"].forEach(r => { bl[r] = below(R[r]._list); delete R[r]._list; });
  N4P[key] = { h: page, c: N4P.n4ex.c, i: { unit, ranges: R, avgRanges: ["W", "M", "6M", "Y"], below: bl, def: "M", rk: ["D", "W", "M", "6M", "Y"] } };
}
{ const _vp4 = vPage4; vPage4 = function (k) { if (typeof k === "string" && k.startsWith("n4h_")) iwN4Build(k); return _vp4.apply(this, arguments); }; }
ACT.iwHist = el => { const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i]; closeSheet(); haptic(); openPage({ kind: iwHxKey(it.ex, iwKind(s, i)) }); };
ACT.n4exd = el => { const nm = el.dataset.x, e = allExercises().find(x => x.n === nm) || EXERCISES.find(x => x.n.toLowerCase() === String(nm).toLowerCase()); if (!e) return; haptic(); openPage({ kind: iwHxKey(e.id, null) }); };

// =====================================================================================
// 15.15 (Nit, 19 Dec 06:43 and 06:48): Strength opens and closes smoothly, every graph curves like
// Scale weight with an Average button, the delete card is glass, drop sets line up, new ticks,
// a clean History, a visual Last Time, no Goal, no rest timer, Apple Notes, a calmer number pad,
// cleaner Records and Plates, and Plates on every lift you load with plates.
// =====================================================================================
const IWEZ = t => 1 - Math.pow(1 - t, 4);
const iwE1v = z => iwE1(z.kg || 0, z.reps || 0);
const iwHalf = v => fmtKg(Math.round(v * 2) / 2);

// ----- the rest timer is gone everywhere -----
function startRest() { REST = null; try { localStorage.removeItem("nitfit:rest"); } catch (_) {} }
try { localStorage.removeItem("nitfit:rest"); } catch (_) {}
try { if (REST) stopRest(); } catch (_) {}
{ const j = IWSET.findIndex(r => r[0] === "restOn"); if (j >= 0) IWSET.splice(j, 1); }
ACT.iwSettings = () => {
  const s = activeSession();
  const h = '<div class="iw-mg">' + IWSET.map(r => { const on = setOn(r[0], r[3]); return '<button class="iw-mr sw8" data-a="iwSetTog" data-k="' + r[0] + '" data-def="' + (r[3] ? 1 : 0) + '"><span class="m"><b>' + r[1] + "</b><span>" + r[2] + '</span></span><i class="tg8' + (on ? " on" : "") + '"><i></i></i></button>'; }).join("") + "</div>";
  openSheet("Settings", "", '<div class="iw-sheet iw8" style="' + (s ? iwVars(s) : "") + '">' + h + "</div>", { ios: true, name: "iwset" });
};

// ----- chips: no Goal, no Notes (Notes live on the number pad), no Rest; Plates on every plate lift -----
const IWPLMACH = /leg_press|hack|pendulum|calf/;
const iwPlateOK = ex => ["bb", "smith", "plate"].includes(ex.eq) || (ex.eq === "machine" && IWPLMACH.test(ex.id || ""));
function iwChipsMore(s, i, it) {
  const d = ' data-i="' + i + '"', ex = getEx(it.ex) || {};
  return '<button data-a="iwHist"' + d + ">" + IWI2.hist + "History</button>"
    + '<button data-a="iwLast"' + d + ">" + IWI3.last + "Last Time</button>"
    + (iwPlateOK(ex) ? '<button data-a="iwPlates"' + d + ">" + IWI3.plates + "Plates</button>" : "")
    + '<button data-a="swapEx"' + d + ">" + IWI.swap + "Swap</button>"
    + '<button data-a="iwRec"' + d + ">" + IWI2.rec + "Records</button>";
}

// ----- ticks: a bold, rounded Apple check that draws itself in -----
IWI.check = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M6.2 12.7l3.9 3.8 7.7-8.4"/></svg>';

// ----- delete a set: a glass card with no header; tap anywhere else and it slides away -----
{ const _os15 = openSheet; openSheet = function (title, sub, html, opts) {
  const nm = (opts && opts.name) || title, r = _os15.apply(this, arguments), sh = $("#sheet");
  if (nm === "iwdel") sh.classList.add("pz", "pzd"); else sh.classList.remove("pzd");
  sh.classList.toggle("ntn", nm === "note");
  return r; }; }

// ----- Strength: smooth show and hide, a curvy graph like Scale weight, an Average button -----
let IWSTRAV = false;
function iwStrength(s, it, ex) {
  let H = histFor(it.ex, s.id), demo = false; const bw = ex.eq === "bw", C = IWC[iwKind(s, s.items.indexOf(it))];
  const from = new Date(); from.setDate(from.getDate() - 92); const f = iwISO(from), recent = H.filter(x => x.d >= f);
  H = recent.length >= 2 ? recent : H.slice(-12);
  if (H.length < 2) { H = iwSample(s, it, ex); demo = true; }
  const best = x => x.sets.reduce((a, b) => (bw ? b.reps > a.reps : iwE1v(b) > iwE1v(a)) ? b : a);
  const B = H.map(best), V = B.map(b => bw ? b.reps : Math.round(iwE1v(b) * 10) / 10), U = bw ? "reps" : "kg";
  const DT = H.map(x => iwDT(x.d).toLocaleDateString("en-US", { month: "short", day: "numeric" }));
  const AV = V.map((v, k) => { const w = V.slice(Math.max(0, k - 3), k + 1); return w.reduce((a, b) => a + b) / w.length; });
  const mean = V.reduce((a, b) => a + b) / V.length, pr = Math.max(...V), fm = v => bw ? String(Math.round(v)) : iwHalf(v);
  IWSTR = { V, AV, DT, B, U, bw, f: fm, pr, mean, C };
  const n = V.length, last = n - 1, open = iwStrOpen();
  return '<div class="iw-card iw-str s15' + (open ? "" : " cl") + (IWSTRAV ? " av" : "") + '" style="--sc:' + C[0] + '"><div class="st-hd"><div class="st-ht"><span class="ct">Strength' + (demo ? '<em class="iw-demo">Sample</em>' : "") + '</span><span class="cs">' + (bw ? "Most reps each workout" : "Estimated max each workout") + ", last 3 months</span></div>"
    + '<button class="st-tg" data-a="iwStrTg" aria-expanded="' + open + '" aria-label="Show or hide the graph"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 9.5l5.5 5.5 5.5-5.5"/></svg></button></div>'
    + '<div class="st-bd"><div class="st-in"><div class="sc3"><div><span><i></i><em id="s3l">Last time</em></span><b class="pk" id="s3a">' + fm(V[last]) + "<small>" + U + '</small></b></div>'
    + '<div><span><i class="g"></i>Average</span><b id="s3b">' + fm(mean) + "<small>" + U + "</small></b></div>"
    + '<div><span><i class="y"></i>Best</span><b id="s3c">' + fm(pr) + "<small>" + U + "</small></b></div></div>"
    + '<div class="sch" id="sch">' + iwChart(V, DT, AV, C) + '</div><button class="st-av" data-a="iwStrAv">Average</button></div></div></div>';
}
function iwChart(V, DT, AV, C) {
  C = C || IWC.chest; const { W, T, Bm, Lx, Rx } = IWCH, n = V.length, all = V.concat(AV || []), lo = Math.min(...all), hi = Math.max(...all), pad = Math.max(1, (hi - lo) * .18), mn = lo - pad, mx = hi + pad;
  const X = k => Lx + k * (Rx - Lx) / Math.max(1, n - 1), Y = v => T + (1 - (v - mn) / (mx - mn)) * (Bm - T);
  const d = n4smooth(V.map((v, k) => [X(k), Y(v)])), da = n4smooth(AV.map((v, k) => [X(k), Y(v)]));
  const lab = []; const add = (k, anc) => { if (k < 0 || k >= n) return; if (lab.some(l => DT[l.k] === DT[k] || Math.abs(X(l.k) - X(k)) < 70)) return; lab.push({ k, anc }); };
  add(0, "start"); add(n - 1, "end"); if (n >= 5) add(Math.round((n - 1) / 2), "middle");
  const ty = Bm + 11, tx = l => l.anc === "start" ? Lx - 1 : l.anc === "end" ? Rx + 1 : X(l.k);
  let tl = lab.map(l => '<line x1="' + X(l.k).toFixed(1) + '" x2="' + X(l.k).toFixed(1) + '" y1="' + (ty - 5) + '" y2="' + (ty + 5) + '" stroke="rgba(235,235,245,.6)" stroke-width="1.6" stroke-linecap="round"/>').join("");
  const step = (Rx - Lx) / Math.max(8, Math.round((Rx - Lx) / 12));
  for (let x = Lx; x <= Rx + .5; x += step) if (!lab.some(l => Math.abs(X(l.k) - x) < 5)) tl += '<circle cx="' + x.toFixed(1) + '" cy="' + ty + '" r="1.15" fill="rgba(235,235,245,.38)"/>';
  const id = "sfv" + (++IWFIGN);
  return '<svg viewBox="0 0 ' + W + " " + (Bm + 36) + '" width="100%" style="display:block;margin-top:6px;overflow:visible">'
    + '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C[1] + '" stop-opacity=".34"/><stop offset=".75" stop-color="' + C[1] + '" stop-opacity=".07"/><stop offset="1" stop-color="' + C[1] + '" stop-opacity="0"/></linearGradient></defs>'
    + '<path class="sar" d="' + d + " L" + X(n - 1).toFixed(1) + " " + Bm + " L" + Lx + " " + Bm + ' Z" fill="url(#' + id + ')"/>'
    + '<path class="sln" d="' + d + '" fill="none" stroke="' + C[0] + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
    + '<g class="sav"><path pathLength="1" d="' + da + '" fill="none" stroke="rgba(235,235,245,.66)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="' + X(n - 1).toFixed(1) + '" cy="' + Y(AV[n - 1]).toFixed(1) + '" r="3.6" fill="#8E8E93" stroke="#1C1C1E" stroke-width="2"/></g>'
    + '<circle class="sdot" cx="' + X(n - 1).toFixed(1) + '" cy="' + Y(V[n - 1]).toFixed(1) + '" r="4.5" fill="' + C[0] + '" stroke="#1C1C1E" stroke-width="2.5"/>'
    + '<g class="scrub" style="opacity:0"><line class="sl" x1="0" x2="0" y1="' + (T - 10) + '" y2="' + Bm + '" stroke="rgba(235,235,245,.45)" stroke-width="1"/>'
    + '<circle class="sp" r="5" fill="' + C[0] + '" stroke="#1C1C1E" stroke-width="2.5"/></g>'
    + tl + lab.map(l => '<text x="' + tx(l).toFixed(1) + '" y="' + (ty + 21) + '" class="sct" text-anchor="' + l.anc + '">' + DT[l.k] + "</text>").join("")
    + "</svg>";
}
// sliding along the graph shows that workout's real best set
function iwScrubBind() {
  const box = document.getElementById("sch"); if (!box || box._sb || !IWSTR) return; box._sb = 1;
  const S2 = IWSTR, n = S2.V.length, svg = box.querySelector("svg"), g = svg.querySelector(".scrub"), dot = svg.querySelector(".sdot");
  const { W, T, Bm, Lx, Rx } = IWCH, all = S2.V.concat(S2.AV), lo = Math.min(...all), hi = Math.max(...all), pad = Math.max(1, (hi - lo) * .18), mn = lo - pad, mx = hi + pad;
  const X = k => Lx + k * (Rx - Lx) / Math.max(1, n - 1), Y = v => T + (1 - (v - mn) / (mx - mn)) * (Bm - T);
  const l = $("#s3l"), a = $("#s3a"), u = "<small>" + S2.U + "</small>";
  let on = false, lastK = -1;
  const show = e => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, k = Math.max(0, Math.min(n - 1, Math.round((x - Lx) / ((Rx - Lx) / Math.max(1, n - 1)))));
    if (k === lastK) return; lastK = k;
    g.style.opacity = "1"; dot.style.opacity = "0"; g.querySelector(".sl").setAttribute("x1", X(k)); g.querySelector(".sl").setAttribute("x2", X(k));
    const sp = g.querySelector(".sp"); sp.setAttribute("cx", X(k)); sp.setAttribute("cy", Y(S2.V[k]));
    const bs = S2.B[k]; l.textContent = S2.DT[k]; a.innerHTML = S2.bw ? bs.reps + "<small>reps</small>" : fmtKg(bs.kg || 0) + "<small>kg</small>" + '<small class="rp">× ' + bs.reps + "</small>"; };
  const done = () => { on = false; lastK = -1; g.style.opacity = "0"; dot.style.opacity = "1"; l.textContent = "Last time"; a.innerHTML = S2.f(S2.V[n - 1]) + u; };
  box.addEventListener("pointerdown", e => { on = true; lastK = -1; show(e); });
  box.addEventListener("pointermove", e => { if (on || e.pointerType === "mouse") show(e); });
  ["pointerup", "pointercancel", "pointerleave"].forEach(ev => box.addEventListener(ev, done));
}
ACT.iwStrAv = el => { const c = el.closest(".iw-str"); IWSTRAV = !IWSTRAV; if (c) c.classList.toggle("av", IWSTRAV); haptic(); };
// open and close in one smooth move: the card grows or shrinks, the graph fades, and the page follows
ACT.iwStrTg = el => {
  const c = el.closest(".iw-str"); if (!c || c._run) return;
  const opening = c.classList.contains("cl"), pg = $("#page"), inner = c.querySelector(".st-in");
  el.setAttribute("aria-expanded", String(opening)); try { localStorage.setItem(IWSTK, opening ? "1" : "0"); } catch (_) {} haptic();
  const ys = pg ? pg.scrollTop : 0, h0 = c.offsetHeight; c.classList.toggle("cl", !opening); const h1 = c.offsetHeight; c.classList.toggle("cl", opening); if (pg) pg.scrollTop = ys;
  if (iwReduce()) { c.classList.toggle("cl", !opening); return; }
  if (opening) c.classList.remove("cl");
  c.classList.add("anim"); c._run = 1; c.style.height = h0 + "px";
  const y0 = pg ? pg.scrollTop : 0, r = c.getBoundingClientRect(), over = opening ? Math.max(0, r.top + h1 - (innerHeight - 110)) : 0;
  const D = opening ? 520 : 420, t0 = performance.now();
  if (inner) { inner.style.opacity = opening ? "0" : "1"; inner.style.transform = opening ? "translateY(-10px)" : "none"; }
  const tick = now => {
    const t = Math.min(1, (now - t0) / D), e = IWEZ(t);
    c.style.height = (h0 + (h1 - h0) * e).toFixed(1) + "px";
    if (inner) { const o = opening ? Math.min(1, Math.max(0, (t - .12) / .6)) : Math.max(0, 1 - t / .45); inner.style.opacity = o.toFixed(3); inner.style.transform = "translateY(" + ((opening ? 1 - e : e) * -10).toFixed(1) + "px)"; }
    if (over && pg) pg.scrollTop = y0 + over * e;
    if (t < 1) requestAnimationFrame(tick);
    else { c._run = 0; c.classList.remove("anim"); c.style.height = ""; if (!opening) c.classList.add("cl"); if (inner) { inner.style.opacity = ""; inner.style.transform = ""; } }
  };
  requestAnimationFrame(tick);
};

// ----- sample history: reps and weight move a little each week, so the graphs go up and down -----
function iwLong(exId) {
  const ex = getEx(exId) || {}, bw = ex.eq === "bw", top = iwTopFor(exId), key = exId + ":" + top + ":v2";
  if (IWLONG[key]) return IWLONG[key];
  const rnd = iwSeed("long:" + exId), st = iwStepOf(ex, top), r = ex.r || [8, 12], out = [];
  const end = iwDT(iwISO(new Date())), start = new Date(end); start.setDate(end.getDate() - 7 * 130);
  const wd = Math.floor(rnd() * 6); let brk = -1;
  for (let wk = 0; wk < 130; wk++) {
    if (brk < 0 && wk > 30 && wk < 90 && rnd() < .025) brk = wk + 2 + Math.floor(rnd() * 2);
    if (brk >= wk || (wk < 128 && rnd() < .12)) continue;
    const dt = new Date(start); dt.setDate(start.getDate() + wk * 7 + wd + (rnd() < .3 ? 1 : 0)); if (dt > end) continue;
    const p = wk / 129, wob = Math.sin(wk * .7 + rnd()) * .012 + (rnd() - .5) * .014;
    let fr = Math.min(.975, (wk >= 117 ? .86 + .11 * (wk - 117) / 12 : .5 + .36 * wk / 117) + wob * 1.4);
    if (wk < 128 && rnd() < .22) fr -= st / Math.max(top, 1);   // a lighter day now and then
    const kg = bw ? null : Math.max(st, Math.round(top * fr / st) * st), n = 3 + (rnd() < .35 ? 1 : 0);
    const span = Math.max(2, r[1] - r[0] + 2), base = r[0] - 1 + Math.floor(rnd() * span);
    const sets = []; for (let k = 0; k < n; k++) sets.push({ kg, reps: bw ? Math.max(3, Math.round(5 + 9 * p + wob * 20) - k) : Math.max(r[0] - 2, base - Math.floor(k * .8) + (rnd() < .25 ? 1 : 0)), rir: Math.max(0, 3 - k) });
    out.push({ d: iwISO(dt), sets, sample: 1 });
  }
  return (IWLONG[key] = out);
}

// ----- History: clean, a curvy line like Scale weight, Average with no glow, workouts by month -----
function iwN4Build(key) {
  const m = key.match(/^n4h_(.+)__(\w+)$/); if (!m) return; const exId = m[1], k = m[2] === "t" ? null : m[2];
  const ex = getEx(exId) || { n: exId }, bw = ex.eq === "bw", unit = bw ? "reps" : "kg", C = k ? IWC[k] : IWTEAL, { H, demo } = iwHistAll(exId), T = iwISO(new Date());
  const hist = H.map(x => ({ d: x.d, sets: x.sets.map(z => ({ kg: z.kg || 0, reps: z.reps || 0 })) })).filter(x => x.d <= T && x.sets.length);
  const page = N4P.n4ex.h.replace('class="n4-pg n4-glow n4-k-ex"', 'class="n4-pg n4-glow n4-hx3" style="--c:' + C[0] + ";--c2:" + C[1] + '"').replace(/<h1>[^<]*<\/h1>/, "<h1>" + esc(ex.n) + "</h1>");
  const RK = ["D", "W", "M", "6M", "Y"];
  if (!hist.length) { const e = { kind: "bars", line: true, label: bw ? "Most reps" : "Best estimated max", value: "0", bars: [0], max: 10, ticks: [0, 5, 10], bw: .6, empty: "No workouts yet" };
    N4P[key] = { h: page, c: N4P.n4ex.c, i: { unit, ranges: { D: e, W: e, M: e, "6M": e, Y: e }, avgRanges: [], below: {}, def: "M", rk: RK } }; return; }
  const ev = x => bw ? Math.max(...x.sets.map(z => z.reps)) : Math.max(...x.sets.map(iwE1v));
  const best = x => x.sets.reduce((b, z) => (bw ? z.reps > b.reps : iwE1v(z) > iwE1v(b)) ? z : b);
  const by = {}; hist.forEach(x => { by[x.d] = x; });
  const fmtD = d => { const t = iwDT(d); return N4WD[t.getDay()].slice(0, 3) + " " + t.getDate() + " " + N4MON[t.getMonth()].slice(0, 3) + (t.getFullYear() !== new Date().getFullYear() ? " " + t.getFullYear() : ""); };
  const setTxt = z => bw ? z.reps + " reps" : n4fmt(z.kg) + " kg × " + z.reps;
  const fv = v => bw ? String(Math.round(v)) : iwHalf(v);
  let run = -1; const isPB = {}; hist.forEach(x => { const t = ev(x); if (t > run && run >= 0) isPB[x.d] = 1; run = Math.max(run, t); });
  // the workouts under the graph, in month groups
  const rows = list => { const L = list.slice().reverse().slice(0, 14), cnt = {}; L.forEach(x => { const t = iwDT(x.d), k = t.getMonth() + "-" + t.getFullYear(); cnt[k] = (cnt[k] || 0) + 1; });
    let out = "", mon = ""; L.forEach(x => { const t = iwDT(x.d), k = t.getMonth() + "-" + t.getFullYear();
      if (k !== mon) { if (mon) out += "</div>"; out += '<h3 class="dc-mh"><b>' + N4MON[t.getMonth()] + (t.getFullYear() !== new Date().getFullYear() ? " " + t.getFullYear() : "") + "</b><span>" + cnt[k] + (cnt[k] === 1 ? " workout" : " workouts") + '</span></h3><div class="dc-l">'; mon = k; }
      const b = best(x); out += '<div class="dc-c">' + iwDTile(x.d) + '<div class="dc-m"><b>' + iwSR(b, bw) + '<span> · ' + x.sets.length + (x.sets.length === 1 ? " set" : " sets") + '</span></b></div><i class="dc-a">' + iwAgoS(x.d) + "</i></div>"; });
    return out + (mon ? "</div>" : ""); };
  const below = list => '<h2 class="n4-sh">Workouts</h2>' + (list.length ? rows(list) : '<p class="hx3-no">No workouts in this time.</p>')
    + (demo ? '<p class="hx3-cap">Sample workouts until you log this exercise twice.</p>' : "") + '<div style="height:calc(var(--sab) + 30px)"></div>';
  const step = bw ? 1 : 2.5;
  const nice = (lo, hi) => { const pad = Math.max(step, (hi - lo) * .3); let a = Math.floor((lo - pad) / step) * step, b = Math.ceil((hi + pad) / step) * step; if (a < 0) a = 0; if (b - a < 2 * step) b = a + 2 * step; if (((b - a) / step) % 2) b += step; return [a, b]; };
  const lineOf = (vals, extra) => {
    const got = vals.filter(v => v), [lo, hi] = got.length ? nice(Math.min(...got), Math.max(...got)) : [0, 10];
    const av = []; let seen = []; vals.forEach(v => { if (v) { seen.push(v); if (seen.length > 4) seen.shift(); } av.push(v ? seen.reduce((a, b) => a + b) / seen.length : 0); });
    return Object.assign({ kind: "bars", line: true, nodots: got.length >= 5, label: bw ? "Most reps" : "Best estimated max", value: got.length ? fv(Math.max(...got)) : "0", bars: vals, av, min: lo, max: hi, ticks: [lo, (lo + hi) / 2, hi], bw: .6,
      avg: got.length > 1 ? { v: 0, label: "Average", text: "" } : undefined, empty: got.length ? undefined : "No workouts in this time" }, extra);
  };
  const slot = (days, xl, vl) => { const vals = days.map(g => { let v = 0; g.forEach(d => { if (by[d]) v = Math.max(v, ev(by[d])); }); return Math.round(v * 10) / 10; });
    const list = hist.filter(x => x.d >= days[0][0] && x.d <= days[days.length - 1][days[days.length - 1].length - 1]);
    return lineOf(vals, { xl, vl, _list: list }); };
  const day = d => [d], wk0 = n4mon0(T), R = {};
  const last = hist[hist.length - 1], ls = last.sets;
  R.D = lineOf(ls.map(z => bw ? z.reps : Math.round(iwE1v(z) * 10) / 10), { nodots: false, label: last.d === T ? "Today" : fmtD(last.d), xl: ls.map((z, i) => ({ x: (i + .5) / ls.length, t: "Set " + (i + 1), c: 1 })), vl: [], avg: undefined, _list: [last] });
  const wd = [...Array(7)].map((_, i) => n4add(wk0, i)), wdn = wd.map(d => N4WD[n4dt(d).getDay()].slice(0, 3));
  R.W = slot(wd.map(day), wd.map((d, i) => ({ x: i / 7, t: wdn[i], on: d === T })), [...Array(8)].map((_, i) => i / 7));
  const md = [...Array(30)].map((_, i) => n4add(T, i - 29)), mon = md.map((d, i) => n4dt(d).getDay() === n4wsd() ? i : -1).filter(i => i >= 0);
  R.M = slot(md.map(day), mon.map(i => ({ x: i / 30, t: String(n4dt(md[i]).getDate()) })), mon.map(i => i / 30).concat([1]));
  const weeks = (n, end) => [...Array(n)].map((_, i) => [...Array(7)].map((_, j) => n4add(end, (i - n + 1) * 7 + j)));
  const w6 = weeks(26, wk0), f6 = w6.map((w, i) => i === 0 || n4dt(w[0]).getMonth() !== n4dt(w6[i - 1][0]).getMonth() ? i : -1).filter(i => i >= 0).filter((v, j, a) => !(j === 0 && a[1] != null && a[1] - v < 2));
  R["6M"] = slot(w6, f6.map(i => ({ x: i / 26, t: N4MON[n4dt(w6[i][6]).getMonth()][0] })), f6.map(i => i / 26).concat([1]));
  const thin = a => a.filter((v, j) => !(j === 0 && a[1] != null && a[1] - v < 3));
  const y0 = iwDT(T), w52 = weeks(52, wk0), fy = thin(w52.map((w, i) => i === 0 || n4dt(w[0]).getMonth() !== n4dt(w52[i - 1][0]).getMonth() ? i : -1).filter(i => i >= 0));
  R.Y = slot(w52, fy.map(i => ({ x: i / 52, t: N4MON[n4dt(w52[i][6]).getMonth()][0] })), fy.map(i => i / 52).concat([1]));
  const bl = {}; RK.forEach(r => { bl[r] = below(R[r]._list); delete R[r]._list; });
  N4P[key] = { h: page, c: N4P.n4ex.c, i: { unit, ranges: R, avgRanges: ["W", "M", "6M", "Y"], below: bl, def: "M", rk: RK } };
}

// ----- Last Time: a picture of what you did, set by set -----
ACT.iwLast = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i], ex = getEx(it.ex) || {}, bw = ex.eq === "bw", { L, demo } = iwLastOf(it.ex);
  let body;
  if (!L) body = '<p class="iw-empty8">This is your first time doing ' + esc(ex.n || "this exercise") + ". Next time, this shows what you did today.</p>";
  else {
    const now = sessionSets(s.id).filter(x => x.exId === it.ex && x.idx < 100).sort((a, b) => a.idx - b.idx);
    const vol = z => bw ? (z.reps || 0) : (z.kg || 0) * (z.reps || 0);
    const reps = L.sets.reduce((a, z) => a + (z.reps || 0), 0), lift = L.sets.reduce((a, z) => a + vol(z), 0);
    const mx = Math.max(1, ...L.sets.map(vol), ...now.map(vol));
    body = '<div class="lt2-hd"><b>' + iwLong2(L.d).replace(/, \d{4}$/, "") + "</b><span>" + iwAgo(L.d) + "</span>" + (demo ? IWSAMP : "") + "</div>"
      + '<div class="lt2-st"><div><b>' + L.sets.length + "</b><span>Sets</span></div><div><b>" + reps + "</b><span>Reps</span></div>" + (bw ? "" : "<div><b>" + iwNum(lift) + "<small>kg</small></b><span>Lifted</span></div>") + "</div>"
      + '<div class="lt2-bars">' + L.sets.map((z, k) => { const t = now[k], w = Math.max(30, vol(z) / mx * 100);
        let td = "";
        if (t) { const up = bw ? t.reps - z.reps : vol(t) - vol(z), tw = Math.max(8, vol(t) / mx * 100);
          td = '<div class="lt2-td"><span style="width:' + tw.toFixed(1) + '%"></span><em class="' + (up > 0 ? "up" : up < 0 ? "dn" : "eq") + '">' + (up > 0 ? "▲" : up < 0 ? "▼" : "=") + "</em></div>"; }
        return '<div class="lt2-r"><i>' + (k + 1) + '</i><div class="lt2-b"><div class="lt2-t"><span style="width:' + w.toFixed(1) + '%"></span><b>' + iwSetTxt(z, bw) + "</b>"
          + (z.rir != null ? '<u class="' + iwRirC(z.rir) + '">' + iwRir(z.rir) + "</u>" : "") + "</div>" + td + "</div></div>"; }).join("") + "</div>"
      + (now.length ? '<p class="lt2-key"><i></i>Today</p>' : "");
  }
  openSheet("Last Time", ex.n || "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + body + "</div>", { ios: true, name: "iwlast" });
};

// ----- Records: big medals and one line, the way Apple shows awards -----
function vIwRec() {
  const P = PAGE, ex = getEx(P.ex) || { n: P.ex }, bw = ex.eq === "bw", C = P.k ? IWC[P.k] : IWTEAL, { H, demo } = iwHistAll(P.ex), back = '<button class="gl8 sm" data-a="pageBack" aria-label="Back">' + IWI2.back + "</button>";
  let h = '<div class="hx rc rc2" style="--h1:' + C[0] + ";--h2:" + C[1] + ";--h3:" + C[2] + '"><div class="hx-nav">' + back + "<h1>Records</h1><span></span></div>";
  if (!H.length) return h + '<div class="hx-empty">No records yet. Your first workout sets them.</div></div>';
  const S = iwRecStats(H, bw), top = bw ? S.mr : S.hv;
  h += '<div class="rc2-hero"><span class="rc2-medal">' + IWI2.rec + '</span><span class="rc2-ex">' + esc(ex.n) + (demo ? IWSAMP : "") + "</span>"
    + '<b class="rc2-big">' + (bw ? top.reps + "<small>reps</small>" : fmtKg(top.kg) + "<small>kg</small><i>× " + top.reps + "</i>") + '</b><span class="rc2-d">Best set · ' + iwYD(top.d) + "</span></div>";
  const md = (v, u, l) => '<div class="rc2-m"><span class="rc2-c"><b>' + v + "</b>" + (u ? "<small>" + u + "</small>" : "") + "</span><i>" + l + "</i></div>";
  const K = v => v >= 10000 ? (Math.round(v / 100) / 10) + "k" : iwNum(v);
  h += '<div class="rc2-g">' + (bw ? md(S.mr.reps, "reps", "Most reps") + md(S.mrw.v, "reps", "Best workout") + md(S.ms.v, "sets", "Most sets")
      : md(fmtKg(S.hv.kg), "kg", "Heaviest") + md(iwHalf(S.e1.v), "kg", "Estimated max") + md(S.mr.reps, "reps", "Most reps")
      + md(K(S.vol.v), "kg", "Best workout") + md(S.ms.v, "sets", "Most sets") + md(H.length, "", "Workouts")) + "</div>";
  // the best you have ever done, as a smooth line through each new best
  if (S.tl.length >= 2) {
    const W = 340, Tp = 18, Bm = 130, Lx = 8, Rx = 332, t0 = iwDT(H[0].d).getTime(), t1 = Math.max(iwDT(iwISO(new Date())).getTime(), iwDT(H[H.length - 1].d).getTime());
    const lo = S.tl[0].v, hi = S.tl[S.tl.length - 1].v, pad = Math.max(bw ? 1 : 2.5, (hi - lo) * .14);
    const X = d => Lx + (iwDT(d).getTime() - t0) / Math.max(1, t1 - t0) * (Rx - Lx), Y = v => Tp + (1 - (v - lo + pad) / (hi - lo + 2 * pad)) * (Bm - Tp);
    const pts = S.tl.map(p => [X(p.d), Y(p.v)]); pts.push([Rx, Y(hi)]);
    const d = n4smooth(pts), id = "rc2f" + (++IWFIGN);
    h += '<h2 class="hx-h">Your best over time</h2><div class="hx-box rc2-cb"><svg viewBox="0 0 ' + W + " " + (Bm + 28) + '" class="rc-ch"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C[1] + '" stop-opacity=".34"/><stop offset="1" stop-color="' + C[1] + '" stop-opacity="0"/></linearGradient></defs>'
      + '<path d="' + d + " L" + Rx + " " + Bm + " L" + pts[0][0].toFixed(1) + " " + Bm + ' Z" fill="url(#' + id + ')"/><path d="' + d + '" fill="none" stroke="' + C[0] + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
      + S.tl.map(p => '<circle cx="' + X(p.d).toFixed(1) + '" cy="' + Y(p.v).toFixed(1) + '" r="3.4" fill="' + C[0] + '" stroke="#1C1C1E" stroke-width="2"/>').join("")
      + '<text x="' + Lx + '" y="' + (Bm + 22) + '" class="hx-xt">' + iwYD(H[0].d) + '</text><text x="' + Rx + '" y="' + (Bm + 22) + '" text-anchor="end" class="hx-xt">Today</text></svg>'
      + '<p class="rc2-n">' + (S.tl.length - 1) + " new best" + (S.tl.length - 1 === 1 ? "" : "s") + "</p></div>";
  }
  if (demo) h += '<p class="rc-cap">Sample numbers until you log this exercise twice.</p>';
  return h + '<div style="height:calc(var(--sab) + 40px)"></div></div>';
}

// ----- Plates: one clean picture, the plates for each side as round plates, the bar, Last time -----
function iwBarOf(it, ex) { let b; try { b = localStorage.getItem(iwBarKey(it.ex)); } catch (_) {} if (b != null) return +b;
  return /ez/i.test(ex.n || "") ? 10 : ex.eq === "bb" ? 20 : ex.eq === "smith" || (ex.id || it.ex) === "calf_standing" ? 15 : 0; }
ACT.iwPlates = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i], ex = getEx(it.ex) || {}, bar = iwBarOf(it, ex);
  const tg = el.dataset.t != null ? Math.max(bar, +el.dataset.t) : Math.max(bar, iwPlateTarget(s, i)), { P, left } = iwPlatesFor(Math.max(0, (tg - bar) / 2));
  let h = '<div class="pl2-top"><button class="gl8 sm" data-a="iwPlates" data-i="' + i + '" data-t="' + Math.max(bar, tg - 2.5) + '" aria-label="Less">−</button><div class="pl2-t"><b>' + fmtKg(tg) + "<small>kg</small></b></div>"
    + '<button class="gl8 sm" data-a="iwPlates" data-i="' + i + '" data-t="' + (tg + 2.5) + '" aria-label="More">+</button></div>' + iwPlateSvg(P);
  const sz = { 25: 46, 20: 46, 15: 42, 10: 38, 5: 32, 2.5: 28, 1.25: 26 };
  h += '<div class="pl2-side">' + (P.length ? P.map(p => '<i class="pl2-p" style="--pc:' + IWPL3[p][0] + ";--ps:" + sz[p] + 'px"><b>' + fmtKg(p) + "</b></i>").join("") + "<span>each side</span>"
      : "<span>" + (bar ? "Just the bar" : "No plates") + "</span>") + "</div>";
  if (left > 0) h += '<p class="pl2-cl">Closest you can load is ' + fmtKg(tg - left * 2) + " kg</p>";
  h += '<div class="pl2-bar"><span>Bar</span><div class="iw-seg">' + [[20, "20 kg"], [15, "15 kg"], [10, "10 kg"], [0, "None"]].map(([v, n]) => '<button class="' + (v === bar ? "on" : "") + '" data-a="iwPlBar" data-i="' + i + '" data-v="' + v + '" data-t="' + tg + '">' + n + "</button>").join("") + "</div></div>";
  const { L, demo } = iwLastOf(it.ex), lk = L ? Math.max(...L.sets.map(z => z.kg || 0)) : 0;
  if (lk) h += '<div class="pl2-last"><span>Last time</span><b>' + fmtKg(lk) + " kg</b>" + (demo ? IWSAMP : "") + (lk !== tg ? '<button data-a="iwPlates" data-i="' + i + '" data-t="' + lk + '">Load</button>' : "<em>Loaded</em>") + "</div>";
  h += '<button class="iw-sb pri" data-a="iwPlUse" data-i="' + i + '" data-kg="' + tg + '">Use ' + fmtKg(tg) + " kg</button>";
  openSheet("Plates", ex.n || "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + h + "</div>", { ios: true, tall: true, name: "iwplates", keep: true });
};

// ----- Notes, the way Apple Notes looks: Done in yellow, the date, a big title, then your words -----
ACT.kpNote = () => {
  if (!KP) return; kpCommit(); const c = kpCtx(), key = kpKey(), cur = c.st ? (c.st.note || "") : ((DRAFT[key] || {}).note || "");
  NOTEK = { key, ref: c.st ? c.st.id : null, i: KP.i, k: KP.k };
  const now = new Date(), dt = now.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) + " at " + now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  kpClose(true);
  openSheet("", "", '<div class="nt15"><div class="nt15-bar"><button data-a="closeSheet">Cancel</button><button class="dn" data-a="noteSave">Done</button></div>'
    + '<p class="nt15-dt">' + dt + '</p><h3 class="nt15-h">' + esc(c.ex.n) + " · Set " + (NOTEK.k + 1) + '</h3><textarea id="noteIn" class="nt15-tx" rows="7" placeholder="How did it feel?">' + esc(cur) + "</textarea></div>", { name: "note", ios: true, tall: true });
  const t = $("#noteIn"); if (t) { try { t.focus({ preventScroll: true }); const n = t.value.length; t.setSelectionRange(n, n); } catch (_) {} }
};
ACT.noteSave = () => {
  const t = $("#noteIn"), v = ((t && t.value) || "").trim(); if (!NOTEK) return closeSheet();
  if (NOTEK.ref) addEvent("set.note", { ref: NOTEK.ref, note: v }); else (DRAFT[NOTEK.key] = DRAFT[NOTEK.key] || {}).note = v;
  NOTEK = null; if (t) t.blur(); haptic(); closeSheet(); renderPage(true);
};

// ----- the number pad: F to 6+ in one even row, F/P under the 7, Notes above, closes when you tap away -----
function padGrid(act, hideAct, extra, corner, go, note) {
  const L = { 2: "ABC", 3: "DEF", 4: "GHI", 5: "JKL", 6: "MNO", 7: "PQRS", 8: "TUV", 9: "WXYZ" };
  const k = v => '<button class="kk" data-a="' + act + '" data-v="' + v + '"><b>' + v + "</b>" + (L[v] ? "<small>" + L[v] + "</small>" : "") + "</button>";
  const del = '<button class="kk fn del" data-a="' + act + '" data-v="del" aria-label="Delete"><svg viewBox="0 0 28 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 1.5h15a2.5 2.5 0 0 1 2.5 2.5v12a2.5 2.5 0 0 1-2.5 2.5H9L1.5 10z"/><path d="M13 6.5l7 7M20 6.5l-7 7"/></svg></button>';
  const cn = /data-v="\."/.test(corner || "") ? '<button class="kk fn" data-a="' + act + '" data-v="."><b>.</b></button>' : /kpFP/.test(corner || "") ? corner : '<span class="kk fn nil"></span>';
  const nt = /kpNote/.test(note || "") ? '<button class="kp-ac nt" data-a="kpNote"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3.5" width="16" height="17" rx="3.5"/><path d="M4 8.5h16" stroke-width="1.5"/><path d="M8 12.5h8M8 16h5"/></svg>Notes</button>' : "";
  return '<div class="kp-acc">' + nt + '</div><div class="kp-grid ap">' + k(1) + k(2) + k(3) + k(4) + k(5) + k(6) + k(7) + k(8) + k(9) + cn + k(0) + del + "</div>";
}
function paintKp() {
  const el = $("#kp"); if (!KP) { el.classList.remove("on"); return; }
  const c = kpCtx(), rirOn = setOn("rirTrack"), pk = kpKey(), rirCur = c.st ? c.st.rir : (PENDRIR[pk] !== undefined ? PENDRIR[pk] : c.r.rir), isKg = KP.f === "kg";
  let top = "";
  if (isKg) { const v = numIn(kpCur());
    top = '<div class="kp-info">' + (c.ex.eq === "bb" && v ? (v >= 20 ? fmtKg((v - 20) / 2) + " kg each side + 20 kg bar" : "Lighter than the 20 kg bar") : c.ex.eq === "db" && v ? fmtKg(v) + " kg in each hand" : "Weights move in 2.5 kg steps") + "</div>"; }
  else if (rirOn) top = '<div class="kp-rir r15">' + [0, 1, 2, 3, 4, 5, 6].map(v => '<button class="rir r' + v + ((rirCur === v || (v === 6 && rirCur > 6)) ? " sel" : "") + '" data-a="kpRir" data-v="' + v + '">' + (v === 0 ? "F" : v === 6 ? "6+" : v) + "</button>").join("") + "</div>";
  const p = KP.f === "p", corner = isKg ? '<button class="kk" data-a="kpKey" data-v=".">.</button>'
    : '<button class="kk fn fp15" data-a="kpFP" aria-label="Full or partial reps"><b><em class="' + (p ? "" : "on") + '">F</em>/<em class="' + (p ? "on" : "") + '">P</em></b></button>';
  el.innerHTML = '<div class="kp-top">' + top + "</div>" + padGrid("kpKey", "kpHide", "", corner, "", '<button data-a="kpNote"></button>');
  el.classList.add("on"); kpShow();
}
ACT.kpFP = () => { if (!KP) return; ACT.kpMode({ dataset: { v: KP.f === "p" ? "reps" : "p" } }); };
// tap anywhere outside the pad and the cell you were typing in, and the pad slides away
let IWRC = 0;
{ const _rp15 = renderPage; renderPage = function () { IWRC++; return _rp15.apply(this, arguments); }; }
document.addEventListener("pointerdown", e => {
  if (!KP || e.target.closest("#kp") || e.target.closest('[data-a="kpOpen"]') || e.target.closest("#sheet")) return;
  kpCommit(); KP = null; document.body.classList.remove("kpon"); $("#kp").classList.remove("on");
  const n = IWRC; setTimeout(() => { if (!KP && IWRC === n && PAGE) renderPage(true); }, 360);
}, true);

// =====================================================================================
// 15.16 (Nit, 19 Dec 07:33): ticks draw in and out with no stray dot, warm-up sets tick the same way,
// Info tabs stay put, History gets a month calendar and real D and W, sheets drop the back arrow,
// Plates says plainly what goes on each side, Records is rebuilt, PRs are green, an eye to show or
// hide Strength, averages that sit on the line, a smaller exercise card, pictures ready sooner.
// =====================================================================================
const IWGRN = "#30D158";

// ----- ticks: any tick or untick plays its own animation, forward or back -----
const iwCkOn = r => !!r && (r.classList.contains("iwd") || r.classList.contains("done"));
document.addEventListener("click", e => {
  const b = e.target.closest(".ck[data-a]"); if (!b) return;
  const was = iwCkOn(b.closest(".iw-row")), sel = '.ck[data-a="' + b.dataset.a + '"]' + ["i", "k", "d"].filter(x => b.dataset[x] != null).map(x => '[data-' + x + '="' + b.dataset[x] + '"]').join("");
  requestAnimationFrame(() => requestAnimationFrame(() => { const nb = document.querySelector(sel); if (!nb) return; const now = iwCkOn(nb.closest(".iw-row")); if (now === was) return;
    nb.classList.remove("pop", "unpop"); void nb.offsetWidth; nb.classList.add(now ? "pop" : "unpop"); }));
}, true);

// ----- sheets: no back arrow unless you came from another sheet; Info's tabs stay pinned -----
{ const _os16 = openSheet; openSheet = function () { const r = _os16.apply(this, arguments); $("#sheet").classList.toggle("stk", SHSTK.length > 0); return r; }; }

// ----- pictures: keep the preloaded ones alive and decoded, so every exercise opens ready -----
const IWPIMG = [];
function iwPreload(s) { if (!s || IWPRE === s.id) return; IWPRE = s.id; IWPIMG.length = 0;
  s.items.forEach(it => { const im = new Image(); im.decoding = "async"; try { im.fetchPriority = "high"; } catch (_) {} im.src = iwHero(it.ex); IWPIMG.push(im); if (im.decode) im.decode().catch(() => {}); }); }

// ----- Strength: an eye to show or hide, an average that sits on the line, a green Best -----
const IWEYE = '<svg class="eo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.2"/></svg>'
  + '<svg class="ec" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.2"/><path d="M4 3.5l16 17" stroke-width="2.2"/></svg>';
const iwCentre = V => V.map((v, k) => { const w = V.slice(Math.max(0, k - 1), k + 2); return w.reduce((a, b) => a + b) / w.length; });
{ const _st16 = iwStrength; iwStrength = function (s, it, ex) {
  let h = _st16.apply(this, arguments);
  h = h.replace(/(<button class="st-tg"[^>]*>)<svg[\s\S]*?<\/svg>(<\/button>)/, "$1" + IWEYE + "$2");
  if (IWSTR) { const AV = iwCentre(IWSTR.V), old = IWSTR.AV; IWSTR.AV = AV; const C = IWSTR.C;
    h = h.replace(/<div class="sch" id="sch">[\s\S]*?<\/svg>/, '<div class="sch" id="sch">' + iwChart(IWSTR.V, IWSTR.DT, AV, C)); void old; }
  return h; }; }

// ----- History: D is the last full workout, W is the last 7 days, M has a month calendar -----
{ const _nb16 = iwN4Build; iwN4Build = function (key) {
  _nb16.apply(this, arguments);
  const P = N4P[key]; if (!P || !P.i || !P.i.ranges) return;
  const m = key.match(/^n4h_(.+)__(\w+)$/), exId = m[1], ex = getEx(exId) || {}, bw = ex.eq === "bw", { H } = iwHistAll(exId), T = iwISO(new Date());
  const hist = H.map(x => ({ d: x.d, sets: x.sets.map(z => ({ kg: z.kg || 0, reps: z.reps || 0 })) })).filter(x => x.d <= T && x.sets.length);
  if (!hist.length) return;
  const ev = x => bw ? Math.max(...x.sets.map(z => z.reps)) : Math.max(...x.sets.map(iwE1v));
  const fv = v => bw ? String(Math.round(v)) : iwHalf(v), step = bw ? 1 : 2.5;
  const nice = (lo, hi) => { const pad = Math.max(step, (hi - lo) * .3); let a = Math.floor((lo - pad) / step) * step, b = Math.ceil((hi + pad) / step) * step; if (a < 0) a = 0; if (b - a < 2 * step) b = a + 2 * step; if (((b - a) / step) % 2) b += step; return [a, b]; };
  const fmtD = d => { const t = iwDT(d); return N4WD[t.getDay()].slice(0, 3) + " " + t.getDate() + " " + N4MON[t.getMonth()].slice(0, 3); };
  const R = P.i.ranges;
  // averages that sit on the line: each point with its neighbours
  Object.keys(R).forEach(r => { const g = R[r]; if (!g.line || !g.bars) return; const idx = [], vals = []; g.bars.forEach((v, i) => { if (v) { idx.push(i); vals.push(v); } });
    const c = iwCentre(vals), av = g.bars.map(() => 0); idx.forEach((i, j) => { av[i] = c[j]; }); g.av = av; });
  // D: the last workout with two or more sets (today once you have logged two)
  const full = hist.slice().reverse().find(x => x.sets.length >= 2) || hist[hist.length - 1], ls = full.sets, dv = ls.map(z => bw ? z.reps : Math.round(iwE1v(z) * 10) / 10);
  const [dlo, dhi] = nice(Math.min(...dv), Math.max(...dv));
  Object.assign(R.D, { bars: dv, av: iwCentre(dv), min: dlo, max: dhi, ticks: [dlo, (dlo + dhi) / 2, dhi], nodots: false, label: full.d === T ? "Today" : fmtD(full.d), value: fv(Math.max(...dv)),
    xl: ls.map((z, i) => ({ x: (i + .5) / ls.length, t: "Set " + (i + 1), c: 1 })) });
  // W: the last 7 days, today at the right
  const by = {}; hist.forEach(x => { by[x.d] = x; });
  const wd = [...Array(7)].map((_, i) => n4add(T, i - 6)), wv = wd.map(d => by[d] ? Math.round(ev(by[d]) * 10) / 10 : 0), got = wv.filter(v => v);
  if (got.length) { const [lo, hi] = nice(Math.min(...got), Math.max(...got)), idx = [], vals = []; wv.forEach((v, i) => { if (v) { idx.push(i); vals.push(v); } }); const c = iwCentre(vals), av = wv.map(() => 0); idx.forEach((i, j) => { av[i] = c[j]; });
    Object.assign(R.W, { bars: wv, av, min: lo, max: hi, ticks: [lo, (lo + hi) / 2, hi], nodots: false, value: fv(Math.max(...got)), empty: undefined, avg: got.length > 1 ? { v: 0, label: "Average", text: "" } : undefined,
      xl: wd.map((d, i) => ({ x: i / 7, t: N4WD[n4dt(d).getDay()].slice(0, 3), on: d === T })), vl: [...Array(8)].map((_, i) => i / 7) }); }
  else Object.assign(R.W, { bars: wv, av: wv, empty: "No workouts in the last 7 days" });
  // M: a real month calendar under the graph, workout days filled in
  const cal = iwHxCal(hist, T);
  P.i.below.M = cal + P.i.below.M;
}; }
function iwHxCal(hist, T) {
  const on = {}; hist.forEach(x => { on[x.d] = 1; });
  const t = iwDT(T), wl = n4wl().split(""), month = (y, mo) => {
    const first = new Date(y, mo, 1), days = new Date(y, mo + 1, 0).getDate(), lead = (first.getDay() + 7 - n4wsd()) % 7; let n = 0;
    let g = ""; for (let i = 0; i < lead; i++) g += "<i></i>";
    for (let d = 1; d <= days; d++) { const iso = n4iso(new Date(y, mo, d)), w = !!on[iso]; if (w) n++;
      g += '<i class="' + (w ? "w" : "") + (iso === T ? " t" : "") + (iso > T ? " f" : "") + '">' + d + "</i>"; }
    return '<div class="hx4-cal"><div class="hx4-ch"><b>' + N4MON[mo] + " " + y + "</b><span>" + n + (n === 1 ? " workout" : " workouts") + '</span></div><div class="hx4-wd">' + wl.map(c => "<span>" + c + "</span>").join("") + '</div><div class="hx4-g">' + g + "</div></div>"; };
  const pm = new Date(t.getFullYear(), t.getMonth() - 1, 1);
  return '<h2 class="n4-sh">Calendar</h2>' + month(t.getFullYear(), t.getMonth()) + month(pm.getFullYear(), pm.getMonth());
}

// ----- Plates: what goes on each side, and one plain line that adds it up -----
ACT.iwPlates = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i], ex = getEx(it.ex) || {}, bar = iwBarOf(it, ex);
  const tg = el.dataset.t != null ? Math.max(bar, +el.dataset.t) : Math.max(bar, iwPlateTarget(s, i)), { P, left } = iwPlatesFor(Math.max(0, (tg - bar) / 2));
  const per = P.reduce((a, p) => a + p, 0), got = bar + per * 2;
  let h = '<div class="pl2-top"><button class="gl8 sm" data-a="iwPlates" data-i="' + i + '" data-t="' + Math.max(bar, tg - 2.5) + '" aria-label="Less">−</button><div class="pl2-t"><b>' + fmtKg(tg) + "<small>kg</small></b></div>"
    + '<button class="gl8 sm" data-a="iwPlates" data-i="' + i + '" data-t="' + (tg + 2.5) + '" aria-label="More">+</button></div>';
  const sz = { 25: 64, 20: 64, 15: 58, 10: 52, 5: 44, 2.5: 38, 1.25: 34 };
  h += '<div class="pl3"><span class="pl3-l">Put on each side</span><div class="pl3-p">' + (P.length ? P.map(p => '<span class="pl3-i"><i class="pl2-p" style="--pc:' + IWPL3[p][0] + ";--ps:" + sz[p] + 'px"></i><b>' + fmtKg(p) + "</b></span>").join("")
      : '<em>' + (bar ? "Nothing, just the bar" : "No plates") + "</em>") + "</div>"
    + '<p class="pl3-s">' + (bar ? fmtKg(bar) + " kg bar" : "") + (P.length ? (bar ? " + " : "") + fmtKg(per) + " kg on each side" : "") + " = <b>" + fmtKg(got) + " kg</b></p></div>";
  if (left > 0) h += '<p class="pl2-cl">' + fmtKg(tg) + " kg can't be made with plates, so this is the closest</p>";
  h += iwPlateSvg(P);
  h += '<div class="pl2-bar"><span>Bar</span><div class="iw-seg">' + [[20, "20 kg"], [15, "15 kg"], [10, "10 kg"], [0, "None"]].map(([v, n]) => '<button class="' + (v === bar ? "on" : "") + '" data-a="iwPlBar" data-i="' + i + '" data-v="' + v + '" data-t="' + tg + '">' + n + "</button>").join("") + "</div></div>";
  const { L, demo } = iwLastOf(it.ex), lk = L ? Math.max(...L.sets.map(z => z.kg || 0)) : 0;
  if (lk) h += '<div class="pl2-last"><span>Last time</span><b>' + fmtKg(lk) + " kg</b>" + (demo ? IWSAMP : "") + (lk !== tg ? '<button data-a="iwPlates" data-i="' + i + '" data-t="' + lk + '">Load</button>' : "<em>Loaded</em>") + "</div>";
  h += '<button class="iw-sb pri" data-a="iwPlUse" data-i="' + i + '" data-kg="' + got + '">Use ' + fmtKg(got) + " kg</button>";
  openSheet("Plates", ex.n || "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + h + "</div>", { ios: true, tall: true, name: "iwplates", keep: true });
};

// ----- Records: rebuilt the way Apple Health shows highlights -----
function vIwRec() {
  const P = PAGE, ex = getEx(P.ex) || { n: P.ex }, bw = ex.eq === "bw", C = P.k ? IWC[P.k] : IWTEAL, { H, demo } = iwHistAll(P.ex), back = '<button class="gl8 sm" data-a="pageBack" aria-label="Back">' + IWI2.back + "</button>";
  let h = '<div class="hx rc rc3" style="--h1:' + C[0] + ";--h2:" + C[1] + ";--h3:" + C[2] + '"><div class="hx-nav">' + back + "<h1></h1><span></span></div>"
    + '<div class="rc3-hd"><h1>' + esc(ex.n) + '</h1><p>Personal records' + (demo ? IWSAMP : "") + "</p></div>";
  if (!H.length) return h + '<div class="hx-empty">No records yet. Your first workout sets them.</div></div>';
  const S = iwRecStats(H, bw), top = bw ? S.mr : S.hv;
  // the best set, with your best over time drawn under it
  let ch = "";
  if (S.tl.length >= 2) {
    const W = 330, Tp = 10, Bm = 96, Lx = 4, Rx = 326, t0 = iwDT(H[0].d).getTime(), t1 = Math.max(iwDT(iwISO(new Date())).getTime(), iwDT(H[H.length - 1].d).getTime());
    const lo = S.tl[0].v, hi = S.tl[S.tl.length - 1].v, pad = Math.max(bw ? 1 : 2.5, (hi - lo) * .12);
    const X = d => Lx + (iwDT(d).getTime() - t0) / Math.max(1, t1 - t0) * (Rx - Lx), Y = v => Tp + (1 - (v - lo + pad) / (hi - lo + 2 * pad)) * (Bm - Tp);
    const pts = S.tl.map(p => [X(p.d), Y(p.v)]); pts.push([Rx, Y(hi)]);
    const d = n4smooth(pts), id = "rc3f" + (++IWFIGN), last = S.tl[S.tl.length - 1];
    ch = '<svg viewBox="0 0 ' + W + " " + (Bm + 22) + '" class="rc3-ch"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + IWGRN + '" stop-opacity=".32"/><stop offset="1" stop-color="' + IWGRN + '" stop-opacity="0"/></linearGradient></defs>'
      + '<path d="' + d + " L" + Rx + " " + Bm + " L" + pts[0][0].toFixed(1) + " " + Bm + ' Z" fill="url(#' + id + ')"/><path d="' + d + '" fill="none" stroke="' + IWGRN + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<circle cx="' + X(last.d).toFixed(1) + '" cy="' + Y(last.v).toFixed(1) + '" r="4.5" fill="' + IWGRN + '" stroke="#1C1C1E" stroke-width="2.5"/>'
      + '<text x="' + Lx + '" y="' + (Bm + 18) + '" class="hx-xt">' + iwYD(H[0].d) + '</text><text x="' + Rx + '" y="' + (Bm + 18) + '" text-anchor="end" class="hx-xt">Today</text></svg>';
  }
  h += '<div class="rc3-card"><span class="rc3-l">' + IWI2.rec + "Best set</span>"
    + '<b class="rc3-big">' + (bw ? top.reps + "<small>reps</small>" : fmtKg(top.kg) + "<small>kg</small><i>× " + top.reps + "</i>") + '</b><span class="rc3-d">' + iwLong2(top.d) + "</span>" + ch + "</div>";
  const tile = (l, v, u, d) => '<div class="rc3-t"><span>' + l + "</span><b>" + v + (u ? "<small>" + u + "</small>" : "") + "</b><i>" + d + "</i></div>";
  h += '<div class="rc3-g">' + (bw ? tile("Most reps in a set", S.mr.reps, "reps", iwYD(S.mr.d)) + tile("Most reps in a workout", S.mrw.v, "reps", iwYD(S.mrw.d))
      : tile("Heaviest weight", fmtKg(S.hv.kg), "kg", iwYD(S.hv.d)) + tile("Estimated max", iwHalf(S.e1.v), "kg", iwYD(S.e1.d))
      + tile("Most reps", S.mr.reps, "reps", "at " + fmtKg(S.mr.kg) + " kg") + tile("Best workout", iwNum(S.vol.v), "kg", iwYD(S.vol.d))) + "</div>";
  h += '<p class="rc3-f">' + H.length + " workouts since " + iwYD(H[0].d) + (demo ? ". Sample numbers until you log this exercise twice." : "") + "</p>";
  return h + '<div style="height:calc(var(--sab) + 40px)"></div></div>';
}

// ===== 15.17 (Nit, 19 Dec 09:10): Records drawn again from nothing. No tiles and no line graph this time:
// one big green ring with your best set, rings for your best weight at each rep range, and a timeline of
// every new best, newest first.
function vIwRec() {
  const P = PAGE, ex = getEx(P.ex) || { n: P.ex }, bw = ex.eq === "bw", C = P.k ? IWC[P.k] : IWTEAL, { H, demo } = iwHistAll(P.ex), back = '<button class="gl8 sm" data-a="pageBack" aria-label="Back">' + IWI2.back + "</button>";
  let h = '<div class="hx rc rc4" style="--h1:' + C[0] + ";--h2:" + C[1] + ";--h3:" + C[2] + '"><div class="hx-nav">' + back + "<h1>" + esc(ex.n) + "</h1><span></span></div>";
  if (!H.length) return h + '<div class="hx-empty">No records yet. Your first workout sets them.</div></div>';
  const S = iwRecStats(H, bw), top = bw ? S.mr : S.hv, first = S.tl[0], last = S.tl[S.tl.length - 1], gain = last && first ? last.v - first.v : 0;
  const ring = (sz, sw, frac, cls) => { const r = (sz - sw) / 2, c = 2 * Math.PI * r;
    return '<svg class="' + cls + '" viewBox="0 0 ' + sz + " " + sz + '"><circle cx="' + sz / 2 + '" cy="' + sz / 2 + '" r="' + r.toFixed(2) + '" fill="none" stroke="rgba(48,209,88,.18)" stroke-width="' + sw + '"/>'
      + '<circle class="rc4-arc" cx="' + sz / 2 + '" cy="' + sz / 2 + '" r="' + r.toFixed(2) + '" fill="none" stroke="url(#rc4g)" stroke-width="' + sw + '" stroke-linecap="round" transform="rotate(-90 ' + sz / 2 + " " + sz / 2 + ')"'
      + ' style="--c:' + c.toFixed(1) + ";--o:" + (c * (1 - Math.max(.02, Math.min(1, frac)))).toFixed(1) + '"/></svg>'; };
  const defs = '<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="rc4g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6BFF8E"/><stop offset="1" stop-color="#30D158"/></linearGradient></defs></svg>';
  // 1. the big ring: your best set
  h += defs + '<div class="rc4-hero"><span class="rc4-k">Personal best' + (demo ? IWSAMP : "") + '</span><div class="rc4-rw">' + ring(220, 18, 1, "rc4-big")
    + '<div class="rc4-in"><b>' + (bw ? top.reps : fmtKg(top.kg)) + "</b><span>" + (bw ? "reps" : "kg × " + top.reps) + "</span></div></div>"
    + '<span class="rc4-d">' + iwLong2(top.d) + "</span>"
    + (gain > 0 ? '<span class="rc4-up">+' + (bw ? gain + " reps" : fmtKg(gain) + " kg") + " since " + iwYD(first.d) + "</span>" : "") + "</div>";
  // 2. best weight at each rep range, as small rings filled against your heaviest
  if (!bw) {
    let R = Object.keys(S.byR).map(Number).sort((x, y) => x - y);
    if (R.length > 5) R = [0, 1, 2, 3, 4].map(k => R[Math.round(k * (R.length - 1) / 4)]);
    const B = R.map(r => ({ l: r + (r === 1 ? " rep" : " reps"), best: S.byR[r].kg })).filter(x => x.best > 0);
    if (B.length >= 2) { const mx = Math.max(...B.map(x => x.best)), mn = Math.min(...B.map(x => x.best)), fr = v => mx === mn ? 1 : .35 + .65 * (v - mn) / (mx - mn);
      h += '<h2 class="rc4-h">Heaviest for each rep count</h2><div class="rc4-rr">' + B.map((x, i) => '<div class="rc4-r" style="--i:' + i + '"><div class="rc4-rw2">' + ring(64, 7, fr(x.best), "rc4-sm")
        + "<b>" + fmtKg(x.best) + '</b></div><span>' + x.l + "</span></div>").join("") + '</div>'; }
  }
  // 3. every new best, newest first
  const T = S.tl.slice().reverse().slice(0, 6);
  if (T.length) h += '<h2 class="rc4-h">New bests</h2><div class="rc4-tl">' + T.map((p, i) => '<div class="rc4-e' + (i === 0 ? " now" : "") + '"><i></i><b>' + (bw ? p.v + " reps" : fmtKg(p.v) + " kg") + "</b>"
      + (p.up ? "<em>+" + (bw ? p.up : fmtKg(p.up)) + "</em>" : "<em class=\"st\">First</em>") + "<span>" + iwYD(p.d) + "</span></div>").join("") + "</div>";
  h += '<p class="rc4-f">' + H.length + " workouts" + (demo ? " · sample numbers until you log this exercise twice" : "") + "</p>";
  return h + '<div style="height:calc(var(--sab) + 40px)"></div></div>';
}

// ===== 15.18 (Nit, 19 Dec 16:18): Daily-app date cards instead of the month grid, Last Time without the
// number boxes, Records without the repeat lines and a new New bests track, new icons on the + sheet.
// an Apple Calendar style date tile: red weekday, big day number
function iwDTile(d) { const t = iwDT(d); return '<span class="dt-t"><i>' + N4WD[t.getDay()].slice(0, 3).toUpperCase() + "</i><b>" + t.getDate() + "</b></span>"; }
function iwDName(d) { const t = iwDT(d); return N4WD[t.getDay()] + ", " + t.getDate() + " " + N4MON[t.getMonth()] + (t.getFullYear() !== new Date().getFullYear() ? " " + t.getFullYear() : ""); }
function iwAgoS(d) { const n = Math.round((iwDT(iwISO(new Date())) - iwDT(d)) / 864e5);
  return n <= 0 ? "Today" : n === 1 ? "Yesterday" : n < 7 ? n + "d ago" : n < 30 ? Math.floor(n / 7) + "w ago" : n < 365 ? Math.floor(n / 30) + "mo ago" : Math.floor(n / 365) + "y ago"; }
// no month grid on History any more
function iwHxCal() { return ""; }

// (15.19: Last Time and Records are drawn again from nothing at the end of this file)

// + sheet: Apple style icons, each in its own coloured tile
Object.assign(W7SF, {
  dumbbell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 6.5v11M6.5 12h11"/></svg>',
  addc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="9.3" width="3" height="5.4" rx="1"/><rect x="17.5" y="9.3" width="3" height="5.4" rx="1"/><path d="M6.5 12h11"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9.5 7h9M9.5 12h9M9.5 17h9"/><circle cx="5.6" cy="7" r="1.3" fill="currentColor" stroke="none"/><circle cx="5.6" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="5.6" cy="17" r="1.3" fill="currentColor" stroke="none"/></svg>',
  cycle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5.5" width="16" height="14" rx="3"/><path d="M4 10h16M8.5 3.5v3.5M15.5 3.5v3.5"/><path d="M9.6 15.6l1.8 1.6 3.2-3.6"/></svg>',
});


// =====================================================================================
// ===== 15.19 (Nit, 20 Dec 04:38 + 04:51): small gaps under sheets, a glass restart icon, an instant
// eye, a shorter Superset sheet, Notes in the chip row, a calm error for impossible numbers, drop sets
// that keep you on the exercise, cool-down that finishes itself, a back swipe that shows the page you
// came from, short names, quiet done sets, a centred Average, new History cards that stack like the
// lock screen, Last Time and Records drawn again, a new mini player, new + icons, one picked day on
// the dashboard.
// =====================================================================================

// ----- every sheet knows its name, so a sheet can be styled on its own -----
{ const _os19 = openSheet; openSheet = function (title, sub, html, opts) {
  const r = _os19.apply(this, arguments), sh = $("#sheet"), nm = (opts && opts.name) || "";
  sh.dataset.n = nm;
  if (nm === "sspick") sh.classList.remove("stk");          // Superset: no back arrow (Nit, 20 Dec)
  return r; }; }

// ----- the pause card's restart icon: a round arrow, even all the way round, white on glass -----
IWI3.resume = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M17.1 6.9A7.2 7.2 0 1 1 12 4.8"/><path d="M9.6 2.4L12.2 4.8 9.6 7.2"/></svg>';

// ----- Superset: a plain list to pick from, then one quiet row to add any other exercise -----
ACT.ssPick = el => {
  const c = ctxOf(el), items = c.day ? planFor(c.day) : activeSession().items;
  PENDING = Object.assign({ kind: "ss" }, c);
  const row = (it, j) => '<button class="opt ss19" data-a="ssWith" data-j="' + j + '"><div class="thumb" style="width:40px;height:40px">' + thumbFor(it.ex) + '</div><div class="m"><b>' + esc(iwNmS((getEx(it.ex) || {}).n || "", 30)) + "</b></div></button>";
  openSheet("Superset", iwNmS((getEx(items[c.i].ex) || {}).n || "", 30), '<div class="ss19-l">' + items.map((it, j) => j === c.i ? "" : row(it, j)).join("")
    + '<button class="opt ss19 add" data-a="ssAddEx"><span class="ss19-p">' + IWI3.plus + '</span><div class="m"><b>Another exercise</b></div></button>'
    + (items[c.i].ss ? '<button class="opt ss19 red" data-a="ssWith" data-j="-1"><span class="ss19-p">' + I.remove + '</span><div class="m"><b>Remove from superset</b></div></button>' : "") + "</div>", { name: "sspick" });
};

// ----- short names when a long one does not fit: One-arm cable shoulder press reads 1-arm cable OHP -----
const IWSH = [[/\bone[- ]arm\b/i, "1-arm"], [/\bsingle[- ]arm\b/i, "1-arm"], [/\bsingle[- ]leg\b/i, "1-leg"], [/\b(?:overhead|shoulder) press\b/i, "OHP"],
  [/\bromanian deadlift\b/i, "RDL"], [/\bbulgarian split squat\b/i, "BSS"], [/\bdumbbell\b/i, "DB"], [/\bbarbell\b/i, "BB"], [/\bextension\b/i, "ext."],
  [/\bchest-supported\b/i, "CS"], [/\bstanding\s+/i, ""], [/\bseated\s+/i, ""]];
function iwNmS(n, max) {
  n = String(n || ""); max = max || 18; if (n.length <= max) return n;
  for (const [re, to] of IWSH) { if (n.length <= max) break; n = n.replace(re, to).replace(/\s{2,}/g, " ").trim(); }
  return n.charAt(0).toUpperCase() + n.slice(1);
}
// sets written one way everywhere: 37.5 kg × 5R
const iwSR = (z, bw) => bw ? (z.reps || 0) + "R" : fmtKg(z.kg || 0) + " kg × " + (z.reps || 0) + "R";

// ----- chips: Info, Warm Up, History, Notes, Last Time, Plates, Swap, Records -----
function iwChipsMore(s, i, it) {
  const d = ' data-i="' + i + '"', ex = getEx(it.ex) || {}, nk = s.id + ":" + i + ":", R = rowsFor(s, i);
  const has = R && R.rows.some((r, k) => (R.logged[k] && R.logged[k].note) || (DRAFT[nk + k] && DRAFT[nk + k].note));
  return '<button data-a="iwHist"' + d + ">" + IWI2.hist + "History</button>"
    + '<button class="' + (has ? "has" : "") + '" data-a="iwNoteSet"' + d + ">" + IWI2.note + "Notes</button>"
    + '<button data-a="iwLast"' + d + ">" + IWI3.last + "Last Time</button>"
    + (iwPlateOK(ex) ? '<button data-a="iwPlates"' + d + ">" + IWI3.plates + "Plates</button>" : "")
    + '<button data-a="swapEx"' + d + ">" + IWI.swap + "Swap</button>"
    + '<button data-a="iwRec"' + d + ">" + IWI2.rec + "Records</button>";
}
// Notes, opened from the chip: the set you are on (or the last one you did)
ACT.iwNoteSet = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, R = rowsFor(s, i); if (!R) return;
  const c = iwCur(s, i); let k = c ? c.k : -1;
  if (k < 0) for (let q = R.rows.length - 1; q >= 0; q--) if (R.logged[q]) { k = q; break; }
  if (k < 0) k = 0;
  if (KP) kpClose(true); KP = { i, k, f: "reps", buf: "", typed: false }; ACT.kpNote();
};
// Apple Notes: a round glass back button on the left, a round yellow tick on the right that saves
ACT.kpNote = () => {
  if (!KP) return; kpCommit(); const c = kpCtx(), key = kpKey(), cur = c.st ? (c.st.note || "") : ((DRAFT[key] || {}).note || "");
  NOTEK = { key, ref: c.st ? c.st.id : null, i: KP.i, k: KP.k };
  const now = new Date(), dt = now.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) + " at " + now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  kpClose(true);
  openSheet("", "", '<div class="nt15 nt19"><div class="nt19-bar"><button class="nt19-bk" data-a="closeSheet" aria-label="Back">' + IWI2.back + '</button>'
    + '<button class="nt19-ok" data-a="noteSave" aria-label="Save"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 12.5l4.2 4.2 8.8-9.4"/></svg></button></div>'
    + '<p class="nt15-dt">' + dt + '</p><h3 class="nt15-h">' + esc(iwNmS(c.ex.n, 22)) + " · Set " + (NOTEK.k + 1) + '</h3><textarea id="noteIn" class="nt15-tx" rows="7" placeholder="How did it feel?">' + esc(cur) + "</textarea></div>", { name: "note", ios: true, tall: true });
  const t = $("#noteIn"); if (t) { try { t.focus({ preventScroll: true }); const n = t.value.length; t.setSelectionRange(n, n); } catch (_) {} }
};
// the number pad: no Notes row; the F to 6+ row sits right on top of the keys
{ const _pg19 = padGrid; padGrid = function (act, hideAct, extra, corner, go, note) { return _pg19.call(this, act, hideAct, extra, corner, go, "").replace('<div class="kp-acc"></div>', ""); }; }

// ----- impossible numbers: the box keeps its last good number and a calm note shows right by it -----
const IWLIM = { kg: [500, "Weights go up to 500 kg"], reps: [100, "Reps go up to 100"], p: [50, "Partial reps go up to 50"] };
let IWERRT = 0;
function iwErr(anchor, msg) {
  let e = document.getElementById("iwerr"); if (!e) { e = document.createElement("div"); e.id = "iwerr"; e.setAttribute("role", "alert"); document.body.appendChild(e); }
  e.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10"/><path d="M12 6.8v6.2" stroke="#1c1c1e" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="16.6" r="1.3" fill="#1c1c1e"/></svg><span>' + esc(msg) + "</span>";
  const r = anchor && anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : { top: innerHeight / 2, left: innerWidth / 2, width: 0, bottom: innerHeight / 2 };
  e.style.visibility = "hidden"; e.classList.add("on"); const w = e.offsetWidth, h = e.offsetHeight;
  let top = r.top - h - 8; if (top < 50) top = r.bottom + 8;
  e.style.top = top + "px"; e.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)) + "px"; e.style.visibility = "";
  e.classList.remove("pop"); void e.offsetWidth; e.classList.add("pop");
  if (navigator.vibrate) navigator.vibrate([8, 40, 8]);
  clearTimeout(IWERRT); IWERRT = setTimeout(() => { e.classList.remove("on", "pop"); IWERRT = setTimeout(() => { e.style.visibility = "hidden"; }, 320); }, 2400);
}
const iwKpOver = () => { if (!KP || !IWLIM[KP.f]) return false; const n = numIn(KP.buf); return n != null && n > IWLIM[KP.f][0]; };
const iwKpCell = () => KP && ($('[data-a="kpOpen"][data-i="' + KP.i + '"][data-k="' + KP.k + '"][data-f="' + KP.f + '"]') || $('.tr[data-i="' + KP.i + '"][data-k="' + KP.k + '"]'));
["kpKey", "kpStep"].forEach(n => { const _f = ACT[n]; ACT[n] = function (el) {
  if (!KP) return _f.apply(this, arguments); const b = KP.buf, t = KP.typed, f = KP.f;
  const r = _f.apply(this, arguments);
  if (KP && KP.f === f && iwKpOver()) { KP.buf = b; KP.typed = t; kpShow(); if (KP.f === "kg") paintKp(); iwErr(iwKpCell(), IWLIM[KP.f][1]); }
  return r; }; });
{ const _kc19 = kpCommit; kpCommit = function () { if (iwKpOver()) { KP.typed = false; KP.buf = ""; return; } return _kc19.apply(this, arguments); }; }
// the other number boxes (body weight, measurements, plan editor)
const iwGpLim = () => { if (!GP) return null; if (GP.k === "wIn") return [300, "Body weight goes up to 300 kg"];
  if (/:reps$|:r$/.test(GP.k) || GP.unit === "reps") return [100, "Reps go up to 100"];
  if (GP.unit === "kg") return [500, "Weights go up to 500 kg"]; if (GP.unit === "cm") return [300, "That is more than 300 cm"]; if (GP.unit === "%") return [75, "Body fat goes up to 75%"]; return null; };
["gpKey", "gpStep"].forEach(n => { const _f = ACT[n]; if (!_f) return; ACT[n] = function (el) {
  if (!GP) return _f.apply(this, arguments); const b = GP.buf, t = GP.typed, r = _f.apply(this, arguments), L = iwGpLim(), v = GP && numIn(GP.buf);
  if (GP && L && v != null && v > L[0]) { GP.buf = b; GP.typed = t; gpShow(); iwErr(gpEl(), L[1]); }
  return r; }; });

// ----- drop sets: ticking the main set keeps you here while a drop set is left; the last one moves you on -----
{ const _ed19 = exDone; exDone = function (s, i) { if (!_ed19.apply(this, arguments)) return false; const it = s.items[i];
  for (let k = 0; k < (it.n || 0); k++) { const pl = IWDROP[s.id + ":" + i + ":" + k]; if (pl && pl.length) return false; } return true; }; }
{ const _dt19 = ACT.iwDropTick; ACT.iwDropTick = function (el) {
  const s = activeSession(); if (!s) return _dt19.apply(this, arguments);
  const i = +el.dataset.i, k = +el.dataset.k, d = +el.dataset.d, was = iwDropsLogged(s, i, k).length, r = _dt19.apply(this, arguments);
  if (d < was || iwDropsLogged(s, i, k).length <= was) return r;              // an untick, or nothing was logged
  const p = partnerIndex(s.items, i);
  if (setOn("autoNext") && exDone(s, i) && (p < 0 || exDone(s, p))) {
    let n = -1; for (let j = 0; j < s.items.length; j++) if (!exDone(s, j)) { n = j; break; }
    LOGI = n < 0 ? s.items.length : n; toast(n < 0 ? "All exercises done. Cool down next." : "Next: " + (getEx(s.items[n].ex) || {}).n);
    $("#page").scrollTop = 0; renderPage();
  }
  return r; }; }

// ----- cool-down: a few seconds after the last move is ticked, the workout finishes by itself -----
{ const _fx19 = ACT.fix; ACT.fix = el => { _fx19(el); const s = activeSession(); if (!s) return;
  if (String(el.dataset.k || "")[0] !== "c" || LOGI !== s.items.length || !iwPhDone(s, "c")) return;
  const id = s.id; setTimeout(() => { const t = activeSession(); if (!t || t.id !== id || LOGI !== t.items.length || !iwPhDone(t, "c") || SHEET || !PAGE || PAGE.kind !== "log") return;
    toast("Cool-down done. Workout finished."); ACT.finish(); }, 2600); }; }

// ----- back swipe: the page you came from shows behind the one you drag away -----
{ const _op19 = openPage; openPage = function (p) {
  const pg = $("#page"); if (PAGE && pg) { PAGE.__snap = { h: pg.innerHTML, y: pg.scrollTop, c: pg.dataset.c || "" }; }
  return _op19.apply(this, arguments); }; }
(() => { const pg = document.getElementById("page"); if (!pg || !window.MutationObserver) return; let un = null;
  const hide = () => { if (un) { un.remove(); un = null; } };
  new MutationObserver(() => {
    const m = /translateX\(([\d.]+)px\)/.exec(pg.style.transform || ""), prev = STACK[STACK.length - 1];
    if (!m || !PAGE || !prev || !prev.__snap) return hide();
    if (!un) { un = document.createElement("div"); un.className = "scr pg-under"; un.setAttribute("aria-hidden", "true"); un.dataset.c = prev.__snap.c;
      un.innerHTML = prev.__snap.h.replace(/\sid="[^"]*"/g, ""); pg.parentNode.insertBefore(un, pg); un.scrollTop = prev.__snap.y; }
    const w = pg.clientWidth || innerWidth, x = Math.min(1, +m[1] / w);
    un.style.transform = "translateX(" + (-28 * (1 - x)) + "%)"; un.style.setProperty("--dim", String(.38 * (1 - x)));
  }).observe(pg, { attributes: true, attributeFilter: ["style"] });
  const _pb = ACT.pageBack; ACT.pageBack = function () { hide(); return _pb.apply(this, arguments); };
})();

// ----- History: cards stack at the bottom like notifications on the lock screen, and fan out as you scroll -----
function iwStack() {
  const pg = $("#page"); if (!pg || !PAGE || !String(PAGE.kind || "").startsWith("n4h_")) return;
  const C = pg.querySelectorAll(".dc-c"); if (!C.length) return;
  const B = innerHeight - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--sab")) || 0) - 18, top0 = pg.getBoundingClientRect().top;
  C.forEach(c => {
    const h = c.offsetHeight, y = c.__y != null && c.__sy === pg.scrollTop ? c.__y : (c.__y = iwOffTop(c, pg) - pg.scrollTop + top0, c.__sy = pg.scrollTop, c.__y);
    const p = (y + h - B) / (h * .9);
    if (p <= 0) { if (c.__on) { c.style.transform = ""; c.style.opacity = ""; c.style.zIndex = ""; c.style.removeProperty("--sd"); c.__on = 0; } return; }
    const d = Math.min(p, 2.4), ty = (B + d * 9) - (y + h);
    c.style.transform = "translateY(" + ty.toFixed(1) + "px) scale(" + (1 - d * .05).toFixed(3) + ")";
    c.style.opacity = p > 3 ? "0" : p > 2.2 ? (1 - (p - 2.2) / .8).toFixed(2) : "1";
    c.style.zIndex = String(200 - Math.round(p * 20)); c.style.setProperty("--sd", Math.min(1, p / 2.2).toFixed(2)); c.__on = 1;
  });
  // a month name that slides into the stack fades away instead of peeking out behind it
  pg.querySelectorAll(".dc-mh").forEach(m => { const r = m.getBoundingClientRect(), o = Math.max(0, Math.min(1, (B - 64 - r.bottom) / 40)); m.style.opacity = o < 1 ? o.toFixed(2) : ""; });
}
function iwOffTop(el, anc) { let y = 0, e = el; while (e && e !== anc) { y += e.offsetTop; e = e.offsetParent; } return y; }
(() => { const pg = document.getElementById("page"); if (!pg) return; let q = 0;
  pg.addEventListener("scroll", () => { if (q) return; q = requestAnimationFrame(() => { q = 0; iwStack(); }); }, { passive: true });
  addEventListener("resize", () => requestAnimationFrame(iwStack)); })();
{ const _rp19 = renderPage; renderPage = function () { const r = _rp19.apply(this, arguments); requestAnimationFrame(iwStack); return r; }; }
{ const _nr19 = n4redraw; n4redraw = function () { const r = _nr19.apply(this, arguments); requestAnimationFrame(iwStack); return r; }; }

// ----- Last Time, drawn again: the day, then each set in an Apple Health style list -----
ACT.iwLast = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i], ex = getEx(it.ex) || {}, bw = ex.eq === "bw", { L, demo } = iwLastOf(it.ex), C = IWC[iwKind(s, i)] || IWTEAL;
  let h;
  if (!L) h = '<p class="lt9-empty">This is your first time doing ' + esc(iwNmS(ex.n || "this exercise", 30)) + ". Next time, this shows what you did today.</p>";
  else {
    const now = sessionSets(s.id).filter(x => x.exId === it.ex && !x.w).sort((a, b) => a.idx - b.idx);
    const { H } = iwHistAll(it.ex), past = H.filter(x => !x.today && x.d < L.d), P = past[past.length - 1];
    const top = x => x.sets.reduce((b, z) => (bw ? z.reps > b.reps : ((z.kg || 0) > (b.kg || 0) || ((z.kg || 0) === (b.kg || 0) && z.reps > b.reps))) ? z : b);
    const t = top(L), tot = L.sets.reduce((a, z) => a + (z.reps || 0), 0);
    h = '<div class="lt9-hd">' + iwDTile(L.d) + '<div class="lt9-ht"><b>' + N4WD[iwDT(L.d).getDay()] + "</b><span>" + iwAgo(L.d).replace(/^./, c => c.toUpperCase()) + "</span></div>" + (demo ? IWSAMP : "") + "</div>";
    // the top set, big, with how it compared with the workout before
    let cmp = "";
    if (P) { const b = top(P), dk = bw ? 0 : (t.kg || 0) - (b.kg || 0), dr = (t.reps || 0) - (b.reps || 0), cls = dk > 0 || (!dk && dr > 0) ? "up" : dk < 0 || (!dk && dr < 0) ? "dn" : "eq";
      const v = dk ? (dk > 0 ? "+" : "−") + fmtKg(Math.abs(dk)) + " kg" : dr ? (dr > 0 ? "+" : "−") + Math.abs(dr) + "R" : "Same";
      cmp = '<span class="lt9-cmp ' + cls + '">' + (cls === "up" ? IWI19.up : cls === "dn" ? IWI19.dn : "") + v + "<i>vs " + iwYD(P.d) + "</i></span>"; }
    h += '<div class="lt9-top" style="--c1:' + C[0] + ";--c2:" + C[1] + '"><span class="lt9-l">Top set</span><b class="lt9-v">' + (bw ? t.reps + "<small>R</small>" : fmtKg(t.kg || 0) + "<small>kg</small><u>×</u>" + t.reps + "<small>R</small>") + "</b>" + cmp + "</div>";
    // every set, one row each; today's set shows under it once you log it
    h += '<div class="lt9-g">' + L.sets.map((z, k) => { const n = now[k]; let td = "";
      if (n) { const up = bw ? n.reps - z.reps : ((n.kg || 0) - (z.kg || 0)) || ((n.reps || 0) - (z.reps || 0)) / 100;
        td = '<span class="lt9-td ' + (up > 0 ? "up" : up < 0 ? "dn" : "eq") + '">Today ' + iwSR(n, bw) + "</span>"; }
      return '<div class="lt9-r"><span class="lt9-n">Set ' + (k + 1) + '</span><span class="lt9-rv"><b>' + iwSR(z, bw) + "</b>" + td + "</span>"
        + (z.rir != null ? '<span class="rir ' + iwRirC(z.rir) + '">' + iwRir(z.rir) + "</span>" : '<span class="lt9-nr"></span>') + "</div>"; }).join("") + "</div>";
    h += '<div class="lt9-g lt9-s"><div class="lt9-r"><span class="lt9-n">Total reps</span><span class="lt9-rv"><b>' + tot + "R</b></span></div>"
      + (bw ? "" : '<div class="lt9-r"><span class="lt9-n">Total weight</span><span class="lt9-rv"><b>' + iwNum(L.sets.reduce((a, z) => a + (z.kg || 0) * (z.reps || 0), 0)) + " kg</b></span></div>") + "</div>";
    if (demo) h += '<p class="lt9-cap">Sample workout until you log this exercise twice.</p>';
  }
  openSheet("Last Time", iwNmS(ex.n || "", 30), '<div class="iw-sheet iw8 lt9">' + h + "</div>", { ios: true, name: "iwlast" });
};
const IWI19 = {
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5.5M6 11l6-6 6 6"/></svg>',
  dn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v13.5M6 13l6 6 6-6"/></svg>'
};

// ----- Records, drawn again from nothing, in the style of the Dashboard cards -----
function iwBars(vals, sel, labs, cls) {   // thin rounded bars like the Sets card; the record one lights up
  const mx = Math.max(1, ...vals), mn = Math.min(...vals.filter(v => v > 0).concat([mx]));
  const lo = Math.max(0, mn - (mx - mn) * .6 - .0001);
  return '<div class="r9-bars ' + (cls || "") + '"><div class="r9-bp">' + vals.map((v, k) => '<i class="' + (k === sel ? "on" : "") + '"><em style="height:' + (v > 0 ? Math.max(14, Math.round((v - lo) / (mx - lo) * 100)) : 0) + '%"></em></i>').join("") + "</div>"
    + (labs ? '<div class="r9-bx">' + labs.map((l, k) => '<span class="' + (k === sel ? "on" : "") + '">' + l + "</span>").join("") + "</div>" : "") + "</div>";
}
function vIwRec() {
  const P = PAGE, ex = getEx(P.ex) || { n: P.ex }, bw = ex.eq === "bw", C = P.k ? IWC[P.k] : IWTEAL, { H, demo } = iwHistAll(P.ex);
  let h = '<div class="r9" style="--c1:' + C[0] + ";--c2:" + C[1] + ";--c3:" + C[2] + '"><div class="r9-nav"><button class="gl8 sm" data-a="pageBack" aria-label="Back">' + IWI2.back + "</button><h1>" + esc(iwNmS(ex.n, 22)) + "</h1><span></span></div>";
  h += '<h2 class="r9-tt">Records' + (demo ? IWSAMP : "") + "</h2>";
  if (!H.length) return h + '<p class="r9-no">No records yet. Your first workout sets them.</p></div>';
  const S = iwRecStats(H, bw), L = H.slice(-7), sd = x => { const t = iwDT(x); return N4WD[t.getDay()].slice(0, 3) + " " + t.getDate() + " " + N4MON[t.getMonth()].slice(0, 3) + (t.getFullYear() !== new Date().getFullYear() ? " " + t.getFullYear() : ""); };
  const topOf = x => x.sets.reduce((b, z) => (bw ? z.reps > b.reps : ((z.kg || 0) > (b.kg || 0) || ((z.kg || 0) === (b.kg || 0) && z.reps > b.reps))) ? z : b);
  const bestD = bw ? S.mr.d : S.hv.d, LV = L.map(x => bw ? topOf(x).reps : topOf(x).kg || 0), li = L.findIndex(x => x.d === bestD);
  // the best set: big, in the day colour, with the last workouts as bars
  h += '<div class="r9-c r9-hero"><div class="r9-ht"><span class="r9-k">Best set</span><span class="r9-s">' + sd(bestD) + '</span><b class="r9-big">' + (bw ? S.mr.reps + "<small>R</small>" : fmtKg(S.hv.kg) + "<small>kg</small><u>×</u>" + S.hv.reps + "<small>R</small>") + "</b></div>"
    + iwBars(LV, li, L.map(x => String(iwDT(x.d).getDate())), "r9-hb") + '<span class="r9-cap">Top set, last ' + L.length + " workouts</span></div>";
  // four small cards, two by two
  const card = (k, v, u, s2, vals, sel) => '<div class="r9-c r9-sm"><span class="r9-k">' + k + '</span><span class="r9-s">' + s2 + '</span><b class="r9-v">' + v + (u ? "<small>" + u + "</small>" : "") + "</b>" + (vals ? iwBars(vals, sel, null, "r9-mini") : "") + "</div>";
  const e1s = L.map(x => Math.max(...x.sets.map(z => bw ? z.reps : iwE1(z.kg || 0, z.reps || 0)))), vols = L.map(x => x.sets.reduce((a, z) => a + (z.kg || 0) * (z.reps || 0), 0)), reps = L.map(x => Math.max(...x.sets.map(z => z.reps || 0)));
  h += '<div class="r9-grid">'
    + (bw ? card("Most reps in a workout", S.mrw.v, "R", sd(S.mrw.d), L.map(x => x.sets.reduce((a, z) => a + (z.reps || 0), 0)), L.findIndex(x => x.d === S.mrw.d))
      : card("Estimated max", iwHalf(S.e1.v), "kg", "From " + iwSR(S.e1, false), e1s, L.findIndex(x => x.d === S.e1.d)))
    + card("Most reps", S.mr.reps, "R", bw ? sd(S.mr.d) : "At " + fmtKg(S.mr.kg) + " kg", reps, L.findIndex(x => x.d === S.mr.d))
    + (bw ? card("Most sets", S.ms.v, "", sd(S.ms.d), L.map(x => x.sets.length), L.findIndex(x => x.d === S.ms.d))
      : card("Best workout", iwNum(S.vol.v), "kg", sd(S.vol.d), vols, L.findIndex(x => x.d === S.vol.d)))
    + card("Workouts", H.length, "", "Since " + iwYD(H[0].d), null) + "</div>";
  // heaviest for each number of reps, as bars you can read across
  if (!bw) { const R = Object.keys(S.byR).map(Number).sort((a, b) => a - b), keep = R.filter(r => !R.some(q => q > r && S.byR[q].kg >= S.byR[r].kg)).slice(-7);
    if (keep.length >= 2) { const v = keep.map(r => S.byR[r].kg);
      h += '<div class="r9-c r9-rep"><span class="r9-k">Heaviest by reps</span><span class="r9-s">Tap a bar</span>'
        + '<b class="r9-v" id="r9rv">' + fmtKg(v[v.length - 1]) + "<small>kg</small><u>×</u>" + keep[keep.length - 1] + "<small>R</small></b>"
        + iwBars(v, keep.length - 1, keep.map(r => r + "R"), "r9-rb") + "</div>";
      h = h.replace('class="r9-bars r9-rb"', 'class="r9-bars r9-rb" data-kg="' + v.join(",") + '" data-r="' + keep.join(",") + '"'); } }
  if (demo) h += '<p class="r9-f">Sample numbers until you log this exercise twice.</p>';
  return h + '<div style="height:calc(var(--sab) + 40px)"></div></div>';
}
// tap a bar on Heaviest by reps to read it
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest(".r9-rb"); if (!b) return; const bp = b.querySelector(".r9-bp"), I = [...bp.children], r = bp.getBoundingClientRect();
  const k = Math.max(0, Math.min(I.length - 1, Math.floor((e.clientX - r.left) / r.width * I.length))), kg = b.dataset.kg.split(","), rp = b.dataset.r.split(",");
  I.forEach((x, j) => x.classList.toggle("on", j === k)); [...b.querySelectorAll(".r9-bx span")].forEach((x, j) => x.classList.toggle("on", j === k));
  const v = $("#r9rv"); if (v) v.innerHTML = fmtKg(+kg[k]) + "<small>kg</small><u>×</u>" + rp[k] + "<small>R</small>"; haptic();
});

// ----- long exercise names get their short form on the exercise card and on History -----
{ const _vl19 = vLog; vLog = function () { const h = _vl19.apply(this, arguments);
  return typeof h === "string" ? h.replace(/(<div class="iw-mc[^>]*>[\s\S]*?<h2>)([^<]*)(<\/h2>)/, (m, a, n, b) => a + iwNmS(n, 21) + b) : h; }; }
{ const _nb19 = iwN4Build; iwN4Build = function (key) { const r = _nb19.apply(this, arguments);
  if (N4P[key] && N4P[key].h) N4P[key].h = N4P[key].h.replace(/<h1>([^<]*)<\/h1>/, (m, n) => "<h1>" + iwNmS(n, 22) + "</h1>"); return r; }; }

// ----- the mini player, like Apple Music on iOS 26 -----
// At rest: one glass bar above the tab bar with the exercise, the set you are on, the time, pause and next.
// Scroll down: the tab bar shrinks into one round button on the left, and the player slides into the
// same row next to it. Scroll up, or tap the round button, and the tab bar comes back.
function paintMini() {
  const m = $("#mini"), s = activeSession(), show = !!(s && !PAGE && (isStandalone() || /dev/.test(location.search)));
  m.hidden = !show; document.body.classList.toggle("hasmini", show);
  if (!show) return;
  const ci = pickLogi(s), P = pauseOf(s), n = s.items.length, inEx = ci >= 0 && ci < n, it = inEx ? s.items[ci] : null, ex = it ? getEx(it.ex) || {} : null;
  const R = inEx ? rowsFor(s, ci) : null, done = R ? R.rows.filter((r, k) => R.logged[k]).length : 0, tot = it ? it.n || (R ? R.rows.length : 0) : 0;
  const C = IWC[inEx ? iwKind(s, ci) : iwKind(s, 0)] || IWTEAL, p = tot ? done / tot : ci >= n ? 1 : 0, L = 2 * Math.PI * 20;
  const name = inEx ? iwNmS(ex.n || "", 17) : ci >= n ? "Cool-down" : "Warm-up", sub = inEx ? "Set " + Math.min(tot, done + 1) + " of " + tot : ci >= n ? "Last part" : "First part";
  m.style.setProperty("--mc", C[0]);
  m.innerHTML = '<button class="m19" data-a="resume" aria-label="Open workout"><span class="m19-t"><svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="20" class="tr"/><circle cx="23" cy="23" r="20" class="pr" stroke-dasharray="' + L.toFixed(1) + '" stroke-dashoffset="' + (L * (1 - p)).toFixed(1) + '"/></svg>'
    + (it ? '<span class="m19-i">' + tallThumb(it.ex) + "</span>" : '<span class="m19-i e">' + IWI.flag + "</span>") + '</span><span class="m19-x"><b>' + esc(name) + "</b><small>" + sub + ' · <span class="clock' + (P.at ? " paused" : "") + '" id="mclock">' + fmtClock(elapsed(s)) + "</span></small></span></button>"
    + '<button class="mb" data-a="pauseToggle" aria-label="' + (P.at ? "Resume" : "Pause") + '">' + (P.at ? I.play : I.pause) + '</button><button class="mb m19n" data-a="miniSkip" aria-label="Next exercise">' + IWI.skip + "</button>";
}
function iwFold() {
  let f = document.getElementById("fold"); const T = $("#tabs"); if (!T) return;
  const ico = t => { const b = T.querySelector('[data-tab="' + t + '"] .tic svg.f') || T.querySelector('[data-tab="' + t + '"] .tic svg'); return b ? b.outerHTML : ""; };
  if (!f) { f = document.createElement("div"); f.id = "fold"; document.body.appendChild(f); }
  if (f.dataset.tab !== TAB || !f.querySelector(".fb")) f.innerHTML = '<button class="fb" data-a="iwUnfold" aria-label="Show tabs">' + ico(TAB) + "</button>";
  f.dataset.tab = TAB;
}
ACT.iwUnfold = () => { haptic(); setFold(false); };

// ----- + sheet: plain white symbols drawn like Apple's own, no coloured tiles -----
Object.assign(W7SF, {
  dumbbell: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="1.6" y="9" width="2.6" height="6" rx="1.2"/><rect x="4.6" y="6.4" width="3.3" height="11.2" rx="1.5"/><rect x="7.6" y="10.9" width="8.8" height="2.2" rx="1.1"/><rect x="16.1" y="6.4" width="3.3" height="11.2" rx="1.5"/><rect x="19.8" y="9" width="2.6" height="6" rx="1.2"/></svg>',
  addc: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="2.5" y="4.8" width="13" height="2.1" rx="1.05"/><rect x="2.5" y="10.4" width="13" height="2.1" rx="1.05"/><rect x="2.5" y="16" width="7.5" height="2.1" rx="1.05"/><rect x="12.8" y="16.05" width="9.4" height="2.2" rx="1.1"/><rect x="16.4" y="12.45" width="2.2" height="9.4" rx="1.1"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="4.3" cy="6" r="1.75"/><circle cx="4.3" cy="12" r="1.75"/><circle cx="4.3" cy="18" r="1.75"/><rect x="8.4" y="4.95" width="13.2" height="2.1" rx="1.05"/><rect x="8.4" y="10.95" width="13.2" height="2.1" rx="1.05"/><rect x="8.4" y="16.95" width="13.2" height="2.1" rx="1.05"/></svg>',
  cycle: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6.5 3.6h11A3.4 3.4 0 0 1 20.9 7v1.6H3.1V7a3.4 3.4 0 0 1 3.4-3.4z"/><rect x="3.95" y="4.45" width="16.1" height="15.6" rx="2.8" fill="none" stroke="currentColor" stroke-width="1.7"/><g fill="currentColor"><rect x="6.6" y="11" width="2.4" height="2.2" rx=".6"/><rect x="10.8" y="11" width="2.4" height="2.2" rx=".6"/><rect x="15" y="11" width="2.4" height="2.2" rx=".6"/><rect x="6.6" y="15" width="2.4" height="2.2" rx=".6"/><rect x="10.8" y="15" width="2.4" height="2.2" rx=".6"/></g></svg>'
});

// ----- Dashboard: one picked day for every card; picking a day on one card picks it on the others too -----
// The older rule (14.9.2) lets go of a picked day when you tap outside its card. It runs first, so the day
// that was picked is read here, on the window, before it can be cleared.
let IWDAY19 = null;
const iwDayNow = () => N4DSEL.sets != null ? N4DSEL.sets : N4DSEL.ex != null ? N4DSEL.ex : N4WKSEL;
addEventListener("pointerdown", e => { const t = e.target; IWDAY19 = t.closest && (t.closest(".n4-dcard") || t.closest(".n4-wkcard")) ? iwDayNow() : null; }, true);
{ const paint = v => { N4DSEL.sets = v; N4DSEL.ex = v; N4WKSEL = v; haptic(); n4dayRedraw("sets"); n4dayRedraw("ex"); n4wkRedraw(); };
  const pick = i => paint(IWDAY19 === i ? null : i);
  ACT.n4dbar = el => pick(+el.dataset.i);
  ACT.n4wkbar = el => pick(+el.dataset.i);
  const _dc = ACT.n4dcard, _wc = ACT.n4wkcard;
  ACT.n4dcard = el => (IWDAY19 != null ? paint(null) : _dc(el));
  ACT.n4wkcard = el => (IWDAY19 != null ? paint(null) : _wc(el)); }
// on a computer with ?dev, the F key folds and unfolds the tab bar, to check the mini player without a finger
document.addEventListener("keydown", e => { if (e.key !== "f" || !/dev/.test(location.search) || (e.target.closest && e.target.closest("input,textarea"))) return; setFold(!document.body.classList.contains("tsmall")); });
