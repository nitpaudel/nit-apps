// Side branch only: the look of the glass menu and the Trump card, over the real app, so he can see it before it is built.
const TC_FOIL = {
  legs: ["#fff0bf", "#ffc93f", "#b87f0e"],
  chest: ["#ffd3da", "#f0566f", "#97203f"],
  back: ["#e4e0ff", "#8f86ff", "#4338b8"],
};
let tcN = 0;
// 30 thin loops, one for each second of the hold. lit = how many are bright
const tcSeal = (id, lit, cx, cy, k) => {
  let h = "";
  for (let q = 0; q < 30; q++)
    h +=
      '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + 50 * k + '" ry="' + 19 * k + '" transform="rotate(' + (q * 6 - 90) + " " + cx + " " + cy +
      ')" fill="none" stroke="url(#' + id + ')" stroke-width="' + (q < lit ? 0.85 : 0.5) * k + '" opacity="' + (q < lit ? 0.95 : 0.2) + '"/>';
  return h;
};
const tcDefs = (id, f) =>
  '<linearGradient id="' + id + '" x1="0" y1="0" x2="138" y2="200" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="' + f[0] +
  '"/><stop offset=".45" stop-color="' + f[1] + '"/><stop offset=".72" stop-color="' + f[2] + '"/><stop offset="1" stop-color="' + f[1] + '"/></linearGradient>';
function tcCard(kind, lit, edge) {
  const id = "tcf" + ++tcN,
    f = TC_FOIL[kind],
    T = '<path d="M14 17h14M21 17v16M17.5 33h7" stroke="url(#' + id + ')" stroke-width="2.2" stroke-linecap="round" fill="none"/>';
  return (
    '<svg class="tc" viewBox="0 0 138 200" xmlns="http://www.w3.org/2000/svg"><defs>' + tcDefs(id, f) +
    '<linearGradient id="' + id + 'b" x1="0" y1="0" x2=".75" y2="1"><stop offset="0" stop-color="#2b2b31"/><stop offset=".4" stop-color="#151518"/><stop offset="1" stop-color="#0a0a0c"/></linearGradient>' +
    '<linearGradient id="' + id + 's" x1="0" y1="0" x2="1" y2=".9"><stop offset=".18" stop-color="#fff" stop-opacity="0"/><stop offset=".36" stop-color="#fff" stop-opacity=".13"/><stop offset=".5" stop-color="#fff" stop-opacity=".02"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
    '<rect x=".5" y=".5" width="137" height="199" rx="19" fill="url(#' + id + 'b)" stroke="#fff" stroke-opacity=".22" stroke-width=".7"/>' +
    '<rect x="6.5" y="6.5" width="125" height="187" rx="13.5" fill="none" stroke="url(#' + id + ')" stroke-width=".7" opacity=".65"/>' +
    T + '<g transform="rotate(180 69 100)">' + T + "</g>" + tcSeal(id, lit, 69, 100, 1) +
    '<rect x=".5" y=".5" width="137" height="199" rx="19" fill="url(#' + id + 's)"/>' +
    (edge ? '<path d="M69 .8H118A19 19 0 0 1 137.2 20V180A19 19 0 0 1 118 199.2H20A19 19 0 0 1 .8 180V20A19 19 0 0 1 20 .8H69" pathLength="1" fill="none" stroke="' + f[1] + '" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="' + edge + ' 2"/>' : "") +
    "</svg>"
  );
}
const tcEmblem = (kind, lit) => {
  const id = "tcf" + ++tcN;
  return '<svg class="tc" viewBox="14 45 110 110"><defs>' + tcDefs(id, TC_FOIL[kind]) + "</defs>" + tcSeal(id, lit, 69, 100, 1) + "</svg>";
};

// ----- the shorter plan: from his own log, set by set. This part is meant to go into the app as it is -----
// how long one set of this exercise really takes him, rest included: the middle gap between two sets of it in his log
function trumpSetMinutes(exId) {
  const by = {};
  Object.values(S.sets).forEach(x => {
    if (x.exId === exId && !x.w && x.ts) (by[x.sessionId] = by[x.sessionId] || []).push(Date.parse(x.ts));
  });
  const gaps = [];
  Object.values(by).slice(-8).forEach(t => {
    t.sort((a, b) => a - b);
    for (let i = 1; i < t.length; i++) if (t[i] - t[i - 1] > 40000 && t[i] - t[i - 1] < 420000) gaps.push((t[i] - t[i - 1]) / 60000);
  });
  const own = ((getEx(exId) || {}).rest || 90) / 60 + 0.7;
  if (gaps.length < 4) return own;
  gaps.sort((a, b) => a - b);
  return Math.max(1.2, Math.min(4.5, gaps[gaps.length >> 1]));
}
function trumpPlan(s, minutes) {
  const items = s.items,
    N = items.length,
    ex = items.map(it => getEx(it.ex) || {}),
    tags = items.map(it => tagsOf(it.ex)),
    min = items.map(it => trumpSetMinutes(it.ex)),
    left = items.map(it => Math.max(0, it.n - Object.keys(loggedByIdx(s, it.ex)).length)),
    week = {},
    here = {};
  const count = (map, ids, n) => ids.forEach((m, q) => (map[m] = (map[m] || 0) + n * (q ? 0.5 : 1)));
  setsIn(addDays(s.d, -6), s.d).forEach(x => count(x.sessionId === s.id ? here : week, tagsOf(x.exId), 1));
  const weak = brainProfile().weak || [],
    need = m => ((week[m] || 0) < 4 ? 1.35 : (week[m] || 0) < 10 ? 1.1 : 0.9) * (weak.includes(m) ? 1.2 : 1) * (["Neck", "Forearms", "Abs", "Obliques"].includes(m) && !weak.includes(m) ? 0.65 : 1),
    small = i => ex[i].kind !== "c";
  // two small exercises for different muscles share their rest
  const pairsOf = n => {
    const used = {},
      out = [];
    for (let a = 0; a < N; a++)
      for (let b = a + 1; b < N && !used[a]; b++)
        if (n[a] && n[b] && !used[b] && small(a) && small(b) && !tags[a].some(m => tags[b].includes(m))) {
          used[a] = used[b] = 1;
          out.push([a, b]);
        }
    return out;
  };
  const time = n =>
    n.reduce((t, k, i) => t + (k ? 1.2 + k * min[i] : 0), Object.keys(here).length ? 0 : 3) -
    pairsOf(n).reduce((t, [a, b]) => t + Math.min(n[a], n[b]) * 0.42 * (min[a] + min[b]), 0);
  // what one more set is worth: the first sets of a muscle count most, and a muscle that is behind this week counts more
  const worth = (n, i) => {
    const h = Object.assign({}, here);
    n.forEach((k, j) => count(h, tags[j], k));
    return tags[i].reduce((t, m, q) => t + ((q ? 0.5 : 1) * need(m)) / (1 + 0.55 * (h[m] || 0)), 0);
  };
  const n = items.map(() => 0),
    big = items.findIndex((it, i) => left[i] && !small(i));
  if (big >= 0) n[big] = Math.min(2, left[big]);
  for (;;) {
    let best = -1,
      step = 1,
      top = 0;
    const t0 = time(n);
    for (let i = 0; i < N; i++) {
      if (n[i] >= left[i]) continue;
      const m = n.slice();
      // a new exercise comes in with two sets: walking to a machine for one set is a waste of time
      const add = n[i] ? 1 : Math.min(2, left[i]);
      m[i] += add;
      const t1 = time(m);
      if (t1 > minutes) continue;
      const v = (worth(n, i) + (add > 1 ? worth(m.map((k, j) => (j === i ? 1 : n[j])), i) : 0)) / Math.max(0.4, t1 - t0);
      if (v > top) {
        top = v;
        best = i;
        step = add;
      }
    }
    if (best < 0) break;
    n[best] += step;
  }
  const total = q => {
    const z = items.map(() => 0);
    let v = 0;
    q.forEach((k, i) => {
      for (let j = 0; j < k; j++) {
        v += worth(z, i);
        z[i]++;
      }
    });
    return v;
  };
  return { n, pairs: pairsOf(n), minutes: Math.round(time(n)), full: Math.round(left.reduce((t, k, i) => t + (k ? 1.2 + k * min[i] : 0), 3)), keep: total(n) / total(left), min };
}

const tcKind = () => exerciseKind(activeSession(), Math.max(0, openExercise));
function tcSheet(minutes, left) {
  const s = activeSession(),
    kind = tcKind(),
    P = trumpPlan(s, minutes),
    ex = P.n.filter(Boolean).length,
    sum = a => a.reduce((x, y) => x + y, 0),
    all = sum(s.items.map(x => x.n)),
    pair = {};
  P.pairs.forEach(([a, b], q) => ((pair[a] = "ABCD"[q] + "1"), (pair[b] = "ABCD"[q] + "2")));
  const box = (t, a, b, c, me) => '<div class="' + (me ? "me" : "") + '"><h4>' + t + "</h4><p>Exercises<b>" + a + "</b></p><p>Sets<b>" + b + "</b></p><p>Minutes<b>" + c + "</b></p></div>";
  const h =
    '<div class="tc-fan">' + tcCard(kind, 30) + (left > 1 ? tcCard(kind, 30) : '<div class="tc-slot"></div>') + "</div>" +
    '<p class="tc-h">Hold a card for 30 seconds to play it</p><p class="tc-s">' + (left > 1 ? "2 left this week" : "1 left this week, both are back on Sunday") + "</p>" +
    '<div class="n4"><div class="n4-seg tc-seg"><i class="n4-th" style="transform:translateX(' + [20, 30, 40, 50].indexOf(minutes) * 100 + '%)"></i>' +
    [20, 30, 40, 50].map(m => '<button class="' + (m === minutes ? "on" : "") + '">' + m + " min</button>").join("") + "</div></div>" +
    '<div class="tc-two">' + box("Full workout", s.items.length, all, P.full) + box("Trump card", ex, sum(P.n), P.minutes, 1) + "</div>" +
    '<div class="tc-l">' +
    s.items.map((it, i) => '<div class="' + (P.n[i] ? "" : "no") + '"><b>' + (pair[i] ? "<i>" + pair[i] + "</i>" : "") + esc(shortName((getEx(it.ex) || {}).n, 26)) + "</b><span>" + (P.n[i] ? (P.n[i] < it.n ? P.n[i] + " of " + it.n : P.n[i]) + " sets" : "Not today") + "</span></div>").join("") + "</div>";
  openSheet("", "", h, { ios: true, tall: true, name: "trump" });
}
function tcEmpty() {
  openSheet("", "", '<div class="tc-fan"><div class="tc-slot"></div><div class="tc-slot"></div></div><p class="tc-h">Both cards are played</p><p class="tc-s" style="margin-bottom:22px">Two new ones on Sunday</p>', { ios: true, name: "trump" });
}
const tcOver = html => {
  const d = document.createElement("div");
  d.className = "tc-hold";
  d.innerHTML = html;
  document.body.append(d);
  return d;
};
const tcHalo = k => '<div class="halo" style="background:radial-gradient(closest-side,color-mix(in srgb,var(--work) ' + k + '%,transparent),transparent)"></div>';
const tcVar = () => document.querySelector(".iw, [data-work]");
function tcHold(sec) {
  const d = tcOver(tcHalo(8 + sec * 0.9) + '<div class="big">' + tcCard(tcKind(), sec, sec / 30) + '</div><div class="w"><b>' + (30 - sec) + " seconds</b><span>Let go and nothing changes</span></div>");
  d.style.setProperty("--work", getComputedStyle(tcVar()).getPropertyValue("--work"));
}
// the card turns to dust from the top down and the dust rises. p from 0 to 1
function tcDust(p) {
  const d = tcOver(tcHalo(35 * (1 - p)) + "<canvas></canvas>");
  d.style.setProperty("--work", getComputedStyle(tcVar()).getPropertyValue("--work"));
  const cv = d.querySelector("canvas"),
    im = new Image(),
    W = innerWidth,
    X0 = W / 2 - 124,
    Y0 = 190;
  cv.width = W * 2;
  cv.height = innerHeight * 2;
  im.onload = () => {
    const c = cv.getContext("2d");
    c.scale(2, 2);
    const src = document.createElement("canvas");
    src.width = 496;
    src.height = 720;
    src.getContext("2d").drawImage(im, 0, 0, 496, 720);
    const Q = 4;
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let y = 0; y < 360; y += Q)
      for (let x = 0; x < 248; x += Q) {
        const a = rnd(),
          b = rnd(),
          t = Math.max(0, Math.min(1, (p * 1.75 - (y / 360) * 0.95 - a * 0.16) / 0.6));
        if (t >= 1) continue;
        const e = t * t,
          k = Q * (1 - 0.75 * t);
        c.globalAlpha = t ? (1 - t) * (0.35 + b * 0.65) : 1;
        c.drawImage(src, x * 2, y * 2, Q * 2, Q * 2, X0 + x + e * (b - 0.35) * 120, Y0 + y - e * (60 + a * 190), t ? k : Q + 0.3, t ? k : Q + 0.3);
      }
  };
  im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(tcCard(tcKind(), 30).replace('class="tc"', 'width="496" height="720"'));
}
function tcOn(minutes) {
  const P = trumpPlan(activeSession(), minutes),
    d = tcOver(tcHalo(30) + '<div class="tc-em">' + tcEmblem(tcKind(), 30) + '</div><div class="w" style="top:520px"><b>Trump card is on</b><span>' + P.n.filter(Boolean).length + " exercises, about " + P.minutes + ' minutes</span></div><button class="tc-go lgx">Start</button>');
  d.style.setProperty("--work", getComputedStyle(tcVar()).getPropertyValue("--work"));
  d.querySelector(".halo").style.top = "344px";
}
// the sign on the workout page
function tcSign(minutes) {
  const s = activeSession(),
    P = trumpPlan(s, minutes);
  editItems(items => {
    const keep = items.map((it, i) => Object.assign({}, it, { n: P.n[i], ss: undefined })).filter(it => it.n);
    items.splice(0, items.length, ...keep);
  });
  openExercise = 0;
  renderPage();
  const m = document.querySelector(".iw-mn"),
    b = document.createElement("div");
  b.className = "tc-on lgx";
  b.innerHTML = tcEmblem(tcKind(), 30) + "Trump, " + minutes + " min";
  m.before(b);
}
function tcMenu(n) {
  ACT.iwMenu();
  const row = (ic, t, x) => '<button class="iw-mr">' + ic + "<b>" + t + "</b>" + (x || "") + "</button>";
  document.querySelector("#sheet .iw-mg").innerHTML = row(ICON.list, "All exercises") + row(ICON.plus, "Add exercises") + row(TRUMP_CARD, "Trump card", "<small>" + n + " left</small>");
}
