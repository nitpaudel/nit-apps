// =====================================================================================
// dash6.js (15.43, Nit, 24 Dec 2026): the final dashboard, from the dashboard book.
// 1) the new cards  2) every page keeps the colour of the card it was opened from  3) Steps and Sleep pages
// Press and hold, edit mode and Add a Card live in home/edit.js. Sizes and colours live in tools/home-builder/dash4.src.css.
// Fixed and movable cards, and reading an old layout: n4dash() in home/dash4p.js.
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
// one lift's heaviest set, workout by workout: the same numbers as Strength on the Progress tab
const n6lifts = () => { const L = w5data().lifts || {}; return Object.keys(L).filter(id => L[id].length > 1).sort((a, b) => ((getEx(b) || {}).kind === "c") - ((getEx(a) || {}).kind === "c") || L[b].length - L[a].length); };   // the big lifts first
function n6lift(c) { const all = n6lifts(); return c.lift && all.includes(c.lift) ? c.lift : all[0] || null; }
const n6half = v => (Math.round(v * 2) / 2).toString();
let N6LG = 0;
function n6line(V) {
  const gid = "n6lg" + N6LG++;
  const lo = Math.min(...V), hi = Math.max(...V), d = Math.max(hi - lo, hi * .04, 1), P = V.map((v, i) => [2 + i * 134 / (V.length - 1), hi - lo < 1e-6 ? 30 : 52 - (v - lo) / d * 44]), p = n4smooth(P);
  return '<svg class="n6-ln" viewBox="0 0 138 64" preserveAspectRatio="none"><defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c)" stop-opacity=".26"/><stop offset="1" stop-color="var(--c)" stop-opacity="0"/></linearGradient></defs><path d="' + p + ' L136 64 L2 64 Z" fill="url(#' + gid + ')"/><path d="' + p + '" fill="none" stroke="var(--c)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>';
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
    const P = [DAYS[q.dk].name].concat(DAYS[q.dk].full ? DAYS[q.dk].full.split(" + ").map(x => x.replace(/ [ABC]$/, "")) : []), it = planFor(q.dk), sets = it.reduce((a, x) => a + (x.n || x.sets || 0), 0), pic = { c: "chest", b: "lats", l: "quads" }[LV_KIND(q.dk)] || "chest";
    return n6C(k, 'data-a="n6next"', "Next up", q.when, n6n(esc(P[0])) + (P.length > 1 ? '<span class="n6-nx">' + esc(P.slice(1).join(", ")) + "</span>" : ""),
      '<img class="n4-bodyc n6-nb" src="r6/c-' + pic + '.webp" alt=""><span class="n6-ft">' + lvPl(it.length, "exercise") + "<br>" + lvPl(sets, "set") + "</span>");
  },
  streak() {
    const w = w5data(), need = brainStreakNeed(), W = (w.weeks || []).slice(-12), n = w.streak, box = [...Array(12 - W.length)].map(() => "").concat(W.map((x, i) => x.n >= need ? "y" : i === W.length - 1 ? "t" : ""));
    const L = !n && N6SMP ? ["", "", "", "y", "y", "y", "y", "y", "y", "y", "y", "t"] : box;
    return n6C("n4-k-work", 'data-a="n6streak"', "Streak", "Full weeks in a row", n6n(!n && N6SMP ? 8 : n), '<div class="n6-bx">' + L.map(x => '<i class="' + (x ? "n6-" + x : "") + '"></i>').join("") + "</div>");
  },
  strength(c) {
    const id = n6lift(c), k = "n4-k-rec"; if (!id) return N6SMP ? n6C(k, "", "Strength", "Back squat", n6n("92", "kg"), n6line([80, 81, 84, 84, 87, 86, 90, 92])) : n6C(k, n6go("n4workouts"), "Strength", "Heaviest set", n6no("Do a lift twice and its line starts here"));
    const H = iwDays(histFor(id)).filter(x => x.d <= N4TODAY && x.sets.length), bw = iwNoKg(getEx(id), H), all = H.map(x => ({ d: x.d, e: Math.max(...x.sets.map(z => bw ? z.reps || 0 : z.kg || 0)) })), L = all.slice(-10), nm = lvExName(id);
    const R30 = all.filter(x => x.d > n4add(N4TODAY, -30)), top = Math.max(...(R30.length ? R30 : L.slice(-1)).map(x => x.e));   // the best of 30 days, the same number its page opens on
    return n6C(k, 'data-a="n4exd" data-k="p" data-i="' + esc(id) + '" data-x="' + esc(nm) + '"', "Strength", esc(nm), bw ? n6n(Math.round(top), "reps") : n6n(n4fmt(top), "kg"), n6line(L.map(x => x.e)));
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
ACT.n6next = () => { const q = n6next(); if (q) openPage({ kind: "preview", dayKey: q.dk, tone: "l" }); };
// Weigh-in: its card is drawn in home/sun.js

// ---------- 2) a page keeps the colour of the card you came from, through every level (chapter 04 of the book) ----------
// A tone is one letter on PAGE: w orange (Training score), l orange too (Workouts), s violet, x aqua, m muscles and k Scale weight (the same rose), p champagne, b peach (Weigh-in). A card tapped inside a page is a new door.
const N6T = { w: ["#FF5A00", "#FF5A00", "#451D0A"], l: ["#FF5A00", "#FF5A00", "#451D0A"], s: ["#A98BFF", "#8F6BFF", "#2C2446"], x: ["#35D0E6", "#1FB9D0", "#0F3A41"], m: ["#FF6482", "#F4456A", "#4A1D28"], k: ["#FF6482", "#F4456A", "#4A1D28"], p: ["#E6C594", "#D2AC72", "#3F3525"], b: ["#C9CED9", "#9BA3B3", "#2B2E36"] };
Object.assign(IWFROM, N6T); IWTEAL.splice(0, 3, ...N6T.x);
function n6tone(P) {
  if (!P) return null; if (P.tone) return P.tone; const k = String(P.kind || "");
  if (k === "n4sets") return "s"; if (k === "n4ex") return "x"; if (k === "n4workouts") return "l"; if (k === "n4score") return "w"; if (k === "n4mon") return P.w ? "l" : "s";
  if (/^n4(m_|lats|sdelts)/.test(k)) return "m"; if (/^n4(scale|wgrp)/.test(k)) return "k"; if (k === "n4weighin") return "b";
  const m = /^n4h_.+__([wlsxmkpb])$/.exec(k); return m ? m[1] : null;
}
let N6FROM = null;                                 // a row on the Profile sheet says which colour its page gets
{ const _hx = iwHxFrom; iwHxFrom = function (el) { return n6tone(PAGE) || N6FROM || _hx.apply(this, arguments); }; }
{ const _op = openPage; openPage = function (p) {
  if (p && !p.tone && /^(wlog|preview|n4mon|n4wgrp|n4weighin|n4scale|n4body)$/.test(p.kind)) { const t = PAGE ? n6tone(PAGE) : N6FROM; if (t && (p.kind !== "n4weighin" || t === "k") && (p.kind !== "n4scale" || t === "b")) p.tone = t; }
  N6FROM = null; return _op.apply(this, arguments); }; }
["n4psRec", "n4psSes"].forEach((a, i) => { const _a = ACT[a]; ACT[a] = function () { N6FROM = i ? "l" : "p"; try { return _a.apply(this, arguments); } finally { N6FROM = null; } }; });
const n6dye = (h, P) => { const t = P && N6T[P.tone]; return t ? h.replace(/--d1:[^;"]+;--d2:[^;"]+/, "--d1:" + t[0] + ";--d2:" + t[1]).replace(/--d3:[^;"]+/, "--d3:" + t[2]) : h; };
{ const _wl = vWLog; vWLog = function () { return n6dye(_wl.apply(this, arguments), PAGE); }; }
{ const _pv = vPreview; vPreview = function () { return n6dye(_pv.apply(this, arguments), PAGE); }; }
// Scale weight opens a day in Weigh-in, its + the ruler and its calendar: all stay red
const n6red = () => { const k = (PAGE || {}).kind; return n6tone(PAGE) === "k" && /^n4(scale|wgrp|weighin)$/.test(k); };
const n6redden = h => n6red() ? h.replace(/class="([^"]*n4-k-weigh[^"]*)"/g, 'class="$1" style="--c:var(--c-scale)"') : h;
{ const _vp = vPage4; vPage4 = function (k) { const h = _vp.apply(this, arguments); return k === "n4weighin" ? n6redden(h) : k === "n4body" && (PAGE || {}).tone === "m" ? h.replace('class="n4 n4-spg"', 'class="n4 n4-spg" style="--c-nav:var(--c-body)"')
  : /^n4(scale|wgrp)$/.test(k) && (PAGE || {}).tone === "b" ? h.replace(/class="([^"]*n4-k-scale[^"]*)"/g, 'class="$1" style="--c:var(--c-weigh)"') : h; }; }   // Scale weight opened inside Weigh-in stays peach
{ const _wc = n4wcalHTML; n4wcalHTML = function () { return n6redden(_wc.apply(this, arguments)); }; }
{ const _os = openSheet; openSheet = function (t, s, html, o) { return _os.call(this, t, s, typeof html === "string" && PAGE && (n6red() || PAGE.tone === "m") ? n6redden(html).replace('class="n4 n4-shc"', 'class="n4 n4-shc" style="--c-nav:var(--c-' + (n6red() ? "scale" : "body") + ')"') : html, o); }; }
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
    const mo = B.month;
    R["W" + sfx] = mk(B.week.map(d => d > T ? 0 : of(d)), .7, [...Array(8)].map((_, i) => i / 7), B.week.map((d, i) => ({ x: i / 7, t: LV_SAB[n4dt(d).getDay()], on: d === T })), B.week.map(n), B.week);
    R["M" + sfx] = mk(mo.map(of), .66, n4five(mo).vl, n4five(mo).xl, mo.map(n), mo);
    const G = B.six; R["6M" + sfx] = Object.assign(mk(G.g.map(mean), .66, G.vl, G.xl, G.g.map(q => "Week of " + n4dt(q[0]).getDate() + " " + LV_MAB[n4dt(q[0]).getMonth()]), G.g.flat()), { xs: G.xs });
    if (!mon) { const all = Object.keys(N4DAY), md = m => all.filter(d => d.slice(0, 7) === m); R.Y = mk(B.yr.map(m => mean(md(m))), .62, [...Array(13)].map((_, i) => i / 12), B.yr.map((m, i) => ({ x: i / 12, t: N4MON[i][0] })), B.yr.map((m, i) => N4MON[i].slice(0, 3) + " " + m.slice(0, 4)), B.yr.flatMap(md)); }
  });
  P.i.ranges = R; P.i.below = { all: has ? "" : '<div class="n6-hw"><b>' + what + "</b><p>" + how + "</p></div>" };
}
{ const _vp = vPage4; vPage4 = function (k) {
  if (k === "n4steps") n6page(k, d => (N4DAY[d] || {}).st || 0, v => n4n(Math.round(v)), "No steps yet", "NitFit can't read your steps yet. When that link is built, every day fills in here by itself.");
  if (k === "n4sleep") n6page(k, n4sleep, v => { const m = Math.round(v * 60); return Math.floor(m / 60) + "h " + m % 60 + "m"; }, "No sleep yet", "Link your Fitbit in Settings, under More apps to connect. After that every night fills in here by itself.");
  return _vp.apply(this, arguments); }; }
if (typeof LV_TITLE !== "undefined") { const _hd = n4head; n4head = function () { return _hd.apply(this, arguments).replace(/(\d+)h (\d+)m/, "$1<small>h</small> $2<small>m</small>"); }; }
// Weigh-in: home/sun.js. Press and hold, edit mode, the Edit sheet and Add a Card: home/edit.js (15.48).
