// ===== The Workout tab (15.0, Dec 15 2026): one big card on top, our own muscle paintings, very few words. =====
// It reads the real plan and the real log. Start opens the logging screen (workout/iw.js).

const w5mk = (v, m) => m === "Neck" ? "n1/mk-" + v + "-neck.png" : "w5/mk-" + v + "-" + m.toLowerCase().replace(/ /g, "") + ".png";   // one mask per muscle and side; the neck has a new one (15.52)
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

// ---------- WORKOUT (15.3: the wallet) ----------
// Seven cards, one for each of the next seven days. The next workout is open on top; the rest are
// stacked under it, like Apple Wallet. Tap a card and it opens where it sits; the others move to make
// room, so all seven stay in view. A finished day simply rolls off the front: no done marks.
// Under the wallet: Recent workouts, like the latest transactions under a card in Wallet.
// which picture a day gets: its kind from the plan (back, chest + arms, quad legs, hamstring legs),
// plus the abs when the day has an abs exercise (other plans, or abs added later)
function w7kind(k) {
  if (!k || !DAYS[k]) return "rest";
  const c = DAYS[k].cool || "";
  if (c === "back" || c === "chest" || c === "legs") return c;
  const w = {}; planFor(k).forEach(it => tagsOf(it.ex).forEach((m, i) => { w[m] = (w[m] || 0) + (it.sets || 3) * (i ? .5 : 1); }));
  const sum = ms => ms.reduce((a, m) => a + (w[m] || 0), 0);
  const L = sum(["Quads", "Hamstrings", "Glutes", "Adductors", "Calves"]), B = sum(["Lats", "Upper Back", "Rear Delts", "Traps", "Lower Back"]), C = sum(["Chest", "Biceps", "Triceps", "Front Delts"]);
  return L >= B && L >= C ? "legs" : B >= C ? "back" : "chest";
}
function w7pic(k) {
  const kind = w7kind(k); if (kind === "rest") return "rest";
  let key = kind;
  // 15.39 (Nit): Legs A shows the front of the legs, Legs B the back. Any other leg plan goes by the day's first exercise
  if (kind === "legs") { const f = planFor(k).map(it => tagsOf(it.ex)[0]).find(m => ["Quads", "Hamstrings", "Glutes"].includes(m)); key = k === "legsA" || k === "legsB" ? k : f === "Hamstrings" || f === "Glutes" ? "legsB" : "legsA"; }
  const abs = planFor(k).some(it => ["Abs", "Obliques"].includes(tagsOf(it.ex)[0]));
  return key + (abs && (key === "chest" || key === "legsA") ? "-abs" : "");
}
const w7img = k => "w8/card-" + w7pic(k) + ".webp";
const W7MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 14.6A8 8 0 1 1 9.4 4.5a6.4 6.4 0 0 0 10.1 10.1z" fill="currentColor"/></svg>';
// 15.5: Apple style (SF Symbols look) icons: calendar, plus, and the + menu
const W7CAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.7" y="4.9" width="16.6" height="15.2" rx="3"/><path d="M3.7 9.6h16.6M8 3.2v3.2M16 3.2v3.2"/><g fill="currentColor" stroke="none"><circle cx="8.2" cy="13.2" r="1"/><circle cx="12" cy="13.2" r="1"/><circle cx="15.8" cy="13.2" r="1"/><circle cx="8.2" cy="16.6" r="1"/><circle cx="12" cy="16.6" r="1"/></g></svg>';
const W7PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 4.8v14.4M4.8 12h14.4"/></svg>';
const W7SF = {
  dumbbell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="6.5" width="3.2" height="11" rx="1.3"/><rect x="15.8" y="6.5" width="3.2" height="11" rx="1.3"/><path d="M2.8 9.8v4.4M21.2 9.8v4.4M8.2 12h7.6"/></svg>',
  addc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.7"/><path d="M12 8v8M8 12h8"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9.5 6.5h10.5M9.5 12h10.5M9.5 17.5h10.5"/><circle cx="5" cy="6.5" r="1.25" fill="currentColor" stroke="none"/><circle cx="5" cy="12" r="1.25" fill="currentColor" stroke="none"/><circle cx="5" cy="17.5" r="1.25" fill="currentColor" stroke="none"/></svg>',
  cycle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19.2 11.2A7.3 7.3 0 0 0 6.4 7.1"/><path d="M4.8 12.8a7.3 7.3 0 0 0 12.8 4.1"/><path d="M6.3 3.6v3.6h3.6"/><path d="M17.7 20.4v-3.6h-3.6"/></svg>',
  chev: '<svg class="w7s-ch" viewBox="0 0 8 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5L6.5 7l-5 5.5"/></svg>',
};
// rest day picture follows the clock: sunrise in the morning, sun in the day, moon at night
const W7SUNRISE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 9.6a5 5 0 0 0-5 5h10a5 5 0 0 0-5-5z" fill="currentColor"/><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M3 17.6h18M6 20.4h12M12 3.4v2.8M4.6 8.4l1.9 1.6M19.4 8.4l-1.9 1.6"/></g></svg>';
const W7SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.6" fill="currentColor"/><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M12 2.6v2.4M12 19v2.4M2.6 12H5M19 12h2.4M5.4 5.4l1.7 1.7M16.9 16.9l1.7 1.7M5.4 18.6l1.7-1.7M16.9 7.1l1.7-1.7"/></g></svg>';
function w7restIcon() { const h = new Date().getHours(); return h >= 5 && h < 12 ? ["sunrise", W7SUNRISE] : h >= 12 && h < 18 ? ["sun", W7SUN] : ["moon", W7MOON]; }
const W7AMB = { back: "98 86 255", chest: "232 40 96", legs: "236 128 28", rest: "150 150 160" };
// 15.39: the pictures are unpacked ahead of time, so a card and its day page never wait for them
const W7PICS = [];
let W7WARM = 0;
function w7warm() { if (W7WARM++) return; ["back", "chest", "chest-abs", "legsA", "legsA-abs", "legsB"].forEach(n => { const im = new Image(); im.src = "w8/card-" + n + ".webp"; W7PICS.push(im); if (im.decode) im.decode().catch(() => {}); }); }
setTimeout(w7warm, 900);
// the body and its muscle shapes for the page of one workout kept on the phone after the first time
setTimeout(() => { ["front", "back"].forEach(v => ["d.webp", "p.webp"].map(x => "w5/" + v + "-" + x).concat(W5VIEW[v].map(m => w5mk(v, m))).forEach(u => { const im = new Image(); im.src = u; W7PICS.push(im); })); }, 2500);
const W7OPEN_H = 330, W7PEEK = 54, W7SH = 104, W7GAP = 12;
let W7OPEN = 0, W7KEY = "", W7T = 0, W7BLOCK = 0, W7FOLD = false, W7LAST = { t: 0, i: -1 }, W7PEND = 0;
// leaving the tab puts the wallet back to normal
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest('[data-a="tab"],[data-a="tabTo"]'); if (b && b.dataset.tab !== "workout") { W7FOLD = false; W7OPEN = 0; } }, true);
// the second tap of a double tap must not land on whatever the first tap opened
document.addEventListener("click", e => { if (W7BLOCK && Date.now() - W7BLOCK < 450 && !(e.target.closest && e.target.closest(".w7-cd"))) { e.stopPropagation(); e.preventDefault(); } }, true);

function w7days() {
  const d = today(), act = activeSession();
  const s0 = d, out = [];   // 15.26 (Nit): today is always the first card and says Today, even after a workout today
  const Q = typeof brainQueue === "function" ? brainQueue(d, 7) : null;   // 15.32: a missed day moves the plan along (T38)
  for (let i = 0; i < 7; i++) {
    const x = addDays(s0, i), k = Q ? Q[i] : dayKeyFor(x);
    const when = x === d ? "Today" : x === addDays(d, 1) ? "Tomorrow" : WEEKDAYS[dow(x)];
    if (i === 0 && act) { const ak = act.dayKey && DAYS[act.dayKey] ? act.dayKey : null; out.push({ x, k: ak, kind: ak ? w7kind(ak) : "rest", when, title: act.name, eb: "In progress", live: 1 });
      if (ak === k) continue; }   // 15.9: a workout from another day in progress no longer hides today's card
    out.push({ x, k, kind: w7kind(k), when, title: k ? DAYS[k].name : "Rest day", eb: when });
  }
  return out;
}
function w7card(c, i) {
  let btn;
  const pl = '<i class="w7-pl">' + W5I.play + "</i>";
  if (c.live) btn = '<button class="w7-go press" data-a="w7start" data-live="1">' + pl + "Resume</button>";
  else if (c.k) btn = '<button class="w7-go press" data-a="w7start" data-day="' + c.k + '">' + pl + "Start</button>";
  else btn = '<button class="w7-go w7-soft press" data-a="w7start" data-empty="1"><i class="w7-pl">' + W5I.plus + "</i>Empty workout</button>";
  const art = c.k ? '<div class="w7-glow"></div><img class="w7-art' + (w7pic(c.k).startsWith("legs") ? " w7-artl" : "") + '" alt="" decoding="' + (i === W7OPEN ? "sync" : "async") + '" src="' + w7img(c.k) + '">' : (() => { const r = w7restIcon(); return '<i class="w7-moon w7-' + r[0] + '">' + r[1] + "</i>"; })();
  return '<div class="w7-c w7-' + c.kind + '" data-i="' + i + '" data-a="w7tap"' + (c.k ? ' data-day="' + c.k + '"' : "") + ' role="button" tabindex="0" aria-label="' + esc(c.title + ", " + c.when) + '">'
    + '<div class="w7-sheen"></div>' + art + '<div class="w7-fade"></div>'
    + '<div class="w7-top"><span class="w7-name">' + esc(c.title) + '</span><span class="w7-eb">' + esc(c.eb) + '</span><span class="w7-when">' + esc(c.when) + "</span></div>"
    + (c.k ? "" : '<span class="w7-sub">Recovery is part of the plan</span>')
    + '<b class="w7-t">' + esc(c.title).replace(" + ", " +<br>") + '</b><div class="w7-btns">' + btn + "</div></div>";
}
function vWorkout5() {
  const days = w7days(), key = days[0].x + days.map(c => c.k || "r").join("");
  if (key !== W7KEY) { W7KEY = key; W7OPEN = 0; }
  let h = '<div class="n4-dhead"><h1 class="n4-lt">Workout</h1><div class="w7-hb"><button class="w5-ib press" data-a="n4cal" aria-label="Calendar">' + W7CAL + '</button><button class="w5-ib press" data-a="w7plus" aria-label="New">' + W7PLUS + "</button></div></div>";
  const pos = w7pos(days.length);
  h += '<div class="w7-amb" id="w7amb">' + Object.keys(W7AMB).map(k => '<i data-k="' + k + '"' + (k === days[W7OPEN].kind ? ' class="on"' : "") + ' style="--a:' + W7AMB[k] + '"></i>').join("") + "</div>";
  w7warm();
  h += '<div class="w7-wal" id="w7wal" style="height:' + pos.h + 'px">' + days.map((c, i) => w7card(c, i).replace('class="w7-c ', 'style="transform:translateY(' + pos.t[i] + "px);height:" + pos.hh[i] + "px;z-index:" + (i + 1) + '" class="w7-c ' + (i === W7OPEN && !W7FOLD ? "w7-open " : "") + (i === days.length - 1 ? "w7-last " : ""))).join("") + "</div>";
  // 15.8: no Recent Workouts section on the Workout tab
  return '<div class="n4 w7x">' + h + "</div>";
}
// where each card sits: the open card shows whole, the others peek
function w7pos(n) {
  const t = [], hh = []; let y = 0;
  for (let i = 0; i < n; i++) {
    t.push(y);
    const open = i === W7OPEN && !W7FOLD;
    // 15.39: a closed card stays as tall as the cards over it can hide, so opening it mostly just slides them away
    hh.push(open ? W7OPEN_H : i === n - 1 ? W7SH : Math.min(W7OPEN_H, W7PEEK * (n - 1 - i) + 60));
    y += open ? W7OPEN_H + W7GAP : W7PEEK;
  }
  const last = n - 1;
  return { t, hh, h: t[last] + hh[last] };
}
function w7lay() {
  const w = document.getElementById("w7wal"); if (!w) return;
  const cs = [...w.querySelectorAll(".w7-c")], p = w7pos(cs.length);
  w.classList.add("w7-anim");
  cs.forEach((c, i) => { c.style.transform = "translateY(" + p.t[i] + "px)"; c.style.height = p.hh[i] + "px"; c.classList.toggle("w7-open", i === W7OPEN && !W7FOLD); });
  w.classList.toggle("w7-folded", W7FOLD);
  w.style.height = p.h + "px";
  const a = document.getElementById("w7amb"); if (a) { const k = cs[W7OPEN].className.match(/w7-(back|chest|legs|rest)/); a.querySelectorAll("i").forEach(x => x.classList.toggle("on", x.dataset.k === (k ? k[1] : "rest"))); }
  // 15.39: the page only moves when the open card would be cut off, and only as far as it needs
  const m = $("#main"), r = w.getBoundingClientRect(), top = r.top + p.t[W7OPEN], over = top + W7OPEN_H - (innerHeight - 110);
  if (m && !W7FOLD && (top < 90 || over > 0)) m.scrollTo({ top: m.scrollTop + (top < 90 ? top - 100 : over), behavior: "smooth" });
}
// one tap opens a card where it sits; one tap on the open card opens its day page at once;
// a quick double tap on a closed card folds every card down to its name row
ACT.w7tap = el => {
  const i = +el.dataset.i, now = Date.now();
  if (now - W7LAST.t < 380 && W7LAST.i === i) { clearTimeout(W7PEND); W7LAST = { t: 0, i: -1 }; W7BLOCK = now; if (!W7FOLD) { haptic(); W7FOLD = true; W7T = now; w7lay(); } return; }
  W7LAST = { t: now, i };
  if (W7FOLD) { haptic(); W7FOLD = false; W7OPEN = i; W7T = now; w7lay(); return; }
  if (i === W7OPEN && now - W7T < 420) return;
  if (i === W7OPEN) {                                                   // 15.22: the open card opens its day page on one tap
    if (!el.dataset.day) return;
    clearTimeout(W7PEND); W7BLOCK = now; W7LAST = { t: 0, i: -1 }; ACT.preview(el);
    return;
  }
  haptic(); W7OPEN = i; W7T = now; w7lay();
};
ACT.w7start = el => {
  if (Date.now() - W7T < 420) return ACT.w7tap(el.closest(".w7-c"));   // the second tap of a double tap
  if (W7FOLD) return;
  W7T = W7BLOCK = Date.now();
  if (el.dataset.live) return ACT.resume();
  if (el.dataset.empty) return ACT.emptyWorkout();
  ACT.w5go(el);
};
const w7row = (icon, title, sub, act, extra) => '<button class="w7s-r press" data-a="' + act + '"' + (extra || "") + '><i class="w7s-i">' + icon + '</i><span class="w7s-m"><b>' + title + "</b>" + (sub ? "<span>" + sub + "</span>" : "") + "</span>" + W7SF.chev + "</button>";
ACT.w7plus = () => {
  const c = w7days()[W7OPEN], dk = c && !c.live && c.k && DAYS[c.k] && !W7FOLD ? c.k : null;
  openSheet("New", "", '<div class="w7s-g">' + w7row(W7SF.dumbbell, "New workout", "Start empty and add exercises", "emptyWorkout")
    + (dk ? w7row(W7SF.addc, "Add exercise", "Adds it to " + esc(DAYS[dk].name), "addExDay", ' data-day="' + dk + '"') : "")
    + w7row(W7SF.list, "Exercises", "Everything you trained, by day, week and month", "w7exlist")
    + w7row(W7SF.cycle, "Train a different day", "Pick any day from your plan", "pickDay") + "</div>", { ios: true });
};
ACT.w7exlist = () => { closeSheet(); openPage({ kind: "n4ex" }); };
// a day picked on the calendar opens that day's Training score
const _w7calday = ACT.n4calday;
ACT.n4calday = el => { if (PAGE && PAGE.kind === "n4score") return _w7calday(el); const d = el.dataset.d; ACT.n4calx(); openPage({ kind: "n4score", day: d }); };
document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("w7-c")) { e.preventDefault(); ACT.w7tap(e.target); } });

ACT.w5rest = () => toast("Rest day. Recovery is part of the plan.");

// Start (15.5): Apple Fitness style. A ring draws in with "Ready", then 3, 2, 1 while the ring runs
// down, with the workout's name under it, then the workout opens. About 4.5 seconds. Taps do not
// skip it (a double tap used to cut it short).
const W8CD = { back: ["#A99BFF", "#6A58FF", "#2A2366"], chest: ["#FF7A9A", "#FF2D5A", "#5C1024"], legs: ["#FFC75A", "#FF9500", "#5E3606"], rest: ["#D8D8DE", "#9A9AA2", "#3A3A3E"] };
ACT.w5go = el => {
  if (activeSession()) return ACT.resume();
  const dk = el.dataset.day; if (!dk || !DAYS[dk]) return;
  if (document.querySelector(".w8-cd")) return;
  haptic(); try { iwUnlockAudio(); ensureAudio(); } catch (_) {}
  const kind = w7kind(dk), col = W8CD[kind] || W8CD.rest, R = 112, C = 2 * Math.PI * R, GAP = 0, LR = C * (360 - GAP) / 360;
  // rings drawn as paths so they always run clockwise: Ready starts at the bottom, the countdown at the top
  const ringD = top => top ? "M130 18A112 112 0 1 1 130 242A112 112 0 1 1 130 18" : "M130 242A112 112 0 1 1 130 18A112 112 0 1 1 130 242";
  const ov = document.createElement("div"); ov.className = "w8-cd w8-" + kind;
  ov.innerHTML = '<div class="w8-mid"><svg class="w8-ring" viewBox="0 0 260 260" aria-hidden="true"><defs><linearGradient id="w8g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + col[1] + '"/><stop offset="1" stop-color="' + col[0] + '"/></linearGradient></defs>'
    + '<circle class="w8-trk" cx="130" cy="130" r="' + R + '" stroke="' + col[2] + '"/>'
    + '<path class="w8-rdy" d="' + ringD(false) + '" stroke="url(#w8g)" stroke-dasharray="0 ' + C.toFixed(1) + '" transform="rotate(' + (GAP / 2) + ' 130 130)"/>'
    + '<path class="w8-arc" d="' + ringD(true) + '" stroke="url(#w8g)" stroke-dasharray="' + C.toFixed(1) + " " + C.toFixed(1) + '"/></svg>'
    + '<b class="w8-txt w8-ready">Ready</b><b class="w8-txt w8-num" aria-live="polite"></b></div>'
    + '<div class="w8-name">' + esc(DAYS[dk].name) + "</div>";
  ov.addEventListener("click", e => { e.stopPropagation(); e.preventDefault(); }, true);
  ov.addEventListener("dblclick", e => { e.stopPropagation(); e.preventDefault(); }, true);
  document.body.appendChild(ov);
  const rdy = ov.querySelector(".w8-rdy"), arc = ov.querySelector(".w8-arc"), num = ov.querySelector(".w8-num"), rt = ov.querySelector(".w8-ready");
  const T_READY = 1400, T_CD = 3000, t0 = performance.now(); let shown = 0, done = false;
  const FREEZE = /[?&]dev\b/.test(location.search) ? +(new URLSearchParams(location.search).get("cdt") || 0) : 0;   // test only: hold one moment
  const go = () => { if (done) return; done = true; cdTone(true); ov.classList.add("w8-out"); setTimeout(() => ov.remove(), 380); ACT.start({ dataset: { day: dk } }); };
  const setNum = n => { if (n === shown) return; shown = n; num.classList.remove("w8-in"); void num.offsetWidth; num.textContent = String(n); num.classList.add("w8-in"); haptic(); if (!FREEZE) cdTone(false); };
  requestAnimationFrame(() => { ov.classList.add("w8-on"); });
  const frame = now => {
    if (!ov.isConnected || done) return;
    const t = FREEZE || now - t0;
    if (t < T_READY) {
      const p = Math.min(1, t / 520), e = 1 - Math.pow(1 - p, 3);                 // the ring draws in, clockwise from the bottom
      rdy.setAttribute("stroke-dasharray", (LR * e).toFixed(1) + " " + C.toFixed(1)); rdy.style.opacity = LR * e < 2 ? "0" : "";
      rt.classList.toggle("w8-in", t > 240);
      rt.classList.toggle("w8-gone", t > T_READY - 150);
    } else {
      ov.classList.add("w8-run");
      const q = Math.min(1, (t - T_READY) / T_CD);
      arc.setAttribute("stroke-dasharray", (C * (1 - q)).toFixed(1) + " " + C.toFixed(1));   // the ring runs down toward the top
      arc.style.opacity = C * (1 - q) < 26 ? String(Math.max(0, (C * (1 - q)) / 26)) : "";   // 15.11: no dot left on the ring at the end
      if (q < 1) setNum(Math.max(1, 3 - Math.floor((t - T_READY) / 1000)));
      if (q >= 1 && !FREEZE) return setTimeout(go, 120);
    }
    if (FREEZE) return;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
};

// 15.22: the countdown sounds like Apple Fitness: a short beep on 3, 2 and 1, then a higher, longer one at Go.
// It follows the volume set in the workout settings and plays alongside music.
function cdTone(go) {
  try { ensureAudio(); if (!AC) return; const vol = S.settings.vol == null ? 1 : S.settings.vol; if (!vol) return;
    const now = AC.currentTime, f = go ? 1567.98 : 1046.5, len = go ? 0.42 : 0.16;
    [1, 2].forEach(h => { const o = AC.createOscillator(), g = AC.createGain(); o.type = "sine"; o.frequency.value = f * h;
      g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime((h === 1 ? 0.5 : 0.08) * vol, now + 0.008);
      g.gain.setValueAtTime((h === 1 ? 0.5 : 0.08) * vol, now + len * 0.45); g.gain.exponentialRampToValueAtTime(0.0001, now + len);
      o.connect(g).connect(AC.destination); o.start(now); o.stop(now + len + 0.02); });
  } catch (_) {}
}
