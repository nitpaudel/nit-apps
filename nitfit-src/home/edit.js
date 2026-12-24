// =====================================================================================
// edit.js (15.48, Nit, 24 Dec 2026): changing Home, exactly like Apple Fitness. Sizes, springs and timing are measured from
// his own screen recording (24 Dec, 11:35), so please don't invent here: hold a card = Edit and Hide; Edit = a sheet with the
// versions of that card; hold and pull = edit mode (+ on the left, tick on the right, wobbling cards with a minus);
// + = one long list, "Add a Card to Your Dashboard". The look: home/edit.css. Reading a saved layout: n4dash() in home/dash4p.js.
// =====================================================================================
// The grid by numbers: two columns, 180 high, 10 between; Scale weight is two rows high. The first free half is always filled.
const N6BIG = { score: 180, scale: 370 };
function n6pack(ids, W) {
  const hw = (W - 10) / 2, rows = [], out = {};
  ids.forEach(id => { const h = N6BIG[id]; if (h) { rows.push({ a: 1, b: 1, h, ids: [[id, 0, W]] }); return; }
    let r = rows.find(q => !q.a || !q.b); if (!r) rows.push(r = { a: 0, b: 0, h: 180, ids: [] });
    if (!r.a) { r.a = 1; r.ids.push([id, 0, hw]); } else { r.b = 1; r.ids.push([id, hw + 10, hw]); } });
  let y = 0; rows.forEach(r => { r.ids.forEach(([id, x, w]) => { out[id] = { x, y, w, h: r.h }; }); y += r.h + 10; }); out.H = Math.max(0, y - 10); return out;
}
const n6fix = id => N4FIX.includes(id);
const n6still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const n6plain = h => h.replace(/<label class="hp"[^>]*><input[^>]*><\/label>/g, "").replace(/ data-(a|k|x|c|i)="[^"]*"/g, "");   // a picture of a card: nothing in it can be tapped
function n6name(id, c) { c = c || n4c(); if (id.startsWith("m-")) return N4MUS[id.slice(2)]; if (id.startsWith("b-")) return (c.meas.find(m => "b-" + m.id === id) || {}).n || "Card";
  return { score: "Training score", work: "Workouts", ex: "Exercises", sets: "Sets", weighin: "Weigh-in", scale: "Scale weight", steps: "Steps", sleep: "Sleep", records: "PRs", next: "Next up", streak: "Streak", strength: "Strength", goal: "Goal weight", last: "Last workout", time: "Workout time", wdays: "Weigh-in days", sizes: "Body size", stepgoal: "Step goal", dist: "Distance", bedtime: "Bedtime", stages: "Sleep stages" }[id] || "Card"; }
// the real cards as pictures. smp: with example numbers where he has none (only on the add screens)
function n6cards(ids, smp) {
  const out = {}, box = document.createElement("div"); lvSync(); N6IDS = ids; N6SMP = !!smp; try { box.innerHTML = n4layout(N4P.n4dash.h).replace("@WKCARD@", n4wkBody(true)); } finally { N6IDS = null; N6SMP = false; }
  box.querySelectorAll("[data-cid]").forEach(e => { const id = e.dataset.cid; if (smp) n6sample(id, e); out[id] = n6plain(e.outerHTML); }); return out;
}
function n6sample(id, e) {
  const big = e.querySelector(".n4-big"), m = n4wmap();
  if (id === "sets" && big && big.textContent === "0") { e.querySelector(".n4-dcb").innerHTML = '<span class="n4-cs">This week</span>' + n6n(62) + n6wk((d, i) => [0, 18, 16, 0, 17, 11, 0][i]); e.dataset.smp = 1; }
  if (id === "weighin" && !Object.keys(m).length) e.dataset.smp = 1;
  if (id === "scale" && Object.keys(m).length < 2) { const P = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [4 + i * 34.4, [150, 138, 142, 120, 108, 112, 90, 74, 70, 48][i]]); e.querySelector(".n4-scg").insertAdjacentHTML("afterbegin", '<path d="' + n4smooth(P) + '" fill="none" stroke="var(--c)" stroke-width="2.3" stroke-linecap="round"/>'); e.dataset.smp = 1; }
}
const n6homeCard = id => { const e = [...document.querySelectorAll("#main .n4-dg > [data-cid]")].find(x => x.dataset.cid === id); if (!e) return null; const k = e.cloneNode(true); k.style.visibility = ""; k.classList.remove("n4-press", "n6-new"); return n6plain(k.outerHTML); };

// icons, drawn in a 44 box like Apple's glass buttons. The tick is measured from Apple's edit mode
const n6i = d => '<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>';
const N6I = { plus: n6i("M22 13.6v16.8M13.6 22h16.8"), x: n6i("M14.2 14.2l15.6 15.6M29.8 14.2L14.2 29.8"), back: n6i("M25.2 13.6L16.8 22l8.4 8.4"), tick: n6i("M13.7 23.4L19.7 30.7L30.1 14.4"),
  pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M6.8 17.2L15.3 8.7"/><path d="M17.5 6.5l.02-.02" stroke-width="2.7"/></svg>',
  min: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><circle cx="12" cy="12" r="8.2"/><path d="M8.2 12h7.6"/></svg>',
  add: '<svg viewBox="0 0 20 20"><path fill="currentColor" fill-rule="evenodd" d="M10 1a9 9 0 1 1 0 18a9 9 0 0 1 0-18zM10 5.3a.95.95 0 0 0-.95.95v2.8h-2.8a.95.95 0 0 0 0 1.9h2.8v2.8a.95.95 0 0 0 1.9 0v-2.8h2.8a.95.95 0 0 0 0-1.9h-2.8v-2.8a.95.95 0 0 0-.95-.95z"/></svg>' };

// ---------- the kinds of cards, each with its versions, in the order of the + list ----------
// A version is a card id; "strength:<exercise>" is the Strength card of one lift.
const N6K = [
  ["sets", "Sets", () => "See how many sets and exercises you did this week, day by day.", () => ["sets", "ex"]],
  ["work", "Workouts", () => "See this week's workouts and time, your last workout, or your streak.", () => ["work", "last", "time", "streak"]],
  ["wt", "Weight", () => "See today's weight, your last 30 days as one line, or how often you weighed in.", () => ["weighin", "scale", "wdays"]],
  ["mus", "Muscles", () => "Count your sets of the week for one muscle, and see it on your body.", () => Object.keys(N4MUS).map(k => "m-" + k)],
  ["str", "Strength", () => "See your newest personal record, or follow your best on one lift.", () => ["records", "records:list"].concat(n6lifts().slice(0, 8).map(x => "strength:" + x), n6lifts().length ? [] : ["strength"])],
  ["body", "Body Size", () => "Keep an eye on the parts of your body you measure with a tape.", c => c.meas.map(m => "b-" + m.id).concat(c.meas.length ? ["sizes"] : [], c.meas.map(m => "b-" + m.id + ":tape"))],
  ["steps", "Steps", () => "A quick glance at your steps. It fills in once NitFit can read them.", () => ["steps", "stepgoal", "dist"]],
  ["sleep", "Sleep", () => "See how long you slept last night. It fills in once your Fitbit is linked.", () => ["sleep", "bedtime", "stages"]],
];
const n6base = v => v.split(":")[0], n6lk = v => v.split(":")[1] || "", n6looks = b => b === "records" || b.startsWith("b-");
const n6now = () => E6 ? E6.ids : n4c().dash;
function n6isOn(v, c) { const b = n6base(v); if (!n6now().includes(b)) return false; return b === "strength" ? !v.includes(":") || n6lift(c) === v.slice(9) : !n6looks(b) || ((c.look || {})[b] || "") === n6lk(v); }
// pictures of many versions at once
function n6vers(vs, smp) {
  const c = n4c(), out = {}, box = [];
  vs.forEach(v => { const b = n6base(v); if (b === "strength" || n6looks(b)) { N6SMP = !!smp; N7LK = { [b]: b === "strength" ? "" : n6lk(v) }; try { out[v] = n6plain(n4card(b, b === "strength" && v.includes(":") ? Object.assign({}, c, { lift: v.slice(9) }) : c).replace(/^(\s*<a\b)/, '$1 data-cid="' + b + '"')); } finally { N6SMP = false; N7LK = null; } } else box.push(b); });
  return box.length ? Object.assign(n6cards(box, smp), out) : out;
}
const n6mus = (id, on) => { if (!id.startsWith("m-")) return {}; const k = id.slice(2), m = n4c().mus.filter(x => x !== k); return { mus: on ? m.concat(k) : m }; };   // Settings, Muscles, follows the cards

// ---------- edit mode ----------
let E6 = null;                                     // open: { ids, el, drag, W }
function e6open() {
  if (E6) return true; const main = $("#main"), dg = $("#main .n4-dg"); if (!dg || PAGE) return false; closeSheet();
  const top = dg.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop, root = document.createElement("div"); root.id = "e6"; root.className = "n4";
  root.innerHTML = '<div class="e6-s"><div style="height:' + top + 'px"></div><div class="n4-dg e6-g"></div></div><div class="e6-b"><button class="e6-gl" data-a="e6add" aria-label="Add a card">' + N6I.plus + '</button><button class="e6-gl e6-ok" data-a="e6done" aria-label="Done">' + N6I.tick + "</button></div>";
  // the minus he puts his finger on is the one that counts, also when the cards are still sliding; a double tap never takes the next card
  let dn = null, lt = null;
  root.addEventListener("touchstart", e => { if (E6) E6.tt = Date.now(); const x = e.touches.length === 1 && e.target.closest(".e6-x"), p = e.touches[0]; dn = x ? { id: x.dataset.id, x: p.clientX, y: p.clientY } : null;
    if (dn && lt && Date.now() - lt.t < 450 && Math.hypot(dn.x - lt.x, dn.y - lt.y) < 24) dn.id = null; }, { passive: true });
  root.addEventListener("touchend", e => { if (E6) E6.tt = Date.now(); const d = dn, p = e.changedTouches[0]; dn = null; if (!d) return; if (!d.id || Math.hypot(p.clientX - d.x, p.clientY - d.y) > 14) return; lt = { x: d.x, y: d.y, t: Date.now() }; ACT.e6rm({ dataset: { id: d.id } }); }, { passive: false });
  document.body.appendChild(root); E6 = { ids: n4c().dash.slice(), el: {}, drag: null, root, s: $(".e6-s", root), g: $(".e6-g", root), W: dg.clientWidth };
  e6fill(); E6.s.scrollTop = main.scrollTop; void root.offsetHeight; root.classList.add("on"); document.body.classList.add("e6on"); setTimeout(() => { if (E6 && E6.root === root) document.body.classList.add("e6over"); }, 260);   // 15.54 speed: Home is not drawn under edit mode
  setTimeout(function pic() { if (!E6 || A6) return; if (E6.drag) return void setTimeout(pic, 700); n6mount(); [...new Set(n6warm().innerHTML.match(/[rn]\d\/[\w-]+\.\w+/g))].forEach(u => { const i = new Image(); i.src = u; if (i.decode) i.decode().catch(() => {}); }); }, 650);   // the list and its pictures are ready before he presses +
  return true;
}
// one box per card. Boxes never change place in the page, they only slide, so a finger on one is never lost
function e6fill() {
  const need = E6.ids.filter(id => !E6.el[id]), home = {}; need.forEach(id => { home[id] = n6homeCard(id); }); const miss = need.filter(id => !home[id]), got = miss.length ? n6cards(miss) : {};
  Object.keys(E6.el).forEach(id => { if (!E6.ids.includes(id)) { const o = E6.el[id]; delete E6.el[id]; o.classList.add("bye"); setTimeout(() => o.classList.add("gone"), 120); setTimeout(() => o.remove(), 260); } });
  need.forEach(id => { const o = document.createElement("div"), fx = n6fix(id); o.className = "e6-c " + (fx ? "fx" : "mv") + (N6BIG[id] ? " wd" : ""); o.dataset.id = id; if (!fx) o.dataset.a = "e6tap"; const d = Math.random();
    o.innerHTML = '<div class="e6-in" style="animation-delay:-' + (d * .25).toFixed(3) + "s,-" + (d * .7 % .3).toFixed(3) + 's">' + (home[id] || got[id] || "") + (fx ? "" : '<button class="e6-x" data-a="e6rm" data-id="' + id + '" aria-label="Hide ' + esc(n6name(id)) + '"></button>') + "</div>";
    E6.g.appendChild(o); E6.el[id] = o; });
  e6place(need);
}
function e6place(now) {
  const L = n6pack(E6.ids, E6.W); E6.L = L; E6.g.style.height = L.H + "px";
  E6.ids.forEach(id => { const o = E6.el[id], p = L[id]; if (!o || !p) return; o.style.width = p.w + "px"; o.style.height = p.h + "px"; if (E6.drag && E6.drag.id === id) return;
    if (now && now.includes(id)) { o.style.transition = "none"; o.style.transform = "translate3d(" + p.x + "px," + p.y + "px,0)"; void o.offsetWidth; o.style.transition = ""; } else o.style.transform = "translate3d(" + p.x + "px," + p.y + "px,0)"; });
}
function e6save(more) { n4save(Object.assign({ dash: E6.ids.slice() }, more || {})); }
function e6grab(id, x, y) {
  const o = E6 && E6.el[id]; if (!o || n6fix(id) || E6.drag) return; const p = E6.L[id], g = E6.g.getBoundingClientRect();
  E6.drag = { id, dx: Math.max(0, Math.min(p.w, x - g.left - p.x)), dy: Math.max(0, Math.min(p.h, y - g.top - p.y)), x, y, from: E6.ids.join(), raf: 0, last: null }; o.classList.add("on"); E6.root.classList.add("drag"); haptic(); e6tick();
}
function e6tick() {
  const D = E6 && E6.drag; if (!D) return; const s = E6.s, o = E6.el[D.id], sr = s.getBoundingClientRect(), t0 = sr.top + 128, b0 = sr.top + s.clientHeight - 104;   // near the top or the bottom the page rolls along
  const v = D.y < t0 ? -Math.min(1, (t0 - D.y) / 90) : D.y > b0 ? Math.min(1, (D.y - b0) / 80) : 0; if (v) s.scrollTop += v * 13;
  const g = E6.g.getBoundingClientRect(), px = D.x - g.left, py = D.y - g.top; o.style.transform = "translate3d(" + (px - D.dx) + "px," + (py - D.dy) + "px,0)";
  // like Apple: the card his finger comes over makes room, and the others close up behind it
  const L = E6.L, own = L[D.id], over = p => px >= p.x && px <= p.x + p.w && py >= p.y && py <= p.y + p.h, hit = E6.ids.find(q => q !== D.id && !n6fix(q) && over(L[q])) || (py > L.H + 6 ? "end" : null);
  if (over(own)) D.last = null;
  else if (hit && hit !== D.last) { D.last = hit; const to = hit === "end" ? E6.ids.length - 1 : E6.ids.indexOf(hit), was = E6.ids.join(); E6.ids = E6.ids.filter(q => q !== D.id); E6.ids.splice(to, 0, D.id); if (E6.ids.join() !== was) { e6place(); if (navigator.vibrate) navigator.vibrate(4); } }
  D.raf = requestAnimationFrame(e6tick);
}
function e6drop() {
  const D = E6 && E6.drag; if (!D) return; cancelAnimationFrame(D.raf); E6.drag = null; const o = E6.el[D.id]; o.classList.remove("on"); o.classList.add("land"); setTimeout(() => o.classList.remove("land"), 400);
  E6.root.classList.remove("drag"); e6place(); if (E6.ids.join() !== D.from) e6save(); haptic();
}
ACT.n4edit = () => { if (N4PS) n4psClose(); N4PSRET = null; if (PAGE || TAB !== "dashboard") { PAGE = null; STACK = []; TAB = "dashboard"; render(); setTimeout(e6open, 330); } else e6open(); haptic(); };
// Home is drawn again under edit mode: its rings and bars stand still, they don't grow a second time (Apple's don't)
function n6quiet(f) {
  const h = document.documentElement, was = h.classList.contains("n4calm"); h.classList.add("n4calm"); try { f(); } finally { if (!was) h.classList.remove("n4calm"); }
  const m = $("#main"); if (m && m.getAnimations) m.getAnimations({ subtree: true }).forEach(a => { try { const t = a.effect.getComputedTiming(); if (t.iterations !== Infinity) a.finish(); } catch (e) { } });
}
ACT.e6done = () => { if (!E6) return; e6drop(); n6unmount(); const R = E6.root, y = E6.s.scrollTop; E6 = null; haptic(); n6quiet(render); $("#main").scrollTop = y; document.body.classList.remove("e6on", "e6over"); R.classList.remove("on"); R.classList.add("out"); setTimeout(() => R.remove(), 300); };
ACT.e6add = () => { if (!E6 || E6.drag) return; haptic(); n6sheet(); };
ACT.e6tap = el => { if (!E6 || E6.drag || A6 || Date.now() - (E6.rm || 0) < 750) return;   // while the cards are still closing up, a quick next tap is meant for a minus, not for the card under it
  haptic(); n6sheet(el.dataset.id); };
ACT.e6rm = el => { if (!E6 || E6.drag || el.nodeType && Date.now() - (E6.tt || 0) < 900) return; const id = el.dataset.id;   // a finger is handled in e6open, this click is only for a mouse
  if (!E6.ids.includes(id)) return; haptic(); E6.rm = Date.now(); E6.ids = E6.ids.filter(x => x !== id); e6save(n6mus(id, false)); e6fill(); };
// another tab ends edit mode; Home again rolls to the top
{ const _t = ACT.tab; ACT.tab = function (el) { if (E6) { if (el.dataset.tab === TAB) { E6.s.scrollTo({ top: 0, behavior: n6still() ? "auto" : "smooth" }); return; } ACT.e6done(); } return _t.apply(this, arguments); }; }

// change Home without edit mode: the cards slide to their new places
function n6flip(f, fade) {   // fade = the card that was swapped in place: it only comes up softly
  const R = {}, all = () => [...document.querySelectorAll("#main .n4-dg > [data-cid]")]; all().forEach(e => { R[e.dataset.cid] = e.getBoundingClientRect(); });
  f(); render(); if (n6still()) return; all().forEach(e => { const a = R[e.dataset.cid], b = e.getBoundingClientRect(); if (!e.animate) return;
    if (!a || e.dataset.cid === fade) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" });
    else if (Math.abs(a.left - b.left) + Math.abs(a.top - b.top) > 1) e.animate([{ transform: "translate(" + (a.left - b.left) + "px," + (a.top - b.top) + "px)" }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.32,.72,0,1)" }); });
}

// ---------- press and hold a card: it lifts, the rest goes dark, and Apple's small glass menu opens under it ----------
let H6 = null;                                     // { id, card, root, live, x, y }: live = the finger that opened it is still down
function e6hold(card, x, y) {
  const id = card.dataset.cid, fx = n6fix(id), r = card.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight, vh = innerHeight, W = Math.min(innerWidth, 600), L0 = (innerWidth - W) / 2, sat = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--sat")) || 47;
  const mw = 248, mh = 104, cx = r.left + r.width / 2, cy = r.top + r.height / 2, g = Math.min(1.145, (W - 33) / w, (vh - sat - mh - 60) / h), gw = w * g, gh = h * g, M = 16.5;
  haptic(); if (navigator.vibrate) navigator.vibrate(12);
  const tx = Math.max(L0 + M, Math.min(L0 + W - M - gw, cx - gw / 2)) + gw / 2 - cx, ty = Math.max(sat + 8, Math.min(vh - 30 - mh - 16 - gh, cy - gh / 2)) + gh / 2 - cy;
  const left = cx + tx - gw / 2, bot = cy + ty + gh / 2, right = cx > innerWidth / 2 + 20 && w < W * .7, root = document.createElement("div"), mi = (a, ic, t, red) => '<button data-a="' + a + '"' + (red ? ' class="red"' : "") + ">" + ic + "<span>" + t + "</span></button>"; root.id = "e6h";
  const k = card.cloneNode(true); k.classList.remove("n4-press", "n6-new"); k.style.cssText = "";
  root.innerHTML = '<div class="e6-dm" data-a="e6hx"></div><div class="n4 n4-shc e6-hc" style="left:' + (cx - w / 2) + "px;top:" + (cy - h / 2) + "px;width:" + w + "px;height:" + h + "px;--dx:" + tx + "px;--dy:" + ty + "px;--g:" + g.toFixed(4) + '"><div class="n4-dg e6-one">' + n6plain(k.outerHTML) + "</div></div>"
    + '<div class="e6-mn" style="left:' + (w > W * .7 ? left + 55 : right ? left + gw - mw : left) + "px;top:" + (bot + 16) + "px;width:" + mw + "px;transform-origin:" + (right ? "70%" : "30%") + ' -8px">' + '<i class="e6-hl"></i>' + (fx ? (n7now() ? mi("n7resume", N7I.play, "Resume Score") : mi("e6hp", N7I.pause, "Pause Score")) + mi("e6hg", N7I.goal, "Change Goal") : mi("e6hc", N6I.pen, "Edit") + mi("e6hr", N6I.min, "Hide", 1)) + "</div>";
  document.body.appendChild(root); card.style.visibility = "hidden"; H6 = { id, card, root, live: true, x, y }; n7slide($(".e6-mn", root)); void root.offsetHeight; root.classList.add("on"); if (!fx) setTimeout(() => { if (H6 && H6.root === root) n6mount(); }, 460);
}
function e6hEnd(then, fast) { const h = H6; if (!h) { if (then) then(); return; } H6 = null; if (!A6) setTimeout(() => { if (!A6 && !E6 && !H6) n6unmount(); }, 300); h.root.classList.remove("on"); const end = () => { h.card.style.visibility = ""; h.root.remove(); }; if (fast) { end(); if (then) then(); } else setTimeout(() => { end(); if (then) then(); }, 200); }
ACT.e6hx = () => e6hEnd();
ACT.e6hc = () => { const id = H6 && H6.id; if (!id) return; haptic(); n6sheet(id); e6hEnd(); };   // the list starts at once, while the menu is still going away
// a finger that slides over the menu lights up the row under it, and letting go picks that row, like Apple's
function n7slide(mn) {
  const hl = $(".e6-hl", mn), B = $$("button", mn); let from = null, at = -1;
  mn._at = y => { const r = mn.getBoundingClientRect(), i = y < r.top + 4 || y > r.bottom - 4 ? -1 : y < r.top + r.height / 2 ? 0 : 1; if (i === at) return; const was = at; at = i; if (i < 0) { hl.classList.remove("on"); return; } if (was < 0) { hl.style.transition = "opacity .12s"; } hl.style.transform = "translateY(" + i * 42 + "px)"; void hl.offsetWidth; hl.style.transition = ""; hl.classList.add("on"); if (navigator.vibrate) navigator.vibrate(3); };
  mn._go = () => { const b = B[at]; at = -1; hl.classList.remove("on"); if (b) b.click(); };
  mn.addEventListener("touchstart", e => { from = e.touches[0].clientY; mn._at(from); }, { passive: true });
  mn.addEventListener("touchmove", e => { const y = e.touches[0].clientY; if (from != null && Math.abs(y - from) > 6) mn._sl = 1; mn._at(y); if (e.cancelable) e.preventDefault(); }, { passive: false });
  mn.addEventListener("touchend", e => { if (mn._sl) { mn._sl = 0; if (e.cancelable) e.preventDefault(); mn._go(); } else { at = -1; } });   // a plain tap stays a real tap
}
ACT.e6hr = () => { const id = H6 && H6.id; if (!id) return; haptic(); e6hEnd(() => n6flip(() => n4save(Object.assign({ dash: n4c().dash.filter(x => x !== id) }, n6mus(id, false)))), true); };

// ---------- one finger for all of it: hold on Home, hold and drag in edit mode ----------
(function e6touch() {
  let t = null, x0 = 0, y0 = 0, el = null, eat = 0, last = 0;
  const off = () => { clearTimeout(t); t = null; if (el) el.classList.remove("n4-press"); el = null; };
  const down = (T, x, y) => {
    off(); if (!T.closest) return; x0 = x; y0 = y;
    if (E6) { const c = T.closest("#e6 .e6-c.mv"); if (!c || A6 || T.closest(".e6-x") || E6.drag) return; t = setTimeout(() => { t = null; e6grab(c.dataset.id, x, y); }, 260); return; }
    const c = T.closest("#main .n4-dg > [data-cid]"); if (!c || H6 || A6 || PAGE || SHEET || N4PS || $("#n4cal")) return;
    el = c; c.classList.add("n4-press"); t = setTimeout(() => { t = null; const k = el; off(); if (k && k.isConnected) e6hold(k, x, y); }, 450);
  };
  const move = (x, y, e) => {
    if (E6 && E6.drag) { E6.drag.x = x; E6.drag.y = y; if (e && e.cancelable) e.preventDefault(); return; }
    if (H6 && H6.live) { if (e && e.cancelable) e.preventDefault(); const h = H6, mn = $(".e6-mn", h.root); if (n6fix(h.id) && (h.sl || y - h.y > 14)) { h.sl = 1; mn._at(y); return; } if (Math.hypot(x - h.x, y - h.y) > 14) { h.live = false; eat = Date.now(); e6hEnd(null, true); if (e6open() && !n6fix(h.id)) e6grab(h.id, x, y); } return; }   // hold and pull: straight into edit mode
    if ((t || el) && Math.hypot(x - x0, y - y0) > 9) off();
  };
  const up = () => { off(); if (E6 && E6.drag) { eat = Date.now(); e6drop(); } if (H6 && H6.live) { H6.live = false; eat = Date.now(); if (H6.sl) $(".e6-mn", H6.root)._go(); } };
  document.addEventListener("touchstart", e => { last = Date.now(); if (e.touches.length > 1) { up(); return; } down(e.target, e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  document.addEventListener("touchmove", e => { last = Date.now(); move(e.touches[0].clientX, e.touches[0].clientY, e); }, { passive: false });
  ["touchend", "touchcancel"].forEach(k => document.addEventListener(k, () => { last = Date.now(); up(); }));
  document.addEventListener("mousedown", e => { if (e.button === 0 && Date.now() - last > 900) down(e.target, e.clientX, e.clientY); });
  document.addEventListener("mousemove", e => { if (Date.now() - last > 900) move(e.clientX, e.clientY, e); });
  document.addEventListener("mouseup", () => { if (Date.now() - last > 900) up(); });
  // letting go after a hold or a drag is not a tap
  document.addEventListener("click", e => { if (Date.now() - eat < 450 && e.target.closest && e.target.closest("#main,#e6 .e6-g,#e6h .e6-dm")) { e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener("contextmenu", e => { if (e.target.closest && e.target.closest("#main .n4-dg > [data-cid],#e6,#e6h,#e6a")) e.preventDefault(); });
  // the app is closed or put away in the middle: the card in his hand lands where it is, so nothing is ever half done
  const away = () => { off(); if (E6 && E6.drag) e6drop(); if (H6) e6hEnd(null, true); }; document.addEventListener("visibilitychange", () => { if (document.hidden) away(); }); addEventListener("pagehide", away);
  addEventListener("resize", () => { if (!E6) return; const w = $("#main .n4-dg"); if (w && w.clientWidth) { E6.W = w.clientWidth; e6place(E6.ids); } });
})();
{ const _nd = lvNewDay; lvNewDay = function () { if (E6 || H6 || A6) return; return _nd.apply(this, arguments); }; }

// ---------- the sheet: the whole list of cards, and a kind slides in from the right. n6sheet(id) = Edit (15.54, Nit): the card he picks
// takes the place of the card he held. n6sheet() = plus: it comes at the end ----------
let A6 = null;                                     // A6: { root, rep, kind, vs, i }
const n6one = (h, wd, st) => '<div class="n4-dg e6-one' + (wd ? " wd" : "") + '"' + (st ? ' style="' + st + '"' : "") + ">" + h + "</div>";
// The pictures of every card, made once and kept until his log changes. They are made in small pieces while he only looks at Home
// (n7warm), so Edit, the + list and a kind open without waiting.
let N7PC = null;
function n7pics(K) {
  const c = n4c(); let n = 0; for (const e of EV) if (e.type !== "settings.upserted") n++; const key = n + "|" + N4REAL + "|" + JSON.stringify([c.meas, c.body, c.wkStart, S.settings.demo]);
  if (!N7PC || N7PC.key !== key) N7PC = { key, k: {} }; return N7PC.k[K[0]] || (N7PC.k[K[0]] = n6vers(K[3](c), true));
}
function n7warm() {
  clearTimeout(n7warm.t); n7warm.t = setTimeout(function go() { if (document.hidden || PAGE || TAB !== "dashboard" || H6 || A6 || E6 && E6.drag || Date.now() - (n7warm.at || 0) < 700) { n7warm.t = setTimeout(go, 900); return; }
    const K = N6K.find(k => k[3](n4c()).length && !(N7PC && N7PC.k[k[0]])); if (!K) { n6warm(); return; } n7pics(K); n7warm.t = setTimeout(go, 160); }, 1200);
}
document.addEventListener("touchstart", () => { n7warm.at = Date.now(); }, { passive: true, capture: true });
{ const _r = render; render = function () { const r = _r.apply(this, arguments); if (TAB === "dashboard") n7warm(); return r; }; }

// ---------- the circle: all cards of a kind stand in a ring, seen from the front. A swipe turns it, without an end ----------
// n7pose: where a card stands. d = how many places it is away from the front one (-, left; +, right), n = how many cards there are
function n7pose(d, n, big) {
  const a = Math.abs(d), sg = d < 0 ? -1 : 1, X = big ? 107 : 62, k = n > 3 ? Math.max(0, Math.min(1, (a - 1) / (n / 2 - 1))) : Math.max(0, (a - 1) / .5);
  let x, s, r; if (n === 2) { const f = a * Math.PI; x = (big ? 42 : 35) * (1 - Math.cos(f)) + sg * (big ? 74 : 50) * Math.sin(f) - (big ? 0 : 30); s = .85 + .15 * Math.cos(f); r = Math.sin(f); }
  else if (a <= 1) { x = sg * X * (1.7 * a - .7 * a * a); s = 1 - .29 * Math.pow(a, 1.3); r = Math.sin(a * 1.9); }   // next to each other when they change places, never through each other
  else { x = sg * X * Math.cos(Math.min(1, k) * Math.PI / 2); s = .71 - .1 * Math.min(1, k); r = .946 * (1 - Math.min(1, k)); }
  const dim = a <= 1 ? .58 * a : .58 + .2 * Math.min(1, a - 1), op = n > 3 ? Math.max(0, Math.min(1, 2.3 - a)) : 1;
  return { t: "translate3d(" + x.toFixed(1) + "px,0,0) rotateY(" + (sg * 20 * r).toFixed(1) + "deg) scale(" + s.toFixed(4) + ")", z: 200 - Math.round(a * 20), dim: dim.toFixed(3), op: op.toFixed(2) };
}
const n7dist = (i, pos, n) => { let d = (i - pos) % n; if (d > n / 2) d -= n; if (d <= -n / 2) d += n; return d; };
const n7circ = (vs, P, big, at) => '<div class="e7-c' + (big ? " lg" : "") + '" data-at="' + at + '">' + vs.map((v, i) => { const q = n7pose(n7dist(i, at, vs.length), vs.length, big); return '<div class="e7-i" style="transform:' + q.t + ";z-index:" + q.z + ";opacity:" + q.op + (q.op <= 0 ? ";visibility:hidden" : "") + '">' + n6one(P[v] || "", N6BIG[n6base(v)]) + '<u style="opacity:' + q.dim + '"></u></div>'; }).join("") + "</div>";
function n7lay(C) { const n = C.it.length; C.it.forEach((e, i) => { const q = n7pose(n7dist(i, C.pos, n), n, C.big), st = e.style; if (q.op <= 0) { if (st.visibility !== "hidden") st.visibility = "hidden"; return; } st.visibility = ""; st.transform = q.t; st.zIndex = q.z; st.opacity = q.op; e.lastChild.style.opacity = q.dim; });
  const f = ((Math.round(C.pos) % n) + n) % n; if (f !== C.at) { C.at = f; C.el.dataset.at = f; if (C.on) C.on(f); if (navigator.vibrate) navigator.vibrate(3); } }
function n7spin(el, on) {
  if (el._c) return el._c; const C = el._c = { el, it: [...el.children], big: el.classList.contains("lg"), pos: +el.dataset.at, at: +el.dataset.at, on, raf: 0 }, W = C.big ? 140 : 86; if (C.it.length < 2) return C;
  const host = el.closest(".e6-st") || el;   // in the list the whole row takes the finger, also through the label of home/haptic.js
  let id = null, x0 = 0, y0 = 0, p0 = 0, lx = 0, lt = 0, v = 0, go = false;
  C.to = (T, v0) => { cancelAnimationFrame(C.raf); if (n6still()) { C.pos = T; n7lay(C); return; } const A = C.pos - T, w = 18, B = (v0 || 0) + w * A, s = performance.now();   // Apple's spring: quick, no bounce
    const f = now => { const t = Math.max(0, now - s) / 1000, y = (A + B * t) * Math.exp(-w * t); if (t > .2 && Math.abs(y) < .003) { C.pos = T; n7lay(C); return; } C.pos = T + y; n7lay(C); C.raf = requestAnimationFrame(f); }; C.raf = requestAnimationFrame(f); };
  host.addEventListener("pointerdown", e => { if (!e.isPrimary || e.button > 0 || C.big && e.clientX < 28) return; id = e.pointerId; x0 = lx = e.clientX; y0 = e.clientY; lt = e.timeStamp; v = 0; go = false; if (C.raf) { cancelAnimationFrame(C.raf); C.raf = 0; if (Math.abs(C.pos - Math.round(C.pos)) > .06) go = true; } p0 = C.pos; });
  host.addEventListener("pointermove", e => { if (e.pointerId !== id) return; const dx = e.clientX - x0; if (!go) { if (Math.abs(dx) < 6 || Math.abs(e.clientY - y0) > Math.abs(dx)) return; go = true; x0 = e.clientX; } try { if (!host.hasPointerCapture(id)) host.setPointerCapture(id); } catch (_) {}
    const dt = Math.max(1, e.timeStamp - lt); v = .6 * v + .4 * (-(e.clientX - lx) / W / dt * 1000); lx = e.clientX; lt = e.timeStamp; C.pos = p0 - (e.clientX - x0) / W; cancelAnimationFrame(C.raf); C.raf = requestAnimationFrame(() => { C.raf = 0; n7lay(C); }); });
  const up = e => { if (e.pointerId !== id) return; id = null; if (!go) { if (C.pos !== Math.round(C.pos)) C.to(Math.round(C.pos)); return; } if (e.timeStamp - lt > 90) v = 0; el._eat = Date.now(); let T = Math.round(C.pos + Math.max(-.45, Math.min(.45, v * .05))); if (T === Math.round(p0) && Math.abs(v) > 1.2) T += Math.sign(v); else if (Math.abs(v) > 9) T += Math.sign(v) * Math.min(4, Math.floor(Math.abs(v) / 9)); C.to(T, v); };   // a swipe is one card, only a really fast one goes further
  host.addEventListener("pointerup", up); host.addEventListener("pointercancel", up);
  host.addEventListener("click", e => { if (Date.now() - (el._eat || 0) < 350) { e.stopPropagation(); e.preventDefault(); return; } if (C.big) { const k = C.it.indexOf(e.target.closest(".e7-i")); if (k >= 0 && k !== C.at) C.to(Math.round(C.pos) + Math.round(n7dist(k, Math.round(C.pos), C.it.length))); } }, true);
  return C;
}
document.addEventListener("pointerdown", e => { const st = e.target.closest && e.target.closest(".e6-st"), c = st && st.querySelector(".e7-c"); if (c && !c._c) n7spin(c); }, true);   // the first touch makes a circle ready, then the row gets this same touch

// the + list, as one ready piece of page. It is made while edit mode stands still, so plus only has to show it
function n6warm() {
  if (N7PC && N7PC.v) return N7PC.v; const c = n4c(), v = document.createElement("div"); v.className = "e6-v"; n7pics(N6K[0]); v.innerHTML = '<h1>Add a Card to<br>Your Dashboard</h1>' + N6K.map(k => [k, k[3](c)]).filter(x => x[1].length).map(([k, vs]) => '<div class="e6-st" role="button" data-a="e6af" data-k="' + k[0] + '">' + n7circ(vs, n7pics(k), false, 0) + "<p>" + k[2]() + "</p></div>").join("<hr>"); return N7PC.v = v;
}
// 15.54 speed: the sheet is put together while his finger still rests on a card or edit mode has just opened, so a tap only has to move it
let N7PRE = null;
function n6mount() {
  if (N7PRE && N7PRE.v === (N7PC && N7PC.v) && N7PRE.root.isConnected) return N7PRE.root; n6unmount(); const root = document.createElement("div"); root.id = "e6a";
  root.innerHTML = '<div class="e6-dm" data-a="e6ax"></div><div class="n4 e6-p lst">' + '<div class="e6-nv"><b>Add a Card to Your Dashboard</b></div><button class="e6-gl e6-cl" data-a="e6ax" aria-label="Close">' + N6I.x + "</button></div>";
  const p = $(".e6-p", root), v = n6warm(); p.insertBefore(v, p.firstChild); v.style.transform = v.style.transition = ""; v.onscroll = () => p.classList.toggle("sc", v.scrollTop > 60); document.body.appendChild(root); v.scrollTop = 0;
  a6touch(p); $$(".e6-st", v).forEach((e, i) => e.classList.toggle("e6-lat", i > 2)); N7PRE = { root, v }; return root;
}
function n6unmount() { if (N7PRE) { N7PRE.root.remove(); N7PRE = null; } }
function n6sheet(id) {
  if (A6) return; const root = n6mount(); N7PRE = null; A6 = { root, rep: id || null }; void root.offsetHeight; requestAnimationFrame(() => requestAnimationFrame(() => { if (A6 && A6.root === root) { root.classList.add("on"); document.body.classList.add("e6dim"); setTimeout(() => { $$(".e6-lat", root).forEach(e => e.classList.remove("e6-lat")); if (A6 && A6.root === root) a6cover(true); }, 440);   // the kinds below the screen are drawn when the sheet stands, all in one go
   } }));   // drawn first, then it moves: no dropped frame at the start
}
// 15.54 speed: once the sheet stands, the cards and the tab bar it lies on are not drawn. This made the list twice as smooth to roll
function a6cover(on) {
  if (!on) { $$(".e6-hid").forEach(e => e.classList.remove("e6-hid")); return; }
  const top = $(".e6-p", A6.root).getBoundingClientRect().top + 44; $$(E6 ? "#e6 .e6-c,#tabs" : "#main .n4-dg > [data-cid],#main .n7-ed,#tabs").filter(e => e.getBoundingClientRect().top > top).forEach(e => e.classList.add("e6-hid"));
}
function a6close(then) { const a = A6; if (!a) return; a6cover(false); A6 = null; a.root.classList.remove("on"); document.body.classList.remove("e6dim"); const p = $(".e6-p", a.root); p.style.transition = ""; p.style.transform = ""; setTimeout(() => a.root.remove(), 520); if (then) setTimeout(then, 90); }
// one kind: its name, what it shows, and its versions side by side
function a6kind(K, front) {
  const c = n4c(), vs = K[3](c), at = front || 0, d = document.createElement("div"); d.className = "e6-d";
  d.innerHTML = '<div class="e6-dt"><b>' + K[1] + "</b><p>" + K[2]() + '</p></div><div class="e6-sw">' + n7circ(vs, n7pics(K), true, at) + '</div><div class="e6-pa">Previously Added</div><div class="e6-ds">' + (vs.length > 1 ? vs.map(() => "<i></i>").join("") : "") + '</div><button class="e6-go" data-a="e6put"></button>';
  Object.assign(A6, { kind: K, vs, i: at, d }); A6.root.querySelector(".e6-p").insertBefore(d, A6.root.querySelector(".e6-cl")); a6sync(); n7spin($(".e7-c", d), i => { if (A6 && A6.d === d) { A6.i = i; a6sync(); } });
}
// is this version on Home already ("Previously Added"), does it take the place of a card (swap), or does it come at the end (add)
function a6what() { const c = n4c(), v = A6.vs[A6.i]; return n6isOn(v, c) ? "on" : A6.rep || n6now().includes(n6base(v)) ? "swap" : "add"; }   // Strength is one card: another lift swaps the lift on it
function a6sync() {
  const w = a6what(), b = $(".e6-go", A6.d); A6.d.classList.toggle("was", w === "on"); $$(".e6-ds i", A6.d).forEach((x, i) => x.classList.toggle("on", i === A6.i));
  b.disabled = w === "on"; b.innerHTML = w === "swap" ? "Swap Current Card" : N6I.add + "Add Card";
}
ACT.e6ax = () => { if (!A6) return; haptic(); a6close(); };
ACT.e6af = el => { if (!A6 || A6.d) return; haptic(); const K = N6K.find(k => k[0] === el.dataset.k), p = $(".e6-p", A6.root); a6kind(K, el.nodeType && +($(".e7-c", el) || { dataset: {} }).dataset.at || 0); a6btn("back"); void p.offsetHeight; p.classList.add("in"); };
ACT.e6ab = () => { if (!A6 || !A6.d || A6.ps) return; haptic(); a6back(); };
function a6back() { const p = $(".e6-p", A6.root), d = A6.d; A6.d = null; p.classList.remove("in"); [p, d, $(".e6-v", p), $(".e6-nv", p)].forEach(x => { x.style.transition = ""; x.style.transform = ""; }); a6btn("x"); setTimeout(() => d.remove(), 520); }
function a6btn(k) { const b = $(".e6-cl", A6.root); b.dataset.a = k === "x" ? "e6ax" : "e6ab"; b.setAttribute("aria-label", k === "x" ? "Close" : "Back"); b.innerHTML = N6I[k]; const s = b.firstChild; if (s.animate && !n6still()) s.animate([{ opacity: 0, filter: "blur(5px)", transform: "scale(.7)" }, { opacity: 1, filter: "blur(0)", transform: "none" }], { duration: 260, easing: "ease-out" }); }
// pull the sheet down to close it; from the left edge, pull a kind back to the list
function a6touch(p) {
  let tg = null, m = null, x0 = 0, y0 = 0, d = 0, lt = 0, ld = 0, sp = 0; const wide = () => p.clientWidth;
  p.addEventListener("touchstart", e => { m = e.touches.length === 1 && A6 ? "?" : null; tg = e.target; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; d = sp = ld = 0; lt = e.timeStamp; }, { passive: true });
  p.addEventListener("touchmove", e => {
    if (!m || m === "no" || !A6) return; const dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0;
    if (m === "?") { if (Math.hypot(dx, dy) < 2) return; const v = $(".e6-v", p); m = A6.d && !A6.ps && x0 < 28 && dx > Math.abs(dy) ? "back" : tg && tg.closest && tg.closest(".n7-wl") ? "no" : dy > Math.abs(dx) && (A6.d || !v || v.scrollTop <= 0) ? "pull" : "no"; if (m === "no") return; if (m === "back") [A6.d, $(".e6-v", p), $(".e6-nv", p)].forEach(q => { q.style.transition = "none"; }); else { a6cover(false); p.style.transition = "none"; } }
    if (e.cancelable) e.preventDefault(); d = Math.max(0, m === "back" ? dx : dy); sp = (d - ld) / Math.max(1, e.timeStamp - lt); ld = d; lt = e.timeStamp;
    if (m === "pull") p.style.transform = "translateY(" + d + "px)"; else { A6.d.style.transform = "translateX(" + d + "px)"; const q = "translateX(" + (-.3 * (wide() - d)) + "px)"; $(".e6-v", p).style.transform = q; }
  }, { passive: false });
  const up = () => { const k = m; m = null; if (!A6 || k !== "back" && k !== "pull") return; if (k === "pull") { if (d > p.clientHeight * .3 || sp > .5 && d > 24) a6close(); else { p.style.transition = ""; p.style.transform = ""; const a = A6; setTimeout(() => { if (A6 === a && !m) a6cover(true); }, 560); } }
    else if (d > wide() * .4 || sp > .5) a6back(); else [A6.d, $(".e6-v", p), $(".e6-nv", p)].forEach(q => { q.style.transition = ""; q.style.transform = ""; }); };
  p.addEventListener("touchend", up); p.addEventListener("touchcancel", up);
}
ACT.e6put = el => {
  if (!A6 || !A6.d || el.disabled) return; const w = a6what(); if (w === "on") return; const v = A6.vs[A6.i], id = n6base(v), rep = A6.rep, c = n4c(), more = n6mus(id, true); let dash = n6now().slice(); haptic();
  if (id === "strength" && v.includes(":")) more.lift = v.slice(9); if (n6looks(id)) more.look = Object.assign({}, c.look, { [id]: n6lk(v) });
  if (rep && rep !== id && dash.includes(rep)) { dash = dash.filter(x => x !== id).map(x => x === rep ? id : x); if (rep.startsWith("m-")) more.mus = (more.mus || c.mus).filter(x => x !== rep.slice(2)); }   // it stands where the held card stood, never twice
  else if (!dash.includes(id)) dash.push(id);
  const old = w === "swap" ? rep || id : null;
  a6close(() => { if (E6) { const o = old && E6.el[old]; if (o) { delete E6.el[old]; o.classList.add("bye"); setTimeout(() => o.classList.add("gone"), 120); setTimeout(() => o.remove(), 260); } E6.ids = dash; n4save(Object.assign({ dash }, more)); if (id === "strength" || n6looks(id)) { const h = [...document.querySelectorAll("#main .n4-dg > [data-cid]")].find(x => x.dataset.cid === id); if (h) h.remove(); } e6fill(); const n = E6.el[id]; if (n && n.animate && !n6still()) n.firstChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: "ease-out" }); }
    else n6flip(() => n4save(Object.assign({ dash }, more)), id); });
};
