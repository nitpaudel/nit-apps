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
  resume: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12a7.5 7.5 0 11-2.2-5.3"/><path d="M19.5 4.5v4.2h-4.2"/></svg>',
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
// close: the page's edges close in on the mini bar while the content sinks and fades; the floating bar
// flies into the mini bar and becomes it
{ const _min = ACT.minimize; ACT.minimize = function () {
  const pg = $("#page"), M = $("#main"), was = PAGE && PAGE.kind === "log" && !iwReduce();
  if (!was) return _min.apply(this, arguments);
  const t0 = pg.style.transform || "none", r0 = parseFloat(pg.style.borderRadius) || 0, mt = M ? (M.style.transform || "scale(.93)") : "", mo = M ? (M.style.opacity || ".4") : "";
  const F = $("#iwfix"), Fc = F ? F.cloneNode(true) : null, w = pg.querySelector(".iw");
  pg.classList.add("vup"); IWFALL = Date.now();
  const out = _min.apply(this, arguments);
  pg.style.transform = ""; pg.style.borderRadius = ""; if (M) { M.style.transform = ""; M.style.opacity = ""; M.style.transition = ""; }
  const m = $("#mini"), R = iwMiniBox();
  const a = pg.animate([{ transform: t0, clipPath: "inset(0px 0px 0px 0px round " + r0 + "px)", webkitClipPath: "inset(0px 0px 0px 0px round " + r0 + "px)", backgroundColor: "#000", opacity: 1 },
    { backgroundColor: "#1C1C1E", opacity: 1, offset: .6 }, { transform: "none", clipPath: iwClip(R, 28), webkitClipPath: iwClip(R, 28), backgroundColor: "#3A3A3E", opacity: 0 }], { duration: 480, easing: IWE, fill: "forwards" });
  if (w) w.animate([{ transform: "none", opacity: 1 }, { opacity: 0, offset: .55 }, { transform: "translateY(" + Math.round((R.top - innerHeight * .5) * .3) + "px) scale(.92)", opacity: 0 }], { duration: 480, easing: IWE, fill: "forwards" });
  a.onfinish = () => { a.cancel(); if (w) w.getAnimations().forEach(x => x.cancel()); IWFALL = 0; requestAnimationFrame(() => { if (!PAGE || PAGE.kind !== "log") pg.classList.remove("vup"); }); };
  if (M) M.animate([{ transform: mt, opacity: mo }, { transform: "none", opacity: 1 }], { duration: 480, easing: IWE });
  if (Fc) { Fc.id = "iwfixg"; Fc.style.pointerEvents = "none"; Fc.style.zIndex = "46"; document.body.appendChild(Fc); const fa = iwBarFly(Fc, R, true); if (fa) fa.onfinish = () => Fc.remove(); else Fc.remove(); }
  if (m && !m.hidden) { m.animate([{ opacity: 0 }, { opacity: 0, offset: .55 }, { opacity: 1 }], { duration: 480, easing: "linear", fill: "backwards" }); }
  const T = $("#tabs"); if (T && !T.hidden) T.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 220, fill: "backwards" });
  return out; }; }
{ const _rp2 = renderPage; renderPage = function () { const r = _rp2.apply(this, arguments); if (!PAGE && !IWFALL) $("#page").classList.remove("vup"); return r; }; }
// swipe down from the top of the workout: the page follows the finger, shrinks a little, and the app behind shows through
(() => { let y0 = null, x0 = 0, on = false, dy = 0, lt = 0, ly = 0, v = 0;
  const vis = d => { const y = d < 220 ? d : 220 + (d - 220) * .55, p = Math.min(1, y / (innerHeight * .55));
    return { t: "translateY(" + y.toFixed(1) + "px) scale(" + (1 - p * .1).toFixed(4) + ")", r: Math.min(40, y / 3).toFixed(1) + "px", p, y }; };
  const paint = d => { const pg = $("#page"), M = $("#main"), F = $("#iwfix"), V = vis(d);
    pg.style.transformOrigin = "50% 0"; pg.style.transform = V.t; pg.style.borderRadius = V.r;
    if (M) { M.style.transition = "none"; M.style.transform = "scale(" + (.93 + .07 * V.p).toFixed(4) + ")"; M.style.opacity = (.4 + .6 * V.p).toFixed(3); }
    if (F) F.style.transform = "translateY(" + V.y.toFixed(1) + "px)"; };
  const clear = () => { const pg = $("#page"), M = $("#main"), F = $("#iwfix"); pg.style.transform = ""; pg.style.borderRadius = ""; if (M) { M.style.transform = ""; M.style.opacity = ""; M.style.transition = ""; } if (F) F.style.transform = ""; };
  document.addEventListener("touchstart", e => { const pg = $("#page"); y0 = null; on = false;
    if (!PAGE || PAGE.kind !== "log" || !pg || pg.scrollTop > 2 || SHEET || KP || e.touches.length > 1 || e.target.closest(".iw-bar,#iwpages,#iwfix")) return;
    y0 = ly = e.touches[0].clientY; x0 = e.touches[0].clientX; lt = Date.now(); v = 0; }, { passive: true });
  document.addEventListener("touchmove", e => { if (y0 == null) return; const y = e.touches[0].clientY, d = y - y0, dx = Math.abs(e.touches[0].clientX - x0), pg = $("#page");
    if (!on && dx > 24 && dx > d) { y0 = null; return; }
    if (!on && (d < 6 || pg.scrollTop > 0)) { if (d < -6) y0 = null; return; }
    on = true; e.preventDefault(); const now = Date.now(); v = (y - ly) / Math.max(1, now - lt); ly = y; lt = now; dy = Math.max(0, d); paint(dy); }, { passive: false });
  const end = () => { if (y0 == null) return; y0 = null; if (!on) return; on = false;
    if (dy > 130 || (dy > 40 && v > .5)) { haptic(); ACT.minimize(); return; }
    const pg = $("#page"), M = $("#main"), F = $("#iwfix"), V = vis(dy), mt = M ? M.style.transform : "", mo = M ? M.style.opacity : "", ft = F ? F.style.transform : "";
    clear();
    pg.animate([{ transform: V.t, borderRadius: V.r }, { transform: "none", borderRadius: "0px" }], { duration: 420, easing: IWE });
    if (M && mt) M.animate([{ transform: mt, opacity: mo }, { transform: "scale(.93)", opacity: .4 }], { duration: 420, easing: IWE });
    if (F && ft) F.animate([{ transform: ft }, { transform: "none" }], { duration: 420, easing: IWE }); };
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
    const p = wk / 129, wob = Math.sin(wk * .7 + rnd()) * .012 + (rnd() - .5) * .014, fr = Math.min(1.0, .52 + .48 * p + wob);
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
const IWCOOL = {
  "Doorway chest stretch": IWFIG("<circle cx=\"28\" cy=\"7\" r=\"4.8\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M28 14v16M28 30l-5 15M28 30l5 15M28 17H15V5\"/><path d=\"M11 2v44\" stroke-width=\"2.2\" opacity=\".45\"/>"),
  "Overhead triceps stretch": IWFIG("<circle cx=\"20\" cy=\"11\" r=\"4.8\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M23 18v14M23 32l-5 13M23 32l5 13M26 19l4-15l-2 11M20 19l-4 9l5 3\"/>"),
  "Cross-body shoulder stretch": IWFIG("<circle cx=\"25\" cy=\"8\" r=\"4.8\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M25 15v16M25 31l-5 14M25 31l5 14M29 19L8 21M21 18l-6 9 7-5\"/>"),
  "Child's pose": IWFIG("<circle cx=\"9\" cy=\"35\" r=\"4.8\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M42 43H26l9-14M35 29L16 36M16 36L3 43\"/><path d=\"M2 46h44\" stroke-width=\"2.2\" opacity=\".45\"/>"),
  "Lat stretch": IWFIG("<circle cx=\"21\" cy=\"11\" r=\"4.8\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M19 31c2-6 4-10 7-14M19 31l-5 14M19 31l6 14M27 17L40 5M28 20l14-9\"/>"),
  "Biceps wall stretch": IWFIG("<circle cx=\"30\" cy=\"7\" r=\"4.8\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M30 14v16M30 30l-5 15M30 30l5 15M30 17L12 25\"/><path d=\"M10 2v44\" stroke-width=\"2.2\" opacity=\".45\"/>"),
  "Hip flexor stretch": IWFIG("<circle cx=\"20\" cy=\"8\" r=\"4.8\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M20 15v15M20 30h12v14M20 30l-9 14H3M20 18l8 9\"/><path d=\"M2 46h44\" stroke-width=\"2.2\" opacity=\".45\"/>"),
  "Hamstring stretch": IWFIG("<circle cx=\"30\" cy=\"24\" r=\"4.8\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M10 41h34M10 41l15-13M25 28l16 9\"/><path d=\"M2 45h44\" stroke-width=\"2.2\" opacity=\".45\"/>"),
  "Quad stretch": IWFIG("<circle cx=\"22\" cy=\"7\" r=\"4.8\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M22 14v16M22 30v15M22 30l7 9 3-10M23 18l8 12M21 18l-8 9\"/>")
};
const IWCOOLHD = IWFIG("<circle cx=\"21\" cy=\"11\" r=\"4.8\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M19 31c2-6 4-10 7-14M19 31l-5 14M19 31l6 14M27 17L40 5M28 20l14-9\"/>");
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
