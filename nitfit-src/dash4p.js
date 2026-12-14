// ===== 14.8: Profile, Settings, Customize Dashboard, Body details (Nit, 14 Dec 2026) =====
// Profile: a sheet from the round picture on the Dashboard, opens to about 80% (drag up for full).
// Settings, Customize Dashboard and Body details are pages. Everything you change is saved with the
// rest of your data (settings.upserted, key "n4"), so backups carry it too. Numbers are sample data.

const N4DASH0 = ["score", "sets", "ex", "weigh", "h-ins", "work", "weighin", "m-lats", "m-sidedelts", "h-body", "scale"];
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
    dash: c.dash || N4DASH0.slice(),
    mus: c.mus || ["lats", "sidedelts"], musAsked: !!c.musAsked,
    body: Object.assign({ h: 176, bd: "", sex: "", w0: 63.4, wg: 72, unit: "in" }, c.body || {}),
    meas: c.meas || N4MEAS0.map(x => Object.assign({}, x)),
    notif: Object.assign({}, N4NOTIF0, c.notif || {}),
    conn: c.conn || {},
    goal: c.goal || 6, split: c.split || 6, rest: c.rest || 2,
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
  let streak = 0, w = n4add(N4TODAY, -((new Date(N4TODAY + "T12:00").getDay() + 6) % 7));   // Monday this week
  if (!days.some(d => d >= w)) w = n4add(w, -7);
  while (days.some(d => d >= w && d <= n4add(w, 6))) { streak++; w = n4add(w, -7); }
  N4HIST = { day, days, mus7, mus26, best, first, nSess, streak, sets: days.reduce((a, d) => a + day[d], 0) };
  return N4HIST;
}

// ---------- the dashboard, in your order ----------
function n4layout(h) {
  const i = h.indexOf('<div class="n4-dg">'), j = h.indexOf("<!--end-->"); if (i < 0 || j < 0) return h;
  const inner = h.slice(i + 19, j), stock = {};
  inner.replace(/<!--c:([\w-]+)-->([\s\S]*?)<!--\/c-->/g, (_, id, html) => { stock[id] = html; return ""; });
  const c = n4c(); let out = "";
  c.dash.forEach(id => { out += stock[id] != null ? stock[id] : n4card(id, c); });
  return h.slice(0, i + 19) + out + h.slice(j);
}
function n4wkmini(vals, ti) {
  const mx = Math.max(1, ...vals) * 1.1;
  return '<div class="n4-wk"><div class="n4-wp">' + vals.map(v => "<i>" + (v ? '<em style="height:' + Math.round(v / mx * 100) + '%"></em>' : "") + "</i>").join("")
    + '</div><div class="n4-wx">' + "MTWTFSS".split("").map((l, k) => "<span" + (k === ti ? ' class="n4-on"' : "") + ">" + l + "</span>").join("") + "</div></div>";
}
function n4thisWeek() { const m0 = n4add(N4TODAY, -((new Date(N4TODAY + "T12:00").getDay() + 6) % 7)); return [...Array(7)].map((_, k) => n4add(m0, k)); }
function n4sleep(d) { if (d > N4TODAY) return 0; let a = (+d.replace(/-/g, "") * 7919) >>> 0; a = (a * 1664525 + 1013904223) >>> 0; return 6.1 + (a / 4294967296) * 2.1; }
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
  const score = .8;   // this week's Training score, the same as the Training score card on the Dashboard
  let h = '<div class="n4-psg"><i></i></div>'
    + '<div class="n4-pstop"><button class="n4-circ" data-a="n4psClose" aria-label="Close">' + N4X + '</button><b class="n4-psu">' + esc(c.prof.user) + '</b><button class="n4-circ" data-a="n4set" aria-label="Settings">' + N4DOTS + "</button></div>";
  // header, Instagram's order: picture on the left, name and the numbers beside it
  h += '<div class="n4-pshead"><button class="n4-psav n4-k-score" data-a="n4editProf" aria-label="Edit profile"><span class="n4-psring">' + n4dial(98, 4, Math.max(.06, score), "n4-k-score") + "</span>" + n4avatar(80) + "</button>"
    + '<div class="n4-psr"><b class="n4-psn">' + esc(c.prof.name) + '</b><div class="n4-psst">'
    + "<div><b>" + n4n(H.days.length) + "</b><span>workouts</span></div><div><b>" + n4n(H.sets) + "</b><span>sets</span></div><div><b>" + H.streak + "</b><span>week streak</span></div></div></div></div>";
  h += '<p class="n4-psbio">Lifting since ' + N4MON[+sp[1] - 1] + " " + sp[0] + (c.prof.goal ? '<br><span class="n4-psgoal">Goal</span> ' + esc(c.prof.goal) : "") + "</p>";
  h += '<div class="n4-psbtn"><button data-a="n4editProf">Edit profile</button><button data-a="n4share">Share profile</button></div>';
  // Training year: every day of the last 26 weeks, one dot each (new orange; more sets, brighter)
  const end = n4add(N4TODAY, 6 - ((new Date(N4TODAY + "T12:00").getDay() + 6) % 7)), start = n4add(end, -181);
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
  h += '<div class="n4-pscard"><b class="n4-pst">Training year</b><span class="n4-pss">Last 26 weeks</span><div class="n4-tym">' + mon + '</div><div class="n4-ty n4-k-score">' + dots + "</div>"
    + '<p class="n4-tyx">You trained <b>' + trained + " days</b>. Your longest run is <b>" + best + " weeks</b> in a row.</p></div>";
  // Since you started: three main lifts, first log against your best now
  const lifts = ["Back squat", "Flat bench press", "Lat pulldown"].filter(n => H.first[n] && H.best[n]);
  h += '<div class="n4-pscard"><b class="n4-pst">Since you started</b><span class="n4-pss">Your first log against your best now</span>'
    + lifts.map(n => '<div class="n4-psl"><div><b>' + n + "</b><span>Started at " + H.first[n].kg + " kg × " + H.first[n].r + '</span></div><em><b>' + H.best[n].kg + "<small> kg</small></b><span>+" + (H.best[n].kg - H.first[n].kg) + " kg</span></em></div>").join("") + "</div>";
  // Your habits: plain facts, no charts
  const mins = Object.values(N4DAY).filter(r => r.m).map(r => r.m), avg = mins.length ? Math.round(mins.reduce((a, b) => a + b, 0) / mins.length) : 0;
  const fav = Object.keys(H.nSess).sort((a, b) => H.nSess[b] - H.nSess[a])[0] || "--", top = Object.keys(H.mus26).sort((a, b) => H.mus26[b] - H.mus26[a])[0];
  h += '<div class="n4-pscard"><b class="n4-pst">Your habits</b><div class="n4-psh4"><div><span>Usual start</span><b>7:00 AM</b></div><div><span>Average session</span><b>' + avg + " min</b></div>"
    + "<div><span>Favourite exercise</span><b>" + esc(fav) + "</b></div><div><span>Most trained</span><b>" + (N4MUS[top] || "--") + "</b></div></div></div>";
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
(function () { const p = ACT.pickAvatar; if (!p) return; ACT.pickAvatar = el => { p(el); setTimeout(() => { if (N4PS) n4psOpen(N4PS === "full"); }, 900); }; })();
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
  b += n4grp(n4row("Workout logging", "", "wsettings") + n4row("Units", "kg, " + c.body.unit, "n4units"));
  const nc = N4CONN.filter(x => c.conn[x[0]]).length;
  b += n4grp(N4CONN.slice(0, 4).map(x => n4row(x[1], c.conn[x[0]] ? "Connected" : "", "n4conn", { attr: ' data-k="' + x[0] + '"', right: c.conn[x[0]] ? N4RCH : '<span class="n4-cbtn">Connect</span>' })).join("")
    + n4row("More apps and bands", nc ? nc + " connected" : "", "n4go", { attr: ' data-k="n4conns"' }), "Connections", "Tap Connect and NitFit starts reading your steps, sleep and heart rate.");
  b += n4grp(n4row("Back up my data", "", "backup", { blue: true, sub: esc(st.t || "") }) + n4row("Save a backup file", "", "exportFile", { blue: true }) + n4row("Load a backup file", "", "importFile", { blue: true })
    + n4row("Delete account", "", "n4del", { blue: true }), "Your data");
  b += n4grp(n4row("Send feedback", "", "n4soon", { blue: true }));
  b += '<p class="n4-afoot">NitFit ' + APP_VERSION + "</p>";
  return n4pg("n4set", "Settings", b);
};
ACT.n4set2 = ACT.n4set;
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
  if (!c.conn[k]) { c.conn[k] = true; n4save({ conn: c.conn }); haptic(); toast(name + " connected"); renderPage(true); return; }
  n4openSheet(name, "", '<div class="n4-pk1"><div class="n4-sr"><span class="n4-st">Status</span><em>Connected</em></div><div class="n4-sr"><span class="n4-st">Reads</span><em>Steps, sleep, heart rate</em></div></div>'
    + '<button class="big soft" style="margin-top:14px" data-a="n4disc" data-k="' + k + '">Disconnect</button>');
};
ACT.n4disc = el => { const c = n4c(); delete c.conn[el.dataset.k]; n4save({ conn: c.conn }); haptic(); closeSheet(); renderPage(true); };
N4V.n4conns = () => { const c = n4c();
  return n4pg("n4conns", "Apps and bands", n4grp(N4CONN.map(x => n4row(x[1], c.conn[x[0]] ? "Connected" : "", "n4conn", { attr: ' data-k="' + x[0] + '"', right: c.conn[x[0]] ? N4RCH : '<span class="n4-cbtn">Connect</span>' })).join(""), "", "NitFit only reads. It never writes to these apps.")); };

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
    ["Body measurements", c.meas.map(m => "b-" + m.id)], ["Section titles", ["h-ins", "h-body"]]];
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
  const c = n4c(); if (c.musAsked || SHEET || PAGE) return;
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
