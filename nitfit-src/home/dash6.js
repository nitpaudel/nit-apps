// =====================================================================================
// dash6.js (15.43, Nit, 24 Dec 2026): the final dashboard, from the dashboard book.
// 1) the new cards  2) every page keeps the colour of the card it was opened from  3) Steps and Sleep pages
// 4) press and hold, Edit Home  5) Add a card. Sizes and colours live in tools/home-builder/dash4.src.css, the look of
// the edit screens in home/dash6.css. Fixed and movable cards, and reading an old layout: n4dash() in home/dash4p.js.
// =====================================================================================

// ---------- 1) the new cards ----------
let N6IDS = null, N6SMP = false;                   // draw these cards instead of his own, with example numbers where he has none
const n6C = (k, act, t, sub, inner, more) => '<a class="n4-card n4-mini n4-ins ' + k + '" ' + act + '><b class="n4-ct">' + t + "</b>" + N4CHV + '<span class="n4-cs">' + sub + "</span>" + inner + (more || "") + "</a>";
const n6n = (v, u) => '<b class="n4-big n4-cc">' + v + (u ? "<small>" + u + "</small>" : "") + "</b>";
const n6hm = h => { const m = Math.round(h * 60); return Math.floor(m / 60) + "<small>h</small> " + m % 60 + "<small>m</small>"; };
const n6no = t => n6n("--") + '<span class="n6-no">' + t + "</span>";
const n6go = k => 'data-a="n4go" data-k="' + k + '"';
const N6SW = [7420, 5210, 8130, 6890, 6240, 7010, 5830], N6SL = [7.4, 6.8, 7.9, 6.5, 7.2, 7.6, 7];
const n6wk = f => { const wk = n4thisWeek(), ti = wk.indexOf(N4TODAY); return n4wkmini(wk.map((d, i) => i > ti ? 0 : f(d, i)), ti); };
// the workout that comes next, and when: today until it is done
function n6next() {
  const T = N4REAL, q = typeof brainQueue === "function" ? brainQueue(T, 9) : [], done = (N4DAY[T] || {}).s > 0;
  for (let i = done ? 1 : 0; i < q.length; i++) if (q[i] && DAYS[q[i]]) return { dk: q[i], when: i === 0 ? "Today" : i === 1 ? "Tomorrow" : N4WD[n4dt(n4add(T, i)).getDay()] };
  return null;
}
// one lift's estimated max, workout by workout: the same numbers as Strength on the Progress tab
const n6lifts = () => { const L = w5data().lifts || {}; return Object.keys(L).filter(id => L[id].length > 1).sort((a, b) => ((getEx(b) || {}).kind === "c") - ((getEx(a) || {}).kind === "c") || L[b].length - L[a].length); };   // the big lifts first
function n6lift(c) { const all = n6lifts(); return c.lift && all.includes(c.lift) ? c.lift : all[0] || null; }
const n6half = v => (Math.round(v * 2) / 2).toString();
function n6line(V) {
  const lo = Math.min(...V), hi = Math.max(...V), d = Math.max(hi - lo, hi * .04, 1), P = V.map((v, i) => [2 + i * 134 / (V.length - 1), hi - lo < 1e-6 ? 30 : 52 - (v - lo) / d * 44]), p = n4smooth(P);
  return '<svg class="n6-ln" viewBox="0 0 138 64" preserveAspectRatio="none"><defs><linearGradient id="n6lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c)" stop-opacity=".26"/><stop offset="1" stop-color="var(--c)" stop-opacity="0"/></linearGradient></defs><path d="' + p + ' L136 64 L2 64 Z" fill="url(#n6lg)"/><path d="' + p + '" fill="none" stroke="var(--c)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>';
}
const N6CARD = {
  steps() {
    const st = d => (N4DAY[d] || {}).st || 0, has = Object.keys(N4DAY).some(d => N4DAY[d].st > 0), k = "n4-k-steps", a = n6go("n4steps");
    if (!has && N6SMP) return n6C(k, a, "Steps", "Today", n6n("6,240"), n6wk((d, i) => N6SW[i]));
    return has ? n6C(k, a, "Steps", "Today", n6n(n4n(st(N4TODAY))), n6wk(st)) : n6C(k, a, "Steps", "Today", n6no("Shows up here once your steps are linked"));
  },
  sleep() {
    const k = "n4-k-sleep", a = n6go("n4sleep"), wk = n4thisWeek(), v = n4sleep(N4TODAY), has = v > 0 || wk.some(d => n4sleep(d) > 0);
    if (!has && N6SMP) return n6C(k, a, "Sleep", "Last night", n6n(n6hm(7.2)), n6wk((d, i) => N6SL[i]));
    return has ? n6C(k, a, "Sleep", "Last night", n6n(v ? n6hm(v) : "--"), n6wk(n4sleep)) : n6C(k, a, "Sleep", "Last night", n6no("Shows up here once your Fitbit is linked"));
  },
  records() {
    const r = n4recs()[0], k = "n4-k-rec", card = (kg, n, d) => n6n(kg, "kg") + '<span class="n6-t2">' + n + '</span><span class="n6-t3">' + d + "</span>";
    if (!r) return N6SMP ? n6C(k, "", "PRs", "Newest", card("42.5", "Romanian deadlift", "Today, +2.5 kg")) : n6C(k, n6go("n4workouts"), "PRs", "Newest", n6no("Your first record shows up here"));
    let pv = 0; (N4XH[r.n] || []).forEach(([d, s]) => { if (d < r.d) s.split(",").forEach(x => { pv = Math.max(pv, +x.split("x")[0]); }); });
    return n6C(k, 'data-a="n6recs"', "PRs", "Newest", card(n4fmt(r.kg), esc(r.n), (r.d === N4TODAY ? "Today" : n4dtxt(r.d)) + (pv ? ", +" + n4fmt(r.kg - pv) + " kg" : "")));
  },
  next() {
    const q = n6next(), k = "n4-k-work"; if (!q) return n6C(k, n6go("n4workouts"), "Next up", "Plan", n6no("Your next workout shows up here"));
    const P = String(DAYS[q.dk].name).split(" + "), it = planFor(q.dk), sets = it.reduce((a, x) => a + (x.n || x.sets || 0), 0), pic = { c: "chest", b: "lats", l: "quads" }[LV_KIND(q.dk)] || "chest";
    return n6C(k, 'data-a="n6next"', "Next up", q.when, n6n(esc(P[0])) + (P.length > 1 ? '<span class="n6-nx">' + esc(P.slice(1).join(", ")) + "</span>" : ""),
      '<img class="n4-bodyc n6-nb" src="r5/c-' + pic + '.webp" alt=""><span class="n6-ft">' + lvPl(it.length, "exercise") + "<br>" + lvPl(sets, "set") + "</span>");
  },
  streak() {
    const w = w5data(), need = brainStreakNeed(), W = (w.weeks || []).slice(-12), n = w.streak, box = [...Array(12 - W.length)].map(() => "").concat(W.map((x, i) => x.n >= need ? "y" : i === W.length - 1 ? "t" : ""));
    const L = !n && N6SMP ? ["", "", "", "y", "y", "y", "y", "y", "y", "y", "y", "t"] : box;
    return n6C("n4-k-work", 'data-a="n6streak"', "Streak", "Full weeks in a row", n6n(!n && N6SMP ? 8 : n), '<div class="n6-bx">' + L.map(x => '<i class="' + (x ? "n6-" + x : "") + '"></i>').join("") + "</div>");
  },
  strength(c) {
    const id = n6lift(c), k = "n4-k-rec"; if (!id) return N6SMP ? n6C(k, "", "Strength", "Back squat", n6n("92", "kg"), n6line([80, 81, 84, 84, 87, 86, 90, 92])) : n6C(k, n6go("n4workouts"), "Strength", "Estimated max", n6no("Do a lift twice and its line starts here"));
    const bw = (getEx(id) || {}).eq === "bw", all = histFor(id).filter(x => x.d <= N4TODAY && x.sets.length).map(x => ({ d: x.d, e: Math.max(...x.sets.map(z => bw ? z.reps || 0 : iwE1v({ kg: z.kg || 0, reps: z.reps || 0 }))) })), L = all.slice(-10), nm = lvExName(id);
    const R30 = all.filter(x => x.d > n4add(N4TODAY, -30)), top = Math.max(...(R30.length ? R30 : L.slice(-1)).map(x => x.e));   // the best of 30 days, the same number its page opens on
    return n6C(k, 'data-a="n4exd" data-k="p" data-x="' + esc(nm) + '"', "Strength", esc(nm), bw ? n6n(Math.round(top), "reps") : n6n(iwHalf(top), "kg"), n6line(L.map(x => x.e)));
  },
  goal(c) {
    const m = n4wmap(), ks = Object.keys(m).filter(d => d <= N4TODAY).sort(), now = ks.length ? m[ks[ks.length - 1]] : null, g = +c.body.wg, w0 = n4start(c), k = "n4-k-scale";
    if ((now == null || !g) && !N6SMP) return n6C(k, n6go(g ? "n4scale" : "n4body"), "Goal weight", "Now", n6no(g ? "Weigh in once and the way to " + n4fmt(g) + " kg starts" : "Set your goal in Body details"));
    const N = now == null ? 65.4 : now, G = g || 72, W = w0 || 63, f = G === W ? 1 : Math.max(0, Math.min(1, (N - W) / (G - W))), left = Math.abs(Math.round((G - N) * 10) / 10);
    return n6C(k, n6go("n4scale"), "Goal weight", "Now", n6n(N.toFixed(1), "kg"), '<span class="n6-lf">' + (f >= 1 || !left ? "You made it" : n4fmt(left) + " kg to go") + '</span><div class="n6-pb"><i style="width:' + Math.max(4, f * 100).toFixed(1) + '%"></i></div><div class="n6-px"><span>' + n4fmt(W) + "</span><span>" + n4fmt(G) + "</span></div>");
  },
};
{ const _cd = n4card; n4card = function (id, c) { if (N6CARD[id]) return N6CARD[id](c || n4c()); let h = _cd.apply(this, arguments);
  if (N6SMP) h = h.replace(/(<b class="n4-big n4-cc">)(0|--)(<small|<\/b>)/, "$1" + (id.startsWith("m-") ? 9 : { waist: 30.7, chest: 39.5, arms: 14.2, shoulders: 47, thighs: 22.4, calves: 14.6 }[id.slice(2)] || 31) + "$3"); return h; }; }
ACT.n6next = () => { const q = n6next(); if (q) openPage({ kind: "preview", dayKey: q.dk, tone: "w" }); };
// Weigh-in on Home: today's weight, or a clear Log until it is in (the Morning weigh-in row is gone). The ruler is on top of its page
{ const _ly = n4layout; n4layout = function () {
  const w = n4wmap()[N4TODAY], top = '<span class="n4-cs">Today</span>' + (w != null ? n6n(w.toFixed(1), "kg") : '<b class="n4-big n6-log"><i>Log</i></b>');
  return _ly.apply(this, arguments).replace(/(data-cid="weighin"[\s\S]*?)<span class="n4-cs">Last 5 weeks<\/span>/, (_, a) => a + top); }; }
{ const _vd = vDash4; vDash4 = function () { return _vd.apply(this, arguments).replace("<!--end--></div>", '<!--end--></div><button class="n6-eb" data-a="n4edit">Edit Home</button>'); }; }

// ---------- 2) a page keeps the colour of the card you came from, through every level (chapter 04 of the book) ----------
// A tone is one letter on PAGE: w orange, s violet, x aqua, m red, p champagne, b sky blue. A card tapped inside a page is a new door.
const N6T = { w: ["#FF5A00", "#FF5A00", "#451D0A"], s: ["#A98BFF", "#8F6BFF", "#2C2446"], x: ["#35D0E6", "#1FB9D0", "#0F3A41"], m: ["#FF6482", "#F4456A", "#4A1D28"], p: ["#E6C594", "#D2AC72", "#3F3525"], b: ["#5AADFF", "#3B93EC", "#16324D"] };
Object.assign(IWFROM, N6T); IWTEAL.splice(0, 3, ...N6T.x);
function n6tone(P) {
  if (!P) return null; if (P.tone) return P.tone; const k = String(P.kind || "");
  if (k === "n4sets") return "s"; if (k === "n4ex") return "x"; if (k === "n4workouts" || k === "n4score") return "w"; if (k === "n4mon") return P.w ? "w" : "s";
  if (/^n4(m_|lats|sdelts|scale|wgrp)/.test(k)) return "m"; if (k === "n4weighin") return "b";
  const m = /^n4h_.+__([wsxmpb])$/.exec(k); return m ? m[1] : null;
}
let N6FROM = null;                                 // a row on the Profile sheet says which colour its page gets
{ const _hx = iwHxFrom; iwHxFrom = function (el) { return n6tone(PAGE) || N6FROM || _hx.apply(this, arguments); }; }
{ const _op = openPage; openPage = function (p) {
  if (p && !p.tone && /^(wlog|preview|n4mon|n4wgrp|n4weighin|n4body)$/.test(p.kind)) { const t = PAGE ? n6tone(PAGE) : N6FROM; if (t && (p.kind !== "n4weighin" || t === "m")) p.tone = t; }
  N6FROM = null; return _op.apply(this, arguments); }; }
["n4psRec", "n4psSes"].forEach((a, i) => { const _a = ACT[a]; ACT[a] = function () { N6FROM = i ? "w" : "p"; try { return _a.apply(this, arguments); } finally { N6FROM = null; } }; });
const n6dye = (h, P) => { const t = P && N6T[P.tone]; return t ? h.replace(/--d1:[^;"]+;--d2:[^;"]+/, "--d1:" + t[0] + ";--d2:" + t[1]).replace(/--d3:[^;"]+/, "--d3:" + t[2]) : h; };
{ const _wl = vWLog; vWLog = function () { return n6dye(_wl.apply(this, arguments), PAGE); }; }
{ const _pv = vPreview; vPreview = function () { return n6dye(_pv.apply(this, arguments), PAGE); }; }
// Scale weight opens a day in Weigh-in, its + the ruler and its calendar: all stay red
const n6red = () => { const k = (PAGE || {}).kind; return n6tone(PAGE) === "m" && /^n4(scale|wgrp|weighin)$/.test(k); };
const n6redden = h => n6red() ? h.replace(/class="([^"]*n4-k-weigh[^"]*)"/g, 'class="$1" style="--c:var(--c-scale)"') : h;
{ const _vp = vPage4; vPage4 = function (k) { const h = _vp.apply(this, arguments); return k === "n4weighin" ? n6redden(h) : k === "n4body" && (PAGE || {}).tone === "m" ? h.replace('class="n4 n4-spg"', 'class="n4 n4-spg" style="--c-nav:var(--c-scale)"') : h; }; }
{ const _wc = n4wcalHTML; n4wcalHTML = function () { return n6redden(_wc.apply(this, arguments)); }; }
{ const _os = openSheet; openSheet = function (t, s, html, o) { return _os.call(this, t, s, typeof html === "string" && PAGE && (n6red() || PAGE.tone === "m") ? n6redden(html).replace('class="n4 n4-shc"', 'class="n4 n4-shc" style="--c-nav:var(--c-scale)"') : html, o); }; }
ACT.n6streak = () => {   // the streak lives in Progress, under Consistency
  const b = $('#tabs [data-tab="progress"]') || tabBtns()[2]; if (!b) return; ACT.tab(b); let n = 0;
  const go = () => { const m = $("#main"), e = m.querySelector(".w5-con2"); if (!e) { if (n++ < 40) setTimeout(go, 50); return; } const h = e.previousElementSibling || e; m.scrollTo({ top: Math.max(0, h.getBoundingClientRect().top - m.getBoundingClientRect().top + m.scrollTop - 110), behavior: n6still() ? "auto" : "smooth" }); }; setTimeout(go, 220);
};
ACT.n6recs = () => n4psOpen(["rec"]);   // PRs opens the list of records, so the card's record is its first row
ACT.n4body6 = () => openPage({ kind: "n4body", tone: "m" });
{ const _go = ACT.n4go; ACT.n4go = function (el) { if (!PAGE && el.dataset.k === "n4body") return ACT.n4body6(); return _go.apply(this, arguments); }; }

// ---------- 3) Steps and Sleep get their own pages, in their own colour ----------
N4P.n4steps = { h: N4P.n4ex.h.replace("n4-k-ex", "n4-k-steps").replace("<h1>Exercises</h1>", "<h1>Steps</h1>"), c: N4P.n4ex.c, i: { unit: "steps", def: "W", rk: ["W", "M", "6M", "Y"], ranges: {} } };
N4P.n4sleep = { h: N4P.n4ex.h.replace("n4-k-ex", "n4-k-sleep").replace("<h1>Exercises</h1>", "<h1>Sleep</h1>"), c: N4P.n4ex.c, i: { unit: "", def: "W", rk: ["W", "M", "6M", "Y"], ranges: {} } };
function n6page(key, of, fmt, what, how) {
  const P = N4P[key], R = {}, T = N4REAL, has = Object.keys(N4DAY).some(d => d <= T && of(d) > 0), mean = ds => { const v = ds.filter(d => d <= T).map(of).filter(x => x > 0); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };
  [0, 1].forEach(mon => {
    const B = lvBuckets(mon), sfx = mon ? "_m" : "", n = d => LV_SAB[n4dt(d).getDay()] + " " + n4dt(d).getDate() + " " + LV_MAB[n4dt(d).getMonth()];
    const mk = (bars, bw, vl, xl, tips, ds) => { const mx = key === "n4sleep" ? 10 : lvNice(Math.max(1000, ...bars) * 1.12), v = mean(ds);
      return { kind: "bars", label: "Daily average", value: v ? fmt(v) : "--", unit: v ? undefined : "", fv: fmt, bars, max: mx, ticks: [0, mx / 2, mx], bw, vl, xl, tips, empty: has ? undefined : "" }; };
    const mo = B.month, ws = mo.map((d, i) => n4dt(d).getDay() === mon ? i : -1).filter(i => i >= 0);
    R["W" + sfx] = mk(B.week.map(d => d > T ? 0 : of(d)), .7, [...Array(8)].map((_, i) => i / 7), B.week.map((d, i) => ({ x: i / 7, t: LV_SAB[n4dt(d).getDay()], on: d === T })), B.week.map(n), B.week);
    R["M" + sfx] = mk(mo.map(of), .66, ws.map(i => i / 30).concat([1]), ws.map(i => ({ x: i / 30, t: String(n4dt(mo[i]).getDate()) })), mo.map(n), mo);
    const w7 = w => [...Array(7)].map((_, k) => n4add(w, k)), ms = B.wk26.map((w, i) => (i === 0 || n4dt(w).getMonth() !== n4dt(B.wk26[i - 1]).getMonth()) ? i : -1).filter(i => i >= 0).filter(lvThin);
    R["6M" + sfx] = mk(B.wk26.map(w => mean(w7(w))), .66, ms.map(i => i / 26).concat([1]), ms.map(i => ({ x: i / 26, t: N4MON[n4dt(B.wk26[i]).getMonth()][0] })), B.wk26.map(w => "Week of " + n4dt(w).getDate() + " " + LV_MAB[n4dt(w).getMonth()]), B.wk26.flatMap(w7));
    if (!mon) { const all = Object.keys(N4DAY), md = m => all.filter(d => d.slice(0, 7) === m); R.Y = mk(B.yr.map(m => mean(md(m))), .62, [...Array(13)].map((_, i) => i / 12), B.yr.map((m, i) => ({ x: i / 12, t: N4MON[i][0] })), B.yr.map((m, i) => N4MON[i].slice(0, 3) + " " + m.slice(0, 4)), B.yr.flatMap(md)); }
  });
  P.i.ranges = R; P.i.below = { all: has ? "" : '<div class="n6-hw"><b>' + what + "</b><p>" + how + "</p></div>" };
}
{ const _vp = vPage4; vPage4 = function (k) {
  if (k === "n4steps") n6page(k, d => (N4DAY[d] || {}).st || 0, v => n4n(Math.round(v)), "No steps yet", "NitFit can't read your steps yet. When that link is built, every day fills in here by itself.");
  if (k === "n4sleep") n6page(k, n4sleep, v => { const m = Math.round(v * 60); return Math.floor(m / 60) + "h " + m % 60 + "m"; }, "No sleep yet", "Link your Fitbit in Settings, under More apps to connect. After that every night fills in here by itself.");
  return _vp.apply(this, arguments); }; }
if (typeof LV_TITLE !== "undefined") { const _hd = n4head; n4head = function () { return _hd.apply(this, arguments).replace(/(\d+)h (\d+)m/, "$1<small>h</small> $2<small>m</small>"); }; }

// ---------- 4) Edit Home ----------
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
const N6I = { plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>', tick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.6l4.4 4.4L19 7.4"/></svg>',
  lock: '<svg class="e6-lk" viewBox="0 0 24 24" fill="currentColor"><path d="M7 10V7.5a5 5 0 0 1 10 0V10h.5A1.5 1.5 0 0 1 19 11.5v7a1.5 1.5 0 0 1-1.5 1.500h-11A1.500 1.500 0 0 1 5 18.500v-7A1.500 1.500 0 0 1 6.500 10zm2 0h6V7.500a3 3 0 0 0-6 0z"/></svg>',
  swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.500" y="6.500" width="12" height="14" rx="3"/><path d="M8.500 3.500h8a4 4 0 0 1 4 4v9"/></svg>', move: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/></svg>',
  min: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M8 12h8"/></svg>' };
const n6still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const n6plain = h => h.replace(/ data-(a|k|x|c|i)="[^"]*"/g, "");   // a picture of a card: nothing in it can be tapped
function n6name(id, c) { c = c || n4c(); if (id.startsWith("m-")) return N4MUS[id.slice(2)]; if (id.startsWith("b-")) return (c.meas.find(m => "b-" + m.id === id) || {}).n || "Card";
  return { score: "Training score", work: "Workouts", ex: "Exercises", sets: "Sets", weighin: "Weigh-in", scale: "Scale weight", steps: "Steps", sleep: "Sleep", records: "PRs", next: "Next up", streak: "Streak", strength: "Strength", goal: "Goal weight" }[id] || "Card"; }
// the real cards as pictures. smp: with example numbers where he has none (only on the add screens)
function n6cards(ids, smp) {
  const out = {}, box = document.createElement("div"); lvSync(); N6IDS = ids; N6SMP = !!smp; try { box.innerHTML = n4layout(N4P.n4dash.h).replace("@WKCARD@", n4wkBody(true)); } finally { N6IDS = null; N6SMP = false; }
  box.querySelectorAll("[data-cid]").forEach(e => { const id = e.dataset.cid; if (smp) n6sample(id, e); out[id] = n6plain(e.outerHTML); }); return out;
}
function n6sample(id, e) {
  const big = e.querySelector(".n4-big"), m = n4wmap();
  if (id === "sets" && big && big.textContent === "0") { e.querySelector(".n4-dcb").innerHTML = '<span class="n4-cs">This week</span>' + n6n(62) + n6wk((d, i) => [0, 18, 16, 0, 17, 11, 0][i]); e.dataset.smp = 1; }
  if (id === "weighin" && Object.keys(m).length < 5) { e.querySelector(".n4-cal35").innerHTML = [...Array(35)].map((_, i) => '<i class="' + (i % 6 === 4 ? "" : i % 3 === 1 ? "n4-dn" : "n4-y") + '"></i>').join(""); e.dataset.smp = 1; }
  if (id === "scale" && Object.keys(m).length < 2) { const P = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [4 + i * 34.4, [150, 138, 142, 120, 108, 112, 90, 74, 70, 48][i]]); e.querySelector(".n4-scg").insertAdjacentHTML("afterbegin", '<path d="' + n4smooth(P) + '" fill="none" stroke="var(--c)" stroke-width="2.3" stroke-linecap="round"/>'); e.dataset.smp = 1; }
}
const n6homeCard = id => { const e = [...document.querySelectorAll("#main .n4-dg > [data-cid]")].find(x => x.dataset.cid === id); if (!e) return null; const k = e.cloneNode(true); k.style.visibility = ""; k.classList.remove("n4-press", "n6-new"); return n6plain(k.outerHTML); };

let E6 = null;                                     // Edit Home while it is open: { ids, el, drag, W }
function e6open() {
  if (E6) return true; const main = $("#main"), dg = $("#main .n4-dg"); if (!dg || PAGE) return false; closeSheet(); n6undoOff();
  const top = dg.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop, root = document.createElement("div"); root.id = "e6"; root.className = "n4";
  root.innerHTML = '<div class="e6-s"><div style="height:' + top + 'px"></div><div class="n4-dg e6-g"><div class="e6-slot"></div></div><button class="e6-rs" data-a="e6reset">Back to the standard cards</button></div>'
    + '<div class="e6-b"><button class="n4-circ" data-a="e6add" aria-label="Add a card">' + N6I.plus + "</button><b>Edit Home</b><button class=\"n4-circ e6-ok\" data-a=\"e6done\" aria-label=\"Done\">" + N6I.tick + "</button></div>";
  // the minus he puts his finger on is the one that counts, also when the cards are still sliding; a double tap never takes the next card
  let dn = null, lt = null;
  root.addEventListener("touchstart", e => { if (E6) E6.tt = Date.now(); const x = e.touches.length === 1 && e.target.closest(".e6-x"), p = e.touches[0]; dn = x ? { id: x.dataset.id, x: p.clientX, y: p.clientY } : null;
    if (dn && lt && Date.now() - lt.t < 350 && Math.hypot(dn.x - lt.x, dn.y - lt.y) < 24) dn.id = null; }, { passive: true });
  root.addEventListener("touchend", e => { if (E6) E6.tt = Date.now(); const d = dn, p = e.changedTouches[0]; dn = null; if (!d) return; if (e.cancelable) e.preventDefault(); if (!d.id || Math.hypot(p.clientX - d.x, p.clientY - d.y) > 14) return; lt = { x: d.x, y: d.y, t: Date.now() }; ACT.e6rm({ dataset: { id: d.id } }); }, { passive: false });
  document.body.appendChild(root); E6 = { ids: n4c().dash.slice(), el: {}, drag: null, root, s: $(".e6-s", root), g: $(".e6-g", root), slot: $(".e6-slot", root), W: dg.clientWidth };
  e6fill(); E6.s.scrollTop = main.scrollTop; void root.offsetHeight; root.classList.add("on");
  setTimeout(() => ["c-chest", "c-waist", "d-front", "d-back"].forEach(n => { const i = new Image(); i.src = "r5/" + n + ".webp"; if (i.decode) i.decode().catch(() => {}); }), 500);   // the add screen's pictures are ready before he presses +
  return true;
}
// one box per card. Boxes never change place in the page, they only slide, so a finger on one is never lost
function e6fill() {
  const need = E6.ids.filter(id => !E6.el[id]), got = need.length ? n6cards(need) : {};
  Object.keys(E6.el).forEach(id => { if (!E6.ids.includes(id)) { const o = E6.el[id]; delete E6.el[id]; o.classList.add("bye"); setTimeout(() => o.remove(), 260); } });
  need.forEach(id => { const o = document.createElement("div"), fx = n6fix(id); o.className = "e6-c " + (fx ? "fx" : "mv") + (N6BIG[id] ? " wd" : ""); o.dataset.id = id;
    o.innerHTML = '<div class="e6-in" style="animation-delay:-' + (Math.random() * .3).toFixed(2) + 's">' + (n6homeCard(id) || got[id] || "") + (fx ? N6I.lock : '<button class="e6-x" data-a="e6rm" data-id="' + id + '" aria-label="Remove ' + esc(n6name(id)) + '"></button>') + "</div>";
    E6.g.appendChild(o); E6.el[id] = o; });
  e6place(need);
}
function e6place(now) {
  const L = n6pack(E6.ids, E6.W); E6.L = L; E6.g.style.height = L.H + "px";
  E6.ids.forEach(id => { const o = E6.el[id], p = L[id]; if (!o || !p) return; o.style.width = p.w + "px"; o.style.height = p.h + "px"; if (E6.drag && E6.drag.id === id) return;
    if (now && now.includes(id)) { o.style.transition = "none"; o.style.transform = "translate3d(" + p.x + "px," + p.y + "px,0)"; void o.offsetWidth; o.style.transition = ""; } else o.style.transform = "translate3d(" + p.x + "px," + p.y + "px,0)"; });
  if (E6.drag) { const p = L[E6.drag.id]; Object.assign(E6.slot.style, { width: p.w + "px", height: p.h + "px", transform: "translate3d(" + p.x + "px," + p.y + "px,0)" }); }
}
function e6save(more) { n4save(Object.assign({ dash: E6.ids.slice() }, more || {})); }
function e6grab(id, x, y) {
  const o = E6 && E6.el[id]; if (!o || n6fix(id) || E6.drag) return; const r = o.getBoundingClientRect(); n6undoOff();
  E6.drag = { id, dx: x - r.left, dy: y - r.top, x, y, from: E6.ids.join(), raf: 0 }; o.classList.add("on"); E6.slot.style.transition = "none"; e6place(); void E6.slot.offsetWidth; E6.slot.style.transition = ""; E6.root.classList.add("drag"); haptic(); e6tick();
}
function e6tick() {
  const D = E6 && E6.drag; if (!D) return; const s = E6.s, o = E6.el[D.id], vh = s.clientHeight, sr = s.getBoundingClientRect(), t0 = sr.top + 128, b0 = sr.top + vh - 96;   // near the top or the bottom the page rolls along
  const v = D.y < t0 ? -Math.min(1, (t0 - D.y) / 90) : D.y > b0 ? Math.min(1, (D.y - b0) / 80) : 0; if (v) s.scrollTop += v * 13;
  const g = E6.g.getBoundingClientRect(), p = E6.L[D.id], X = D.x - g.left - D.dx, Y = D.y - g.top - D.dy; o.style.transform = "translate3d(" + X + "px," + Y + "px,0)";
  // the spot whose middle is nearest to the middle of the card in his hand
  const cx = X + p.w / 2, cy = Y + p.h / 2, far = q => Math.hypot(q.x + q.w / 2 - cx, q.y + q.h / 2 - cy), rest = E6.ids.filter(q => q !== D.id), at = E6.ids.indexOf(D.id); let best = at, bd = far(p) - 14;
  for (let i = N4FIX.length; i <= rest.length; i++) { if (i === at) continue; const q = n6pack(rest.slice(0, i).concat(D.id, rest.slice(i)), E6.W)[D.id], d = far(q); if (d < bd - .5) { bd = d; best = i; } }
  if (best !== at) { E6.ids = rest.slice(0, best).concat(D.id, rest.slice(best)); e6place(); if (navigator.vibrate) navigator.vibrate(4); }
  D.raf = requestAnimationFrame(e6tick);
}
function e6drop() {
  const D = E6 && E6.drag; if (!D) return; cancelAnimationFrame(D.raf); E6.drag = null; const o = E6.el[D.id]; o.classList.remove("on"); o.classList.add("land"); setTimeout(() => o.classList.remove("land"), 380);
  E6.root.classList.remove("drag"); e6place(); if (E6.ids.join() !== D.from) e6save(); haptic();
}
ACT.n4edit = () => { if (N4PS) n4psClose(); N4PSRET = null; if (PAGE || TAB !== "dashboard") { PAGE = null; STACK = []; TAB = "dashboard"; render(); setTimeout(e6open, 330); } else e6open(); haptic(); };
ACT.e6done = () => { if (!E6) return; e6drop(); const R = E6.root, y = E6.s.scrollTop; E6 = null; n6undoOff(); haptic(); render(); $("#main").scrollTop = y; R.classList.remove("on"); R.classList.add("out"); setTimeout(() => R.remove(), 300); };
ACT.e6add = () => { if (!E6 || E6.drag) return; haptic(); n6add(); };
ACT.e6rm = el => { if (!E6 || E6.drag || el.nodeType && Date.now() - (E6.tt || 0) < 900) return; const id = el.dataset.id;   // a finger is handled in e6open, this click is only for a mouse
  if (!E6.ids.includes(id)) return; haptic(); n6undoOn(id); E6.ids = E6.ids.filter(x => x !== id); e6save(n6mus(id, false)); e6fill(); };
ACT.e6reset = () => { if (!E6 || E6.drag) return; haptic(); n6undoOn(null, "Standard cards are back"); E6.ids = N4DASH0.slice(); e6save(); e6fill(); };
const n6mus = (id, on) => { if (!id.startsWith("m-")) return {}; const k = id.slice(2), m = n4c().mus.filter(x => x !== k); return { mus: on ? m.concat(k) : m }; };   // Settings, Muscles, follows the cards

// ----- a removed card comes back with one tap for 5 seconds -----
let N6U = null;
function n6undoOn(id, txt) {
  const c = n4c(), live = N6U && !txt && !N6U.txt; if (!live) { n6undoOff(true); N6U = { dash: c.dash.slice(), mus: c.mus.slice(), n: 0, txt }; } clearTimeout(N6U.t); N6U.n++;
  let p = $("#n6u"); if (!p) { p = document.createElement("div"); p.id = "n6u"; document.body.appendChild(p); }
  p.innerHTML = "<span>" + esc(txt || (N6U.n > 1 ? N6U.n + " cards removed" : n6name(id) + " removed")) + '</span><button data-a="n6undo">Undo</button>'; void p.offsetWidth; p.classList.add("on"); N6U.t = setTimeout(n6undoOff, 5000);
}
function n6undoOff(now) { if (N6U) clearTimeout(N6U.t); N6U = null; const p = $("#n6u"); if (!p) return; if (now === true) { p.remove(); return; } p.classList.remove("on"); setTimeout(() => { if (!N6U && p.isConnected) p.remove(); }, 300); }
ACT.n6undo = () => { const u = N6U; if (!u) return; n6undoOff(); haptic(); if (E6) { E6.ids = n4dash(u.dash, n4c().meas); e6save({ mus: u.mus }); e6fill(); } else n6flip(() => n4save({ dash: u.dash, mus: u.mus })); };
// change Home without edit mode: the cards slide to their new places
function n6flip(f) {
  const R = {}, all = () => [...document.querySelectorAll("#main .n4-dg > [data-cid]")]; all().forEach(e => { R[e.dataset.cid] = e.getBoundingClientRect(); });
  f(); render(); if (n6still()) return; all().forEach(e => { const a = R[e.dataset.cid], b = e.getBoundingClientRect(); if (!e.animate) return;
    if (!a) e.animate([{ transform: "scale(.86)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 360, easing: "cubic-bezier(.32,.72,0,1)" });
    else if (Math.abs(a.left - b.left) + Math.abs(a.top - b.top) > 1) e.animate([{ transform: "translate(" + (a.left - b.left) + "px," + (a.top - b.top) + "px)" }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.32,.72,0,1)" }); });
}

// ----- press and hold a card: it lifts, the rest goes dark, and a small menu opens under it -----
let H6 = null;                                     // { id, card, root, live, x, y }: live = the finger that opened it is still down
function e6hold(card, x, y) {
  const id = card.dataset.cid, fx = n6fix(id), r = card.getBoundingClientRect(), vh = innerHeight, W = Math.min(innerWidth, 600), L0 = (innerWidth - W) / 2, mw = 236, n = fx ? 1 : 3, mh = n * 48 + 14 + (fx ? 26 : 0);
  haptic(); if (navigator.vibrate) navigator.vibrate(12); n6undoOff();
  const grow = N6BIG[id] ? 1.03 : 1.07, gy = r.height * (grow - 1) / 2, dy = Math.min(0, vh - 24 - mh - 14 - gy - r.bottom), right = !N6BIG[id] && r.left + r.width / 2 > innerWidth / 2;
  const mi = (a, ic, t, red) => '<button data-a="' + a + '"' + (red ? ' class="red"' : "") + ">" + ic + "<span>" + t + "</span></button>", root = document.createElement("div"); root.id = "e6h";
  root.innerHTML = '<div class="e6-dm" data-a="e6hx"></div><div class="n4 n4-shc e6-hc" style="left:' + r.left + "px;top:" + r.top + "px;width:" + r.width + "px;height:" + r.height + "px;--dy:" + dy + "px;--g:" + grow + '"><div class="n4-dg" style="display:block">' + n6homeCard(id) + "</div></div>"
    + '<div class="e6-mn" style="left:' + Math.max(L0 + 14, Math.min(L0 + W - mw - 14, right ? r.right - mw + 5 : r.left - 5)) + "px;top:" + (r.bottom + dy + gy + 12) + "px;width:" + mw + "px;transform-origin:" + (right ? "82%" : "18%") + ' 0">'
    + (fx ? mi("e6hm", N6I.move, "Edit Home") + "<p>This card always stays on top.</p>" : mi("e6hc", N6I.swap, "Change this card") + mi("e6hm", N6I.move, "Move") + mi("e6hr", N6I.min, "Remove", 1)) + "</div>";
  document.body.appendChild(root); card.style.visibility = "hidden"; H6 = { id, card, root, live: true, x, y }; void root.offsetHeight; root.classList.add("on");
}
function e6hEnd(then, fast) { const h = H6; if (!h) { if (then) then(); return; } H6 = null; h.root.classList.remove("on"); const end = () => { h.card.style.visibility = ""; h.root.remove(); }; if (fast) { end(); if (then) then(); } else setTimeout(() => { end(); if (then) then(); }, 230); }
ACT.e6hx = () => e6hEnd();
ACT.e6hm = () => { haptic(); e6hEnd(e6open, true); };
ACT.e6hc = () => { const id = H6 && H6.id; if (!id) return; haptic(); e6hEnd(() => n6add(id)); };
ACT.e6hr = () => { const id = H6 && H6.id; if (!id) return; haptic(); e6hEnd(() => { n6undoOn(id); n6flip(() => n4save(Object.assign({ dash: n4c().dash.filter(x => x !== id) }, n6mus(id, false)))); }, true); };

// ----- one finger for all of it: hold on Home, short hold then drag in Edit Home -----
(function e6touch() {
  let t = null, x0 = 0, y0 = 0, el = null, eat = 0, last = 0;
  const off = () => { clearTimeout(t); t = null; if (el) el.classList.remove("n4-press"); el = null; };
  const down = (T, x, y) => {
    off(); if (!T.closest) return; x0 = x; y0 = y;
    if (E6) { const c = T.closest("#e6 .e6-c.mv"); if (!c || T.closest(".e6-x") || E6.drag) return; t = setTimeout(() => { t = null; e6grab(c.dataset.id, x, y); }, 150); return; }
    const c = T.closest("#main .n4-dg > [data-cid]"); if (!c || H6 || PAGE || SHEET || N4PS || $("#e6a") || $("#n4cal")) return;
    el = c; c.classList.add("n4-press"); t = setTimeout(() => { t = null; const k = el; off(); if (k && k.isConnected) e6hold(k, x, y); }, 480);
  };
  const move = (x, y, e) => {
    if (E6 && E6.drag) { E6.drag.x = x; E6.drag.y = y; if (e && e.cancelable) e.preventDefault(); return; }
    if (H6 && H6.live) { if (e && e.cancelable) e.preventDefault(); const h = H6; if (Math.hypot(x - h.x, y - h.y) > 14 && !n6fix(h.id)) { h.live = false; eat = Date.now(); e6hEnd(null, true); if (e6open()) e6grab(h.id, x, y); } return; }   // hold and pull: straight into moving
    if ((t || el) && Math.hypot(x - x0, y - y0) > 9) off();
  };
  const up = () => { off(); if (E6 && E6.drag) { eat = Date.now(); e6drop(); } if (H6 && H6.live) { H6.live = false; eat = Date.now(); } };
  document.addEventListener("touchstart", e => { last = Date.now(); if (e.touches.length > 1) { up(); return; } down(e.target, e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  document.addEventListener("touchmove", e => { last = Date.now(); move(e.touches[0].clientX, e.touches[0].clientY, e); }, { passive: false });
  ["touchend", "touchcancel"].forEach(k => document.addEventListener(k, () => { last = Date.now(); up(); }));
  document.addEventListener("mousedown", e => { if (e.button === 0 && Date.now() - last > 900) down(e.target, e.clientX, e.clientY); });
  document.addEventListener("mousemove", e => { if (Date.now() - last > 900) move(e.clientX, e.clientY, e); });
  document.addEventListener("mouseup", () => { if (Date.now() - last > 900) up(); });
  // letting go after a hold or a drag is not a tap
  document.addEventListener("click", e => { if (Date.now() - eat < 450 && e.target.closest && e.target.closest("#main,#e6 .e6-g,#e6h .e6-dm")) { e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener("contextmenu", e => { if (e.target.closest && e.target.closest("#main .n4-dg > [data-cid],#e6,#e6h")) e.preventDefault(); });
  // the app is closed or put away in the middle: the card in his hand lands where it is, so nothing is ever half done
  const away = () => { off(); if (E6 && E6.drag) e6drop(); if (H6) e6hEnd(null, true); }; document.addEventListener("visibilitychange", () => { if (document.hidden) away(); }); addEventListener("pagehide", away);
  addEventListener("resize", () => { if (!E6) return; const w = $("#main .n4-dg"); if (w && w.clientWidth) { E6.W = w.clientWidth; e6place(E6.ids); } });
})();
{ const _nd = lvNewDay; lvNewDay = function () { if (E6 || H6 || A6) return; return _nd.apply(this, arguments); }; }

// ---------- 5) Add a card ----------
// Six stacks by colour, then the card shown right where it will live, between his own cards. A muscle is picked on the body itself.
let A6 = null;                                     // { views, rep, fam, ids, i, cards, m, side, lift }
const N6F = [["train", "Training", "--c-score", () => ["next", "streak", "sets"], "next"], ["str", "Strength", "--c-pr", () => ["records", "strength"], "records"], ["wt", "Weight", "--c-weigh", () => ["weighin", "goal", "scale"], "weighin"],
  ["mus", "Muscles", "--c-scale", () => Object.keys(N4MUS).map(k => "m-" + k), "m-chest"], ["hl", "Health", "--c-steps", () => ["steps", "sleep"], "steps"], ["body", "Body size", "--c-scale", c => c.meas.map(m => "b-" + m.id), null]];
const n6famOf = id => id.startsWith("m-") ? "mus" : id.startsWith("b-") ? "body" : (N6F.find(f => /^(train|str|wt|hl)$/.test(f[0]) && f[3]().includes(id)) || N6F[0])[0];
const n6desc = (id, c) => id.startsWith("b-") ? "Your latest size, from the tape" : { next: "Your next workout, from your plan", streak: "Weeks with " + brainStreakNeed() + " workouts or more", sets: "Your sets this week, day by day", records: "Your newest best lift", strength: "Your best on one lift, last 30 days", weighin: "Log today, and see the last 5 weeks", goal: "How far it is to your goal", scale: "Your last 30 days as one line", steps: "Today and this week", sleep: "Last night and this week" }[id] || "";
function n6add(rep) {
  if (A6) return; const root = document.createElement("div"); root.id = "e6a"; root.innerHTML = '<div class="e6-dm" data-a="e6ax"></div><div class="n4 e6-p"><div class="e6-h"></div><div class="e6-v"></div></div>'; document.body.appendChild(root);
  A6 = { root, views: ["gal"], rep: rep || null, m: null, side: "front" }; if (rep) { const f = n6famOf(rep); A6.views = [f]; if (f === "mus") { A6.m = rep.slice(2); if (!N6HIT.front6[n6mi(A6.m)]) A6.side = "back"; } } a6draw(0); void root.offsetHeight; root.classList.add("on"); a6pull(root);
}
function a6close(then) { const a = A6; if (!a) return; A6 = null; a.root.classList.remove("on"); $(".e6-p", a.root).style.transform = ""; setTimeout(() => a.root.remove(), 420); if (then) setTimeout(then, 160); }
ACT.e6ax = () => { haptic(); a6close(); };
ACT.e6ab = () => { if (!A6 || A6.views.length < 2) return ACT.e6ax(); haptic(); A6.views.pop(); A6.m = null; a6draw(-1); };
ACT.e6af = el => { if (!A6) return; haptic(); A6.views.push(el.dataset.f); a6draw(1); };
function a6pull(root) {   // pull the top of the panel down to close it
  const p = $(".e6-p", root); let y0 = null, dy = 0;
  p.addEventListener("touchstart", e => { y0 = e.target.closest(".e6-h") ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
  p.addEventListener("touchmove", e => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); p.style.transition = "none"; p.style.transform = "translateY(" + dy + "px)"; }, { passive: true });
  const up = () => { if (y0 == null) return; y0 = null; p.style.transition = ""; if (dy > 120) a6close(); else p.style.transform = ""; }; p.addEventListener("touchend", up); p.addEventListener("touchcancel", up);
}
function a6draw(dir) {
  const v = A6.views[A6.views.length - 1], h = $(".e6-h", A6.root), b = $(".e6-v", A6.root), F = N6F.find(f => f[0] === v), up = A6.views.length > 1;
  h.innerHTML = '<button class="n4-circ" data-a="' + (up ? "e6ab" : "e6ax") + '" aria-label="' + (up ? "Back" : "Close") + '">' + (up ? N4BACK : N4X) + "</button><b>" + (v === "gal" ? "Add a card" : v === "mus" ? "Tap a muscle" : A6.rep ? "Change this card" : F[1]) + "</b>";
  b.innerHTML = '<div class="e6-w e6-' + (v === "gal" ? "gal" : v === "mus" ? "mu" : "fam") + '"></div>'; const w = b.firstChild; b.scrollTop = 0;
  if (v === "gal") a6gal(w); else if (v === "mus") a6mus(w); else a6fam(w, F);
  if (dir && w.animate && !n6still()) w.animate([{ transform: "translateX(" + dir * 70 + "px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 360, easing: "cubic-bezier(.32,.72,0,1)" });
}
function a6gal(w) {
  const c = n4c(), dash = E6 ? E6.ids : c.dash, F = N6F.map(f => { const ids = f[3](c); return { f, ids, top: f[4] && ids.includes(f[4]) ? f[4] : ids[0], left: ids.filter(x => !dash.includes(x)).length }; }).filter(x => x.ids.length), P = n6cards(F.map(x => x.top), true);
  w.innerHTML = F.map(x => '<button class="e6-st" data-a="e6af" data-f="' + x.f[0] + '"><span class="e6-pl"><i></i><i></i><span class="n4-dg">' + P[x.top] + '</span></span><b><em style="background:var(' + x.f[2] + ')"></em>' + x.f[1] + "</b><small>" + (x.f[0] === "mus" ? x.ids.length + " muscles" : x.left ? x.left + (x.left === 1 ? " card to add" : " cards to add") : "All on your Home") + "</small></button>").join("")
    + "<p>Training score, Workouts and Exercises always stay on top.</p>";
}
// ----- one family: swipe through its cards, each in the place it will get -----
function a6fam(w, F) {
  const c = n4c(), dash = E6 ? E6.ids : c.dash, ids = F[3](c), i0 = A6.rep ? ids.indexOf(A6.rep) : ids.findIndex(x => !dash.includes(x)); Object.assign(A6, { fam: F, ids, i: Math.max(0, i0), cards: n6cards(ids, true), key: "", lift: null });
  w.innerHTML = '<div class="e6-ar"><div class="e6-bg"></div><div class="e6-sw"></div></div><div class="e6-tx"></div><div class="e6-ds">' + (ids.length > 1 ? ids.map(() => "<i></i>").join("") : "") + '</div><div class="e6-lf' + (F[0] === "str" ? " str" : "") + '"></div><button class="e6-go" data-a="e6put"></button>';
  a6strip(w); const sw = $(".e6-sw", w); sw.scrollLeft = A6.i * sw.clientWidth; a6sync();
  sw.addEventListener("scroll", () => { if (!A6) return; const i = Math.max(0, Math.min(ids.length - 1, Math.round(sw.scrollLeft / Math.max(1, sw.clientWidth)))); if (i !== A6.i) { A6.i = i; a6sync(); if (navigator.vibrate) navigator.vibrate(3); } }, { passive: true });
}
function a6list(id) { const dash = E6 ? E6.ids : n4c().dash; return dash.includes(id) ? dash : A6.rep && dash.includes(A6.rep) ? dash.map(x => x === A6.rep ? id : x) : dash.concat(id); }
const a6top = (P, id, H) => { const p = P[id], t = (H - p.h) / 2, hole = H - (t + P.H - p.y) - 34; return t + (p.h < H - 60 ? Math.max(0, Math.min(hole, t - 24)) : 0); };   // the last card sits low, with his cards above it, not over a hole
function a6strip(w) {
  const ar = $(".e6-ar", w), W = Math.min(ar.clientWidth, 600) - 40, H = ar.clientHeight; A6.W = W;
  $(".e6-sw", w).innerHTML = A6.ids.map(id => { const P = n6pack(a6list(id), W), p = P[id]; return '<div class="e6-pg"><div class="e6-pc n4-dg" style="left:calc(50% - ' + (W / 2 - p.x) + "px);top:" + a6top(P, id, H) + "px;width:" + p.w + "px;height:" + p.h + 'px">' + A6.cards[id] + "</div></div>"; }).join("");
}
function a6sync() {
  const w = $(".e6-fam", A6.root); if (!w) return; const c = n4c(), id = A6.ids[A6.i], L = a6list(id), P = n6pack(L, A6.W), p = P[id], key = p.x + ":" + p.y + ":" + p.h + (L === (E6 ? E6.ids : c.dash) ? id : ""), H = $(".e6-ar", w).clientHeight, dash = E6 ? E6.ids : c.dash, sty = getComputedStyle(A6.root.querySelector(".e6-p"));
  if (key !== A6.key) { A6.key = key; const bg = $(".e6-bg", w), dy = a6top(P, id, H) - p.y; if (!A6.nb) A6.nb = Object.assign({}, n6cards(dash)); dash.forEach(x => { const q = n6homeCard(x); if (q) A6.nb[x] = q; });
    bg.innerHTML = '<div class="n4-dg" style="transform:translateY(' + dy + 'px)">' + L.filter(x => x !== id && P[x].y + P[x].h + dy > -10 && P[x].y + dy < H + 10).map(x => '<div style="left:calc(50% - ' + (A6.W / 2 - P[x].x) + "px);top:" + P[x].y + "px;width:" + P[x].w + "px;height:" + P[x].h + 'px">' + (A6.nb[x] || "") + "</div>").join("") + "</div>";
    if (bg.animate && !n6still()) bg.animate([{ opacity: .2 }, { opacity: 1 }], { duration: 260 }); }
  const cur0 = A6.lift || n6lift(c), card = $$(".e6-pc", w)[A6.i], col = getComputedStyle(card.firstElementChild).getPropertyValue("--c") || sty.getPropertyValue("--c-score"), on = dash.includes(id) && !(id === "strength" && A6.lift && A6.lift !== n6lift(c)), smp = card.querySelector("[data-smp]") || id === "records" && !n4recs().length || id === "strength" && !cur0 || id === "goal" && (!Object.keys(n4wmap()).length || !+c.body.wg) || id === "streak" && !w5data().streak || (id === "steps" || id === "sleep") && !/No |once/.test(card.textContent) && !(id === "steps" ? Object.keys(N4DAY).some(d => N4DAY[d].st > 0) : n4sleep(N4TODAY) > 0) || id.startsWith("b-") && !+(c.meas.find(m => "b-" + m.id === id) || {}).v;
  w.style.setProperty("--c", col); $$(".e6-ds i", w).forEach((d, i) => d.classList.toggle("on", i === A6.i)); $$(".e6-pc", w).forEach((d, i) => d.classList.toggle("on", i === A6.i));
  $(".e6-tx", w).innerHTML = "<b>" + esc(n6name(id, c)) + "</b><span>" + n6desc(id, c) + "</span>" + (smp ? "<em>" + ({ steps: "Example numbers. NitFit can't read your steps yet.", sleep: "Example numbers. It fills in once your Fitbit is linked in Settings." }[id] || "Example numbers. Yours show up after you log.") + "</em>" : "");
  const lf = $(".e6-lf", w), cur = A6.lift || n6lift(c); lf.innerHTML = id === "strength" ? n6lifts().slice(0, 8).map(x => '<button data-a="e6lift" data-id="' + esc(x) + '"' + (x === cur ? ' class="on"' : "") + ">" + esc(lvExName(x)) + "</button>").join("") : "";
  const b = $(".e6-go", w); b.disabled = on; b.textContent = on ? "On your Home" : dash.includes(id) ? "Save" : A6.rep ? "Change to this" : "Put it here";
}
ACT.e6lift = el => { if (!A6) return; A6.lift = el.dataset.id; haptic(); const c = n4c(), w = $(".e6-fam", A6.root), x = $(".e6-lf", w).scrollLeft; N6SMP = true; const h = n6plain(N6CARD.strength(Object.assign(c, { lift: A6.lift }))); N6SMP = false; A6.cards.strength = h; $$(".e6-pc", w)[A6.i].innerHTML = h; a6sync(); $(".e6-lf", w).scrollLeft = x; };
ACT.e6put = el => {
  if (!A6 || el.disabled) return; const v = A6.views[A6.views.length - 1], id = v === "mus" ? "m-" + A6.m : A6.ids[A6.i], c = n4c(), dash = (E6 ? E6.ids : c.dash).slice(), rep = A6.rep, at = dash.indexOf(rep), more = n6mus(id, true); if (v === "mus" && !A6.m) return;
  if (!dash.includes(id)) { if (rep && at >= 0) { dash.splice(at, 1, id); if (rep.startsWith("m-") && more.mus) more.mus = more.mus.filter(x => x !== rep.slice(2)); else if (rep.startsWith("m-")) Object.assign(more, n6mus(rep, false)); } else dash.push(id); }
  if (id === "strength" && A6.lift) more.lift = A6.lift; haptic(); n6undoOff();
  a6close(() => { if (E6) { E6.ids = dash; if (id === "strength" && E6.el[id]) { E6.el[id].remove(); delete E6.el[id]; } n4save(Object.assign({ dash }, more)); if (id === "strength") { const h = $('#main [data-cid="strength"]'); if (h) h.remove(); } e6fill(); n6show(id); } else { n6flip(() => n4save(Object.assign({ dash }, more))); n6show(id); } });
};
// the page rolls to the card and it lights up once
function n6show(id) {
  const s = E6 ? E6.s : $("#main"), e = E6 ? E6.el[id] : $('#main [data-cid="' + id + '"]'); if (!e) return; const p = E6 ? E6.L[id] : null, g = (E6 ? E6.g : $("#main .n4-dg")).getBoundingClientRect().top - s.getBoundingClientRect().top + s.scrollTop, y = p ? g + p.y : e.getBoundingClientRect().top - s.getBoundingClientRect().top + s.scrollTop, h = p ? p.h : e.offsetHeight;
  s.scrollTo({ top: Math.max(0, y - (s.clientHeight - h) / 2), behavior: n6still() ? "auto" : "smooth" }); const k = E6 ? e.querySelector(".n4-card") : e; k.classList.remove("n6-new"); void k.offsetWidth; k.classList.add("n6-new"); setTimeout(() => k.classList.remove("n6-new"), 1700);
}
// ----- the body: tap the muscle you want -----
const n6mi = k => N6HIT.k.indexOf(k);
["front", "back"].forEach(v => { const R = N6HIT[v].split("/").map(r => r.replace(/([a-z.])(\d+)/g, (_, q, n) => q.repeat(+n))); N6HIT[v] = R; N6HIT[v + "6"] = N6HIT.k.map((_, i) => R.some(r => r.includes(String.fromCharCode(97 + i)))); });
function n6hit(v, x, y) {   // x and y from 0 to 1 on the picture; a near miss counts, a finger is not a needle
  const R = N6HIT[v], gx = x * 75, gy = y * 154; let b = null, bd = 4.2;
  for (let j = Math.max(0, Math.floor(gy - 5)); j <= Math.min(153, gy + 5); j++) for (let i = Math.max(0, Math.floor(gx - 5)); i <= Math.min(74, gx + 5); i++) { const q = R[j][i]; if (q === ".") continue; const d = Math.hypot(i + .5 - gx, j + .5 - gy); if (d < bd) { bd = d; b = q; } }
  return b ? N6HIT.k[b.charCodeAt(0) - 97] : null;
}
function a6mus(w) {
  w.innerHTML = '<div class="e6-sg"><i></i><button data-a="e6side" data-v="front">Front</button><button data-a="e6side" data-v="back">Back</button></div><div class="e6-bw"><div class="e6-bo"><img class="d" alt=""><div class="l"></div></div></div><div class="e6-mc"></div><button class="e6-go" data-a="e6put"></button>';
  $(".e6-bo", w).addEventListener("click", e => { if (!A6) return; const r = e.currentTarget.getBoundingClientRect(), k = n6hit(A6.side, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); if (!k) return; A6.m = k; haptic(); a6msync(true); }); a6msync();
}
ACT.e6side = el => { if (!A6 || A6.side === el.dataset.v) return; A6.side = el.dataset.v; if (A6.m && !N6HIT[A6.side + "6"][n6mi(A6.m)]) A6.m = null; haptic(); a6msync(); };
function a6msync(pop) {
  const w = $(".e6-mu", A6.root); if (!w) return; const v = A6.side, k = A6.m, c = n4c(), dash = E6 ? E6.ids : c.dash, l = $(".e6-bo .l", w), d = $(".e6-bo .d", w), n = k ? n4musWk(k) : 0, on = k && dash.includes("m-" + k);
  $(".e6-sg i", w).style.transform = "translateX(" + (v === "back" ? 100 : 0) + "%)"; $$(".e6-sg button", w).forEach(b => b.classList.toggle("on", b.dataset.v === v)); if (d.getAttribute("src") !== "r5/d-" + v + ".webp") d.src = "r5/d-" + v + ".webp";
  l.style.opacity = k ? 1 : 0; if (k) { const m = "url(r5/k-" + v + "-" + k + ".png)"; l.style.backgroundImage = "url(r5/b-" + v + ".webp)"; l.style.webkitMaskImage = m; l.style.maskImage = m; if (pop && l.animate && !n6still()) l.animate([{ opacity: 0, filter: "brightness(1.7)" }, { opacity: 1, filter: "none" }], { duration: 320, easing: "ease-out" }); }
  $(".e6-mc", w).innerHTML = k ? "<div><b>" + N4MUS[k] + "</b><span>" + (n ? "Sets this week" : "No sets this week yet") + "</span></div>" + (n ? "<strong>" + n4fmt(n) + "</strong>" : "") : "<div><b>Pick a muscle</b><span>Its card counts your sets this week</span></div>";
  const b = $(".e6-go", w); b.disabled = !k || on; b.textContent = !k ? "Tap a muscle on the body" : on ? "On your Home" : (A6.rep ? "Change to " : "Add ") + N4MUS[k];
}
