// ===== NitFit 15.0: the new Workout tab and the new Progress tab (Dec 15 2026) =====
// Built from scratch. One big thing on top of each page, our own muscle paintings instead of icons,
// very few words. Workout reads your real plan and real log (Start opens the real logging screen).
// Progress reads the same sample weeks as Home until real data takes over Home too.

const W5MUS = ["Chest", "Upper Back", "Lats", "Traps", "Front Delts", "Side Delts", "Rear Delts", "Biceps", "Triceps", "Forearms", "Neck", "Abs", "Obliques", "Lower Back", "Glutes", "Quads", "Hamstrings", "Adductors", "Calves"];
const W5VIEW = {
  front: ["Chest", "Traps", "Front Delts", "Side Delts", "Biceps", "Forearms", "Neck", "Abs", "Obliques", "Glutes", "Quads", "Adductors", "Calves"],
  back: ["Upper Back", "Lats", "Traps", "Side Delts", "Rear Delts", "Triceps", "Forearms", "Neck", "Lower Back", "Glutes", "Hamstrings", "Adductors", "Calves"],
};
const W5I = {
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5.6v12.8c0 .8.9 1.3 1.6.9l10.2-6.4c.6-.4.6-1.3 0-1.7L9.6 4.7C8.9 4.3 8 4.8 8 5.6z" fill="currentColor"/></svg>',
  tick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 12.5l4.2 4.2L18.5 7.8"/></svg>',
  chev: '<svg viewBox="0 0 9 15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5l6 6-6 6"/></svg>',
  hist: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6"/><path d="M3.5 4.5V9H8"/><path d="M12 7.5V12l3 2"/></svg>',
  cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4L3.5 7.5 7 11"/><path d="M3.5 7.5H16a4.5 4.5 0 0 1 0 9h-1"/><path d="M17 20l3.5-3.5L17 13"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V6a2 2 0 0 1 2-2h13v13H6a2 2 0 0 0-2 2zm0 0a2 2 0 0 0 2 2h13"/></svg>',
};
function w5weekStart(d) { const mon = n4c().wkStart === "mon"; return addDays(d, -((dow(d) + (mon ? 6 : 0)) % 7)); }
function w5nextDay(d) { for (let i = 1; i <= 7; i++) { const x = addDays(d, i), dk = dayKeyFor(x); if (dk) return { x, dk }; } return null; }
const w5when = (x, d) => x === addDays(d, 1) ? "tomorrow" : WEEKDAYS[dow(x)];

// ---------- WORKOUT (15.2: the wallet) ----------
// Today's workout is the big card on top. The next three days sit under it as a stack of cards,
// like Apple Wallet. Tap a card in the stack: it rises to the top and opens, the others drop into a
// pile at the bottom. Tap the open card or the pile to put them back.
const w7kind = k => !k ? "rest" : k.startsWith("legs") ? "legs" : k.startsWith("chest") ? "chest" : "back";
const w7img = k => "w7/card-" + (k.startsWith("legs") ? k : w7kind(k)) + ".webp";
const w7full = k => "w7/full-" + (k.startsWith("legs") ? k : w7kind(k)) + ".webp";
const W7MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 14.6A8 8 0 1 1 9.4 4.5a6.4 6.4 0 0 0 10.1 10.1z" fill="currentColor"/></svg>';
const W7DOTS = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="18.5" cy="12" r="1.9"/></svg>';
const W7LIST = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.5" cy="6.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="4.5" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="4.5" cy="17.5" r="1.2" fill="currentColor" stroke="none"/></svg>';
const W7H = 340, W7GAP = 16, W7PEEK = 58, W7STRIP = [120, 120, 124];

function w7card(o) {
  // o: {i, k, kind, eb, ebR, title, btn, btn2, img, act}
  const art = o.k ? '<div class="w7-glow"></div><img class="w7-art' + (o.k.startsWith("legs") ? " w7-artl" : "") + '" alt="" decoding="async" src="' + w7img(o.k) + '">' : '<i class="w7-moon">' + W7MOON + "</i>";
  const top = o.i === 0 ? 0 : W7H + W7GAP + (o.i - 1) * W7PEEK, ht = o.i === 0 ? W7H : W7STRIP[o.i - 1];
  return '<div class="w7-c w7-' + o.kind + (o.i === 0 ? " w7-today w7-open" : "") + '" style="transform:translateY(' + top + 'px);height:' + ht + 'px;z-index:' + (o.i + 1) + '" data-i="' + o.i + '" data-a="w7tap"' + (o.k ? ' data-day="' + o.k + '"' : "") + ' role="button" tabindex="0" aria-label="' + esc(o.title + ", " + o.ebR) + '">'
    + '<div class="w7-sheen"></div>' + art + '<div class="w7-fade"></div>'
    + '<div class="w7-top"><span class="w7-name">' + esc(o.title) + '</span><span class="w7-eb">' + o.eb + '</span><span class="w7-when">' + esc(o.ebR) + "</span></div>"
    + '<b class="w7-t">' + esc(o.title) + "</b>"
    + '<div class="w7-btns">' + o.btn + (o.btn2 || "") + "</div></div>";
}

function vWorkout5() {
  const d = today(), dk = dayKeyFor(d), wk = programWeek(d), act = activeSession();
  const doneS = sessionsSorted().filter(s => s.d === d && s.endTs && sessionSets(s.id).length);
  const dot = '<span class="w7-dot">·</span>';
  const go = k => '<button class="w7-go press" data-a="w5go" data-day="' + k + '">' + W5I.play + "Start</button>";
  const ex = k => '<button class="w7-sq press" data-a="preview" data-day="' + k + '" aria-label="See the exercises">' + W7LIST + "</button>";
  const cards = [];
  // today
  if (act) {
    const n = sessionSets(act.id).length, k = act.dayKey && DAYS[act.dayKey] ? act.dayKey : null;
    cards.push({ k, kind: k ? "hero" : "rest", eb: "In progress" + dot + n + (n === 1 ? " set" : " sets"), ebR: "Today", title: act.name, btn: '<button class="w7-go press" data-a="resume">' + W5I.play + "Resume</button>" });
  } else if (doneS.length) {
    const s = doneS[doneS.length - 1], k = s.dayKey && DAYS[s.dayKey] ? s.dayKey : null;
    cards.push({ k, kind: k ? "hero" : "rest", eb: "Done today", ebR: "Today", title: s.name, btn: '<button class="w7-go w7-done press" data-a="viewSession" data-id="' + s.id + '">' + W5I.tick + "View</button>" });
  } else if (dk) {
    cards.push({ k: dk, kind: "hero", eb: "Today" + dot + "Week " + wk, ebR: "Today", title: DAYS[dk].name, btn: go(dk), btn2: ex(dk) });
  } else {
    const nx = w5nextDay(d);
    cards.push({ k: null, kind: "rest", eb: "Today", ebR: "Today", title: "Rest day", sub: nx ? DAYS[nx.dk].name + " is " + w5when(nx.x, d) : "", btn: '<button class="w7-go w7-soft press" data-a="emptyWorkout">' + W5I.plus + "Empty workout</button>" });
  }
  // the next three days
  for (let j = 1; j <= 3; j++) {
    const x = addDays(d, j), k = dayKeyFor(x), when = j === 1 ? "Tomorrow" : WEEKDAYS[dow(x)];
    cards.push(k ? { k, kind: w7kind(k), eb: when + dot + "Week " + programWeek(x), ebR: when, title: DAYS[k].name, btn: go(k), btn2: ex(k) }
      : { k: null, kind: "rest", eb: when, ebR: when, title: "Rest day", btn: '<button class="w7-go w7-soft press" data-a="emptyWorkout">' + W5I.plus + "Empty workout</button>" });
  }
  let h = '<div class="n4-dhead"><h1 class="n4-lt">Workout</h1><div class="w7-hb"><button class="w5-ib press" data-a="w7more" aria-label="More">' + W7DOTS + '</button><button class="w5-ib press" data-a="createMenu" aria-label="New workout">' + W5I.plus + "</button></div></div>";
  h += '<div class="w7-wal" id="w7wal" style="height:' + (W7H + W7GAP + 2 * W7PEEK + W7STRIP[2]) + 'px">' + cards.map((c, i) => w7card(Object.assign({ i }, c)).replace('<b class="w7-t">', c.sub ? '<span class="w7-sub">' + esc(c.sub) + '</span><b class="w7-t">' : '<b class="w7-t">')).join("") + '<button class="w7-pile" data-a="w7close" aria-label="Show all cards" hidden></button></div>';
  if (W7OPEN) setTimeout(w7lay, 0);
  return '<div class="n4 w5x w7x" data-w5="workout">' + h + "</div>";
}

let W7OPEN = 0;   // 0 = the normal stack, 1 to 3 = that card is open
function w7lay(anim) {
  const w = document.getElementById("w7wal"); if (!w) return;
  const cs = [...w.querySelectorAll(".w7-c")], pile = w.querySelector(".w7-pile");
  w.classList.toggle("w7-anim", !!anim);
  w.classList.toggle("w7-isopen", W7OPEN > 0);
  if (!W7OPEN) {
    cs.forEach((c, i) => {
      const top = i === 0 ? 0 : W7H + W7GAP + (i - 1) * W7PEEK, ht = i === 0 ? W7H : W7STRIP[i - 1];
      c.style.transform = "translateY(" + top + "px)"; c.style.height = ht + "px"; c.style.zIndex = i + 1;
      c.classList.toggle("w7-open", i === 0); c.classList.remove("w7-piled", "w7-pfront");
    });
    w.style.height = (W7H + W7GAP + 2 * W7PEEK + W7STRIP[2]) + "px"; pile.hidden = true;
  } else {
    const rest = cs.filter((c, i) => i !== W7OPEN);
    const o = cs[W7OPEN];
    o.style.transform = "translateY(0px)"; o.style.height = W7H + "px"; o.style.zIndex = 9;
    o.classList.add("w7-open"); o.classList.remove("w7-piled");
    rest.forEach((c, j) => {
      c.style.transform = "translateY(" + (W7H + 30 + j * 10) + "px) scale(" + (0.9 + j * 0.03).toFixed(2) + ")";
      c.style.height = "72px"; c.style.zIndex = j + 1;
      c.classList.remove("w7-open"); c.classList.add("w7-piled"); c.classList.toggle("w7-pfront", j === rest.length - 1);
    });
    w.style.height = (W7H + 30 + 20 + 72) + "px"; pile.hidden = false;
  }
}
ACT.w7tap = (el, e) => {
  const i = +el.dataset.i;
  if (W7OPEN) { haptic(); W7OPEN = 0; return w7lay(true); }   // any card while one is open: back to the stack
  if (i === 0) return el.dataset.day ? ACT.preview(el) : null;  // today's card opens its exercises
  haptic(); W7OPEN = i; w7lay(true);
};
ACT.w7close = () => { haptic(); W7OPEN = 0; w7lay(true); };
ACT.w7more = () => openSheet("Workout", "", optRow(W5I.hist, "Workout history", "", "history", "", "chev") + optRow(W5I.cal, "Calendar", "", "calendar", "", "chev") + optRow(W5I.swap, "Train a different day", "", "pickDay", "", "chev") + optRow(W5I.book, "How your weeks build", "", "weeksInfo", "", "chev"));
document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("w7-c")) { e.preventDefault(); ACT.w7tap(e.target, e); } });

ACT.w5rest = () => toast("Rest day. Recovery is part of the plan.");

// Start: a short 3, 2, 1 with today's muscles behind it, then the real logging screen. A tap skips it.
ACT.w5go = el => {
  if (activeSession()) return ACT.resume();
  const dk = el.dataset.day; if (!dk || !DAYS[dk]) return;
  haptic();
  const go = () => { if (!ov.isConnected) return; clearTimeout(ov._t); ov.classList.add("w5-out"); setTimeout(() => ov.remove(), 260); ACT.start({ dataset: { day: dk } }); };
  const ov = document.createElement("div"); ov.className = "n4 w5-cd";
  const C = 2 * Math.PI * 96;
  ov.innerHTML = '<img class="w5-cdb" alt="" src="' + w7full(dk) + '"><div class="w5-cdr"><svg viewBox="0 0 220 220"><circle cx="110" cy="110" r="96" class="w5-cdt"/><circle cx="110" cy="110" r="96" class="w5-cda" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="0"/></svg><b class="w5-cdn">3</b></div><span class="w5-cdl">' + esc(DAYS[dk].name) + '</span>';
  ov.addEventListener("click", e => { e.stopPropagation(); go(); });
  document.body.appendChild(ov);
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { ov._t = setTimeout(go, 400); return; }
  const arc = ov.querySelector(".w5-cda"), num = ov.querySelector(".w5-cdn");
  requestAnimationFrame(() => { ov.classList.add("w5-in"); arc.style.transition = "stroke-dashoffset 2.7s linear"; arc.style.strokeDashoffset = C.toFixed(1); });
  let n = 3;
  const tick = () => { n--; if (n <= 0) { ov._t = setTimeout(go, 220); return; } num.classList.remove("w5-pop"); void num.offsetWidth; num.textContent = n; num.classList.add("w5-pop"); haptic(); ov._t = setTimeout(tick, 900); };
  num.classList.add("w5-pop"); ov._t = setTimeout(tick, 900);
};

// ---------- PROGRESS DATA ----------
// Same sample weeks as Home (N4DAY). Each trained day spreads its sets over the muscles that day type trains.
const W5SPLIT = {
  l: { Quads: 5, Hamstrings: 3.5, Glutes: 3.5, Adductors: 1.5, Calves: 2.5, "Lower Back": 1.5, Neck: 1.5, Abs: 1 },
  p: { Chest: 6, "Front Delts": 2.5, "Side Delts": 3, Triceps: 4, Abs: 1, Obliques: 0.8 },
  u: { Lats: 5, "Upper Back": 4, "Rear Delts": 2.5, Biceps: 3.5, Traps: 1.5, Forearms: 1.5, "Side Delts": 1 },
};
W5SPLIT.c = W5SPLIT.p; W5SPLIT.b = W5SPLIT.u;   // older sample weeks call push days c and pull days b
const W5LIFTS = {
  l: [["squat", 80, 2.5, [6, 8]], ["rdl", 70, 2.5, [8, 10]], ["leg_press", 140, 5, [10, 12]]],
  p: [["inc_smith_press", 50, 2.5, [6, 10]], ["flat_db_press", 22, 1, [8, 12]], ["cable_lat_raise", 7.5, 1.25, [12, 15]]],
  u: [["pulldown", 55, 2.5, [6, 10]], ["chest_sup_row", 40, 2.5, [8, 12]]],
};
W5LIFTS.c = W5LIFTS.p; W5LIFTS.b = W5LIFTS.u;
let W5D = null, W5SEL = null, W5HALF = "Upper";
const W5SHORT = { inc_smith_press: "Incline Smith", chest_sup_row: "Chest row", rdl: "Romanian DL", pulldown: "Lat pulldown" };
function w5data() {
  if (W5D && W5D.key === N4TODAY + n4c().wkStart) return W5D;
  const days = Object.keys(N4DAY).filter(x => x <= N4TODAY).sort(), first = days[0];
  const weeks = []; let ws = w5weekStart(first);
  while (ws <= N4TODAY) { weeks.push({ s: ws, e: addDays(ws, 6), m: {}, sets: 0, n: 0, days: [] }); ws = addDays(ws, 7); }
  const lifts = {}, cnt = {}; let seed = 7;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  days.forEach(x => {
    const r = N4DAY[x], wkI = Math.floor((Date.parse(x) - Date.parse(weeks[0].s)) / 864e5 / 7), W = weeks[wkI];
    if (!W) return; W.days.push({ d: x, on: r.s > 0 });
    if (!(r.s > 0) || !W5SPLIT[r.t]) return;
    W.sets += r.s; W.n++;
    const sp = W5SPLIT[r.t], tot = Object.values(sp).reduce((a, b) => a + b, 0);
    Object.keys(sp).forEach(m => { W.m[m] = (W.m[m] || 0) + r.s * sp[m] / tot; });
    (W5LIFTS[r.t] || []).forEach(([id, kg0, step, rr]) => {
      const k = cnt[id] = (cnt[id] || 0) + 1;
      const kg = kg0 + step * Math.floor((k - 1) / 2) - (k % 7 === 0 ? step : 0);
      const reps = rr[0] + Math.floor(rnd() * (rr[1] - rr[0] + 1));
      (lifts[id] = lifts[id] || []).push({ d: x, kg, reps, e: kg * (1 + reps / 30) });
    });
  });
  // personal records: a session that beats every earlier one for that lift
  const prs = [];
  Object.keys(lifts).forEach(id => { let best = 0; lifts[id].forEach(s => { if (s.e > best + 0.01) { if (best) prs.push(Object.assign({ id }, s)); best = s.e; } }); });
  prs.sort((a, b) => a.d < b.d ? 1 : -1);
  // week streak: weeks in a row, up to this one, with at least one workout
  let streak = 0; for (let i = weeks.length - 1; i >= 0; i--) { if (weeks[i].n) streak++; else break; }
  const total = weeks.reduce((a, w) => a + w.n, 0);
  return W5D = { key: N4TODAY + n4c().wkStart, weeks, lifts, prs, streak, total, first };
}
const w5r = v => Math.round(v * 2) / 2;
const w5range = W => { const a = W.s, b = W.e > N4TODAY ? N4TODAY : W.e, ma = MONTHS[+a.slice(5, 7) - 1], mb = MONTHS[+b.slice(5, 7) - 1]; return +a.slice(8) + (ma === mb ? "" : " " + ma) + " to " + +b.slice(8) + " " + mb; };

// ---------- PROGRESS ----------
function vProgress5() {
  const D = w5data(); if (W5SEL == null || W5SEL >= D.weeks.length) W5SEL = D.weeks.length - 1;
  let h = '<div class="n4-dhead"><h1 class="n4-lt">Progress</h1></div><div class="n4-dpad">';

  // 1. YOUR BODY, painted by how much you trained each muscle, with a week scrubber under it
  const view = v => '<div class="w5-bv" data-v="' + v + '"><img class="w5-bd" alt="" decoding="async" src="w5/' + v + '-d.webp">'
    + W5VIEW[v].map(m => '<i class="w5-ml" data-m="' + esc(m) + '" style="background-image:url(w5/' + v + "-p.webp);-webkit-mask-image:url(w5/mk-" + v + "-" + m.toLowerCase().replace(/ /g, "") + ".png);mask-image:url(w5/mk-" + v + "-" + m.toLowerCase().replace(/ /g, "") + '.png)"></i>').join("") + "</div>";
  h += '<div class="w5-map"><div class="w5-bodies">' + view("front") + view("back") + '</div>'
    + '<div class="w5-sum"><b class="n" id="w5cnt">0</b><span id="w5cntl">muscles trained</span></div><div class="w5-sub" id="w5wk"></div></div>';
  const mx = Math.max(...D.weeks.map(w => w.sets), 1);
  h += '<div class="w5-scrub" id="w5scrub" aria-label="Pick a week">' + D.weeks.map((w, i) => '<i data-i="' + i + '" style="--h:' + Math.max(6, Math.round(w.sets / mx * 100)) + '%"></i>').join("") + '</div>'
    + '<div class="w5-sax"><span>' + +D.weeks[0].s.slice(8) + " " + MONTHS[+D.weeks[0].s.slice(5, 7) - 1] + "</span><span>Drag to go back in time</span><span>This week</span></div>";

  // 2. SETS PER MUSCLE (follows the scrubber)
  h += '<div class="n4-card w5-spm"><div class="w5-spmh"><b class="n4-ct">Sets per muscle</b><div class="w5-seg2">' + ["Upper", "Lower"].map(g => '<button class="' + (W5HALF === g ? "on" : "") + '" data-a="w5half" data-v="' + g + '">' + g + "</button>").join("") + '</div></div><div id="w5spm"></div>'
    + '<div class="w5-band"><i></i>10 to 20 sets a week is the growth zone</div></div>';

  // 3. STRENGTH: your main lifts, best estimated one-rep max and how far it moved
  const main = ["squat", "inc_smith_press", "pulldown", "rdl"].filter(id => D.lifts[id]);
  h += '<div class="w5-sh"><b>Strength</b></div><div class="w5-g2">' + main.map(id => {
    const L = D.lifts[id], cur = Math.max(...L.slice(-4).map(s => s.e)), st = Math.max(...L.slice(0, 2).map(s => s.e)), pc = Math.round((cur / st - 1) * 100);
    const v = L.map(s => s.e), lo = Math.min(...v), hi = Math.max(...v), n = v.length;
    const pts = v.map((e, i) => (i / (n - 1) * 100).toFixed(1) + "," + (30 - (e - lo) / ((hi - lo) || 1) * 26 - 2).toFixed(1)).join(" ");
    return '<a class="n4-card w5-st press" data-a="infoSheet" data-ex="' + id + '" data-tab="History"><b class="w5-stn">' + esc(W5SHORT[id] || (getEx(id) || {}).n || id) + '</b><b class="n w5-stv">' + Math.round(cur) + "<small>kg</small></b>"
      + '<span class="w5-stp">' + (pc >= 0 ? "Up " : "Down ") + Math.abs(pc) + "% since " + MONTHS[+D.first.slice(5, 7) - 1] + "</span>"
      + '<svg class="w5-sl" viewBox="0 0 100 30" preserveAspectRatio="none"><polyline points="' + pts + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg></a>';
  }).join("") + "</div>";
  h += '<p class="w5-foot">Best estimated one-rep max in the last 2 weeks.</p>';

  // 4. RECORDS
  const recent = D.prs.slice(0, 4);
  if (recent.length) h += '<div class="w5-sh"><b>Records</b></div><div class="n4-card w5-list">' + recent.map(p => {
    const isNew = (Date.parse(N4TODAY) - Date.parse(p.d)) / 864e5 < 7;
    return '<button class="w5-pr press" data-a="infoSheet" data-ex="' + p.id + '" data-tab="History"><img class="w5-prt" alt="" loading="lazy" src="thumbs-v3/e-' + p.id + '.webp"><span class="w5-prm"><b>' + esc((getEx(p.id) || {}).n || p.id) + "</b><span>" + fmtKg(p.kg) + " kg × " + p.reps + (isNew ? '<em class="w5-new">New</em>' : "") + "</span></span><span class=\"w5-prd\">" + +p.d.slice(8) + " " + MONTHS[+p.d.slice(5, 7) - 1] + "</span></button>";
  }).join("") + "</div>";

  // 5. SHOWING UP: week streak and every training day since you started
  const grid = D.weeks.map(w => '<span class="w5-cw">' + Array.from({ length: 7 }, (_, i) => { const x = addDays(w.s, i), on = N4DAY[x] && N4DAY[x].s > 0, fut = x > N4TODAY || x < D.first; return '<i class="' + (fut ? "w5-cf" : on ? "w5-con" : "") + '"></i>'; }).join("") + "</span>").join("");
  h += '<div class="w5-sh"><b>Consistency</b></div><div class="n4-card w5-con2"><div class="w5-ck"><b class="n">' + D.streak + '</b><span>week streak</span><em>' + D.total + " workouts since " + +D.first.slice(8) + " " + MONTHS[+D.first.slice(5, 7) - 1] + '</em></div><div class="w5-cg">' + grid + "</div></div>";
  return '<div class="n4 w5x" data-w5="progress">' + h + "</div></div>";
}
ACT.w5half = el => { W5HALF = el.dataset.v; haptic(); $$(".w5-seg2 button").forEach(b => b.classList.toggle("on", b.dataset.v === W5HALF)); w5paint(false); };

// paint the bodies, the count, the list and the scrubber for the picked week
function w5paint(first) {
  const root = document.querySelector('[data-w5="progress"]'); if (!root) return;
  const D = w5data(), W = D.weeks[W5SEL], m = W.m;
  const lv = v => v >= 1 ? 0.1 + 0.9 * Math.pow(Math.min(1, v / 16), 1.4) : 0;
  root.querySelectorAll(".w5-ml").forEach((el, i) => { const o = lv(m[el.dataset.m] || 0); if (first) { el.style.transitionDelay = (120 + i * 28) + "ms"; } else el.style.transitionDelay = "0ms"; el.style.opacity = o.toFixed(3); });
  const trained = W5MUS.filter(x => (m[x] || 0) >= 2).length;   // 2 or more sets in the week counts as trained
  $("#w5cnt").textContent = trained; $("#w5cntl").textContent = (trained === 1 ? "muscle" : "muscles") + " trained";
  $("#w5wk").textContent = (W5SEL === D.weeks.length - 1 ? "This week, " : "") + w5range(W) + " · " + W.n + (W.n === 1 ? " workout" : " workouts");
  root.querySelectorAll("#w5scrub i").forEach(b => b.classList.toggle("on", +b.dataset.i === W5SEL));
  const list = MUSCLE_GROUPS[W5HALF], on = list.filter(x => (m[x] || 0) >= 2).sort((a, b) => m[b] - m[a]), off = list.filter(x => !((m[x] || 0) >= 2));
  const MAXS = 24;
  $("#w5spm").innerHTML = on.map(x => { const v = m[x]; return '<button class="w5-sm press" data-a="muscle" data-m="' + esc(x) + '"><span class="w5-smn">' + esc(x) + '</span><span class="w5-smt"><i class="w5-smz" style="left:' + (10 / MAXS * 100) + "%;width:" + (10 / MAXS * 100) + '%"></i><i class="w5-smb" style="width:' + Math.min(100, v / MAXS * 100).toFixed(1) + '%"></i></span><b class="n w5-smv">' + Math.round(v) + "</b></button>"; }).join("")
    + (off.length ? '<div class="w5-off">Not trained: ' + off.map(esc).join(", ") + "</div>" : "");
}
function w5attach() {
  const root = document.querySelector('[data-w5="progress"]'); if (!root) return;
  root.querySelectorAll(".w5-ml").forEach(el => { el.style.transition = "none"; el.style.opacity = 0; });
  void root.offsetWidth;
  root.querySelectorAll(".w5-ml").forEach(el => { el.style.transition = ""; });
  requestAnimationFrame(() => w5paint(true));
  const sc = $("#w5scrub"); if (!sc) return;
  const pick = x => { const r = sc.getBoundingClientRect(), n = w5data().weeks.length, i = Math.max(0, Math.min(n - 1, Math.floor((x - r.left) / r.width * n))); if (i !== W5SEL) { W5SEL = i; haptic(); w5paint(false); } };
  let on = false;
  sc.addEventListener("pointerdown", e => { on = true; sc.setPointerCapture && sc.setPointerCapture(e.pointerId); pick(e.clientX); });
  sc.addEventListener("pointermove", e => { if (on) pick(e.clientX); });
  const up = () => { on = false; }; sc.addEventListener("pointerup", up); sc.addEventListener("pointercancel", up);
  sc.addEventListener("touchmove", e => { e.stopPropagation(); }, { passive: true });
}
