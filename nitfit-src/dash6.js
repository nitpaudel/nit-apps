// ===== NitFit 15.1: the whole Workout section, rebuilt from scratch (Dec 15 2026) =====
// Nit rated 15.0 a 4 out of 10. The idea now: your week is a deck of seven big stages you swipe
// through, and inside a workout you see one exercise at a time, big, with almost no words.
// Every muscle picture comes from dash6/make_w6.py, so they all have the same full red.
// The logic under it (smart targets, sets, rest, supersets, swaps, the keypad) is the same as before.

const W6I = {
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5.6v12.8c0 .8.9 1.3 1.6.9l10.2-6.4c.6-.4.6-1.3 0-1.7L9.6 4.7C8.9 4.3 8 4.8 8 5.6z" fill="currentColor"/></svg>',
  tick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 12.5l4.2 4.2L18.5 7.8"/></svg>',
  chev: '<svg viewBox="0 0 9 15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5l6 6-6 6"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  fwd: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9l7 7 7-7"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5.5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="18.5" cy="12" r="1.9"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.6" r=".6" fill="currentColor"/></svg>',
  swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4L3.5 7.5 7 11"/><path d="M3.5 7.5H16a4.5 4.5 0 0 1 0 9h-1"/><path d="M17 20l3.5-3.5L17 13"/></svg>',
  dial: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>',
  spark: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5l1.9 5.6 5.6 1.9-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.9z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/></svg>',
  flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.9 3.3-5.6 3.8-9.8 2.6 1.6 4 4 4.2 6.3.8-.6 1.4-1.6 1.6-2.8 1.9 1.7 3.4 3.8 3.4 6.3 0 3.6-2.6 6.2-6.5 6.2z"/></svg>',
  leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15"/><path d="M5 19l7-7"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="5" width="3.6" height="14" rx="1.2"/><rect x="13.9" y="5" width="3.6" height="14" rx="1.2"/></svg>',
  mini: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="3.5"/><path d="M8 15.5h8"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M5.5 7l1 12a2 2 0 0 0 2 1.8h7a2 2 0 0 0 2-1.8l1-12M9 7V4.5h6V7"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
};
const w6dayImg = dk => "w6/day-" + dk + ".webp";
const w6short = id => { let n = ((getEx(id) || {}).n || "").split(",")[0].replace(/\s*\(.*?\)/g, "").trim(); return n.length > 22 ? n.slice(0, 21).trim() + "…" : n; };
const w6exImg = id => "w6/e-" + id + ".webp";
const w6legs = dk => !!dk && /^legs/.test(dk);
const w6mins = items => Math.max(15, Math.round((10 + items.reduce((a, it) => a + (it.n || 0) * 2.4, 0)) / 5) * 5);
const w6range = (lo, hi) => lo === hi ? String(lo) : lo + "–" + hi;
const w6sheet = (title, sub, html, opts) => { openSheet(title, sub, html, opts); $("#sheet").classList.add("w6s"); };
const w6finished = x => sessionsSorted().filter(s => s.d === x && s.endTs && sessionSets(s.id).length);
function w6rel(x) {
  const d = today(), n = daysBetween(x, d);
  return n === 0 ? "Today" : n === 1 ? "Yesterday" : n === -1 ? "Tomorrow" : Math.abs(n) < 7 ? WEEKDAYS[dow(x)] : niceDate(x);
}
const w6thumb = (src, legs, cls) => '<span class="w6-th' + (legs ? " legs" : "") + (cls ? " " + cls : "") + '"><img alt="" loading="lazy" decoding="async" src="' + src + '"></span>';

// ---------- THE TAB: your week as a deck ----------
let W6IDX = null;
function w6page(x, d, act) {
  const dk = dayKeyFor(x), fin = w6finished(x), live = act && act.d === x, isT = x === d;
  let st = live ? "live" : fin.length ? "done" : !dk ? "rest" : "plan";
  const s = fin.length ? fin[fin.length - 1] : null, k = live ? act.dayKey : s ? s.dayKey : dk;
  const name = live ? act.name : s ? s.name : dk ? DAYS[dk].name : "Rest day";
  const when = w6rel(x);
  let tag = "", btns = "";
  if (st === "live") { tag = '<span class="w6-tag live"><i></i>In progress</span>'; btns = '<button class="w6-cta press" data-a="resume">' + W6I.play + "Resume</button>"; }
  else if (st === "done") { tag = '<span class="w6-tag done">' + W6I.tick + "Done</span>"; btns = '<button class="w6-cta glass press" data-a="w6sess" data-id="' + s.id + '">See workout</button>'; }
  else if (st === "plan") btns = '<button class="w6-cta press" data-a="w6go" data-day="' + dk + '">' + W6I.play + "Start</button>";
  if (k && st !== "rest") btns += '<button class="w6-round press" data-a="preview" data-day="' + k + '" aria-label="See the exercises">' + W6I.fwd + "</button>";
  const img = st === "rest" ? '<img class="w6-body rest" alt="" decoding="async" src="w5/front-d.webp">' : k ? '<img class="w6-body" alt="" decoding="async" loading="' + (isT ? "eager" : "lazy") + '" src="' + w6dayImg(k) + '">' : '<img class="w6-body rest" alt="" src="w5/front-d.webp">';
  return '<section class="w6-pg' + (st === "rest" ? " rest" : "") + (isT ? " today" : "") + '" data-x="' + x + '"' + (k && st !== "rest" ? ' data-a="preview" data-day="' + k + '"' : "") + '>'
    + '<div class="w6-stage"><div class="w6-glow"></div>' + img + "</div>"
    + '<div class="w6-pt"><div class="w6-eb"><span>' + esc(when) + "</span>" + tag + '</div><h2 class="w6-h">' + esc(name) + "</h2>"
    + (st === "rest" ? '<p class="w6-q">Recovery is part of the plan.</p>' : '<div class="w6-btns">' + btns + "</div>") + "</div></section>";
}
function vWorkout6() {
  const d = today(), act = activeSession(), s0 = w5weekStart(d);
  let pages = "", dots = "";
  for (let i = 0; i < 7; i++) {
    const x = addDays(s0, i), dk = dayKeyFor(x), dn = w6finished(x).length > 0;
    pages += w6page(x, d, act);
    dots += '<button class="w6-dot' + (dn ? " done" : !dk ? " rest" : "") + (x === d ? " today" : "") + '" data-a="w6dot" data-i="' + i + '" aria-label="' + WEEKDAYS[dow(x)] + '"><i></i></button>';
  }
  let h = '<div class="n4-dhead w6-head"><h1 class="n4-lt">Workout</h1><button class="w6-ib press" data-a="w6new" aria-label="New workout">' + W6I.plus + "</button></div>";
  h += '<div class="w6-deck" id="w6deck">' + pages + '</div><div class="w6-dots" id="w6dots">' + dots + "</div>";
  const past = sessionsSorted().filter(s => s.endTs && sessionSets(s.id).length).reverse().slice(0, 3);
  if (past.length) {
    h += '<div class="w6-sec"><h3>Recent</h3><button class="w6-link press" data-a="history">See all</button></div><div class="w6-group">'
      + past.map(s => '<button class="w6-row press" data-a="w6sess" data-id="' + s.id + '">' + w6thumb(s.dayKey ? w6dayImg(s.dayKey) : "w5/front-d.webp", w6legs(s.dayKey)) + '<span class="w6-rm"><b>' + esc(s.name) + "</b><em>" + esc(w6rel(s.d)) + " · " + Math.max(1, Math.round((Date.parse(s.endTs) - Date.parse(s.startTs)) / 60000)) + " min</em></span><i class=\"w6-chev\">" + W6I.chev + "</i></button>").join("") + "</div>";
  }
  return '<div class="n4 w6x">' + h + "</div>";
}
function w6attach() {
  const deck = $("#w6deck"); if (!deck) return;
  const s0 = w5weekStart(today()), ti = Math.max(0, Math.min(6, daysBetween(s0, today())));
  const idx = W6IDX != null ? W6IDX : ti;
  deck.scrollLeft = idx * deck.clientWidth;
  const paint = () => { const i = Math.round(deck.scrollLeft / Math.max(1, deck.clientWidth)); W6IDX = i; $$("#w6dots .w6-dot").forEach((b, k) => b.classList.toggle("on", k === i)); $$("#w6deck .w6-pg").forEach((p, k) => p.classList.toggle("on", k === i)); };
  paint(); let raf = 0;
  deck.addEventListener("scroll", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); }, { passive: true });
}
ACT.w6dot = el => { const deck = $("#w6deck"); if (!deck) return; haptic(); deck.scrollTo({ left: +el.dataset.i * deck.clientWidth, behavior: "smooth" }); };
ACT.w6new = () => w6sheet("New workout", "", '<div class="w6-tiles">' + DAY_KEYS.map(k => '<button class="w6-tile press" data-a="preview" data-day="' + k + '"><span class="w6-tg"></span><img alt="" loading="lazy" src="' + w6dayImg(k) + '" class="' + (w6legs(k) ? "legs" : "") + '"><b>' + esc(DAYS[k].name) + "</b></button>").join("") + '</div><button class="w6-wide press" data-a="emptyWorkout">' + W6I.plus + "Empty workout</button>");
ACT.createMenu = ACT.w6new;
ACT.pickDay = ACT.w6new;

// Start: a short 3, 2, 1 with the day's muscles behind it, then the workout
ACT.w6go = el => {
  if (activeSession()) return ACT.resume();
  const dk = el.dataset.day; if (!dk || !DAYS[dk]) return;
  haptic(); closeSheet();
  const go = () => { if (!ov.isConnected) return; clearTimeout(ov._t); ov.classList.add("w6-out"); setTimeout(() => ov.remove(), 260); ACT.start({ dataset: { day: dk } }); };
  const ov = document.createElement("div"); ov.className = "n4 w6-cd";
  const C = 2 * Math.PI * 96;
  ov.innerHTML = '<div class="w6-cdg"></div><img class="w6-cdb" alt="" src="' + w6dayImg(dk) + '"><div class="w6-cdr"><svg viewBox="0 0 220 220"><circle cx="110" cy="110" r="96" class="w6-cdt"/><circle cx="110" cy="110" r="96" class="w6-cda" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="0"/></svg><b class="w6-cdn">3</b></div><span class="w6-cdl">' + esc(DAYS[dk].name) + "</span>";
  ov.addEventListener("click", e => { e.stopPropagation(); go(); });
  document.body.appendChild(ov);
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { ov._t = setTimeout(go, 400); return; }
  const arc = ov.querySelector(".w6-cda"), num = ov.querySelector(".w6-cdn");
  requestAnimationFrame(() => { ov.classList.add("w6-in"); arc.style.transition = "stroke-dashoffset 2.7s linear"; arc.style.strokeDashoffset = C.toFixed(1); });
  let n = 3;
  const tick = () => { n--; if (n <= 0) { ov._t = setTimeout(go, 220); return; } num.classList.remove("w6-pop"); void num.offsetWidth; num.textContent = n; num.classList.add("w6-pop"); haptic(); ov._t = setTimeout(tick, 900); };
  num.classList.add("w6-pop"); ov._t = setTimeout(tick, 900);
};

// ---------- ONE WORKOUT, BEFORE YOU START ----------
const w6nav = (left, right, title) => '<div class="w6-nav"><span>' + (left || "") + "</span>" + (title ? "<b>" + esc(title) + "</b>" : "") + "<span>" + (right || "") + "</span></div>";
const w6rb = (act, icon, label, extra) => '<button class="w6-rb press" data-a="' + act + '"' + (extra || "") + ' aria-label="' + label + '">' + icon + "</button>";
function w6exRow(it, i, dk, n, inLog, s) {
  const ex = exFor(it); if (!ex) return "";
  const rr = it.r || ex.r, unit = ex.t ? " sec" : "";
  let sub = n + " × " + w6range(rr[0], rr[1]) + unit, cls = "";
  if (inLog) { const got = Object.keys(loggedByIdx(s, it.ex)).length; if (got >= it.n) cls = " done"; sub = got >= it.n ? "Done" : got ? got + " of " + it.n + " sets" : sub; }
  const act = inLog ? 'data-a="w6goEx" data-i="' + i + '"' : 'data-a="exOpts" data-i="' + i + '" data-day="' + dk + '"';
  return '<button class="w6-xr press' + cls + (inLog && i === LOGI ? " cur" : "") + '" ' + act + ">" + w6thumb(w6exImg(it.ex), false, "sq") + '<span class="w6-rm"><b>' + esc(ex.n) + "</b><em>" + esc(sub) + "</em></span>" + (cls ? '<i class="w6-okc">' + W6I.tick + "</i>" : "") + "</button>";
}
function w6exList(items, dk, inLog, s) {
  let h = "", plain = "", i = 0;
  const flush = () => { if (plain) h += '<div class="w6-group">' + plain + "</div>"; plain = ""; };
  while (i < items.length) {
    const it = items[i];
    if (it.ss && i + 1 < items.length && items[i + 1].ss === it.ss) {
      flush(); let j = i, rows = "";
      while (j < items.length && items[j].ss === it.ss) { rows += w6exRow(items[j], j, dk, items[j].n, inLog, s); j++; }
      h += '<div class="w6-group w6-ssg"><span class="w6-ssl">Superset</span>' + rows + "</div>"; i = j; continue;
    }
    plain += w6exRow(it, i, dk, it.n, inLog, s); i++;
  }
  flush(); return h;
}
const w6fixRow = (act, icon, title, sub, done, extra, cur) => '<div class="w6-group"><button class="w6-xr press' + (done ? " done" : "") + (cur ? " cur" : "") + '" data-a="' + act + '"' + (extra || "") + '><span class="w6-th sq w6-ico">' + icon + '</span><span class="w6-rm"><b>' + title + "</b><em>" + sub + "</em></span>" + (done ? '<i class="w6-okc">' + W6I.tick + "</i>" : "") + "</button></div>";
function vPreview6(dk) {
  const d = today(), items = itemsForDay(dk, d), act = activeSession();
  let h = w6nav(w6rb("pageBack", W6I.back, "Back"), w6rb("prevMenu", W6I.more, "Options", ' data-day="' + dk + '"'));
  h += '<div class="w6-hero' + (w6legs(dk) ? " legs" : "") + '"><div class="w6-glow"></div><img class="w6-hb" alt="" decoding="async" src="' + w6dayImg(dk) + '"></div>';
  h += '<div class="w6-ht"><span class="w6-eb"><span>Week ' + programWeek(d) + '</span></span><h1 class="w6-h1">' + esc(DAYS[dk].name) + '</h1><p class="w6-q">' + items.length + " exercises · about " + w6mins(items) + " min</p></div>";
  h += '<div class="w6-list">' + w6fixRow("w6fixInfo", W6I.flame, "Back fix", BACK_FIX.length + " moves first", false, ' data-k="f" data-day="' + dk + '"') + w6exList(items, dk, false)
    + w6fixRow("w6fixInfo", W6I.leaf, "Cool down", "5 minutes", false, ' data-k="c" data-day="' + dk + '"') + '<button class="w6-add press" data-a="addExDay" data-day="' + dk + '">' + W6I.plus + "Add exercise</button></div>";
  const btn = act ? (act.dayKey === dk ? '<button class="w6-cta wide press" data-a="resume">' + W6I.play + "Resume</button>" : '<button class="w6-cta wide glass press" data-a="resume">Back to ' + esc(act.name) + "</button>") : '<button class="w6-cta wide press" data-a="w6go" data-day="' + dk + '">' + W6I.play + "Start</button>";
  return '<div class="n4 w6p">' + h + '<div class="w6-foot">' + btn + "</div></div>";
}
ACT.w6fixInfo = el => {
  const f = el.dataset.k === "f", list = f ? BACK_FIX : COOLDOWN[(DAYS[el.dataset.day] || {}).cool || "legs"];
  w6sheet(f ? "Back fix" : "Cool down", f ? "Before you lift" : "After the last set", '<div class="w6-fixl" style="margin:4px 0 0">' + list.map(x => '<div class="w6-fx"><span class="w6-fm"><b>' + esc(x.n) + "</b><em>" + esc(x.dose) + "</em>" + (x.how ? "<p>" + esc(x.how) + "</p>" : "") + "</span></div>").join("") + "</div>");
};

// ---------- INSIDE A WORKOUT ----------
function vLog6() {
  const s = activeSession(); LOGI = pickLogi(s);
  const P = pauseOf(s), N = s.items.length, fixAll = fixDone(s, "f", BACK_FIX.length).every(Boolean);
  const segs = [-1].concat(s.items.map((_, i) => i), [N]).map(i => {
    const done = i === -1 ? fixAll : i === N ? false : exDone(s, i);
    return '<i class="' + (i === LOGI ? "cur" : done ? "done" : "") + '"></i>';
  }).join("");
  const pos = LOGI === -1 ? "Back fix" : LOGI === N ? "Cool down" : (LOGI + 1) + " of " + N;
  let h = '<div class="lg-top w6-top"><div class="w6-tb">' + w6rb("minimize", W6I.down, "Minimize")
    + '<button class="w6-cb press" data-a="w6list"><span class="clock' + (P.at ? " paused" : "") + '" id="clock"' + (setOn("showClock") ? "" : " hidden") + ">" + (P.at ? "Paused" : fmtClock(elapsed(s))) + '</span><em>' + pos + "</em></button>"
    + w6rb("logMenu", W6I.more, "Workout options") + '</div><button class="w6-rail" data-a="w6list" aria-label="All exercises">' + segs + "</button></div>";
  if (LOGI === -1) h += vFix6(s, "f", "Back fix", "Before you lift", BACK_FIX);
  else if (LOGI === N) h += vFix6(s, "c", "Cool down", "Last thing", COOLDOWN[(DAYS[s.dayKey] || {}).cool || "legs"]);
  else h += vEx6(s, LOGI);
  setTimeout(paintRest, 0);
  return '<div class="n4 w6p w6l">' + h + "</div>";
}
function vFix6(s, pre, title, eb, list) {
  const done = fixDone(s, pre, list.length), cur = done.indexOf(false);
  let h = '<div class="w6-ht w6-fixh"><span class="w6-eb"><span>' + eb + '</span></span><h1 class="w6-h1">' + title + '</h1><p class="w6-q">' + done.filter(Boolean).length + " of " + list.length + " done</p></div><div class=\"w6-fixl\">";
  h += list.map((x, i) => '<button class="w6-fx press' + (done[i] ? " done" : "") + (i === cur ? " cur" : "") + '" data-a="fix" data-k="' + pre + i + '"><span class="w6-fm"><b>' + esc(x.n) + "</b><em>" + esc(x.dose) + "</em>" + (i === cur && x.how ? "<p>" + esc(x.how) + "</p>" : "") + '</span><i class="w6-ck' + (done[i] ? " on" : "") + '">' + W6I.tick + "</i></button>").join("");
  h += "</div>";
  const N = s.items.length;
  h += '<div class="w6-foot">' + W6DOCK + (pre === "f" ? '<button class="w6-cta wide' + (cur < 0 ? "" : " glass") + ' press" data-a="goEx" data-i="0">' + (N ? "First exercise" : "Add an exercise") + "</button>" : '<button class="w6-cta wide press" data-a="finish">' + W6I.tick + "Finish workout</button>") + "</div>";
  return h;
}
const W6DOCK = '<div class="w6-rest" id="w6rest" hidden><button class="w6-rring" data-a="restSkip" aria-label="Skip rest"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" class="t"/><circle cx="22" cy="22" r="18" class="a" id="w6rarc" stroke-dasharray="113.1" stroke-dashoffset="0"/></svg></button><span class="w6-rl"><em>Rest</em><b id="w6rt">0:00</b></span><button class="w6-rbtn" data-a="restAdd" data-v="-15">−15</button><button class="w6-rbtn" data-a="restAdd" data-v="15">+15</button><button class="w6-rbtn skip" data-a="restSkip">Skip</button></div>';
const w6rirTxt = r => r === 0 ? "Go to your last good rep" : "Stop with " + r + " rep" + (r === 1 ? "" : "s") + " left";
function vEx6(s, i) {
  const it = s.items[i], R = rowsFor(s, i); if (!R) return "";
  const ex = R.ex, bw = ex.eq === "bw", lab = ssLabels(s.items)[i], rirOn = setOn("rirTrack"), p = partnerIndex(s.items, i);
  const wk = s.id + ":" + i, warm = WARM[wk] != null ? WARM[wk] : setOn("warmAuto", false), wsets = (!bw && R.rows[0] && R.rows[0].kg) ? warmupSets(ex, R.rows[0].kg) : [], wl = warmLogged(s, it.ex);
  const lo = R.rows.length ? Math.min(...R.rows.map(r => r.lo)) : ex.r[0], hi = R.rows.length ? Math.max(...R.rows.map(r => r.hi)) : ex.r[1];
  const cur = R.rows.findIndex((r, k) => !R.logged[k]);
  let h = '<div class="w6-stage ex"><div class="w6-glow"></div><img class="w6-ei" alt="" decoding="async" src="' + w6exImg(it.ex) + '"></div>';
  h += '<div class="w6-exh">' + (lab ? '<span class="w6-ssk">Superset' + (p >= 0 ? " with " + esc(w6short(s.items[p].ex)) : "") + "</span>" : "")
    + '<h1 class="w6-h1">' + esc(ex.n) + '</h1><p class="w6-q">' + w6range(lo, hi) + (ex.t ? " seconds" : " reps") + (ex.each ? " each side" : "") + "</p>"
    + '<div class="w6-tools">' + w6rb("infoSheet", W6I.info, "How to do it", ' data-ex="' + it.ex + '"') + w6rb("swapEx", W6I.swap, "Swap", ' data-i="' + i + '"') + w6rb("targetsSheet", W6I.dial, "Sets and reps", ' data-i="' + i + '"')
    + (R.events.length ? '<button class="w6-rb lit press" data-a="smartSheet" data-i="' + i + '" aria-label="Why the weight changed">' + W6I.spark + "</button>" : "") + w6rb("exOpts", W6I.more, "More", ' data-i="' + i + '"') + "</div></div>";
  h += '<div class="w6-sets">';
  if (warm) wsets.forEach((w, k) => {
    const st = wl[k];
    h += '<div class="tr w6-set warm' + (st ? " done" : "") + '"><span class="w6-sn">W</span><span class="cell w6-v"><span class="cellb ph">' + fmtKg(w[0]) + "</span><i>kg</i></span><span class=\"cell w6-v\"><span class=\"cellb ph\">" + w[1] + '</span><i>reps</i></span><button class="cb w6-ck' + (st ? " on" : "") + '" data-a="warmTick" data-i="' + i + '" data-k="' + k + '" data-kg="' + w[0] + '" data-r="' + w[1] + '" aria-label="Warm-up set done">' + W6I.tick + "</button></div>";
  });
  R.rows.forEach((r, k) => {
    const st = R.logged[k], dk = s.id + ":" + i + ":" + k, dr = DRAFT[dk] || {}, pr = PENDRIR[dk], rir = st ? (st.rir != null ? st.rir : r.rir) : (pr != null ? pr : r.rir);
    h += '<div class="tr w6-set' + (st ? " done" : "") + (k === cur ? " cur" : "") + (r.adjusted && !st ? " adj" : "") + '" data-i="' + i + '" data-k="' + k + '"><span class="w6-sn">' + (k + 1) + "</span>"
      + '<span class="cell w6-v">' + (bw ? '<span class="w6-bw">Body</span>' : cellBtn(i, k, "kg", st ? fmtKg(st.kg) : dr.kg, r.kg != null ? fmtKg(r.kg) : "") + "<i>kg</i>") + "</span>"
      + '<span class="cell w6-v">' + cellBtn(i, k, "reps", st ? st.reps + (st.p ? "+" + st.p : "") : (dr.reps != null && dr.reps !== "" ? dr.reps + (dr.p ? "+" + dr.p : "") : null), String(r.reps != null ? r.reps : r.lo)) + "<i>" + (ex.t ? "sec" : "reps") + "</i></span>"
      + '<button class="cb w6-ck' + (st ? " on" : "") + '" data-a="tick" data-i="' + i + '" data-k="' + k + '" aria-label="Set ' + (k + 1) + ' done">' + W6I.tick + "</button>"
      + (k === cur && rirOn && rir != null ? '<button class="w6-rir" data-a="kpOpen" data-i="' + i + '" data-k="' + k + '" data-f="reps">' + w6rirTxt(rir) + "</button>" : "") + "</div>";
    { const nt = st ? st.note : dr.note; if (nt) h += '<button class="w6-note" data-a="kpOpen" data-i="' + i + '" data-k="' + k + '" data-f="reps">' + esc(nt) + "</button>"; }
    if (st && bw) h += '<div class="w6-q2"><button class="' + (st.q !== "cheated" ? "on" : "") + '" data-a="q" data-id="' + st.id + '" data-v="clean">Clean</button><button class="' + (st.q === "cheated" ? "on" : "") + '" data-a="q" data-id="' + st.id + '" data-v="cheated">Cheated</button></div>';
  });
  h += '</div><div class="w6-under"><button class="w6-pill press" data-a="addSet" data-i="' + i + '">' + W6I.plus + "Set</button>" + (wsets.length ? '<button class="w6-pill press' + (warm ? " on" : "") + '" data-a="warm" data-i="' + i + '">' + W6I.flame + "Warm-up</button>" : "") + "</div>";
  const next = i + 1 < s.items.length ? i + 1 : s.items.length, done = exDone(s, i);
  let btn;
  if (p >= 0 && lab.endsWith("1")) btn = '<button class="w6-cta wide glass press" data-a="goEx" data-i="' + p + '">' + esc(w6short(s.items[p].ex)) + W6I.fwd + "</button>";
  else btn = '<button class="w6-cta wide' + (done ? "" : " glass") + ' press" data-a="goEx" data-i="' + next + '">' + (next >= s.items.length ? "Cool down" : "Next · " + esc(w6short(s.items[next].ex))) + W6I.fwd + "</button>";
  return h + '<div class="w6-foot">' + W6DOCK + btn + "</div>";
}
ACT.w6goEx = el => { closeSheet(); ACT.goEx(el); };
ACT.finish = () => {
  const s = activeSession(); if (!s) return; if (KP) kpClose();
  const tot = s.items.length, done = s.items.filter((it, i) => exDone(s, i)).length;
  if (tot && done === tot) { closeSheet(); return finishNow(); }
  w6sheet("Finish workout?", done + " of " + tot + " exercises done", '<button class="w6-cta wide press" data-a="w6fin" data-v="done">' + W6I.tick + 'Save what I ticked</button><button class="w6-wide press" data-a="w6fin" data-v="all">Mark every set done</button><button class="w6-del press" style="color:#fff" data-a="closeSheet"><b>Keep going</b></button>', { name: "finish" });
};
ACT.w6fin = el => { closeSheet(); if (el.dataset.v === "all") ACT.finishAll(); else ACT.finishDone(); };
ACT.w6list = () => {
  const s = activeSession(); if (!s) return;
  const fixAll = fixDone(s, "f", BACK_FIX.length).every(Boolean), N = s.items.length;
  w6sheet(s.name, "", w6fixRow("w6goEx", W6I.flame, "Back fix", fixAll ? "Done" : BACK_FIX.length + " moves", fixAll, ' data-i="-1"', LOGI === -1)
    + w6exList(s.items, s.dayKey, true, s)
    + w6fixRow("w6goEx", W6I.leaf, "Cool down", "5 minutes", false, ' data-i="' + N + '"', LOGI === N)
    + '<button class="w6-add press" data-a="addEx">' + W6I.plus + "Add exercise</button>", { tall: true, name: "w6list" });
};
ACT.logMenu = () => {
  const s = activeSession(); if (!s) return; const P = pauseOf(s);
  const tile = (act, icon, t) => '<button class="w6-mt press" data-a="' + act + '"><i>' + icon + "</i><span>" + t + "</span></button>";
  w6sheet("Workout", "", '<div class="w6-mts">' + tile("pauseToggle", P.at ? W6I.play : W6I.pause, P.at ? "Resume" : "Pause") + tile("minimize", W6I.mini, "Minimize") + tile("wsettings", W6I.gear, "Settings") + "</div>"
    + '<button class="w6-wide press" data-a="addEx">' + W6I.plus + "Add exercise</button>"
    + '<button class="w6-cta wide press" data-a="finish">' + W6I.tick + "Finish workout</button>"
    + '<button class="w6-del press" data-a="discard"><b>Discard workout</b></button>', { name: "logmenu" });
};

// ---------- AFTER: one workout ----------
let W6SURE = null;
function vSess6(id, done) {
  const s = S.sessions[id]; if (!s) return w6nav(w6rb("pageBack", W6I.back, "Back"));
  const sets = sessionSets(s.id), by = {}; sets.forEach(x => (by[x.exId] = by[x.exId] || []).push(x));
  const vol = sets.reduce((a, x) => a + (x.kg || 0) * x.reps, 0), min = s.endTs ? Math.max(1, Math.round((Date.parse(s.endTs) - Date.parse(s.startTs)) / 60000)) : 0;
  let h = done ? w6nav("", '<button class="w6-done press" data-a="w6done">Done</button>') : w6nav(w6rb("pageBack", W6I.back, "Back"));
  h += '<div class="w6-hero small' + (w6legs(s.dayKey) ? " legs" : "") + '"><div class="w6-glow"></div><img class="w6-hb" alt="" src="' + (s.dayKey ? w6dayImg(s.dayKey) : "w5/front-d.webp") + '"></div>';
  h += '<div class="w6-ht"><span class="w6-eb"><span>' + (done ? "Workout complete" : esc(w6rel(s.d))) + '</span></span><h1 class="w6-h1">' + esc(s.name) + "</h1></div>";
  const stat = (v, u, l) => '<div class="w6-st"><b>' + v + (u ? "<small>" + u + "</small>" : "") + "</b><span>" + l + "</span></div>";
  h += '<div class="w6-stats">' + stat(min, "min", "Time") + stat(sets.length, "", "Sets") + stat(Math.round(vol).toLocaleString(), "kg", "Lifted") + "</div>";
  h += '<div class="w6-list">' + Object.keys(by).map(exId => {
    const e = getEx(exId); return '<div class="w6-group"><div class="w6-xr static">' + w6thumb(w6exImg(exId), false, "sq") + '<span class="w6-rm"><b>' + esc(e ? e.n : exId) + '</b><span class="w6-chips">'
      + by[exId].sort((a, b) => a.idx - b.idx).map(x => "<i>" + (x.kg ? fmtKg(x.kg) + " × " : "") + x.reps + (x.p ? "+" + x.p : "") + "</i>").join("") + "</span></span></div></div>";
  }).join("") + "</div>";
  if (!done) h += '<button class="w6-del press" data-a="w6del" data-id="' + s.id + '"><b>' + (W6SURE === s.id ? "Tap again to delete" : "Delete workout") + "</b></button>";
  return '<div class="n4 w6p">' + h + '<div class="w6-pad"></div></div>';
}
ACT.viewSession = (el, justDone) => { W6SURE = null; openPage({ kind: "w6sess", id: el.dataset.id, done: !!justDone }); };
ACT.w6sess = el => ACT.viewSession(el);
ACT.w6done = () => { PAGE = null; STACK = []; TAB = "workout"; W6IDX = null; renderPage(); render(); };
ACT.w6del = el => {
  const id = el.dataset.id; if (W6SURE !== id) { W6SURE = id; haptic(); renderPage(true); return; }
  W6SURE = null; addEvent("entity.deleted", { ref: id }); rebuild(); toast("Workout deleted"); ACT.pageBack();
};

// ---------- HISTORY, with the month on top ----------
let W6HM = null;
function vHistory6() {
  const past = sessionsSorted().filter(s => s.endTs && sessionSets(s.id).length).reverse();
  const ym = W6HM || today().slice(0, 7), [y, m] = ym.split("-").map(Number), first = ym + "-01", t = today();
  const lead = (dow(first) - (n4c().wkStart === "mon" ? 1 : 0) + 7) % 7, nDays = new Date(y, m, 0).getDate();
  const heads = (n4c().wkStart === "mon" ? ["M", "T", "W", "T", "F", "S", "S"] : ["S", "M", "T", "W", "T", "F", "S"]);
  let cells = heads.map(x => "<span class=\"hd\">" + x + "</span>").join("") + "<span></span>".repeat(lead), cnt = 0;
  for (let i = 1; i <= nDays; i++) { const x = ym + "-" + pad2(i), dn = doneOn(x); if (dn) cnt++; cells += '<span class="' + (dn ? "on" : "") + (x === t ? " today" : "") + (x > t ? " fut" : "") + '">' + i + "</span>"; }
  let h = w6nav(w6rb("pageBack", W6I.back, "Back")) + '<div class="w6-lt">History</div>';
  h += '<div class="w6-cal"><div class="w6-calh"><b>' + MONTHS_LONG[m - 1] + " " + y + "</b><span>" + w6rb("w6hm", W6I.back, "Last month", ' data-v="-1"') + w6rb("w6hm", W6I.fwd, "Next month", ' data-v="1"') + '</span></div><div class="w6-calg">' + cells + '</div><p class="w6-calc">' + (cnt ? "<b>" + cnt + "</b> workout" + (cnt === 1 ? "" : "s") : "No workouts") + "</p></div>";
  let lastM = "";
  past.forEach(s => {
    const mk = s.d.slice(0, 7); if (mk !== lastM) { if (lastM) h += "</div>"; h += '<div class="w6-sec"><h3>' + MONTHS_LONG[+mk.slice(5) - 1] + (mk.slice(0, 4) !== t.slice(0, 4) ? " " + mk.slice(0, 4) : "") + '</h3></div><div class="w6-group">'; lastM = mk; }
    h += '<button class="w6-row press" data-a="w6sess" data-id="' + s.id + '">' + w6thumb(s.dayKey ? w6dayImg(s.dayKey) : "w5/front-d.webp", w6legs(s.dayKey)) + '<span class="w6-rm"><b>' + esc(s.name) + "</b><em>" + esc(w6rel(s.d)) + " · " + Math.max(1, Math.round((Date.parse(s.endTs) - Date.parse(s.startTs)) / 60000)) + ' min</em></span><i class="w6-chev">' + W6I.chev + "</i></button>";
  });
  if (lastM) h += "</div>"; else h += '<p class="w6-empty">Your finished workouts show up here.</p>';
  return '<div class="n4 w6p">' + h + '<div class="w6-pad"></div></div>';
}
ACT.w6hm = el => { const cur = W6HM || today().slice(0, 7); W6HM = addMonths(cur + "-01", +el.dataset.v).slice(0, 7); haptic(); renderPage(true); };
ACT.history = () => { W6HM = null; openPage({ kind: "history" }); };
ACT.calendar = ACT.history;

// ---------- the exercise list in Add and Swap ----------
function pickerHtml(act, prefer) {
  const by = {}; EXERCISES.forEach(e => { const m = tagsOf(e.id)[0]; (by[m] = by[m] || []).push(e); });
  const order = ALL_MUSCLES.filter(m => by[m]); if (prefer) order.sort((a, b) => (b === prefer) - (a === prefer));
  return '<div class="w6-search"><input class="field" id="exSearch" placeholder="Search" autocomplete="off" enterkeyhint="search"></div>'
    + order.map(m => '<div class="w6-pl" data-m>' + esc(m) + '</div><div class="w6-group" data-g>' + by[m].map(e => '<button class="opt w6-xr press" data-a="' + act + '" data-ex="' + e.id + '" data-name="' + esc(e.n.toLowerCase()) + '">' + w6thumb(w6exImg(e.id), false, "sq") + '<span class="w6-rm"><b>' + esc(e.n) + "</b><em>" + esc(tagsOf(e.id).join(", ")) + "</em></span></button>").join("") + "</div>").join("");
}
