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
  const h = brainHist(s.items[i].ex, s.id), last = h[h.length - 1]; if (!last) return null;   // 15.35: real workouts only, like the brain
  for (let k = 0; k < R.rows.length; k++) {
    const r = R.rows[k], p = last.sets[k]; if (!p || R.logged[k]) continue;
    if (r.kg != null && p.kg != null && r.kg > p.kg) return { k, f: "kg", why: "More weight than last time (" + fmtKg(p.kg) + " kg). This is the one that matters." };
    if (r.reps != null && r.reps > p.reps && (r.kg == null || r.kg >= (p.kg || 0))) return { k, f: "reps", why: "Beat last time: " + p.reps + " reps" + (p.kg ? " at " + fmtKg(p.kg) + " kg" : "") + ". This is the one that matters." };
  }
  return null;
}
// 15.35: the brain picks up to 3 exercises a workout that get a drop set on their last set (rulebook T39, T44). You can still delete it or add more.
const IWDROPAUTO = {};
function iwAutoDrop(s, i, R) {
  const k = R.rows.length - 1, key = s.id + ":" + i + ":" + k; if (k < 0 || IWDROPAUTO[key]) return; IWDROPAUTO[key] = 1;
  if (!brainDropPlan(s).includes(i) || IWDROP[key] || iwDropsLogged(s, i, k).length) return;
  const r = R.rows[k], st = ex => ex.step || 2.5, kg = R.logged[k] ? R.logged[k].kg : r.kg; if (!kg) return;
  IWDROP[key] = [{ kg: Math.max(st(R.ex), Math.round(kg * 0.8 / st(R.ex)) * st(R.ex)), reps: r.lo, auto: 1 }];
}
function vExPage(s, i, kind) {
  kind = kind || iwKind(s, i);
  const it = s.items[i], R = rowsFor(s, i); if (!R) return "";
  if (typeof brainDropPlan === "function") iwAutoDrop(s, i, R);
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
  if (it.tip) h += '<div class="iw-tip" style="margin:10px 16px 0;padding:10px 12px;border-radius:12px;background:rgba(47,107,255,.14);font-size:14px;line-height:1.35">' + esc(it.tip) + "</div>";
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
      h += '<div class="iw-row drop' + (done ? " iwd" : "") + (on ? " cur" : "") + '" data-i="' + i + '" data-k="' + k + '"><span class="lk"></span><span class="dk"></span>'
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
ACT.iwSkip = () => { const s = activeSession(); if (!s) return; closeSheet(); if (REST) stopRest(); iwFlip(1); };
// the bar gets out of the way while you scroll down, and comes back when you scroll up or reach the end
(() => { let last = 0; document.addEventListener("scroll", e => { const p = e.target; if (!p || p.id !== "page" || !PAGE || PAGE.kind !== "log") return;
  const y = p.scrollTop, end = p.scrollHeight - p.clientHeight - y < 6;
  if (end || y < 30 || y < last - 6) document.body.classList.remove("iwhide"); else if (y > last + 6) document.body.classList.add("iwhide");
  last = y; }, true); })();
ACT.iwPg = el => { IWPG = +el.dataset.pg; const p = $("#iwpages"); if (p) p.scrollTo({ left: p.clientWidth * IWPG, behavior: "smooth" }); $$("#iwdots [data-pg]").forEach(b => b.classList.toggle("on", +b.dataset.pg === IWPG)); };
ACT.iwWhy = el => { haptic(); toast(el.dataset.w); };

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
  if (pl.length + dl.length >= BRAIN_DROPS_MAX) return;   // 15.35: up to 3 drops after a set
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
  const row = e.target.closest(".iw-row.tr, .iw-row.drop"); if (!row || e.target.closest(".ck,.ast")) { IWTAP = { k: null, t: 0 }; return; }   // 15.35: double tap a drop set too = one more drop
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
// the three-line menu: everything else
ACT.iwMenu = () => {
  const s = activeSession(); if (!s) return; const i = LOGI, inEx = i >= 0 && i < s.items.length, d = ' data-i="' + i + '"';
  const row = (ic, t, a, x, c) => '<button class="iw-mr' + (c ? " " + c : "") + '" data-a="' + a + '"' + (x || "") + ">" + ic + "<b>" + t + "</b></button>";
  let h = '<div class="iw-mg">' + row(IWI.list, "All Exercises", "iwList") + row(IWI.plus, "Add Exercise", "addEx")
    + (inEx ? row(IWI.swap, "Swap Exercise", "swapEx", d) + row(IWI.skip, "Skip Exercise", "iwSkip") : "") + row(IWTRUMP, "Trump Card", "iwTrump") + "</div>";
  openSheet("", "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + h + "</div>", { ios: true, name: "iwmenu" });
};
const iwVars = s => { const C = IWC[iwKind(s, LOGI)]; return "--d1:" + C[0] + ";--d2:" + C[1] + ";--d3:" + C[2]; };
// settings, in the same Apple style as the rest of the workout
const IWSET = [["restOn", "Rest Timer", "Counts down after every set", true], ["rirTrack", "Reps in Reserve", "Show the colour badge on each set", true],
  ["ssScroll", "Superset Auto-Scroll", "Go to the paired exercise after each set", true], ["autoNext", "Auto Next", "Move on when every set is done", true],
  ["keepAlive", "Keep Screen On", "During a workout", true]];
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
  let h = row(-1, '<span class="iw-lt w">' + iwWarmFig() + "</span>", "Warm-up", IWPH.w.sub, LOGI === -1, iwPhDone(s, "w"));
  s.items.forEach((it, i) => { const n = Object.keys(loggedByIdx(s, it.ex)).length; h += row(i, '<img class="iw-lt" alt="" src="' + iwHero(it.ex) + '">', (getEx(it.ex) || {}).n || it.ex, (lab[i] ? lab[i] + " · " : "") + n + " of " + it.n + " sets", LOGI === i, exDone(s, i)); });
  h += row(s.items.length, '<span class="iw-lt w">' + IWI.flag + "</span>", "Cool-down", IWPH.c.sub, LOGI === s.items.length, iwPhDone(s, "c"));
  openSheet("Exercises", s.name || "", '<div class="iw-sheet">' + h + '<button class="iw-sb" data-a="addEx" style="margin-top:10px">' + IWI.plus + "Add Exercise</button></div>", { ios: true, tall: true, name: "iwlist" });
};
ACT.iwGo = el => { closeSheet(); iwResume(activeSession()); IWPG = 0; ACT.goEx(el); };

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
  // 15.26 (Nit): the end card always comes, even when no set was ticked (End Workout, the flag, finishing, after skips)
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
{ const _r2 = render; render = function () { const r = _r2.apply(this, arguments); try { iwFold(); } catch (_) {} return r; }; }

// ----- Strength, 15.10: one page under the sets, three numbers, a soft line you can slide along -----
function iwSeed(str) { let h = 2166136261; for (let k = 0; k < str.length; k++) { h ^= str.charCodeAt(k); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; }; }
// made-up history so every exercise shows a line before real workouts exist; never saved
let IWSTR = null;
// slide a finger along the graph: the three numbers show that day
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
const iwRestOf = (s, i) => { const it = s.items[i], ex = getEx(it.ex) || {}; return it.rest || ex.rest || 90; };
const iwRestTxt = v => v < 60 ? v + "s" : Math.floor(v / 60) + ":" + String(v % 60).padStart(2, "0");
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
// ----- Warm-up page before the first exercise, Cool-down page after the last -----
const IWPH = {
  w: { title: "Warm-up", eyebrow: "Before you lift", sub: "4 moves · about 5 min", pre: "w",
    list: { chest: [["Arm circles", "30 sec each way"], ["Band pull-aparts", "15 reps"], ["Scap push-ups", "10 reps"], ["Push-ups", "10 easy reps"]],
      back: [["Arm circles", "30 sec each way"], ["Cat-cow", "8 slow reps"], ["Band pull-aparts", "15 reps"], ["Dead hang", "20 sec"]],
      legs: [["Bodyweight squats", "15 reps"], ["Leg swings", "10 each side"], ["Hip circles", "10 each way"], ["Walking lunges", "8 each side"]],
      // 15.26: B days get their own moves, so all six days look different
      chestB: [["Wrist circles", "20 sec each way"], ["Band dislocates", "10 slow reps"], ["Shoulder external rotation", "12 each side"], ["Incline push-ups", "10 easy reps"]],
      backB: [["Torso twists", "10 each side"], ["Scap pull-ups", "8 reps"], ["Light face pulls", "15 reps"], ["Light lat pulldown", "12 reps"]],
      legsB: [["Ankle rocks", "10 each side"], ["Glute bridges", "12 reps"], ["Cossack squats", "6 each side"], ["World's greatest stretch", "5 each side"]] } },
  c: { title: "Cool-down", eyebrow: "After you lift", sub: "4 moves · about 5 min", pre: "c",
    list: { chest: [["Doorway chest stretch", "45 sec each side"], ["Overhead triceps stretch", "30 sec each side"], ["Cross-body shoulder stretch", "30 sec each side"], ["Child's pose", "45 sec"]],
      back: [["Lat stretch", "45 sec each side"], ["Cross-body shoulder stretch", "30 sec each side"], ["Biceps wall stretch", "30 sec each side"], ["Child's pose", "45 sec"]],
      legs: [["Hip flexor stretch", "45 sec each side"], ["Hamstring stretch", "45 sec each side"], ["Quad stretch", "30 sec each side"], ["Child's pose", "45 sec"]],
      chestB: [["Wall pec stretch", "45 sec each side"], ["Biceps wall stretch", "30 sec each side"], ["Wrist flexor stretch", "30 sec each side"], ["Overhead triceps stretch", "30 sec each side"]],
      backB: [["Puppy pose", "45 sec"], ["Upper back hug", "30 sec"], ["Overhead side bend", "30 sec each side"], ["Neck side stretch", "30 sec each side"]],
      legsB: [["Pigeon stretch", "45 sec each side"], ["Adductor side lunge", "30 sec each side"], ["Calf wall stretch", "30 sec each side"], ["Seated glute stretch", "45 sec each side"]] } }
};
const iwPhList = (s, w) => { const k = iwKind(s, w === "w" ? 0 : s.items.length - 1); return (/B$/.test(s.dayKey || "") && IWPH[w].list[k + "B"]) || IWPH[w].list[k] || IWPH[w].list.legs; };
const iwPhDone = (s, w) => { const L = iwPhList(s, w); return fixDone(s, w, L.length).every(Boolean); };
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
function iwUnlockAudio() { if (IWAU) return; IWAU = true; try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; } catch (_) {}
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
ACT.miniSkip = () => { const s = activeSession(); if (!s) return; const cur = pickLogi(s); let n = s.items.length;
  for (let j = cur + 1; j < s.items.length; j++) if (!exDone(s, j)) { n = j; break; }
  LOGI = Math.min(s.items.length, n); haptic(); paintMini(); };
// ----- Strength: day colour, the true average, a gold PR dot on the graph -----
const IWCH = { W: 330, T: 22, Bm: 136, Lx: 8, Rx: 322 };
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
  h += '<div class="hx-hd"><span>' + lab + "" + "</span><b>" + (list.length ? f(mx) : "0") + "<small>" + U + "</small></b><i>" + sub + "</i></div>";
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
      + tile("Top set", (bw ? "" : f(bs.kg || 0) + " kg × ") + bs.reps + (bw ? " reps" : ""), 1)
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

// ----- three more chips: Last Time, Goal, Plates (barbell and plate machines only) -----
const iwAgo = d => { const n = Math.round((iwDT(iwISO(new Date())) - iwDT(d)) / 864e5); return n <= 0 ? "today" : n === 1 ? "yesterday" : n < 14 ? n + " days ago" : n < 60 ? Math.round(n / 7) + " weeks ago" : Math.round(n / 30) + " months ago"; };
const iwSetTxt = (z, bw) => (bw ? "" : fmtKg(z.kg || 0) + " kg × ") + z.reps + (bw ? " reps" : "");
// what to aim for today, from last time and the rep range: more reps first, then more weight
ACT.iwGoalUse = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, R = rowsFor(s, i); if (!R) return;
  let k = R.rows.findIndex((r, q) => !R.logged[q]); if (k < 0) k = R.rows.length - 1;
  const key = s.id + ":" + i + ":" + k, ex = getEx(s.items[i].ex) || {};
  DRAFT[key] = Object.assign({}, DRAFT[key] || {}, ex.eq === "bw" ? {} : { kg: String(fmtKg(+el.dataset.kg)) }, { reps: String(el.dataset.r) });
  haptic(); closeSheet(); renderPage(true);
};
// plate maths: what to put on each side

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
const IWCOOLHD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 12L12.00 2.50M12.00 6.30L14.14 3.92M12.00 6.30L9.86 3.92M12 12L3.77 7.25M7.06 9.15L6.07 6.11M7.06 9.15L3.93 9.82M12 12L3.77 16.75M7.06 14.85L3.93 14.18M7.06 14.85L6.07 17.89M12 12L12.00 21.50M12.00 17.70L9.86 20.08M12.00 17.70L14.14 20.08M12 12L20.23 16.75M16.94 14.85L17.93 17.89M16.94 14.85L20.07 14.18M12 12L20.23 7.25M16.94 9.15L20.07 9.82M16.94 9.15L17.93 6.11"/></svg>';
// the exercise list: the cool-down row gets its own picture too
{ const _il = ACT.iwList; ACT.iwList = function () { const r = _il.apply(this, arguments); const rows = $$("#sheet .iw-lr"); const last = rows[rows.length - 1]; if (last) { const t = last.querySelector(".iw-lt.w"); if (t) t.innerHTML = IWCOOLHD; } return r; }; }

// ----- the day page (one tap on the open day card), 15.22 redesign -----
// Apple Fitness style: big title, a stat grid, the muscles, then every exercise of the day in one list.
// Text and drawn icons only, so the whole page is there the moment it opens.
function vPreview(dk) {
  const d = today(), items = itemsForDay(dk, d), lab = ssLabels(items), wk = programWeek(d), kind = iwKindDk(dk) || "chest", C = IWC[kind];
  const mus = {}; let sets = 0;
  items.forEach(it => { const m = tagsOf(it.ex)[0]; mus[m] = (mus[m] || 0) + it.n; sets += it.n; });
  const mins = 10 + Math.round(items.reduce((a, it) => a + it.n * (((getEx(it.ex) || {}).rest || 90) + 45), 0) / 60) + 5;
  const act = activeSession(), mine = act && act.dayKey === dk, art = typeof w7img === "function" ? w7img(dk) : "";
  const wd = new Date().toLocaleDateString("en-US", { weekday: "long" });
  let h = '<div class="dp kd-' + kind + '" style="--d1:' + C[0] + ";--d2:" + C[1] + ";--d3:" + C[2] + '">';
  h += '<div class="dp-nav"><button class="gl8 sm" data-a="pageBack" aria-label="Back">' + IWI2.back + '</button><button class="gl8 sm" data-a="prevMenu" data-day="' + dk + '" aria-label="Options">' + IWI3.dots + "</button></div>";
  h += '<div class="dp-hd">' + (art ? '<img class="dp-art' + (kind === "legs" ? " l" : "") + '" alt="" src="' + art + '" decoding="sync">' : "")
    + '<span class="dp-ey">' + (mine ? "In progress" : ((typeof brainQueue === "function" ? brainQueue(d, 1)[0] : dayKeyFor(d)) === dk ? "Today · " : "") + "Week " + wk) + "</span><h1>" + esc(DAYS[dk].name).replace(/ (\S+ \S)$/, " <span class=\"nw\">$1</span>") + "</h1></div>";
  h += '<div class="dp-grid"><div><span>Exercises</span><b>' + items.length + '</b></div><div><span>Sets</span><b>' + sets + '</b></div><div><span>Time</span><b>' + mins + "<small>MIN</small></b></div></div>";
  const ms = Object.keys(mus).sort((a, b) => mus[b] - mus[a]);
  h += '<div class="dp-mus">' + ms.map(m => '<button class="dp-m" data-a="muscle" data-m="' + esc(m) + '"><b>' + esc(m) + "</b></button>").join("") + "</div>";
  h += '<div class="dp-eh"><h2>Today\'s plan</h2><button class="gl8 sm" data-a="addExDay" data-day="' + dk + '" aria-label="Add exercise">' + IWI3.plus + "</button></div>";
  h += '<div class="dp-list"><div class="dp-r ph"><span class="dp-n w">W</span><span class="dp-t"><b>Warm-up</b><span>4 moves</span></span><span class="dp-v">5 min</span></div>';
  let n = 0;
  items.forEach((it, i) => {
    const ex = exFor(it); if (!ex) return;
    const r = it.rr && it.rr[0] ? it.rr[0] : ex.r, rr = r[0] === r[1] ? String(r[0]) : r[0] + "-" + r[1];
    const tag = lab[i] || String(++n); if (lab[i]) n++;
    const ssTop = lab[i] && /1$/.test(lab[i]), ssEnd = lab[i] && !/1$/.test(lab[i]);
    h += '<button class="dp-r' + (ssTop ? " ss1" : ssEnd ? " ss2" : "") + '" data-a="exOpts" data-i="' + i + '" data-day="' + dk + '"><span class="dp-n">' + tag + '</span><span class="dp-t"><b>' + esc(iwNmS(ex.n, 30)) + "</b><span>" + esc(tagsOf(it.ex).slice(0, 2).join(", ")) + "</span></span>"
      + '<span class="dp-v">' + it.n + (it.n === 1 ? " set" : " sets") + "</span></button>";   // 15.26: sets only, no rep range
  });
  h += "</div>";
  // 15.26: the button sits in the page (sticky), so it can never float up the middle of the page while scrolling
  h += '<div class="dp-go kd-' + kind + '">' + (act ? (mine ? '<button class="dp-btn" data-a="resume">Resume Workout</button>' : '<button class="dp-btn soft" data-a="resume">Resume ' + esc(act.name) + "</button>")
    : '<button class="dp-btn" data-a="start" data-day="' + dk + '">Start Workout</button>') + "</div></div>";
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
// 15.25 (Nit, 21 Dec): new warm-up and cool-down figures, made from the Gemini set he liked. The ones he
// called spot on are kept as drawn; push-up, dead hang, glute bridge, band dislocate, jumping jacks and neck
// stretch were redrawn to match them, and arm circles was added. One colour: the day colour (currentColor).
const IWICO = {"c-adductor-side-lunge":"<path d=\"M91.9,83.1c1.7,0.3 3.4,1.0 4.9,1.9c1.2,-0.6 2.7,-0.7 4.1,-0.2c1.7,0.6 3.0,2.2 3.2,4.1l2.1,15.4c0.2,2.0 -0.8,3.9 -2.6,4.7l-5.8,2.7l18.8,13.8l25.8,15.6l11.4,4.2c1.8,0.6 2.7,2.6 2.1,4.5c-0.6,1.8 -2.5,2.8 -4.4,2.3l-12.0,-3.5c-0.1,-0.0 -0.3,-0.1 -0.5,-0.2c-0.1,-0.0 -0.2,-0.0 -0.3,-0.1l-27.4,-13.9c-0.0,-0.0 -0.1,-0.0 -0.1,-0.0c-0.1,-0.0 -0.3,-0.1 -0.4,-0.2l-23.5,-15.2c-0.9,0.0 -1.8,0.0 -2.7,-0.1c-0.3,-0.0 -0.7,-0.1 -1.0,-0.2l-4.0,1.9c-0.6,0.2 -1.2,0.4 -1.9,0.3l-8.2,4.5l-5.5,22.3c-0.0,0.0 -0.0,0.0 -0.0,0.0c-0.3,1.4 -1.4,2.6 -2.8,3.0l-12.1,3.5c-1.8,0.5 -3.8,-0.4 -4.4,-2.3c-0.6,-1.8 0.3,-3.8 2.1,-4.5l9.6,-3.5l3.4,-22.5c0.0,-0.3 0.1,-0.6 0.1,-0.9c-0.9,-1.1 -1.2,-2.8 -0.4,-4.3l6.4,-12.2c0.0,-0.0 0.0,-0.0 0.0,-0.1c0.0,-0.0 0.0,-0.1 0.1,-0.2l12.1,-19.9c0.9,-1.6 2.7,-2.5 4.6,-2.4c1.4,0.0 2.7,0.7 3.7,1.8c1.6,-0.3 3.5,-0.2 5.2,0.0zM77.9,107.0c0.1,-0.1 0.3,-0.2 0.4,-0.2c0.4,-1.9 0.6,-4.0 0.7,-6.2l-5.4,7.9l-1.5,2.4z\"/><circle cx=\"94\" cy=\"65\" r=\"10.5\"/>","c-biceps-wall-stretch":"<path d=\"M110.5,69.2c0.1,0.0 0.2,0.0 0.4,0.1c1.7,0.1 3.2,1.0 4.1,2.5l10.8,18.8c0.0,0.0 0.0,0.0 0.0,0.0c0.4,0.8 0.6,1.8 0.5,2.8l-1.5,10.9c-0.3,2.0 -2.1,3.5 -4.2,3.3c-2.0,-0.1 -3.6,-1.9 -3.5,-4.0l0.3,-9.5l-4.3,-6.5c-2.1,5.1 -4.6,11.2 -5.7,16.8c-0.0,0.3 -0.1,0.7 -0.2,1.0l9.6,24.3c0.2,0.5 0.3,1.0 0.3,1.6l1.6,22.4l7.3,2.5c1.8,0.6 2.8,2.5 2.2,4.4c-0.5,1.8 -2.4,2.9 -4.3,2.4l-9.9,-2.5c-0.4,-0.1 -0.8,-0.2 -1.2,-0.5c-0.8,-0.5 -1.5,-1.4 -1.7,-2.4c-0.0,-0.1 -0.0,-0.3 -0.0,-0.4l-3.9,-23.9l-7.7,-16.7l-6.2,16.6l-4.3,21.0l5.6,2.1c1.7,0.7 2.7,2.6 2.1,4.4c-0.6,1.8 -2.5,2.8 -4.3,2.3l-9.0,-2.5c-1.9,-0.5 -3.2,-2.3 -2.9,-4.3l2.8,-25.0c0.0,-0.3 0.0,-0.6 0.1,-0.9c0.0,-0.0 0.0,-0.1 0.0,-0.2l8.4,-27.3c0.0,-1.0 0.3,-2.1 0.9,-3.3c2.4,-5.5 4.0,-12.4 5.3,-17.9l-11.5,3.5c-0.1,0.0 -0.2,0.0 -0.4,0.1l-25.1,5.4c-1.2,0.2 -2.4,-0.0 -3.3,-0.8v61c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5v-115c0,-1.3 1.1,-2.5 2.5,-2.5c1.3,0 2.5,1.1 2.5,2.5l0,48c0.4,-0.3 0.9,-0.6 1.5,-0.7l24.6,-6.5l21.9,-8.0c1.5,-0.5 3.1,-0.3 4.5,0.4c0.1,0.0 0.2,0.0 0.4,0.1z\"/><circle cx=\"115\" cy=\"50\" r=\"10.5\"/>","c-calf-wall-stretch":"<path d=\"M95.8,74.4c0.7,-2.4 2.3,-4.0 4.2,-4.9c0.0,-0.0 0.0,-0.0 0.0,-0.0c1.4,-1.1 3.4,-1.4 5.1,-0.7l1.0,0.4c0.0,0 0.0,0.0 0.0,0.0c0.1,0.0 0.2,0.0 0.3,0.1c0.8,0.0 1.6,0.2 2.4,0.7l2.1,1.2l16.5,6.8l21.4,-10.5c1.0,-0.5 2.2,-0.5 3.2,-0.0v-29.4c0,-1.3 1.1,-2.5 2.5,-2.5c1.3,0 2.5,1.1 2.5,2.5v113c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5v-67.8l-17.2,9.6c-0.2,0.1 -0.5,0.2 -0.7,0.3c-1.2,0.4 -2.6,0.3 -3.7,-0.3l-19.4,-10.1c-2,5.3 -5.3,13.2 -6.8,20.4l16.5,12.5c1.1,0.8 1.9,2.0 2.1,3.4l3.5,24.8l8.6,3.5c1.7,0.7 2.6,2.7 2.0,4.5c-0.6,1.8 -2.6,2.7 -4.4,2.2l-10.9,-3.5c-1.4,-0.3 -2.5,-1.5 -2.9,-3.0l-5.6,-24.7l-17.0,-11.3l-16.1,21.2c-0.0,0.0 -0.0,0.1 -0.1,0.1c-0.1,0.2 -0.3,0.4 -0.5,0.5l-12.9,12.5l3.6,1.2c1.8,0.6 2.8,2.5 2.2,4.4c-0.5,1.8 -2.4,2.9 -4.3,2.4l-10.1,-2.5c-1.4,-0.3 -2.5,-1.4 -2.9,-2.9c-0.3,-1.3 0.0,-2.7 0.9,-3.7l15.8,-18.4l16.7,-24.4c0.1,-0.7 0.3,-1.5 0.7,-2.4c3.5,-8.6 4.9,-20.3 6.4,-25.4zM151.6,75.1c0.3,-0.0 0.6,-0.0 0.8,0.0v-0.5z\"/><circle cx=\"108\" cy=\"51\" r=\"10.5\"/>","c-cat-cow":"<path d=\"M128.4,87.5c1.9,-0.9 3.6,-0.8 4.9,-0.1c0.4,0.1 0.9,0.3 1.3,0.6c1.5,1.0 2.4,2.8 2.2,4.7l-0.0,0.4c0.0,0.1 0.0,0.2 0.0,0.3c0.0,0.1 0.0,0.2 0.0,0.4l9.1,24.2c0.1,0.3 0.2,0.7 0.3,1.2c0.0,0.1 0.0,0.3 0.0,0.5l0.4,22.9c0.0,0.9 -0.3,1.8 -0.9,2.5h14.0c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-125c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5l24.1,0c-1.1,-0.2 -2.0,-1.0 -2.5,-2.1c-0.7,-1.7 0.1,-3.8 1.8,-4.6l9.7,-4.3l21.4,-11.4l-0.8,-27.4c-0.0,-2.1 1.0,-4.2 2.9,-5.3c1.8,-1.1 4.2,-1.1 6.0,-0.0c0.7,0.4 1.4,1.0 1.9,1.8c10.9,3.9 22.7,-0.3 28.6,-4.3zM139.1,143.2l-1.5,-22.1l-2.6,-5.9l-0.4,5.1l-0.5,22.8c-0.0,0.9 -0.3,1.7 -0.8,2.4h7c-0.5,-0.6 -0.8,-1.3 -0.9,-2.2zM126.1,143.1l-0.5,-22.8c-0.0,-0.1 -0.0,-0.2 0,-0.4c0,-0.0 0,-0.0 0.0,-0.1l0.5,-12.8c-5.6,2.0 -13.7,2.5 -21.5,1.0l5.4,16.4c0.8,2.6 -0.4,5.4 -2.9,6.4l-25.2,11.8c-0.0,0.0 -0.1,0.0 -0.1,0.0l-6.3,2.7h51.7c-0.5,-0.6 -0.8,-1.4 -0.8,-2.4zM68.7,144.6c-0.2,-0.5 -0.4,-1.1 -0.3,-1.7l-7.2,2.5c-0.1,0.0 -0.2,0.0 -0.3,0.1h8.5c-0.2,-0.2 -0.4,-0.5 -0.6,-0.8z\"/><circle cx=\"151\" cy=\"79\" r=\"10.5\"/>","c-childs-pose":"<path d=\"M92.3,131.1c-1.1,0.0 -2.2,-0.1 -3.1,-0.4l-0.9,0.4l-8.9,9.9c-0.6,0.7 -1.5,1.2 -2.4,1.4l-18.2,4.0h57.7l-17.7,-1.3c-1.9,-0.1 -3.5,-1.3 -4.3,-3.0c-0.7,-1.7 -0.5,-3.7 0.6,-5.3c0.5,-0.6 1.1,-1.1 1.8,-1.5l10.4,-5.1c-5.9,-0.1 -11.3,0.5 -14.8,0.9zM48.2,144.9c0,-0.0 -0.0,-0.0 -0.0,-0.0c-1.7,0.0 -3.4,-1.0 -3.9,-2.8c-0.5,-2.0 0.5,-4.1 2.5,-4.7l13.4,-4.2c2.1,3.7 6.1,6.2 10.7,6.2c6.7,0 12.3,-5.5 12.3,-12.3c0,-1.5 -0.2,-3.0 -0.8,-4.3l3.6,-4.5c0.3,-0.4 0.8,-0.8 1.3,-1.1c1.5,-1.7 3.7,-2.9 6.3,-3.1c6.4,-0.8 19.3,1.5 29.9,3.4c1.9,0.0 3.5,0.6 4.7,1.5c1.9,0.8 3.3,2.5 3.6,4.6c0.1,0.7 0.0,1.4 -0.0,2.2c0.0,0.3 0,0.6 -0.0,0.9c-0.0,0.3 -0.0,0.6 -0.1,0.9c0.0,0.3 0.0,0.6 -0.0,0.9c-0.2,2.1 -1.6,4.0 -3.6,4.9l-8.5,3.6l-0.3,0.2l14.2,2.8l9.6,0.4c1.9,0.0 3.4,1.6 3.4,3.6c0,0.9 -0.3,1.8 -1.0,2.5h5.4c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-116c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5h14c-0.3,-0.4 -0.6,-0.9 -0.7,-1.5z\"/><circle cx=\"71\" cy=\"127\" r=\"10.5\"/>","c-cross-body-shoulder-stretch":"<path d=\"M99.2,80.8l1.0,0.0c0.2,0.3 0.4,0.7 0.8,1.0l8.1,8.1c-0.4,3.4 -0.7,7.0 -0.6,10.3c1.1,0.9 1.9,2.3 2.1,3.8l3.4,27.0c0.0,0.1 0.0,0.3 0.0,0.5l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.1,-24.7l-3.8,-20.7l-3.8,20.7l-3.1,24.7c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0.0,-0.1 0.0,-0.3 0.0,-0.5l3.4,-27.0c0.1,-1.5 0.9,-2.9 2.1,-3.8c0.1,-7.6 -1.7,-16.6 -2.0,-21.7c-0.9,-0.4 -1.7,-1.2 -2.2,-2.1c-0.8,-1.6 -0.7,-3.6 0.2,-5.2c1.0,-1.5 2.8,-2.4 4.7,-2.2l13.2,1.0c0.8,-0.6 1.8,-1.0 2.9,-1.0c1.5,-0.0 2.9,0.5 3.9,1.6l0.1,0.0l24.9,1.6c2.1,0.1 3.7,1.9 3.6,4.0c-0.0,2.1 -1.8,3.7 -3.9,3.7l-17.2,-0.2l-1.2,-2.1c-0.8,-1.3 -2.1,-2.3 -3.5,-2.8l9.0,15.0c1.2,2.0 0.6,4.7 -1.4,6.1c-1.8,1.1 -4.2,0.8 -5.6,-0.6l-14.5,-14.3c-1.5,-1.4 -1.5,-3.8 -0.1,-5.4c0.3,-0.3 0.7,-0.6 1.1,-0.8c-0.0,-0.5 -0.0,-1.1 0.1,-1.7c-0.9,0.2 -1.7,0.7 -2.4,1.5c-1.3,1.4 -1.7,3.3 -1.3,5.0l-4.6,-0.0c1.1,1.0 2.6,1.6 4.2,1.6z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>","c-doorway-chest-stretch":"<path d=\"M95.8,73.7c1.1,-2.2 3.0,-3.5 5.1,-4.0c0.8,-0.4 1.7,-0.6 2.6,-0.6c1.1,0.0 2.3,0.4 3.1,1.2c0.1,0.0 0.2,0.1 0.4,0.2c0.1,0.0 0.2,0.1 0.3,0.2c0.4,0.1 0.9,0.2 1.3,0.5l10.0,5.4l1.1,-15.9c0.1,-2.1 1.9,-3.7 4.0,-3.6c0.4,0.0 0.9,0.1 1.3,0.3c0,0 0,-21.4 0,-21.4c0,-1.3 1.1,-2.5 2.5,-2.5h20c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-17.5v112.5c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5v-63.2c-0.1,0.0 -0.2,0.1 -0.3,0.2c-1.3,0.7 -2.9,0.7 -4.2,0l-10.3,-4.7c-3,5.3 -8.9,14.0 -12.0,22.1l14.8,22.6c0.1,0.2 0.2,0.4 0.4,0.7c0.1,0.2 0.2,0.4 0.2,0.7l8.2,24.3l8.9,2.8c1.8,0.5 2.9,2.5 2.3,4.3c-0.5,1.8 -2.4,3 -4.2,2.5l-10.8,-2.5c-0.9,-0.1 -1.8,-0.7 -2.5,-1.5c-0.2,-0.3 -0.4,-0.6 -0.5,-1.0l-10.7,-24.8l-14.1,-19.3l-9.5,19.7l-7.6,20.6l5.1,1.9c1.7,0.7 2.7,2.6 2.1,4.4c-0.6,1.8 -2.5,2.8 -4.3,2.3l-8.8,-2.5c-0.1,-0.0 -0.2,-0.0 -0.3,-0.1c-2.0,-0.6 -3.2,-2.8 -2.6,-4.9l6.8,-25.2c0.0,-0.0 0.0,-0.1 0.0,-0.2c0.0,-0.2 0.1,-0.4 0.2,-0.6l11.6,-27.8c0.2,-1.0 0.6,-2.1 1.4,-3.2c0.1,-0.3 0.3,-0.6 0.5,-0.9l1.8,-5.3c0.0,-0.2 0.1,-0.4 0.3,-0.7c0.0,-0.0 0.0,-0.1 0.0,-0.1l4.2,-7.1c1.8,-4.3 3.2,-8.3 4.5,-10.7z\"/><circle cx=\"108\" cy=\"51\" r=\"10.5\"/>","c-easy-walk":"<path d=\"M94.8,75.0c0.5,-2.4 2.0,-4.1 3.9,-5.1c1.0,-1.0 2.5,-1.5 4.0,-1.3c0.6,0.0 1.2,0.2 1.7,0.5c0.1,0.0 0.2,0.0 0.4,0.0c0.1,0.0 0.2,0.0 0.4,0.1c1.6,-0.0 3.2,0.7 4.2,2.0l12.2,16.2l9.8,5.0c1.8,0.9 2.6,3.1 1.7,5.0c-0.8,1.8 -3.0,2.7 -4.9,2.0l-11.2,-4.4c-0.7,-0.2 -1.3,-0.7 -1.8,-1.3l-6.0,-7.0c-1.6,5.1 -3.5,11.4 -4.1,17.0c-0.0,0.4 -0.0,0.8 -0.1,1.2l10.6,22.7c0.0,0.1 0.0,0.2 0.1,0.3l10.2,24.6l8.1,2.8c1.8,0.6 2.8,2.5 2.2,4.4c-0.5,1.8 -2.4,2.9 -4.3,2.4l-10.1,-2.5c-1.1,-0.3 -2.1,-1.1 -2.6,-2.2l-12.9,-25.3l-9.6,-17.8l-10.1,18.8l-10.9,21.4l4.6,1.8c1.7,0.7 2.7,2.6 2.1,4.4c-0.6,1.8 -2.5,2.8 -4.3,2.3l-9.1,-2.5c-1.4,-0.4 -2.5,-1.5 -2.8,-3.0c-0.0,-0.1 -0.0,-0.2 -0.0,-0.4c-0.0,-0.6 0,-1.3 0.2,-2.0l10.9,-26.3c0.0,-0.1 0.0,-0.2 0.1,-0.3l12.1,-25.6c0.0,-0.8 0.2,-1.8 0.6,-2.8c0.4,-1.3 0.8,-2.8 1.2,-4.3c-0.1,0.1 -0.3,0.3 -0.5,0.4l-10.3,8.4c-1.6,1.3 -3.9,1.1 -5.3,-0.4c-1.4,-1.5 -1.3,-3.9 0.1,-5.3l9.2,-9.1l10.2,-14.5c0.0,-0.1 0.0,-0.3 0.1,-0.4z\"/><circle cx=\"108\" cy=\"51\" r=\"10.5\"/>","c-glute-stretch-seated":"<path d=\"M100.4,106.2c1.7,0.5 3.3,1.3 4.7,2.4c0.8,-0.3 1.7,-0.4 2.6,-0.3l8.6,1.2c0.7,0.0 1.5,0.3 2.2,0.8c1.3,0.9 2.0,2.5 1.8,4.2c-0.1,1.5 -1.1,2.8 -2.4,3.4c-0.1,0.0 -0.2,0.1 -0.4,0.1l-2.1,0.8c0.0,0.0 0.0,0.0 0.0,0.0c1.0,0.9 1.6,2.1 1.7,3.4l2.5,23.2l9.2,2.6c1.8,0.5 2.9,2.4 2.4,4.3c-0.1,0.6 -0.4,1.1 -0.9,1.6h9.4c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-87c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5h69.4l-7.2,-1.5c-0.6,-0.1 -1.2,-0.4 -1.7,-0.8c-0.6,-0.5 -1.1,-1.3 -1.3,-2.2l-3.0,-15.1l-9.8,11.6c-1.4,1.6 -3.6,2.4 -5.7,2.0c-0.9,-0.1 -1.7,-0.5 -2.4,-1.0c-0.9,-0.0 -1.8,-0.1 -2.7,-0.4c-0.8,-0.2 -1.7,-0.6 -2.5,-1.1c-1.7,0.1 -3.4,-0.5 -4.6,-1.7l-19.7,-20.1c-0.2,-0.2 -0.5,-0.5 -0.7,-0.8c-1.0,-1.6 -1.1,-3.6 -0.2,-5.3c0.9,-1.6 2.6,-2.7 4.6,-2.7l20.8,0.1c-1.5,0.6 -2.8,2.0 -3.2,3.8c-0.4,1.8 0.1,3.6 1.2,4.8l-6.5,0.5l6.7,6.1c0.4,-1.8 0.8,-3.7 1.1,-5.5c0.3,0.2 0.8,0.4 1.2,0.5l12.8,3.5c0.0,0 0.0,0.0 0.0,0.0c2.1,0.6 4.4,-0.0 6.0,-1.6c1.2,-1.3 1.8,-3.0 1.6,-4.8l-1.5,0.6c-0.0,1.4 -0.6,2.8 -1.9,3.6c-0.5,0.3 -1.1,0.6 -1.7,0.7c-0.6,0.1 -1.3,0.0 -2.0,-0.0l-12.8,-3.5c-2.0,-0.5 -3.2,-2.6 -2.7,-4.6c0.4,-2.0 2.4,-3.3 4.5,-2.9l1.7,0.3l-2.1,-2.8c-0.0,0.3 -0.0,0.6 0,0.9c-0.4,-0.0 -0.9,0.0 -1.3,0.1c0.1,-0.8 0.2,-1.5 0.4,-2.2l-0.5,-0.7c-1.1,-1.5 -1.3,-3.5 -0.5,-5.2c0.7,-1.7 2.4,-2.8 4.3,-3.0c1.8,-0.1 3.5,0.7 4.6,2.1c1.7,-0.1 3.5,0.0 5.2,0.5zM100.2,110.5c-0.8,-1.3 -2.1,-2.2 -3.6,-2.7l5.1,8.0l0.6,-0.2c-0.3,-0.7 -0.5,-1.6 -0.4,-2.4z\"/><circle cx=\"105\" cy=\"89\" r=\"10.5\"/>","c-hamstring-stretch":"<path d=\"M90.5,100.3c1.7,-1.8 3.8,-2.5 6,-2.4c1.6,-0.3 3.4,0.0 4.6,1.2l2.6,2.4l15.8,13.9l19.1,12.1c1.5,-0.5 3.2,0.0 4.1,1.4c1.0,1.6 0.6,3.7 -0.8,4.9l-8.7,6.3c-0.8,0.6 -1.9,0.9 -3.0,0.7l-25.7,-2.8l-28.6,-1.0c-1.7,-0.0 -3.3,-0.8 -4.3,-2.1c-0.2,-0.1 -0.4,-0.3 -0.7,-0.5c-0.2,-0.2 -0.4,-0.4 -0.6,-0.6l-11.1,-7.2l-0.0,9.4l8.9,2.5c1.8,0.5 2.9,2.4 2.4,4.3c-0.0,0.2 -0.1,0.4 -0.2,0.6h77.7c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-101c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5h9.7l-2.3,-0.5c-1.7,-0.2 -3.2,-1.7 -3.3,-3.6l-2.1,-21.6c-0.1,-1.1 0.0,-2.3 0.6,-3.4c1.3,-2.2 4.2,-3.1 6.6,-2.0c0.1,0.0 0.2,0.1 0.3,0.1c0.0,0.0 0.0,0.0 0.1,0.0l15.9,8.8c7.3,-6.9 14.0,-16.7 18,-21.0zM88.6,126.2l16.7,1.5c0.0,0.0 0.1,0.0 0.2,0.0c0.1,0.0 0.3,0.0 0.4,0.0l23.2,4.6c-0.2,-0.0 -0.3,-0.2 -0.5,-0.3l-11.8,-8.0l-2.0,-1.1c-0.2,-0.1 -0.4,-0.2 -0.6,-0.4l-2.7,-2.1l-0.9,-0.6c-0.1,-0.0 -0.2,-0.1 -0.4,-0.3l-3.6,-2.9l-4.3,-3.3c-3.2,3.2 -8.6,7.9 -13.5,13.0z\"/><circle cx=\"113\" cy=\"87\" r=\"10.5\"/>","c-hip-flexor-stretch":"<path d=\"M87.8,35.3c2.0,2.5 8.3,20.1 8.6,24.2c0.1,2.2 1.4,6.2 2.9,8.7c2.3,4.0 3.0,4.5 5.4,4.0c2.3,-0.4 3.9,0.4 10.0,5.7c8.6,7.4 11.4,11.6 13.6,20.3c1.2,5.0 2.1,6.6 3.7,7.1c3.1,0.9 5.7,3.5 7.3,7.1c2.1,4.9 0.7,26.8 -1.8,29.3c-2.3,2.3 -3.3,2.3 -5.8,-0.1c-1.5,-1.5 -2,-3.3 -2.0,-7.7c0,-3.1 -0.2,-8.0 -0.6,-10.9c-0.7,-6.2 -0.2,-6.0 -18.0,-6.4l-13.2,-0.2l-6.6,8.4c-13.7,17.5 -14.8,18.1 -33.2,18.7c-14.2,0.4 -16.2,-0.0 -16.2,-4.3c0,-3.5 1.6,-4.2 14.7,-5.7c6.7,-0.8 12.9,-2.0 13.8,-2.7c0.8,-0.7 5.8,-7.4 11.0,-15.0l9.4,-13.7l-0.8,-15.3c-0.7,-13.0 -1.4,-17.9 -5.1,-32.5c-3.6,-14.3 -4.1,-17.4 -3.0,-18.7zM39.5,151c0,-1.3 1.1,-2.5 2.5,-2.5h114c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-114c-1.3,0 -2.5,-1.1 -2.5,-2.5z\"/><circle cx=\"107\" cy=\"60\" r=\"10.5\"/>","c-lat-stretch":"<path d=\"M103.2,113.6c-0.0,0 -0.0,0 -0.0,0c0.0,-0.5 0.1,-1.0 0.1,-1.6c0,-6.7 -5.5,-12.3 -12.3,-12.3c-4.6,0 -8.6,2.5 -10.7,6.3l-4.7,-0.5c-0.1,-0.0 -0.1,-0.0 -0.2,-0.0c-0.1,-0.0 -0.2,-0.0 -0.4,-0.1l-11.2,-3.3h-0.3v18c0,1.2 -1.0,2.2 -2.2,2.2c-1.2,0 -2.2,-1.0 -2.2,-2.2l0,-18h-19.3v18c0,1.2 -1.0,2.2 -2.2,2.2c-1.2,0 -2.2,-1.0 -2.2,-2.2l0,-18h-2.8c-1.6,0 -3,-1.3 -3,-3c0,-1.6 1.3,-3 3,-3h18.6c-0.4,-0.7 -0.6,-1.5 -0.5,-2.4c0.2,-2.0 2.0,-3.6 4.1,-3.4l18.7,1.3c0.4,0.0 0.9,0.0 1.3,0.2c0.0,0.0 0.1,0.0 0.2,0.0l15.2,5.6l8.1,0.5c1.2,-1.0 2.8,-1.7 4.7,-1.8c4.8,-0.1 15.6,1.3 24.0,0.1c1.3,-0.2 2.5,-0.2 3.5,0.0c0.8,0.0 1.6,0.2 2.3,0.6c1.9,0.9 3.2,2.9 3.2,5.1l1.1,29.1l17.2,5.9c0.0,0.0 0.0,0.0 0.0,0.0l6.8,2.4c1.7,0.6 2.7,2.5 2.2,4.3c-0.1,0.5 -0.4,1.1 -0.8,1.5h3.4c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-140c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5h118.9l-2.6,-0.5c-0.0,-0.0 -0.0,-0.0 -0.1,-0.0l-23.2,-4.8c-1.8,-0.3 -3.3,-1.7 -3.9,-3.6c-0.3,-1.0 -0.2,-2.2 0.1,-3.2l6.7,-21.4c-7.1,0.2 -14.7,1.6 -18.5,1.8zM153.7,145.3c-0.0,0.0 -0.1,0.1 -0.1,0.1l1.0,0z\"/><circle cx=\"91\" cy=\"112\" r=\"10.5\"/>","c-neck-side-stretch":"<circle cx=\"112\" cy=\"62\" r=\"10.5\"/><path d=\"M90.5 80.0 L93.0 112.0 L107.0 112.0 L109.5 80.0Z\"/><circle cx=\"100\" cy=\"80\" r=\"9.5\"/><circle cx=\"100\" cy=\"112\" r=\"7\"/><path d=\"M88.5 81.4 L86.0 103.5 L94.0 104.5 L97.5 82.6Z\"/><circle cx=\"93\" cy=\"82\" r=\"4.5\"/><circle cx=\"90\" cy=\"104\" r=\"4\"/><path d=\"M86.0 103.8 L85.5 125.8 L92.5 126.2 L94.0 104.2Z\"/><circle cx=\"90\" cy=\"104\" r=\"4\"/><circle cx=\"89\" cy=\"126\" r=\"3.5\"/><path d=\"M108.5 85.3 L134.3 75.8 L131.7 68.2 L105.5 76.7Z\"/><circle cx=\"107\" cy=\"81\" r=\"4.5\"/><circle cx=\"133\" cy=\"72\" r=\"4\"/><path d=\"M136.6 70.4 L127.2 50.6 L120.8 53.4 L129.4 73.6Z\"/><circle cx=\"133\" cy=\"72\" r=\"4\"/><circle cx=\"124\" cy=\"52\" r=\"3.5\"/><path d=\"M89.0 112.9 L89.5 136.9 L99.5 137.1 L101.0 113.1Z\"/><circle cx=\"95\" cy=\"113\" r=\"6\"/><circle cx=\"94.5\" cy=\"137\" r=\"5\"/><path d=\"M89.5 136.9 L90.0 160.9 L98.0 161.1 L99.5 137.1Z\"/><circle cx=\"94.5\" cy=\"137\" r=\"5\"/><circle cx=\"94\" cy=\"161\" r=\"4\"/><path d=\"M99.0 113.1 L100.5 137.1 L110.5 136.9 L111.0 112.9Z\"/><circle cx=\"105\" cy=\"113\" r=\"6\"/><circle cx=\"105.5\" cy=\"137\" r=\"5\"/><path d=\"M100.5 137.1 L102.0 161.1 L110.0 160.9 L110.5 136.9Z\"/><circle cx=\"105.5\" cy=\"137\" r=\"5\"/><circle cx=\"106\" cy=\"161\" r=\"4\"/>","c-overhead-side-bend":"<path d=\"M111.0,72.4c0.8,0.4 1.7,0.8 2.4,1.4l3.0,-8.4c4.5,-1.8 7.7,-6.2 7.7,-11.4c0,-2.1 -0.5,-4.1 -1.4,-5.8l0.9,-2.5c0.1,-0.3 0.3,-0.7 0.5,-1.0l8.5,-12.6c1.1,-1.7 3.5,-2.2 5.2,-1.1c1.7,1.1 2.3,3.4 1.3,5.2l-7.2,12.8l-10.5,33.2c-0.5,1.7 -2.0,3.1 -3.8,3.5c-0.2,0.0 -0.5,0.0 -0.7,0.1c-2.7,5.2 -8.6,13.7 -12.1,21.7c0.1,0.2 0.2,0.5 0.3,0.7l7.8,24.2c0.0,0.2 0.1,0.4 0.1,0.7l4.4,21.8l6.7,2.6c1.7,0.7 2.7,2.6 2.1,4.4c-0.6,1.8 -2.5,2.8 -4.3,2.3l-9.1,-2.5c-0.6,-0.1 -1.2,-0.5 -1.7,-1.0c-0.4,-0.4 -0.8,-1.0 -1.0,-1.7l-7.0,-23.4l-8.4,-21.4l-5.6,21.0c-0.0,0.0 -0.0,0.1 -0.0,0.1l-7.0,23.6c-0.2,0.6 -0.5,1.2 -1.0,1.7c-0.4,0.4 -1.0,0.8 -1.7,1.0l-9.1,2.5c-1.8,0.5 -3.7,-0.5 -4.3,-2.3c-0.6,-1.8 0.3,-3.8 2.1,-4.4l6.7,-2.6l4.4,-22.0c0.0,-0.0 0.0,-0.0 0.0,-0.1l5.8,-28.0c0.4,-2.1 2.0,-3.8 4.1,-4.5c0.0,-0.0 0.1,-0.0 0.1,-0.0c3.7,-7.9 6.1,-17.9 8.3,-23.4c-0.6,-0.8 -1.0,-1.9 -1.1,-3.0l-0.6,-30.1c-0.0,-0.4 -0.0,-0.9 0.0,-1.3c0.3,-1.6 1.4,-2.9 3.0,-3.4l25.1,-8.4c2.0,-0.6 4.1,0.3 4.9,2.3c0.7,2 -0.2,4.2 -2.2,4.9l-11.4,4.4c-0.9,-0.2 -1.9,-0.3 -2.9,-0.3c-6.7,0 -12.3,5.5 -12.3,12.3c0,4.5 2.5,8.5 6.2,10.7l0.4,6.5c1.5,0.1 3.2,0.5 4.7,1.2z\"/><circle cx=\"112\" cy=\"54\" r=\"10.5\"/>","c-overhead-triceps-stretch":"<path d=\"M91.1,77.4c0.1,-2.4 1.3,-4.3 2.9,-5.5l5.1,-9.8c3.0,-2.2 5.0,-5.7 5.1,-9.8l2.7,-5.2c0.8,-1.6 2.5,-2.5 4.2,-2.4c0.1,-0.0 0.3,-0.1 0.5,-0.2c2.0,-0.6 4.1,0.5 4.8,2.5l7.5,22.6c0.0,0.1 0.1,0.4 0.1,0.6c0.1,0.4 0.1,0.9 0.0,1.4c-0.0,0.9 -0.4,1.9 -1.1,2.6c-0.6,0.7 -1.5,1.2 -2.4,1.3l-12.3,3.2c-0.3,4.8 -2.9,15.4 -2.4,23.8c0.0,0.8 0.0,1.6 -0.0,2.3l8.0,25.5c0.1,0.4 0.2,0.9 0.2,1.4l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.0,-24.2l-4.9,-13.0l-2.8,12.6l-3.1,24.6c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0,-0.0 0,-0.0 0,-0.0c0.0,-0.2 0.0,-0.4 0.0,-0.6l4.3,-26.4c-0.1,-0.9 -0.1,-2.0 0.1,-3.2c1.5,-8.3 0.3,-19.2 0.7,-24.0zM114.3,67.4l-2.6,-9.3l-5.0,10.8z\"/><circle cx=\"92\" cy=\"52\" r=\"10.5\"/>","c-pigeon-stretch":"<path d=\"M94.5,72.6c6.2,1.7 9.1,2.9 10.6,4.3c1.7,1.6 5.2,15.2 6.6,25.8l0.8,6.1h-3.8c-2.4,0 -3.8,0.4 -3.8,1.3c0,0.9 3.7,1.7 13.0,2.8c14.1,1.7 16.9,2.9 16.9,7.8c0,4.0 -3.0,6.0 -10.6,7.0c-9.9,1.2 -11.0,1.1 -13.2,-1.2c-2.2,-2.3 -1.3,-2.3 -55.9,0.0c-24,1.0 -26.1,0.8 -26.1,-3.4c0,-3 1.9,-4.0 9,-4.9c8.1,-1.0 29.2,-4.3 39.2,-6.1l8.7,-1.5v-6.2c0,-15.5 2.4,-29.7 5.4,-31.7zM29.5,135c0,-1.3 1.1,-2.5 2.5,-2.5h136c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-136c-1.3,0 -2.5,-1.1 -2.5,-2.5z\"/><circle cx=\"98.5\" cy=\"59.5\" r=\"10.5\"/>","c-puppy-pose":"<path d=\"M82.2,128.6c-1.8,1.1 -3.7,1.4 -5.5,1.1l-4.9,2.4l-8.1,9.4c-0.7,0.9 -1.7,1.5 -2.9,1.7l-19.8,3.0l100.1,0l-10.5,-1.4c-0.0,-0.0 -0.1,-0.0 -0.2,-0.0l-24.9,-4.8c-2.5,-0.3 -4.4,-2.5 -4.4,-5.1l0.0,-19.7c-7.4,4.8 -14.3,10.7 -18.6,13.4zM34.2,143.8c-1.9,0.1 -3.6,-1.2 -4.0,-3.1c-0.4,-2.0 0.8,-4.0 2.9,-4.5l12.0,-2.7c1.4,5.1 6.2,8.8 11.8,8.8c6.7,0 12.3,-5.5 12.3,-12.3c0,-2.7 -0.9,-5.3 -2.4,-7.4l2.5,-3.3c0.3,-2 1.4,-3.8 3.4,-5.1c5.5,-3.5 17.7,-9.1 26.4,-15.9c1.0,-0.9 2.0,-1.5 3.0,-1.8c1.2,-0.6 2.8,-0.8 4.2,-0.4c1.7,0.4 3.1,1.6 3.9,3.2c0.2,0.2 0.3,0.4 0.5,0.7c0.1,0.2 0.3,0.5 0.4,0.7c0.9,1.1 1.5,2.6 1.4,4.2l-0.1,2.6l5.5,21.7l22.0,8.1c0,0 0,0 0,0l9.7,3.4c1.8,0.6 2.8,2.5 2.2,4.4c-0.1,0.5 -0.4,1.0 -0.8,1.4h6.4c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-133c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5h11.2c-1.0,-0.5 -1.8,-1.4 -2.0,-2.6zM143.4,146.3c-0.1,0.0 -0.3,0.1 -0.5,0.2h1.3z\"/><circle cx=\"57\" cy=\"130\" r=\"10.5\"/>","c-standing-quad-stretch":"<path d=\"M95,67.2c-1.4,0.7 -5.2,5.8 -8.8,11.7c-10.1,16.8 -15.0,23.2 -16.6,21.9c-1.9,-1.6 -5.8,-0.7 -6.2,1.3c-0.1,0.9 0.9,3.2 2.5,5.0c1.6,1.8 4.6,8.0 6.8,14.0c4.4,12.1 7.1,15.6 11.9,15.6c3.9,0 7.2,-3.0 11.7,-10.9l3.2,-5.6l1.2,19.9c1.0,16.9 1.4,20.1 2.9,21.2c2.2,1.6 3.5,1.6 5.7,0c2.4,-1.8 5.6,-52.6 3.6,-58.5c-1.0,-3.2 -0.9,-4.7 0.5,-10.2c0.9,-3.5 1.8,-6.5 2.0,-6.7c0.1,-0.1 1.9,0.1 3.9,0.8c5.2,1.7 9.6,0.5 14.9,-4.1c4.9,-4.3 5.6,-7.1 2.2,-9.2c-1.4,-0.8 -2.8,-0.5 -6.7,1.6c-2.7,1.5 -5.1,2.7 -5.4,2.7c-0.2,0 -3.0,-2.1 -6.2,-4.8c-3.2,-2.6 -7.1,-5.1 -8.8,-5.6c-5.8,-1.4 -11.9,-1.6 -14.4,-0.3M85.7,97.6l-8.7,10.6l3.2,5.8c1.7,3.2 3.4,5.8 3.7,5.8c0.2,0.0 2.2,-3.6 4.3,-8c2.1,-4.4 4.9,-8.9 6.3,-9.9c2.4,-1.9 2.4,-2.0 1.2,-8.4c-0.6,-3.5 -1.3,-6.5 -1.3,-6.5c-0.0,0 -4.0,4.7 -8.8,10.6\"/><circle cx=\"105\" cy=\"51.5\" r=\"10.5\"/>","c-upper-back-hug":"<path d=\"M100,69c1.8,0 3.6,0.3 5.2,0.9c1.3,-1.0 3.0,-1.3 4.6,-0.8c1.7,0.5 3.1,1.9 3.5,3.8c0.2,1.1 0.1,2.2 -0.3,3.2l4.2,16.5c0.4,1.4 0.1,3.1 -1.0,4.3c-1.6,1.7 -4.4,1.9 -6.2,0.2l-10,-8.9l-1.2,1.0l9.8,8.8c-0.0,0.7 -0.0,1.4 -0.0,2.0c1.1,0.9 1.9,2.3 2.1,3.8l3.4,27.0c0.0,0.1 0.0,0.3 0.0,0.5l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.1,-24.7l-3.8,-20.7l-3.8,20.7l-3.1,24.7c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0.0,-0.1 0.0,-0.3 0.0,-0.5l3.4,-27.0c0.1,-1.5 0.9,-2.9 2.1,-3.8c0.0,-0.6 0.0,-1.3 -0.0,-2.0l3.6,-3.2c1.1,-1.0 1.8,-2.4 2.0,-3.9l-7.0,6.2c-1.8,1.6 -4.6,1.5 -6.2,-0.2c-1.1,-1.2 -1.4,-2.9 -1.0,-4.3l4.5,-17.6c0.5,-2.0 2.5,-3.3 4.6,-2.8c2.0,0.4 3.3,2.4 2.9,4.5l-0.7,4.0l1.9,-1.9l0.3,-1.8c0.5,-2.9 -1.3,-5.7 -4.2,-6.3c-2.1,-0.4 -4.2,0.3 -5.5,2.0c0.4,-1.7 1.7,-3.0 3.5,-3.5c1.6,-0.4 3.3,-0.1 4.6,0.8c1.6,-0.6 3.4,-0.9 5.2,-0.9z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>","c-wall-pec-stretch":"<path d=\"M107.1,69.5c0.1,0.0 0.2,0.1 0.3,0.2c1.6,0.3 2.9,1.4 3.6,2.9l8.8,19.4c0.1,0.3 0.2,0.6 0.3,1c0.1,0.5 0.1,1.2 0.0,1.7l-1.5,9.8c-0.3,2.0 -2.1,3.4 -4.2,3.2c-2.0,-0.2 -3.5,-1.9 -3.5,-4.0l0.3,-8.8l-3.9,-7.4c-3.1,5.3 -6.9,11.8 -9.2,18.0c-0.0,0.1 -0.1,0.3 -0.1,0.4l9.6,23.8c0.2,0.6 0.3,1.3 0.3,2.0l0.7,22.1l6.3,2.4c1.7,0.7 2.7,2.6 2.1,4.4c-0.6,1.8 -2.5,2.8 -4.3,2.3l-8.9,-2.5c-1.1,-0.2 -2.1,-1.0 -2.6,-2.0c0.2,0.7 0.2,1.4 -0.0,2.2c-0.6,1.8 -2.5,2.8 -4.3,2.3l-8.9,-2.5c-1.8,-0.4 -3.1,-2.1 -3.1,-4.0l0.8,-24.6l-3.2,-27.2c-0.1,-0.9 0.0,-1.9 0.3,-2.8c0.2,-1.0 0.6,-2.1 1.4,-3.2c3.8,-6.3 6.8,-14.4 9.2,-20.4l-13.5,0.0c-0.0,0 -0.0,0 -0.0,0c-0.0,0 -0.0,0 -0.1,0l-23.9,-0.6c-0.1,0 -0.2,-0.0 -0.4,-0.0v73.1c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5v-115c0,-1.3 1.1,-2.5 2.5,-2.5c1.3,0 2.5,1.1 2.5,2.5v34.1c0.1,-0.0 0.2,-0.0 0.4,-0.0l23.9,-0.6l23.3,-1.3c1.3,-0.0 2.6,0.3 3.6,1.2c0.1,0.0 0.2,0.1 0.3,0.1zM96.1,131.6c0,0.0 0,0.0 0,0.0c0.0,0.3 0,0.7 -0.0,1.0l-2.7,21.5l5.8,2.2c0.8,0.3 1.4,0.9 1.8,1.6c-0.0,-0.2 -0.1,-0.5 -0.1,-0.7l-3.0,-24.0l-1.8,-4.0z\"/><circle cx=\"107\" cy=\"51\" r=\"10.5\"/>","c-wrist-flexor-stretch":"<path d=\"M100,69c1.8,0 3.6,0.3 5.2,0.9c1.2,-1.0 2.9,-1.3 4.6,-0.9l15.8,4.4l9.6,0.2l1.4,-0.4c1.3,-0.4 2.7,-0.1 3.7,0.6l1.5,0.0l1.4,-8.6c0.3,-1.9 2.2,-3.2 4.1,-2.9c1.9,0.3 3.3,2.1 3.0,4.1l-1.7,10.6c0.0,0.2 0.0,0.4 0.0,0.7c0,2.1 -1.6,3.8 -3.7,3.9l-9.6,0.2l-22.6,8.9c-1.3,0.5 -2.9,0.5 -4.2,-0.3l-15.8,-10c0.4,1.4 1.4,2.7 2.7,3.6l12.0,7.6c0.4,0.3 0.9,0.5 1.4,0.7c-0.2,2.5 -0.4,5.1 -0.3,7.6c1.1,0.9 1.9,2.3 2.1,3.8l3.4,27.0c0.0,0.1 0.0,0.3 0.0,0.5l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.1,-24.7l-3.8,-20.7l-3.8,20.7l-3.1,24.7c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0.0,-0.1 0.0,-0.3 0.0,-0.5l3.4,-27.0c0.1,-1.5 0.9,-2.9 2.1,-3.8c0.1,-7.6 -1.7,-16.5 -2.0,-21.7l-0.4,-0.2c-1.5,-1 -2.5,-2.7 -2.3,-4.6c0.1,-1.8 1.2,-3.5 2.9,-4.3c1.6,-0.8 3.6,-0.6 5.2,0.4l0.2,0.1c1.6,-0.6 3.4,-0.9 5.1,-0.9zM102.7,73.6c-1.3,-0.9 -2.8,-1.3 -4.4,-1.1l5.5,3.9c-0.1,-0.2 -0.2,-0.5 -0.3,-0.8c-0.1,-0.5 -0.2,-1.0 -0.2,-1.5zM111.7,81.9l3.7,-1.3l-7.8,-1.5z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>","w-90-90-hip-switch":"<path d=\"M104.3,111.2c1.7,0.5 3.3,1.3 4.7,2.3c0.2,-0.1 0.5,-0.1 0.8,-0.2c1.8,-0.4 3.7,0.2 5,1.6l12.4,14.0c0.0,0.0 0.1,0.1 0.2,0.2c0.1,0.1 0.2,0.2 0.2,0.4l11.4,19.3c1.0,1.8 0.5,4.1 -1.2,5.3c-1.7,1.1 -4.1,0.6 -5.3,-1.1l-1.0,-1.5l-8.5,10.8c-0.3,0.4 -0.7,0.7 -1.1,0.9h21.9c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-96c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5h57.7c-0.1,-0.2 -0.2,-0.5 -0.2,-0.8c-0.3,-1.9 0.8,-3.7 2.7,-4.1l9.1,-2.0l1.6,-2.8l-20.1,0.7c-1.3,0.0 -2.7,-0.3 -3.8,-1.1c-0.9,-0.0 -1.8,-0.1 -2.7,-0.4c-0.8,-0.2 -1.7,-0.6 -2.5,-1.1c-0.2,0.0 -0.5,0.0 -0.7,0.0l-11.3,-0.6l-0.8,3.8c-0.4,2.0 -2.4,3.3 -4.5,2.9c-2.0,-0.3 -3.4,-2.3 -3.1,-4.4l0.4,-2.8l-0.9,-0.0l-0.6,6.7c-0.0,0.4 -0.1,0.8 -0.2,1.2c-0.5,1.3 -1.8,2.3 -3.2,2.5l-13.0,1.5c-1.9,0.2 -3.6,-1.1 -3.9,-3.0c-0.2,-1.9 0.9,-3.7 2.8,-4.0l9.2,-1.7l-0.7,-8.2c-0.1,-1.9 0.7,-3.8 2.4,-4.9c0.8,-0.5 1.8,-0.8 2.8,-0.7l7.2,-0.0l1.2,-7.4c0.1,-0.9 0.5,-1.7 1.2,-2.4l17.3,-19.6c1.2,-1.4 3.1,-2.0 4.9,-1.6c1.2,0.2 2.3,1.0 3.1,2.0c1.7,-0.1 3.5,0.0 5.2,0.5zM104.3,142.4l21.4,0.3l-5.2,-7.8l-9.3,-9.2c-1.8,4.5 -4.8,10.7 -6.8,16.7zM87.1,139.6c1.2,-4.3 2.1,-9.1 2.7,-13.4l-8.8,9.0l-0.9,4.4z\"/><circle cx=\"106\" cy=\"93\" r=\"10.5\"/>","w-ankle-rocks":"<path d=\"M91,97.1c1.2,-2.1 3.2,-3.3 5.3,-3.6c0.6,-0.2 1.2,-0.4 1.9,-0.4c1.4,-0.0 2.8,0.5 3.9,1.5c0.1,0.0 0.2,0.1 0.3,0.2c0.1,0.0 0.2,0.1 0.3,0.2c0.8,0.2 1.6,0.7 2.2,1.3l14.0,14.5c0.0,0.0 0.1,0.1 0.1,0.1l6.5,7.3c1.3,1.5 1.3,3.8 -0.1,5.3c-1.4,1.4 -3.8,1.5 -5.3,0.1l-0.2,-0.1c0.0,0.6 -0.0,1.4 -0.3,2.0l-7.4,20.2l6.3,1.4c1.8,0.4 3.0,2.1 2.7,4.0h16.4c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-104c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5l1.4,0c-0.3,-0.4 -0.6,-0.9 -0.8,-1.4c-0.5,-1.8 0.4,-3.8 2.2,-4.4l9.7,-3.4c0.1,-0.0 0.2,-0.0 0.3,-0.1l21.6,-5.5l12.5,-21.0c0.3,-1 0.8,-2.0 1.6,-3c3.8,-4.5 6.5,-12.6 8.1,-15.3zM103.0,147.9l5.3,-19.5l-19.7,-2.5c-0.0,0 -0.0,-0.0 -0.1,-0.0l-12.2,18c-0.2,0.3 -0.4,0.6 -0.7,0.8c-0.8,0.8 -1.8,1.3 -2.9,1.4l-23.8,3.8l-6.0,1.5l61.0,0c-0.7,-0.9 -1.0,-2.2 -0.7,-3.5zM98.8,115.5l6.6,1.2c-0.0,-0.0 -0.0,-0.1 -0.1,-0.1c-0.0,-0.0 -0.0,-0.1 -0.1,-0.1l-3.5,-5.0c-0.9,1.2 -1.9,2.6 -2.9,4.0z\"/><circle cx=\"105\" cy=\"77\" r=\"10.5\"/>","w-band-dislocate":"<path d=\"M52 40Q100.0 28 148 40\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3.5\" stroke-linecap=\"round\"/><path d=\"M95.3 77.0 L77.0 57.3 L71.0 62.7 L88.7 83.0Z\"/><circle cx=\"92\" cy=\"80\" r=\"4.5\"/><circle cx=\"74\" cy=\"60\" r=\"4\"/><path d=\"M76.9 57.2 L58.5 38.6 L53.5 43.4 L71.1 62.8Z\"/><circle cx=\"74\" cy=\"60\" r=\"4\"/><circle cx=\"56\" cy=\"41\" r=\"3.5\"/><path d=\"M111.3 83.0 L129.0 62.7 L123.0 57.3 L104.7 77.0Z\"/><circle cx=\"108\" cy=\"80\" r=\"4.5\"/><circle cx=\"126\" cy=\"60\" r=\"4\"/><path d=\"M128.9 62.8 L146.5 43.4 L141.5 38.6 L123.1 57.2Z\"/><circle cx=\"126\" cy=\"60\" r=\"4\"/><circle cx=\"144\" cy=\"41\" r=\"3.5\"/><circle cx=\"100\" cy=\"58\" r=\"10.5\"/><path d=\"M90.5 80.0 L93.0 112.0 L107.0 112.0 L109.5 80.0Z\"/><circle cx=\"100\" cy=\"80\" r=\"9.5\"/><circle cx=\"100\" cy=\"112\" r=\"7\"/><path d=\"M89.0 112.9 L89.5 136.9 L99.5 137.1 L101.0 113.1Z\"/><circle cx=\"95\" cy=\"113\" r=\"6\"/><circle cx=\"94.5\" cy=\"137\" r=\"5\"/><path d=\"M89.5 136.9 L90.0 160.9 L98.0 161.1 L99.5 137.1Z\"/><circle cx=\"94.5\" cy=\"137\" r=\"5\"/><circle cx=\"94\" cy=\"161\" r=\"4\"/><path d=\"M99.0 113.1 L100.5 137.1 L110.5 136.9 L111.0 112.9Z\"/><circle cx=\"105\" cy=\"113\" r=\"6\"/><circle cx=\"105.5\" cy=\"137\" r=\"5\"/><path d=\"M100.5 137.1 L102.0 161.1 L110.0 160.9 L110.5 136.9Z\"/><circle cx=\"105.5\" cy=\"137\" r=\"5\"/><circle cx=\"106\" cy=\"161\" r=\"4\"/><path d=\"M70 166L130 166\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"5\" stroke-linecap=\"round\"/>","w-band-pull-apart":"<path d=\"M100,69c1.8,0 3.6,0.3 5.2,0.9c1.2,-0.9 2.7,-1.3 4.2,-1l21.1,4.5l21.6,1.5c2.1,0.1 3.7,1.9 3.6,4.0c-0.0,2.0 -1.8,3.7 -3.8,3.7v1.1c-14.4,6.6 -28.8,10.5 -43.2,11.6c-0.1,1.6 -0.1,3.1 -0.1,4.7c1.1,0.9 1.9,2.3 2.1,3.8l3.4,27.0c0.0,0.1 0.0,0.3 0.0,0.5l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.1,-24.7l-3.8,-20.7l-3.8,20.7l-3.1,24.7c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0.0,-0.1 0.0,-0.3 0.0,-0.5l3.4,-27.0c0.1,-1.5 0.9,-2.9 2.1,-3.8c0.0,-1.5 -0.0,-3.1 -0.1,-4.7c-14.4,-1.1 -28.8,-5.0 -43.2,-11.6l0,-1.1c-2.0,0 -3.8,-1.6 -3.8,-3.7c-0.1,-2.1 1.5,-3.9 3.6,-4.0l21.6,-1.5l21.1,-4.5c1.5,-0.3 3.0,0.0 4.2,1c1.6,-0.6 3.4,-0.9 5.2,-0.9zM130.0,82.5c-0.1,0 -0.3,-0.0 -0.4,-0.0c-0.1,-0.0 -0.2,-0.0 -0.3,-0.0l-18.5,-2.8c-0.3,3.2 -1.0,7.5 -1.5,12.0c12.1,-0.9 24.2,-3.9 36.4,-8.8zM89.3,79.5l-18.5,2.8c-0.1,0.0 -0.2,0.0 -0.3,0.0c-0.1,0.0 -0.3,0.0 -0.4,0.0l-15.5,0.2c12.1,4.9 24.2,7.8 36.4,8.8c-0.4,-4.5 -1.2,-8.8 -1.5,-12.0z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>","w-bodyweight-squat":"<path d=\"M106.2,73.1c1.7,0.4 3.4,1.2 4.7,2.2c1.2,-0.5 2.6,-0.5 3.9,-0.0l13.5,5.4l9.7,3.5c1.9,0.7 3,2.8 2.4,4.7c-0.5,1.9 -2.6,3.1 -4.6,2.6l-10.1,-2.4c-0.0,-0.0 -0.1,-0.0 -0.2,-0.0l-11.6,-3.5c-2.0,6.3 -6.2,15.9 -8.8,25.3l23.4,-0.3c1.5,-0.1 3.1,0.5 4.2,1.7c1.2,1.4 1.6,3.4 1.0,5.2l-8.8,25.0l9.3,3.9c1.7,0.7 2.6,2.8 1.9,4.6c-0.7,1.8 -2.7,2.7 -4.5,2.1l-12.9,-4.5c-0.0,-0.0 -0.0,-0.0 -0.0,-0.0c-1.6,-0.5 -2.7,-2 -2.8,-3.6c-0.0,-0.4 0.0,-0.9 0.1,-1.4l5.9,-22.1l-22.0,1.5c-1.4,0.1 -2.7,-0.3 -3.8,-1.0c-0.9,0.0 -1.8,-0.1 -2.7,-0.3c-0.8,-0.2 -1.7,-0.5 -2.5,-1.0l-18.8,1.8l3.8,21.6c0.0,0.0 0.0,0.1 0.0,0.2c0.2,1.9 -0.9,3.7 -2.7,4.3l-10.9,4.4c-1.7,0.7 -3.8,-0.0 -4.6,-1.8c-0.8,-1.7 -0.0,-3.8 1.6,-4.7l7.8,-3.9l-6.2,-23.3c-0.0,-0.2 -0.1,-0.5 -0.1,-0.8c-0.3,-2.7 1.5,-5.3 4.3,-5.8l22.7,-3.7c2.0,-7.3 3.2,-15.6 4.2,-22.3l-4.2,3.6c-0.2,0.2 -0.5,0.4 -0.9,0.6l-6.1,3.4c-1.7,0.9 -4.0,0.4 -5.1,-1.2c-1.1,-1.6 -0.7,-3.9 0.8,-5.2l5.4,-4.3l11.2,-11.4c1.3,-1.3 3.2,-1.8 5.1,-1.3c1.1,0.3 2.0,0.9 2.7,1.8c1.7,-0.2 3.5,-0.0 5.2,0.3z\"/><circle cx=\"110\" cy=\"55\" r=\"10.5\"/>","w-cat-cow":"<path d=\"M128.7,85.6c2.7,0.8 4.9,2.5 6.3,4.5c1.4,1.0 2.2,2.8 2.0,4.6l-0.0,0.8c0,0.0 0.0,0.1 0.0,0.1c0,0.1 0,0.2 0,0.3l9.1,21.9c0.1,0.2 0.1,0.4 0.2,0.6c0.1,0.4 0.1,0.8 0.1,1.3l0.4,22.8c0.0,0.9 -0.3,1.8 -0.9,2.5h14.0c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-125c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5l24.1,0c-1.1,-0.2 -2.0,-1.0 -2.5,-2.1c-0.7,-1.7 0.1,-3.8 1.8,-4.6l9.7,-4.3l21.4,-11.4l-0.6,-23.8c-0.0,-0.1 -0.0,-0.3 -0.0,-0.5l-0.0,-1.3c0,-0.0 0,-0.0 0,-0.1c0,-0.0 0,-0.0 0,-0.1l-0.0,-1.5c-0.0,-2.1 1.0,-4.2 2.9,-5.3c0.0,-0.0 0.1,-0.0 0.2,-0.1c1.3,-1.3 3.2,-2.2 5.6,-2.6c10.9,-4.0 24.2,-4.9 30.9,-1.7zM139.1,143.2l-1.5,-22.1l-2.6,-5.4l-0.4,4.5l-0.5,22.8c-0.0,0.9 -0.3,1.7 -0.8,2.4h7c-0.5,-0.6 -0.8,-1.3 -0.9,-2.2zM126.1,143.1l-0.6,-22.9c0,-0.0 0,-0.0 0,-0.0c0,-0.1 0,-0.3 0.0,-0.4l0.9,-17.7c-6.2,-2.2 -15.6,-3.7 -24.2,-0.7l7.7,23.2c0.8,2.6 -0.4,5.5 -3.0,6.5l-25.0,11.7c-0.0,0.0 -0.1,0.0 -0.1,0.0l-6.3,2.7h51.7c-0.5,-0.6 -0.8,-1.4 -0.8,-2.4zM68.7,144.6c-0.2,-0.5 -0.4,-1.1 -0.3,-1.7l-7.2,2.5c-0.1,0.0 -0.2,0.0 -0.3,0.1h8.5c-0.2,-0.2 -0.4,-0.5 -0.6,-0.8z\"/><circle cx=\"151\" cy=\"91\" r=\"10.5\"/>","w-cossack-squat":"<path d=\"M92.3,84.1c1.7,0.4 3.3,1.3 4.7,2.3c1.4,-0.6 3.0,-0.5 4.4,0.2l8.8,4.8l14.0,1.5c2.0,0.2 3.6,2.0 3.4,4.1c-0.1,2.0 -1.9,3.7 -4,3.6l-14.8,-0.4c-0.5,0 -1.1,-0.1 -1.7,-0.3l-7.4,-3.0c-1.9,5.3 -5.9,13.5 -8.0,21.1l21.7,12.1l24.1,12.8l9.5,3.3c1.8,0.6 2.8,2.5 2.2,4.4c-0.5,1.8 -2.4,2.9 -4.3,2.4l-10.0,-2.5c-0.1,-0.0 -0.2,-0.0 -0.4,-0.1c-0.0,-0.0 -0.1,-0.0 -0.2,-0.1l-25.3,-10.8c-0.1,-0.0 -0.2,-0.0 -0.3,-0.1l-24.7,-11.9c-0.3,-0.1 -0.6,-0.3 -0.9,-0.5c-0.9,-0.0 -1.8,-0.1 -2.7,-0.3c-0.8,-0.2 -1.7,-0.6 -2.5,-1.1c-0.2,0.0 -0.4,0.0 -0.6,0.0l-12.5,-0.3l-2.5,21.9c-0.0,0.1 -0.0,0.3 -0.0,0.5c-0.1,0.5 -0.3,1.0 -0.6,1.4c-0.5,0.8 -1.4,1.3 -2.3,1.6l-11.9,3.5c-1.8,0.5 -3.8,-0.4 -4.4,-2.3c-0.6,-1.8 0.3,-3.8 2.1,-4.5l9.3,-3.4l0.7,-24.0c0,0 0,-0.0 0,-0.0c-0.0,-2.4 1.6,-4.5 3.9,-5.1c0.3,-0.1 0.7,-0.1 1.1,-0.1l15.2,-0.9c1.5,-5.2 2.4,-11.2 3.1,-16.2l-3.2,2.8c-0.9,0.8 -2.1,1.1 -3.3,1.0l-13.7,-0.5c-2.0,-0.0 -3.7,-1.8 -3.7,-3.9c0,-2.0 1.6,-3.8 3.7,-3.9l12.1,-0.5l9.2,-9.4c1.3,-1.3 3.2,-1.8 5.1,-1.3c1.1,0.3 2.1,1.0 2.7,1.9c1.7,-0.1 3.5,-0.0 5.2,0.4z\"/><circle cx=\"92\" cy=\"67\" r=\"10.5\"/>","w-cross-body-arm-swing":"<path d=\"M99.1,69.0c-0.1,0.0 -0.2,0.1 -0.3,0.2l6.8,0.3c0.2,-0.1 0.4,-0.2 0.6,-0.3c1.7,-0.7 3.7,-0.5 5.2,0.6l0.1,0.0l9.6,0.5c0.1,0.0 0.1,0.0 0.2,0.0l24.8,2.5c2.1,0.2 3.6,2.0 3.4,4.1c-0.1,2.1 -1.9,3.7 -4.1,3.5l-21.3,-1.1l5.0,3.8l23.5,0.5c2.1,0.0 3.8,1.7 3.8,3.9c0,2.1 -1.6,3.8 -3.8,3.9l-24.9,0.6c-0.0,0 -0.1,0 -0.2,0c-0.8,-0.0 -1.6,-0.2 -2.3,-0.7l-15.0,-10.1c-0.6,5.2 -1.8,12.4 -1.7,18.8c1.1,0.9 1.9,2.3 2.1,3.8l3.4,27.0c0.0,0.1 0.0,0.3 0.0,0.5l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.1,-24.7l-3.8,-20.7l-3.8,20.7l-3.1,24.7c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0.0,-0.1 0.0,-0.3 0.0,-0.5l3.4,-27.0c0.1,-1.5 0.9,-2.9 2.1,-3.8c0.1,-7.6 -1.7,-16.6 -2.0,-21.8c-0.9,-0.4 -1.6,-1.2 -2.1,-2.1c-0.8,-1.6 -0.8,-3.6 0.1,-5.2c1,-1.5 2.7,-2.4 4.6,-2.3l5.8,0.3c0.4,-0.0 0.9,-0.1 1.4,-0.1zM98.4,79.2c1.1,1.0 2.6,1.6 4.2,1.6l6.8,0.0l-2.4,-1.6z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>","w-dead-hang":"<path d=\"M50 30L150 30\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"6\" stroke-linecap=\"round\"/><path d=\"M96.2 78.4 L86.7 54.6 L79.3 57.4 L87.8 81.6Z\"/><circle cx=\"92\" cy=\"80\" r=\"4.5\"/><circle cx=\"83\" cy=\"56\" r=\"4\"/><path d=\"M86.7 54.5 L77.3 31.7 L70.7 34.3 L79.3 57.5Z\"/><circle cx=\"83\" cy=\"56\" r=\"4\"/><circle cx=\"74\" cy=\"33\" r=\"3.5\"/><path d=\"M112.2 81.6 L120.7 57.4 L113.3 54.6 L103.8 78.4Z\"/><circle cx=\"108\" cy=\"80\" r=\"4.5\"/><circle cx=\"117\" cy=\"56\" r=\"4\"/><path d=\"M120.7 57.5 L129.3 34.3 L122.7 31.7 L113.3 54.5Z\"/><circle cx=\"117\" cy=\"56\" r=\"4\"/><circle cx=\"126\" cy=\"33\" r=\"3.5\"/><circle cx=\"100\" cy=\"58\" r=\"10.5\"/><path d=\"M90.5 80.0 L93.0 112.0 L107.0 112.0 L109.5 80.0Z\"/><circle cx=\"100\" cy=\"80\" r=\"9.5\"/><circle cx=\"100\" cy=\"112\" r=\"7\"/><path d=\"M89.0 112.9 L89.5 136.9 L99.5 137.1 L101.0 113.1Z\"/><circle cx=\"95\" cy=\"113\" r=\"6\"/><circle cx=\"94.5\" cy=\"137\" r=\"5\"/><path d=\"M89.5 136.9 L90.0 160.9 L98.0 161.1 L99.5 137.1Z\"/><circle cx=\"94.5\" cy=\"137\" r=\"5\"/><circle cx=\"94\" cy=\"161\" r=\"4\"/><path d=\"M99.0 113.1 L100.5 137.1 L110.5 136.9 L111.0 112.9Z\"/><circle cx=\"105\" cy=\"113\" r=\"6\"/><circle cx=\"105.5\" cy=\"137\" r=\"5\"/><path d=\"M100.5 137.1 L102.0 161.1 L110.0 160.9 L110.5 136.9Z\"/><circle cx=\"105.5\" cy=\"137\" r=\"5\"/><circle cx=\"106\" cy=\"161\" r=\"4\"/>","w-face-pull-light":"<path d=\"M79.1,76.4c0.1,-2.5 1.3,-4.4 3.1,-5.6c0.6,-0.8 1.4,-1.4 2.4,-1.7l14.7,-4.8l-5.1,-2.6c-0.7,-0.3 -1.3,-0.9 -1.6,-1.6c1.6,-1.5 2.7,-3.5 3.3,-5.7c0.5,-0.0 1.0,0.0 1.6,0.3l0.4,0.1c1.2,-1.6 3.5,-1.9 5.2,-0.8l1.6,1.1l42.5,-5.1c0.5,-1.5 1.9,-2.6 3.6,-2.6c2.1,0 3.8,1.7 3.8,3.8c0,1.1 -0.5,2.1 -1.3,2.8l0,97.1c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5l0,-97.1c-0.2,-0.2 -0.5,-0.5 -0.7,-0.8l-38.8,4.6l9.4,6.4c1.0,0.6 1.8,1.6 2.1,2.8c0.5,2.3 -0.9,4.7 -3.2,5.3l-20.6,5.3c-0.3,5.1 -2.9,16.0 -2.5,24.8c0.0,0.5 0.0,1.1 0.0,1.6l13.5,25.3c0.3,0.7 0.6,1.4 0.6,2.3l0.7,22.3l6.3,2.4c1.7,0.7 2.7,2.6 2.1,4.4c-0.6,1.8 -2.5,2.8 -4.3,2.3l-8.9,-2.5c-1.1,-0.2 -2.1,-1.0 -2.6,-2.0c0.2,0.7 0.2,1.4 -0.0,2.2c-0.6,1.8 -2.5,2.8 -4.3,2.3l-8.9,-2.5c-1.8,-0.4 -3.1,-2.1 -3.1,-4.0l0.8,-24.2l-7.2,-26.1c-0.1,-0.4 -0.2,-0.9 -0.2,-1.4c-0.2,-1.0 -0.2,-2.2 0.1,-3.5c1.5,-8.7 0.3,-20 0.7,-25.0zM96.0,130.9c0.0,0.0 0.0,0.0 0.0,0.1c0.1,0.5 0.1,1.0 0.0,1.6l-2.7,21.7l5.8,2.2c0.8,0.3 1.4,0.9 1.8,1.6c-0.0,-0.2 -0.1,-0.5 -0.1,-0.7l-3,-23.7l-2,-3.3z\"/><circle cx=\"84\" cy=\"51\" r=\"10.5\"/>","w-glute-bridge":"<path d=\"M24 159L176 159\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"5\" stroke-linecap=\"round\"/><circle cx=\"40\" cy=\"145\" r=\"10.5\"/><path d=\"M64.4 155.3 L104.6 129.0 L97.4 117.0 L55.6 140.7Z\"/><circle cx=\"60\" cy=\"148\" r=\"8.5\"/><circle cx=\"101\" cy=\"123\" r=\"7\"/><path d=\"M104.2 128.1 L130.7 110.2 L125.3 101.8 L97.8 117.9Z\"/><circle cx=\"101\" cy=\"123\" r=\"6\"/><circle cx=\"128\" cy=\"106\" r=\"5\"/><path d=\"M123.0 106.2 L126.0 148.2 L134.0 147.8 L133.0 105.8Z\"/><circle cx=\"128\" cy=\"106\" r=\"5\"/><circle cx=\"130\" cy=\"148\" r=\"4\"/><path d=\"M128.0 155.5 L142.0 155.5 L142.0 148.5 L128.0 148.5Z\"/><circle cx=\"128\" cy=\"152\" r=\"3.5\"/><circle cx=\"142\" cy=\"152\" r=\"3.5\"/><path d=\"M63.9 151.5 L97.9 152.0 L98.1 146.0 L64.1 144.5Z\"/><circle cx=\"64\" cy=\"148\" r=\"3.5\"/><circle cx=\"98\" cy=\"149\" r=\"3\"/>","w-hip-circles":"<path d=\"M100,69c1.8,0 3.5,0.3 5.1,0.9c0.9,-0.7 2.1,-1.1 3.3,-1.1c1.8,0.0 3.5,1.1 4.4,2.7l9.9,19.2c0.0,0.1 0.1,0.2 0.1,0.3c0.8,1.8 0.3,3.9 -1.1,5.2l-10.1,10.3c-0.2,0.2 -0.4,0.3 -0.6,0.5l3.0,24.0c0.0,0.1 0.0,0.3 0.0,0.5l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.1,-24.7l-3.8,-20.7l-3.8,20.7l-3.1,24.7c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0.0,-0.1 0.0,-0.3 0.0,-0.5l3.0,-24.0c-0.2,-0.1 -0.4,-0.3 -0.6,-0.5l-10.1,-10.3c-1.4,-1.2 -2,-3.4 -1.1,-5.2c0.0,-0.1 0.1,-0.2 0.1,-0.3l9.9,-19.2c0.8,-1.6 2.5,-2.7 4.4,-2.7c1.2,-0.0 2.4,0.3 3.3,1.1c1.6,-0.6 3.3,-0.9 5.1,-0.9zM86.5,92.5l4.8,5.7c-0.1,-3.9 -0.6,-8.2 -1.1,-11.9zM113.5,92.5l-3.7,-6.1c-0.5,3.7 -1.0,7.9 -1.1,11.9zM122.3,99.4c0.4,-0.7 1.4,-1.0 2.1,-0.6l1.8,1.0c0.0,0.0 0.1,0.0 0.2,0.1l1.4,1.1c0.0,0.0 0.0,0.0 0.0,0.0c0.0,0.0 0.1,0.1 0.1,0.1l1,1.1c0.1,0.1 0.1,0.2 0.2,0.3l0.6,1.1c0.0,0.1 0.1,0.3 0.1,0.5l0.2,1.2c0.0,0.0 0.0,0.1 0.0,0.2c0,0.0 0,0.1 -0.0,0.2l-0.2,1.2c-0.0,0.1 -0.1,0.3 -0.1,0.5l-0.6,1.1c-0.0,0.1 -0.1,0.2 -0.2,0.3l-0.9,1.0l1.2,2.1l-4.1,-0.0l-0.8,0.4c-0.7,0.4 -1.6,0.1 -2.1,-0.5l-0.2,0l0.1,-0.2c-0.3,-0.7 -0.0,-1.6 0.6,-2.0l0.8,-0.4l2.0,-3.5l0.7,1.3l0.1,-0.2l0.4,-0.8l0.1,-0.6l-0.1,-0.6l-0.4,-0.8l-0.8,-0.9l-1.2,-0.9l-1.7,-0.9c-0.7,-0.4 -1.0,-1.4 -0.6,-2.1zM77.6,112.5c-0.4,0.7 -1.4,1.0 -2.1,0.6l-1.8,-1.0c-0.0,-0.0 -0.1,-0.0 -0.2,-0.1l-1.4,-1.1c-0.0,-0.0 -0.0,-0.0 -0.0,-0.0c-0.0,-0.0 -0.1,-0.1 -0.1,-0.1l-1,-1.1c-0.1,-0.1 -0.1,-0.2 -0.2,-0.3l-0.6,-1.1c-0.0,-0.1 -0.1,-0.3 -0.1,-0.5l-0.2,-1.2c-0.0,-0.0 -0.0,-0.1 -0.0,-0.2c0,-0.0 0,-0.1 0.0,-0.2l0.2,-1.2c0.0,-0.1 0.1,-0.3 0.1,-0.5l0.6,-1.1c0.0,-0.1 0.1,-0.2 0.2,-0.3l0.9,-1.0l-1.2,-2.1l4.1,0.0l0.8,-0.4c0.7,-0.4 1.6,-0.1 2.1,0.5l0.2,0l-0.1,0.2c0.3,0.7 0.0,1.6 -0.6,2.0l-0.8,0.4l-2.0,3.5l-0.7,-1.3l-0.1,0.2l-0.4,0.8l-0.1,0.6l0.1,0.6l0.4,0.8l0.8,0.9l1.2,0.9l1.7,0.9c0.7,0.4 1.0,1.4 0.6,2.1z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>","w-incline-push-up":"<path d=\"M123.4,84.5c2.2,-1.1 4.5,-1.0 6.5,-0.1c1.6,0.2 3.1,1.3 3.9,2.8c0.1,0.3 0.3,0.7 0.3,1.1c0.0,0.1 0.1,0.2 0.2,0.4c0.0,0.1 0.1,0.2 0.1,0.4c1.1,1.3 1.5,3.1 1.0,4.7l-3.4,12.0l16.8,10.7c1.1,0.7 1.8,2 1.8,3.2h15.1c1.6,0 3,1.3 3,3c0,1.6 -1.3,3 -3,3h-2.5v18c0,1.2 -1.0,2.2 -2.2,2.2c-1.2,0 -2.2,-1.0 -2.2,-2.2v-18h-17.9v18c0,1.2 -1.0,2.2 -2.2,2.2c-1.2,0 -2.2,-1.0 -2.2,-2.2v-18h-2.5c-1.6,0 -3,-1.3 -3,-3c0,-0.8 0.3,-1.6 0.9,-2.2l-15.6,-12.1c-0.2,-0.2 -0.5,-0.4 -0.7,-0.6c-0.2,-0.2 -0.4,-0.5 -0.6,-0.8c-4.3,1.9 -8.8,4.1 -12.8,6.5c-0.9,0.6 -1.7,1.0 -2.6,1.3l-21.3,16.1c-0.1,0.0 -0.2,0.1 -0.3,0.2l-24.5,15.9c-0.0,0.0 -0.1,0.1 -0.2,0.1c-0.2,0.1 -0.4,0.2 -0.7,0.3l-10.0,3.5c-1.8,0.6 -3.8,-0.2 -4.5,-2.0c-0.0,-0.1 -0.1,-0.3 -0.1,-0.5l-1.0,0.4c-1.7,0.7 -3.8,0.0 -4.7,-1.6c-0.8,-1.7 -0.2,-3.8 1.4,-4.7l9.5,-5.2l23.0,-17.7c0.0,-0.0 0.1,-0.1 0.2,-0.1l25.7,-18.1c0.1,-0.0 0.2,-0.1 0.3,-0.2c0.8,-0.7 1.8,-1.2 3.0,-1.6c10.6,-4.2 22.0,-12.0 28.2,-15.1zM28.5,155c0,-1.3 1.1,-2.5 2.5,-2.5h143c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-143c-1.3,0 -2.5,-1.1 -2.5,-2.5z\"/><circle cx=\"145\" cy=\"79\" r=\"10.5\"/>","w-jumping-jacks":"<path d=\"M100,69c1.79,0 3.58,0.33 5.17,0.95l19.47,-18.97l15.29,-19.4c1.31,-1.66 3.71,-1.97 5.4,-0.7c1.69,1.27 2.06,3.65 0.84,5.38l-14.51,20.35c-0.09,0.13 -0.2,0.26 -0.3,0.38c-0.02,0.03 -0.05,0.05 -0.07,0.08l-19.12,20.44c-0.42,0.44 -0.9,0.8 -1.43,1.07c-0.37,5.19 -2.22,14.16 -2.09,21.8c0.39,0.33 0.74,0.7 1.05,1.13l19.25,27.04l22.82,21.47l4.68,4.32c1.39,1.28 1.55,3.42 0.37,4.89c-1.18,1.48 -3.3,1.79 -4.86,0.71l-5.26,-3.63c-0.11,-0.07 -0.21,-0.15 -0.3,-0.23l-24.63,-20.03c-0.07,-0.06 -0.15,-0.12 -0.22,-0.18c-0.26,-0.23 -0.5,-0.49 -0.71,-0.77l-19.08,-24.28c-0.59,0.1 -1.19,0.16 -1.76,0.16c-0.57,0 -1.17,-0.05 -1.76,-0.16l-19.08,24.28c-0.21,0.28 -0.45,0.54 -0.71,0.77c-0.07,0.06 -0.14,0.12 -0.22,0.18l-24.63,20.03c-0.1,0.08 -0.2,0.16 -0.3,0.23l-5.26,3.63c-1.56,1.07 -3.68,0.76 -4.86,-0.71c-1.18,-1.48 -1.02,-3.61 0.37,-4.89l4.68,-4.32l22.82,-21.47l19.25,-27.04c0.3,-0.43 0.66,-0.8 1.05,-1.13c0.12,-7.64 -1.72,-16.61 -2.09,-21.8c-0.53,-0.27 -1.01,-0.63 -1.43,-1.07l-19.12,-20.44c-0.03,-0.03 -0.05,-0.05 -0.07,-0.08c-0.11,-0.12 -0.21,-0.25 -0.3,-0.38l-14.51,-20.35c-1.22,-1.72 -0.85,-4.11 0.84,-5.38c1.69,-1.27 4.08,-0.96 5.4,0.7l15.29,19.4l19.47,18.97c1.59,-0.62 3.38,-0.95 5.17,-0.95z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>","w-leg-swing-front":"<path d=\"M102.3,69.0c1.7,0.1 3.5,0.5 5.1,1.2c1.0,-0.7 2.4,-1.0 3.7,-0.8c1.8,0.3 3.4,1.5 4.0,3.3l7.0,19.6c0.0,0.2 0.1,0.5 0.2,0.7c0.2,1.1 -0.0,2.4 -0.8,3.4l-6.4,8.6c-0.8,1.0 -2.1,1.6 -3.3,1.5l3.9,10.8l10.0,16.0l6.6,2.9c1.7,0.7 2.6,2.7 1.9,4.5c-0.6,1.8 -2.6,2.7 -4.4,2.1l-7.9,-2.5c-0.8,-0.2 -1.5,-0.6 -2.1,-1.4l-12.9,-16.2c-0.2,-0.3 -0.4,-0.7 -0.6,-1.0l-5.0,-10.4l-0.0,20.3c0,0.0 0,0.0 0,0.0c0,0.1 -0.0,0.2 -0.0,0.4l-2.1,24.9c-0.1,1.5 -1.1,2.8 -2.4,3.4l-8.0,3.5c-1.7,0.7 -3.8,0.0 -4.6,-1.6c-0.8,-1.7 -0.2,-3.8 1.4,-4.7l5.7,-3.2l-0.1,-22.4l-1.5,-27.1c-0.1,-2.0 0.8,-4 2.4,-5.1c0.5,-6.8 -0.3,-14.7 -0.6,-20.1l-13.6,4.5c-0.2,0.0 -0.4,0.1 -0.7,0.1c-0.5,0.0 -1.0,0.0 -1.5,-0.0l-22.8,-4.5c-0.2,-0.0 -0.5,-0.1 -0.7,-0.2v71.4c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5v-115c0,-1.3 1.1,-2.5 2.5,-2.5c1.3,0 2.5,1.1 2.5,2.5l0,36.4c0.6,-0.2 1.3,-0.3 2.0,-0.2l21.8,3.2l16.2,-6.6c1.7,-0.7 3.7,-0.4 5.2,0.7c0.0,0.0 0.1,0.1 0.2,0.1c1.6,-0.5 3.4,-0.7 5.2,-0.6zM112.9,93.6l-2.2,-5.3c-0.7,3.8 -1.5,8.1 -1.7,12.1z\"/><circle cx=\"102\" cy=\"51\" r=\"10.5\"/>","w-leg-swing-side":"<path d=\"M98,69c1.8,0 3.6,0.3 5.2,0.9c1.0,-0.8 2.4,-1.2 3.8,-1.0c1.8,0.2 3.4,1.4 4.1,3.2l7.9,20.1c0.4,1.0 0.4,2.2 0.0,3.3l-3.2,9.0l16.1,7.6c0.2,0.1 0.5,0.2 0.7,0.4l20.8,13.6l7.3,2.2c1.8,0.5 2.9,2.4 2.4,4.3c-0.4,1.8 -2.3,3.0 -4.1,2.6l-8.0,-1.5c-0.2,-0.0 -0.5,-0.1 -0.7,-0.2c-0.1,-0.0 -0.2,-0.1 -0.3,-0.1l-22.3,-11.8l-27.0,-11.0c-0.5,0.1 -1.0,0.2 -1.5,0.3l0,21.0c0,0.1 -0.0,0.3 -0.0,0.5l-2.1,24.7c-0.0,0.2 -0.0,0.5 -0.1,0.8c-0.3,1.1 -1.1,2.0 -2.1,2.5l-7.1,3.5c-1.7,0.8 -3.7,0.2 -4.7,-1.4c-0.9,-1.6 -0.4,-3.7 1.1,-4.8l4.8,-3.1l-0.1,-22.6l-1.5,-26.8c-0.1,-1.9 0.6,-3.7 2.1,-4.9c0.1,-6.9 -1.4,-15.0 -1.9,-20.3l-13.9,4.2c-0.7,0.2 -1.6,0.3 -2.4,0.1l-20.8,-4.5c-0.2,-0.0 -0.4,-0.1 -0.6,-0.2v71.4c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5v-115c0,-1.3 1.1,-2.5 2.5,-2.5c1.3,0 2.5,1.1 2.5,2.5v36.4c0.6,-0.2 1.3,-0.3 2.1,-0.2l19.9,3.2l16.2,-6.1c1.7,-0.6 3.6,-0.3 5.0,0.7c1.6,-0.6 3.4,-0.9 5.2,-0.9zM106.6,100.1l2.0,0.9l1.5,-6.6l-2.7,-5.9c-0.4,3.7 -0.9,7.8 -0.8,11.6z\"/><circle cx=\"96\" cy=\"51\" r=\"10.5\"/>","w-light-curl":"<path d=\"M100,69c1.8,0 3.6,0.3 5.1,0.9c1.0,-0.8 2.4,-1.2 3.8,-1.0c1.8,0.2 3.4,1.4 4.1,3.2l6.4,16.1l2.8,-5.3c-0.5,-0.4 -0.9,-1.1 -0.9,-1.9v-10c0,-1.3 1.1,-2.5 2.5,-2.5c1.3,0 2.5,1.1 2.5,2.5l0,3.1h0.8c1.1,-1.0 2.8,-1.3 4.3,-0.6c0.3,0.1 0.6,0.3 0.8,0.6h2.8v-3.1c0,-1.3 1.1,-2.5 2.5,-2.5c1.3,0 2.5,1.1 2.5,2.5v10c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5v-3.1h-1.7c-0.0,0.2 -0.1,0.5 -0.2,0.7l-10.3,22.0c-0.4,1.0 -1.2,1.9 -2.4,2.4c-2.2,0.9 -4.8,-0.0 -5.8,-2.2l-5.4,-12.0c-0.4,3.7 -0.8,7.8 -0.8,11.5c1.1,0.9 1.9,2.3 2.1,3.8l3.4,27.0c0.0,0.1 0.0,0.3 0.0,0.5l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.1,-24.7l-3.8,-20.7l-3.8,20.7l-3.1,24.7c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0.0,-0.1 0.0,-0.3 0.0,-0.5l3.4,-27.0c0.1,-1.5 0.9,-2.9 2.1,-3.8c0.0,-3.7 -0.3,-7.7 -0.8,-11.5l-5.4,12.0c-1.0,2.2 -3.6,3.2 -5.8,2.2c-1.1,-0.4 -1.9,-1.3 -2.4,-2.4l-10.3,-22.0c-0.1,-0.2 -0.2,-0.5 -0.2,-0.7h-1.7v3.1c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5v-10c0,-1.3 1.1,-2.5 2.5,-2.5c1.3,0 2.5,1.1 2.5,2.5v3.1h2.8c0.2,-0.2 0.5,-0.4 0.8,-0.6c1.4,-0.7 3.2,-0.4 4.3,0.6h0.8v-3.1c0,-1.3 1.1,-2.5 2.5,-2.5c1.3,0 2.5,1.1 2.5,2.5v10c0,0.7 -0.3,1.4 -0.9,1.9l2.8,5.3l6.4,-16.1c0.6,-1.7 2.2,-2.9 4.1,-3.2c1.4,-0.1 2.8,0.2 3.8,1.0c1.6,-0.6 3.4,-0.9 5.1,-0.9z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>","w-light-lat-pulldown":"<path d=\"M84.3,74.0c0.1,-0.0 0.2,-0.0 0.4,-0.0c0.1,-0.0 0.2,-0.0 0.3,-0.1c1.7,-0.5 3.7,-0.1 5.0,1.1l0.4,0.4c0.7,0.5 1.4,1.1 1.9,1.8l7.2,6.8h8.5c0.9,-0.8 2.3,-1.2 3.6,-0.8c0.0,0.0 0.1,0.0 0.2,0.0l0,-43.5c-0.4,-0.4 -0.8,-1.1 -0.8,-1.8c0,-1.3 1.1,-2.5 2.5,-2.5h36c1.3,0 2.5,1.1 2.5,2.5l0,111.5h2.5c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-83c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5h16.7v-16.5h-11.7c-1.6,0 -3,-1.3 -3,-3c0,-1.6 1.3,-3 3,-3h25.2l-6.3,-1.7l-8.4,-1.0c-2.1,-0.2 -4.0,-1.6 -4.8,-3.7c-0.1,-0.3 -0.2,-0.6 -0.3,-1.0c-0.3,-0.9 -0.5,-2.1 -0.5,-3.4c-0.3,-7.7 -2.0,-16.3 -3.4,-23.3l-7.0,8.1c-0.4,0.5 -1.1,1.0 -1.8,1.3c-1.5,0.5 -3.3,0.2 -4.5,-0.8c-0.3,-0.2 -0.6,-0.6 -0.8,-0.9c-0.1,-0.2 -0.2,-0.4 -0.3,-0.7c-0.2,-0.5 -0.3,-1.1 -0.3,-1.7c0.0,-0.3 0.0,-0.7 0.1,-1.0l1.6,-6.9h-1.3c-1.6,0 -2.9,-1.3 -2.9,-2.9c0,-1.6 1.3,-2.9 2.9,-2.9l3.3,0c0.8,-0.7 2.0,-1.1 3.3,-0.9c0.7,0.1 1.3,0.4 1.9,0.9h0.4l6.2,-8.0c1.1,-1.4 2.8,-2.1 4.6,-1.9c0.1,-0.0 0.3,-0.0 0.4,-0.0zM147.5,40.5h-31.8v43.6h3.3c1.6,0 2.9,1.3 2.9,2.9c0,1.6 -1.3,2.9 -2.9,2.9l-4.6,0l-1.9,8.8c-0.1,0.8 -0.5,1.6 -1.1,2.2c-1.6,1.8 -4.4,1.9 -6.2,0.3l-10.1,-8.7c0.4,6.4 0.9,13.9 2.3,20.6l2.5,0.8l20.9,3.6c0.3,0.0 0.7,0.1 1.1,0.2c0.0,0.0 0.1,0.0 0.2,0.0c1.8,0.7 3.0,2.4 3.1,4.3l1.2,0.4c1.8,0.5 3.2,2.0 3.6,3.9l3.4,16.1l6.7,2.6c1.5,0.6 2.4,2.2 2.2,3.8h4.9zM127.5,149.1l-4.6,-1.3c-0.5,-0.1 -1.0,-0.4 -1.4,-0.7c-0.6,-0.5 -1.1,-1.2 -1.4,-2.1l-3.4,-13.9l-11.6,-3.2c0.6,0.5 0.9,1.3 0.9,2.2c0,1.6 -1.3,3 -3,3l-9.7,0v16.5h34.7c-0.1,-0.0 -0.3,-0.1 -0.4,-0.3z\"/><circle cx=\"84\" cy=\"57\" r=\"10.5\"/>","w-light-pushdown":"<path d=\"M81.9,75.8c0.3,-2.4 1.6,-4.3 3.4,-5.4c0.0,-0.0 0.0,-0.0 0.0,-0.0c1.2,-1.3 3.1,-2 4.9,-1.5c0.2,0.0 0.5,0.1 0.7,0.2c0.1,0.0 0.2,0.0 0.4,0.0c0.1,0.0 0.2,0.0 0.4,0.0c0.4,-0.0 0.8,-0.0 1.2,0c1.7,0.2 3.2,1.2 3.9,2.7c1.2,1.3 1.9,3 2.0,4.9l7.8,19.3c0.0,0.0 0.0,0.0 0.0,0.0l7.1,17.6l31.7,-71.5c-0.5,-0.6 -0.9,-1.5 -0.9,-2.5c0,-2.1 1.7,-3.8 3.8,-3.8c2.1,0 3.8,1.7 3.8,3.8c0,1.1 -0.5,2.1 -1.3,2.8v108.1c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5l0,-101.4l-30.4,68.5l0.1,0.3h4.8c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-5.0c-0.3,0.4 -0.8,0.8 -1.4,1.0c-1.6,0.7 -3.4,0.2 -4.5,-1.0h-1.0c-0.4,0.4 -0.9,0.8 -1.5,1.1c-0.7,0.2 -1.4,0.3 -2.2,0.1l2.4,4.8c0.3,0.6 0.5,1.4 0.5,2.1l0.7,22.3l6.3,2.4c1.7,0.7 2.7,2.6 2.1,4.4c-0.6,1.8 -2.5,2.8 -4.3,2.3l-8.9,-2.5c-1.1,-0.2 -2.1,-1.0 -2.6,-2.0c0.2,0.7 0.2,1.4 -0.0,2.2c-0.6,1.8 -2.5,2.8 -4.3,2.3l-8.9,-2.5c-1.8,-0.4 -3.1,-2.1 -3.1,-4.0l0.8,-24.3l-6.3,-26.3c-0.1,-0.5 -0.1,-1.1 -0.1,-1.6c-0.1,-1.0 -0.0,-2.2 0.3,-3.5c2.1,-8.6 1.6,-20.0 2.3,-25.1zM96.1,131.0c0.1,0.5 0.1,1.1 0.0,1.6l-2.7,21.6l5.8,2.2c0.8,0.3 1.4,0.9 1.8,1.6c-0.0,-0.2 -0.1,-0.5 -0.1,-0.7l-3.0,-23.8l-2.0,-3.5z\"/><circle cx=\"88\" cy=\"51\" r=\"10.5\"/>","w-push-up":"<path d=\"M129.18,117.16c2.44,-0.54 4.63,0.09 6.33,1.38c0.02,0.01 0.04,0.02 0.06,0.02c1.74,0.71 2.96,2.31 3.18,4.17c0.03,0.26 0.04,0.52 0.03,0.78c0.04,0.13 0.07,0.27 0.1,0.4c0.03,0.14 0.06,0.28 0.08,0.42c0.21,0.41 0.36,0.86 0.46,1.33c0.32,1.64 -0.17,3.33 -1.3,4.53c-0.91,1.75 -2.43,3.16 -4.57,3.8l-2.06,1.69l14.72,10.1c1.74,1.2 2.21,3.57 1.06,5.34c-1.15,1.77 -3.5,2.3 -5.31,1.2l-3.28,-2.02c-0.12,0.34 -0.29,0.67 -0.51,0.98c-1.24,1.71 -3.61,2.13 -5.36,0.94l-18.13,-12.36c-0.48,-0.29 -0.91,-0.66 -1.26,-1.13c-0.3,-0.39 -0.52,-0.82 -0.68,-1.26c-3.45,0.67 -6.92,1.47 -10.12,2.5c-1.1,0.44 -2.14,0.64 -3.1,0.65l-20.77,7.28c-0.08,0.03 -0.16,0.05 -0.23,0.08c-0.14,0.04 -0.29,0.08 -0.44,0.11l-24.18,5.41h103.1c1.38,0 2.5,1.12 2.5,2.5c0,1.38 -1.12,2.5 -2.5,2.5h-126c-1.38,0 -2.5,-1.12 -2.5,-2.5c0,-1.38 1.12,-2.5 2.5,-2.5h4.15c-1.2,-0.29 -2.22,-1.2 -2.6,-2.46c-0.55,-1.85 0.45,-3.8 2.27,-4.44l9.83,-3.42c0.05,-0.02 0.09,-0.03 0.14,-0.05l25.54,-8.06l25.23,-9.36c0.09,-0.03 0.19,-0.07 0.28,-0.1c0.94,-0.49 2.08,-0.81 3.41,-0.88c10.97,-1.41 23.52,-6.15 29.95,-7.58zM37.64,153.3l-0.76,0.19c-0.01,0 -0.03,0.01 -0.04,0.01h0.88c-0.03,-0.07 -0.06,-0.13 -0.09,-0.2z\"/><circle cx=\"150\" cy=\"114\" r=\"10.5\"/>","w-rowing-machine":"<path d=\"M77.6,80.1c0.1,-0.0 0.2,-0.0 0.4,-0.1c0.8,-0.4 1.7,-0.6 2.6,-0.6c1.1,0.0 2.2,0.4 3.1,1.2c1.9,0.8 3.5,2.5 4.2,4.9c0.8,3.1 1.6,8.4 2.8,14.1l2.4,0.3c1.6,0.2 2.8,1.4 3.2,2.8l1.4,0.0c1.1,0.0 2.0,0.5 2.7,1.3l61.5,6.5c0.3,-0.2 0.6,-0.3 1.0,-0.4c1.0,-0.1 1.9,0.3 2.5,1.1c0.4,0.3 0.6,0.9 0.5,1.5c-0.0,0.1 -0.0,0.2 -0.0,0.4l3.6,23.9c0.8,0.4 1.4,1.3 1.4,2.4c0,1.5 -1.2,2.7 -2.7,2.7h-123c-1.5,0 -2.7,-1.2 -2.7,-2.7c0,-1.5 1.2,-2.7 2.7,-2.7h50v-2.2h-21c-1.6,0 -3,-1.3 -3,-3c0,-1.6 1.3,-3 3,-3h24c1.6,0 3,1.3 3,3c0,1.3 -0.8,2.4 -2,2.8v2.4l65.2,0l-3.5,-22.8l-59.9,-6.3c-0.4,1.6 -2.0,2.8 -3.8,2.8l-4,-0.0c0.2,0.7 0.5,1.4 0.7,2.2c0.0,0.0 0.0,0.0 0.0,0.0l1.8,0.7l22.0,3.0l27.5,2.9l7.0,-3.9c1.6,-0.9 3.7,-0.3 4.8,1.2c0.8,1.4 0.6,3.1 -0.4,4.3c1.0,0.1 1.9,0.8 2.5,1.8c0.9,1.6 0.3,3.8 -1.2,4.8l-8.7,5.3c-0.5,0.3 -1.2,0.5 -1.9,0.5c-0.1,0.0 -0.2,0.0 -0.3,0l-28.9,-0.8c-0.1,0 -0.2,-0.0 -0.4,-0.0c-0.4,-0.0 -0.8,-0.1 -1.2,-0.2l-23.9,-7.8l-7.5,-0.6c-2.1,-0.1 -4.0,-1.5 -4.9,-3.5c-0.0,-0.1 -0.0,-0.2 -0.1,-0.3c-0.5,-0.9 -0.9,-2.0 -1.0,-3.4c-0.3,-2.1 -0.8,-4.3 -1.4,-6.5l-11.1,-0.1c-0.8,0.0 -1.6,-0.2 -2.4,-0.7c-1.7,-1.1 -2.4,-3.2 -1.9,-5.0l-1.9,-0.2c-1.1,-0.0 -2.2,-0.5 -3.0,-1.5c-1.6,-1.8 -1.5,-4.6 0.2,-6.2l15.9,-15.0c0.9,-0.9 2.1,-1.3 3.4,-1.4c0.1,-0.0 0.2,-0.0 0.4,-0.1z\"/><circle cx=\"75\" cy=\"63\" r=\"10.5\"/>","w-scapula-pull-up":"<path d=\"M100,78c1.5,0 3.1,0.2 4.6,0.7l6.2,-15c0.3,-0.6 0.6,-1.3 0.8,-2.0l3.1,-7.4c0,0 0,-0.0 0,-0.0l8.5,-21.3l-46.8,0l8.5,21.3c0,0 0,0.0 0,0.0l3.1,7.4c0.2,0.7 0.5,1.3 0.8,2.0l6.2,15c1.4,-0.4 3.0,-0.7 4.6,-0.7zM131.6,33.2l-8.4,24.1c-0.0,0.0 -0.0,0.1 -0.0,0.1l-9.9,27.2c-0.4,1.2 -1.3,2.2 -2.5,2.8c-0.3,5.1 -2.2,14.1 -2.0,21.8c1.3,1.1 2.1,2.7 2.1,4.5l0.4,24.8l1.6,17.0l3.2,2.3c1.5,1.0 1.9,3.1 1,4.7c-0.9,1.6 -3.0,2.2 -4.7,1.3l-5.0,-2.5c-1.1,-0.5 -2.0,-1.5 -2.3,-2.8l-4.1,-18.7c-0.0,-0.2 -0.0,-0.4 -0.1,-0.7l-0.8,-10.1l-0.8,10.1c-0.0,0.2 -0.0,0.4 -0.1,0.7l-3.5,16.1l2.5,1.8c1.5,1.0 1.9,3.1 1,4.7c-0.9,1.6 -3.0,2.2 -4.7,1.3l-5.0,-2.5c-1.5,-0.6 -2.5,-2.3 -2.4,-4.1l1.8,-18.9l0.4,-24.8c0.0,-1.7 0.8,-3.4 2.1,-4.5c0.1,-7.6 -1.7,-16.6 -2.0,-21.8c-1.1,-0.5 -2.0,-1.5 -2.5,-2.8l-9.9,-27.2c-0.0,-0.0 -0.0,-0.1 -0.0,-0.1l-8.4,-24.1c-0.0,-0.1 -0.0,-0.2 -0.1,-0.3h-17.2c-1.6,0 -2.9,-1.3 -2.9,-2.9c0,-1.6 1.3,-2.9 2.9,-2.9h98c1.6,0 2.9,1.3 2.9,2.9c0,1.6 -1.3,2.9 -2.9,2.9h-17.2c-0.0,0.1 -0.0,0.2 -0.1,0.3z\"/><circle cx=\"100\" cy=\"58\" r=\"10.5\"/>","w-scapula-push-up":"<path d=\"M126.1,96.8c2.3,-0.8 4.6,-0.5 6.4,0.5c0.8,0.1 1.5,0.5 2.2,1.1c0.9,0.8 1.5,2.0 1.7,3.3c0.0,0.1 0.1,0.2 0.1,0.3c0.0,0.1 0.1,0.2 0.1,0.4c0.3,0.5 0.6,1.0 0.7,1.7l4.7,19.4c0.0,0.0 0.0,0.1 0.0,0.2c0.0,0.3 0.1,0.7 0.1,1.0l0.4,21.7c0.0,2.1 -1.6,3.8 -3.7,3.9c-2.1,0.1 -3.9,-1.5 -4.0,-3.6l-1.5,-21.4l-1.2,-3.9l-0.8,3.5l0.3,21.4c0.0,2.1 -1.6,3.8 -3.7,3.9c-2.1,0.1 -3.9,-1.5 -4.0,-3.6l-1.5,-21.8c-0.0,-0.1 -0.0,-0.3 -0.0,-0.5c0.0,-0.2 0.0,-0.5 0.0,-0.7l1.3,-8.3c-6.5,1.9 -14.6,4.2 -21.4,7.4c-1.0,0.6 -2.0,0.9 -3.0,1.0l-20.9,10.2l-24.3,14.8c-0.0,0.0 -0.0,0.0 -0.1,0.0c-0.2,0.1 -0.5,0.2 -0.7,0.3l-4.6,1.6h102.4c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-119c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5l3.1,0c-1.1,-0.2 -2.0,-1.0 -2.5,-2.1c-0.7,-1.7 0.1,-3.8 1.8,-4.6l9.4,-4.2l22.8,-16.6c0.2,-0.1 0.5,-0.3 0.8,-0.5l26.0,-13.3c0.0,-0.0 0.1,-0.0 0.1,-0.0c0.8,-0.6 1.9,-1.0 3.2,-1.3c10.8,-2.9 22.7,-9.4 29.0,-11.7zM38.6,151.3c-0.0,-0.1 -0.1,-0.2 -0.1,-0.4l-1.3,0.4c-0.1,0.0 -0.2,0.0 -0.3,0.1l1.8,0c-0.0,-0.0 -0.0,-0.1 -0.0,-0.1z\"/><circle cx=\"147\" cy=\"93\" r=\"10.5\"/>","w-shoulder-external-rotation":"<path d=\"M100,69c1.8,0 3.6,0.3 5.2,0.9c1.1,-0.8 2.5,-1.2 3.9,-1.0c1.8,0.2 3.4,1.5 4.0,3.3l7.9,21.3l23.9,0.5c2.1,0.0 3.8,1.7 3.8,3.9c0,2.1 -1.6,3.8 -3.8,3.9l-26.6,0.5c-1.9,0.1 -3.7,-0.8 -4.5,-2.7l-4.4,-10.4c-0.4,3.6 -0.8,7.4 -0.7,11.0c1.1,0.9 1.9,2.3 2.1,3.8l3.4,27.0c0.0,0.1 0.0,0.3 0.0,0.5l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.1,-24.7l-3.8,-20.7l-3.8,20.7l-3.1,24.7c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0.0,-0.1 0.0,-0.3 0.0,-0.5l3.4,-27.0c0.1,-1.5 0.9,-2.9 2.1,-3.8c0.0,-3.5 -0.3,-7.3 -0.7,-11.0l-4.2,10l-2.4,11.4c-0.4,2.0 -2.4,3.3 -4.4,3.0c-2.0,-0.3 -3.4,-2.2 -3.2,-4.3l1.3,-11.8c0.0,-0.4 0.1,-0.8 0.2,-1.2l8.9,-24.2c0.6,-1.7 2.2,-3.0 4.0,-3.3c1.4,-0.2 2.8,0.1 3.9,1.0c1.6,-0.6 3.4,-0.9 5.2,-0.9z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>","w-torso-twist":"<path d=\"M108.4,70.2c1.7,0.5 3.3,1.3 4.7,2.4c1.4,-0.5 3.1,-0.4 4.5,0.3l6.9,4.1c0.9,0.1 1.8,0.6 2.4,1.4l2.7,1.6l0.2,-6.4c0.0,-2.0 1.8,-3.7 3.9,-3.7c2.0,0 3.8,1.6 3.9,3.7l0.5,13.8c0.0,0.8 -0.1,1.7 -0.5,2.5c-1.1,2.1 -3.8,2.9 -6.0,1.8l-10.2,-5.3l-11.5,6.2c-1.4,0.7 -3.2,0.7 -4.5,-0.1c-0.6,-0.4 -1.2,-1.0 -1.5,-1.7l-8,-13.4c-0.2,1.5 0,3.1 0.8,4.5l5.7,9.5c0.4,0.9 1.2,1.8 2.1,2.4c1.8,1.1 4.1,1.2 6.0,0.3c-1.2,2.8 -2.3,5.7 -3.1,8.6c0.4,0.6 0.7,1.2 0.8,2.0l5.6,25.7c0.0,0.3 0.1,0.6 0.1,1.0l0.8,24.2l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.0,-24.4l-5.5,-19.6l-2.1,19.1c0,0.0 -0.0,0.0 -0.0,0.1l-3.1,24.8c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0,-0.0 0,-0.1 0.0,-0.1l1.6,-28.4c0.1,-2.1 1.4,-4.1 3.3,-5.0c0.0,-0.0 0.1,-0.0 0.2,-0.1c2.3,-7.2 3.1,-16.3 4.2,-21.5l-0.8,-1.3c-0.9,-1.6 -0.9,-3.6 -0.0,-5.2c0.9,-1.6 2.7,-2.6 4.6,-2.5c1.6,0.0 3.1,0.8 4.0,2.2c1.7,-0.1 3.5,0.0 5.2,0.5zM110.7,81.0l-2.6,-5.1c-0.7,-1.4 -1.9,-2.5 -3.3,-3.1l5.2,10.3l2.5,-1.1c-0.5,-0.2 -1.0,-0.6 -1.4,-1.1z\"/><circle cx=\"108\" cy=\"51\" r=\"10.5\"/>","w-walking-lunge":"<path d=\"M106.8,69.0c0.1,0.0 0.2,0.0 0.4,0.0c0.2,-0.0 0.4,-0.0 0.7,0c1.8,0.1 3.5,1.2 4.3,3l0.0,0.0c0.8,1.0 1.4,2.3 1.6,3.7l6.0,13.1c0.1,0.4 0.3,0.8 0.3,1.2c0.2,1.6 -0.4,3.2 -1.7,4.2l-10.1,7.6c-0.0,0.3 -0.1,0.7 -0.1,1.1l19.3,6.7c2.2,0.7 3.6,2.9 3.4,5.2l-1.0,25.0l9.3,4.2c1.7,0.8 2.5,2.8 1.8,4.6c-0.1,0.4 -0.4,0.8 -0.7,1.1h4.4c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-108c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5l6.1,0c-1.0,-0.2 -2.0,-1.0 -2.4,-2.1c-0.7,-1.7 0.0,-3.8 1.8,-4.6l11.6,-5.3l22.3,-12.3l15.8,-21.3c0.0,-0.6 0.2,-1.2 0.4,-1.9c1.4,-5.0 2.2,-10.9 2.7,-16.1l-7.6,5.6l4.2,6.7c1.1,1.7 0.6,4.0 -1.0,5.2c-1.7,1.1 -4.0,0.8 -5.3,-0.8l-7.4,-9.6c-1.0,-1.3 -1.2,-3.0 -0.5,-4.5c0.3,-0.6 0.7,-1.2 1.3,-1.7l19.5,-15.8c0.5,-0.5 1.0,-1 1.6,-1.3l0.6,-0.5c1.4,-1.1 3.4,-1.4 5.1,-0.7c0.0,0.0 0.1,0.0 0.2,0.1c0.1,0.0 0.2,0.0 0.4,0.0zM124.8,146.8c-1.0,-0.3 -1.9,-1.0 -2.4,-2.0c-0.2,-0.4 -0.3,-0.8 -0.4,-1.3c-0.0,-0.2 -0.0,-0.4 -0.0,-0.6l-0.9,-23.9l-20.2,-5.7l-16.6,19.9c-0.1,0.1 -0.2,0.3 -0.4,0.4c-0.5,0.5 -1.1,0.8 -1.7,1.1l-24.2,10.8c-0.0,0.0 -0.0,0.0 -0.1,0.0c-0.0,0.0 -0.1,0.0 -0.2,0.0l-12.1,4.5c-0.1,0.0 -0.2,0.1 -0.4,0.1l89.5,0z\"/><circle cx=\"108\" cy=\"51\" r=\"10.5\"/>","w-world-greatest-stretch":"<path d=\"M114.6,107.0c-0.8,0.4 -1.9,1.0 -3.1,1.6l-1.1,2.1l4.4,0.0c0.2,0 0.4,0.0 0.7,0.0c2.4,0.2 4.3,2.3 4.5,4.8l3.4,24.4l8.6,3.5c1.7,0.7 2.6,2.7 2.0,4.5c-0.1,0.4 -0.4,0.9 -0.7,1.2h15.4c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-123c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.2 0.9,-2.3 2.2,-2.4c-0.0,-0.1 -0.1,-0.2 -0.1,-0.3c-0.6,-1.8 0.3,-3.8 2.1,-4.4l8.4,-3.2l20.6,-13.5l21.3,-18.8c0.1,-0.1 0.3,-0.3 0.5,-0.4c0.7,-0.7 1.7,-1.3 3,-1.8c9.0,-4.0 18.6,-11.5 23.9,-14.5l-4.9,-13.6c-0.0,-0.2 -0.1,-0.5 -0.2,-0.7l-4.3,-22c-0.4,-2.0 0.8,-4.1 2.9,-4.5c2.0,-0.4 4.1,0.8 4.6,2.8l5.5,21.5l1.4,3.3c0,0.0 0,0.0 0,0.0c0,3.5 1.4,6.6 3.8,8.9l4.0,9.5c0.5,1.3 0.5,2.9 -0.1,4.2c-0.3,2.1 -1.5,4.0 -3.7,5.3zM118.9,146.9c-1.4,-0.3 -2.5,-1.5 -2.9,-3.0l-5.1,-22.5l-5.6,0.2l-2.3,21.8c-0.2,2.1 -2.1,3.6 -4.2,3.4c-2.1,-0.1 -3.6,-1.9 -3.5,-4.1l1.2,-20.8l-12.2,0.5c-1,0.0 -1.9,-0.1 -2.8,-0.5l-17.9,14.1c-0.0,0.0 -0.1,0.1 -0.2,0.1c-0.2,0.1 -0.5,0.3 -0.8,0.4l-22.3,11.8c-0.0,0.0 -0.1,0.0 -0.1,0.0c-0.2,0.1 -0.4,0.1 -0.6,0.2l-2.1,0.6h90.0z\"/><circle cx=\"123\" cy=\"79\" r=\"10.5\"/>","w-wrist-circles":"<path d=\"M100,69c1.8,0 3.6,0.3 5.2,0.9c0.6,-0.4 1.3,-0.8 2.1,-1c1.8,-0.3 3.7,0.2 4.9,1.6l12.3,14.2l9,-6.9c1.6,-1.2 4.0,-1.0 5.3,0.5c1.3,1.6 1.1,4 -0.3,5.4l-11.3,10.2c-0.0,0.0 -0.1,0.1 -0.2,0.1c-1.6,1.5 -4.1,1.5 -5.8,0.2c-0.2,-0.1 -0.4,-0.3 -0.5,-0.5l-10.4,-10.7c-0.6,5.0 -1.6,11.4 -1.5,17.1c1.1,0.9 1.9,2.3 2.1,3.8l3.4,27.0c0.0,0.1 0.0,0.3 0.0,0.5l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.1,-24.7l-3.8,-20.7l-3.8,20.7l-3.1,24.7c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0.0,-0.1 0.0,-0.3 0.0,-0.5l3.4,-27.0c0.1,-1.5 0.9,-2.9 2.1,-3.8c0.0,-5.6 -0.9,-12.0 -1.5,-17.1l-10.4,10.7c-0.1,0.1 -0.3,0.3 -0.5,0.5c-1.7,1.3 -4.1,1.2 -5.8,-0.2c-0.0,-0.0 -0.1,-0.1 -0.2,-0.1l-11.3,-10.2c-1.5,-1.4 -1.7,-3.7 -0.3,-5.4c1.3,-1.6 3.7,-1.8 5.3,-0.5l9,6.9l12.3,-14.2c1.2,-1.4 3.1,-2.0 4.9,-1.6c0.7,0.1 1.5,0.5 2.1,1c1.6,-0.6 3.4,-0.9 5.2,-0.9zM59.0,90.4c-0.3,0.8 -1.2,1.1 -2.1,0.8l-1.9,-0.8c-0.0,-0.0 -0.1,-0.0 -0.2,-0.1c-0.0,-0.0 -0.1,-0.0 -0.1,-0.1l-1.7,-1.5c-0.0,-0.0 -0.1,-0.1 -0.1,-0.1c-0.0,-0.0 -0.0,-0.1 -0.1,-0.1l-1.3,-2.0c-0.0,-0.0 -0.0,-0.1 -0.1,-0.1c-0.0,-0.0 -0.0,-0.1 -0.0,-0.2l-0.9,-2.5c-0.0,-0.1 -0.0,-0.2 -0.0,-0.3l-0.4,-2.7c-0.0,-0.1 -0.0,-0.2 -0.0,-0.3l0.0,-2.8c0,-0.1 0.0,-0.2 0.0,-0.3l0.6,-2.7c0.0,-0.0 0.0,-0.1 0.0,-0.2c0.0,-0.0 0.0,-0.0 0.0,-0.0l1.1,-2.3c0.0,-0.1 0.1,-0.2 0.2,-0.3l0.3,-0.4l-1.5,-2.1l4.1,-0.3l0.7,-0.5c0.6,-0.4 1.6,-0.3 2.1,0.2l0.2,-0.0l-0.1,0.2c0.4,0.7 0.2,1.6 -0.4,2.1l-0.7,0.5l-1.6,3.7l-0.7,-1.0l-0.7,1.6l-0.5,2.4l-0.0,2.5l0.4,2.4l0.8,2.2l1.1,1.7l1.4,1.2l1.7,0.7c0.8,0.3 1.1,1.2 0.8,2.1zM140.9,90.4c-0.3,-0.8 0.0,-1.7 0.8,-2.1l1.7,-0.7l1.4,-1.2l1.1,-1.7l0.8,-2.2l0.4,-2.4l-0.0,-2.5l-0.5,-2.4l-0.7,-1.6l-0.7,1.0l-1.6,-3.7l-0.7,-0.5c-0.6,-0.4 -0.8,-1.4 -0.4,-2.1l-0.1,-0.2l0.2,0.0c0.5,-0.6 1.4,-0.7 2.1,-0.2l0.7,0.5l4.1,0.3l-1.5,2.1l0.3,0.4c0.0,0.1 0.1,0.2 0.2,0.3l1.1,2.3c0.0,0.0 0.0,0.0 0.0,0.0c0.0,0.0 0.0,0.1 0.0,0.2l0.6,2.7c0.0,0.1 0.0,0.2 0.0,0.3l0.0,2.8c0,0.1 -0.0,0.2 -0.0,0.3l-0.4,2.7c-0.0,0.1 -0.0,0.2 -0.0,0.3l-0.9,2.5c-0.0,0.0 -0.0,0.1 -0.0,0.2c-0.0,0.0 -0.0,0.1 -0.1,0.1l-1.3,2.0c-0.0,0.0 -0.0,0.1 -0.1,0.1c-0.0,0.0 -0.1,0.1 -0.1,0.1l-1.7,1.5c-0.0,0.0 -0.1,0.1 -0.1,0.1c-0.0,0.0 -0.1,0.0 -0.2,0.1l-1.9,0.8c-0.8,0.3 -1.7,-0.0 -2.1,-0.8z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>"};
const IWICV = {"c-adductor-side-lunge":"38 42 126 126","c-biceps-wall-stretch":"18 26 144 144","c-calf-wall-stretch":"39 28 133 133","c-cat-cow":"25 37 144 144","c-childs-pose":"25 65 136 136","c-cross-body-shoulder-stretch":"43 34 138 138","c-doorway-chest-stretch":"35 26 144 144","c-easy-walk":"33 34 137 137","c-glute-stretch-seated":"43 66 106 106","c-hamstring-stretch":"38 52 120 120","c-hip-flexor-stretch":"32 28 133 133","c-lat-stretch":"16 40 160 160","c-neck-side-stretch":"46 42 130 130","c-overhead-side-bend":"28 23 148 148","c-overhead-triceps-stretch":"34 34 137 137","c-pigeon-stretch":"22 16 156 156","c-puppy-pose":"14 47 152 152","c-standing-quad-stretch":"33 34 136 136","c-upper-back-hug":"31 34 138 138","c-wall-pec-stretch":"13 26 144 144","c-wrist-flexor-stretch":"48 34 138 138","w-90-90-hip-switch":"38 68 116 116","w-ankle-rocks":"24 50 124 124","w-band-dislocate":"25 25 150 150","w-band-pull-apart":"32 34 138 138","w-bodyweight-squat":"38 38 123 123","w-cat-cow":"25 43 144 144","w-cossack-squat":"36 45 121 121","w-cross-body-arm-swing":"51 34 138 138","w-dead-hang":"24 20 152 152","w-face-pull-light":"46 34 137 137","w-glute-bridge":"14 46 171 171","w-hip-circles":"31 34 138 138","w-incline-push-up":"22 32 162 162","w-jumping-jacks":"28 23 145 145","w-leg-swing-front":"18 26 146 146","w-leg-swing-side":"32 26 145 145","w-light-curl":"31 34 138 138","w-light-lat-pulldown":"42 28 134 134","w-light-pushdown":"44 28 142 142","w-push-up":"22 58 146 146","w-rowing-machine":"36 26 142 142","w-scapula-pull-up":"24 20 152 152","w-scapula-push-up":"22 48 142 142","w-shoulder-external-rotation":"44 34 138 138","w-torso-twist":"42 34 138 138","w-walking-lunge":"26 34 128 128","w-world-greatest-stretch":"16 32 142 142","w-wrist-circles":"31 34 138 138"};
const IWICN = {"Arm circles":"w-cross-body-arm-swing","Band pull-aparts":"w-band-pull-apart","Scap push-ups":"w-scapula-push-up","Push-ups":"w-push-up","Wrist circles":"w-wrist-circles","Band dislocates":"w-band-dislocate","Shoulder external rotation":"w-shoulder-external-rotation","Incline push-ups":"w-incline-push-up","Cat-cow":"w-cat-cow","Dead hang":"w-dead-hang","Torso twists":"w-torso-twist","Scap pull-ups":"w-scapula-pull-up","Light face pulls":"w-face-pull-light","Light lat pulldown":"w-light-lat-pulldown","Bodyweight squats":"w-bodyweight-squat","Leg swings":"w-leg-swing-front","Hip circles":"w-hip-circles","Walking lunges":"w-walking-lunge","Ankle rocks":"w-ankle-rocks","Glute bridges":"w-glute-bridge","Cossack squats":"w-cossack-squat","World's greatest stretch":"w-world-greatest-stretch","Doorway chest stretch":"c-doorway-chest-stretch","Overhead triceps stretch":"c-overhead-triceps-stretch","Cross-body shoulder stretch":"c-cross-body-shoulder-stretch","Child's pose":"c-childs-pose","Wall pec stretch":"c-wall-pec-stretch","Biceps wall stretch":"c-biceps-wall-stretch","Wrist flexor stretch":"c-wrist-flexor-stretch","Lat stretch":"c-lat-stretch","Puppy pose":"c-puppy-pose","Upper back hug":"c-upper-back-hug","Overhead side bend":"c-overhead-side-bend","Neck side stretch":"c-neck-side-stretch","Hip flexor stretch":"c-hip-flexor-stretch","Hamstring stretch":"c-hamstring-stretch","Quad stretch":"c-standing-quad-stretch","Pigeon stretch":"c-pigeon-stretch","Adductor side lunge":"c-adductor-side-lunge","Calf wall stretch":"c-calf-wall-stretch","Seated glute stretch":"c-glute-stretch-seated"};
const iwIco = k => IWICO[k] ? '<svg viewBox="' + IWICV[k] + '" aria-hidden="true" class="ifig"><g fill="currentColor" fill-rule="evenodd">' + IWICO[k] + "</g></svg>" : "";
const iwFigOf = n => iwIco(IWICN[n]);
// 15.26 (Nit, 21 Dec): each day shows its own header figure, taken from that day's own moves (never the runner)
const IWHDF = { w: { chest: "Push-ups", chestB: "Band dislocates", back: "Dead hang", backB: "Light lat pulldown", legs: "Walking lunges", legsB: "World's greatest stretch" },
  c: { chest: "Doorway chest stretch", chestB: "Wall pec stretch", back: "Lat stretch", backB: "Puppy pose", legs: "Hamstring stretch", legsB: "Pigeon stretch" } };
const iwPhKey = (s, w) => { const k = iwKind(s, w === "w" ? 0 : s.items.length - 1); return k + (/B$/.test(s.dayKey || "") ? "B" : ""); };
const iwHdFig = (w, s) => { s = s || activeSession(); const k = s ? iwPhKey(s, w) : "chest"; return iwIco(IWICN[IWHDF[w][k] || IWHDF[w][k.replace(/B$/, "")]]); };
const iwCoolHd = s => iwHdFig("c", s);
const iwWarmFig = s => iwHdFig("w", s);
// warm-up and cool-down pages: every move has its own figure, in the day colour
function iwPhase(s, w, kind) {
  const P = IWPH[w], L = iwPhList(s, w), done = fixDone(s, w, L.length), n = done.filter(Boolean).length, cool = w === "c";
  let h = '<div class="iw-mc kd-' + (kind || iwKind(s, 0)) + " iw-ph" + (cool ? " cool" : "") + '"><div class="phic">' + (cool ? iwCoolHd(s) : iwWarmFig(s)) + '</div><div class="tx">'
    + '<button class="no" data-a="iwList">' + P.eyebrow + "</button><h2>" + P.title + '</h2><span class="ps">' + (n ? n + " of " + L.length + " done" : P.sub) + "</span></div></div>";
  h += '<div class="iw-pages one" id="iwpages"><section class="iw-page"><div class="iw-list">';
  L.forEach((m, k) => { const f = iwFigOf(m[0]); h += '<div class="iw-row ph' + (f ? " fig" : "") + (done[k] ? " iwd done" : "") + (k ? " sep" : "") + '">' + (f ? '<span class="pf">' + f + "</span>" : '<span class="no">' + (k + 1) + "</span>")
    + '<span class="m"><b>' + esc(m[0]) + "</b><span>" + esc(m[1]) + '</span></span><button class="ck" data-a="fix" data-k="' + w + k + '" aria-label="' + (done[k] ? "Done" : "Mark done") + '"><span>' + IWI.check + "</span></button></div>"; });
  h += "</div></section></div>";
  return h;
}
{ const _il2 = ACT.iwList; ACT.iwList = function () { const r = _il2.apply(this, arguments); const rows = $$("#sheet .iw-lr"); const last = rows[rows.length - 1]; if (last) { const t = last.querySelector(".iw-lt.w"); if (t) t.innerHTML = iwCoolHd(); } return r; }; }

// ----- sample data in every chip until 2 real workouts exist -----
function iwLastOf(exId) { const { H, demo } = iwHistAll(exId), P = H.filter(x => !x.today); return { L: P[P.length - 1] || null, demo }; }
const IWSAMP = "";   // 15.22: sample data looks real, so it carries no label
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
{ const _rp13 = renderPage; renderPage = function () {
  const r = _rp13.apply(this, arguments);
  if (PAGE && PAGE.kind === "iwrec") { const pg = $("#page"), y = pg.scrollTop; pg.innerHTML = vIwRec(); pg.dataset.c = ""; if (arguments[0]) pg.scrollTop = y; }
  return r; }; }

// ----- Plates: a real bar with real plates, and what you loaded last time -----

// ----- Superset: pair with any exercise, not only the ones in today's plan -----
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

// =====================================================================================
// 15.14 (Nit, 18 Dec 17:03): bare Apple-style figures with no box, a real barbell with round plates
// in perspective, and a new History page built like the Exercises page
// =====================================================================================
// the warm-up row on the day page and in the exercise list shows the day's first warm-up move
const iwWarmHd = kind => iwWarmFig();
{ const _il3 = ACT.iwList; ACT.iwList = function () { const r = _il3.apply(this, arguments); const s = activeSession(), rows = $$("#sheet .iw-lr"); if (s && rows[0]) { const t = rows[0].querySelector(".iw-lt.w"); if (t) { t.innerHTML = iwWarmHd(iwKind(s, 0)); t.style.color = IWC[iwKind(s, 0)][0]; } }
  const lt = rows.length > 1 && s ? rows[rows.length - 1].querySelector(".iw-lt.w") : null; if (lt) lt.style.color = IWC[iwKind(s, s.items.length - 1)][0];
  return r; }; }

// ----- History: built like the Exercises page. D W M 6M Y, a big glowing graph, an Average that
// glows in, and the workouts below. Day colour from a workout, teal from the Exercises page. -----
const iwHxKey = (exId, k) => "n4h_" + exId + "__" + (k || "t");
{ const _vp4 = vPage4; vPage4 = function (k) { if (typeof k === "string" && k.startsWith("n4h_")) iwN4Build(k); return _vp4.apply(this, arguments); }; }
ACT.iwHist = el => { const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i]; closeSheet(); haptic(); openPage({ kind: iwHxKey(it.ex, iwKind(s, i)) }); };
ACT.n4exd = el => { const nm = el.dataset.x, e = allExercises().find(x => x.n === nm) || EXERCISES.find(x => x.n.toLowerCase() === String(nm).toLowerCase()); if (!e) return; haptic(); openPage({ kind: iwHxKey(e.id, iwHxFrom(el)) }); };
// 15.40 (Nit, 24 Dec): the page keeps the colour you came from: Sets purple, a muscle page's rose, one workout's own colour, else teal
const IWFROM = { s: ["#D08FE6", "#C06ADA", "#3E1D49"], m: ["#F28AB2", "#EA5E96", "#4B1A2F"] };
function iwHxFrom(el) { const k = (PAGE && PAGE.kind) || ""; return el.dataset.k || (k === "n4sets" ? "s" : /^n4(m_|lats|sdelts)/.test(k) ? "m" : null); }

// =====================================================================================
// 15.15 (Nit, 19 Dec 06:43 and 06:48): Strength opens and closes smoothly, every graph curves like
// Scale weight with an Average button, the delete card is glass, drop sets line up, new ticks,
// a clean History, a visual Last Time, no Goal, no rest timer, Apple Notes, a calmer number pad,
// cleaner Records and Plates, and Plates on every lift you load with plates.
// =====================================================================================
const IWEZ = t => 1 - Math.pow(1 - t, 4);
const iwE1v = z => typeof brainSetE1 === "function" ? brainSetE1(z).show : iwE1(z.kg || 0, z.reps || 0);   // 15.32: reps you had left count (T13)
const iwHalf = v => fmtKg(Math.round(v * 2) / 2);

// ----- the rest timer is gone everywhere -----
function startRest() { REST = null; try { localStorage.removeItem("nitfit:rest"); } catch (_) {} }
try { localStorage.removeItem("nitfit:rest"); } catch (_) {}
try { if (REST) stopRest(); } catch (_) {}
{ const j = IWSET.findIndex(r => r[0] === "restOn"); if (j >= 0) IWSET.splice(j, 1); }

// ----- chips: no Goal, no Notes (Notes live on the number pad), no Rest; Plates on every plate lift -----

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
  const from = new Date(); from.setDate(from.getDate() - 92); const f = iwISO(from), T0 = iwISO(new Date()); H = H.filter(x => x.d <= T0); const recent = H.filter(x => x.d >= f);
  H = recent.length >= 2 ? recent : H.slice(-12);
  // 15.26 (Nit): the graph always covers the last 90 days. While his own log is shorter than that, the weeks
  // before his first workout of this exercise are filled from the sample history, so the shape reads over 3 months.
  if (H.length && H[0].d > iwISO(new Date(from.getTime() + 21 * 864e5))) { const f0 = H[0].d; H = iwLong(it.ex).filter(x => x.d >= f && x.d < f0).concat(H); }
  if (H.length < 2) { H = iwSample(s, it, ex); demo = true; }
  const best = x => x.sets.reduce((a, b) => (bw ? b.reps > a.reps : iwE1v(b) > iwE1v(a)) ? b : a);
  const B = H.map(best), V = B.map(b => bw ? b.reps : Math.round(iwE1v(b) * 10) / 10), U = bw ? "reps" : "kg";
  const DT = H.map(x => iwDT(x.d).toLocaleDateString("en-US", { month: "short", day: "numeric" }));
  const AV = V.map((v, k) => { const w = V.slice(Math.max(0, k - 3), k + 1); return w.reduce((a, b) => a + b) / w.length; });
  const mean = V.reduce((a, b) => a + b) / V.length, pr = Math.max(...V), fm = v => bw ? String(Math.round(v)) : iwHalf(v);
  IWSTR = { V, AV, DT, B, U, bw, f: fm, pr, mean, C };
  const n = V.length, last = n - 1, open = iwStrOpen();
  return '<div class="iw-card iw-str s15' + (open ? "" : " cl") + (IWSTRAV ? " av" : "") + '" style="--sc:' + C[0] + '"><div class="st-hd"><div class="st-ht"><span class="ct">Strength' + "" + '</span><span class="cs">' + (bw ? "Most reps each workout" : "Estimated max each workout") + ", last 3 months</span></div>"
    + '<button class="st-tg" data-a="iwStrTg" aria-expanded="' + open + '" aria-label="Show or hide the graph"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 9.5l5.5 5.5 5.5-5.5"/></svg></button></div>'
    + '<div class="st-bd"><div class="st-in"><div class="sc3"><div><span><i></i><em id="s3l">Last time</em></span><b class="pk" id="s3a">' + fm(V[last]) + "<small>" + U + '</small></b></div>'
    + '<div><span><i class="g"></i>Average</span><b id="s3b">' + fm(mean) + "<small>" + U + "</small></b></div>"
    + '<div><span><i class="y"></i>PR</span><b id="s3c">' + fm(pr) + "<small>" + U + "</small></b></div></div>"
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
  const ex = getEx(exId) || { n: exId }, bw = ex.eq === "bw", unit = bw ? "reps" : "kg", C = k ? IWFROM[k] || IWC[k] : IWTEAL, { H, demo } = iwHistAll(exId), T = iwISO(new Date());
  const hist = H.map(x => ({ d: x.d, sets: x.sets.map(z => ({ kg: z.kg || 0, reps: z.reps || 0 })) })).filter(x => x.d <= T && x.sets.length);
  const page = N4P.n4ex.h.replace('class="n4-pg n4-glow n4-k-ex"', 'class="n4-pg n4-glow n4-hx3" style="--c:' + C[0] + ";--c2:" + C[1] + '"').replace(/<h1>[^<]*<\/h1>/, "<h1>" + esc(ex.n) + "</h1>");
  const RK = ["D", "W", "M", "6M", "Y"];
  if (!hist.length) { const e = { kind: "bars", line: true, label: bw ? "Most reps" : "Estimated max", value: "0", bars: [0], max: 10, ticks: [0, 5, 10], bw: .6, empty: "No workouts yet" };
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
    + '<div style="height:calc(var(--sab) + 30px)"></div>';
  const step = bw ? 1 : 2.5;
  const nice = (lo, hi) => { const pad = Math.max(step, (hi - lo) * .3); let a = Math.floor((lo - pad) / step) * step, b = Math.ceil((hi + pad) / step) * step; if (a < 0) a = 0; if (b - a < 2 * step) b = a + 2 * step; if (((b - a) / step) % 2) b += step; return [a, b]; };
  const lineOf = (vals, extra) => {
    const got = vals.filter(v => v), av = []; let seen = [];
    vals.forEach(v => { if (v) { seen.push(v); if (seen.length > 4) seen.shift(); } av.push(v ? seen.reduce((a, b) => a + b) / seen.length : 0); });
    const all = got.concat(av.filter(v => v)), [lo, hi] = got.length ? nice(Math.min(...all), Math.max(...all)) : [0, 10];
    return Object.assign({ kind: "bars", line: true, nodots: got.length >= 5, label: bw ? "Most reps" : "Estimated max", value: got.length ? fv(Math.max(...got)) : "0", fv, bars: vals, av, min: lo, max: hi, ticks: [lo, (lo + hi) / 2, hi], bw: .6,
      avg: got.length > 1 ? { v: 0, label: "Average", text: "" } : undefined, empty: got.length ? undefined : "No workouts in this time" }, extra);
  };
  const slot = (days, xl, vl) => { const vals = days.map(g => { let v = 0; g.forEach(d => { if (by[d]) v = Math.max(v, ev(by[d])); }); return Math.round(v * 10) / 10; });
    const list = hist.filter(x => x.d >= days[0][0] && x.d <= days[days.length - 1][days[days.length - 1].length - 1]);
    // 15.37: the date shown while a finger glides is the day of that point's best workout
    const tips = days.map((g, i) => { let t = "", v = 0; g.forEach(d => { if (by[d] && ev(by[d]) > v) { v = ev(by[d]); t = d; } }); return t ? fmtD(t) : ""; });
    return lineOf(vals, { xl, vl, tips, _list: list }); };
  const day = d => [d], wk0 = n4mon0(T), R = {};
  const last = hist[hist.length - 1], ls = last.sets;
  R.D = lineOf(ls.map(z => bw ? z.reps : Math.round(iwE1v(z) * 10) / 10), { nodots: false, tips: ls.map((z, i) => "Set " + (i + 1) + " · " + setTxt(z)), label: last.d === T ? "Today" : fmtD(last.d), xl: ls.map((z, i) => ({ x: (i + .5) / ls.length, t: "Set " + (i + 1), c: 1 })), vl: [], avg: undefined, _list: [last] });
  const wd = [...Array(7)].map((_, i) => n4add(wk0, i)), wdn = wd.map(d => N4WD[n4dt(d).getDay()].slice(0, 3));
  R.W = slot(wd.map(day), wd.map((d, i) => ({ x: i / 7, t: wdn[i], on: d === T })), [...Array(8)].map((_, i) => i / 7));
  R.W._list = hist.filter(x => x.d >= n4add(T, -6));   // 15.37: the graph is the last 7 days (block below), so its list is too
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

// ----- Plates: one clean picture, the plates for each side as round plates, the bar, Last time -----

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
  Object.assign(R.D, { tips: ls.map((z, i) => "Set " + (i + 1) + " · " + (bw ? z.reps + " reps" : n4fmt(z.kg || 0) + " kg × " + z.reps)), bars: dv, av: iwCentre(dv), min: dlo, max: dhi, ticks: [dlo, (dlo + dhi) / 2, dhi], nodots: false, label: full.d === T ? "Today" : fmtD(full.d), value: fv(Math.max(...dv)),
    xl: ls.map((z, i) => ({ x: (i + .5) / ls.length, t: "Set " + (i + 1), c: 1 })) });
  // W: the last 7 days, today at the right
  const by = {}; hist.forEach(x => { by[x.d] = x; });
  const wd = [...Array(7)].map((_, i) => n4add(T, i - 6)), wv = wd.map(d => by[d] ? Math.round(ev(by[d]) * 10) / 10 : 0), got = wv.filter(v => v);
  if (got.length) { let [lo, hi] = nice(Math.min(...got), Math.max(...got)); const idx = [], vals = []; wv.forEach((v, i) => { if (v) { idx.push(i); vals.push(v); } }); const c = iwCentre(vals), av = wv.map(() => 0); idx.forEach((i, j) => { av[i] = c[j]; });
    // 15.37: one workout of this exercise in the week: its Average is that one with the 3 before it, so the button always works
    if (got.length === 1) { const L = hist.filter(x => x.d < wd[0]).slice(-3).map(ev).concat(got); av[idx[0]] = Math.round(L.reduce((a, b) => a + b) / L.length * 10) / 10; [lo, hi] = nice(Math.min(got[0], av[idx[0]]), Math.max(got[0], av[idx[0]])); }
    Object.assign(R.W, { tips: wd.map(fmtD), bars: wv, av, min: lo, max: hi, ticks: [lo, (lo + hi) / 2, hi], nodots: false, value: fv(Math.max(...got)), empty: undefined, avg: { v: 0, label: "Average", text: "" },
      xl: wd.map((d, i) => ({ x: i / 7, t: N4WD[n4dt(d).getDay()].slice(0, 3), on: d === T })), vl: [...Array(8)].map((_, i) => i / 7) }); }
  else Object.assign(R.W, { bars: wv, av: wv, avg: undefined, empty: "No workouts in the last 7 days" });
  // M: a real month calendar under the graph, workout days filled in
  const cal = iwHxCal(hist, T);
  P.i.below.M = cal + P.i.below.M;
}; }

// ----- Plates: what goes on each side, and one plain line that adds it up -----

// ===== 15.17 (Nit, 19 Dec 09:10): Records drawn again from nothing. No tiles and no line graph this time:

// ===== 15.18 (Nit, 19 Dec 16:18): Daily-app date cards instead of the month grid, Last Time without the
// number boxes, Records without the repeat lines and a new New bests track, new icons on the + sheet.
// an Apple Calendar style date tile: red weekday, big day number
function iwDTile(d) { const t = iwDT(d); return '<span class="dt-t"><i>' + N4WD[t.getDay()].slice(0, 3).toUpperCase() + "</i><b>" + t.getDate() + "</b></span>"; }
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
    h = '<div class="lt9-hd">' + iwDTile(L.d) + '<div class="lt9-ht"><b>' + N4WD[iwDT(L.d).getDay()] + "</b><span>" + iwAgo(L.d).replace(/^./, c => c.toUpperCase()) + "</span></div>" + "</div>";
    const cmp = "";
    h += '<div class="lt9-top" style="--c1:' + C[0] + ";--c2:" + C[1] + '"><span class="lt9-l">Top set</span><b class="lt9-v">' + (bw ? t.reps + "<small>R</small>" : fmtKg(t.kg || 0) + "<small>kg</small><u>×</u>" + t.reps + "<small>R</small>") + "</b>" + cmp + "</div>";
    // every set, one row each; today's set shows under it once you log it
    h += '<div class="lt9-g">' + L.sets.map((z, k) => { const n = now[k]; let td = "";
      if (n) { const up = bw ? n.reps - z.reps : ((n.kg || 0) - (z.kg || 0)) || ((n.reps || 0) - (z.reps || 0)) / 100;
        td = '<span class="lt9-td ' + (up > 0 ? "up" : up < 0 ? "dn" : "eq") + '">Today ' + iwSR(n, bw) + "</span>"; }
      return '<div class="lt9-r"><span class="lt9-n">Set ' + (k + 1) + '</span><span class="lt9-rv"><b>' + iwSR(z, bw) + "</b>" + td + "</span>"
        + (z.rir != null ? '<span class="rir ' + iwRirC(z.rir) + '">' + iwRir(z.rir) + "</span>" : '<span class="lt9-nr"></span>') + "</div>"; }).join("") + "</div>";
    h += '<div class="lt9-g lt9-s"><div class="lt9-r"><span class="lt9-n">Total reps</span><span class="lt9-rv"><b>' + tot + "R</b></span></div>"
      + (bw ? "" : '<div class="lt9-r"><span class="lt9-n">Total weight</span><span class="lt9-rv"><b>' + iwNum(L.sets.reduce((a, z) => a + (z.kg || 0) * (z.reps || 0), 0)) + " kg</b></span></div>") + "</div>";
  }
  openSheet("Last Time", iwNmS(ex.n || "", 30), '<div class="iw-sheet iw8 lt9">' + h + "</div>", { ios: true, name: "iwlast" });
};
const IWI19 = {
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5.5M6 11l6-6 6 6"/></svg>',
  dn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v13.5M6 13l6 6 6-6"/></svg>'
};

// ----- Records, drawn again from nothing, in the style of the Dashboard cards -----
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
  // 15.26: warm-up and cool-down show their real progress (moves ticked) like an exercise shows its sets
  const ph = inEx ? null : ci >= n ? "c" : "w", PL = ph ? iwPhList(s, ph) : null, pd = ph ? fixDone(s, ph, PL.length).filter(Boolean).length : 0;
  const C = IWC[inEx ? iwKind(s, ci) : iwKind(s, ph === "c" ? n - 1 : 0)] || IWTEAL, p = tot ? done / tot : ph ? pd / PL.length : 0, L = 2 * Math.PI * 20;
  const name = inEx ? iwNmS(ex.n || "", 17) : ph === "c" ? "Cool-down" : "Warm-up", sub = inEx ? "Set " + Math.min(tot, done + 1) + " of " + tot : "Move " + Math.min(PL.length, pd + 1) + " of " + PL.length;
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

// on a computer with ?dev, the F key folds and unfolds the tab bar, to check the mini player without a finger
document.addEventListener("keydown", e => { if (e.key !== "f" || !/dev/.test(location.search) || (e.target.closest && e.target.closest("input,textarea"))) return; setFold(!document.body.classList.contains("tsmall")); });

// ===== 15.20 (Nit, 20 Dec 06:03 + 06:04): a smaller mini player that reopens where you left off, Records made
// simple with bars you slide across, back swipe on Records, History stacked like iPhone notifications, a
// resume button that always resumes, Apple Notes buttons, and NitFit never stops your music =====

// ----- music: the chime mixes with your music and only wakes up around a rest timer -----
(() => { try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; } catch (_) {}
  const need = () => !!(REST && (!REST.rang || Date.now() - REST.end < 3000));
  // a tap while a rest timer runs makes sure the chime can play (a tap is allowed to start sound)
  const wake = () => { try { if (AC && AC.state === "suspended" && need()) AC.resume(); } catch (_) {} };
  document.addEventListener("touchend", wake, { passive: true }); document.addEventListener("click", wake);
  // no rest timer: the sound part sleeps, so the phone never sees NitFit as something playing
  setInterval(() => { try { if (AC && AC.state === "running" && !need()) AC.suspend(); } catch (_) {} }, 2500);
  { const _b20 = beep; beep = function () { try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; if (AC && AC.state === "suspended") AC.resume(); } catch (_) {} return _b20.apply(this, arguments); }; }
})();

// ----- the pause card: the round arrow resumes the workout, every time (it never pauses again) -----
let IWPZR = 0;
ACT.iwPzResume = () => {
  const s = activeSession(); if (!s) return; const t = Date.now(); if (t - IWPZR < 700) return; IWPZR = t;
  iwResume(s); closeSheet(); haptic(); if (PAGE) renderPage(true); else paintMini();
};
{ const _ps20 = iwPauseSheet; iwPauseSheet = function () { const r = _ps20.apply(this, arguments);
  const b = document.querySelector("#sheet .pz-go"); if (b) { b.dataset.a = "iwPzResume"; b.setAttribute("aria-label", "Resume workout"); } return r; }; }

// ----- the mini player opens the exact exercise you left, and remembers it even after the app closes -----
let IWLS = null;
const iwLogiKey = s => "nitfit:logi:" + s.id;
{ const _pl20 = pickLogi; pickLogi = function (s) {
  if (!s) return _pl20.apply(this, arguments);
  if (LOGI != null && IWLS != null && IWLS !== s.id) LOGI = null;
  if (LOGI == null) { try { const v = localStorage.getItem(iwLogiKey(s)); if (v != null && +v >= -1 && +v <= s.items.length) LOGI = +v; } catch (_) {} }
  const r = _pl20.call(this, s); IWLS = s.id;
  try { if (localStorage.getItem(iwLogiKey(s)) !== String(r)) localStorage.setItem(iwLogiKey(s), String(r)); } catch (_) {}
  return r; }; }

// ----- Records: dead simple. Your record, big. One row of thin bars you slide across. A plain list. -----
const R20D = {};
// the soft glow sits right behind the picked bar
function iwR20Glow(ch, k) { const I = ch.querySelectorAll(".r20-bp i"), b = I[k], g = ch.querySelector(".r20-gl"); if (!b || !g) return;
  g.style.setProperty("--x", (b.offsetLeft + b.offsetWidth / 2) + "px"); g.classList.add("on"); }
function iwR20Pick(ch, k) {
  const D = R20D[ch.dataset.id]; if (!D) return; const I = [...ch.querySelectorAll(".r20-bp i")]; k = Math.max(0, Math.min(I.length - 1, k));
  if (ch.__k === k) return; ch.__k = k;
  I.forEach((x, j) => x.classList.toggle("on", j === k)); iwR20Glow(ch, k);
  const card = ch.closest(".r20-c"), p = D.pts[k];
  const v = card.querySelector(".r20-v"), s = card.querySelector(".r20-s"), kk = card.querySelector(".r20-k");
  if (v) v.innerHTML = p.big; if (s) s.textContent = p.s; if (kk && p.k) kk.textContent = p.k;
  card.classList.toggle("isrec", k === D.rec); haptic();
}
(() => { let on = null;
  const at = (ch, x) => { const r = ch.querySelector(".r20-bp").getBoundingClientRect(); return Math.floor((x - r.left) / r.width * ch.querySelectorAll(".r20-bp i").length); };
  document.addEventListener("pointerdown", e => { const ch = e.target.closest && e.target.closest(".r20-ch"); if (!ch) return; on = ch; ch.__x0 = e.clientX; ch.__y0 = e.clientY; ch.__sc = false; iwR20Pick(ch, at(ch, e.clientX)); });
  document.addEventListener("pointermove", e => { if (!on) return; if (e.pointerType === "touch" && !on.__sc && Math.abs(e.clientY - on.__y0) > 12 && Math.abs(e.clientY - on.__y0) > Math.abs(e.clientX - on.__x0)) { on = null; return; }
    on.__sc = true; iwR20Pick(on, at(on, e.clientX)); });
  const up = () => { on = null; }; document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
  // a finger sliding sideways on the bars moves the pick, it does not scroll or swipe back
  document.addEventListener("touchmove", e => { if (!on || !e.touches[0]) return; const dx = Math.abs(e.touches[0].clientX - on.__x0), dy = Math.abs(e.touches[0].clientY - on.__y0);
    if (dx > dy && e.cancelable) { e.preventDefault(); iwR20Pick(on, at(on, e.touches[0].clientX)); } }, { passive: false });
})();

// ----- History: workouts stack per month like iPhone notifications. Tap a stack and it opens into the
// full list; Show less folds it back. Scrolling, cards that reach the bottom tuck under each other. -----
let IWNS = {}, IWNSK = "";
const nsH = (n, open) => open ? n * 74 + (n - 1) * 10 : 74 + 11 * Math.min(n - 1, 2);
const IWNSCH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 9.5l5.5 5.5 5.5-5.5"/></svg>';
function iwNSPrep(pg) {
  if (IWNSK !== PAGE.kind) { IWNS = {}; IWNSK = PAGE.kind; }
  pg.querySelectorAll("h3.dc-mh").forEach(hd => {
    if (hd.parentNode.classList.contains("ns-g")) return;
    const l = hd.nextElementSibling; if (!l || !l.classList.contains("dc-l")) return;
    const g = document.createElement("div"); g.className = "ns-g"; hd.parentNode.insertBefore(g, hd); g.appendChild(hd); g.appendChild(l);
    const C = [...l.querySelectorAll(".dc-c")], n = C.length, mk = (hd.querySelector("b") || hd).textContent; g.dataset.m = mk; g.dataset.n = String(n);
    C.forEach((c, k) => c.style.setProperty("--k", String(k)));
    if (n > 1) hd.insertAdjacentHTML("beforeend", '<button class="ns-less" data-a="nsLess">' + IWNSCH + "Show less</button>");
    const open = n <= 1 || !!IWNS[mk]; g.classList.toggle("cl", !open); l.style.height = nsH(n, open) + "px";
  });
}
function nsToggle(g, open) {
  const l = g.querySelector(".dc-l"), n = +g.dataset.n; if (n < 2) return; IWNS[g.dataset.m] = open;
  g.querySelectorAll(".dc-c").forEach(c => { c.style.transform = ""; c.style.opacity = ""; c.style.zIndex = ""; c.style.removeProperty("--tk"); c.__on = 0; });
  l.style.transform = ""; l.style.opacity = ""; l.__on = 0;
  g.classList.add("anim"); void g.offsetWidth; g.classList.toggle("cl", !open); l.style.height = nsH(n, open) + "px"; haptic();
  const t0 = Date.now(), run = () => { iwStack(); if (Date.now() - t0 < 560) requestAnimationFrame(run); }; requestAnimationFrame(run);
  clearTimeout(g.__t); g.__t = setTimeout(() => { g.classList.remove("anim"); iwStack(); }, 560);
}
document.addEventListener("click", e => { const l = e.target.closest && e.target.closest(".ns-g.cl .dc-l"); if (l) nsToggle(l.closest(".ns-g"), true); });
ACT.nsLess = el => { const g = el.closest(".ns-g"); if (g) nsToggle(g, false); };
function iwStack() {
  // 15.24: the cards that reach the bottom now stick there with CSS (position: sticky), which the iPhone moves
  // in step with your finger. Before, the script moved them a frame late, so scrolling up made them shake.
  // The script only adds the small peek, the narrowing and the fades, which a late frame cannot make jump.
  const pg = $("#page"); if (!pg || !PAGE || !String(PAGE.kind || "").startsWith("n4h_")) return;
  iwNSPrep(pg);
  const cs = getComputedStyle(document.documentElement), sab = parseFloat(cs.getPropertyValue("--sab")) || 0, sat = parseFloat(cs.getPropertyValue("--sat")) || 0;
  const gap = Math.max(sab, 14) + 52; pg.style.setProperty("--nsb", gap + "px");
  const B = pg.getBoundingClientRect().bottom - gap, top0 = pg.getBoundingClientRect().top, st = pg.scrollTop, P = 84, H = 74; let z = 600;
  const T = top0 + sat + 6;
  const fadeTop = (u, y, h) => { const tp = T - y; if (tp > 0) { u.style.opacity = Math.max(0, 1 - tp / h).toFixed(2); u.__on = 1; return true; } return false; };
  pg.querySelectorAll(".ns-g").forEach(g => {
    const cl = g.classList.contains("cl"), anim = g.classList.contains("anim"), l = g.querySelector(".dc-l");
    const ly = iwOffTop(l, pg) - st + top0;
    if (cl) { l.style.zIndex = String(z--); if (anim) return; l.style.transform = ""; if (!fadeTop(l, ly, l.offsetHeight) && l.__on) { l.style.opacity = ""; l.__on = 0; } }
    else [...l.querySelectorAll(".dc-c")].forEach((u, k) => { u.style.zIndex = String(z--); if (anim) return;
      const y = ly + k * P, o = y + H - B;   // where the card would be if it did not stick
      if (o <= 0) { if (fadeTop(u, y, H)) { u.style.transform = ""; u.style.removeProperty("--tk"); return; }
        if (u.__on) { u.style.transform = ""; u.style.opacity = ""; u.style.removeProperty("--tk"); u.__on = 0; } return; }
      const a = Math.min(o / P, 1), b = Math.max(0, Math.min((o - P) / P, 1)), c = Math.max(0, Math.min((o - 2 * P) / (P * .6), 1));
      u.style.transform = "translateY(" + (22 * a + 16 * b).toFixed(1) + "px) scale(" + (1 - .045 * a - .045 * b).toFixed(3) + ")";
      u.style.opacity = c ? (1 - c).toFixed(2) : ""; u.style.setProperty("--tk", a.toFixed(2)); u.__on = 1; });
    const hd = g.querySelector(".dc-mh"); if (hd) { const r = hd.getBoundingClientRect(), op = Math.max(0, Math.min(1, (B - 30 - r.bottom) / 30)); hd.style.opacity = op < 1 ? op.toFixed(2) : ""; }
  });
}

// ----- Notes: the buttons sit like Apple Notes: back on the left; undo, then share and more together, then the yellow tick -----
const IWNT = {
  undo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14.5L4.5 10 9 5.5"/><path d="M4.5 10h9.2a5.8 5.8 0 0 1 0 11.6H10"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14.5V3.2M8 7l4-4 4 4"/><path d="M8.5 10H7a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V12a2 2 0 0 0-2-2h-1.5"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5.5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="18.5" cy="12" r="1.9"/></svg>'
};
let IWNTH = [];
{ const _kn20 = ACT.kpNote; ACT.kpNote = function () { const r = _kn20.apply(this, arguments);
  const bar = document.querySelector("#sheet .nt19-bar"), t = $("#noteIn"); if (!bar) return r;
  const ok = bar.querySelector(".nt19-ok"), bk = bar.querySelector(".nt19-bk");
  bar.innerHTML = ""; bar.appendChild(bk);
  bar.insertAdjacentHTML("beforeend", '<span class="nt20-sp"></span><button class="nt20-b" data-a="ntUndo" aria-label="Undo">' + IWNT.undo + '</button><span class="nt20-p"><button data-a="ntShare" aria-label="Share">' + IWNT.share + '</button><button data-a="ntMore" aria-label="More">' + IWNT.more + "</button></span>");
  bar.appendChild(ok);
  IWNTH = []; if (t) { let last = t.value, tm = 0; const und = bar.querySelector(".nt20-b"); und.classList.add("off");
    // one undo step per burst of typing, like Apple Notes, not one per letter
    t.addEventListener("input", () => { const now = Date.now(); if (now - tm > 700 && IWNTH[IWNTH.length - 1] !== last) { IWNTH.push(last); if (IWNTH.length > 60) IWNTH.shift(); }
      tm = now; last = t.value; und.classList.toggle("off", !IWNTH.length); });
    t.__nt20 = v => { last = v; und.classList.toggle("off", !IWNTH.length); }; }
  return r; }; }
ACT.ntUndo = () => { const t = $("#noteIn"); if (!t || !IWNTH.length) return; const v = IWNTH.pop(); t.value = v; if (t.__nt20) t.__nt20(v); haptic(); try { t.focus({ preventScroll: true }); } catch (_) {} };
ACT.ntShare = async () => { const t = $("#noteIn"), tx = ((document.querySelector("#sheet .nt15-h") || {}).textContent || "") + (t && t.value ? "\n" + t.value : "");
  try { if (navigator.share) await navigator.share({ text: tx }); else if (navigator.clipboard) { await navigator.clipboard.writeText(tx); toast("Note copied"); } } catch (_) {} };
ACT.ntMore = el => {
  let m = document.getElementById("nt20m"); if (m) { m.remove(); return; }
  m = document.createElement("div"); m.id = "nt20m"; m.className = "nt20-m";
  m.innerHTML = '<button data-a="ntCopy">Copy note</button><button class="red" data-a="ntClear">Clear note</button>';
  const sh = $("#sheet"), r = el.getBoundingClientRect(), R = sh.getBoundingClientRect(); sh.appendChild(m);
  m.style.top = (r.bottom - R.top + 8) + "px"; m.style.right = Math.max(10, R.right - r.right - 40) + "px"; haptic();
};
document.addEventListener("pointerdown", e => { const m = document.getElementById("nt20m"); if (m && !e.target.closest("#nt20m,[data-a=\"ntMore\"]")) m.remove(); }, true);
ACT.ntCopy = async () => { const t = $("#noteIn"), m = document.getElementById("nt20m"); if (m) m.remove(); try { await navigator.clipboard.writeText(t ? t.value : ""); toast("Note copied"); } catch (_) {} };
ACT.ntClear = () => { const t = $("#noteIn"), m = document.getElementById("nt20m"); if (m) m.remove(); if (!t || !t.value) return;
  IWNTH.push(t.value); t.value = ""; if (t.__nt20) t.__nt20(""); haptic(); try { t.focus({ preventScroll: true }); } catch (_) {} };
{ const _rp20 = renderPage; renderPage = function () { const r = _rp20.apply(this, arguments);
  if (PAGE && PAGE.kind === "iwrec") requestAnimationFrame(() => document.querySelectorAll("#page .r20-ch").forEach(ch => { const g = ch.querySelector(".r20-gl"); ch.__k = +g.dataset.k; iwR20Glow(ch, +g.dataset.k); }));
  return r; }; }

// ===== 15.21 (Nit, 20 Dec 08:02): Apple's workout bar, a black and white pause screen, every icon in
// Apple's SF Symbols style, Records with only your PR, PR in place of Best, the dashboard's days picked
// one card at a time, its own icon for Warm-up and Cool-down in the mini player =====

// ----- SF Symbols style icons, drawn to Apple's own shapes at the regular weight -----
const sfS = (d, w) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 1.9) + '" stroke-linecap="round" stroke-linejoin="round">' + d + "</svg>";
const sfF = d => '<svg viewBox="0 0 24 24" fill="currentColor">' + d + "</svg>";
const SF = {
  pause: sfF('<rect x="6.2" y="4.6" width="4.1" height="14.8" rx="1.3"/><rect x="13.7" y="4.6" width="4.1" height="14.8" rx="1.3"/>'),
  play: sfF('<path d="M7.6 5.4v13.2c0 1 1.1 1.6 1.9 1.1l10.1-6.6c.8-.5.8-1.7 0-2.2L9.5 4.3c-.8-.5-1.9.1-1.9 1.1z"/>'),
  skip: sfF('<path d="M4.6 6.3v11.4c0 .9 1 1.4 1.7.9l8.2-5.7c.6-.4.6-1.4 0-1.8L6.3 5.4c-.7-.5-1.7 0-1.7.9z"/><rect x="16.4" y="5.3" width="3" height="13.4" rx="1.2"/>'),
  x: sfS('<path d="M6.3 6.3l11.4 11.4M17.7 6.3L6.3 17.7"/>', 2),
  plus: sfS('<path d="M12 4.8v14.4M4.8 12h14.4"/>', 2),
  check: sfS('<path d="M5 12.6l4.4 4.4L19 7.2"/>', 2.3),
  info: sfS('<circle cx="12" cy="12" r="9"/><path d="M10.4 10.8H12v5.6M10.2 16.4h3.6"/>', 1.8).replace("</svg>", '<circle cx="11.9" cy="7.7" r="1.2" fill="currentColor" stroke="none"/></svg>'),
  hist: sfS('<path d="M4.1 12a7.9 7.9 0 1 0 2.3-5.6"/><path d="M6.5 3.4v3.2h3.2"/><path d="M12 7.9v4.4l3 1.9"/>', 1.85),
  note: sfS('<path d="M11.2 4.6H7.1a2.6 2.6 0 0 0-2.6 2.6v9.7a2.6 2.6 0 0 0 2.6 2.6h9.7a2.6 2.6 0 0 0 2.6-2.6v-4.1"/><path d="M17.3 4.1a1.7 1.7 0 0 1 2.5 2.5l-7.7 7.7-3.3.8.8-3.3z"/>', 1.8),
  cal: sfS('<rect x="3.7" y="4.9" width="16.6" height="15.2" rx="3"/><path d="M3.7 9.6h16.6M8 3.2v3.2M16 3.2v3.2"/>', 1.8).replace("</svg>", '<g fill="currentColor" stroke="none"><circle cx="8.2" cy="13.2" r="1"/><circle cx="12" cy="13.2" r="1"/><circle cx="15.8" cy="13.2" r="1"/><circle cx="8.2" cy="16.6" r="1"/><circle cx="12" cy="16.6" r="1"/></g></svg>'),
  swap: sfS('<path d="M4.9 11.2a7.2 7.2 0 0 1 12.5-4.4"/><path d="M19.1 12.8a7.2 7.2 0 0 1-12.5 4.4"/>', 1.85).replace("</svg>", '<g fill="currentColor"><path d="M19.4 4.4v4.6h-4.6z"/><path d="M4.6 19.6V15h4.6z"/></g></svg>'),
  trophy: sfS('<path d="M7.6 4h8.8v5.4a4.4 4.4 0 0 1-8.8 0z"/><path d="M7.6 5.9H5.2v1.3a3.3 3.3 0 0 0 3 3.3M16.4 5.9h2.4v1.3a3.3 3.3 0 0 1-3 3.3"/><path d="M12 13.8v3.4M8.7 20.2h6.6M9.6 17.2h4.8v3H9.6z"/>', 1.8),
  flame: sfS('<path d="M12 20.8c-3.6 0-6.3-2.5-6.3-6 0-2.9 1.9-4.9 3.4-6.6.3 1.5 1.2 2.6 2.4 3-.4-3.1 1.1-5.8 3.3-7.6.3 2.5 1.6 4.2 2.9 5.8 1 1.2 1.5 2.5 1.5 4.3 0 4.1-3 7.1-7.2 7.1z"/>', 1.8),
  flameF: sfF('<path d="M12 21.2c-3.9 0-6.8-2.7-6.8-6.5 0-3.1 2-5.3 3.7-7.1.3 1.6 1.3 2.8 2.6 3.2-.4-3.4 1.2-6.2 3.6-8.2.3 2.7 1.7 4.5 3.1 6.2 1.1 1.3 1.6 2.7 1.6 4.6 0 4.4-3.2 7.8-7.8 7.8z"/>'),
  snow: sfS('<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/><path d="M9.6 4.6L12 6.6l2.4-2M9.6 19.4L12 17.4l2.4 2M4.6 10.6l3-.9-.7-3M19.4 13.4l-3 .9.7 3M19.4 10.6l-3-.9.7-3M4.6 13.4l3 .9-.7 3"/>', 1.7),
  dots: sfF('<circle cx="5.4" cy="12" r="1.75"/><circle cx="12" cy="12" r="1.75"/><circle cx="18.6" cy="12" r="1.75"/>'),
  menu: sfS('<path d="M4.4 7h15.2M4.4 12h15.2M4.4 17h15.2"/>', 1.9),
  trash: sfS('<path d="M4.4 6.6h15.2M9.4 6.6V5.1c0-.9.7-1.6 1.6-1.6h2c.9 0 1.6.7 1.6 1.6v1.5"/><path d="M6.4 6.6l.8 12.1c.1 1.1 1 1.9 2 1.9h5.6c1 0 1.9-.8 2-1.9l.8-12.1M10.1 10.4v6.4M13.9 10.4v6.4"/>', 1.8),
  gear: sfS('<path d="M18.94 10.10 L21.26 10.38 L21.26 13.62 L18.94 13.90 L18.25 15.57 L19.69 17.41 L17.41 19.69 L15.57 18.25 L13.90 18.94 L13.62 21.26 L10.38 21.26 L10.10 18.94 L8.43 18.25 L6.59 19.69 L4.31 17.41 L5.75 15.57 L5.06 13.90 L2.74 13.62 L2.74 10.38 L5.06 10.10 L5.75 8.43 L4.31 6.59 L6.59 4.31 L8.43 5.75 L10.10 5.06 L10.38 2.74 L13.62 2.74 L13.90 5.06 L15.57 5.75 L17.41 4.31 L19.69 6.59 L18.25 8.43Z"/><circle cx="12" cy="12" r="3.1"/>', 1.6),
  link: sfS('<path d="M10.4 13.6a3.7 3.7 0 0 0 5.2 0l3-3a3.7 3.7 0 0 0-5.2-5.2l-1.3 1.3"/><path d="M13.6 10.4a3.7 3.7 0 0 0-5.2 0l-3 3a3.7 3.7 0 0 0 5.2 5.2l1.3-1.3"/>', 1.9),
  down: sfS('<path d="M12 4.4v15M6.3 13.7l5.7 5.7 5.7-5.7"/>', 1.9),
  dumbbell: sfF('<rect x="1.8" y="9.1" width="2.7" height="5.8" rx="1.2"/><rect x="4.9" y="6.6" width="3.3" height="10.8" rx="1.5"/><rect x="8" y="10.9" width="8" height="2.2" rx=".6"/><rect x="15.8" y="6.6" width="3.3" height="10.8" rx="1.5"/><rect x="19.5" y="9.1" width="2.7" height="5.8" rx="1.2"/>'),
  list: sfS('<path d="M9.2 6.6h10.6M9.2 12h10.6M9.2 17.4h10.6"/>', 1.9).replace("</svg>", '<g fill="currentColor"><circle cx="4.9" cy="6.6" r="1.4"/><circle cx="4.9" cy="12" r="1.4"/><circle cx="4.9" cy="17.4" r="1.4"/></g></svg>'),
  addEx: sfS('<path d="M4.2 6.4h12.6M4.2 11.6h9M4.2 16.8h6M17.6 13.6v7.2M14 17.2h7.2"/>', 1.9),
  restart: sfS('<path d="M19.1 12A7.1 7.1 0 1 1 12 4.9"/>', 2.1).replace("</svg>", '<path fill="currentColor" d="M15.3 4.9l-4.1-2.9v5.8z"/></svg>'),
  chev: sfS('<path d="M9.2 5.4l6.6 6.6-6.6 6.6"/>', 2.1),
  back: sfS('<path d="M14.8 5.4L8.2 12l6.6 6.6"/>', 2.3),
  chevD: sfS('<path d="M5.4 9.2l6.6 6.6 6.6-6.6"/>', 2.1),
  share: sfS('<path d="M12 14.6V3.6M8.2 7.2L12 3.4l3.8 3.8"/><path d="M8.6 10H7.2c-1.2 0-2.2 1-2.2 2.2v6.6c0 1.2 1 2.2 2.2 2.2h9.6c1.2 0 2.2-1 2.2-2.2v-6.6c0-1.2-1-2.2-2.2-2.2h-1.4"/>', 1.8),
  undo: sfS('<path d="M8.8 14.6L4.4 10.2l4.4-4.4"/><path d="M4.6 10.2h9.6a5.6 5.6 0 0 1 0 11.2h-3.4"/>', 1.9),
  dup: sfS('<rect x="8.4" y="8.4" width="11.6" height="11.6" rx="2.4"/><path d="M15.6 8.4V6.4c0-1.3-1.1-2.4-2.4-2.4H6.4C5.1 4 4 5.1 4 6.4v6.8c0 1.3 1.1 2.4 2.4 2.4h2"/>', 1.8),
  flag: sfS('<path d="M5.6 21V4.4"/><path d="M5.6 4.6c4.2-1.8 6.6 1.8 12.6 0v9.6c-6 1.8-8.4-1.8-12.6 0"/>', 1.8),
  target: sfS('<circle cx="12" cy="12" r="8.8"/><circle cx="12" cy="12" r="5"/>', 1.8).replace("</svg>", '<circle cx="12" cy="12" r="1.4" fill="currentColor"/></svg>'),
  stopwatch: sfS('<circle cx="12" cy="13.4" r="7.6"/><path d="M12 13.4V9.2M9.8 2.8h4.4M18 6.8l1.3-1.3"/>', 1.8),
  up: sfS('<path d="M12 19.6v-15M6.3 10.3L12 4.6l5.7 5.7"/>', 2.4),
  dn: sfS('<path d="M12 4.4v15M6.3 13.7l5.7 5.7 5.7-5.7"/>', 2.4),
  eye: sfS('<path d="M2.6 12C4.7 7.7 8 5.6 12 5.6s7.3 2.1 9.4 6.4c-2.1 4.3-5.4 6.4-9.4 6.4S4.7 16.3 2.6 12z"/><circle cx="12" cy="12" r="3.1"/>', 1.8),
  eyeOff: sfS('<path d="M2.6 12C4.7 7.7 8 5.6 12 5.6s7.3 2.1 9.4 6.4c-2.1 4.3-5.4 6.4-9.4 6.4S4.7 16.3 2.6 12z"/><circle cx="12" cy="12" r="3.1"/><path d="M4 3.8l16 16.4"/>', 1.8),
  minimize: sfS('<path d="M5.4 9.2l6.6 6.6 6.6-6.6"/>', 2.2),
  stack: sfS('<path d="M12 3.6l8.4 4.4L12 12.4 3.6 8z"/><path d="M3.6 12.2l8.4 4.4 8.4-4.4M3.6 16.2l8.4 4.4 8.4-4.4"/>', 1.8)
};
// every icon set in the app now draws from SF (the tick inside a set's circle keeps its own drawn-in line)
Object.assign(IWI, { pause: SF.pause, play: SF.play, skip: SF.skip, next: SF.chev, resume: SF.restart, x: SF.x, drop: SF.down, plus: SF.plus, swap: SF.swap,
  target: SF.target, info: SF.info, dup: SF.dup, trash: SF.trash, list: SF.list, flag: SF.flag, gear: SF.gear, menu: SF.menu, fire: SF.flame, ss: SF.link, mini: SF.minimize });
Object.assign(IWI2, { hist: SF.hist, note: SF.note, rest: SF.stopwatch, rec: SF.trophy, back: SF.back, wave: SF.flame });
Object.assign(IWI3, { resume: SF.restart, all: SF.list, end: SF.x, last: SF.cal, goal: SF.target, chev: SF.chev, dots: SF.dots, plus: SF.plus, clock: SF.stopwatch, stack: SF.stack });
Object.assign(IWI19, { up: SF.up, dn: SF.dn });
Object.assign(IWNT, { undo: SF.undo, share: SF.share, more: SF.dots });
Object.assign(W5I, { plus: SF.plus, play: SF.play, hist: SF.hist, cal: SF.cal, swap: SF.swap });
Object.assign(W7SF, { dumbbell: SF.dumbbell, addc: SF.addEx, list: SF.list, cycle: SF.cal });
Object.assign(I, { more: SF.dots, plus: SF.plus, cal: SF.cal, back: SF.back, x: SF.x, tick: SF.check, menu: SF.menu, trash: SF.trash, pause: SF.pause, play: SF.play,
  info: SF.info, hist: SF.hist, swap: SF.swap, ss: SF.link, dup: SF.dup, flag: SF.flag, gear: SF.gear, pencil: SF.note, fire: SF.flame, clock: SF.stopwatch });
// the History page's Show less pill and the sheet's back button
(() => { const b = document.querySelector("#sheet .shd .ib"); if (b && b.dataset.a === "sheetBack") b.innerHTML = SF.back; })();

// ----- the bar at the bottom of a workout, like Apple Fitness: a grabber, a round pause, the time with hundredths -----
{ const _vl21 = vLog; vLog = function () { let h = _vl21.apply(this, arguments);
  if (typeof h !== "string") return h; const s = activeSession();
  h = h.replace(/<span id="clock">[^<]*<\/span>/, '<span id="iwclk">' + (s ? iwHund(elapsed(s)) : "00:00.00") + "</span>");
  return h; }; }
(function iwClk() { const el = document.getElementById("iwclk"); if (el) { const s = activeSession(); if (s) { const t = iwHund(elapsed(s)); if (el.textContent !== t) el.textContent = t; } }
  requestAnimationFrame(iwClk); })();

// ----- the pause card: the screen behind turns black and white; the resume arrow takes the day's colour -----
const IWPZC = { chest: "#FF375F", back: "#7D86FF", legs: "#FFCC33" };
{ const _ps21 = iwPauseSheet; iwPauseSheet = function () { const r = _ps21.apply(this, arguments); const s = activeSession();
  const b = document.querySelector("#sheet .pz-go"); if (b && s) b.style.setProperty("--pzc", IWPZC[iwKind(s, Math.max(0, Math.min(s.items.length - 1, LOGI)))] || "#FFCC33");
  return r; }; }
{ const _os21 = openSheet; openSheet = function (title, sub, html, opts) { const nm = (opts && opts.name) || title;
  document.body.classList.toggle("pzgray", nm === "iwpause"); return _os21.apply(this, arguments); }; }
{ const _cs21 = closeSheet; closeSheet = function () { document.body.classList.remove("pzgray"); return _cs21.apply(this, arguments); }; ACT.closeSheet = closeSheet; }

// ----- Records: only your PR, and the day you did it -----
function vIwRec() {
  const P = PAGE, ex = getEx(P.ex) || { n: P.ex }, bw = ex.eq === "bw", C = P.k ? IWC[P.k] : IWTEAL, { H, demo } = iwHistAll(P.ex);
  let h = '<div class="r9 r21" style="--c1:' + C[0] + ";--c2:" + C[1] + '"><div class="r9-nav"><button class="gl8 sm" data-a="pageBack" aria-label="Back">' + IWI2.back + "</button><h1>" + esc(iwNmS(ex.n, 22)) + "</h1><span></span></div>";
  h += '<h2 class="r9-tt">Records' + (demo ? IWSAMP : "") + "</h2>";
  if (!H.length) return h + '<p class="r9-no">No PR yet. Your first workout sets it.</p></div>';
  const S = iwRecStats(H, bw), pr = bw ? S.mr : S.hv, t = iwDT(pr.d);
  const day = N4WD[t.getDay()] + ", " + t.getDate() + " " + N4MON[t.getMonth()] + (t.getFullYear() !== new Date().getFullYear() ? " " + t.getFullYear() : "");
  h += '<div class="r21-c"><span class="r21-k">PR</span><b class="r21-v">' + (bw ? pr.reps + "<small> reps</small>" : fmtKg(pr.kg) + "<small> kg</small><u>×</u>" + pr.reps + "<small> reps</small>") + "</b>"
    + '<div class="r21-d">' + iwDTile(pr.d) + '<span><b>' + day + "</b><i>" + iwAgo(pr.d).replace(/^./, c => c.toUpperCase()) + "</i></span></div></div>";
  return h + "</div>";
}

// ----- the mini player: Warm-up gets a flame, Cool-down a snowflake -----
{ const _pm21 = paintMini; paintMini = function () { const r = _pm21.apply(this, arguments);
  const e = document.querySelector("#mini .m19-i.e"), s = activeSession(); if (e && s) { const cool = pickLogi(s) >= s.items.length; e.innerHTML = cool ? iwCoolHd(s) : iwWarmFig(s); e.classList.toggle("cool", cool);
    const k = iwKind(s, cool ? s.items.length - 1 : 0), C = IWC[k] || IWTEAL; e.style.setProperty("--p1", C[1]); e.style.setProperty("--p2", C[2]); }
  return r; }; }

// =====================================================================================
// 15.22 (Nit, 20 Dec 15:48): sheets the same height, Notes like Apple Notes, Records as a card,
// a Settings card with options worth having, no back arrow on it
// =====================================================================================
// Notes, Last Time, Swap and Records open as the same card: about 45% of the screen, the page above
// still showing. Long content scrolls inside the card.
const IWMID = ["note", "iwlast", "Swap", "iwrecs"];
{ const _os22 = openSheet; openSheet = function (title, sub, html, opts) {
  const nm = (opts && opts.name) || title, r = _os22.apply(this, arguments);
  $("#sheet").classList.toggle("mid", IWMID.includes(nm)); return r; }; }
{ const _cs22 = closeSheet; closeSheet = function () { $("#sheet").classList.remove("mid"); return _cs22.apply(this, arguments); }; ACT.closeSheet = closeSheet; }
// Notes: only Undo and the yellow tick, like Apple Notes
{ const _kn22 = ACT.kpNote; ACT.kpNote = function () { const r = _kn22.apply(this, arguments); const p = document.querySelector("#sheet .nt20-p"); if (p) p.remove(); return r; }; }
// Records: your PR and the day you set it, on a card
ACT.iwRec = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i], ex = getEx(it.ex) || { n: it.ex }, bw = ex.eq === "bw", C = IWC[iwKind(s, i)] || IWTEAL, { H } = iwHistAll(it.ex);
  let h = '<div class="iw-sheet r22" style="--c1:' + C[0] + ";--c2:" + C[1] + '">';
  if (!H.length) h += '<p class="r22-no">No PR yet. Your first workout sets it.</p>';
  else { const S2 = iwRecStats(H, bw), pr = bw ? S2.mr : S2.hv, t = iwDT(pr.d);
    const day = N4WD[t.getDay()] + ", " + t.getDate() + " " + N4MON[t.getMonth()] + (t.getFullYear() !== new Date().getFullYear() ? " " + t.getFullYear() : "");
    h += '<div class="r21-c"><span class="r21-k">PR</span><b class="r21-v">' + (bw ? pr.reps + "<small> reps</small>" : fmtKg(pr.kg) + "<small> kg</small><u>×</u>" + pr.reps + "<small> reps</small>") + "</b>"
      + '<div class="r21-d">' + iwDTile(pr.d) + "<span><b>" + day + "</b><i>" + iwAgo(pr.d).replace(/^./, c => c.toUpperCase()) + "</i></span></div></div>"; }
  openSheet("Records", iwNmS(ex.n || "", 30), h + "</div>", { ios: true, name: "iwrecs" });
};
// Settings: things that change how a workout feels. The Reps in Reserve switch is gone (the colours always show).
const IWSET22 = [["vibe", "Vibration", "A light tap when you tick a set", true], ["cdBeep", "Countdown Sound", "Three beeps, then Go, before you start", true],
  ["ssScroll", "Superset Auto-Scroll", "Go to the paired exercise after each set", true], ["autoNext", "Auto Next", "Move on when every set is done", true],
  ["keepAlive", "Keep Screen On", "During a workout", true]];
ACT.iwSettings = () => {
  const s = activeSession(), vol = S.settings.vol == null ? 1 : S.settings.vol;
  let h = '<p class="iw-cap s22">Sound</p><div class="iw-seg s22">' + [["0", "Off"], ["0.35", "Soft"], ["0.6", "Normal"], ["1", "Loud"]].map(([v, n]) => '<button class="' + (Math.abs(vol - +v) < 0.01 ? "on" : "") + '" data-a="iwSetVol22" data-v="' + v + '">' + n + "</button>").join("") + "</div>";
  h += '<div class="iw-mg">' + IWSET22.map(r => { const on = setOn(r[0], r[3]); return '<button class="iw-mr sw8" data-a="iwSetTog" data-k="' + r[0] + '" data-def="' + (r[3] ? 1 : 0) + '"><span class="m"><b>' + r[1] + "</b><span>" + r[2] + '</span></span><i class="tg8' + (on ? " on" : "") + '"><i></i></i></button>'; }).join("") + "</div>";
  openSheet("Settings", "", '<div class="iw-sheet iw8" style="' + (s ? iwVars(s) : "") + '">' + h + "</div>", { ios: true, name: "iwset" });
};
ACT.iwSetVol22 = el => { addEvent("settings.upserted", { vol: +el.dataset.v }); if (+el.dataset.v) beep(); ACT.iwSettings(); };
{ const _hp22 = haptic; haptic = function () { if (!setOn("vibe", true)) return; return _hp22.apply(this, arguments); }; }
{ const _cd22 = cdTone; cdTone = function () { if (!setOn("cdBeep", true)) return; return _cd22.apply(this, arguments); }; }
// the keyboard covers the bottom of the screen on iPhone: a half-height card rides up on top of it
(() => { const vv = window.visualViewport; if (!vv) return;
  const fit = () => { const sh = $("#sheet"); if (!sh) return; const kb = Math.max(0, innerHeight - vv.height - vv.offsetTop);
    const up = sh.classList.contains("mid") && kb > 80; sh.style.bottom = up ? kb + "px" : "";
    // 15.23: the card is 75% tall now, so with the keyboard up it shrinks to fit the space above it
    // 15.26 (Nit): the top edge stays on the same line as when it opened (75%); the card only loses what the keyboard covers
    if (up) { const h = Math.max(170, Math.min(innerHeight * .75 - kb, vv.height - 16)) + "px"; sh.style.setProperty("height", h, "important"); sh.style.setProperty("max-height", h, "important"); sh.__kb23 = 1; }
    else if (sh.__kb23) { sh.style.removeProperty("height"); sh.style.removeProperty("max-height"); sh.__kb23 = 0; } };
  vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit); })();

// ----- Strength graph (15.22): a tiny green dot marks the PR workout and moves when you beat it; with Average on,
// sliding also shows the average at that point as a dot on the average line; the date sits dead centre
// above the graph; the three numbers are equal (no loud left one) -----
function iwStrGeo(S2) { const { T, Bm, Lx, Rx } = IWCH, n = S2.V.length, all = S2.V.concat(S2.AV), lo = Math.min(...all), hi = Math.max(...all), pad = Math.max(1, (hi - lo) * .18), mn = lo - pad, mx = hi + pad;
  return { n, X: k => Lx + k * (Rx - Lx) / Math.max(1, n - 1), Y: v => T + (1 - (v - mn) / (mx - mn)) * (Bm - T) }; }
{ const _st22 = iwStrength; iwStrength = function () {
  let h = _st22.apply(this, arguments); const S2 = IWSTR; if (!S2) return h;
  const G = iwStrGeo(S2); let pk = 0; S2.V.forEach((v, k) => { if (v >= S2.V[pk]) pk = k; });     // the latest workout that reached the PR
  const prDot = '<circle class="sprd" cx="' + G.X(pk).toFixed(1) + '" cy="' + G.Y(S2.V[pk]).toFixed(1) + '" r="3.4" fill="#30D158" stroke="#1C1C1E" stroke-width="1.6"/>';
  const avDot = '<circle class="savd" r="4.2" fill="#E5E5EA" stroke="#1C1C1E" stroke-width="2" style="opacity:0"/>';
  h = h.replace(/(<div class="sch" id="sch">[\s\S]*?)<\/svg>/, "$1" + prDot + avDot + "</svg>");
  h = h.replace('<div class="sch" id="sch">', '<div class="st-date" id="s3d" aria-live="polite"></div><div class="sch" id="sch">');
  return h; }; }
{ const _sb22 = iwScrubBind; iwScrubBind = function () {
  const box = document.getElementById("sch"), fresh = box && !box._sb; _sb22.apply(this, arguments); if (!fresh || !IWSTR) return;
  const S2 = IWSTR, G = iwStrGeo(S2), svg = box.querySelector("svg"), avd = svg.querySelector(".savd"), d = $("#s3d"), b = $("#s3b"), u = "<small>" + S2.U + "</small>";
  const at = e => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * IWCH.W; return Math.max(0, Math.min(G.n - 1, Math.round((x - IWCH.Lx) / ((IWCH.Rx - IWCH.Lx) / Math.max(1, G.n - 1))))); };
  let on = false;
  const show = e => { const k = at(e); if (d) { d.textContent = S2.DT[k]; d.classList.add("on"); }
    const l = $("#s3l"); if (l) l.textContent = "That day";
    if (IWSTRAV) { avd.setAttribute("cx", G.X(k).toFixed(1)); avd.setAttribute("cy", G.Y(S2.AV[k]).toFixed(1)); avd.style.opacity = "1"; if (b) b.innerHTML = S2.f(S2.AV[k]) + u; } };
  const end = () => { on = false; if (d) d.classList.remove("on"); avd.style.opacity = "0"; if (b) b.innerHTML = S2.f(S2.mean) + u; };
  box.addEventListener("pointerdown", e => { on = true; show(e); });
  box.addEventListener("pointermove", e => { if (on || e.pointerType === "mouse") show(e); });
  ["pointerup", "pointercancel", "pointerleave"].forEach(ev => box.addEventListener(ev, end));
}; }

// =====================================================================================
// 15.22 workout summary: opens when a workout ends, like Apple Fitness's summary, built for lifting.
// Also opens from any finished workout (kind "wsum"). Ring timing matches the app (0.9s).
// =====================================================================================
function iwSumData(s) {
  const sets = sessionSets(s.id), by = {}; sets.forEach(x => (by[x.exId] = by[x.exId] || []).push(x));
  const order = s.items ? s.items.map(it => it.ex).filter(x => by[x]) : []; Object.keys(by).forEach(x => { if (!order.includes(x)) order.push(x); });
  const mus = {}; let vol = 0, reps = 0; const prs = [];
  const ex = order.map(id => { const e = getEx(id) || { n: id }, bw = e.eq === "bw", L = by[id].sort((a, b) => a.idx - b.idx);
    L.forEach(z => { vol += (z.kg || 0) * (z.reps || 0); reps += z.reps || 0; const m = tagsOf(id)[0]; if (m) mus[m] = (mus[m] || 0) + 1; });
    const top = L.reduce((b, z) => (bw ? z.reps > b.reps : ((z.kg || 0) > (b.kg || 0) || ((z.kg || 0) === (b.kg || 0) && z.reps > b.reps))) ? z : b, L[0]);
    const past = histFor(id, s.id).filter(x => x.d <= s.d); let pr = false;
    if (past.length) { const pb = past.flatMap(x => x.sets).reduce((b, z) => (bw ? z.reps > b.reps : ((z.kg || 0) > (b.kg || 0) || ((z.kg || 0) === (b.kg || 0) && z.reps > b.reps))) ? z : b);
      pr = bw ? top.reps > pb.reps : (top.kg || 0) > (pb.kg || 0) || ((top.kg || 0) === (pb.kg || 0) && top.reps > pb.reps); }
    if (pr) prs.push({ id, n: e.n, top, bw });
    return { id, n: e.n, sets: L.length, top, bw, pr }; });
  const ms = sesTime(s).ms;   // 15.39: from the first set to the last
  const plan = (s.items || []).reduce((a, it) => a + (it.n || 0), 0);
  return { sets: sets.length, vol, reps, ex, prs, mus, ms, plan, score: plan ? Math.min(1, sets.length / plan) : 1 };
}
const iwClock = ms => { const t = Math.max(0, Math.round(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, x = t % 60; return (h ? h + ":" + pad2(m) : m) + ":" + pad2(x); };
const iwTime = iso => new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(" ", "").toLowerCase();
function vWSum(id) {
  // 15.23 (Nit, 21 Dec): redrawn from nothing in the shape of Apple Fitness's summary. A big picture at the
  // top with the name, the volume and the time over it; then four numbers. No ring, no icons, no lists,
  // one colour, no floating button (the X closes it), and the whole page scrolls.
  const s = S.sessions[id]; if (!s) return "";
  const D = iwSumData(s), kind = iwKindDk(s.dayKey) || iwKind(s, 0), C = IWC[kind] || IWTEAL, art = typeof w7img === "function" && s.dayKey ? w7img(s.dayKey) : "";
  const dt = iwDT(s.d), day = dt.getDate() + " " + N4MON[dt.getMonth()] + " " + dt.getFullYear();
  const t = Math.max(0, Math.round(D.ms / 1000)), hms = Math.floor(t / 3600) + ":" + pad2(Math.floor(t / 60) % 60) + ":" + pad2(t % 60);
  const T = sesTime(s), w1 = iwTime(T.a), w2 = iwTime(T.b), when = w1 === w2 ? w1 : (w1.slice(-2) === w2.slice(-2) ? w1.slice(0, -2) : w1) + "–" + w2;
  const cell = (lab, v, u) => '<div><span>' + lab + "</span><b>" + v + (u ? "<small>" + u + "</small>" : "") + "</b></div>";
  return '<div class="w23 kd-' + kind + '" style="--d1:' + C[0] + ";--d2:" + C[1] + ";--d3:" + C[2] + '">'
    + '<div class="w23-hero">' + (art ? '<img class="w23-art' + (kind === "legs" ? " l" : "") + '" alt="" src="' + art + '" decoding="sync">' : "")
    + '<button class="w23-x" data-a="wsDone" aria-label="Close">' + SF.x + "</button>"
    + '<div class="w23-hd"><h1>' + esc(s.name) + '</h1><span class="w23-when">' + day + '</span><span class="w23-when t">' + when + "</span></div></div>"
    // 15.24: every number sits in the one card, Exercises and New PRs too
    + '<h2 class="w23-h">Workout Details</h2><div class="w23-grid">' + cell("Workout Time", hms) + cell("Volume", iwNum(D.vol), "KG") + cell("Sets", D.sets) + cell("Reps", iwNum(D.reps))
    + cell("Exercises", D.ex.length) + cell(D.prs.length === 1 ? "New PR" : "New PRs", D.prs.length) + "</div>"
    + '<div class="w23-end"></div></div>';
}
ACT.wsDone = () => { if (STACK.length) return ACT.pageBack(); PAGE = null; STACK = []; TAB = "dashboard"; render(); };   // opened from a list: back to it
ACT.wsOpen = el => openPage({ kind: "wsum", id: el.dataset.id });
{ const _rp22 = renderPage; renderPage = function () { const r = _rp22.apply(this, arguments);
  if (PAGE && PAGE.kind === "wsum") { const pg = $("#page"); pg.innerHTML = vWSum(PAGE.id);
    pg.scrollTop = 0; }
  return r; }; }
// ending a workout now shows its summary
{ const _fn22 = finishNow; finishNow = function () { const s = activeSession(); const id = s && s.id; _fn22.apply(this, arguments); if (id && S.sessions[id]) { PAGE = null; STACK = []; openPage({ kind: "wsum", id }); } }; }

// =====================================================================================
// 15.39 (Nit, 23 Dec): one workout from a list, drawn new. The page is a picture first: the front and back of the body with
// only the muscles this workout trained lit up, the name, three numbers, then one quiet row per exercise.
// The sets are behind a tap: a row opens and shows each set's weight and reps side by side.
// =====================================================================================
const WLLOW = ["Glutes", "Quads", "Hamstrings", "Adductors", "Calves"];
function wlBodies(s) {
  const lit = {}; sessionSets(s.id).forEach(x => { const m = ((typeof FOCUS !== "undefined" && FOCUS[x.exId]) || tagsOf(x.exId))[0], k = LV_W5M[m] || m; lit[k] = 1; });
  const on = Object.keys(lit).filter(m => W5VIEW.front.includes(m) || W5VIEW.back.includes(m)); if (!on.length) return { h: "", c: "none" };
  // legs only: from the waist down; upper body only: from the head to the hips; both: the whole body
  const low = on.some(m => WLLOW.includes(m)), up = on.some(m => !WLLOW.includes(m) && m !== "Abs" && m !== "Obliques" && m !== "Lower Back" && m !== "Neck");
  const view = v => '<div class="wl-b"><img alt="" decoding="sync" src="w5/' + v + '-d.webp">' + W5VIEW[v].filter(m => lit[m]).map(m => { const u = "url(w5/mk-" + v + "-" + m.toLowerCase().replace(/ /g, "") + ".png)";
    return '<i style="background-image:url(w5/' + v + "-p.webp);-webkit-mask-image:" + u + ";mask-image:" + u + '"></i>'; }).join("") + "</div>";
  return { h: view("front") + view("back"), c: low && !up ? "low" : low ? "all" : "up" };
}
// 15.40 (Nit, 24 Dec): the opened exercise. Every set is a block that fills the row's width together with the others and stands as
// tall as its weight (or its reps with no weight), so a ramp looks like stairs. The best set is lit in the workout's colour and
// carries PR when it is one. Under them one line: what you did last time and a small line of your history; a tap opens it.
function wlSets(L, e, x) {
  const n = L.length, bw = e.eq === "bw" || L.every(z => !z.kg), V = L.map(z => bw ? z.reps || 0 : z.kg || 0), mx = Math.max(...V, 1), H = V.every(v => v === mx) ? (n > 1 || x.pr ? 78 : 60) : 98;
  const long = !bw && L.some(z => fmtKg(z.kg || 0).length > 4), mn = n > 5 || n === 5 && long;   // little room: no kg, "\u00d7 8" for the reps
  return '<div class="wl-ss' + (mn ? " mn" : n > 4 || n === 4 && long ? " n5" : "") + '">' + L.map((z, i) => {
    const r = (z.reps || 0) + (z.p ? "+" + z.p : ""), u = e.t ? "sec" : z.reps === 1 && !z.p ? "rep" : "reps", t = z.id === x.top.id && (n > 1 || x.pr);   // a single set is only lit when it is a PR
    return '<div class="' + (t ? "t" : "") + '" style="height:' + Math.round(Math.max(60, H * V[i] / mx)) + 'px">' + (t && x.pr ? "<i>PR</i>" : "")
      + (bw || !z.kg ? "<b>" + r + "</b><span>" + u + "</span>" : "<b>" + fmtKg(z.kg) + "<small>kg</small></b><span>" + (mn ? "\u00d7 " + r : r + " " + u) + "</span>") + "</div>"; }).join("") + "</div>";
}
function wlHist(s, L, e, x, kind) {
  const bw = e.eq === "bw", P = histFor(x.id, s.id).filter(h => h.d <= s.d && h.sets.length), val = q => bw ? Math.max(...q.map(z => z.reps || 0)) : Math.max(...q.map(iwE1v)), last = P[P.length - 1];
  let t = "<span>First time</span>", g = "";
  if (last) {
    const b = last.sets.reduce((a, z) => (bw ? z.reps > a.reps : (z.kg || 0) > (a.kg || 0) || (z.kg || 0) === (a.kg || 0) && z.reps > a.reps) ? z : a);
    t = "<span>Last time</span><b>" + (b.kg ? fmtKg(b.kg) + " kg \u00d7 " + b.reps : b.reps + (e.t ? " sec" : " reps")) + "</b>";
    const V = P.slice(-11).map(h => val(h.sets)).concat(val(L)), lo = Math.min(...V), d = Math.max(...V) - lo || 1, flat = d < 1e-6 || Math.max(...V) === lo;
    g = '<svg class="ln" viewBox="0 0 72 24"><path d="' + n4smooth(V.map((v, i) => [2 + i * 68 / (V.length - 1), flat ? 12 : 21 - (v - lo) / d * 18])) + '"/></svg>';
  }
  return '<button class="wl-hi" data-a="n4exd" data-k="' + kind + '" data-x="' + esc(x.n) + '" aria-label="History">' + t + g + '<svg class="ch" viewBox="0 0 8 13"><path d="M1.5 1.5l5 5-5 5"/></svg></button>';
}
function vWLog(id) {
  const s = S.sessions[id]; if (!s) return "";
  const kind = iwKindDk(s.dayKey) || iwKind(s, 0), C = IWC[kind] || IWTEAL, D = iwSumData(s), dt = iwDT(s.d), B = wlBodies(s), by = {}, open = (PAGE && PAGE.open) || {};
  sessionSets(s.id).forEach(x => (by[x.exId] = by[x.exId] || []).push(x));
  const num = (v, u, l) => "<div><b>" + v + (u ? "<small>" + u + "</small>" : "") + "</b><span>" + l + "</span></div>";
  let h = '<div class="wl kd-' + kind + '" style="--d1:' + C[0] + ";--d2:" + C[1] + '"><div class="wl-nav"><button class="gl8 sm" data-a="pageBack" aria-label="Back">' + SF.back + '</button><b>' + N4WD[dt.getDay()] + " " + dt.getDate() + " " + N4MON[dt.getMonth()].slice(0, 3) + "</b></div>"
    + '<div class="wl-bs ' + B.c + '">' + B.h + "</div>"
    + '<div class="wl-hd"><h1>' + esc((s.name || "Workout").split(" + ").map(p => p.replace(/ /g, "\u00a0")).join("\u00a0+ ")) + "</h1><span>" + N4WD[dt.getDay()] + " " + dt.getDate() + " " + N4MON[dt.getMonth()] + "</span></div>"
    + '<div class="wl-n">' + num(sesMins(s), "min", "Time") + num(D.sets, "", D.sets === 1 ? "Set" : "Sets") + (D.vol ? num(iwNum(D.vol), "kg", "Volume") : num(iwNum(D.reps), "", "Reps")) + '</div><div class="wl-l">';
  D.ex.forEach(x => {
    const L = (by[x.id] || []).sort((a, b) => a.idx - b.idx), e = getEx(x.id) || {}; if (!L.length) return;
    h += '<div class="wl-x' + (open[x.id] ? " on" : "") + '"><button class="wl-r" data-a="wlTog" data-x="' + esc(x.id) + '" aria-expanded="' + !!open[x.id] + '"><img alt="" decoding="async" src="' + exThumbSrc(x.id) + '"><b>' + esc(x.n) + "</b>" + (x.pr ? "<i>PR</i>" : "")
      + "<em>" + L.length + (L.length === 1 ? " set" : " sets") + '</em><svg viewBox="0 0 14 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 1.2L7 6.5l5.5-5.3"/></svg></button>'
      + '<div class="wl-o"><div>' + wlSets(L, e, x) + wlHist(s, L, e, x, kind) + "</div></div></div>";
  });
  return h + '</div><div class="w23-end"></div></div>';
}
ACT.wlTog = el => { const b = el.closest(".wl-x"), on = b.classList.toggle("on"); haptic(); el.setAttribute("aria-expanded", on); (PAGE.open = PAGE.open || {})[el.dataset.x] = on; };   // kept on the page, so Back finds it as you left it
// 15.40: once the page moves, the list goes under a dark bar, so the back button never sits on a number; the day shows in it
// when the big title has gone
function wlNav() {
  const pg = $("#page"), n = $("#page .wl-nav"), h = $("#page .wl-hd"); if (!n || !h) return;
  const y = pg.scrollTop; n.classList.toggle("sc", y > 4); n.classList.toggle("tt", h.getBoundingClientRect().bottom < n.firstChild.getBoundingClientRect().bottom);
}
document.addEventListener("scroll", e => { if (PAGE && PAGE.kind === "wlog" && e.target === $("#page")) wlNav(); }, { passive: true, capture: true });
ACT.wlogOpen = el => { haptic(); openPage({ kind: "wlog", id: el.dataset.id }); };
{ const _rp23 = renderPage; renderPage = function () { const r = _rp23.apply(this, arguments);
  if (PAGE && PAGE.kind === "wlog") { const pg = $("#page"); pg.innerHTML = vWLog(PAGE.id); wlNav(); }
  return r; }; }

// =====================================================================================
// 15.26 (Nit, 21 Dec): the end card again. The muscle picture big and whole at the top, nothing written over it.
// Everything else sits in one glass card below the lower back: Strength Training, the day name, date and time,
// then Workout Time, Volume, Sets, Reps, Exercises and New PRs. A share button top right. Soft edges only.
// =====================================================================================
function vWSum(id) {
  const s = S.sessions[id]; if (!s) return "";
  const D = iwSumData(s), kind = iwKindDk(s.dayKey) || iwKind(s, 0), C = IWC[kind] || IWTEAL, art = typeof w7img === "function" && s.dayKey ? w7img(s.dayKey) : "";
  const dt = iwDT(s.d), day = dt.getDate() + " " + N4MON[dt.getMonth()] + " " + dt.getFullYear();
  const t = Math.max(0, Math.round(D.ms / 1000)), hms = Math.floor(t / 3600) + ":" + pad2(Math.floor(t / 60) % 60) + ":" + pad2(t % 60);
  const T = sesTime(s), w1 = iwTime(T.a), w2 = iwTime(T.b), when = w1 === w2 ? w1 : (w1.slice(-2) === w2.slice(-2) ? w1.slice(0, -2) : w1) + "–" + w2;
  const cell = (lab, v, u) => '<div><span>' + lab + "</span><b>" + v + (u ? "<small>" + u + "</small>" : "") + "</b></div>";
  const legs = kind === "legs";
  return '<div class="w26 kd-' + kind + '" style="--d1:' + C[0] + ";--d2:" + C[1] + ";--d3:" + C[2] + '">'
    + '<div class="w26-bar"><button class="w26-b" data-a="wsDone" aria-label="Close">' + SF.x + '</button><button class="w26-b" data-a="wsShare" data-id="' + s.id + '" aria-label="Share">' + SF.share + "</button></div>"
    + '<div class="w26-hero' + (legs ? " l" : "") + '">' + (art ? '<img class="w26-art" alt="" src="' + art + '" decoding="sync">' : "") + "</div>"
    + '<div class="w26-card"><span class="w26-k">Strength Training</span><h1>' + esc(s.name) + '</h1><span class="w26-when">' + day + ", " + when + "</span>"
    + '<div class="w26-grid">' + cell("Workout Time", hms) + cell("Volume", iwNum(D.vol), "KG") + cell("Sets", D.sets)
    + cell("Reps", iwNum(D.reps)) + cell("Exercises", D.ex.length) + cell(D.prs.length === 1 ? "New PR" : "New PRs", D.prs.length) + "</div></div>"
    + '<div class="w23-end"></div></div>';
}
ACT.wsShare = async el => {
  const s = S.sessions[el.dataset.id]; if (!s) return; haptic();
  const D = iwSumData(s), dt = iwDT(s.d), t = Math.max(0, Math.round(D.ms / 1000));
  const tx = s.name + "\n" + dt.getDate() + " " + N4MON[dt.getMonth()] + " " + dt.getFullYear() + "\n"
    + "Workout Time " + Math.floor(t / 3600) + ":" + pad2(Math.floor(t / 60) % 60) + ":" + pad2(t % 60) + "\nVolume " + iwNum(D.vol) + " kg\nSets " + D.sets + "\nReps " + iwNum(D.reps)
    + "\nExercises " + D.ex.length + "\nNew PRs " + D.prs.length;
  try { if (navigator.share) await navigator.share({ title: s.name, text: tx }); else if (navigator.clipboard) { await navigator.clipboard.writeText(tx); toast("Copied"); } } catch (_) {}
};

// 15.26 (Nit, 21 Dec): Trump Card in the three-line menu, under Skip Exercise. A playing card icon.
// What it does comes later (Nit will say); for now a tap only says so.
const IWTRUMP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5.2" y="2.8" width="13.6" height="18.4" rx="2.4"/><path d="M12 8.6c-1.6 1.6-3.3 2.6-3.3 4.1 0 1 .8 1.7 1.7 1.7.7 0 1.2-.3 1.6-.8.4.5.9.8 1.6.8.9 0 1.7-.7 1.7-1.7 0-1.5-1.7-2.5-3.3-4.1z" fill="currentColor" stroke="none"/><path d="M12 14.2l-.9 2.4h1.8z" fill="currentColor" stroke="none"/><path d="M7.9 5.6h.01M16.1 18.4h.01" stroke-width="2.4"/></svg>';
ACT.iwTrump = () => { haptic(); closeSheet(); toast("Trump Card is coming soon"); };

// =====================================================================================
// 15.27 (Nit, 21 Dec): no made-up history. Without ?demo=1 the strength graph, History, Records, Last Time
// and the goal read only his own log. Under two real workouts the graph is empty and the numbers are 0
// (one real workout: its own number, flat).
// =====================================================================================
if (!NF_DEMO) {
  iwLong = function () { return []; };
  iwHistAll = function (exId) {
    const s = activeSession(), H = histFor(exId, s ? s.id : undefined).map(x => ({ d: x.d, sets: x.sets }));
    if (s) { const now = sessionSets(s.id).filter(x => x.exId === exId); if (now.length) H.push({ d: s.d || iwISO(new Date()), sets: now, today: 1 }); }
    return { H, demo: false };
  };
  iwSample = function (s, it) {
    const T0 = iwISO(new Date()), H = histFor(it.ex, s.id).filter(x => x.d <= T0), r = H[H.length - 1];
    if (r) return [{ d: r.d, sets: r.sets }, { d: r.d, sets: r.sets }];
    const z = { d: T0, sets: [{ kg: 0, reps: 0, rir: null }] }; return [z, z];
  };
  { const _st27 = iwStrength; iwStrength = function () { const h = _st27.apply(this, arguments);
    return IWSTR && IWSTR.V.every(v => !v) ? h.replace('class="iw-card iw-str', 'class="iw-card iw-str st0') : h; }; }
}
