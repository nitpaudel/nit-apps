// ---------------------------------------------------------------------------
// NitFit screens: Dashboard, Workout, Levels, More, plus the workout preview
// and the logging screen. Bottom sheets for everything else.
// ---------------------------------------------------------------------------
const $ = (s, el) => (el || document).querySelector(s);
const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
const ACT = {};
let TAB = "dashboard", PAGE = null, LOGI = null;
const SCROLL = {}, WARM = {}, PENDRIR = {}, DRAFT = {};
let STACK = [], INFOTAB = "Instructions", INFO_ID = null, TED = null, ENTRY_D = null;
const CALM2 = {};
const setOn = (k, def) => { const v = S.settings[k]; return v == null ? (def == null ? true : def) : v !== false; };
const numIn = v => { if (v == null) return null; const n = parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : null; };
const fmtKg = k => (Math.round(k * 100) / 100).toString();
const fmtClock = ms => { const t = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60; return h + ":" + pad2(m) + ":" + pad2(t % 60); };
const isStandalone = () => navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const ico = p => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + p + "</svg>";
const I = {
  dash: ico('<rect x="4" y="4" width="6.5" height="9" rx="1.2"/><rect x="13.5" y="4" width="6.5" height="5" rx="1.2"/><rect x="4" y="15.5" width="6.5" height="4.5" rx="1.2"/><rect x="13.5" y="11.5" width="6.5" height="8.5" rx="1.2"/>'),
  dumb: ico('<path d="M6.3 14.6l3.1 3.1M14.6 6.3l3.1 3.1M9.4 14.6l5.2-5.2M4.1 16.8l3.1 3.1M16.8 4.1l3.1 3.1M5.2 12.5l6.3 6.3M12.5 5.2l6.3 6.3"/>'),
  rocket: ico('<path d="M12 3c3 2.2 4.5 5.6 4.3 10.2L14.5 16h-5l-1.8-2.8C7.5 8.6 9 5.2 12 3z"/><circle cx="12" cy="9.5" r="1.6"/><path d="M8 13.5l-2.5 2.2.7 3.3 2.8-2M16 13.5l2.5 2.2-.7 3.3-2.8-2M10.5 19.5L12 21l1.5-1.5"/>'),
  more: ico('<circle cx="12" cy="12" r="8.5"/><circle cx="8.3" cy="12" r=".6" fill="currentColor"/><circle cx="12" cy="12" r=".6" fill="currentColor"/><circle cx="15.7" cy="12" r=".6" fill="currentColor"/>'),
  plus: ico('<path d="M12 5v14M5 12h14"/>'),
  cal: ico('<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>'),
  kebab: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5.5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="18.5" r="1.9"/></svg>',
  chev: '<svg class="chev" viewBox="0 0 9 15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5l6 6-6 6"/></svg>',
  up: ico('<path d="M6 15l6-6 6 6"/>'),
  back: ico('<path d="M15 5l-7 7 7 7"/>'),
  x: ico('<path d="M6 6l12 12M18 6L6 18"/>'),
  tick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  menu: ico('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  watch: ico('<circle cx="12" cy="13.5" r="7"/><path d="M12 13.5V10M10 3h4M18 6.5l1.3-1.3"/>'),
  wand: ico('<path d="M4 20l10.5-10.5M13 5.5l1-2.5 1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1z"/><path d="M19 12l.6 1.4 1.4.6-1.4.6L19 16l-.6-1.4-1.4-.6 1.4-.6z"/>'),
  bars: ico('<path d="M6 20v-6M12 20V6M18 20v-9"/>'),
  target: ico('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>'),
  swap: ico('<path d="M5 9h12l-3.5-3.5M19 15H7l3.5 3.5"/>'),
  ss: ico('<path d="M7 4L4 7l3 3M4 7h12a3 3 0 013 3M17 20l3-3-3-3M20 17H8a3 3 0 01-3-3"/>'),
  dup: ico('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2"/>'),
  remove: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#e8453c"/><path d="M7 12h10" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>',
  empty: ico('<path d="M4 5v14M8 12h12M15 7l5 5-5 5"/>'),
  hist: ico('<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>'),
  rotate: ico('<path d="M20 11a8 8 0 00-14.6-4.5M4 4v3.5h3.5M4 13a8 8 0 0014.6 4.5M20 20v-3.5h-3.5"/>'),
  info: ico('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'),
  fire: ico('<path d="M12 21c-4 0-6.5-2.6-6.5-6.2 0-4 3.6-5.4 4.2-9.8 2.6 1.6 4 4 4.3 6.4 1-.8 1.6-2 1.7-3.4 1.8 1.6 2.8 4 2.8 6.6C18.5 18.4 16 21 12 21z"/>'),
  scale: ico('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9.5a4 4 0 016 0L12.6 12"/>'),
  tape: ico('<circle cx="10" cy="11" r="6"/><circle cx="10" cy="11" r="2"/><path d="M16 11h4v6h-10"/>'),
  ruler: ico('<path d="M4 16L16 4l4 4L8 20z"/><path d="M8 12l2 2M11 9l2 2M14 6l2 2"/>'),
  clock: ico('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  cloud: ico('<path d="M7 18h10a4 4 0 00.5-8 5.5 5.5 0 00-10.7 1.5A3.3 3.3 0 007 18z"/>'),
  file: ico('<path d="M6 3.5h8l4 4V20a.5.5 0 01-.5.5h-11A.5.5 0 016 20z"/><path d="M14 3.5V8h4"/>'),
  moon: ico('<path d="M19 14.5A7.5 7.5 0 019.5 5a7.5 7.5 0 109.5 9.5z"/>'),
  bell: ico('<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15zM10 20.5a2 2 0 004 0"/>'),
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1"/><rect x="13.5" y="5" width="4" height="14" rx="1"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 001.5.9l10-6.5a1 1 0 000-1.7l-10-6.5A1 1 0 008 5.5z"/></svg>',
  stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="6.5" width="11" height="11" rx="2"/></svg>',
  flag: ico('<path d="M6 21V4M6 4.5h10.5l-2 4 2 4H6"/>'),
  gear: ico('<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>'),
  mini: ico('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 15.5h8"/>'),
  sliders: ico('<path d="M5 7h9M18 7h1M5 12h3M12 12h7M5 17h11M20 17h-1"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="17" r="2"/>'),
  trash: ico('<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/>'),
  pencil: ico('<path d="M4 20l1-4L16 5l3 3L8 19z"/>'),
  sun: ico('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>'),
  next: ico('<path d="M6 6l6 6-6 6M13 6l6 6-6 6"/>'),
  gym: ico('<path d="M4 20V9l8-5 8 5v11M9 20v-6h6v6"/>'),
  down: '<svg class="dn" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4.5l3 3 3-3"/></svg>',
  book: ico('<path d="M5 4.5h10a3 3 0 013 3V20H8a3 3 0 01-3-3z"/><path d="M5 17a3 3 0 013-3h10"/>'),
};

// ----- small things -----
// A light tap. iPhone: only a real finger tap on a label with a switch in it plays it (home/haptic.js puts one into everything he can tap).
// Up to iOS 26.4 a click from code worked too, that is this one, for moments that are not a tap (a card picked up). Newer ones stay silent there.
let hapticEl = null, HAPTAP = 0;
function haptic() {
  if (!setOn("vibe", true)) return;
  try {
    if (navigator.vibrate) return navigator.vibrate(8);
    if (Date.now() - HAPTAP < 250) return;   // his tap has just played one
    // the iPhone has no vibrate(): flipping a hidden switch gives the same small tap
    if (!hapticEl) { hapticEl = document.createElement("label"); hapticEl.setAttribute("aria-hidden", "true"); hapticEl.style.cssText = "position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden"; hapticEl.className = "hp0"; hapticEl.innerHTML = '<input type="checkbox" switch tabindex="-1">'; document.body.appendChild(hapticEl); }
    hapticEl.click();
  } catch (_) {}
}
function applyTheme() {
  const t = (S && S.settings.theme) || "dark", r = t === "system" ? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : t;
  document.documentElement.dataset.theme = r;
  try { localStorage.setItem("nitfit:theme", r); } catch (_) {}
  const m = $('meta[name="theme-color"]'); if (m) m.content = r === "light" ? "#fbfbf9" : "#181818";
}

// ----- sheets -----
let SHEET = null;
// Opens the sheet. opts: name (what SHEET says is open), tall, ios (Apple look), titleHtml, right (buttons on the right),
// keep (keep the scroll spot), bottom (open at the end: calendars open on the month you are in)
function openSheet(title, sub, html, opts) {
  opts = opts || {};
  const sh = $("#sheet"), body = $(".sbody", sh), name = opts.name || title, wasOpen = sh.classList.contains("on"), goingBack = SHBACK;
  html = n6sheetTone(html);
  document.body.classList.toggle("pzgray", name === "iwpause");
  sh.classList.toggle("pz", name === "iwpause");
  // a sheet opened from a sheet: remember the one before, for the back arrow
  if (!goingBack && wasOpen && SHCUR && SHEET && name !== SHEET) SHSTK.push(SHCUR);
  if (!wasOpen) SHSTK = [];
  SHCUR = [title, sub, html, opts]; SHEET = name;

  sh.classList.toggle("tall", !!opts.tall);
  sh.classList.toggle("ios", !!opts.ios);
  if (opts.titleHtml) $(".shd h3", sh).innerHTML = opts.titleHtml; else $(".shd h3", sh).textContent = title;
  $(".shd p", sh).textContent = sub || ""; $(".shd p", sh).hidden = !sub;
  $(".shd .shr", sh).innerHTML = opts.right || "";
  body.innerHTML = html; if (!opts.keep) body.scrollTop = 0;
  sh.style.transform = ""; $("#scrim").classList.add("on"); sh.classList.add("on");
  if (opts.bottom) body.scrollTop = body.scrollHeight;
  ringAnim(body);

  sh.classList.toggle("lst", name === "iwlist" && !goingBack && !wasOpen);
  if (name === "iwlist") $$("#sheet .iw-lr").forEach((b, k) => b.style.setProperty("--k", k));
  // big lists: let the sheet slide up first, then the rows ease in
  if (!wasOpen && !goingBack && opts.tall) {
    sh.classList.remove("rise"); void sh.offsetWidth; sh.classList.add("rise");
    $$(".sbody .iw-lr, .sbody .xp-r", sh).slice(0, 14).forEach((b, k) => b.style.setProperty("--k", k));
  }
  if (name === "iwdel") sh.classList.add("pz", "pzd"); else sh.classList.remove("pzd");
  sh.classList.toggle("ntn", name === "note");
  sh.dataset.n = opts.name || "";
  sh.classList.toggle("stk", SHSTK.length > 0 && opts.name !== "sspick");   // the back arrow; Superset has none (Nit, 20 Dec)
  sh.classList.toggle("mid", IWMID.includes(name));
}
function closeSheet() {
  $("#sheet").classList.remove("mid"); document.body.classList.remove("pzgray");
  SHSTK = []; SHCUR = null; N4WQ = null; SHEET = null;
  if (GP) gpClose();
  $("#sheet").classList.remove("on"); $("#scrim").classList.remove("on"); $("#sheet").style.transform = "";
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
}
(function sheetDrag() {
  let y0 = null, dy = 0;
  document.addEventListener("touchstart", e => { if (!e.target.closest(".grab,.shd") || !$("#sheet").classList.contains("on")) return; y0 = e.touches[0].clientY; dy = 0; $("#sheet").style.transition = "none"; }, { passive: true });
  document.addEventListener("touchmove", e => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); $("#sheet").style.transform = "translateY(" + dy + "px)"; }, { passive: true });
  document.addEventListener("touchend", () => { if (y0 == null) return; y0 = null; const sh = $("#sheet"); sh.style.transition = ""; if (dy > 110) closeSheet(); else sh.style.transform = ""; });
})();

// ----- reading the plan -----
const dayKeyFor = d => DAYMAP[dow(d)];
const exFor = it => { const e = getEx(it.ex); return e ? Object.assign({}, e, it.r ? { r: it.r } : {}) : null; };
const tagsOf = id => TAGS[id] || ((S.exo[id] && S.exo[id].custom && S.exo[id].tags && S.exo[id].tags.length) ? S.exo[id].tags : [(getEx(id) || {}).m || "Other"]);
function itemsForDay(dk, d) { return planFor(dk).map(it => { const n = setsFor(it, d); return Object.assign({}, it, { n: d === today() && typeof brainSets === "function" ? brainSets(n, d) : n }); }); }   // 15.32: bad sleep, deload and comeback weeks change today's sets
function ssLabels(items) { const out = [], seen = {}; items.forEach(it => { if (!it.ss) { out.push(""); return; } seen[it.ss] = (seen[it.ss] || 0) + 1; out.push(it.ss + seen[it.ss]); }); return out; }
function partnerIndex(items, i) { const it = items[i]; if (!it || !it.ss) return -1; for (let j = 0; j < items.length; j++) if (j !== i && items[j].ss === it.ss) return j; return -1; }
function lastFinishedBefore(d) { const l = sessionsSorted().filter(s => s.endTs && s.d < d); return l.length ? l[l.length - 1] : null; }

// thumbnails: the body map, cropped, with the exercise's muscles lit up
// exercises you made yourself have no painting of their own: they use the painting of their main muscle
// 15.52: the neck has its own pictures (n1), only the neck is lit; and an exercise with no muscle, or one we have no picture for, shows the plain body
const MPIC = ["Abs", "Adductors", "Biceps", "Calves", "Chest", "Forearms", "Front Delts", "Glutes", "Hamstrings", "Lats", "Lower Back", "Obliques", "Quads", "Rear Delts", "Side Delts", "Traps", "Triceps", "Upper Back"];
const mThumbSrc = m => m === "Neck" ? "pictures/muscles-small/Neck.webp" : MPIC.includes(m) ? "pictures/muscles-small/" + encodeURIComponent(m) + ".webp" : MPIC.includes(MPART[m]) ? "pictures/muscles-small/" + encodeURIComponent(MPART[m]) + ".webp" : "pictures/muscles-small/No%20muscle.webp";
const MPART = { "Upper Chest": "Chest", "Mid Chest": "Chest", "Lower Chest": "Chest", "Upper Abs": "Abs", "Lower Abs": "Abs", Abductors: "Glutes", "Outer Calf": "Calves", "Inner Calf": "Calves" };
const exThumbSrc = exId => exId === "neck_ext" ? "pictures/muscles-small/Neck%20back.webp" : /^neck_/.test(exId) ? "pictures/muscles-small/Neck.webp" : EXMAP[exId] ? "pictures/exercises-small/" + exId + ".webp" : mThumbSrc(tagsOf(exId)[0]);
function thumbFor(exId) { return '<img class="ti" loading="lazy" decoding="async" alt="" src="' + exThumbSrc(exId) + '">'; }
function muscleThumb(m) { return '<img class="ti" loading="lazy" decoding="async" alt="" src="' + mThumbSrc(m) + '">'; }

function rirFor(ex, it, week, n) { const d = rirTargets(ex, it, week, n); if (it.rirs) for (let k = 0; k < n; k++) if (it.rirs[k] != null) d[k] = it.rirs[k]; return d; }
// first-time starting weights (kg; dumbbells are per hand). Light on purpose: week 1 and 2 stop with 3 reps left.
const START = { squat: 40, smith_squat: 30, leg_press: 60, leg_press_high: 50, bulgarian: 8, leg_ext: 25, leg_curl: 25, rdl: 40, good_morning: 20, hip_thrust: 40, abductor: 30, calf_standing: 30, calf_seated: 20, lunge: 8, neck_flex: 5, neck_side: 2.5,
  inc_smith_press: 30, inc_db_press: 14, flat_db_press: 16, mach_inc_press: 30, mach_inc_fly: 25, cable_fly_low: 7.5, pec_deck: 25, flat_smith: 35, preacher_curl: 8, incline_curl: 7.5, db_curl: 10, rope_hammer: 15, cable_curl: 15, hammer_curl: 10,
  tri_overhead: 15, tri_pushdown: 20, rope_pushdown: 17.5, skullcrusher: 8, reverse_curl: 6, wrist_curl: 8, pulldown: 40, pulldown_close: 40, rope_pullover: 15, chest_sup_row: 14, cable_row: 40, db_row: 18, straight_arm: 15, y_raise: 2.5, shrug: 16,
  cable_ohp_1arm: 7.5, bb_ohp: 25, db_ohp: 12, cable_lat_raise: 5, db_lat_raise: 6, rev_pec_deck: 20, face_pull: 15, cable_crunch: 25 };
// ----- targets for the live workout -----
const TGT = {};
function rowsFor(sess, i) {
  const it = sess.items[i], ex0 = exFor(it); if (!ex0) return null;
  const key = sess.id + ":" + i + ":" + it.ex + ":" + it.n + ":" + (it.r || ex0.r).join("-");
  const week = programWeek(sess.d), day = brainDay(sess.d);
  if (!TGT[key]) {
    const rt0 = brainRir(rirFor(ex0, it, week, it.n), ex0, sess.d);
    const prev = lastFinishedBefore(sess.d), gap = prev ? daysBetween(prev.d, sess.d) : 0;
    // 15.32: the brain (app/brain.js) picks the weight and reps
    let b = brainTargetCtx(ex0, brainHist(it.ex, sess.id), { sets: it.n, gap, light: !!it.light, rirT: rt0, d: sess.d, day });
    if (b.kg == null && ex0.eq !== "bw" && START[it.ex]) b = Object.assign({}, b, { kg: START[it.ex], guess: true, reason: (brainDayNote(sess.d) ? brainDayNote(sess.d) + " " : "") + "First time on this one. Start at " + fmtKg(START[it.ex]) + " kg" + (ex0.eq === "db" ? " in each hand" : "") + " and stop with 2 to 3 reps left. If that is clearly too light or too heavy, type what you really used and the next sets fix themselves." });
    TGT[key] = b;
  }
  const base = TGT[key], ex = base.r ? Object.assign({}, ex0, { r: base.r }) : ex0;   // a 4-week rep range after a plateau (T18)
  const rirT = brainRir(rirFor(ex, it, week, it.n), ex, sess.d), logged = loggedByIdx(sess, it.ex);
  const live = liveRows(Object.assign({}, ex, { step: 0 }), base, logged, rirT);   // 15.34: weight changes inside a session come from the brain below, not the old fixed steps
  if (!setOn("smart")) { live.rows.forEach(r => { if (!r.done) { r.kg = base.kg; r.adjusted = false; } }); live.events = []; }
  if (it.rr) live.rows.forEach((r, k) => { if (it.rr[k]) { r.lo = it.rr[k][0]; r.hi = it.rr[k][1]; } });
  // exact reps for every set still to do. A weight you type yourself gets its own reps (any weight, up to 30 reps).
  const done = Object.values(logged).filter(x => x.reps > 0).sort((a, b) => a.idx - b.idx), ref = done[done.length - 1];
  live.rows.forEach((r, k) => {
    if (r.done) { const st = logged[k]; if (st && st.tReps != null) { r.reps = st.tReps; if (st.tKg != null) r.kg = st.tKg; } return; }
    const D = DRAFT[sess.id + ":" + i + ":" + k] || {}, typed = ex.eq === "bw" ? null : numIn(D.kg), own = typed != null && typed > 0 && typed !== r.kg;
    if (own) r.kg = typed;
    let n = null;
    if (ref) {
      const extra = Math.floor(Math.max(0, k - ref.idx - 1) / 2), refRir = ref.rir != null ? ref.rir : (rirT[ref.idx] != null ? rirT[ref.idx] : 2);
      if (ex.eq === "bw" || !r.kg || !ref.kg) n = ref.reps + (refRir - r.rir) - extra;
      else { const e = brainSetE1(Object.assign({}, ref, { rir: refRir }), null, ex); n = e.e1 ? brainRepsAt(e.e1, r.kg, r.rir, ex) - extra : (r.kg === ref.kg ? ref.reps - extra : null); }
    } else if (own && base.e1) n = brainRepsAt(base.e1, r.kg, r.rir, ex);
    else if (r.reps != null) n = r.reps;
    if (n == null) n = own ? null : Math.round((r.lo + r.hi) / 2);
    if (n == null) { r.reps = r.reps != null ? r.reps : r.lo; return; }
    // 15.34: the next sets would fall under the range. Your own weight: say what to expect. The planned weight: go lighter so the sets stay in the range.
    // 15.34: much easier than planned: the next sets go up (at most 2 steps), staying in the range
    if (ref && ref.kg > 0 && ex.eq !== "bw" && !own && setOn("smart") && n > r.hi + 1) {
      const e0 = brainSetE1(Object.assign({}, ref, { rir: ref.rir != null ? ref.rir : 2 }), null, ex), e = e0.e1 || e0.show, extra = Math.floor(Math.max(0, k - ref.idx - 1) / 2), st = ex.step || 2.5;
      let w = r.kg, steps = 0; if (e) while (steps < 2 && brainRepsAt(e, Math.round((w + st) * 100) / 100, r.rir, ex) - extra >= r.lo) { w = Math.round((w + st) * 100) / 100; steps++; }
      if (w > r.kg) { if (!live.events.some(x => x.up)) live.events.push({ k: ref.idx, ts: ref.ts, up: 1, text: "Set " + (ref.idx + 1) + " was easier than planned, so the next sets go up to " + fmtKg(w) + " kg.", from: r.kg, to: w }); r.kg = w; r.adjusted = true; n = brainRepsAt(e, w, r.rir, ex) - extra; }
    }
    if (ref && ref.kg > 0 && ex.eq !== "bw" && n < r.lo - 1 && (own || setOn("smart"))) {
      const e0 = brainSetE1(Object.assign({}, ref, { rir: ref.rir != null ? ref.rir : 2 }), null, ex), e = e0.e1 || e0.show, extra = Math.floor(Math.max(0, k - ref.idx - 1) / 2), st = ex.step || 2.5;
      let w = r.kg; if (e) while (w - st >= st && brainRepsAt(e, w, r.rir, ex) - extra < r.lo) w = Math.round((w - st) * 100) / 100;
      const nw = e ? brainRepsAt(e, w, r.rir, ex) - extra : null;
      if (own) { if (w < r.kg && !live.events.some(x => x.own)) live.events.push({ k: ref.idx, ts: ref.ts, own: 1, text: "At " + fmtKg(r.kg) + " kg the next sets will be about " + Math.max(1, n) + " reps. To stay in " + r.lo + " to " + r.hi + ", use " + fmtKg(w) + " kg." }); }
      else if (w < r.kg && nw != null) { if (!live.events.some(x => x.drop)) live.events.push({ k: ref.idx, ts: ref.ts, drop: 1, text: "Set " + (ref.idx + 1) + " was harder than planned, so the next sets drop to " + fmtKg(w) + " kg to stay in " + r.lo + " to " + r.hi + " reps.", from: r.kg, to: w }); r.kg = w; r.adjusted = true; n = nw; }
    }
    const topK = Math.max(r.hi, base.reps && base.reps[k] != null ? base.reps[k] : 0);   // a big next jump lets reps go past the top (T12)
    r.reps = own ? Math.max(1, Math.min(BRAIN.maxPredReps, n)) : Math.max(ref ? Math.min(r.lo, n) : r.lo, Math.min(topK, n));   // 15.35: after a real set, show the honest number even if it is 1 under the range
    if (own) r.own = 1;
  });
  // 15.36: Nit asked for no suggested numbers on 22 Dec 2026 (first day of plan v3). He types his own.
  if (sess.d === "2026-12-22") live.rows.forEach(r => { if (!r.done) { r.kg = null; r.reps = null; } });
  return { ex, base, rirT, logged, rows: live.rows, events: live.events };
}
function loggedByIdx(sess, exId) { const out = {}; sessionSets(sess.id).filter(x => x.exId === exId).forEach(x => { out[x.idx] = x; }); return out; }
function warmLogged(sess, exId) { const out = {}; sessionAllSets(sess.id).filter(x => x.exId === exId && x.w).forEach(x => { out[x.idx] = x; }); return out; }

// ===== render =====
function blurAll() { const a = document.activeElement; if (a && a !== document.body && a.blur && !(a.closest && a.closest("#sheet"))) a.blur(); }
// 15.45 (Nit, 24 Dec: "even the navigation bar is lagging too much"): every tab used to be built again, with all its pictures, on every tap.
// Now each tab keeps its own screen ("pane"). The one you see is #main, the others wait, already built. A tap only swaps them.
// PGEN goes up when something may have changed; a pane of an older PGEN is built again, quietly, once the finger has been off for a moment.
const PANE = {}; let PGEN = 1, TABSW = false, PWT = 0, PTOUCH = 0;
["touchstart", "touchmove", "touchend"].forEach(k => document.addEventListener(k, () => { PTOUCH = Date.now(); }, { passive: true }));
const paneOk = p => !!p && p.__gen === PGEN && p.__ev === EV.length && p.__day === today();
function paneOf(t) { let p = PANE[t]; if (!p) { p = document.createElement("div"); p.className = "scr tpane tpark"; p.__tab = t; PANE[t] = p; $("#main").after(p); bindCompact(p); } return p; }
function paneShow(t) {
  const cur = $("#main"), old = cur.__tab; if (old === t) return cur; if (!old) { cur.__tab = t; PANE[t] = cur; cur.classList.add("tpane"); return cur; }
  const p = paneOf(t); cur.__y = cur.scrollTop; cur.id = ""; cur.classList.add("tpark"); p.id = "main"; p.classList.remove("tpark"); if (p.__y != null) p.scrollTop = p.__y; return p;
}
const paneHTML = t => t === "dashboard" ? vDash4() : t === "workout" ? vWorkout5() : vProgress();
const vProgress = () => '<div class="n4"></div>';   // 15.55 (Nit): the Progress tab stays in the bar, its page is empty until the new design is picked
function paneFill(p, t) { p.innerHTML = paneHTML(t); p.dataset.tab = t; p.__gen = PGEN; p.__ev = EV.length; p.__day = today(); }
function paneWarm() {   // build the tabs he is not looking at, one at a time, only when nothing is going on
  clearTimeout(PWT); PWT = setTimeout(function go() {
    if (document.hidden || Date.now() - PTOUCH < 700 || SHEET || LG.run || document.body.classList.contains("ringing")) { PWT = setTimeout(go, 500); return; }
    const t = ["workout", "levels", "dashboard"].find(x => x !== TAB && !paneOk(PANE[x]) && !(PANE[x] || {}).__bad); if (!t) return;
    const now = TAB, cur = $("#main"), p = paneOf(t);
    try { cur.id = ""; p.id = "main"; TAB = t; paneFill(p, t); } catch (e) { console.error(e); p.__gen = PGEN; p.__ev = -1; p.__bad = 1; } finally { TAB = now; p.id = ""; cur.id = "main"; }
    PWT = setTimeout(go, 350);
  }, 900);
}
// Draws the tab that is open, then the page over it
function render() {
  if (!TABSW) PGEN++; PGLOOK = !PAGE || LOOKPG.test(PAGE.kind);
  clearWeekCache(); clearDayCache(); blurAll(); if (GP && !SHEET) gpClose();
  if (!isStandalone() && !/dev/.test(location.search)) { $("#main").innerHTML = vInstall(); $("#tabs").hidden = true; return; }
  const m = paneShow(TAB), keep = m.dataset.tab === TAB ? m.scrollTop : (SCROLL[TAB] || 0), ok = TABSW && paneOk(m);
  m.classList.toggle("tseen", ok); if (!ok) { paneFill(m, TAB); m.scrollTop = keep; } ringAnim(m);   // a tab that was already there doesn't raise its bars again, like Apple's
  m.__sc = null; edgeBind(m); paneWarm(); LASTY = m.scrollTop; ACC = 0; FOLDLOCK = Date.now() + 400; if (keep < 40) document.body.classList.remove("tsmall");
  $$("#tabs [data-tab]").forEach(b => b.classList.toggle("on", b.dataset.tab === TAB)); tabsPill();
  renderPage();
  iwFold();
  if (TAB === "dashboard") n7warm();
}
// Draws the page over the tabs (PAGE), or takes it away when PAGE is null
function renderPage(keepScroll) {
  if (PAGE && PAGE.kind === "log" && !activeSession()) { PAGE = null; STACK = []; }   // the workout is over
  clearWeekCache(); clearDayCache(); IWRC++;
  if (!PAGE && N4PSRET) { const v = N4PSRET; setTimeout(() => { if (N4PSRET === v && !PAGE) N4PSRET = null; }, 0); }
  const pg = $("#page"), y = pg.scrollTop, K = PAGE && PAGE.kind; blurAll();
  if (KP && K !== "log") { KP = null; document.body.classList.remove("kpon"); $("#kp").classList.remove("on"); }
  document.body.classList.toggle("pageon", !!PAGE); pg.classList.toggle("on", !!PAGE); $("#tabs").hidden = !!PAGE;
  if (PAGE) {
    pg.innerHTML = K.startsWith("n4") ? vPage4(K) : K === "preview" ? vPreview(PAGE.dayKey) : K === "log" ? vLog() : K === "muscle" ? vMuscle(PAGE.m)
      : K === "iwhx" ? vIwHist() : K === "iwrec" ? vIwRec() : K === "wsum" ? vWSum(PAGE.id) : K === "wlog" ? vWLog(PAGE.id) : "";
    pg.dataset.c = PGC[K] || "";
  }
  paintMini();
  if (PAGE) {
    rsgBind(pg); ringAnim(pg); edgeBind(pg);
    if (keepScroll) pg.scrollTop = y;
    if (K === "log" && setOn("keepAlive")) wakeOn();
    if (K === "n4weighin") { PAGE.wv = null; n4wtop(); n4wiMount(); }
    if (K === "iwhx") iwHxBind();
    if (K === "iwrec") requestAnimationFrame(iwRecGlow);
    if (K === "wsum") pg.scrollTop = 0;
    if (K === "wlog") wlNav();
  } else if (!IWFALL) pg.classList.remove("vup");
  iwPortal(); requestAnimationFrame(iwStack); iwClkGo(); n6wpause();
}
// 15.53 speed: going back to a tab nothing has changed on shows it as it stood, not a new drawing of it (that was the heavy "back": every ring and
// bar rose again, and all the other tabs were built again too). Only after pages that just show things; settings, plans and the like draw it new.
const LOOKPG = /^n4(score|sets|ex|workouts|mon|scale|wgrp|lats|sdelts|m_\w+|h_.+)$|^wlog$/; let PGLOOK = true;
const homeSame = () => { const ok = PGLOOK && paneOk($("#main")) && $("#main").dataset.tab === TAB; PGLOOK = true; return ok; };
// Opens a page over the one that is open. p: { kind, ...what it shows }
function openPage(p) {
  const from = PAGE, pg = $("#page");
  if (from && N7KEEP.test(from.kind)) { from._dom = n7away(pg); from._y = from._dom.y; }           // keep the page as it stands, so back is instant
  else if (from) from.__snap = { h: pg.innerHTML, y: pg.scrollTop, c: pg.dataset.c || "" };         // a picture of it for the swipe back
  n6openTone(p);
  if (/^n4h_/.test(p.kind || "") && N4ST[p.kind]) N4ST[p.kind].avg = false;
  if (!LOOKPG.test(p.kind)) PGLOOK = false;
  if (from) STACK.push(from); else { SCROLL[TAB] = $("#main").scrollTop; pg.__slideAt = Date.now(); }
  PAGE = p; closeSheet(); pg.scrollTop = 0; renderPage();
}
ACT.pageBack = () => {
  const pg = $("#page"); underHide();
  if (PAGE && PAGE._r0 && N4ST[PAGE.kind]) N4ST[PAGE.kind].r = PAGE._r0;   // a page that was opened for one day goes back to its own range
  const usable = n7ok(STACK[STACK.length - 1]);
  PAGE = STACK.pop() || null; pg.scrollTop = 0;
  const kept = PAGE && PAGE._dom; if (kept) PAGE._dom = null;
  if (usable) n7putBack(kept); else { if (kept) kept.h.remove(); renderPage(); }
  if (!PAGE && !homeSame()) { const y = $("#main").scrollTop; render(); $("#main").scrollTop = y; }
  if (!PAGE && N4PSRET) n4psOpen(N4PSRET);                                  // back to the Profile sheet it was opened from
  if (PAGE && PAGE._y && /^n4(sets|ex|workouts|mon|scale|wgrp|m_\w+)$/.test(PAGE.kind)) {
    pg.querySelectorAll(".n4-list").forEach(l => { l.style.contentVisibility = "visible"; }); pg.scrollTop = PAGE._y;
  }
  if (usable) { pg.scrollTop = kept.y; if (/^n4h_/.test(PAGE.kind)) requestAnimationFrame(iwStack); }
};
const nav = (title, right) => '<div class="nav"><button class="back" data-a="pageBack">' + I.back + "</button><h3>" + esc(title) + "</h3>" + (right || '<span style="width:44px"></span>') + "</div>";
function vInstall() {
  return '<div class="head"><div class="title">NitFit</div></div><div class="body-pad"><div class="card" style="padding:18px;margin-top:16px"><b>Open NitFit from its own icon.</b>'
    + '<ol class="ol" style="margin-top:10px"><li>Tap <b>Share</b> at the bottom of Safari.</li><li>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</li><li>Open <b>NitFit</b> from the new icon.</li></ol></div></div>';
}
function head(title, eyebrow, icons) {
  return '<div class="head">' + (eyebrow ? '<div class="eyebrow">' + esc(eyebrow) + "</div>" : "") + '<div class="trow"><div class="title">' + esc(title) + '</div><div class="icons">' + (icons || "") + "</div></div>";
}

// ===== Dashboard =====
let WSC = {};
function clearWeekCache() { WSC = {}; }
// ===== Daily training score. Built from Nit's own rules, Dec 2026. =====
// 85 points for doing the plan properly, 15 more for records and extra work. Hard cap 100.
// A rest day gets no score at all, so it never drags the week down.
const DRC = {};
function clearDayCache() { for (const k in DRC) delete DRC[k]; }
// Seven thin day bars with the weekday letters under them.
function ringSvg(size, stroke, frac, color) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, f = Math.max(0, Math.min(1, frac));
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + " " + size + '"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="var(--chip)" stroke-width="' + stroke + '"/>'
    + '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="' + stroke + '" stroke-linecap="round" stroke-dasharray="' + (c * f).toFixed(1) + " " + c.toFixed(1) + '" transform="rotate(-90 ' + size / 2 + " " + size / 2 + ')"/></svg>';
}
function ring(label, val, tgt, size, color, big) {
  return '<div class="ring' + (big ? " bigr" : "") + '"><div class="rv">' + ringSvg(size, big ? 4 : 3.5, tgt ? val / tgt : 0, color) + "<div><b>" + val + "</b><small>" + Math.max(0, tgt - val) + " left</small></div></div>"
    + '<div class="rl">' + label + '</div><div class="rt">' + tgt + " target</div></div>";
}
// ===== Dashboard (Apple style) =====
// ===== Home screen =====
// ===== Training score page =====
// Paint the empty ring first, then hand both the arc and the arrow their final value.
// The two rAFs guarantee the browser has drawn frame zero, so the transition always
// runs instead of snapping straight to the end.
let RINGT = 0;
function ringAnim(root) {
  const list = (root || document).querySelectorAll("svg.dsv[data-f]");
  if (!list.length) return;
  let any = false;
  list.forEach(sv => { if (sv.__ran) return; sv.__ran = 1; any = true;
    const arc = sv.querySelector(".arc"), bg = sv.querySelector(".dbg"), c = arc && parseFloat(arc.getAttribute("stroke-dasharray"));
    if (c) arc.style.strokeDashoffset = "calc(" + c + "px - " + (c - sv.dataset.off).toFixed(3) + "px * var(--rg))";
    if (bg) bg.style.transform = "rotate(calc(" + sv.dataset.rot + "deg * var(--rg)))"; });
  if (!any) return;
  document.body.classList.add("ringing");
  clearTimeout(RINGT); RINGT = setTimeout(() => document.body.classList.remove("ringing"), 1050);
  // 14.7: a page that is still sliding in starts its rings once it has settled, so the ring and the slide
  // never fight for the same frames (that was the stutter Nit saw)
  const wait = root && root.__slideAt ? Math.max(0, 380 - (Date.now() - root.__slideAt)) : 0;
  if (wait) { clearTimeout(RINGT); RINGT = setTimeout(() => document.body.classList.remove("ringing"), 1050 + wait); }
  setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(() => {
    list.forEach(sv => {
      if (sv.__set) return; sv.__set = 1;
      const arc = sv.querySelector(".arc"), bg = sv.querySelector(".dbg");
      if (arc || bg) sv.style.setProperty("--rg", 1);
    });
  })), wait);
}
const PGC = { score: "sc", sets: "sets", exlist: "ex", workouts: "wo", allwo: "wo", wohabit: "wo", session: "wo",
  scale: "bd", waist: "bd", wtrend: "bd", muscle: "bd", weighin: "hb", exercise: "str" };
// the soft fade at the top belongs to scrolling, not to sitting still
function edgeBind(el) {
  if (el.__edge) return edgeTick(el); el.__edge = 1;
  el.addEventListener("scroll", () => edgeTick(el), { passive: true });
  edgeTick(el);
}
function edgeTick(el) {
  const on = el.scrollTop > 6;
  if (el.__sc === on) return;                      // nothing changed, so touch nothing
  el.__sc = on;
  el.classList.toggle("scrolled", on);
  document.body.classList.toggle("anyscroll", on);
}
let SPD = null;                                   // which day the score page is showing
const spDate = () => SPD || today();
function spGo(n) {
  const d = addDays(spDate(), n);
  if (d > today()) return;                        // never walk into a day that has not happened
  SPD = d; renderPage();
}
// swipe: left goes back a day, right goes forward
let SPX = 0, SPY = 0;
document.addEventListener("touchstart", e => { if (!PAGE || PAGE.kind !== "score" || !e.touches[0]) return; SPX = e.touches[0].clientX; SPY = e.touches[0].clientY; }, { passive: true });
document.addEventListener("touchend", e => {
  if (!PAGE || PAGE.kind !== "score" || !SPX || !e.changedTouches[0]) return;
  const dx = e.changedTouches[0].clientX - SPX, dy = e.changedTouches[0].clientY - SPY;
  SPX = 0;
  if (Math.abs(dx) < 56 || Math.abs(dy) > Math.abs(dx) * 0.7) return;
  spGo(dx < 0 ? 1 : -1);
}, { passive: true });

// ===== Detail pages, built from Nit's designs =====
const NRG = {};                                   // which range each page is on
const NRGD = { D: 1, W: 7, M: 30, Y: 365 };
const rngFrom = (k, def) => NRG[k] || def || "W";
const rangeDates = r => { const d = today(); return { from: addDays(d, -(NRGD[r] - 1)), to: d }; };
ACT.rngSet = el => {
  const k = el.dataset.k, v = el.dataset.v; if (NRG[k] === v) return;
  NRG[k] = v; haptic(); rsgPaint(el.closest(".rsg"), el); renderPage(true);
};
// The range switcher. Same glass thumb, same spring and squish as the bottom bar.
function rsg(key, opts, cur) {
  return '<div class="rsg" data-k="' + key + '"><i class="rth"></i>'
    + opts.map(o => '<button class="' + (o === cur ? "on" : "") + '" data-a="rngSet" data-k="' + key + '" data-v="' + o + '">' + o + "</button>").join("") + "</div>";
}
function rsgPaint(g, on, jump) {
  if (!g) return; const th = $(".rth", g); if (!th) return;
  on = on || $("button.on", g) || $("button", g);
  $$("button", g).forEach(b => b.classList.toggle("on", b === on));
  if (jump) th.style.transition = "none";
  th.style.width = on.offsetWidth + "px"; th.style.setProperty("--x", on.offsetLeft + "px");
  if (jump) { th.offsetWidth; th.style.transition = ""; }
  else { th.classList.remove("sq"); void th.offsetWidth; th.classList.add("sq"); }
}
// Drag it like the bottom bar: the thumb swells, follows the finger, snaps home with a spring.
function rsgBind(root) {
  $$(".rsg", root || document).forEach(g => {
    if (g._b) return; g._b = 1;
    const th = $(".rth", g), btns = () => $$("button", g);
    rsgPaint(g, null, true);
    const localX = e => e.clientX - g.getBoundingClientRect().left;
    const near = x => { let best = null, d = 1e9; btns().forEach(b => { const k = Math.abs(b.offsetLeft + b.offsetWidth / 2 - x); if (k < d) { d = k; best = b; } }); return best; };
    let D = null;
    g.addEventListener("pointerdown", e => {
      D = { id: e.pointerId, x0: e.clientX, drag: false, hov: null };
      D.t = setTimeout(() => { if (D) { D.drag = true; g.classList.add("held"); haptic(); } }, 150);
    });
    g.addEventListener("pointermove", e => {
      if (!D || D.id !== e.pointerId) return;
      if (!D.drag && Math.abs(e.clientX - D.x0) > 6) { clearTimeout(D.t); D.drag = true; g.classList.add("held"); haptic(); }
      if (!D.drag) return;
      const x = localX(e), w = th.offsetWidth, lim = g.clientWidth - w - 3;
      th.style.transition = "none"; th.style.setProperty("--x", Math.max(3, Math.min(lim, x - w / 2)) + "px");
      const h = near(x); if (h !== D.hov) { haptic(); D.hov = h; btns().forEach(b => b.classList.toggle("on", b === h)); }
      e.preventDefault();
    });
    const end = () => {
      const d = D; D = null; if (!d) return; clearTimeout(d.t);
      g.classList.remove("held"); th.style.transition = "";
      if (!d.drag || !d.hov) { rsgPaint(g, null, false); return; }
      rsgPaint(g, d.hov); const k = g.dataset.k, v = d.hov.dataset.v;
      if (NRG[k] !== v) { NRG[k] = v; setTimeout(() => renderPage(true), 60); }
    };
    g.addEventListener("pointerup", end); g.addEventListener("pointercancel", end);
    g.addEventListener("click", e => { if (e.target.closest("button") && g.classList.contains("held")) { e.stopPropagation(); e.preventDefault(); } }, true);
  });
}
// ---- page chrome ----
const npHead = (title, sub, right) => '<div class="nph"><div class="nphr"><button class="nbk press" data-a="pageBack" aria-label="Back">' + I.back + "</button>" + (right || "") + '</div><h1>' + esc(title) + "</h1>" + (sub ? "<p>" + esc(sub) + "</p>" : "") + "</div>";
const npTotal = (label, value, unit, sub, blue) => '<div class="npt"><span>' + label + '</span><div class="nptv' + (blue === false ? "" : " bl") + '">' + value + (unit ? "<small>" + unit + "</small>" : "") + "</div>" + (sub ? "<em>" + sub + "</em>" : "") + "</div>";
const npH2 = t => '<h2 class="nph2">' + esc(t) + "</h2>";
const npRow = (act, extra, name, sub, right) => '<button class="nprw press" data-a="' + act + '"' + (extra || "") + '><div class="m"><b>' + esc(name) + "</b>" + (sub ? "<span>" + esc(sub) + "</span>" : "") + "</div><em>" + right + "</em>" + I.chev + "</button>";
const npCard = inner => '<div class="npc">' + inner + "</div>";
// ---- charts ----
// ---- shared maths ----
function setsIn(from, to, filter) { return Object.values(S.sets).filter(x => !x.w && x.d >= from && x.d <= to && (!filter || filter(x))); }
function finSessions() { return sessionsSorted().filter(s => s.endTs && sessionSets(s.id).length); }
// 15.39 (Nit, 23 Dec): the time of a workout, one answer for the whole app. It counts from the first set to the last set you
// ticked, so a workout left open can't grow. A gap of more than 45 minutes between two sets is time away and isn't counted.
// Worked out from the log each time; nothing saved is changed. ms = the time, a and b = when the first and last set were done.
const SES_AWAY = 45 * 60000;
function sesTime(s) {
  const t = sessionAllSets(s.id).map(x => Date.parse(x.ts)).filter(v => v > 0).sort((a, b) => a - b); let ms = 0;
  for (let i = 1; i < t.length; i++) if (t[i] - t[i - 1] <= SES_AWAY) ms += t[i] - t[i - 1];
  if (t.length) ms = Math.max(60000, ms);   // one set: a minute
  const a = t.length ? new Date(t[0]).toISOString() : s.startTs; return { ms, a, b: t.length ? new Date(t[t.length - 1]).toISOString() : a };
}
const sesMins = s => Math.max(1, Math.round(sesTime(s).ms / 60000));

// ---- Sets ----
// ---- Exercises ----
// ---- Workouts ----
// ---- one session ----
// ---- all workouts ----
// ---- habits ----
// ---- scale weight / waist / weight trend ----
// ---- muscle ----
const MUSCLE_SUB = { D: "Today", W: "Last 7 days", M: "Last 30 days", Y: "" };
function vMuscle(m) {
  const k = "p:m:" + m, r = rngFrom(k), { from } = rangeDates(r), d = today();
  const wk = muscleSets(NRGD[r], d)[m] || 0;
  let h = npHead(m, MUSCLE_SUB[r]) + rsg(k, ["D", "W", "M", "Y"], r);
  h += npTotal("Total", fmtKg(wk), "sets", dShort(from) + " – " + dShort(d) + " " + d.slice(0, 4));
  h += '<div class="npc nmp">' + muscleThumb(m) + "</div>";
  const sets = setsIn(from, d, x => tagsOf(x.exId).includes(m)), by = {};
  sets.forEach(x => { const q = by[x.exId] = by[x.exId] || { n: 0, d: x.d, half: tagsOf(x.exId)[0] !== m }; q.n += q.half ? .5 : 1; if (x.d > q.d) q.d = x.d; });
  const ks = Object.keys(by).sort((a, b) => by[b].n - by[a].n);
  h += npH2("Worked by") + (ks.length ? npCard(ks.map(id => npRow("openEx", ' data-ex="' + id + '"', (getEx(id) || {}).n || id, by[id].half ? "Counts as half" : WEEKDAYS[dow(by[id].d)].slice(0, 3) + " " + dShort(by[id].d), fmtKg(by[id].n) + " sets")).join("")) : npCard('<p class="npem">Nothing logged for this muscle yet.</p>'));
  return h + npPad();
}
// ---- one exercise ----
let MAXH = window.innerHeight;
window.addEventListener("resize", () => { MAXH = Math.max(MAXH, window.innerHeight); });
function fixGap() {
  if (!isStandalone() || innerHeight > innerWidth * 3 || innerWidth > innerHeight) { document.documentElement.style.setProperty("--vgap", "0px"); document.documentElement.classList.remove("gapfix"); return; }
  let pr = document.getElementById("vprobe");
  if (!pr) { pr = document.createElement("div"); pr.id = "vprobe"; pr.style.cssText = "position:absolute;left:-9px;top:0;width:1px;height:100vh;height:100lvh;visibility:hidden;pointer-events:none"; document.documentElement.appendChild(pr); }
  const vis = Math.min(innerHeight, document.documentElement.clientHeight || innerHeight);
  const full = Math.max(screen.height, pr.getBoundingClientRect().height);
  const g = Math.round(full - vis); let gap = g > 10 && g < 80 ? g : 0;
  const a = document.activeElement, typing = a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA");
  if (!gap && (typing || g >= 80) && fixGap.last) gap = fixGap.last; if (gap) fixGap.last = gap;
  document.documentElement.style.setProperty("--vgap", gap + "px"); document.documentElement.classList.toggle("gapfix", gap > 0);
}
const npPad = () => '<div class="nppad"></div>';
// ===== Demo data =====
// Lives in memory only. Nothing is ever written to the event log, so your real
// backup is untouched and switching it off puts the app straight back to empty.
// 15.27 (Nit, 21 Dec): the app starts plain, like a brand new user. Sample weeks only come with the
// hidden test switch ?demo=1 in the address. NF_DEMO tells every other file the same.
let DEMO = /[?&]demo=1/.test(location.search);
const NF_DEMO = DEMO;
const dhash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; };
function demoStart(exId) {
  const e = getEx(exId) || {}, eq = e.eq || "";
  if (eq === "bw") return 0;
  const band = eq === "db" ? [7.5, 22.5] : eq === "cable" ? [15, 45] : eq === "bar" ? [20, 60] : [20, 55];
  const v = band[0] + dhash(exId) * (band[1] - band[0]);
  return Math.round(v / 2.5) * 2.5;
}
function demoFill() {
  if (!DEMO || Object.keys(S.sessions).length) return;
  const d = today(), WEEKS = 52;
  let n = 0;
  for (let back = WEEKS * 7; back >= 0; back--) {
    const x = addDays(d, -back), dk = dayKeyFor(x);
    if (!dk || !planFor(dk).length) continue;
    if (back && dhash(x + "skip") < 0.18) continue;                       // a few missed days, like real life
    const week = Math.floor((WEEKS * 7 - back) / 7);
    const items = itemsForDay(dk, x), sid = "demo-" + x;
    const mins = 48 + Math.round(dhash(x + "t") * 28);
    S.sessions[sid] = { id: sid, d: x, dayKey: dk, name: DAYS[dk].name, demo: 1,
      startTs: x + "T06:10:00.000Z", endTs: x + "T" + String(6 + Math.floor((10 + mins) / 60)).padStart(2, "0") + ":" + String((10 + mins) % 60).padStart(2, "0") + ":00.000Z",
      items: items.map(i => ({ ex: i.ex, sets: i.n, r: i.r })) };
    S.bySession[sid] = [];
    items.forEach((it, ii) => {
      if (dhash(x + it.ex) < 0.1) return;                          // the odd exercise skipped
      const e = getEx(it.ex) || {}, lo = (it.r || e.r || [8, 12])[0], hi = (it.r || e.r || [8, 12])[1];
      const kg = demoStart(it.ex) + Math.floor(week / 8) * 2.5;
      const lazy = dhash(x + "lz");                                // how hard that day felt
      const drop = dhash(x + it.ex + "d") < 0.24 ? 1 + Math.round(dhash(x + it.ex + "d2")) : 0;
      const bonus = dhash(x + it.ex + "b") > 0.91 ? 1 : 0;
      const nSets = Math.max(1, it.n - drop + bonus);
      for (let s = 0; s < nSets; s++) {
        const id = sid + "-" + (n++);
        S.sets[id] = { id, d: x, ts: new Date(Date.parse(x + "T06:12:00.000Z") + S.bySession[sid].length * (mins - 6) / 26 * 60000).toISOString(), sessionId: sid, exId: it.ex, idx: s,
          kg: kg ? Math.round((kg + s * 2.5) * 2) / 2 : 0,
          reps: Math.max(4, Math.round(hi - s - dhash(id) * 2)), p: 0, note: "", rir: Math.min(5, Math.round(dhash(id + "r") * 1.8 + lazy * 3.6)), w: false, q: "clean" };
        S.bySession[sid].push(id); (S.byEx[it.ex] = S.byEx[it.ex] || []).push(id);
      }
    });
    if (!S.bySession[sid].length) { delete S.sessions[sid]; delete S.bySession[sid]; }
  }
  // today Nit felt good and threw in two extra exercises of his own
  const tsid = "demo-" + d;
  if (S.sessions[tsid]) {
    const planned = {}; (S.sessions[tsid].items || []).forEach(i => { planned[i.ex] = 1; });
    const spare = Object.keys(EXMAP).filter(k => !planned[k]).slice(0, 2);
    spare.forEach(ex => {
      const kg = demoStart(ex) || 0;
      for (let s = 0; s < 3; s++) {
        const id = tsid + "-x" + ex + s;
        S.sets[id] = { id, d, ts: d + "T07:20:00.000Z", sessionId: tsid, exId: ex, idx: s,
          kg: kg ? Math.round(kg * 2) / 2 : 0, reps: 10 - s, p: 0, note: "", rir: s === 2 ? 0 : 1, w: false, q: "clean" };
        S.bySession[tsid].push(id); (S.byEx[ex] = S.byEx[ex] || []).push(id);
      }
    });
  }
  // weigh-ins most mornings, waist once a week
  for (let back = WEEKS * 7; back >= 0; back--) {
    const x = addDays(d, -back);
    if (!back || dhash(x + "w") < 0.26) continue;
    const kg = 63.4 + (WEEKS * 7 - back) / (WEEKS * 7) * 1.9 + (dhash(x + "n") - 0.5) * 0.7;
    S.weights[x] = { id: "demo-w-" + x, d: x, kg: Math.round(kg * 10) / 10, bf: null, demo: 1 };
    if (dow(x) === 6) S.waists[x] = { id: "demo-t-" + x, d: x, inch: Math.round((31.6 - (WEEKS * 7 - back) / (WEEKS * 7) * 0.9) * 10) / 10, demo: 1 };
  }
}
let DC = null;
// drag the two-line handle to reorder tiles inside a section
document.addEventListener("pointerdown", e => {
  const hd = e.target.closest(".dcr .hdl"); if (!hd || !DC) return; e.preventDefault();
  const row = hd.closest(".dcr"), list = row.parentElement, si = +list.dataset.sec, y0 = e.clientY; let from = +row.dataset.t, cur = from;
  row.classList.add("drag"); hd.setPointerCapture(e.pointerId);
  const rows = () => $$(".dcr", list), H = row.offsetHeight;
  const mv = ev => {
    const dy = ev.clientY - y0, to = Math.max(0, Math.min(rows().length - 1, from + Math.round(dy / H)));
    row.style.transform = "translateY(" + dy + "px)";
    rows().forEach((r, k) => { if (r === row) return; const shift = (k > from && k <= to) ? -H : (k < from && k >= to) ? H : 0; r.style.transform = shift ? "translateY(" + shift + "px)" : ""; });
    if (to !== cur) { cur = to; haptic(); }
  };
  const up = () => { hd.removeEventListener("pointermove", mv); hd.removeEventListener("pointerup", up); hd.removeEventListener("pointercancel", up);
    const t = DC.secs[si].tiles; const [x] = t.splice(from, 1); t.splice(cur, 0, x); renderPage(true); };
  hd.addEventListener("pointermove", mv); hd.addEventListener("pointerup", up); hd.addEventListener("pointercancel", up);
});
ACT.muscle = el => openPage({ kind: "muscle", m: el.dataset.m });
const dShort = d => +d.slice(8) + " " + MONTHS_LONG[+d.slice(5, 7) - 1].slice(0, 3);
// weighted sets per muscle over the last n days (main muscle 1, others 0.5)
function muscleSets(days, d) {
  const from = addDays(d, -(days - 1)), out = {};
  Object.values(S.sets).forEach(x => { if (x.w || x.d < from || x.d > d) return; tagsOf(x.exId).forEach((m, i) => { out[m] = (out[m] || 0) + (i === 0 ? 1 : 0.5); }); });
  return out;
}
// Rule 7: the score has to show its working.

// ===== Workout tab: dash5.js (15.0) =====
ACT.resume = () => {
  const m = $("#mini"), from = !PAGE && !iwReduce() ? iwRectOf(m) : null;   // the workout grows out of the small bar
  if (from) $("#page").classList.add("vup");
  closeSheet(); closeDialog(); STACK = []; PAGE = { kind: "log" }; LOGI = null; renderPage();
  if (from && PAGE) iwRise(from, m);
};

// ===== Workout preview =====
const XP_PLUS = '<button class="ib xp-new" data-a="newExForm" aria-label="New exercise"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M12 5.5v13M5.5 12h13"/></svg></button>';

// ---- 15.5: make your own exercise (the + at the top of Add Exercise) ----
// Name it, pick the body part, its main muscle and anything else it works. It is saved in your log
// like everything else, shows in the list from then on, and is added straight to where you were adding.
const XF_PART = { "Upper body": ["Chest", "Upper Back", "Lats", "Traps", "Front Delts", "Side Delts", "Rear Delts", "Biceps", "Triceps", "Forearms", "Neck"],
  "Lower body": ["Quads", "Hamstrings", "Glutes", "Adductors", "Calves", "Lower Back"], "Core": ["Abs", "Obliques", "Lower Back"] };
const XF_EQ = [["machine", "Machine"], ["cable", "Cable"], ["db", "Dumbbell"], ["bb", "Barbell"], ["smith", "Smith"], ["bw", "Body"]];
let XF = null;
function xfChips(list, on, act) { return list.map(m => '<button class="xf-c' + (on(m) ? " on" : "") + '" data-a="' + act + '" data-v="' + esc(m) + '">' + esc(m) + "</button>").join(""); }
function xfBody() {
  const parts = Object.keys(XF_PART), others = ALL_MUSCLES.filter(m => m !== XF.main);
  return '<div class="xf">'
    + '<div class="xf-g"><input id="xfName" class="xf-in" placeholder="Exercise name" autocomplete="off" autocorrect="off" maxlength="48" value="' + esc(XF.n) + '"></div>'
    + '<div class="xf-l">Body part</div><div class="xf-seg">' + parts.map(p => '<button class="' + (XF.part === p ? "on" : "") + '" data-a="xfPart" data-v="' + p + '">' + p + "</button>").join("") + "</div>"
    + '<div class="xf-l">Main muscle</div><div class="xf-cs">' + xfChips(XF_PART[XF.part], m => m === XF.main, "xfMain") + "</div>"
    + '<div class="xf-l">Also works <span>optional</span></div><div class="xf-cs">' + xfChips(others, m => XF.also.includes(m), "xfAlso") + "</div>"
    + '<div class="xf-l">Equipment</div><div class="xf-seg xf-seg6">' + XF_EQ.map(q => '<button class="' + (XF.eq === q[0] ? "on" : "") + '" data-a="xfEq" data-v="' + q[0] + '">' + q[1] + "</button>").join("") + "</div>"
    + '<button class="xf-save press" data-a="xfSave"' + (XF.n.trim() && XF.main ? "" : " disabled") + ">Save and add</button></div>";
}
function xfShow(keep) { const t = $("#sheet .sbody"), y = t ? t.scrollTop : 0; openSheet("New Exercise", "", xfBody(), { tall: true, ios: true, keep: true }); if (keep) $("#sheet .sbody").scrollTop = y; }
ACT.newExForm = () => {
  const q = ($("#exSearch") || {}).value || "";
  XF = { n: q.trim() ? q.trim().charAt(0).toUpperCase() + q.trim().slice(1) : "", part: "Upper body", main: null, also: [], eq: "machine", back: PENDING };
  xfShow(); setTimeout(() => { const i = $("#xfName"); if (i && !XF.n) i.focus(); }, 380);
};
document.addEventListener("input", e => { if (e.target.id === "xfName" && XF) { XF.n = e.target.value; const b = $("#sheet .xf-save"); if (b) b.disabled = !(XF.n.trim() && XF.main); } });
const xfRe = () => { const i = $("#xfName"); if (i) XF.n = i.value; xfShow(true); };
ACT.xfPart = el => { XF.part = el.dataset.v; if (!XF_PART[XF.part].includes(XF.main)) XF.main = null; haptic(); xfRe(); };
ACT.xfMain = el => { XF.main = el.dataset.v; XF.also = XF.also.filter(m => m !== XF.main); haptic(); xfRe(); };
ACT.xfAlso = el => { const v = el.dataset.v; XF.also = XF.also.includes(v) ? XF.also.filter(m => m !== v) : XF.also.concat(v); haptic(); xfRe(); };
ACT.xfEq = el => { XF.eq = el.dataset.v; haptic(); xfRe(); };
ACT.xfSave = () => {
  const i = $("#xfName"); if (i) XF.n = i.value; const n = XF.n.trim().replace(/\s+/g, " ");
  if (!n || !XF.main) return;
  const same = allExercises().find(e => e.n.toLowerCase() === n.toLowerCase());
  if (same) { toast("You already have " + same.n); return; }
  const id = "my_" + n.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 24) + "_" + Date.now().toString(36);
  const big = XF.also.length > 0;
  addEvent("exercise.upserted", { exId: id, custom: true, n, m: XF.main, tags: [XF.main].concat(XF.also), eq: XF.eq, kind: big ? "c" : "i", r: big ? [8, 12] : [10, 15], rest: big ? 120 : 75, cue: "" });
  haptic(); PENDING = XF.back; XF = null;
  if (PENDING) { PENDING.ex = id; applyOrAsk(); } else { closeSheet(); toast(n + " saved"); }
};
ACT.addExDay = el => { PENDING = { kind: "add", i: null, day: el.dataset.day }; openSheet("Add Exercise", "Adds it to " + DAYS[el.dataset.day].name, pickerHtml("picked"), { tall: true, ios: true, right: XP_PLUS }); };
ACT.prevMenu = el => { const dk = el.dataset.day; openSheet(DAYS[dk].name, DAYS[dk].sub || "", (activeSession() ? "" : optRow(I.dumb, "Start workout", "", "start", ' data-day="' + dk + '"')) + optRow(I.plus, "Add exercise", "Adds it to this workout from now on", "addExDay", ' data-day="' + dk + '"') + (S.program[dk] ? optRow(I.rotate, "Reset to original plan", "Undo your swaps and changes", "resetDay", ' data-day="' + dk + '"', "red") : "")); };
ACT.resetDay = el => { if (el.dataset.sure !== "1") { el.dataset.sure = "1"; $("b", el).textContent = "Tap again to reset"; return; } addEvent("program.upserted", { dayKey: el.dataset.day, reset: true }); closeSheet(); toast("Back to the original plan"); renderPage(); };
ACT.preview = el => { if (!el.dataset.day) return; openPage({ kind: "preview", dayKey: el.dataset.day }); };
ACT.start = el => {
  if (activeSession()) return ACT.resume();
  const dk = el.dataset.day, d = today();
  addEvent("session.started", { v2: 1, dayKey: dk, name: dayFull(dk), items: itemsForDay(dk, d) });
  haptic(); closeSheet(); STACK = []; PAGE = { kind: "log" }; LOGI = -1; $("#page").scrollTop = 0; renderPage();
};
ACT.emptyWorkout = () => {
  if (activeSession()) return ACT.resume();
  addEvent("session.started", { v2: 1, dayKey: null, name: "Empty Workout", items: [] });
  closeSheet(); STACK = []; PAGE = { kind: "log" }; LOGI = 0; renderPage(); ACT.addEx();
};

// ===== Logging screen =====
function fixDone(s, pre, n) { const done = S.fixDone[s.id] || []; return Array.from({ length: n }, (_, i) => done.includes(pre + i)); }
// every set of exercise i is ticked, planned drop sets too
function exDone(s, i) {
  const it = s.items[i]; if (Object.keys(loggedByIdx(s, it.ex)).length < it.n) return false;
  for (let k = 0; k < (it.n || 0); k++) { const pl = IWDROP[s.id + ":" + i + ":" + k]; if (pl && pl.length) return false; }
  return true;
}
const tallThumb = id => thumbFor(id);
// a move of the warm-up (key w...) or the cool-down (c...) is ticked
ACT.fix = el => {
  const s = activeSession(); if (!s) return;
  const done = (S.fixDone[s.id] || []).slice(), k = el.dataset.k, i = done.indexOf(k);
  if (i >= 0) done.splice(i, 1); else done.push(k);
  addEvent("fix.done", { sessionId: s.id, done }); haptic(); renderPage(true);
  const b = document.querySelector('.iw-row.ph .ck[data-k="' + k + '"]'); if (b && b.closest(".iw-row").classList.contains("done")) iwPop(b);
  if (k[0] === "w" && LOGI === -1 && iwPhDone(s, "w")) setTimeout(() => { if (LOGI === -1 && PAGE && PAGE.kind === "log") iwFlip(1); }, 650);
  // the last move of the cool-down: the workout finishes by itself a few seconds later
  if (k[0] === "c" && LOGI === s.items.length && iwPhDone(s, "c")) setTimeout(() => {
    const t = activeSession(); if (!t || t.id !== s.id || LOGI !== t.items.length || !iwPhDone(t, "c") || SHEET || !PAGE || PAGE.kind !== "log") return;
    toast("Cool-down done. Workout finished."); ACT.finish();
  }, 2600);
};
ACT.goEx = el => { kpClose(true); LOGI = +el.dataset.i; haptic(); $("#page").scrollTop = 0; renderPage(); const on = $("#strip .st.on"); if (on) on.scrollIntoView({ inline: "center", block: "nearest" }); };
ACT.warm = el => { const s = activeSession(), k = s.id + ":" + el.dataset.i; WARM[k] = !WARM[k]; renderPage(true); };
ACT.warmTick = el => {
  const s = activeSession(), i = +el.dataset.i, k = +el.dataset.k, it = s.items[i], st = warmLogged(s, it.ex)[k];
  if (st) addEvent("entity.deleted", { ref: st.id }); else addEvent("set.logged", { sessionId: s.id, exId: it.ex, idx: k, kg: +el.dataset.kg, reps: +el.dataset.r, w: true });
  rebuild(); haptic(); renderPage(true);
};
ACT.tick = el => {
  tickSet(el); iwUnlockAudio();
  const b = document.querySelector('.iw-row.tr[data-i="' + el.dataset.i + '"][data-k="' + el.dataset.k + '"] .ck'); if (b && b.closest(".iw-row").classList.contains("done")) iwPop(b);
};
// every set of exercise i (and of its superset partner p) is done: go to the next one that is not
function goNext(s, i, p) {
  if (!setOn("autoNext") || !exDone(s, i) || (p >= 0 && !exDone(s, p))) return false;
  const n = s.items.findIndex((_, j) => !exDone(s, j)); LOGI = n < 0 ? s.items.length : n;
  toast(n < 0 ? "All exercises done. Cool down next." : "Next: " + (getEx(s.items[n].ex) || {}).n);
  $("#page").scrollTop = 0; renderPage(); return true;
}
function tickSet(el) {
  const s = activeSession(); if (!s) return; if (KP) kpCommit();
  const i = +el.dataset.i, k = +el.dataset.k, it = s.items[i], R = rowsFor(s, i), ex = R.ex;
  if (R.logged[k]) { addEvent("entity.deleted", { ref: R.logged[k].id }); rebuild(); haptic(); renderPage(true); return; }
  const r = R.rows[k], D = DRAFT[s.id + ":" + i + ":" + k] || {};
  let kg = ex.eq === "bw" ? 0 : numIn(D.kg); if (kg == null) kg = r.kg;
  let reps = numIn(D.reps); if (reps == null) reps = r.reps != null ? r.reps : r.lo;
  const part = Math.max(0, Math.round(numIn(D.p) || 0));
  if (ex.eq !== "bw" && kg == null) { kpOpen(i, k, "kg"); return toast("Type the weight first"); }
  if (reps == null || reps <= 0) { kpOpen(i, k, "reps"); return toast("Type your reps"); }
  const pk = s.id + ":" + i + ":" + k, rir = !setOn("rirTrack") ? null : PENDRIR[pk] !== undefined ? PENDRIR[pk] : r.rir; delete PENDRIR[pk]; delete DRAFT[pk];
  addEvent("set.logged", { sessionId: s.id, exId: it.ex, item: i, idx: k, kg, reps: Math.round(reps), p: part, note: D.note || "", rir, tKg: r.kg, tReps: r.reps, tRir: r.rir, q: "clean" });
  kpClose(true); haptic();
  // copied weights below this set give way to whatever Smart Progression picks next
  for (let k2 = k + 1; k2 < it.n; k2++) { const D2 = DRAFT[s.id + ":" + i + ":" + k2]; if (D2 && D2.prop) { delete D2.kg; D2.prop = false; } }
  const lab = ssLabels(s.items)[i], p = partnerIndex(s.items, i), rest = it.light ? 60 : (it.rest || ex.rest);
  if (setOn("ssScroll") && p >= 0 && lab.endsWith("1") && !exDone(s, p)) { LOGI = p; toast("Superset: now " + (getEx(s.items[p].ex) || {}).n); renderPage(); return; }
  if (setOn("ssScroll") && p >= 0 && lab.endsWith("2") && !exDone(s, p)) { if (setOn("restOn")) startRest(rest); LOGI = p; renderPage(); return; }
  if (setOn("restOn")) startRest(rest);
  if (goNext(s, i, p)) return;
  renderPage(true); nextToast(s, i, k);
}
function nextToast(s, i, k) {
  const R2 = rowsFor(s, i), nx = R2.rows.find(r => !r.done), ev = R2.events[R2.events.length - 1]; if (!nx) return;
  const what = (nx.kg ? fmtKg(nx.kg) + " kg × " : "") + nx.reps + (nx.kg ? "" : " reps") + ", " + nx.rir + " left in the tank";
  toast(ev && ev.k === k ? (ev.to > ev.from ? "Too easy. Next set: " : "Too hard. Next set: ") + what : "Next set: " + what);
}
document.addEventListener("change", e => {
  const inp = e.target;
  if (inp.id === "wIn") return saveWeight(inp.value);
  if (inp.id === "entryDate") { if (inp.value) entrySheet(inp.value, ENTRY_K); return; }
  if (inp.dataset && inp.dataset.hsel) { const k = inp.dataset.hsel, cur = (CALM2[k] || today().slice(0, 7)).split("-"); if (inp.dataset.part === "m") cur[1] = pad2(+inp.value); else cur[0] = inp.value; CALM2[k] = cur.join("-"); renderPage(true); return; }
});
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.tagName === "INPUT") e.target.blur(); });
ACT.q = el => { addEvent("set.q", { ref: el.dataset.id, q: el.dataset.v }); haptic(); renderPage(true); };
function editItems(fn) { const s = activeSession(), items = clone(s.items); fn(items); addEvent("session.edited", { sessionId: s.id, items }); }
ACT.addSet = el => {
  const s = activeSession(), i = +el.dataset.i;
  if (s) {   // a new set starts empty, whatever was typed for a set that was here before
    const key = s.id + ":" + i + ":" + s.items[i].n;
    delete IWDROP[key]; delete PENDRIR[key]; delete DRAFT[key]; Object.keys(GV).forEach(g => { if (g.startsWith("dr:" + key + ":")) delete GV[g]; });
  }
  editItems(items => { items[i].n += 1; }); renderPage(true);
};
ACT.targetsSheet = el => {
  const c = ctxOf(el), items = c.day ? planFor(c.day) : activeSession().items, it = items[c.i], ex = exFor(it);
  const n = c.day ? setsFor(it, today()) : it.n, rt = rirFor(ex, it, programWeek(today()), n);
  TED = { c, ex, rows: Array.from({ length: n }, (_, k) => ({ lo: it.rr && it.rr[k] ? it.rr[k][0] : ex.r[0], hi: it.rr && it.rr[k] ? it.rr[k][1] : ex.r[1], rir: rt[k] })), rest: it.rest || ex.rest, restOn: !!it.rest, def: rt };
  paintTargets();
};
function paintTargets(err) {
  const T = TED;
  let h = '<div class="tgh"><span>Set</span><span>Rep Range</span><span>RIR</span></div>' + T.rows.map((r, k) => '<div class="tgr"><button class="sb" data-a="tDel" data-k="' + k + '" aria-label="Remove set">' + (k + 1) + '</button><button class="tin gfield' + (r.hi < r.lo ? " bad" : "") + '" data-a="gpOpen" data-k="t:' + k + ':lo" data-int="1" data-label="Set ' + (k + 1) + ' reps min">' + r.lo + '</button><button class="tin gfield' + (r.hi < r.lo ? " bad" : "") + '" data-a="gpOpen" data-k="t:' + k + ':hi" data-int="1" data-label="Set ' + (k + 1) + ' reps max">' + r.hi + '</button><button class="rir r' + Math.min(6, r.rir) + '" data-a="tRir" data-k="' + k + '">' + r.rir + "</button></div>").join("");
  if (err) h += '<p class="err">' + err + "</p>";
  h += '<button class="addset" data-a="tAdd">' + I.plus + "</button><p class=\"hint\">Tap a set number to remove that set. Tap a RIR badge to change it.</p>";
  h += '<div class="trest"><div class="m"><b>Set Rest Timers</b><span>Use your own rest for this exercise</span></div><button class="sw' + (T.restOn ? " on" : "") + '" data-a="tRestOn"><i></i></button></div>';
  if (T.restOn) h += '<div class="tg"><button data-a="tRest" data-v="-15">− 15 s</button><button class="on" style="pointer-events:none">' + Math.floor(T.rest / 60) + ":" + pad2(T.rest % 60) + '</button><button data-a="tRest" data-v="15">+ 15 s</button></div>';
  h += '<button class="big" style="margin-top:18px" data-a="tSave">Save</button>';
  openSheet("Targets", T.ex.n, h, { name: "targets", keep: true });
}
ACT.tRir = el => { const r = TED.rows[+el.dataset.k]; r.rir = (r.rir + 1) % 5; haptic(); paintTargets(); };
ACT.tAdd = () => { const l = TED.rows[TED.rows.length - 1] || { lo: TED.ex.r[0], hi: TED.ex.r[1], rir: 2 }; TED.rows.push(Object.assign({}, l)); paintTargets(); };
ACT.tDel = el => { if (TED.rows.length < 2) return toast("Keep at least one set"); TED.rows.splice(+el.dataset.k, 1); paintTargets(); };
ACT.tRestOn = () => { TED.restOn = !TED.restOn; paintTargets(); };
ACT.tRest = el => { TED.rest = Math.max(15, TED.rest + +el.dataset.v); paintTargets(); };
ACT.tSave = () => {
  gpClose(); const T = TED, c = T.c; if (T.rows.some(r => r.hi < r.lo || r.lo < 1)) return paintTargets("Reps max must be the same as or higher than reps min.");
  const n = T.rows.length, same = T.rows.every(r => r.lo === T.rows[0].lo && r.hi === T.rows[0].hi);
  const upd = { r: [T.rows[0].lo, T.rows[0].hi], rr: same ? null : T.rows.map(r => [r.lo, r.hi]), rirs: T.rows.map((r, k) => r.rir === T.def[k] ? null : r.rir), rest: T.restOn ? T.rest : null };
  if (!upd.rirs.some(x => x != null)) upd.rirs = null;
  if (c.day) { const items = clone(planFor(c.day)); Object.assign(items[c.i], upd, { sets: n, fixed: true }); addEvent("program.upserted", { dayKey: c.day, items }); toast("Plan updated"); }
  else { editItems(items => { Object.assign(items[c.i], upd, { n }); }); toast("Targets saved"); }
  closeSheet(); haptic(); renderPage(true);
};

// exercise options (preview: changes the plan, in a workout: asks)
ACT.exOpts = el => {
  const i = +el.dataset.i, inLog = !el.dataset.day, dk = el.dataset.day || (activeSession() || {}).dayKey;
  const items = inLog ? activeSession().items : planFor(dk), it = items[i], ex = getEx(it.ex), p = partnerIndex(items, i);
  const ctx = ' data-i="' + i + '"' + (inLog ? "" : ' data-day="' + dk + '"'), n = inLog ? it.n : setsFor(it, today());
  openSheet("Exercise Options", ex.n, '<button class="opt" data-a="infoSheet" data-ex="' + it.ex + '"><span class="oi">' + I.bars + '</span><div class="m"><b>Info</b><span>Learn about the exercise</span></div>' + I.chev + "</button>"
    + '<div class="opt"><span class="oi">' + I.target + '</span><div class="m"><b>Targets</b><span>' + n + " set" + (n === 1 ? "" : "s") + '</span></div><button class="pill-btn" data-a="targetsSheet"' + ctx + ">Edit</button></div>"
    + '<button class="opt" data-a="ssPick"' + ctx + '><span class="oi">' + I.ss + '</span><div class="m"><b>Superset</b><span>' + (p >= 0 ? "With " + esc((getEx(items[p].ex) || {}).n) : "Manage superset settings") + "</span></div>" + I.chev + "</button>"
    + '<button class="opt" data-a="swapEx"' + ctx + '><span class="oi">' + I.swap + '</span><div class="m"><b>Swap</b><span>Replace with an alternate</span></div>' + I.chev + "</button>"
    + '<button class="opt" data-a="dupEx"' + ctx + '><span class="oi">' + I.dup + '</span><div class="m"><b>Duplicate Exercise</b></div></button>'
    + '<button class="opt red" data-a="removeEx"' + ctx + '><span class="oi">' + I.remove + '</span><div class="m"><b>Remove from workout</b></div></button>');
};
let PENDING = null;
function pickerHtml(act, prefer) {
  // 15.5: Apple look, every exercise (yours too), a plain iOS search field
  const by = {}; allExercises().forEach(e => { const m = tagsOf(e.id)[0]; (by[m] = by[m] || []).push(e); });
  const order = ALL_MUSCLES.filter(m => by[m]).concat(Object.keys(by).filter(m => !ALL_MUSCLES.includes(m)));
  if (prefer) order.sort((a, b) => (b === prefer) - (a === prefer));
  const glass = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.2"/><path d="M15.2 15.2L19.5 19.5"/></svg>';
  return '<div class="xp"><label class="xp-f">' + glass + '<input id="exSearch" type="search" placeholder="Search" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Search exercises"></label>'
    + order.map(m => '<div class="xp-h" data-m>' + esc(m) + '</div><div class="xp-g" data-g>' + by[m].map(e => '<button class="opt xp-r" data-a="' + act + '" data-ex="' + e.id + '" data-name="' + esc((e.n + " " + tagsOf(e.id).join(" ")).toLowerCase()) + '"><span class="xp-t">' + thumbFor(e.id) + '</span><span class="xp-m"><b>' + esc(e.n) + "</b><span>" + esc(tagsOf(e.id).join(", ")) + "</span></span></button>").join("") + "</div>").join("")
    + '<p class="xp-none" hidden>No exercise with that name yet. Tap + at the top to make it.</p></div>';
}
document.addEventListener("input", e => {
  const tr = e.target.closest && e.target.closest(".tr:not(.done)");
  if (tr && e.target.dataset.f && activeSession()) {
    const sid = activeSession().id, f = e.target.dataset.f, k = sid + ":" + tr.dataset.i + ":" + tr.dataset.k, D = (DRAFT[k] = DRAFT[k] || {}); D[f] = e.target.value; if (f === "kg") D.prop = false;
    if (f === "kg" && setOn("propagate")) { let nx = tr.nextElementSibling; while (nx) { if (nx.classList.contains("tr") && !nx.classList.contains("done") && !nx.classList.contains("warm")) { const inp = $('input[data-f="kg"]', nx), k2 = sid + ":" + nx.dataset.i + ":" + nx.dataset.k; if (inp) { inp.value = e.target.value; const D2 = (DRAFT[k2] = DRAFT[k2] || {}); D2.kg = e.target.value; D2.prop = true; }  } nx = nx.nextElementSibling; } }
    return;
  }
  if (e.target.dataset.tk != null && TED) { const r = TED.rows[+e.target.dataset.tk]; if (r) r[e.target.dataset.tf] = Math.max(0, Math.round(numIn(e.target.value) || 0)); return; }
  if (e.target.id !== "exSearch") return;
  const q = e.target.value.trim().toLowerCase();
  let all = false;
  $$("#sheet [data-g]").forEach(g => { let any = false; $$(".opt", g).forEach(r => { const on = !q || r.dataset.name.includes(q); r.hidden = !on; any = any || on; }); g.hidden = !any; all = all || any; const l = g.previousElementSibling; if (l) l.hidden = !any; });
  const nn = $("#sheet .xp-none"); if (nn) nn.hidden = all;
});
const ctxOf = el => ({ i: el.dataset.i != null ? +el.dataset.i : null, day: el.dataset.day || null });
ACT.swapEx = el => { const c = ctxOf(el), items = c.day ? planFor(c.day) : activeSession().items; PENDING = Object.assign({ kind: "swap" }, c); openSheet("Swap", "Replace " + (getEx(items[c.i].ex) || {}).n, pickerHtml("picked", tagsOf(items[c.i].ex)[0]), { tall: true, ios: true, right: XP_PLUS }); };
ACT.addEx = () => { PENDING = { kind: "add", i: null, day: null }; openSheet("Add Exercise", "", pickerHtml("picked"), { tall: true, ios: true, right: XP_PLUS }); };
ACT.dupEx = el => { PENDING = Object.assign({ kind: "dup" }, ctxOf(el)); applyOrAsk(); };
ACT.removeEx = el => { PENDING = Object.assign({ kind: "remove" }, ctxOf(el)); applyOrAsk(); };
ACT.picked = el => { PENDING.ex = el.dataset.ex; applyOrAsk(); };
ACT.ssWith = el => { PENDING.j = +el.dataset.j; applyOrAsk(); };
function applyEditTo(items, P) {
  if (P.kind === "swap") items[P.i] = Object.assign({}, items[P.i], { ex: P.ex, r: null });
  if (P.kind === "add") items.push({ ex: P.ex, sets: 3, n: 3 });
  if (P.kind === "dup") items.splice(P.i + 1, 0, Object.assign({}, items[P.i], { ss: null }));
  if (P.kind === "remove") items.splice(P.i, 1);
  if (P.kind === "ss") {
    const old = items[P.i].ss; if (old) items.forEach(x => { if (x.ss === old) x.ss = null; });
    if (P.j >= 0) { const used = new Set(items.map(x => x.ss).filter(Boolean)); const L = "ABCDEFGH".split("").find(c => !used.has(c)); if (items[P.j].ss) { const o2 = items[P.j].ss; items.forEach(x => { if (x.ss === o2) x.ss = null; }); } items[P.i].ss = L; items[P.j].ss = L; }
  }
  if (P.kind === "ssadd" && items[P.i] && P.ex) {   // a new exercise, as a superset with exercise i
    const a = items[P.i], old = a.ss; if (old) items.forEach(x => { if (x.ss === old) x.ss = null; });
    const used = new Set(items.map(x => x.ss).filter(Boolean)), L = "ABCDEFGH".split("").find(c => !used.has(c)) || "A";
    const nw = { ex: P.ex, sets: a.sets || a.n || 3, ss: L }; if (a.n != null) nw.n = a.n; a.ss = L; items.splice(P.i + 1, 0, nw);
  }
  return items;
}
function applyOrAsk() {
  const P = PENDING;
  if (P.day) { const items = applyEditTo(clone(planFor(P.day)), P).map(x => { const o = Object.assign({}, x); delete o.n; return o; }); addEvent("program.upserted", { dayKey: P.day, items }); closeSheet(); toast("Plan updated"); renderPage(true); return; }
  const s = activeSession();
  if (P.kind === "add" || !s.dayKey) return ACT.applyEdit({ dataset: { scope: "today" } });
  openSheet(P.kind === "swap" ? "Swap" : P.kind === "remove" ? "Remove" : P.kind === "dup" ? "Duplicate" : "Superset", "Where should this change go?",
    '<button class="opt" data-a="applyEdit" data-scope="today"><div class="m"><b>Just this workout</b><span>Next ' + esc(s.name) + " goes back to the plan</span></div></button>"
    + '<button class="opt" data-a="applyEdit" data-scope="always"><div class="m"><b>Every ' + esc(s.name) + '</b><span>Changes your plan from now</span></div></button>');
}
ACT.applyEdit = el => {
  const s = activeSession(), P = PENDING; if (!s || !P) return;
  editItems(items => applyEditTo(items, P));
  if (el.dataset.scope === "always" && s.dayKey) addEvent("program.upserted", { dayKey: s.dayKey, items: activeSession().items.map(x => { const o = Object.assign({}, x); o.sets = o.sets || o.n; delete o.n; return o; }) });
  if (P.kind === "add") LOGI = activeSession().items.length - 1;
  if (P.kind === "remove" && LOGI >= activeSession().items.length) LOGI = activeSession().items.length;
  PENDING = null; closeSheet(); haptic(); renderPage(); toast(el.dataset.scope === "always" ? "Plan updated" : "Changed for this workout");
};

// menu, finish, discard
const optRow = (icon, title, sub, act, extra, cls) => '<button class="opt' + (cls ? " o-" + cls : "") + '" data-a="' + act + '"' + (extra || "") + '><span class="oi">' + icon + '</span><div class="m"><b>' + title + "</b>" + (sub ? "<span>" + sub + "</span>" : "") + "</div>" + (cls === "chev" ? I.chev : "") + "</button>";
// y0, v: where the finger let go and how fast it went
ACT.minimize = (y0, v) => {
  const close = () => { closeSheet(); PAGE = null; STACK = []; renderPage(); render(); };
  if (!(PAGE && PAGE.kind === "log") || iwReduce()) return close();
  iwSlideDown(close, typeof y0 === "number" ? y0 : 0, typeof v === "number" ? v : 0);
};

// info sheet
const EQ_NAME = { bb: "Barbell", bw: "Body weight", cable: "Cable", db: "Dumbbells", machine: "Machine", plate: "Plate-loaded machine", smith: "Smith machine" };
const fmtRest = sec => sec >= 60 ? Math.floor(sec / 60) + " min" + (sec % 60 ? " " + sec % 60 + " s" : "") : sec + " s";

// ----- rest timer -----
let REST = null, restIv = null, AC = null, wake = null;
const restLeft = () => { const t = Math.max(0, Math.ceil((REST.end - Date.now()) / 1000)); return Math.floor(t / 60) + ":" + pad2(t % 60); };
function ensureAudio() { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (_) {} }
function stopRest() { REST = null; clearInterval(restIv); try { localStorage.removeItem("nitfit:rest"); } catch (_) {} paintRest(); if (!(activeSession() && setOn("keepAlive"))) wakeOff(); }
ACT.restSkip = () => { stopRest(); closeSheet(); };
async function wakeOn() { try { if ("wakeLock" in navigator && !wake) wake = await navigator.wakeLock.request("screen"); } catch (_) {} }
function wakeOff() { try { if (wake) wake.release(); } catch (_) {} wake = null; }

// ===== history, calendar, plus =====
ACT.pickDay = () => openSheet("Which workout?", "", DAY_KEYS.map(k => '<button class="opt" data-a="preview" data-day="' + k + '"><div class="m"><b>' + esc(DAYS[k].name) + "</b><span>" + esc(DAYS[k].sub) + "</span></div>" + I.chev + "</button>").join(""));

// ===== body: weight, waist, measurements =====
function saveWeight(v) { const kg = numIn(v); if (kg == null) return; if (kg < 35 || kg > 150) return toast("Type it in kg"); addEvent("weight.logged", { kg: Math.round(kg * 10) / 10 }); haptic(); toast("Weight saved"); closeSheet(); render(); }
const ddmmyyyy = d => d.slice(8) + "/" + d.slice(5, 7) + "/" + d.slice(0, 4);
function entrySheet(d, kind) {
  kind = kind || "scale"; ENTRY_D = d; ENTRY_K = kind; const w = S.weights[d], wa = S.waists[d], fut = d > today();
  GV.eW = w ? String(WUNIT === "lb" ? Math.round(w.kg * 2.2046226 * 10) / 10 : w.kg) : ""; GV.eBf = w && w.bf != null ? String(w.bf) : ""; GV.eWa = wa ? String(wa.inch) : "";
  const title = '<label class="dpick">' + ddmmyyyy(d) + " " + I.down + '<input type="date" id="entryDate" value="' + d + '"></label>';
  const has = kind === "waist" ? wa : w;
  const right = has ? '<button class="ib plain" data-a="entryDel" aria-label="Delete">' + I.trash + "</button>" : "";
  const body = fut ? '<p class="hint" style="margin-top:6px">This day has not happened yet. Pick today or an earlier day.</p>'
    : kind === "waist" ? '<div class="ef one"><div><label>Waist</label>' + gField("eWa", GV.eWa, "in", "Waist", "0.25") + '</div></div><button class="big" style="margin-top:14px" data-a="entrySave">Save</button>'
    : ''
      + '<div class="ef one"><div><label>Weight</label>' + gField("eW", GV.eW, WUNIT, "Weight", "0.1") + '</div></div><button class="big" style="margin-top:14px" data-a="entrySave">Save</button>';
  openSheet("", kind === "waist" ? "Waist" : "Scale Weight", body, { titleHtml: title, right, name: "entry" });
  if (!fut && !has) setTimeout(() => { const f = $('[data-k="' + (kind === "waist" ? "eWa" : "eW") + '"]'); if (f) ACT.gpOpen(f); }, 380);
}
let ENTRY_K = "scale";
let WUNIT = (() => { try { return localStorage.getItem("nitfit:wunit") || "kg"; } catch (_) { return "kg"; } })();
ACT.weightSheet = el => entrySheet((el && el.dataset && el.dataset.d) || today(), "scale");
ACT.entrySave = () => {
  gpClose(); const d = ENTRY_D, raw = numIn(GV.eW), kg = raw == null ? null : (WUNIT === "lb" ? raw / 2.2046226 : raw), bf = null, inch = numIn(GV.eWa);
  if (ENTRY_K === "waist") {
    if (inch == null) return toast("Type your waist");
    if (inch < 20 || inch > 50) return toast("Waist should be in inches");
    addEvent("waist.logged", { inch: Math.round(inch * 4) / 4 }, d);
  } else {
    if (kg == null) return toast("Type your weight");
    if (kg < 35 || kg > 150) return toast("Weight should be in kg");
    if (bf != null && (bf < 3 || bf > 40)) return toast("Body fat should be a %");
    addEvent("weight.logged", bf == null ? { kg: Math.round(kg * 10) / 10 } : { kg: Math.round(kg * 10) / 10, bf: Math.round(bf * 10) / 10 }, d);
  }
  haptic(); closeSheet(); toast("Saved"); render(); if (PAGE) renderPage(true);
};
ACT.entryDel = el => { if (el.dataset.sure !== "1") { el.dataset.sure = "1"; el.classList.add("warn"); toast("Tap the bin again to delete"); return; } const d = ENTRY_D, x = ENTRY_K === "waist" ? S.waists[d] : S.weights[d]; if (x) addEvent("entity.deleted", { ref: x.id });
  if (x && ENTRY_K !== "waist") EV.filter(e => e.type === "weight.logged" && e.d === d && e.id !== x.id).forEach(e => addEvent("entity.deleted", { ref: e.id }));   // 15.38: a weight that was edited is really gone, the older number no longer comes back
  rebuild(); closeSheet(); toast("Deleted"); render(); if (PAGE) renderPage(true); };
ACT.saveW = () => saveWeight($("#wEdit").value);
const MEAS = [["armR", "Arm, relaxed"], ["armF", "Arm, flexed"], ["calf", "Calf"], ["neck", "Neck"], ["thigh", "Thigh"], ["chest", "Chest"]];
ACT.saveMeas = () => { gpClose(); const p = {}; MEAS.forEach(([k]) => { const v = numIn(GV["m:" + k]); if (v != null) p[k] = v; }); if (!Object.keys(p).length) return toast("Type at least one"); addEvent("measure.logged", p); closeSheet(); toast("Saved"); render(); };

// ===== Progress tab: dash5.js (15.0) =====
// ===== Profile and Settings =====
ACT.backup = () => {
  const st = syncStatus();
  let h = '<div class="kv"><span>Status</span><b>' + esc(st.t) + '</b></div><div class="kv"><span>Private repo</span><b>' + esc(repoName()) + "</b></div>";
  if (KV.token) h += '<button class="big" style="margin-top:14px" data-a="syncNow">Back up now</button><button class="big soft" style="margin-top:10px" data-a="newKey">Change key</button>';
  else h += keySteps();
  openSheet("Backup", "Saves to GitHub automatically", h, { name: "backup" });
};
function keySteps() {
  return '<ol class="ol" style="margin-top:12px"><li>Open <a href="https://github.com/settings/personal-access-tokens/new" target="_blank">github.com/settings/personal-access-tokens/new</a></li><li>Name: <b>NitFit backup</b>. Expiration: <b>No expiration</b>.</li><li>Repository access: <b>Only select repositories</b>, then <b>nitfit-data</b>.</li><li>Permissions: <b>Contents</b>, set to <b>Read and write</b>. Tap <b>Generate token</b> and copy it.</li></ol>'
    + '<input class="field" id="keyIn" placeholder="Paste the key here" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="big" style="margin-top:10px" data-a="connect">Connect</button><p class="hint" id="keyErr"></p>';
}
ACT.newKey = () => openSheet("Change key", "", keySteps());
ACT.connect = async el => { const err = $("#keyErr"); el.textContent = "Connecting..."; err.textContent = ""; try { await connectKey($("#keyIn").value); toast("Backed up"); closeSheet(); render(); } catch (e) { err.textContent = e.message; err.classList.add("err"); el.textContent = "Connect"; } };
ACT.syncNow = async () => { toast("Backing up..."); const ok = await syncNow(true); toast(ok ? "Backed up" : (KV.syncErr || "Could not back up")); if (SHEET === "backup") ACT.backup(); };
function syncPaint() {}
ACT.exportFile = () => { const blob = new Blob([JSON.stringify(buildExport())], { type: "application/json" }), a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "nitfit-" + today() + ".json"; document.body.appendChild(a); a.click(); a.remove(); };
ACT.importFile = () => $("#importIn").click();

// ----- charts -----

// ----- tabs and taps -----
ACT.tab = el => { const t = el.dataset.tab;
  if (E6) { if (t === TAB) return E6.s.scrollTo({ top: 0, behavior: n6still() ? "auto" : "smooth" }); ACT.e6done(); }   // edit mode is open SCROLL[TAB] = $("#main").scrollTop; if (t === TAB) { $("#main").scrollTo({ top: 0, behavior: "smooth" }); return; }
  const bs = tabBtns(), from = bs.findIndex(b => b.classList.contains("on")), to = bs.indexOf(el), cen = b => b.offsetLeft + b.offsetWidth / 2;
  TAB = t; if (!el._glass) haptic(); $$("#tabs [data-tab]").forEach(b => b.classList.toggle("on", b.dataset.tab === TAB));
  const fade = () => { TABSW = true; try { render(); } finally { TABSW = false; } };
  if (el._glass) { fade(); return; }
  if (to >= 0 && lgOk()) { LG.run = true; LG.rid = (LG.rid || 0) + 1; lgMsg({ t: "fly", from: from >= 0 ? from : to, to, id: LG.rid }); fade(); return; }
  tabsPill(); requestAnimationFrame(() => setTimeout(fade, 0)); };
document.addEventListener("click", e => { const el = e.target.closest("[data-a]"); if (!el) return; const f = ACT[el.dataset.a]; if (f) { e.preventDefault(); f(el, e); } });
// 14.6: the app code now loads after the page itself, so this may run after DOMContentLoaded
(fn => document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", fn) : fn())(() => {
  $("#importIn").addEventListener("change", async e => { const f = e.target.files[0]; if (!f) return; try { const n = await importExport(JSON.parse(await f.text())); toast(n + " entries loaded"); render(); } catch (er) { toast(er.message || "Could not read that file"); } e.target.value = ""; });
});

// ===== app keypad (no iPhone keyboard while logging) =====

let KP = null;
const kpKey = () => activeSession().id + ":" + KP.i + ":" + KP.k;
function kpCtx() { const s = activeSession(), R = rowsFor(s, KP.i); return { s, R, ex: R.ex, it: s.items[KP.i], st: R.logged[KP.k], r: R.rows[KP.k] }; }
function kpOpen(i, k, f) {
  if (KP) kpCommit();
  const s = activeSession(); if (!s) return;
  KP = { i, k, f: f === "kg" && (getEx(s.items[i].ex) || {}).eq === "bw" ? "reps" : f, buf: "", typed: false };
  document.body.classList.add("kpon"); renderPage(true); paintKp(); kpReveal();
}
ACT.kpOpen = el => { haptic(); kpOpen(+el.dataset.i, +el.dataset.k, el.dataset.f); };
function kpReveal() {
  requestAnimationFrame(() => setTimeout(() => {
    if (!KP) return; const row = $('.tr[data-i="' + KP.i + '"][data-k="' + KP.k + '"]'), pg = $("#page"), kp = $("#kp"), top = $(".lg-top"); if (!row) return;
    const rb = row.getBoundingClientRect(), limit = window.innerHeight - kp.offsetHeight - 12, head = top ? top.getBoundingClientRect().bottom + 8 : 0;
    if (rb.bottom > limit) pg.scrollTo({ top: pg.scrollTop + rb.bottom - limit, behavior: "smooth" }); else if (rb.top < head) pg.scrollTo({ top: pg.scrollTop - (head - rb.top), behavior: "smooth" });
  }, 60));
}
function kpCommit() {
  if (iwKpOver()) { KP.typed = false; KP.buf = ""; return; }   // more than a set can have: not kept
  if (!KP || !KP.typed || KP.f === "rir") return;
  const c = kpCtx(), v = KP.buf;
  if (c.st) { const n = numIn(v); if (n == null) return; addEvent("set.edited", KP.f === "kg" ? { ref: c.st.id, kg: n } : KP.f === "reps" ? { ref: c.st.id, reps: Math.round(n) } : { ref: c.st.id, p: Math.round(n) }); return; }
  const D = (DRAFT[kpKey()] = DRAFT[kpKey()] || {}); D[KP.f] = v; if (KP.f === "kg") D.prop = false;
  if (KP.f === "kg" && setOn("propagate") && v !== "") for (let k2 = KP.k + 1; k2 < c.it.n; k2++) { if (c.R.logged[k2]) continue; const D2 = (DRAFT[activeSession().id + ":" + KP.i + ":" + k2] = DRAFT[activeSession().id + ":" + KP.i + ":" + k2] || {}); if (!D2.kg || D2.prop) { D2.kg = v; D2.prop = true; } }
}
function kpClose(silent) { if (!KP) return; if (!silent) kpCommit(); KP = null; document.body.classList.remove("kpon"); $("#kp").classList.remove("on"); if (!silent) renderPage(true); }
ACT.kpHide = () => { haptic(); kpClose(); };
function kpCur() {
  const c = kpCtx(), D = DRAFT[kpKey()] || {};
  if (KP.typed) return KP.buf;
  if (KP.f === "kg") return c.st ? fmtKg(c.st.kg) : (D.kg != null && D.kg !== "" ? D.kg : (c.r.kg != null ? fmtKg(c.r.kg) : ""));
  if (KP.f === "p") return c.st ? String(c.st.p || 0) : String(D.p || 0);
  return c.st ? String(c.st.reps) : (D.reps != null && D.reps !== "" ? D.reps : String(c.r.reps != null ? c.r.reps : c.r.lo));
}
let NOTEK = null;
ACT.kpKey = el => {
  if (!KP) return; const v = el.dataset.v; haptic();
  if (KP.f === "rir") { if (v === "del" || v === ".") return; return ACT.kpRir({ dataset: { v: String(Math.min(6, +v)) } }); }
  // a digit replaces the planned number; delete takes off only the last digit of what is shown
  if (!KP.typed) { KP.buf = v === "del" ? String(kpCur() || "") : ""; KP.typed = true; }
  if (v === "del") KP.buf = KP.buf.slice(0, -1);
  else if (v === ".") { if (KP.f === "kg" && !KP.buf.includes(".")) KP.buf = (KP.buf || "0") + "."; }
  else if (KP.buf.replace(".", "").length < 5) KP.buf = KP.buf === "0" ? v : KP.buf + v;
  kpShow(); if (KP.f === "kg") paintKp();
};
ACT.kpStep = el => {
  const c = kpCtx(), cur = numIn(kpCur()) || 0, step = KP.f === "kg" ? (c.ex.step || 2.5) : 1;
  KP.buf = String(Math.max(0, Math.round((cur + step * +el.dataset.v) * 100) / 100)); KP.typed = true; haptic(); kpShow(); paintKp();
};
ACT.kpMode = el => {
  kpCommit(); const v = el.dataset.v;
  KP = { i: KP.i, k: KP.k, f: KP.f === v && v === "rir" ? "reps" : v, buf: "", typed: false };
  if (KP.f === "p") toast("Now typing partial reps"); else if (KP.f === "rir") toast("Type reps in reserve, 0 to 6"); haptic(); paintKp();
};
ACT.kpRir = el => {
  const c = kpCtx(), cur = c.st ? c.st.rir : (PENDRIR[kpKey()] !== undefined ? PENDRIR[kpKey()] : c.r.rir); let v = +el.dataset.v; if (v === cur) v = null;
  if (c.st) addEvent("set.rir", { ref: c.st.id, rir: v }); else PENDRIR[kpKey()] = v;
  haptic(); const keep = { i: KP.i, k: KP.k, f: KP.f === "rir" ? "reps" : KP.f }; kpCommit(); KP = Object.assign(keep, { typed: false, buf: "" }); renderPage(true); paintKp();
};

// ===== the same keypad for any other number box =====
const GV = {}; let GP = null;
function gField(k, val, unit, label, step, ph) { return '<button class="gfield fin" data-a="gpOpen" data-k="' + k + '" data-unit="' + (unit || "") + '" data-label="' + esc(label || "") + '" data-step="' + (step || "1") + '"' + (ph ? ' data-ph="' + esc(ph) + '"' : "") + '><span class="gv' + (val ? "" : " ph") + '">' + esc(val || ph || "") + '</span><span class="gu">' + (unit || "") + "</span></button>"; }
function gpEl() { return $('[data-a="gpOpen"][data-k="' + GP.k + '"]'); }
function gpShow() {
  const el = gpEl(); if (!el) return; const v = GP.typed ? GP.buf : (GV[GP.k] != null ? GV[GP.k] : "");
  const t = $(".gv", el) || el; t.textContent = v || (GP.typed ? "" : (el.dataset.ph || (el.classList.contains("wbox") ? "kg" : ""))); t.classList.toggle("ph", !v);
  $$(".gfield.act").forEach(x => x.classList.remove("act")); el.classList.add("act");
}
ACT.gpOpen = el => {
  if (KP) kpClose(); if (GP) gpCommit();
  const k = el.dataset.k; if (k.startsWith("t:")) { const [, rk, f] = k.split(":"); GV[k] = String(TED.rows[+rk][f]); }
  GP = { k, int: el.dataset.int === "1", step: +(el.dataset.step || 1), label: el.dataset.label || "", unit: el.dataset.unit || "", buf: "", typed: false };
  document.body.classList.add("gpon"); haptic(); paintGp(); el.scrollIntoView({ block: "center", behavior: "smooth" });
};
function gpCommit() {
  if (!GP || !GP.typed) return; GV[GP.k] = GP.buf;
  if (GP.k.startsWith("t:") && TED) { const [, rk, f] = GP.k.split(":"); TED.rows[+rk][f] = Math.max(0, Math.round(numIn(GP.buf) || 0)); }
}
function gpClose() { if (!GP) return; gpCommit(); const k = GP.k; GP = null; document.body.classList.remove("gpon"); const kp = $("#kp"); kp.classList.remove("on", "gp"); $$(".gfield.act").forEach(x => x.classList.remove("act")); if (k.startsWith("t:") && TED && SHEET === "targets") paintTargets(); }
function paintGp() {
  const el = $("#kp"), L = { 2: "ABC", 3: "DEF", 4: "GHI", 5: "JKL", 6: "MNO", 7: "PQRS", 8: "TUV", 9: "WXYZ" };
  const k = v => '<button class="ik" data-a="gpKey" data-v="' + v + '"><b>' + v + "</b>" + (L[v] ? "<i>" + L[v] + "</i>" : "") + "</button>";
  el.innerHTML = '<div class="ipad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(k).join("") + (GP.int ? '<span class="ik blank"></span>' : '<button class="ik blank" data-a="gpKey" data-v=".">.</button>') + k(0)
    + '<button class="ik blank" data-a="gpKey" data-v="del" aria-label="Delete"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20.4 4.6h-9.1c-.56 0-1.09.23-1.46.64L4.2 11.03a1.42 1.42 0 0 0 0 1.94l5.64 5.79c.37.41.9.64 1.46.64h9.1c1.05 0 1.9-.85 1.9-1.9V6.5c0-1.05-.85-1.9-1.9-1.9z"/><path d="M12.7 9.7l5.1 4.6M17.8 9.7l-5.1 4.6"/></svg></button></div>';
  el.classList.add("on", "gp"); gpShow();
  requestAnimationFrame(() => document.body.style.setProperty("--kph", el.offsetHeight + "px"));
}
ACT.gpKey = el => {
  if (!GP) return; const v = el.dataset.v; haptic();
  if (!GP.typed) { GP.buf = v === "del" ? String(GV[GP.k] || "") : ""; GP.typed = true; }
  if (v === "del") GP.buf = GP.buf.slice(0, -1);
  else if (v === ".") { if (!GP.int && !GP.buf.includes(".")) GP.buf = (GP.buf || "0") + "."; }
  else if (GP.buf.replace(".", "").length < 5) GP.buf = GP.buf === "0" ? v : GP.buf + v;
  gpShow();
};
ACT.gpStep = el => { const cur = numIn(GP.typed ? GP.buf : GV[GP.k]) || (GP.k === "wIn" ? (weightList().slice(-1)[0] || { kg: 60 }).kg : 0); GP.buf = String(Math.max(0, Math.round((cur + GP.step * +el.dataset.v) * 100) / 100)); GP.typed = true; haptic(); gpShow(); };

document.addEventListener("pointerdown", e => { if (GP && !e.target.closest("#kp") && !e.target.closest(".gfield") && !e.target.closest("[data-a=\"entrySave\"],[data-a=\"tSave\"],[data-a=\"saveMeas\"]")) gpClose(); }, true);
// ===== pause, mini player, dialog =====
const pauseKey = s => "nitfit:pause:" + s.id;
function pauseOf(s) { try { return JSON.parse(localStorage.getItem(pauseKey(s)) || "null") || { at: null, total: 0 }; } catch (_) { return { at: null, total: 0 }; } }
function elapsed(s) { const P = pauseOf(s); return (P.at || Date.now()) - Date.parse(s.startTs) - (P.total || 0); }
ACT.pauseToggle = () => {
  const s = activeSession(); if (!s) return; const P = pauseOf(s);
  if (P.at) { P.total = (P.total || 0) + Date.now() - P.at; P.at = null; toast("Workout resumed"); } else { P.at = Date.now(); toast("Workout paused"); }
  try { localStorage.setItem(pauseKey(s), JSON.stringify(P)); } catch (_) {}
  closeSheet(); haptic(); if (PAGE) renderPage(true); else paintMini();
};
function closeDialog() { $("#dlg").classList.remove("on"); }
ACT.closeDialog = closeDialog;

// ===== workout settings =====
const WSET = [["General"],
  ["restOn", "Rest Timer", "Counts down after every set", "watch", true],
  ["smart", "Smart Progression", "Changes the next sets when one was too easy or too hard", "wand", true],
  ["warmAuto", "Warm-Up", "Show warm-up sets on every exercise", "fire", false],
  ["propagate", "Propagate Changes", "A weight you type fills the sets below it", "ss", true],
  ["rirTrack", "RIR Tracking", "Fill reps in reserve from your plan", "target", true],
  ["ssScroll", "Superset Auto-Scroll", "Jump between superset exercises after each set", "swap", true],
  ["autoNext", "Exercise Auto-Next", "Move on when every set of an exercise is done", "next", true],
  ["Display"],
  ["keepAlive", "Keep Alive", "Keep the screen on during a workout", "sun", true],
  ["showClock", "Workout Timer", "Show the time since you started", "clock", true]];
ACT.setTog = el => { const k = el.dataset.k, cur = setOn(k, el.dataset.def === "1"); addEvent("settings.upserted", { [k]: !cur }); haptic(); if (k === "keepAlive" && cur) wakeOff(); renderPage(true); };
ACT.setVol = el => { addEvent("settings.upserted", { vol: +el.dataset.v }); if (+el.dataset.v) beep(); renderPage(true); };

// ===== charts and metric pages =====
function tip(id, title, text) {
  try { if (localStorage.getItem("nitfit:tip:" + id)) return ""; } catch (_) {}
  return '<div class="tipc"><b>' + I.info + title + "</b><p>" + text + '</p><button data-a="tipOff" data-id="' + id + '">Got it</button></div>';
}
ACT.tipOff = el => { try { localStorage.setItem("nitfit:tip:" + el.dataset.id, "1"); } catch (_) {} renderPage(true); };

// iPhone sometimes reports the screen size late (right after opening, or when coming back to the app)
// without any resize event, so check again a few times and on every return. This stops the page
// from ending in a straight cut above the bottom of the screen.
fixGap(); addEventListener("resize", () => setTimeout(fixGap, 60)); addEventListener("orientationchange", () => setTimeout(fixGap, 300));
[50, 250, 700, 1500, 3000].forEach(t => setTimeout(fixGap, t));
// the bar waits until the screen size has settled, then fades in already in its final place (no jump on open)
document.documentElement.classList.add("barwait"); setTimeout(() => { fixGap(); requestAnimationFrame(() => { document.documentElement.classList.remove("barwait"); }); }, 320);
addEventListener("pageshow", () => { fixGap(); setTimeout(fixGap, 300); });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { fixGap(); setTimeout(fixGap, 300); setTimeout(fixGap, 1000); } });
if (window.visualViewport) visualViewport.addEventListener("resize", () => setTimeout(fixGap, 60));
function healViewport(force) {
  const a = document.activeElement; if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA")) return;
  window.scrollTo(0, 0);
  if (!force && window.innerHeight >= MAXH - 4) return;
  const els = [$("#main"), $("#page")], ys = els.map(e => e.scrollTop);
  els.forEach(e => { e.style.display = "none"; }); void document.body.offsetHeight;
  els.forEach((e, i) => { e.style.display = ""; e.scrollTop = ys[i]; });
}
document.addEventListener("focusout", e => { if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) { setTimeout(healViewport, 150); setTimeout(healViewport, 600); } });
if (window.visualViewport) visualViewport.addEventListener("resize", () => setTimeout(healViewport, 120));
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") setTimeout(() => healViewport(true), 200); });
// Instagram style: scroll down and the tab bar gets a little smaller, scroll back up and it comes back.
// Only a real swipe counts: the bounce at the top or bottom of a page and tiny finger jitter are ignored.
let LASTY = 0, ACC = 0, FOLDLOCK = 0;
function setFold(on) {
  if (document.body.classList.contains("tsmall") === on) return;
  document.body.classList.toggle("tsmall", on); FOLDLOCK = Date.now() + 280; ACC = 0;
}
function bindCompact(m) {
  m.addEventListener("scroll", () => {
    if (m.id !== "main") return; const y = m.scrollTop, max = m.scrollHeight - m.clientHeight, dy = y - LASTY; LASTY = y;
    if (y <= 0 || y >= max - 1) { ACC = 0; if (y <= 0) setFold(false); return; }
    if (y < 40) { ACC = 0; return setFold(false); }
    if (Math.abs(dy) > 160) { ACC = 0; return; }
    if ((ACC > 0) !== (dy > 0) && Math.abs(dy) < 4) return;
    ACC = (ACC > 0) === (dy > 0) ? ACC + dy : dy;
    if (Date.now() < FOLDLOCK) return;
    if (ACC > 36 && y > 100) setFold(true); else if (ACC < -28) setFold(false);
  }, { passive: true });
}
// ----- liquid glass tab bar (like WhatsApp) -----
// Tap: the glass pill slides to the tab. Press and hold: the pill swells into a lens you can drag along the bar,
// the icon under it grows a little. Let go: it shrinks back into the pill on the nearest tab and opens it.
// ----- Liquid Glass tab bar (copied from Apple Fitness and Health on iOS 26) -----
// Rest: a see-through glass bar, the open tab sits in a dark pill and is tinted blue.
// Touch: the bar swells and turns lighter, the pill becomes a clear lens that magnifies and bends
// the icons under it (and tints them). Let go: the lens settles into the dark pill on the nearest tab.
let TABDRAG = null, TABEATCLICK = false, TABX = null, LENST = 0;
const tabBtns = () => $$("#tabs .tcap > button[data-tab]");
function pillTo(b, jump) {
  const pill = $("#tabs .pill"); if (!pill || !b) return;
  if (jump) pill.style.transition = "none";
  pill.style.setProperty("--x", b.offsetLeft + "px"); pill.style.width = b.offsetWidth + "px";
  if (jump) { pill.offsetWidth; pill.style.transition = ""; }
}
function lensBuild() {
  const row = $("#tabs .lrow"); if (!row) return;
  row.innerHTML = tabBtns().map(b => '<span style="left:' + b.offsetLeft + "px;width:" + b.offsetWidth + "px;top:" + b.offsetTop + "px;height:" + b.offsetHeight + 'px">' + b.innerHTML + "</span>").join("");
}
function lensAt(cx) {
  const cap = $("#tabs .tcap"), L = $("#tabs .lens"), row = $("#tabs .lrow"), b0 = tabBtns()[0]; if (!L || !b0) return;
  const W = cap.offsetWidth, H = cap.offsetHeight, LW = Math.round(b0.offsetWidth * 1.16), LH = Math.round(H * 1.22);
  cx = Math.max(LW / 2 - 6, Math.min(W - LW / 2 + 6, cx));
  const left = cx - LW / 2, top = (H - LH) / 2;
  L.style.width = LW + "px"; L.style.height = LH + "px"; L.style.top = top + "px"; L.style.transform = "translateX(" + left.toFixed(1) + "px)";
  const T = $("#tabs"); T.style.setProperty("--lx", left.toFixed(1) + "px"); T.style.setProperty("--ly", top.toFixed(1) + "px");
  if (T._lw !== LW || T._lh !== LH) { T._lw = LW; T._lh = LH; T.style.setProperty("--lw", LW + "px"); T.style.setProperty("--lh", LH + "px");
    T.style.setProperty("--lm", 'url("data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='" + LW + "' height='" + LH + "'><rect width='" + LW + "' height='" + LH + "' rx='" + LH / 2 + "' fill='black'/></svg>") + '")');
    tabBtns().forEach(b => { b.style.setProperty("--ox", b.offsetLeft + "px"); b.style.setProperty("--oy", b.offsetTop + "px"); }); }
  row.style.width = W + "px"; row.style.height = H + "px";
  row.style.transformOrigin = cx.toFixed(1) + "px " + (H / 2) + "px";
  row.style.transform = "translate(" + (-left).toFixed(1) + "px," + (-top).toFixed(1) + "px) scale(1.12)";
}
function glassOn(on) { $("#tabs").classList.toggle("held", on); }
// open tab changed by a tap: the dark pill slides over (runs on the graphics chip, so it stays smooth)
function tabsPill(noAnim) {
  const on = $("#tabs .tcap > button.on"), pill = $("#tabs .pill"); if (!pill) return;
  pill.style.opacity = on ? "" : 0; if (!on) { TABX = null; return; }
  const c = on.offsetLeft + on.offsetWidth / 2, moved = TABX != null && Math.abs(TABX - c) > 2; TABX = c;
  if (noAnim || !moved) return pillTo(on, true);
  pill.classList.remove("move"); void pill.offsetWidth; pill.classList.add("move"); pillTo(on);
}
function glassReset() { clearTimeout(LENST); const t = $("#tabs"), L = $("#tabs .lens"); if (t) t.classList.remove("held"); if (L) L.classList.remove("on", "glide"); }
function tabsGlass() {
  const cap = $("#tabs .tcap"); if (!cap || cap._glass) return; cap._glass = 1;
  lensWarp(); tabsPill(true); lgInit();
  const scale = () => cap.getBoundingClientRect().width / cap.offsetWidth;
  const local = e => (e.clientX - cap.getBoundingClientRect().left) / scale();
  const nearest = x => { let best = null, d = 1e9; tabBtns().forEach(b => { const k = Math.abs(b.offsetLeft + b.offsetWidth / 2 - x); if (k < d) { d = k; best = b; } }); return best; };
  const hold = () => {
    const D = TABDRAG; if (!D || D.held) return; D.held = true; clearTimeout(LENST);
    try { cap.setPointerCapture(D.id); } catch (_) {}
    lensBuild(); const L = $("#tabs .lens"); L.classList.remove("glide"); lensAt(D.x); glassOn(true); L.classList.add("on");
    D.hover = nearest(D.x); haptic();
  };
  cap.addEventListener("pointerdown", e => {
    TABDRAG = { id: e.pointerId, x0: e.clientX, x: local(e), held: false, hover: null }; const D = TABDRAG;
    if (lgOk()) {
      // the glass answers the moment the finger lands
      D.gl = D.held = true; try { cap.setPointerCapture(D.id); } catch (_) {}
      const bs = tabBtns(), on = bs.findIndex(b => b.classList.contains("on"));
      LG.run = true; LG.rid = (LG.rid || 0) + 1; lgMsg({ t: "down", x: D.x, from: on >= 0 ? LG.centers[on] : D.x, on, id: LG.rid });
      D.hover = nearest(D.x); haptic(); return;
    }
    D.t = setTimeout(hold, 170);
  });
  cap.addEventListener("pointermove", e => {
    const D = TABDRAG; if (!D || D.id !== e.pointerId) return; D.x = local(e);
    if (D.gl) { lgMsg({ t: "move", x: D.x }); const h = nearest(D.x); if (h !== D.hover) { if (Math.abs(e.clientX - D.x0) > 6) haptic(); D.hover = h; } e.preventDefault(); return; }
    if (!D.held && Math.abs(e.clientX - D.x0) > 6) { clearTimeout(D.t); hold(); }
    if (!D.held) return;
    lensAt(D.x); const h = nearest(D.x); if (h !== D.hover) { haptic(); D.hover = h; }
    e.preventDefault();
  });
  const end = e => {
    const D = TABDRAG; TABDRAG = null; if (!D) return; clearTimeout(D.t); if (!D.held) return;
    TABEATCLICK = true; setTimeout(() => TABEATCLICK = false, 350);
    const b = nearest(D.x), L = $("#tabs .lens"), c = b.offsetLeft + b.offsetWidth / 2;
    if (D.gl) {
      lgMsg({ t: "up", idx: tabBtns().indexOf(b) });
      if (b.dataset.tab !== TAB && !(e && e.type === "pointercancel")) { b._glass = 1; try { ACT.tab(b); } catch (err) { console.error(err); } b._glass = 0; }
      return;
    }
    const x0 = D.x, t0 = performance.now(), dur = 230;
    const step = now => { const k = Math.min(1, (now - t0) / dur), e = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2); lensAt(x0 + (c - x0) * e); if (k < 1 && $("#tabs").classList.contains("held")) requestAnimationFrame(step); };
    requestAnimationFrame(step);
    LENST = setTimeout(() => {
      pillTo(b, true); glassReset();
      if (b.dataset.tab !== TAB) { TABX = c; try { ACT.tab(b); } catch (err) { console.error(err); } }
    }, 240);
  };
  cap.addEventListener("pointerup", end); cap.addEventListener("pointercancel", end);
  // never leave the glass stuck: a finger lifted anywhere, or the app coming back, clears it
  addEventListener("pointerup", () => setTimeout(() => { if (!TABDRAG) glassReset(); }, 400), true);
  document.addEventListener("visibilitychange", () => { TABDRAG = null; glassReset(); if (LG.run) { LG.run = false; lgMsg({ t: "stop" }); $("#tabs").classList.remove("lgon"); tabsPill(true); } });
  cap.addEventListener("click", e => { if (TABEATCLICK) { e.stopPropagation(); e.preventDefault(); TABEATCLICK = false; } }, true);
  window.addEventListener("resize", () => { lensBuild(); tabsPill(true); });
}
// the bend at the lens edge: a small map that pushes what's near the rim toward the middle,
// so icons and words curve and stretch as the lens slides over them
function lensWarp() {
  const W = 160, H = 100, c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d"), img = x.createImageData(W, H), d = img.data, r = H / 2;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const px = i + .5, py = j + .5, cx = Math.max(r, Math.min(W - r, px)), dx = px - cx, dy = py - r, dist = Math.hypot(dx, dy) || 1;
    const edge = Math.min(1, Math.max(0, 1 - (r - dist) / (r * 0.34))), k = edge * edge * (3 - 2 * edge), o = (j * W + i) * 4;
    d[o] = 128 - (dx / dist) * k * 127; d[o + 1] = 128 - (dy / dist) * k * 127; d[o + 2] = 128; d[o + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const fe = document.getElementById("lgwImg"); if (fe) { fe.setAttribute("href", c.toDataURL()); fe.setAttributeNS("http://www.w3.org/1999/xlink", "href", c.toDataURL()); }
}

// glass buttons swell the moment a finger lands, and spring back when it lifts
(function glassPress() {
  const SEL = ".head .ib,.navr .ib,.b3home"; let cur = null;
  const off = () => { if (cur) { const c = cur; cur = null; setTimeout(() => c.classList.remove("pr"), 90); } };
  document.addEventListener("pointerdown", e => { const b = e.target.closest && e.target.closest(SEL); if (!b || b.disabled) return; off(); cur = b; b.classList.add("pr"); }, true);
  ["pointerup", "pointercancel"].forEach(t => document.addEventListener(t, off, true));
  document.addEventListener("pointermove", e => { if (cur && e.buttons && !cur.contains(document.elementFromPoint(e.clientX, e.clientY))) off(); }, true);
})();
// ----- Liquid Glass v8 -----
// The glass is drawn by the graphics chip on its own worker thread, so it keeps moving even while a page
// is being drawn. It starts the moment a finger touches the bar. While it runs, one canvas draws the whole
// row: the plain row outside the bubble, and inside it a magnified, tinted copy that bends at the rim.
const LG = { ok: false, ready: false, run: false, M: 16 };
// lgCore runs in the worker (or on the page if workers can't draw). It only talks through messages.
function lgCore(post) {
  const VS = "attribute vec2 a;varying vec2 vP;uniform vec2 uCan;void main(){vP=(a*.5+.5)*uCan;vP.y=uCan.y-vP.y;gl_Position=vec4(a,0.,1.);}";
  const FS = "precision highp float;varying vec2 vP;uniform sampler2D tA,tB;uniform vec2 uCan,uBar;uniform vec4 uLens,uTint,uPill;" +
    "uniform float uM,uMag,uRef,uBand,uRim,uDpr,uSh,uPA,uCA,uCh;" +
    "void main(){vec2 q=vP-vec2(uM);vec2 dl=q-uLens.xy;float hw=uLens.z,hh=uLens.w;" +
    "float sx=max(abs(dl.x)-(hw-hh),0.);vec2 e=vec2(sx*sign(dl.x),dl.y);float le=length(e);float d=le-hh;vec2 n=e/max(le,1e-3);" +
    "float ins=clamp(.5-d*uDpr,0.,1.);vec4 outc=texture2D(tA,vP/uCan);" +
    "float t=clamp(-d/(hh*.55),0.,1.);float k=(1.-t);k=k*k;" +
    "vec2 src=uLens.xy+dl/uMag-n*k*uRef;vec4 con=texture2D(tB,(src+vec2(uM))/uCan);" +
    "if(uCh>0.){vec2 o=n*k*uRef*uCh;vec4 cr=texture2D(tB,(src-o+vec2(uM))/uCan);vec4 cb=texture2D(tB,(src+o+vec2(uM))/uCan);con=vec4(cr.r,con.g,cb.b,max(max(cr.a,con.a),cb.a));}con*=uCA;" +
    "vec2 bc=uBar*.5;float bsx=max(abs(q.x-bc.x)-(bc.x-bc.y),0.);float bd=length(vec2(bsx,q.y-bc.y))-bc.y;" +
    "vec4 col=uPill*uPA;vec4 tc=uTint*clamp(.5+bd*uDpr,0.,1.);col=tc+col*(1.-tc.a);col=con+col*(1.-con.a);" +
    "float band=(1.-smoothstep(1.2,7.,-d))*smoothstep(0.,1.2,-d)*smoothstep(.45,.92,abs(n.y))*uBand;" +
    "col=vec4(col.rgb*(1.-band),col.a+band*(1.-col.a));" +
    "float rim=(1.-smoothstep(0.,1.6,-d))*(.28+.55*max(0.,dot(n,vec2(-.45,-.89)))+.3*max(0.,dot(n,vec2(.45,.89))))*uRim;" +
    "col=vec4(vec3(rim)+col.rgb*(1.-rim),rim+col.a*(1.-rim));" +
    "float ds=length(vec2(sx,dl.y-3.))-hh;float sh=(1.-ins)*exp(-max(ds,0.)/5.)*.22*uSh;" +
    "vec4 bl=outc+vec4(0.,0.,0.,sh)*(1.-outc.a);gl_FragColor=col*ins+bl*(1.-ins);}";
  let gl, U, cv, D, TA = [], TR = [], TB, S = null, raf = 0, shown = false;
  const now = () => performance.now();
  const RAF = typeof requestAnimationFrame === "function" ? requestAnimationFrame.bind(self) : f => setTimeout(() => f(now()), 16);
  const CAF = typeof cancelAnimationFrame === "function" ? cancelAnimationFrame.bind(self) : clearTimeout;
  let SW = null;   // 15.31 testing only (?lgsoft): the same glass drawn by the processor when a browser has no WebGL
  function init(c, soft) {
    cv = c; gl = cv.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl && soft) { SW = cv.getContext("2d"); return; }
    if (!gl) throw new Error("no webgl");
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error("link"); gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const al = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
    U = {}; ["tA", "tB", "uCan", "uBar", "uLens", "uTint", "uPill", "uM", "uMag", "uRef", "uBand", "uRim", "uDpr", "uSh", "uPA", "uCA", "uCh"].forEach(k => U[k] = gl.getUniformLocation(pr, k));
    gl.uniform1i(U.tA, 0); gl.uniform1i(U.tB, 1);
  }
  function tex(img, t) {
    if (SW) { const c = new OffscreenCanvas(img.width, img.height), x = c.getContext("2d"); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, img.width, img.height).data, f = new Float32Array(d.length);
      for (let i = 0; i < d.length; i += 4) { const a = d[i + 3] / 255; f[i] = d[i] / 255 * a; f[i + 1] = d[i + 1] / 255 * a; f[i + 2] = d[i + 2] / 255 * a; f[i + 3] = a; } return { w: img.width, h: img.height, f }; }
    t = t || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR));
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE)); return t;
  }
  function clr() { if (SW) SW.clearRect(0, 0, cv.width, cv.height); else { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } }
  // the fragment shader above, line for line, run on the processor (testing only)
  function softDraw(TX, P) {
    const { cx, hw, hh, A } = P;
    const W = cv.width, H = cv.height, img = SW.createImageData(W, H), o = img.data, dpr = D.dpr, M = D.M, CW = D.CW, CH = D.CH;
    const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const smp = (T, u, v, out) => { const X = u * T.w - .5, Y = v * T.h - .5, x0 = Math.floor(X), y0 = Math.floor(Y), fx = X - x0, fy = Y - y0;
      for (let c = 0; c < 4; c++) out[c] = 0;
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const xx = Math.max(0, Math.min(T.w - 1, x0 + i)), yy = Math.max(0, Math.min(T.h - 1, y0 + j)), w = (i ? fx : 1 - fx) * (j ? fy : 1 - fy), k = (yy * T.w + xx) * 4;
        for (let c = 0; c < 4; c++) out[c] += T.f[k + c] * w; } };
    const t0 = D.tint, pc = D.pill, tint = [t0[0] * t0[3], t0[1] * t0[3], t0[2] * t0[3], t0[3] * A], pil = [pc[0] * pc[3], pc[1] * pc[3], pc[2] * pc[3], pc[3]];
    const PA = P.PA, mag = P.mag, ref = P.ref, bandK = P.band, rimK = P.rim, shK = P.sh, ca = P.ca, ch = P.ch, ly = D.H / 2, cr = [0, 0, 0, 0], cb = [0, 0, 0, 0];
    const oc = [0, 0, 0, 0], cc = [0, 0, 0, 0], bx = D.W / 2, by = D.H / 2;
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      const vx = (px + .5) / dpr, vy = (py + .5) / dpr, qx = vx - M, qy = vy - M, dx = qx - cx, dy = qy - ly;
      const sx = Math.max(Math.abs(dx) - (hw - hh), 0), ex = sx * Math.sign(dx), ey = dy, le = Math.hypot(ex, ey), d = le - hh, nx = ex / Math.max(le, 1e-3), ny = ey / Math.max(le, 1e-3);
      const ins = Math.max(0, Math.min(1, .5 - d * dpr)); smp(TX, vx / CW, vy / CH, oc);
      const ds = Math.hypot(sx, dy - 3) - hh, sh = (1 - ins) * Math.exp(-Math.max(ds, 0) / 5) * .22 * shK;
      let r = oc[0], g = oc[1], b = oc[2], a = oc[3] + sh * (1 - oc[3]);
      if (ins > 0) {
        const tt = Math.max(0, Math.min(1, -d / (hh * .55))), k = (1 - tt) * (1 - tt);
        const sxp = cx + dx / mag - nx * k * ref + M, syp = ly + dy / mag - ny * k * ref + M; smp(TB, sxp / CW, syp / CH, cc);
        if (ch > 0) { const ox = nx * k * ref * ch, oy = ny * k * ref * ch; smp(TB, (sxp - ox) / CW, (syp - oy) / CH, cr); smp(TB, (sxp + ox) / CW, (syp + oy) / CH, cb); cc[0] = cr[0]; cc[2] = cb[2]; cc[3] = Math.max(cr[3], cc[3], cb[3]); }
        for (let c = 0; c < 4; c++) cc[c] *= ca;
        const bsx = Math.max(Math.abs(qx - bx) - (bx - by), 0), bd = Math.hypot(bsx, qy - by) - by, tf = Math.max(0, Math.min(1, .5 + bd * dpr));
        let c0 = pil[0] * PA, c1 = pil[1] * PA, c2 = pil[2] * PA, c3 = pil[3] * PA;
        const t3 = tint[3] * tf; c0 = tint[0] * tf + c0 * (1 - t3); c1 = tint[1] * tf + c1 * (1 - t3); c2 = tint[2] * tf + c2 * (1 - t3); c3 = t3 + c3 * (1 - t3);
        c0 = cc[0] + c0 * (1 - cc[3]); c1 = cc[1] + c1 * (1 - cc[3]); c2 = cc[2] + c2 * (1 - cc[3]); c3 = cc[3] + c3 * (1 - cc[3]);
        const band = (1 - ss(1.2, 7, -d)) * ss(0, 1.2, -d) * ss(.45, .92, Math.abs(ny)) * bandK;
        c0 *= 1 - band; c1 *= 1 - band; c2 *= 1 - band; c3 = c3 + band * (1 - c3);
        const rim = (1 - ss(0, 1.6, -d)) * (.28 + .55 * Math.max(0, -.45 * nx - .89 * ny) + .3 * Math.max(0, .45 * nx + .89 * ny)) * rimK;
        c0 = rim + c0 * (1 - rim); c1 = rim + c1 * (1 - rim); c2 = rim + c2 * (1 - rim); c3 = rim + c3 * (1 - rim);
        r = c0 * ins + r * (1 - ins); g = c1 * ins + g * (1 - ins); b = c2 * ins + b * (1 - ins); a = c3 * ins + a * (1 - ins);
      }
      const i4 = (py * W + px) * 4; if (a > 0) { o[i4] = r / a * 255; o[i4 + 1] = g / a * 255; o[i4 + 2] = b / a * 255; o[i4 + 3] = a * 255; }
    }
    SW.putImageData(img, 0, 0);
  }
  function spring(key, target, k, z, dt) { const v = S[key + "v"], x = S[key], c = 2 * Math.sqrt(k) * z, a = -k * (x - target) - c * v; S[key + "v"] = v + a * dt; S[key] = x + S[key + "v"] * dt; }
  // 15.33: the shape of the glass at this moment, used by both the graphics chip and the test drawing
  function shape() {
    const lens = { hw: D.tabW * (D.lw || .52), hh: D.H * (D.lh || .55) }, pill = { hw: D.tabW / 2, hh: D.pillH / 2 };
    const p = Math.max(0, Math.min(1.15, S.s)), A = Math.max(0, Math.min(1, p)), sp = Math.abs(S.xv), q = S.q || 1;
    const hw = (pill.hw + (lens.hw - pill.hw) * p) * q, hh = (pill.hh + (lens.hh - pill.hh) * p) * (q < 1 ? 1 + (1 - q) * .35 : 1 - (q - 1) * .25);
    const cx = Math.max(hw - 6, Math.min(D.W - hw + 6, S.x));
    const pa = D.paHi ? (t => 1 - t * t * (3 - 2 * t))(Math.max(0, Math.min(1, (A - D.paLo) / (D.paHi - D.paLo)))) : Math.max(0, 1 - A * 2.2);
    return { cx, hw, hh, A, PA: pa, mag: 1 + (D.mag == null ? .16 : D.mag) * A, ref: (8 * A + Math.min(9, sp * .004)) * (D.refK || 1),
      band: (D.light ? .15 : .42) * A, rim: Math.min(1, (D.rimLo ? Math.max(0, A - D.rimLo) / (1 - D.rimLo) : A) * 1.35) * (D.rimK || 1), sh: A * (D.shK || 1),
      ca: D.dim ? 1 - D.dim * Math.max(0, Math.min(1, (1 - q) / .15)) : 1, ch: (D.chroma || 0) * A };
  }
  function draw() {
    const P = shape(), TX = (S.end ? TR : TA)[S.on] || TA[0];
    if (SW) return softDraw(TX, P);
    gl.viewport(0, 0, cv.width, cv.height);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, TB);
    gl.uniform2f(U.uCan, D.CW, D.CH); gl.uniform2f(U.uBar, D.W, D.H); gl.uniform1f(U.uM, D.M); gl.uniform1f(U.uDpr, D.dpr);
    gl.uniform4f(U.uLens, P.cx, D.H / 2, P.hw, P.hh);
    const t = D.tint, pc = D.pill; gl.uniform4f(U.uTint, t[0] * t[3], t[1] * t[3], t[2] * t[3], t[3] * P.A); gl.uniform4f(U.uPill, pc[0] * pc[3], pc[1] * pc[3], pc[2] * pc[3], pc[3]);
    gl.uniform1f(U.uPA, P.PA); gl.uniform1f(U.uMag, P.mag); gl.uniform1f(U.uRef, P.ref);
    gl.uniform1f(U.uBand, P.band); gl.uniform1f(U.uRim, P.rim); gl.uniform1f(U.uSh, P.sh); gl.uniform1f(U.uCA, P.ca); gl.uniform1f(U.uCh, P.ch);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  // 15.33: the motion, measured frame by frame from Apple Fitness (iOS 26) and used by the tab bar and every switch.
  // A move is a critically damped spring (about 0.42 s to settle, quick start then a long soft slow down). The thumb
  // turns into clear glass while it travels, turns solid again in the last part of the trip, lands about 15% narrower
  // and then slowly relaxes to its full width.
  const LGM = { holdK: 520, flyK: 272, sK: 600, qK: 420, relaxK: 110, swell: .07, land: .85, vRef: 1600 };
  function loop() {
    if (!S) return; const tn = now(), DT = Math.min(.034, Math.max(.004, (tn - S.t) / 1000)) * (self.LGSLOW || 1); S.t = tn;
    const nSub = Math.max(1, Math.ceil(DT / .004)), dt = DT / nSub;   // small steps, so the springs move the same at 60 and 120 frames a second
    for (let i = 0; i < nSub && S; i++) if (step(dt)) return;
    if (!S) return;
    draw(); if (!shown) { shown = true; post({ t: "shown", id: S.id }); }
    raf = RAF(loop);
  }
  function step(dt) {
    const vn = Math.min(1, Math.abs(S.xv) / LGM.vRef), segW = D.tabW;
    if (S.mode === "hold") { spring("x", S.tx, Math.abs(S.tx - S.x) > segW * .6 ? LGM.flyK : LGM.holdK, 1, dt); spring("s", 1, 500, .85, dt); spring("q", 1 + LGM.swell * vn, LGM.qK, 1, dt); }
    else if (S.mode === "pop") { spring("s", 1, 500, .85, dt); spring("q", 1, LGM.qK, 1, dt); if (now() - S.pt > 170 / (self.LGSLOW || 1)) { S.mode = "end"; S.end = true; S.on = S.to; } }
    else if (S.mode === "fly") {
      spring("x", S.tx, LGM.flyK, 1, dt);
      const d = Math.abs(S.x - S.tx), far = S.d0 >= segW * .35, u = 1 - d / Math.max(S.d0, 1);
      spring("s", far ? Math.max(0, Math.min(1, (.9 - u) / .3)) : 0, LGM.sK, 1, dt);
      spring("q", far && u > .88 ? LGM.land : 1 + LGM.swell * vn, LGM.qK, 1, dt);
      if (d < .8 && Math.abs(S.xv) < 25) { S.mode = "end"; S.end = true; S.on = S.to; }
    } else if (S.mode === "end") {
      spring("x", S.tx, LGM.flyK, 1, dt); spring("s", -.02, LGM.sK, 1, dt); spring("q", 1, LGM.relaxK, 1, dt);
      if (S.s <= .01 && Math.abs(S.q - 1) < .004 && Math.abs(S.qv) < .05 && Math.abs(S.x - S.tx) < .4) { S.s = 0; S.q = 1; S.x = S.tx; draw(); const id = S.id; S = null; post({ t: "done", id }); return true; }
    }
    return false;
  }
  function begin(x, on) {
    if (!S) { S = { x, xv: 0, s: 0, sv: 0, q: 1, qv: 0, tx: x, mode: "hold", on: Math.max(0, on), to: on, end: false, t: now() }; shown = false; CAF(raf); raf = RAF(loop); }
    else { S.mode = "hold"; S.end = false; }
  }
  return m => {
    try {
      if (m.t === "init") { init(m.cv, m.soft); return; }
      if (m.t === "tex") {
        D = m.d; if (cv.width !== D.pw || cv.height !== D.ph) { cv.width = D.pw; cv.height = D.ph; }
        TA = m.A.map((b, i) => tex(b, TA[i])); TR = m.R.map((b, i) => tex(b, TR[i])); TB = tex(m.B, TB);
        m.A.concat(m.R, [m.B]).forEach(b => b.close && b.close()); post({ t: "ready" }); return;
      }
      if (!D) return;
      if (m.t === "down") { begin(m.from, m.on); if (m.re) S.on = Math.max(0, m.on); S.tx = m.x; if (S.id !== m.id) { S.id = m.id; shown = false; } }
      else if (m.t === "move") { if (S && S.mode === "hold") S.tx = m.x; }
      else if (m.t === "up") { if (S) { S.mode = "fly"; S.tx = D.centers[m.idx]; S.to = m.idx; S.d0 = Math.abs(S.x - S.tx); } }
      else if (m.t === "fly") { begin(D.centers[m.from], m.from); S.mode = m.from === m.to ? "pop" : "fly"; S.pt = now(); S.tx = D.centers[m.to]; S.to = m.to; S.d0 = Math.abs(S.x - S.tx); if (S.id !== m.id) { S.id = m.id; shown = false; } }
      else if (m.t === "clear") { if (!S) clr(); }
      else if (m.t === "stop") { S = null; CAF(raf); clr(); }
      else if (m.t === "slow") self.LGSLOW = m.v;
    } catch (err) { post({ t: "error", e: String(err) }); }
  };
}
// where the row sits right now, relative to the glass canvas; if it moved since the glass was drawn, redraw first
function lgSig() { const cap = $("#tabs .tcap"); if (!cap) return ""; return tabBtns().map(b => { const i = b.querySelector(".tic"), l = b.querySelector(".tlb"); return [b.offsetLeft, b.offsetWidth, i.offsetTop, i.offsetLeft, l.offsetTop, l.offsetHeight].join(","); }).join("|") + "|" + cap.offsetWidth + "x" + cap.offsetHeight; }
function lgOk() { return !!LG.ready; }
function lgCheck() { if (!LG.ok || LG.run || !LG.ready || document.hidden || $("#tabs").hidden) return; if (lgSig() !== LG.sig) lgBuild(); }
setInterval(lgCheck, 1500);
function lgMsg(m, transfer) { if (LG.worker) LG.worker.postMessage(m, transfer || []); else if (LG.local) LG.local(m); }
function lgOnMsg(m) {
  const T = $("#tabs");
  if (m.t === "ready") LG.ready = true;
  else if (m.t === "shown") { if (LG.run && m.id === LG.rid) T.classList.add("lgon"); }
  else if (m.t === "done") { if (m.id !== LG.rid) return;
    LG.run = false; const b = tabBtns().find(x => x.classList.contains("on")); if (b) { pillTo(b, true); TABX = b.offsetLeft + b.offsetWidth / 2; }
    T.classList.remove("lgon"); requestAnimationFrame(() => lgMsg({ t: "clear" }));
  } else if (m.t === "error") { console.error("glass", m.e); LG.ok = LG.ready = false; T.classList.remove("lgon"); LG.run = false; }
}
function lgInit() {
  const cap = $("#tabs .tcap"); if (!cap || LG.cv) return;
  try {
    const cv = document.createElement("canvas"); cv.className = "lgl"; cap.appendChild(cv); LG.cv = cv;
    let done = false;
    if (cv.transferControlToOffscreen && typeof Worker === "function" && !/[?&]noworker/.test(location.search)) {
      try {
        const src = "self.LGSLOW=1;const h=(" + lgCore.toString() + ")(m=>postMessage(m));onmessage=e=>h(e.data);";
        const w = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
        const off = cv.transferControlToOffscreen(); w.onmessage = e => lgOnMsg(e.data); w.onerror = e => { console.error(e); };
        w.postMessage({ t: "init", cv: off }, [off]); LG.worker = w; LG.mode = "worker"; done = true;
      } catch (err) { console.error(err); }
    }
    if (!done) { const h = lgCore(m => setTimeout(() => lgOnMsg(m), 0)); h({ t: "init", cv }); LG.local = h; LG.mode = "page"; }
    LG.ok = true; lgBuild();
    window.addEventListener("resize", () => lgBuild());
    if (window.ResizeObserver) new ResizeObserver(() => { if (!LG.run && cap.offsetWidth && (!LG.ready || lgSig() !== LG.sig)) lgBuild(); }).observe(cap);   // 15.53 speed: the bar goes away under every page; coming back at the same size it needs no new pictures
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") setTimeout(() => { if (!LG.run && lgSig() !== LG.sig) lgBuild(); }, 400); });
    [600, 1800].forEach(t => setTimeout(() => { if (!LG.run && lgSig() !== LG.sig) lgBuild(); }, t));
    new MutationObserver(() => lgBuild()).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  } catch (err) { console.error(err); LG.ok = false; }
}
const LGIMG = {};
function lgIcon(svg, color, px) {
  const c = svg.cloneNode(true); c.removeAttribute("class"); c.setAttribute("color", color); c.setAttribute("width", px); c.setAttribute("height", px);
  const s = new XMLSerializer().serializeToString(c); if (LGIMG[s]) return LGIMG[s];
  const im = new Image(); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
  return LGIMG[s] = im.decode().then(() => im);
}
let LGBUILD = 0;
async function lgBuild() {
  if (!LG.ok || LG.run) return; const my = ++LGBUILD; LG.ready = false;
  try { await document.fonts.ready; } catch (_) {}
  const cap = $("#tabs .tcap"), M = LG.M, W0 = cap.offsetWidth, H0 = cap.offsetHeight;
  LG.cv.style.cssText = "left:" + -M + "px;top:" + -M + "px;width:" + (W0 + 2 * M) + "px;height:" + (H0 + 2 * M) + "px";
  const cvr = LG.cv.getBoundingClientRect(), sc = cvr.width / (W0 + 2 * M) || 1, cr = { left: cvr.left + M * sc, top: cvr.top + M * sc };
  const W = W0, H = H0, dpr = Math.min(3, devicePixelRatio || 1), CW = W + 2 * M, CH = H + 2 * M;
  const cs = getComputedStyle($("#tabs")), acc = cs.getPropertyValue("--gacc").trim() || "#3E9BFF";
  const btns = tabBtns(), txt = cs.getPropertyValue("--gltext").trim() || "#f5f5f7", light = document.documentElement.dataset.theme === "light";
  const rel = el => { const r = el.getBoundingClientRect(); return { x: (r.left - cr.left) / sc + M, y: (r.top - cr.top) / sc + M, w: r.width / sc, h: r.height / sc }; };
  const draw = async (inLens, onIdx, rest) => {
    const c = document.createElement("canvas"); c.width = Math.round(CW * dpr); c.height = Math.round(CH * dpr); const x = c.getContext("2d"); x.scale(dpr, dpr);
    for (let i = 0; i < btns.length; i++) {
      const b = btns[i], svg = b.querySelector(inLens || i === onIdx ? ".tic .f" : ".tic .o") || b.querySelector(".tic svg"), color = inLens || (rest && i === onIdx) ? acc : txt;
      const r = rel(svg), im = await lgIcon(svg, color, Math.round(r.w * dpr)); x.drawImage(im, r.x, r.y, r.w, r.h);
      const l = b.querySelector(".tlb"), lr = rel(l), ls = getComputedStyle(l);
      x.font = ls.fontWeight + " " + ls.fontSize + " " + ls.fontFamily; if ("letterSpacing" in x) x.letterSpacing = ls.letterSpacing;
      x.textAlign = "center"; x.fillStyle = color;
      const mk = document.createElement("span"); mk.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline"; l.appendChild(mk);
      const base = (mk.getBoundingClientRect().top - cr.top) / sc + M; mk.remove();
      if (!inLens) { x.shadowColor = light ? "rgba(255,255,255,.6)" : "rgba(0,0,0,.35)"; x.shadowBlur = 8 * dpr; }
      x.fillText(l.textContent, lr.x + lr.w / 2, base); x.shadowColor = "transparent"; x.shadowBlur = 0;
    }
    return createImageBitmap(c);
  };
  const A = [], R = []; for (let i = 0; i < btns.length; i++) { A.push(await draw(false, i)); R.push(await draw(false, i, true)); }
  const B = await draw(true, -1); if (my !== LGBUILD) return;
  LG.sig = lgSig();
  const pillEl = $("#tabs .pill"), pcs = pillEl ? getComputedStyle(pillEl).backgroundColor : "rgba(8,8,10,.62)";
  const num = s => (s.match(/[\d.]+/g) || [0, 0, 0, 1]).map(Number), pv = num(pcs);
  const d = { W, H, CW, CH, M, dpr, pw: Math.round(CW * dpr), ph: Math.round(CH * dpr), light, tabW: btns[0].offsetWidth, pillH: pillEl ? pillEl.offsetHeight : 50,
    tint: (v => [v[0] / 255, v[1] / 255, v[2] / 255, v.length > 3 ? v[3] : 1])(num(cs.getPropertyValue("--gl")) ), pill: [pv[0] / 255, pv[1] / 255, pv[2] / 255, pv.length > 3 ? pv[3] : 1],
    centers: btns.map(b => b.offsetLeft + b.offsetWidth / 2) };
  Object.assign(LG, d);
  lgMsg({ t: "tex", d, A, R, B }, A.concat(R, [B]));
}
// ----- 15.31: the same Liquid Glass on every D W M 6M Y switch -----
// The switch uses the tab bar's own glass (lgCore above): the same lens, the same springs, the same stretch
// when it moves fast, drawn by the graphics chip on its own worker thread so it keeps moving while the
// graph under it redraws. One glass canvas serves every switch: it moves into the switch on the open page.
// Touch: the thumb swells into a clear lens at once and follows the finger. Let go (or tap): it flies to the
// segment and settles back into the thumb. The picked label is blue (--gacc, the tab bar's blue).
const LGS = { ok: false, ready: false, run: false, rid: 0, b: 0, M: 20, owner: null, sig: "", eat: 0, G: null };
const lgsBtns = seg => [...seg.querySelectorAll(":scope > button")];
const lgsDbg = t => { if (/[?&]lgdbg/.test(location.search)) document.title = "LG " + t; };   // testing only
function lgsMsg(m, tr) { if (LGS.w) LGS.w.postMessage(m, tr || []); else if (LGS.local) LGS.local(m); }
function lgsInit() {
  if (LGS.cv) return LGS.ok;
  const cv = document.createElement("canvas"); cv.className = "lgs"; cv.setAttribute("aria-hidden", "true"); LGS.cv = cv;
  try {
    let done = false;
    if (cv.transferControlToOffscreen && typeof Worker === "function" && !/[?&]noworker/.test(location.search)) {
      try {
        const src = "self.LGSLOW=1;const h=(" + lgCore.toString() + ")(m=>postMessage(m));onmessage=e=>h(e.data);";
        const w = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
        const off = cv.transferControlToOffscreen(); w.onmessage = e => lgsOnMsg(e.data); w.onerror = e => { console.error(e); };
        w.postMessage({ t: "init", cv: off, soft: /[?&]lgsoft/.test(location.search) }, [off]); LGS.w = w; done = true;
      } catch (err) { console.error(err); }
    }
    if (!done) { const h = lgCore(m => setTimeout(() => lgsOnMsg(m), 0)); h({ t: "init", cv, soft: /[?&]lgsoft/.test(location.search) }); LGS.local = h; }
    LGS.ok = true;
  } catch (err) { console.error(err); LGS.ok = false; lgsDbg("initfail " + err); }
  return LGS.ok;
}
function lgsOnMsg(m) {
  const seg = LGS.owner;
  lgsDbg(m.t + (m.e ? ":" + m.e : "") + " " + (LGS.w ? "w" : "p"));
  if (m.t === "ready") { LGS.ready = true; LGS.key = LGS.nkey; if (seg) seg.classList.add("lgr"); }
  else if (m.t === "shown") { if (LGS.run && m.id === LGS.rid && seg) seg.classList.add("lgon"); }
  else if (m.t === "done") { if (m.id !== LGS.rid) return; lgsEnd(); }
  else if (m.t === "error") { console.error("glass switch", m.e); LGS.ok = LGS.ready = false; lgsEnd(); if (seg) seg.classList.remove("lgr"); }
}
// the glass is put away: the real thumb and labels show again, already on the picked segment
function lgsEnd() {
  LGS.run = false; clearTimeout(LGS.safe); const seg = LGS.owner; if (seg) seg.classList.remove("lgon");
  if (LGS.later) LGS.later(200);   // anything that moved while the glass was up gets drawn again
  requestAnimationFrame(() => { if (!LGS.run) lgsMsg({ t: "clear" }); });
}
// where the labels sit right now; if this changes, the glass pictures are drawn again
function lgsSig(seg) { return lgsBtns(seg).map(b => b.offsetLeft + "," + b.offsetWidth + "," + b.offsetTop + "," + b.textContent).join("|") + "|" + seg.offsetWidth + "x" + seg.offsetHeight; }
async function lgsBuild(seg) {
  if (!seg || !lgsInit() || LGS.run) return;
  const my = ++LGS.b; LGS.ready = false; if (LGS.owner && LGS.owner !== seg) LGS.owner.classList.remove("lgr", "lgon");
  LGS.owner = seg; seg.classList.remove("lgr");
  try { await document.fonts.ready; } catch (_) {}
  if (my !== LGS.b || !seg.isConnected || LGS.run) return;
  const M = LGS.M, W = seg.offsetWidth, H = seg.offsetHeight, btns = lgsBtns(seg), th = seg.querySelector(".n4-th");
  if (!W || !H || !btns.length) return;
  const cv = LGS.cv; if (cv.parentNode !== seg) seg.appendChild(cv);
  cv.style.cssText = "left:" + -M + "px;top:" + -M + "px;width:" + (W + 2 * M) + "px;height:" + (H + 2 * M) + "px";
  const cvr = cv.getBoundingClientRect(), sc = cvr.width / (W + 2 * M) || 1, cr = { left: cvr.left + M * sc, top: cvr.top + M * sc };
  const dpr = Math.min(3, devicePixelRatio || 1), CW = W + 2 * M, CH = H + 2 * M;
  const off = btns.find(b => !b.classList.contains("on")) || btns[0], txt = getComputedStyle(off).color || "#fff";
  // 15.53 speed: the switch of the next page mostly looks the same (D W M 6M Y). Then the pictures that are there already are used again
  LGS.nkey = [lgsSig(seg), dpr, txt, getComputedStyle(seg).backgroundColor, th && getComputedStyle(th).backgroundColor, th && th.offsetHeight, getComputedStyle(off).font].join("~");
  if (LGS.key === LGS.nkey) { LGS.centers = btns.map(b => b.offsetLeft + b.offsetWidth / 2); LGS.sig = lgsSig(seg); LGS.ready = true; seg.classList.add("lgr"); return; }
  LGS.key = "";
  // each label's middle, read from the text itself, so the drawn copy sits exactly where the real one does
  const spots = btns.map(b => {
    const rg = document.createRange(); rg.selectNodeContents(b); const r = rg.getBoundingClientRect(), cs = getComputedStyle(b);
    return { x: (r.left + r.width / 2 - cr.left) / sc + M, y: (r.top + r.height / 2 - cr.top) / sc + M, t: b.textContent.trim(), fs: cs.fontSize, ff: cs.fontFamily, ls: cs.letterSpacing };
  });
  const draw = (mode, onIdx) => {   // 15.33: Apple's labels stay white everywhere; the picked one (and any inside the lens) is a little bolder
    const c = document.createElement("canvas"); c.width = Math.round(CW * dpr); c.height = Math.round(CH * dpr);
    const x = c.getContext("2d"); x.scale(dpr, dpr); x.textAlign = "center"; x.textBaseline = "alphabetic";
    spots.forEach((p, i) => {
      const bold = mode === "b" || i === onIdx;
      x.font = (bold ? 600 : 500) + " " + p.fs + " " + p.ff; if ("letterSpacing" in x && p.ls && p.ls !== "normal") x.letterSpacing = p.ls;
      x.fillStyle = txt;
      const mt = x.measureText(p.t), A = mt.fontBoundingBoxAscent, D = mt.fontBoundingBoxDescent;
      const base = A != null && D != null ? p.y + (A - D) / 2 : p.y + parseFloat(p.fs) * .35;
      x.fillText(p.t, p.x, base);
    });
    return createImageBitmap(c);
  };
  const A = [], R = []; for (let i = 0; i < btns.length; i++) { A.push(await draw("a", i)); R.push(await draw("r", i)); }
  const B = await draw("b", -1);
  if (my !== LGS.b || !seg.isConnected || LGS.run) { A.concat(R, [B]).forEach(b => b.close && b.close()); return; }
  const num = s => (String(s).match(/[\d.]+/g) || [0, 0, 0, 1]).map(Number), pv = num(th ? getComputedStyle(th).backgroundColor : "rgb(92,92,97)");
  const d = { W, H, CW, CH, M, dpr, pw: Math.round(CW * dpr), ph: Math.round(CH * dpr), light: false,
    tabW: btns[0].offsetWidth, pillH: th ? th.offsetHeight : H - 4,
    // 15.33: sizes measured from Apple Fitness: the lens is about 19% wider than the thumb and 19% taller than the bar,
    // nothing inside it is made bigger, the rim is soft, edges split light into a faint rainbow, the landing label dims
    lw: .595, lh: .595, refK: .55, mag: 0, rimK: .4, rimLo: .45, shK: .6, dim: .35, chroma: .12, paLo: .35, paHi: .85,
    tint: (v => [v[0] / 255, v[1] / 255, v[2] / 255, .9])(num(getComputedStyle(seg).backgroundColor)), pill: [pv[0] / 255, pv[1] / 255, pv[2] / 255, pv.length > 3 ? pv[3] : 1],
    centers: btns.map(b => b.offsetLeft + b.offsetWidth / 2) };
  LGS.centers = d.centers; LGS.sig = lgsSig(seg);
  lgsMsg({ t: "tex", d, A, R, B }, A.concat(R, [B]));
  const sl = /[?&]lgslow=([\d.]+)/.exec(location.search); if (sl) lgsMsg({ t: "slow", v: +sl[1] });   // testing only: slow motion
}
function lgsAttach(seg) {
  if (seg._lgs) return; seg._lgs = 1;
  if (window.ResizeObserver) new ResizeObserver(() => { if (seg === LGS.owner && LGS.later) LGS.later(120); }).observe(seg);   // the switch changed size: draw the glass again
  const scale = () => seg.getBoundingClientRect().width / seg.offsetWidth || 1;
  const local = e => (e.clientX - seg.getBoundingClientRect().left) / scale();
  const near = x => { let best = 0, d = 1e9; lgsBtns(seg).forEach((b, i) => { const k = Math.abs(b.offsetLeft + b.offsetWidth / 2 - x); if (k < d) { d = k; best = i; } }); return best; };
  seg.addEventListener("pointerdown", e => {
    if (e.button > 0 || LGS.G) return;
    if (!LGS.ready || LGS.owner !== seg || lgsSig(seg) !== LGS.sig) { if (!LGS.run) lgsBuild(seg); return; }   // the plain switch answers this one
    const on = Math.max(0, lgsBtns(seg).findIndex(b => b.classList.contains("on"))), x = local(e);
    LGS.G = { id: e.pointerId, x0: e.clientX, x, hover: near(x), on };
    try { seg.setPointerCapture(e.pointerId); } catch (_) {}
    LGS.run = true; LGS.rid++; clearTimeout(LGS.safe);
    lgsMsg({ t: "down", x, from: LGS.centers[on], on, re: 1, id: LGS.rid }); haptic();
  });
  seg.addEventListener("pointermove", e => {
    const G = LGS.G; if (!G || G.id !== e.pointerId) return; G.x = local(e); lgsMsg({ t: "move", x: G.x });
    const h = near(G.x); if (h !== G.hover) { if (Math.abs(e.clientX - G.x0) > 6) haptic(); G.hover = h; }
    e.preventDefault();
  });
  const end = e => {
    const G = LGS.G; if (!G || G.id !== e.pointerId) return; LGS.G = null;
    const cancel = e.type === "pointercancel", idx = cancel ? G.on : near(G.x), b = lgsBtns(seg)[idx];
    LGS.eat = Date.now() + 450; lgsMsg({ t: "up", idx });
    const rid = LGS.rid; LGS.safe = setTimeout(() => { if (LGS.run && LGS.rid === rid) { lgsMsg({ t: "stop" }); lgsEnd(); } }, 1600);
    if (!cancel && idx !== G.on && b && ACT[b.dataset.a]) { try { ACT[b.dataset.a](b); } catch (err) { console.error(err); } }
  };
  seg.addEventListener("pointerup", end); seg.addEventListener("pointercancel", end);
  seg.addEventListener("lostpointercapture", e => { if (LGS.G && LGS.G.id === e.pointerId) end({ type: "pointerup", pointerId: e.pointerId }); });
  // the tap was already handled on lift, so the click that follows does nothing
  seg.addEventListener("click", e => { if (Date.now() < LGS.eat) { e.stopPropagation(); e.preventDefault(); } }, true);
}
// find the switch on the open page, hook it up, and draw its glass pictures
function lgsScan() {
  const pg = $("#page"), seg = pg && pg.classList.contains("on") ? pg.querySelector(".n4-seg") : null;
  lgsDbg("scan " + !!seg); if (!seg) return; lgsAttach(seg);
  if (!LGS.run && (LGS.owner !== seg || !LGS.ready || lgsSig(seg) !== LGS.sig)) lgsBuild(seg);
}
(function lgsBoot() {
  const pg = document.getElementById("page"); if (!pg) return setTimeout(lgsBoot, 300);
  let q = 0; const later = LGS.later = ms => { clearTimeout(q); q = setTimeout(lgsScan, ms); };
  new MutationObserver(() => later(LGS.key ? 60 : 520)).observe(pg, { childList: true, attributes: true, attributeFilter: ["class"] });   // the first pictures are drawn when the page has stopped sliding
  if (window.ResizeObserver) new ResizeObserver(() => later(120)).observe(pg);
  addEventListener("resize", () => later(150));
  new MutationObserver(() => { LGS.sig = ""; later(60); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  document.addEventListener("visibilitychange", () => { if (LGS.run || LGS.G) { LGS.G = null; lgsMsg({ t: "stop" }); lgsEnd(); } if (document.visibilityState === "visible") later(400); });
  later(300);
})();
// ----- boot -----
// 14.5: Apple's grey spinner on black while NitFit opens (Nit, 13 Dec), gone once the first screen is drawn
function bootDone() { const b = document.getElementById("nfboot"); if (!b) return; b.classList.add("go"); setTimeout(() => b.remove(), 300); }
setTimeout(bootDone, 6000);
// 14.6: a newer NitFit was saved in the background. If the app opened only a moment ago, reload once now
// (the spinner covers it); otherwise the new version shows the next time NitFit opens.
const BOOT_AT = Date.now();
if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", e => {
  if (!e.data || e.data.t !== "nitfit-updated") return;
  if (Date.now() - BOOT_AT < 8000 && !sessionStorage.getItem("nitfit:reloaded")) { sessionStorage.setItem("nitfit:reloaded", "1"); location.reload(); }
});   // never leave the spinner up, whatever happens
// 15.28: an iPhone home-screen app often comes back from the background without opening again, so it could
// stay on an old version for days. Each time NitFit comes to the front, it checks the page on the internet; when the
// app file there is newer and no workout is running, it reloads once.
document.addEventListener("visibilitychange", async () => {
  if (document.visibilityState !== "visible") return;
  try {
    if ("serviceWorker" in navigator) navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {});
    const t = await (await fetch("index.html?nfcheck=" + Date.now(), { cache: "no-store" })).text(), m = /app\.([0-9a-f]{10})\.js/.exec(t);
    const cur = [...document.scripts].map(s => /app\.([0-9a-f]{10})\.js/.exec(s.src)).find(Boolean);
    if (m && cur && m[1] !== cur[1] && !(typeof activeSession === "function" && activeSession())) location.reload();
  } catch (_) {}
});
async function boot() {
  try { await coreBoot(); } catch (e) { bootDone(); $("#main").innerHTML = '<div class="head"><div class="title">NitFit</div></div><p class="hint" style="padding:20px">NitFit could not open its storage. Close it and open it again.</p>'; return; }
  applyTheme(); if (typeof n4boot === "function") n4boot(); render(); bindCompact($("#main")); tabsGlass();
  requestAnimationFrame(bootDone);
  try { const r = JSON.parse(localStorage.getItem("nitfit:rest") || "null"); if (r && r.end > Date.now()) { REST = r; restIv = setInterval(paintRest, 250); } } catch (_) {}
  if (activeSession()) { PAGE = { kind: "log" }; renderPage(); }
  try { matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => { if (S.settings.theme === "system") { applyTheme(); render(); } }); } catch (_) {}
  if (KV.token) syncNow(true);
  if ("serviceWorker" in navigator && isStandalone()) navigator.serviceWorker.register("sw.js").catch(() => {});
  setInterval(() => { const s = activeSession(); if (!s) return; const P = pauseOf(s), t = fmtClock(elapsed(s)); ["#clock", "#mclock"].forEach(q => { const el = $(q); if (el) { el.textContent = t; el.classList.toggle("paused", !!P.at); } }); }, 1000);
  let lastDay = today();
  document.addEventListener("visibilitychange", () => { if (document.visibilityState !== "visible") return; if (today() !== lastDay) { lastDay = today(); render(); } if (KV.token) syncNow(); if (REST) paintRest(); });
}
boot();
