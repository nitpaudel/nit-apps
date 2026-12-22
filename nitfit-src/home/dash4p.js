// ===== 14.8: Profile, Settings, Customize Dashboard, Body details (Nit, 14 Dec 2026) =====
// Profile: a sheet from the round picture on the Dashboard, opens to about 80% (drag up for full).
// Settings, Customize Dashboard and Body details are pages. Everything you change is saved with the
// rest of your data (settings.upserted, key "n4"), so backups carry it too. Numbers are sample data.

const N4DASH0 = ["score", "sets", "ex", "weigh", "h-ins", "work", "weighin", "m-lats", "m-sidedelts", "scale"];   // 14.9: no "Body metrics" heading on the Dashboard
// muscles you can track with a "sets in the last 7 days" card
const N4MUS = { lats: "Lats", sidedelts: "Side Delts", chest: "Chest", biceps: "Biceps", triceps: "Triceps", frontdelts: "Front Delts", reardelts: "Rear Delts",
  upperback: "Upper Back", traps: "Traps", abs: "Abs", forearms: "Forearms", quads: "Quads", hams: "Hamstrings", glutes: "Glutes", calves: "Calves" };
// body parts a measurement card can show (its picture)
const N4PART = { waist: "Waist", chest: "Chest", arms: "Arms", shoulders: "Shoulders", thighs: "Thighs", calves: "Calves", neck: "Neck", forearms: "Forearms", glutes: "Hips" };
const N4MEAS0 = [{ id: "waist", n: "Waist", p: "waist", v: 30.7 }, { id: "chest", n: "Chest", p: "chest", v: 39.5 }, { id: "arms", n: "Arms", p: "arms", v: 14.2 },
  { id: "shoulders", n: "Shoulders", p: "shoulders", v: 47 }, { id: "thighs", n: "Thighs", p: "thighs", v: 22.4 }, { id: "calves", n: "Calves", p: "calves", v: 14.6 }];
const N4CONN = [["apple", "Apple Health"], ["fitbit", "Fitbit"], ["whoop", "WHOOP"], ["garmin", "Garmin"], ["oura", "Oura Ring"], ["polar", "Polar"], ["samsung", "Samsung Health"], ["amazfit", "Amazfit"]];
const N4NOTIF0 = { all: true, wo: true, woT: "6:30 AM", woD: "Mon to Sat", wi: true, wiT: "7:00 AM", rest: true, pb: true, wk: true, wkT: "Sunday, 8:00 PM" };

function n4c() {   // everything 14.8 keeps, with defaults filled in
  const c = (S.settings && S.settings.n4) || {};
  return {
    prof: Object.assign({ name: "Nit Paudel", user: "nit", goal: "V-taper by July 2027" }, c.prof || {}),
    dash: (c.dash || N4DASH0).filter(x => x !== "h-body"),
    mus: c.mus || ["lats", "sidedelts"], musAsked: !!c.musAsked,
    body: Object.assign({ h: 176, bd: "", sex: "", w0: 63.4, wg: 72, unit: "in" }, c.body || {}),
    meas: c.meas || N4MEAS0.map(x => Object.assign({}, x)),
    notif: Object.assign({}, N4NOTIF0, c.notif || {}),
    conn: c.conn || {},
    goal: c.goal || 6, split: c.split || 6, rest: c.rest || 2, wkStart: c.wkStart || "sun", fb: c.fb || [],
  };
}
function n4save(patch) { const c = n4c(); Object.assign(c, patch); addEvent("settings.upserted", { n4: c }); }
const n4n = v => Number(v).toLocaleString("en-US");
const N4BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
const N4X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const N4DOTS = '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5.5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="18.5" cy="12" r="1.9"/></svg>';
const N4CHV = '<span class="n4-chev"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span>';
const N4CHK = '<svg class="n4-chk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

// ---------- sample history, read once from the exercise log (N4XH) ----------
const N4XMUS = { "Back squat": { quads: 1, glutes: 1 }, "Leg press": { quads: 1, glutes: .5 }, "Romanian deadlift": { hams: 1, glutes: 1 }, "Lying leg curl": { hams: 1 },
  "Standing calf raise": { calves: 1 }, "Incline dumbbell press": { chest: 1, frontdelts: .5 }, "Flat bench press": { chest: 1, triceps: .5 },
  "Seated dumbbell shoulder press": { frontdelts: 1, triceps: .5 }, "Cable lateral raise": { sidedelts: 1 }, "Overhead cable triceps extension": { triceps: 1 },
  "Pull-ups": { lats: 1, biceps: .5 }, "Lat pulldown": { lats: 1, biceps: .5 }, "Chest-supported row": { upperback: 1, lats: .5, reardelts: .5 },
  "Face pull": { reardelts: 1, traps: .5 }, "Incline dumbbell curl": { biceps: 1, forearms: .5 }, "Preacher curl": { biceps: 1, forearms: .5 } };
let N4HIST = null;
function n4hist() {
  if (N4HIST) return N4HIST;
  const day = {}, mus7 = {}, mus26 = {}, best = {}, first = {}, nSess = {};
  const t7 = n4add(N4TODAY, -6), t26 = n4add(N4TODAY, -181);
  for (const name in N4XH) for (const [d, s] of N4XH[name]) {
    if (d > N4TODAY) continue;
    const sets = s.split(","), n = sets.length, kg = Math.max(...sets.map(x => +x.split("x")[0]));
    day[d] = (day[d] || 0) + n; nSess[name] = (nSess[name] || 0) + 1;
    if (!first[name]) first[name] = { d, kg, r: +sets[0].split("x")[1] };
    if (!best[name] || kg > best[name].kg) best[name] = { d, kg };
    const mm = N4XMUS[name] || {};
    for (const m in mm) { if (d >= t7) mus7[m] = (mus7[m] || 0) + n * mm[m]; if (d >= t26) mus26[m] = (mus26[m] || 0) + n * mm[m]; }
  }
  const days = Object.keys(day).sort();
  let streak = 0, w = n4mon0(N4TODAY);   // first day of this week
  if (!days.some(d => d >= w)) w = n4add(w, -7);
  while (days.some(d => d >= w && d <= n4add(w, 6))) { streak++; w = n4add(w, -7); }
  N4HIST = { day, days, mus7, mus26, best, first, nSess, streak, sets: days.reduce((a, d) => a + day[d], 0) };
  return N4HIST;
}

// ---------- the dashboard, in your order ----------
// 14.9.2 (Nit): the Training score card follows this week's real days, so on a day with no training yet it reads 0
function n4weekScore() { const d = n4thisWeek(N4TODAY).filter(x => x <= N4TODAY && ((N4DAY[x] || {}).s || (x === N4TODAY ? (typeof brainQueue === "function" ? brainQueue(x, 1)[0] : dayKeyFor(x)) : dayKeyFor(x)))); return d.length ? d.reduce((a, x) => a + ((N4DAY[x] || {}).f || 0), 0) / d.length : 0; }   // 15.32: rest days don't pull the week down
function n4scoreCard(h) {
  const f = n4weekScore();
  return h.replace(/<svg class="dsv[\s\S]*?<\/svg>/, n4dial(108, 21, f, "n4-k-score", true)).replace(/(<b class="n4-cc">)\d+(<i>)/, "$1" + Math.round(f * 100) + "$2");
}
let N4STOCK = {};
// 14.9: Sets and Exercises cards are drawn live, so the week follows "Week starts on" and a tap on a day shows that day
const N4DSEL = { sets: null, ex: null };
function n4dayBody(kind, still) {
  const days = n4thisWeek(N4TODAY), recs = days.map(d => N4DAY[d]), sel = N4DSEL[kind];
  const val = (r, d) => !r || d > N4TODAY ? 0 : kind === "sets" ? (r.s || 0) : (r.x || []).length;
  const vals = days.map((d, i) => val(recs[i], d)), mx = Math.max(1, ...vals) * 1.1, ti = days.indexOf(N4TODAY);
  let top;
  if (sel == null) top = '<span class="n4-cs">This week</span><b class="n4-big n4-cc">' + vals.reduce((a, b) => a + b, 0) + "</b>";
  else { const d = n4dt(days[sel]); top = '<span class="n4-cs">' + N4WD[d.getDay()].slice(0, 3) + " " + d.getDate() + " " + N4MON[d.getMonth()].slice(0, 3) + '</span><b class="n4-big n4-cc">' + (vals[sel] || "Rest") + "</b>"; }
  const cols = vals.map((v, i) => '<i data-a="n4dbar" data-c="' + kind + '" data-i="' + i + '" class="' + (sel != null && sel !== i ? "n4-dim" : "") + '">' + (v ? '<em style="height:' + Math.round(v / mx * 100) + '%"></em>' : "") + "</i>").join("");
  const lab = n4wl().split("").map((l, i) => '<span class="' + (i === sel ? "n4-sel" : i === ti && sel == null ? "n4-on" : "") + '">' + l + "</span>").join("");
  return top + '<div class="n4-wk n4-wkw' + (still ? " n4-still" : "") + '"><div class="n4-wp">' + cols + '</div><div class="n4-wx">' + lab + "</div></div>";
}
function n4dayCard(kind) {
  const t = kind === "sets" ? "Sets" : "Exercises", k = kind === "sets" ? "n4-k-sets" : "n4-k-ex";
  return '<div class="n4-card n4-mini ' + k + ' n4-dcard" data-a="n4dcard" data-c="' + kind + '"><b class="n4-ct">' + t + "</b>"
    + N4CHV.replace('<span class="n4-chev">', '<span class="n4-chev" data-a="n4go" data-k="n4' + kind + '">') + '<div class="n4-dcb">' + n4dayBody(kind) + "</div></div>";
}
function n4dayRedraw(kind) { $$('.n4-dcard[data-c="' + kind + '"] .n4-dcb').forEach(b => { b.innerHTML = n4dayBody(kind, true); }); }   // 14.9.1: bars rise on open, not on a tap
ACT.n4dbar = el => { const k = el.dataset.c, i = +el.dataset.i; N4DSEL[k] = N4DSEL[k] === i ? null : i; haptic(); n4dayRedraw(k); };
ACT.n4dcard = el => { const k = el.dataset.c; if (N4DSEL[k] != null) { N4DSEL[k] = null; haptic(); n4dayRedraw(k); return; } openPage({ kind: "n4" + k }); };

function n4layout(h) {
  const i = h.indexOf('<div class="n4-dg">'), j = h.indexOf("<!--end-->"); if (i < 0 || j < 0) return h;
  const inner = h.slice(i + 19, j), stock = {};
  inner.replace(/<!--c:([\w-]+)-->([\s\S]*?)<!--\/c-->/g, (_, id, html) => { stock[id] = html; return ""; });
  const c = n4c(); let out = "";
  N4STOCK = stock;
  c.dash.forEach(id => { const html = id === "sets" || id === "ex" ? n4dayCard(id) : id === "score" && stock.score ? n4scoreCard(stock.score) : stock[id] != null ? stock[id] : n4card(id, c);
    out += html.replace(/^(\s*<(?:a|div|h2)\b)/, '$1 data-cid="' + id + '"'); });
  return h.slice(0, i + 19) + out + h.slice(j);
}
function n4wkmini(vals, ti) {
  const mx = Math.max(1, ...vals) * 1.1;
  return '<div class="n4-wk"><div class="n4-wp">' + vals.map(v => "<i>" + (v ? '<em style="height:' + Math.round(v / mx * 100) + '%"></em>' : "") + "</i>").join("")
    + '</div><div class="n4-wx">' + "MTWTFSS".split("").map((l, k) => "<span" + (k === ti ? ' class="n4-on"' : "") + ">" + l + "</span>").join("") + "</div></div>";
}
function n4thisWeek(t) { const m0 = n4mon0(t || N4TODAY); return [...Array(7)].map((_, k) => n4add(m0, k)); }
function n4sleep(d) { if (d > N4TODAY) return 0; const gs = typeof n4ghDay === "function" && n4ghDay(d); if (gs && gs.sl) return gs.sl / 60; let a = (+d.replace(/-/g, "") * 7919) >>> 0; a = (a * 1664525 + 1013904223) >>> 0; return 6.1 + (a / 4294967296) * 2.1; }
function n4card(id, c) {
  const card = (k, act, title, sub, inner) => '<a class="n4-card n4-mini n4-ins ' + k + '" ' + act + '><b class="n4-ct">' + title + "</b>" + N4CHV + (sub ? '<span class="n4-cs">' + sub + "</span>" : "") + inner + "</a>";
  if (id === "h-ins") return '<a class="n4-sech n4-w2" data-a="n4go" data-k="n4insights">Insights &amp; analytics</a>';
  if (id === "h-body") return '<h2 class="n4-sech n4-nolink n4-w2">Body metrics</h2>';
  if (id.startsWith("m-")) {
    const k = id.slice(2), n = Math.round(n4hist().mus7[k] || 0);
    return card("n4-k-body", 'data-a="n4soon"', N4MUS[k] || k, "Last 7 days", '<img class="n4-bodyc" src="r4/c-' + k + '.webp" alt=""><b class="n4-big n4-cc n4-lo">' + n + "<small>sets</small></b>");
  }
  if (id.startsWith("b-")) {
    const m = c.meas.find(x => x.id === id.slice(2)); if (!m) return "";
    return card("n4-k-body", 'data-a="n4go" data-k="n4body"', esc(m.n), "Latest", '<img class="n4-bodyc" src="r4/c-' + (N4PART[m.p] ? m.p : "waist") + '.webp" alt=""><b class="n4-big n4-cc n4-lo">'
      + (m.v ? (+m.v).toFixed(1) : "--") + "<small>" + c.body.unit + "</small></b>");
  }
  const wk = n4thisWeek(), ti = wk.indexOf(N4TODAY);
  if (id === "steps") return card("n4-k-steps", 'data-a="n4go" data-k="n4score"', "Steps", "",
    '<b class="n4-big n4-cc n4-wkn">' + n4n((N4DAY[N4TODAY] || {}).st || 0) + "<small>today</small></b>" + n4wkmini(wk.map(d => (N4DAY[d] || {}).st || 0), ti));
  if (id === "sleep") { const v = n4sleep(N4TODAY), hh = Math.floor(v), mm = Math.round((v - hh) * 60);
    return card("n4-k-sleep", 'data-a="n4soon"', "Sleep", "", '<b class="n4-big n4-cc n4-wkn">' + hh + "<small>h</small> " + mm + "<small>m</small></b>" + n4wkmini(wk.map(n4sleep), ti)); }
  if (id === "records") {
    const H = n4hist(), names = Object.keys(H.best).filter(n => H.best[n].kg > 0).sort((a, b) => H.best[a].d < H.best[b].d ? 1 : -1), n = names[0];
    if (!n) return "";
    const b = H.best[n], p = b.d.split("-");
    return card("n4-k-rec", 'data-a="n4exd" data-x="' + esc(n) + '"', "Records", "Newest", '<span class="n4-recn">' + esc(n) + '</span><span class="n4-recd">' + +p[2] + " " + N4MON[+p[1] - 1].slice(0, 3)
      + '</span><b class="n4-big n4-cc n4-lo">' + b.kg + "<small>kg</small></b>");
  }
  return "";
}

// ---------- Profile sheet ----------
let N4PS = null;   // {el, y, mode}
function n4avatar(size) {
  const c = n4c(), av = S.settings.avatar, ini = (c.prof.name.trim().slice(0, 2) || "N").toUpperCase();   // "NI", as before
  return '<span class="n4-pav" style="width:' + size + "px;height:" + size + "px;font-size:" + Math.round(size * .4) + 'px">' + (av ? '<img src="' + av + '" alt="">' : esc(ini)) + "</span>";
}
function n4psBody() {
  const c = n4c(), H = n4hist(), wk = n4thisWeek(), since = H.days[0] || N4TODAY, sp = since.split("-");
  let h = '<div class="n4-psg"><i></i></div>'
    + '<div class="n4-pstop"><button class="n4-circ" data-a="n4psClose" aria-label="Close">' + N4X + '</button><b class="n4-psu">' + esc(c.prof.user) + '</b><button class="n4-circ" data-a="n4set" aria-label="Settings">' + N4DOTS + "</button></div>";
  // header, Instagram's order: picture on the left, name and the numbers beside it
  h += '<div class="n4-pshead"><button class="n4-psav" data-a="n4editProf" aria-label="Edit profile">' + n4avatar(88) + "</button>"
    + '<div class="n4-psr"><b class="n4-psn">' + esc(c.prof.name) + '</b><div class="n4-psst">'
    + "<div><b>" + n4n(H.days.length) + "</b><span>workouts</span></div><div><b>" + n4n(H.sets) + "</b><span>sets</span></div><div><b>" + H.streak + "</b><span>week streak</span></div></div></div></div>";
  h += '<p class="n4-psbio">Lifting since ' + N4MON[+sp[1] - 1] + " " + sp[0] + (c.prof.goal ? '<br><span class="n4-psgoal">Goal</span> ' + esc(c.prof.goal) : "") + "</p>";
  h += '<div class="n4-psbtn"><button data-a="n4editProf">Edit profile</button><button data-a="n4share">Share profile</button></div>';
  // Training year: every day of the last 26 weeks, one dot each (new orange; more sets, brighter)
  const end = n4add(n4mon0(N4TODAY), 6), start = n4add(end, -181);
  let dots = "", mon = "", trained = 0, run = 0, best = 0, lastM = -1, lastL = -9;
  for (let wI = 0; wI < 26; wI++) {
    const w0 = n4add(start, wI * 7), m = +w0.slice(5, 7) - 1; let any = false;
    const lab = m !== lastM && wI < 24 && wI - lastL >= 3; if (lab) lastL = wI; mon += "<span>" + (lab ? N4MON[m].slice(0, 3) : "") + "</span>"; lastM = m;
    for (let k = 0; k < 7; k++) {
      const d = n4add(w0, k), s = H.day[d] || 0, lv = d > N4TODAY ? "n4-fu" : s >= 20 ? "n4-l3" : s >= 12 ? "n4-l2" : s ? "n4-l1" : "";
      if (s && d <= N4TODAY) { trained++; any = true; }
      dots += '<i class="' + lv + (d === N4TODAY ? " n4-td" : "") + '" style="grid-column:' + (wI + 1) + ";grid-row:" + (k + 1) + '"></i>';
    }
    if (any) { run++; best = Math.max(best, run); } else if (w0 <= N4TODAY) run = 0;
  }
  h += '<div class="n4-pscard"><b class="n4-pst">Training year</b><span class="n4-pss">Last 26 weeks</span><div class="n4-tym">' + mon + '</div><div class="n4-ty n4-k-nav">' + dots + "</div>"
    + '<p class="n4-tyx">You trained <b>' + trained + " days</b>. Your longest run is <b>" + best + " weeks</b> in a row.</p></div>";
  return h + '<div style="height:calc(env(safe-area-inset-bottom) + 40px)"></div>';
}
function n4psOpen(full) {
  let root = $("#n4ps");
  if (!root) {
    root = document.createElement("div"); root.id = "n4ps";
    root.innerHTML = '<div class="n4-psscrim" data-a="n4psClose"></div><div class="n4 n4-pssheet"><div class="n4-psin"></div></div>';
    document.body.appendChild(root); n4psDrag(root);
  }
  const sh = $(".n4-pssheet", root), inn = $(".n4-psin", sh);
  inn.innerHTML = n4psBody(); inn.scrollTop = 0;
  root.classList.add("on"); sh.style.transition = ""; n4psSet(full ? "full" : "mid");
  haptic(); ringAnim(inn);
}
function n4psSet(mode) {
  const root = $("#n4ps"); if (!root) return; const sh = $(".n4-pssheet", root);
  N4PS = mode; sh.classList.toggle("n4-full", mode === "full");
  sh.style.transform = mode === "full" ? "translateY(0)" : "translateY(var(--psmid))";
}
function n4psClose() {
  const root = $("#n4ps"); if (!root) return; const sh = $(".n4-pssheet", root);
  sh.style.transition = ""; sh.style.transform = "translateY(110%)"; root.classList.remove("on"); N4PS = null;
}
// drag the sheet by its top part: up to full, down to the middle or away. Content pulled down at its top drags too.
function n4psDrag(root) {
  const sh = $(".n4-pssheet", root); let y0 = null, base = 0, dy = 0, fromTop = false, t0 = 0;
  const mid = () => window.innerHeight * .2;
  sh.addEventListener("touchstart", e => {
    const inn = $(".n4-psin", sh); fromTop = !!e.target.closest(".n4-psg,.n4-pstop");
    if (!fromTop && (inn.scrollTop > 0 || e.target.closest("input,textarea"))) { y0 = null; return; }
    y0 = e.touches[0].clientY; dy = 0; t0 = Date.now(); base = N4PS === "full" ? 0 : mid();
  }, { passive: true });
  sh.addEventListener("touchmove", e => {
    if (y0 == null) return; dy = e.touches[0].clientY - y0;
    const inn = $(".n4-psin", sh);
    if (!fromTop && (dy < 0 && N4PS === "full")) { y0 = null; return; }      // let the content scroll up
    if (!fromTop && dy < 0 && N4PS === "mid") { inn.style.overflow = "hidden"; }
    const y = Math.max(0, base + dy); sh.style.transition = "none"; sh.style.transform = "translateY(" + (y < 0 ? y / 3 : y) + "px)";
    if (e.cancelable) e.preventDefault();
  }, { passive: false });
  sh.addEventListener("touchend", () => {
    if (y0 == null) return; y0 = null; const inn = $(".n4-psin", sh); inn.style.overflow = "";
    sh.style.transition = ""; const v = dy / Math.max(1, Date.now() - t0), y = base + dy;
    if (y > mid() + 120 || v > .9) n4psClose();
    else if (y < mid() * .5 || v < -.5) n4psSet("full");
    else n4psSet("mid");
  });
}
ACT.n4acct = () => n4psOpen(false);
ACT.n4psClose = () => n4psClose();
let N4PSRET = false;   // back from Settings opens the profile again
ACT.n4set = () => { const fromPs = !!N4PS; n4psClose(); N4PSRET = fromPs; openPage({ kind: "n4set" }); };
ACT.n4share = () => {
  const c = n4c(), H = n4hist(), t = c.prof.name + " on NitFit: " + n4n(H.days.length) + " workouts, " + n4n(H.sets) + " sets, " + H.streak + " week streak.";
  if (navigator.share) navigator.share({ title: c.prof.name, text: t }).catch(() => {});
  else if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast("Copied to share"), () => toast(t));
};
ACT.n4editProf = () => {
  const c = n4c().prof;
  n4openSheet("Edit profile", "", '<div class="n4-ed"><button class="n4-edav" data-a="pickAvatar">' + n4avatar(72) + "<span>Change photo</span></button>"
    + '<label>Name<input id="n4pfN" value="' + esc(c.name) + '" autocomplete="name"></label><label>Username<input id="n4pfU" value="' + esc(c.user) + '" autocapitalize="none"></label>'
    + '<label>Goal<input id="n4pfG" value="' + esc(c.goal) + '" placeholder="What you are training for"></label><button class="n4-edsave" data-a="n4profSave">Save</button></div>');
};
ACT.n4profSave = () => {
  const n = $("#n4pfN").value.trim(), u = $("#n4pfU").value.trim().replace(/^@/, "").replace(/\s+/g, ""), g = $("#n4pfG").value.trim();
  if (!n) return toast("Add your name");
  n4save({ prof: { name: n, user: u || "you", goal: g } }); haptic(); closeSheet(); render(); if (N4PS) n4psOpen(N4PS === "full");
};
// a new photo also shows on the profile and the Dashboard
(function () { const b = ACT.pageBack; ACT.pageBack = el => { b(el); if (!PAGE && N4PSRET) { N4PSRET = false; n4psOpen(false); } }; })();

// ---------- pages ----------
const N4V = {};
function n4openSheet(t, sub, html, opts) { openSheet(t, sub, '<div class="n4 n4-shc">' + html + "</div>", opts); }
function n4pg(k, title, body, right) {
  return '<div class="n4 n4-spg" data-n4="' + k + '"><div class="n4-nav"><a class="n4-circ" data-a="pageBack" aria-label="Back">' + N4BACK + "</a><h1>" + title + "</h1>" + (right || '<span class="n4-sp"></span>') + "</div>" + body + '<div style="height:50px"></div></div>';
}
const n4row = (t, val, act, opt) => { opt = opt || {};
  return "<" + (act ? 'button data-a="' + act + '"' + (opt.attr || "") : "div") + ' class="n4-sr' + (opt.blue ? " n4-blue" : "") + '"><span class="n4-st">' + t + (opt.sub ? "<small>" + opt.sub + "</small>" : "") + "</span>"
    + (val != null && val !== "" ? '<em class="' + (opt.valBlue ? "n4-vb" : "") + '">' + val + "</em>" : "") + (opt.right || (act && !opt.blue ? N4RCH : "")) + "</" + (act ? "button" : "div") + ">"; };
const n4grp = (rows, head, foot) => (head ? '<p class="n4-sgh">' + head + "</p>" : "") + '<div class="n4-sgp">' + rows + "</div>" + (foot ? '<p class="n4-sgf">' + foot + "</p>" : "");
const n4tog = (on, act, k) => '<button class="n4-tg' + (on ? " n4-on" : "") + '" data-a="' + act + '" data-k="' + k + '" aria-label="Switch"></button>';

N4V.n4set = () => {
  const c = n4c(), n = c.notif, st = typeof syncStatus === "function" ? syncStatus() : { t: "" };
  let b = n4grp(n4row("Notifications", n.all ? "On" : "Off", "n4go", { attr: ' data-k="n4notif"', valBlue: true }) + n4row("Customize Dashboard", "", "n4go", { attr: ' data-k="n4cust"' }));
  b += n4grp(n4row("Body details", c.body.h + " cm", "n4go", { attr: ' data-k="n4body"' }) + n4row("Muscles", c.mus.map(k => N4MUS[k]).slice(0, 2).join(", ") + (c.mus.length > 2 ? " +" + (c.mus.length - 2) : ""), "n4go", { attr: ' data-k="n4mus"' })
    + n4row("Weekly goal", c.goal + " workouts", "n4go", { attr: ' data-k="n4goal"' }) + n4row("Training split", c.split + " days", "n4go", { attr: ' data-k="n4split"' }) + n4row("Rest timer", c.rest + " min", "n4go", { attr: ' data-k="n4rest"' }));
  b += n4grp(n4row("Workout logging", "", "n4go", { attr: ' data-k="n4wlog"' }) + n4row("Units", "kg and " + (c.body.unit === "cm" ? "cm" : "inches"), "n4units") + n4row("Week starts on", c.wkStart === "mon" ? "Monday" : "Sunday", "n4wkst"));
  const nc = N4CONN.filter(x => c.conn[x[0]]).length;
  // 14.9 (Nit): only WHOOP and Apple Health here, the rest one tap deeper
  c.conn.fitbit = typeof n4gh === "function" && !!n4gh().on;
  const top2 = N4CONN.filter(x => x[0] === "whoop" || x[0] === "apple"), more = N4CONN.filter(x => !top2.includes(x) && c.conn[x[0]]).length;
  b += n4grp(top2.map(x => n4row(x[1], c.conn[x[0]] ? "Connected" : "", "n4conn", { attr: ' data-k="' + x[0] + '"', right: c.conn[x[0]] ? N4RCH : '<span class="n4-cbtn">Connect</span>' })).join("")
    + n4row("More apps to connect", more ? more + " connected" : "", "n4go", { attr: ' data-k="n4conns"' }), "Connections", "Tap Connect and NitFit starts reading your steps, sleep and heart rate.");
  b += n4grp(n4row("Back up my data", "", "backup", { blue: true, sub: esc(st.t || "") }) + n4row("Save a backup file", "", "exportFile", { blue: true }) + n4row("Load a backup file", "", "importFile", { blue: true })
    + n4row("Delete account", "", "n4del", { blue: true }), "Your data");
  b += n4grp(n4row("Send feedback", "", "n4go", { blue: true, attr: ' data-k="n4fb"' }));
  b += n4foot();
  return n4pg("n4set", "Settings", b);
};
ACT.n4set2 = ACT.n4set;
// 14.9: footer, a copyright line, who built it, and Nit's links (LinkedIn, X, Instagram)
const N4SOC = [
  ["linkedin", "LinkedIn", "https://linkedin.com/in/nitpaudel", '<rect width="24" height="24" rx="5" fill="#0A66C2"/><path fill="#fff" d="M6.2 9.4h2.6V18H6.2zM7.5 5.3a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zM10.4 9.4h2.5v1.2h.04c.35-.66 1.2-1.36 2.47-1.36 2.64 0 3.13 1.74 3.13 4V18h-2.6v-4.2c0-1 0-2.28-1.39-2.28-1.39 0-1.6 1.09-1.6 2.2V18h-2.6z"/>'],
  ["x", "X", "https://x.com/nitpaudel", '<rect width="24" height="24" rx="5" fill="#000"/><path fill="#fff" d="M15.9 5.5h2.2l-4.8 5.5 5.6 7.5h-4.4l-3.5-4.5-4 4.5H4.8l5.1-5.9L4.5 5.5h4.5l3.1 4.1zm-.8 11.7h1.2L8.9 6.7H7.6z"/>'],
  ["instagram", "Instagram", "https://instagram.com/nitpaudel", '<defs><radialGradient id="n4ig" cx="30%" cy="107%" r="150%"><stop offset="0" stop-color="#fdf497"/><stop offset=".05" stop-color="#fdf497"/><stop offset=".45" stop-color="#fd5949"/><stop offset=".6" stop-color="#d6249f"/><stop offset=".9" stop-color="#285AEB"/></radialGradient></defs><rect width="24" height="24" rx="6" fill="url(#n4ig)"/><rect x="5.2" y="5.2" width="13.6" height="13.6" rx="4.2" fill="none" stroke="#fff" stroke-width="1.7"/><circle cx="12" cy="12" r="3.3" fill="none" stroke="#fff" stroke-width="1.7"/><circle cx="16.2" cy="7.8" r="1" fill="#fff"/>']];
function n4foot() {
  return '<div class="n4-foot"><div class="n4-soc">' + N4SOC.map(x => '<button data-a="n4link" data-u="' + x[2] + '" aria-label="' + x[1] + '"><svg viewBox="0 0 24 24">' + x[3] + "</svg></button>").join("")
    + '</div><p>Built by Nit Paudel</p><p class="n4-copy">Version ' + APP_VERSION + '</p><p class="n4-copy">© ' + new Date().getFullYear() + " NitFit. All rights reserved.</p></div>";
}
ACT.n4link = el => { haptic(); window.open(el.dataset.u, "_blank", "noopener"); };
ACT.n4wkst = () => {
  const cur = n4c().wkStart;
  n4openSheet("Week starts on", "", '<div class="n4-pk1">' + [["sun", "Sunday"], ["mon", "Monday"]].map(x => '<button class="n4-sr" data-a="n4wkset" data-v="' + x[0] + '"><span class="n4-st">' + x[1] + "</span>" + (cur === x[0] ? N4CHK : "") + "</button>").join("")
    + '</div><p class="hint" style="margin-top:12px">Every week on your Dashboard, graphs and calendars starts on this day.</p>');
};
ACT.n4wkset = el => { n4save({ wkStart: el.dataset.v }); N4HIST = null; haptic(); closeSheet(); renderPage(true); };

// 14.9: Send feedback, a real page. What you write is kept in NitFit (it goes into your backups too), and you can share it.
N4V.n4fb = () => {
  const c = n4c(), kinds = ["A problem", "An idea", "How it looks"], k = (PAGE && PAGE.fbk) || kinds[0];
  let h = '<p class="n4-sgh">What is it about?</p><div class="n4-fbk">' + kinds.map(x => '<button class="' + (x === k ? "n4-on" : "") + '" data-a="n4fbk" data-v="' + x + '">' + x + "</button>").join("") + "</div>";
  h += '<p class="n4-sgh">Tell me more</p><div class="n4-sgp n4-fbbox"><textarea id="n4fbt" rows="6" placeholder="What happened, or what would make NitFit better?">' + esc((PAGE && PAGE.fbt) || "") + "</textarea></div>";
  h += '<p class="n4-sgf">Tap Send, then pick where it goes, like Messages or Mail. A copy stays here under Sent before.</p>';
  h += '<div class="n4-fbgo"><button class="n4-edsave" data-a="n4fbsend">Send feedback</button></div>';
  if (c.fb.length) h += n4grp(c.fb.slice().reverse().slice(0, 10).map(f => '<div class="n4-sr n4-fbr"><span class="n4-st">' + esc(f.t) + "<small>" + esc(f.k) + ", " + esc(f.d) + "</small></span></div>").join(""), "Sent before");
  return n4pg("n4fb", "Send feedback", h);
};
ACT.n4fbk = el => { if (PAGE) { PAGE.fbk = el.dataset.v; const t = $("#n4fbt"); PAGE.fbt = t ? t.value : ""; } haptic(); renderPage(true); };
ACT.n4fbsend = () => {
  const t = ($("#n4fbt").value || "").trim(); if (!t) return toast("Write a few words first");
  const k = (PAGE && PAGE.fbk) || "A problem", d = new Date(), when = d.getDate() + " " + N4MON[d.getMonth()].slice(0, 3) + ", " + d.toTimeString().slice(0, 5);
  const c = n4c(); c.fb.push({ k, t, d: when, v: APP_VERSION }); n4save({ fb: c.fb }); haptic();
  const msg = "NitFit feedback (" + k + ")\n\n" + t + "\n\nSent from NitFit";
  if (PAGE) PAGE.fbt = "";
  if (navigator.share) navigator.share({ title: "NitFit feedback", text: msg }).catch(() => {}).then(() => { toast("Feedback saved"); renderPage(true); });
  else { toast("Feedback saved"); renderPage(true); }
};
ACT.n4units = () => {
  const u = n4c().body.unit;
  n4openSheet("Units", "", '<div class="n4-pk1">' + [["in", "Inches"], ["cm", "Centimetres"]].map(x => '<button class="n4-sr" data-a="n4unit" data-v="' + x[0] + '"><span class="n4-st">Body measurements in ' + x[1].toLowerCase() + "</span>" + (u === x[0] ? N4CHK : "") + "</button>").join("")
    + '</div><p class="hint" style="margin-top:12px">Weight is always kilograms. Weights move in 2.5 kg steps.</p>');
};
ACT.n4unit = el => { const c = n4c(), to = el.dataset.v; if (c.body.unit === to) return closeSheet();
  const f = to === "cm" ? 2.54 : 1 / 2.54; n4save({ body: Object.assign(c.body, { unit: to }), meas: c.meas.map(m => Object.assign(m, { v: m.v ? Math.round(m.v * f * 10) / 10 : m.v })) }); haptic(); closeSheet(); renderPage(true); };

// Notifications
N4V.n4notif = () => {
  const n = n4c().notif, t = (k, l) => n4row(l, "", null, { right: n4tog(n[k], "n4nt", k) });
  let b = n4grp(t("all", "Allow notifications"));
  if (n.all) {
    b += n4grp(t("wo", "Workout reminder") + (n.wo ? n4row("Time", n.woT, "n4ntime", { attr: ' data-k="woT"' }) + n4row("Days", n.woD, "n4ndays") : ""), "Training", "A nudge on training days if you haven't started a workout by then.");
    b += n4grp(t("wi", "Morning weigh-in") + (n.wi ? n4row("Time", n.wiT, "n4ntime", { attr: ' data-k="wiT"' }) : ""), "Body");
    b += n4grp(t("rest", "Rest timer done") + t("pb", "New personal best"), "During a workout");
    b += n4grp(t("wk", "Weekly recap") + (n.wk ? n4row("Sent on", n.wkT, null) : ""), "Recaps", "The weekly recap sums up your sets, workouts and weigh-ins.");
  }
  return n4pg("n4notif", "Notifications", b);
};
ACT.n4nt = el => { const c = n4c(); c.notif[el.dataset.k] = !c.notif[el.dataset.k]; n4save({ notif: c.notif }); haptic(); renderPage(true); };
ACT.n4ntime = el => {
  const k = el.dataset.k, cur = n4c().notif[k], opts = k === "wiT" ? ["6:00 AM", "6:30 AM", "7:00 AM", "7:30 AM", "8:00 AM"] : ["5:30 AM", "6:00 AM", "6:30 AM", "7:00 AM", "5:00 PM", "6:00 PM"];
  n4openSheet("Time", "", '<div class="n4-pk1">' + opts.map(o => '<button class="n4-sr" data-a="n4ntset" data-k="' + k + '" data-v="' + o + '"><span class="n4-st">' + o + "</span>" + (o === cur ? N4CHK : "") + "</button>").join("") + "</div>");
};
ACT.n4ntset = el => { const c = n4c(); c.notif[el.dataset.k] = el.dataset.v; n4save({ notif: c.notif }); haptic(); closeSheet(); renderPage(true); };
ACT.n4ndays = () => {
  const cur = n4c().notif.woD;
  n4openSheet("Days", "", '<div class="n4-pk1">' + ["Every day", "Mon to Sat", "Mon to Fri", "Training days only"].map(o => '<button class="n4-sr" data-a="n4ntset" data-k="woD" data-v="' + o + '"><span class="n4-st">' + o + "</span>" + (o === cur ? N4CHK : "") + "</button>").join("") + "</div>");
};

// Connections: one tap to connect (the real link to each service comes later)
ACT.n4conn = el => {
  const k = el.dataset.k, name = (N4CONN.find(x => x[0] === k) || [k, k])[1], c = n4c();
  if (k === "fitbit") return openPage({ kind: "n4fit" });   // 14.10: real Fitbit Air sync
  if (!c.conn[k]) { c.conn[k] = true; n4save({ conn: c.conn }); haptic(); toast(name + " connected"); renderPage(true); return; }
  n4openSheet(name, "", '<div class="n4-pk1"><div class="n4-sr"><span class="n4-st">Status</span><em>Connected</em></div><div class="n4-sr"><span class="n4-st">Reads</span><em>Steps, sleep, heart rate</em></div></div>'
    + '<button class="big soft" style="margin-top:14px" data-a="n4disc" data-k="' + k + '">Disconnect</button>');
};
ACT.n4disc = el => { const c = n4c(); delete c.conn[el.dataset.k]; n4save({ conn: c.conn }); haptic(); closeSheet(); renderPage(true); };
N4V.n4conns = () => { const c = n4c(); c.conn.fitbit = typeof n4gh === "function" && !!n4gh().on;
  return n4pg("n4conns", "More apps to connect", n4grp(N4CONN.filter(x => x[0] !== "whoop" && x[0] !== "apple").map(x => n4row(x[1], c.conn[x[0]] ? "Connected" : "", "n4conn", { attr: ' data-k="' + x[0] + '"', right: c.conn[x[0]] ? N4RCH : '<span class="n4-cbtn">Connect</span>' })).join(""), "", "NitFit only reads. It never writes to these apps.")); };

// Delete account: switched off while NitFit is in testing, so nothing real can be lost by one tap
ACT.n4del = () => n4openSheet("Delete account", "", '<p class="hint">This would remove every workout, weigh-in and setting from this iPhone and from your backup. It can\'t be undone.</p>'
  + '<p class="hint" style="margin-top:10px">While NitFit is being tested, delete is switched off so your data stays safe.</p><button class="big soft" style="margin-top:14px" data-a="closeSheet">OK</button>');

// simple choice pages
function n4choice(k, title, key, list, unit, foot) {
  const cur = n4c()[key];
  return n4pg(k, title, n4grp(list.map(v => '<button class="n4-sr" data-a="n4pickv" data-key="' + key + '" data-v="' + v + '"><span class="n4-st">' + v + " " + unit + "</span>" + (v === cur ? N4CHK : "") + "</button>").join(""), "", foot));
}
N4V.n4goal = () => n4choice("n4goal", "Weekly goal", "goal", [3, 4, 5, 6, 7], "workouts", "Your Training score counts this many workouts as a full week.");
N4V.n4split = () => n4choice("n4split", "Training split", "split", [3, 4, 5, 6], "days a week", "Push, pull and legs, repeated over your training days.");
N4V.n4rest = () => n4choice("n4rest", "Rest timer", "rest", [1, 1.5, 2, 2.5, 3], "min", "Starts by itself when you finish a set.");
ACT.n4pickv = el => { n4save({ [el.dataset.key]: +el.dataset.v }); haptic(); renderPage(true); };

// Muscles you track (each one is a card you can put on the Dashboard)
N4V.n4mus = () => { const c = n4c();
  return n4pg("n4mus", "Muscles you track", n4grp(Object.keys(N4MUS).map(k => '<button class="n4-sr n4-thr" data-a="n4mtog" data-k="' + k + '"><img src="r4/c-' + k + '.webp" alt=""><span class="n4-st">' + N4MUS[k] + "</span>" + (c.mus.includes(k) ? N4CHK : "") + "</button>").join(""), "",
    "Each muscle you track gets a card on your Dashboard with its sets for the last 7 days.")); };
function n4mtoggle(k) {
  const c = n4c(), on = c.mus.includes(k), id = "m-" + k;
  c.mus = on ? c.mus.filter(x => x !== k) : c.mus.concat(k);
  if (on) c.dash = c.dash.filter(x => x !== id);
  else if (!c.dash.includes(id)) { const j = c.dash.lastIndexOf(c.dash.filter(x => x.startsWith("m-")).pop()); c.dash.splice(j >= 0 ? j + 1 : c.dash.length, 0, id); }
  n4save({ mus: c.mus, dash: c.dash });
}
ACT.n4mtog = el => { n4mtoggle(el.dataset.k); haptic(); renderPage(true); };

// Body details
N4V.n4body = () => {
  const c = n4c(), b = c.body, u = b.unit;
  let h = n4grp(n4row("Height", b.h ? b.h + " cm" : "Add", "n4bset", { attr: ' data-k="h"' }) + n4row("Birthday", b.bd || "Add", "n4bset", { attr: ' data-k="bd"' }) + n4row("Sex", b.sex || "Add", "n4bset", { attr: ' data-k="sex"' }));
  h += n4grp(n4row("Starting weight", b.w0 ? b.w0 + " kg" : "Add", "n4bset", { attr: ' data-k="w0"' }) + n4row("Goal weight", b.wg ? b.wg + " kg" : "Add", "n4bset", { attr: ' data-k="wg"' }), "Weight", "Your latest weight comes from your morning weigh-in.");
  h += n4grp(c.meas.map(m => n4row(esc(m.n), m.v ? (+m.v).toFixed(1) + " " + u : "Add", "n4mset", { attr: ' data-id="' + m.id + '"' })).join("") + n4row("Add a measurement", "", "n4madd", { blue: true }), "Measurements",
    "These stay on your iPhone. Each one can be a card on your Dashboard.");
  return n4pg("n4body", "Body details", h);
};
ACT.n4bset = el => {
  const k = el.dataset.k, b = n4c().body, L = { h: ["Height", "cm"], w0: ["Starting weight", "kg"], wg: ["Goal weight", "kg"] };
  if (k === "sex") return n4openSheet("Sex", "", '<div class="n4-pk1">' + ["Male", "Female", "Prefer not to say"].map(o => '<button class="n4-sr" data-a="n4bpick" data-k="sex" data-v="' + o + '"><span class="n4-st">' + o + "</span>" + (b.sex === o ? N4CHK : "") + "</button>").join("") + "</div>");
  if (k === "bd") return n4openSheet("Birthday", "", '<div class="n4-ed"><label>Birthday<input id="n4bv" type="date" value="' + esc(b.bdIso || "") + '"></label><button class="n4-edsave" data-a="n4bsave" data-k="bd">Save</button></div>');
  n4openSheet(L[k][0], "", '<div class="n4-ed"><label>' + L[k][0] + " (" + L[k][1] + ')<input id="n4bv" inputmode="decimal" value="' + (b[k] || "") + '"></label><button class="n4-edsave" data-a="n4bsave" data-k="' + k + '">Save</button></div>');
  setTimeout(() => { const i = $("#n4bv"); if (i) i.focus(); }, 350);
};
ACT.n4bpick = el => { const c = n4c(); c.body[el.dataset.k] = el.dataset.v; n4save({ body: c.body }); haptic(); closeSheet(); renderPage(true); };
ACT.n4bsave = el => {
  const k = el.dataset.k, v = $("#n4bv").value.trim(), c = n4c();
  if (k === "bd") { if (!v) return closeSheet(); const p = v.split("-"); c.body.bdIso = v; c.body.bd = +p[2] + " " + N4MON[+p[1] - 1].slice(0, 3) + " " + p[0]; }
  else { const x = parseFloat(v.replace(",", ".")); if (!(x > 0)) return toast("Type a number"); c.body[k] = Math.round(x * 10) / 10; }
  n4save({ body: c.body }); haptic(); closeSheet(); renderPage(true);
};
ACT.n4mset = el => {
  const c = n4c(), m = c.meas.find(x => x.id === el.dataset.id); if (!m) return;
  n4openSheet(m.n, "", '<div class="n4-ed"><label>' + esc(m.n) + " (" + c.body.unit + ')<input id="n4mv" inputmode="decimal" value="' + (m.v || "") + '"></label><button class="n4-edsave" data-a="n4msave" data-id="' + m.id + '">Save</button>'
    + '<button class="n4-edrm" data-a="n4mrm" data-id="' + m.id + '">Remove ' + esc(m.n) + "</button></div>");
  setTimeout(() => { const i = $("#n4mv"); if (i) i.focus(); }, 350);
};
ACT.n4msave = el => { const c = n4c(), m = c.meas.find(x => x.id === el.dataset.id), x = parseFloat($("#n4mv").value.replace(",", ".")); if (!m) return; if (!(x > 0)) return toast("Type a number");
  m.v = Math.round(x * 10) / 10; n4save({ meas: c.meas }); haptic(); closeSheet(); renderPage(true); };
ACT.n4mrm = el => { const c = n4c(), id = el.dataset.id; n4save({ meas: c.meas.filter(x => x.id !== id), dash: c.dash.filter(x => x !== "b-" + id) }); haptic(); closeSheet(); renderPage(true); };
ACT.n4madd = () => {
  n4openSheet("Add a measurement", "", '<div class="n4-ed"><label>Name<input id="n4mn" placeholder="For example Hips, Forearm, Neck"></label><p class="n4-edh">Body part for its picture</p><div class="n4-parts">'
    + Object.keys(N4PART).map((p, i) => '<button class="n4-part' + (i ? "" : " n4-on") + '" data-a="n4mpart" data-p="' + p + '"><img src="r4/c-' + p + '.webp" alt=""><span>' + N4PART[p] + "</span></button>").join("")
    + '</div><button class="n4-edsave" data-a="n4maddsave">Add</button></div>');
};
ACT.n4mpart = el => { $$("#sheet .n4-part").forEach(b => b.classList.toggle("n4-on", b === el)); const n = $("#n4mn"); if (n && !n.value) n.placeholder = N4PART[el.dataset.p]; };
ACT.n4maddsave = () => {
  const on = $("#sheet .n4-part.n4-on"), p = on ? on.dataset.p : "waist", n = $("#n4mn").value.trim() || N4PART[p], c = n4c();
  c.meas.push({ id: "x" + Date.now().toString(36), n, p, v: 0 }); n4save({ meas: c.meas }); haptic(); closeSheet(); renderPage(true); toast(n + " added");
};

// ---------- Customize Dashboard: nothing fixed, drag to move, minus to remove, plus to add ----------
function n4catalog(c) {
  const L = {
    score: ["Training score", "n4-k-score", "ring"], sets: ["Sets", "n4-k-sets", "bars"], ex: ["Exercises", "n4-k-ex", "bars"], weigh: ["Morning weigh-in", "n4-k-weigh", "dot"],
    work: ["Workouts", "n4-k-work", "bars"], weighin: ["Weigh-in", "n4-k-weigh", "cal"], scale: ["Scale weight", "n4-k-scale", "line"],
    steps: ["Steps", "n4-k-steps", "bars"], sleep: ["Sleep", "n4-k-sleep", "moon"], records: ["Records", "n4-k-rec", "cup"],
    "h-ins": ["Insights & analytics", "n4-k-quiet", "title"], "h-body": ["Body metrics", "n4-k-quiet", "title"] };
  Object.keys(N4MUS).forEach(k => { L["m-" + k] = [N4MUS[k], "n4-k-body", "img:" + k, "Sets for one muscle"]; });
  c.meas.forEach(m => { L["b-" + m.id] = [m.n, "n4-k-body", "img:" + (N4PART[m.p] ? m.p : "waist"), "Body measurement"]; });
  return L;
}
const N4WIDE = { score: 1, weigh: 1, scale: 1, "h-ins": 1, "h-body": 1 };
function n4glyph(g) {
  if (g.startsWith("img:")) return '<img src="r4/c-' + g.slice(4) + '.webp" alt="">';
  const s = { ring: '<circle cx="12" cy="12" r="7" fill="none" stroke="var(--c)" stroke-width="3"/>', bars: '<path d="M6 18v-6M10 18V8M14 18v-8M18 18V6" stroke="var(--c)" stroke-width="2.4" stroke-linecap="round"/>',
    dot: '<circle cx="12" cy="12" r="4.5" fill="var(--c)"/>', cal: '<g fill="var(--c)"><circle cx="7" cy="9" r="1.8"/><circle cx="12" cy="9" r="1.8"/><circle cx="17" cy="9" r="1.8"/><circle cx="7" cy="15" r="1.8"/><circle cx="12" cy="15" r="1.8" opacity=".4"/><circle cx="17" cy="15" r="1.8"/></g>',
    line: '<path d="M4 15l5-4 4 3 7-6" fill="none" stroke="var(--c)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>', moon: '<path d="M16 15.5A6.5 6.5 0 0 1 9.5 6a6.5 6.5 0 1 0 6.5 9.5z" fill="var(--c)"/>',
    cup: '<path d="M8 5h8v4a4 4 0 0 1-8 0zM12 13v4M9 19h6M8 7H5a3 3 0 0 0 3 3M16 7h3a3 3 0 0 1-3 3" fill="none" stroke="var(--c)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    title: '<path d="M6 9h12M6 13h8" stroke="var(--l2)" stroke-width="2.2" stroke-linecap="round"/>' }[g] || "";
  return '<svg viewBox="0 0 24 24">' + s + "</svg>";
}
N4V.n4cust = () => {
  const c = n4c(), L = n4catalog(c), on = c.dash.filter(id => L[id]);
  const prev = '<div class="n4-cpv">' + on.map(id => '<i class="' + L[id][1] + (N4WIDE[id] ? " n4-pw" : "") + (L[id][2] === "title" ? " n4-pt" : "") + '"><span>' + n4glyph(L[id][2]) + "</span>" + esc(L[id][0]) + "</i>").join("") + "</div>";
  let h = '<div class="n4-cpvw">' + prev + '</div><p class="n4-sgf">Hold the lines on the right and drag to move a card. Nothing is fixed.</p>';
  h += '<p class="n4-sgh">On your Dashboard</p><div class="n4-sgp n4-cl" id="n4cl">' + on.map(id => '<div class="n4-cr ' + L[id][1] + '" data-id="' + id + '"><button class="n4-crm" data-a="n4crm" data-id="' + id + '" aria-label="Remove"></button><span class="n4-cic">' + n4glyph(L[id][2]) + '</span><span class="n4-st">' + esc(L[id][0]) + (L[id][3] ? "<small>" + L[id][3] + "</small>" : "") + '</span><span class="n4-chd" aria-label="Move"><i></i><i></i><i></i></span></div>').join("") + "</div>";
  const groups = [["Activity", ["score", "sets", "ex", "weigh", "work", "weighin", "scale", "steps", "sleep", "records"]], ["Muscles", Object.keys(N4MUS).map(k => "m-" + k)],
    ["Body measurements", c.meas.map(m => "b-" + m.id)], ["Section titles", ["h-ins"]]];
  groups.forEach(([g, ids]) => {
    const rest = ids.filter(id => L[id] && !c.dash.includes(id)); if (!rest.length && g !== "Body measurements") return;
    h += '<p class="n4-sgh">' + g + '</p><div class="n4-sgp">' + rest.map(id => '<button class="n4-cr ' + L[id][1] + '" data-a="n4cadd" data-id="' + id + '"><span class="n4-cp"></span><span class="n4-cic">' + n4glyph(L[id][2]) + '</span><span class="n4-st">' + esc(L[id][0]) + "</span></button>").join("")
      + (g === "Body measurements" ? '<button class="n4-sr n4-blue" data-a="n4madd"><span class="n4-st">Add a measurement</span></button>' : "") + "</div>";
  });
  h += n4grp(n4row("Reset to the standard layout", "", "n4creset", { blue: true }));
  return n4pg("n4cust", "Customize Dashboard", h, '<a class="n4-done" data-a="pageBack">Done</a>');
};
ACT.n4crm = el => { const c = n4c(), id = el.dataset.id, row = el.closest(".n4-cr");
  const go = () => { n4save({ dash: c.dash.filter(x => x !== id) }); renderPage(true); };
  haptic(); if (row) { row.classList.add("n4-out"); setTimeout(go, 220); } else go(); };
ACT.n4cadd = el => { const c = n4c(), id = el.dataset.id; if (!c.dash.includes(id)) c.dash.push(id);
  if (id.startsWith("m-") && !c.mus.includes(id.slice(2))) c.mus.push(id.slice(2)); n4save({ dash: c.dash, mus: c.mus }); haptic(); renderPage(true); };
ACT.n4creset = () => { n4save({ dash: N4DASH0.slice(), mus: ["lats", "sidedelts"] }); haptic(); renderPage(true); toast("Back to the standard layout"); };
// drag by the handle (touch and mouse)
(function n4cdrag() {
  let row = null, list = null, y0 = 0, ph = null, rows = [], H = 0, top0 = 0;
  const down = e => {
    const hd = e.target.closest && e.target.closest(".n4-chd"); if (!hd) return;
    row = hd.closest(".n4-cr"); list = row.parentElement; e.preventDefault();
    const y = (e.touches ? e.touches[0] : e).clientY, r = row.getBoundingClientRect(); y0 = y; H = r.height; top0 = r.top;
    ph = document.createElement("div"); ph.className = "n4-cph"; ph.style.height = H + "px"; list.insertBefore(ph, row);
    row.classList.add("n4-lift"); row.style.width = r.width + "px"; row.style.top = r.top + "px"; row.style.left = r.left + "px";
    document.body.appendChild(row); row.style.position = "fixed"; haptic();
  };
  const move = e => {
    if (!row) return; if (e.cancelable) e.preventDefault();
    const y = (e.touches ? e.touches[0] : e).clientY; row.style.top = (top0 + y - y0) + "px";
    const mid = top0 + y - y0 + H / 2; rows = [...list.children].filter(x => x !== ph);
    let before = null; for (const r of rows) { const b = r.getBoundingClientRect(); if (mid < b.top + b.height / 2) { before = r; break; } }
    if (before !== ph.nextSibling) { list.insertBefore(ph, before); haptic && navigator.vibrate && navigator.vibrate(4); }
  };
  const up = () => {
    if (!row) return; row.classList.remove("n4-lift"); row.style.cssText = ""; list.insertBefore(row, ph); ph.remove();
    const ids = [...list.querySelectorAll(".n4-cr")].map(x => x.dataset.id); row = null;
    n4save({ dash: ids }); renderPage(true);
  };
  document.addEventListener("touchstart", down, { passive: false }); document.addEventListener("mousedown", down);
  document.addEventListener("touchmove", move, { passive: false }); document.addEventListener("mousemove", move);
  document.addEventListener("touchend", up); document.addEventListener("mouseup", up);
})();

// ---------- first time: which muscles do you want to track? ----------
function n4askMuscles() {
  const c = n4c(); let seen = false; try { seen = localStorage.getItem("nitfit:musAsked") === "1"; } catch (_) {}
  if (c.musAsked || seen || SHEET || PAGE) return;
  // 14.9 (Nit): once only, even if it is closed with the X
  try { localStorage.setItem("nitfit:musAsked", "1"); } catch (_) {}
  n4save({ musAsked: true });
  n4openSheet("Which muscles do you want to track?", "Each one gets a card with its sets for the last 7 days. You can change this any time in Settings.",
    '<div class="n4-mgrid">' + Object.keys(N4MUS).map(k => '<button class="n4-mgc' + (c.mus.includes(k) ? " n4-on" : "") + '" data-a="n4mgt" data-k="' + k + '"><img src="r4/c-' + k + '.webp" alt=""><span>' + N4MUS[k] + "</span>" + N4CHK + "</button>").join("")
    + '</div><button class="big" style="margin-top:16px" data-a="n4mgdone">Done</button>', { tall: true, name: "n4mus" });
}
ACT.n4mgt = el => el.classList.toggle("n4-on");
ACT.n4mgdone = () => {
  const pick = $$("#sheet .n4-mgc.n4-on").map(b => b.dataset.k), c = n4c();
  const ids = pick.map(k => "m-" + k), keep = c.dash.filter(x => !x.startsWith("m-") || ids.includes(x)), add = ids.filter(x => !keep.includes(x));
  const at = keep.reduce((j, x, i) => x.startsWith("m-") ? i : j, keep.indexOf("weighin")); keep.splice(at + 1, 0, ...add);
  n4save({ mus: pick, dash: keep, musAsked: true }); haptic(); closeSheet(); render();
};
setTimeout(() => { try { if (TAB === "dashboard") n4askMuscles(); } catch (_) {} }, 1600);

// ---------- 14.9: press and hold a Dashboard card: it lifts, the rest blurs, and a menu offers Edit and Hide (like Apple Fitness) ----------
let N4LP = null, N4LPAT = 0;
const N4PEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1z"/></svg>';
const N4MIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M8 12h8"/></svg>';
function n4fam(id) {
  if (id.startsWith("m-")) return "muscles";
  if (id.startsWith("b-")) return "body";
  if (id.startsWith("h-")) return null;
  return "activity";
}
function n4lpOpen(card) {
  const id = card.dataset.cid; if (!id) return;
  const r = card.getBoundingClientRect(), fam = n4fam(id);
  N4LP = { id, card }; N4LPAT = Date.now(); haptic(); if (navigator.vibrate) navigator.vibrate(12);
  const root = document.createElement("div"); root.id = "n4lp";
  const M = $("#main").getBoundingClientRect(), mw = 250, below = r.bottom + 130 < window.innerHeight - 20;
  const right = r.left + r.width / 2 > M.left + M.width / 2, left = Math.min(Math.max(right ? r.right - mw : r.left, M.left + 12), M.right - mw - 12);
  const mTop = below ? r.bottom + 10 : r.top - 10 - (fam ? 112 : 58);
  root.innerHTML = '<div class="n4-lpbg" data-a="n4lpClose"></div><div class="n4 n4-shc n4-lpc" style="left:' + r.left + "px;top:" + r.top + "px;width:" + r.width + "px;height:" + r.height + 'px"></div>'
    + '<div class="n4 n4-shc n4-lpm" style="left:' + left + "px;top:" + mTop + "px;width:" + mw + "px;transform-origin:" + (right ? "100%" : "0%") + (below ? " 0" : " 100%") + '"><div class="n4-lpmi">'
    + (fam ? '<button data-a="n4lpEdit">' + N4PEN + "<span>Edit</span></button>" : "") + '<button class="n4-red" data-a="n4lpHide">' + N4MIN + "<span>Hide</span></button></div></div>";
  const clone = card.cloneNode(true); clone.removeAttribute("data-a"); clone.querySelectorAll("[data-a]").forEach(x => x.removeAttribute("data-a"));
  clone.style.width = "100%"; clone.style.height = "100%"; clone.style.margin = "0";
  root.querySelector(".n4-lpc").appendChild(clone);
  document.body.appendChild(root); card.style.visibility = "hidden";
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add("on")));
}
function n4lpClose(after) {
  const root = $("#n4lp"); if (!root) { if (after) after(); return; }
  root.classList.remove("on"); const c = N4LP && N4LP.card;
  setTimeout(() => { root.remove(); if (c) c.style.visibility = ""; N4LP = null; if (after) after(); }, 260);
}
ACT.n4lpClose = () => n4lpClose();
ACT.n4lpHide = () => { const id = N4LP && N4LP.id; if (!id) return; haptic();
  n4lpClose(() => { const c = n4c(); n4save({ dash: c.dash.filter(x => x !== id) }); render(); toast("Hidden. Add it back in Customize Dashboard"); }); };
ACT.n4lpEdit = () => { const id = N4LP && N4LP.id; if (!id) return; haptic(); n4lpClose(() => n4addCard(n4fam(id), id)); };
(function n4lpBind() {
  let t = null, x0 = 0, y0 = 0, el = null;
  const start = (e, x, y) => {
    const c = e.target.closest && e.target.closest("#main .n4-dg > [data-cid]"); if (!c || $("#n4lp")) return;
    el = c; x0 = x; y0 = y; clearTimeout(t); el.classList.add("n4-press");
    t = setTimeout(() => { if (el) { el.classList.remove("n4-press"); n4lpOpen(el); el = null; } }, 480);
  };
  const move = (x, y) => { if (el && Math.hypot(x - x0, y - y0) > 9) { clearTimeout(t); el.classList.remove("n4-press"); el = null; } };
  const end = () => { clearTimeout(t); if (el) el.classList.remove("n4-press"); el = null; };
  document.addEventListener("touchstart", e => start(e, e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  document.addEventListener("touchmove", e => move(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  document.addEventListener("touchend", end); document.addEventListener("touchcancel", end);
  document.addEventListener("mousedown", e => { if (e.button === 0) start(e, e.clientX, e.clientY); });
  document.addEventListener("mousemove", e => move(e.clientX, e.clientY)); document.addEventListener("mouseup", end);
  // the tap that ends a long press does not also open the card
  document.addEventListener("click", e => { if (Date.now() - N4LPAT < 700 && !(e.target.closest && e.target.closest("#n4lp"))) { e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener("contextmenu", e => { if (e.target.closest && e.target.closest("#main .n4-dg > [data-cid]")) e.preventDefault(); });
})();

// ---------- 14.9: Add Card sheet (Edit opens it on that card's kind): swipe through the cards, then Add Card ----------
const N4FAM = {
  activity: ["Activity", "Cards for your training, weigh-ins, steps and sleep.", () => ["score", "sets", "ex", "weigh", "work", "weighin", "scale", "steps", "sleep", "records"]],
  muscles: ["Muscles", "Sets for one muscle over the last 7 days, with the muscle lit up.", () => Object.keys(N4MUS).map(k => "m-" + k)],
  body: ["Body measurements", "Your latest measurement, with that part of the body lit up.", c => c.meas.map(m => "b-" + m.id)] };
let N4AC = null;
function n4cardHtml(id, c) {
  const h = id === "sets" || id === "ex" ? n4dayCard(id) : N4STOCK[id] != null ? N4STOCK[id] : n4card(id, c);
  return h.replace("@WKCARD@", n4wkBody(true)).replace("@WSUB@", "Your weight this morning").replace("@WRV@", '<span class="n4-wlog">Log</span>')
    .replace(/ data-a="[^"]*"/g, "").replace(/ data-k="[^"]*"/g, "");
}
function n4addCard(fam, startId) {
  const F = N4FAM[fam]; if (!F) return; const c = n4c(), ids = F[2](c).filter(id => n4cardHtml(id, c)), i0 = Math.max(0, ids.indexOf(startId));
  N4AC = { fam, ids, i: i0, from: startId };
  const pages = ids.map(id => '<div class="n4-acpg"><div class="n4-acv' + (N4WIDE[id] ? " n4-acw" : "") + '"><div class="n4-dg">' + n4cardHtml(id, c).replace(/^(\s*<(?:a|div|h2)\b)/, "$1 data-pv") + "</div></div></div>").join("");
  n4openSheet(F[0], F[1], '<div class="n4-ac"><div class="n4-acs" id="n4acs">' + pages + '</div><div class="n4-acd" id="n4acd">' + ids.map((_, i) => "<i" + (i === i0 ? ' class="n4-on"' : "") + "></i>").join("")
    + '</div><p class="n4-acp" id="n4acp"></p><button class="n4-edsave" id="n4acb" data-a="n4acAdd">Add Card</button></div>', { tall: true, name: "n4ac" });
  const sc = $("#n4acs"); sc.scrollLeft = i0 * sc.clientWidth; n4acSync();
  sc.addEventListener("scroll", () => { const i = Math.round(sc.scrollLeft / Math.max(1, sc.clientWidth)); if (i !== N4AC.i) { N4AC.i = i; n4acSync(); } }, { passive: true });
  ringAnim($("#sheet"));
}
function n4acSync() {
  if (!N4AC) return; const id = N4AC.ids[N4AC.i], on = n4c().dash.includes(id);
  $$("#n4acd i").forEach((d, k) => d.classList.toggle("n4-on", k === N4AC.i));
  const p = $("#n4acp"), b = $("#n4acb"); if (p) p.textContent = on ? "Previously Added" : ""; if (b) { b.textContent = on ? "Added" : "Add Card"; b.classList.toggle("n4-dis", on); }
}
ACT.n4acAdd = () => {
  if (!N4AC) return; const id = N4AC.ids[N4AC.i], c = n4c(); if (c.dash.includes(id)) return;
  const at = c.dash.indexOf(N4AC.from); c.dash.splice(at >= 0 ? at + 1 : c.dash.length, 0, id);
  if (id.startsWith("m-") && !c.mus.includes(id.slice(2))) c.mus.push(id.slice(2));
  n4save({ dash: c.dash, mus: c.mus }); haptic(); closeSheet(); N4AC = null; render(); toast("Card added");
};


// ---------- 14.9.2: Workout logging, redrawn in Apple's settings style (same options as before) ----------
N4V.n4wlog = () => {
  const row = r => n4row(r[1], "", "setTog", { attr: ' data-k="' + r[0] + '" data-def="' + (r[4] ? 1 : 0) + '"', sub: r[2], right: '<span class="n4-tg' + (setOn(r[0], r[4]) ? " n4-on" : "") + '"></span>' });
  const gen = WSET.slice(1, WSET.findIndex(r => r.length === 1 && r[0] === "Display")), disp = WSET.slice(WSET.findIndex(r => r.length === 1 && r[0] === "Display") + 1);
  const vol = S.settings.vol == null ? .6 : S.settings.vol, lv = [["0", "Off"], ["0.35", "Soft"], ["0.6", "Normal"], ["1", "Loud"]], i = Math.max(0, lv.findIndex(x => Math.abs(vol - +x[0]) < .01));
  let h = n4grp(gen.map(row).join(""), "During a set", "These change how sets fill in and move while you train.");
  h += n4grp(disp.map(row).join(""), "Screen");
  h += '<p class="n4-sgh">Rest chime</p><div class="n4-wseg"><i style="transform:translateX(' + (i * 100) + '%)"></i>' + lv.map((x, k) => '<button data-a="setVol" data-v="' + x[0] + '" class="' + (k === i ? "n4-on" : "") + '">' + x[1] + "</button>").join("") + "</div>"
    + '<p class="n4-sgf">Plays when the rest timer ends.</p>';
  return n4pg("n4wlog", "Workout logging", h);
};

// ---------- 14.9.2: tap anywhere else and a picked bar or day lets go (Nit: everywhere) ----------
document.addEventListener("pointerdown", e => {
  const t = e.target, in_ = sel => !!(t.closest && t.closest(sel));
  if ((N4DSEL.sets != null || N4DSEL.ex != null) && !in_(".n4-dcard,.n4-wkcard")) { ["sets", "ex"].forEach(k => { if (N4DSEL[k] != null) { N4DSEL[k] = null; n4dayRedraw(k); } }); }
  if (typeof N4WKSEL !== "undefined" && N4WKSEL != null && !in_(".n4-dcard,.n4-wkcard")) { N4WKSEL = null; n4wkRedraw(); }
  if (N4MSEL != null && !in_(".n4-mbars")) { const b = $(".n4-mbars"); if (b) n4mShow(b, null); else N4MSEL = null; }
  const k = PAGE && PAGE.kind;
  if (k && N4P[k] && N4P[k].i && !in_(".n4-pl") && !in_(".n4-seg")) { const st = n4st(k); if (st.pick != null) { st.pick = null; N4STILL = true; n4redraw(); N4STILL = false; } }
}, true);

// ---------- 14.9.2: Change photo, our own picker, so the new picture shows at once everywhere ----------
ACT.pickAvatar = () => {
  let f = $("#n4avIn");
  if (!f) {
    f = document.createElement("input"); f.type = "file"; f.accept = "image/*"; f.id = "n4avIn";
    f.style.cssText = "position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0"; document.body.appendChild(f);
    f.addEventListener("change", () => {
      const file = f.files && f.files[0]; f.value = ""; if (!file) return;
      const u = URL.createObjectURL(file), im = new Image();
      im.onload = () => {
        const c = document.createElement("canvas"), N = 320, k = Math.min(im.width, im.height); c.width = c.height = N;
        c.getContext("2d").drawImage(im, (im.width - k) / 2, (im.height - k) / 2, k, k, 0, 0, N, N); URL.revokeObjectURL(u);
        addEvent("settings.upserted", { avatar: c.toDataURL("image/jpeg", .85) }); haptic();
        $$(".n4-edav .n4-pav").forEach(a => { a.outerHTML = n4avatar(72); });          // the Edit profile sheet
        const keepPs = N4PS; render(); if (keepPs) n4psOpen(keepPs === "full");        // the Dashboard picture and the profile
        toast("Photo updated");
      };
      im.onerror = () => { URL.revokeObjectURL(u); toast("That picture could not be opened"); };
      im.src = u;
    });
  }
  f.click();
};
