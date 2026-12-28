// Side branch only: pictures of the clear glass and the Trump card over the real app.
const TP = { legs: ["#ffe98a", "#ffa90f", "#8f3d00", "#ff5a1f"], chest: ["#ffb36b", "#d9163c", "#4a0820", "#ff6a3a"], back: ["#c9b8ff", "#6a45ff", "#1c0d6e", "#3a8dec"], own: ["#8ff0ff", "#1f6bff", "#3a0ea8", "#8a3dff"] };
const tpVar = (el, p) => ["a", "b", "c", "d"].forEach((k, i) => el.style.setProperty("--" + k, TP[p][i]));
// Glass that bends: the page is copied under the pane. The middle copy is a little soft, so words stay easy to read. The rim is
// eight thin rings, each a copy pulled a bit further, so lines of the page curve at the edge. Drawn once, nothing live: no lag
function glassUnder(el, r) {
  el.querySelectorAll(":scope > .lg").forEach(x => x.remove());
  const b = el.getBoundingClientRect(), page = document.querySelector("#page"), lg = document.createElement("div");
  lg.className = "lg";
  const copy = () => {
    const c = page.cloneNode(true), w = page.getBoundingClientRect();
    c.querySelectorAll("[id]").forEach(x => x.removeAttribute("id"));
    c.removeAttribute("id");
    c.className = "cp";
    c.style.cssText = "overflow:visible;left:" + (w.left - b.left) + "px;top:" + (w.top - page.scrollTop - b.top) + "px;width:" + w.width + "px";
    const s = document.createElement("div");
    s.style.cssText = "position:absolute;inset:0";
    s.append(c);
    return s;
  };
  const N = 9, W = 2.2;
  for (let k = 0; k <= N; k++) {
    const d = document.createElement("div"), c = copy(), q = Math.pow(1 - k / N, 2.2) * 34;
    d.style.clipPath = "inset(" + k * W + "px round " + Math.max(4, r - k * W) + "px)";
    c.style.transform = "scale(" + (1 + (2 * q) / b.width) + "," + (1 + (2 * q) / b.height) + ")";
    if (k === N) c.style.filter = "blur(7px) saturate(1.5) brightness(1.12)";
    else c.style.filter = "brightness(" + (1.25 - 0.02 * k) + ") saturate(1.3)";
    d.append(c);
    if (k === N) d.insertAdjacentHTML("beforeend", '<div class="tint" style="position:absolute;inset:0"></div>');
    lg.append(d);
  }
  lg.insertAdjacentHTML("beforeend", '<div class="rim"></div>');
  el.prepend(lg);
}
function gSheet(html, cls, r) {
  openSheet("", "", html, { name: "g" });
  const s = $("#sheet");
  s.className = "sheet on " + (cls || "");
  s.style.transition = "none";
  $("#iwfix") && ($("#iwfix").style.display = cls === "menu" ? "" : "none");
  setTimeout(() => glassUnder(s, r || 40), 350);
}
const gMenu = () => gSheet([[ICON.list, "All exercises"], [ICON.plus, "Add exercises"], [TRUMP_CARD, "Trump card"]].map(q => '<button class="gm">' + q[0] + q[1] + "</button>").join(""), "menu", 34);
function gList() {
  const s = activeSession();
  gSheet('<p class="gt">8 exercises left</p>' + s.items.map((it, i) => '<button class="gr' + (i === openExercise ? " on" : "") + '"><img src="' + heroPicture(it.ex) + '"><b>' + esc((getEx(it.ex) || {}).n) + "</b><span>" + it.n + " sets</span></button>").join(""));
}
const gPause = bw => {
  document.body.classList.toggle("bw", !!bw);
  gSheet('<div class="gp"><button class="gc">' + ICON.restart + "</button><b>00:42.18</b><button class=\"gc\" style=\"background:rgba(255,69,58,.85)\">" + ICON.close + '</button></div><div class="g4">' + [[ICON.arrowDown, "Drop set"], [ICON.superset, "Superset"], [ICON.trash, "Remove"], [ICON.gear, "Settings"]].map(q => '<div><button class="gc">' + q[0] + "</button>" + q[1] + "</div>").join("") + "</div>");
};
const gDel = () => gSheet('<button class="gr" style="justify-content:center;color:#ff6a61;font-weight:600">Delete drop set</button><button class="gr" style="justify-content:center">Cancel</button>');
const tImg = (n, w, top, dx, rot, ex) => '<img class="c" src="../_t/tc/' + n + '.webp" style="width:' + w + "px;top:" + top + "px;margin-left:" + -w / 2 + "px;transform:translateX(" + dx + "px) rotate(" + rot + 'deg);' + (ex || "") + '">';
function tPage(k, pal, o) {
  o = o || {};
  const d = document.createElement("div"), left = o.left == null ? 2 : o.left, m = o.m || "30", T = ["20", "30", "40", "50", "Custom"];
  d.className = "tp";
  tpVar(d, pal);
  d.innerHTML = '<div class="bg"></div><button class="x gb">' + ICON.close + "</button><h2>Trump card</h2><div class=\"sub\">" + (left ? left + " left this week" : "Two new ones on Sunday") + "</div>" +
    (left > 1 ? tImg(k + "-" + pal, 392, 34, -46, -8) + tImg(k + "-" + pal, 392, 34, 36, 6) : left ? tImg(k + "-" + pal, 420, 20, 0, 0) : "") +
    '<div class="q">Pick your time</div><div class="sg">' + T.map(t => '<button class="' + (t === m ? "gb" : "") + '">' + t + "</button>").join("") + "</div>" +
    (m === "Custom" ? tRuler(o.v || 35) : '<div class="left" style="top:642px;font-weight:400;opacity:.8">' + m + " minutes</div>") + '<button class="hold gb"><span>Hold</span></button>';
  document.body.append(d);
}
const tRuler = v => {
  let h = "";
  for (let q = -13; q <= 13; q++) {
    const n = v + q, x = 195 + q * 14, big = n % 5 === 0;
    h += '<line x1="' + x + '" x2="' + x + '" y1="' + (big ? 30 : 36) + '" y2="52" stroke="#fff" stroke-width="' + (q ? 2 : 0) + '" stroke-linecap="round" opacity="' + (big ? 0.8 : 0.35) * (1 - Math.abs(q) / 15) + '"/>';
  }
  return '<svg class="ru" viewBox="0 0 390 64" width="390"><text x="195" y="17" text-anchor="middle" fill="#fff" style="font:600 20px var(--iwr)">' + v + " min</text>" + h + '<line x1="195" x2="195" y1="26" y2="56" stroke="var(--a)" stroke-width="3.4" stroke-linecap="round"/></svg>';
};
function tHold(k, i, sec) {
  const d = document.createElement("div");
  d.className = "tp";
  tpVar(d, "legs");
  d.innerHTML = '<div class="bg" style="opacity:' + (0.6 + sec / 75) + '"></div>' + tImg(k + "-legs-h" + i, 500 + i * 22, 10 - i * 14, 0, 0) + '<div class="left">' + (30 - sec) + ' seconds</div><button class="hold gb"><i style="width:' + (sec / 30) * 100 + '%"></i><span>Keep holding</span></button>';
  document.body.append(d);
}
function tDust(k, p) {
  const d = document.createElement("div"), W = innerWidth, w = 544, h = (w * 720) / 520, X0 = W / 2 - w / 2, Y0 = -18;
  d.className = "tp";
  tpVar(d, "legs");
  d.innerHTML = '<div class="bg" style="opacity:' + (1 - p * 0.6) + '"></div><canvas></canvas>';
  document.body.append(d);
  const cv = d.querySelector("canvas"), im = new Image();
  cv.width = W * 2;
  cv.height = innerHeight * 2;
  im.onload = () => {
    const c = cv.getContext("2d"), s = document.createElement("canvas"), Q = 4;
    c.scale(2, 2);
    s.width = w * 2;
    s.height = h * 2;
    s.getContext("2d").drawImage(im, 0, 0, s.width, s.height);
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let y = 60; y < h - 60; y += Q)
      for (let x = 40; x < w - 40; x += Q) {
        const a = rnd(), b = rnd(), t = Math.max(0, Math.min(1, (p * 1.75 - ((y - 60) / (h - 120)) * 0.95 - a * 0.16) / 0.6));
        if (t >= 1) continue;
        const e = t * t, z = Q * (1 - 0.7 * t);
        c.globalAlpha = t ? (1 - t) * (0.45 + b * 0.55) : 1;
        c.drawImage(s, x * 2, y * 2, Q * 2, Q * 2, X0 + x + e * (b - 0.35) * 130, Y0 + y - e * (60 + a * 200), t ? z : Q + 0.3, t ? z : Q + 0.3);
      }
  };
  im.src = "../_t/tc/" + k + "-legs-h2.webp";
}
function tOn(k, pal, day) {
  const e = document.createElement("div");
  e.className = "te";
  tpVar(e, pal);
  document.body.append(e);
  const iw = document.querySelector(".iw"), b = document.createElement("div");
  b.className = "tb";
  tpVar(b, pal);
  iw.style.position = "relative";
  iw.prepend(b);
  iw.querySelectorAll(":scope > :not(.tb)").forEach(x => (x.style.position = "relative"));
  const s = document.createElement("div");
  s.className = "ton gb";
  s.innerHTML = '<img src="../_t/tc/' + k + "-" + pal + '.webp">Trump day';
  document.querySelector(".iw-mn").before(s);
}
