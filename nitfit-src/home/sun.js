// =====================================================================================
// sun.js (15.45, Nit, 24 Dec 2026): the living sun of Weigh-in, on its card and on top of its page.
// It stands where the real sun stands now: worked out from the clock, the date and the time zone of the phone (no location, no
// internet). Low and peach in the morning, pale and high at midday, deep and warm at sunset, then the moon in its real phase.
// Weighed in = the sun (or the moon) is full of light. Not yet = only a thin ring. That reads the same at every hour.
// It costs almost nothing: plain CSS, no drawing loop. n6sunTick() moves it once a minute, and at once when the app comes back.
// =====================================================================================
let N6NOW = null;                                  // tests set a time here
const N6ZONE = { "Asia/Kathmandu": [27.7, 85.3], "Asia/Katmandu": [27.7, 85.3], "Australia/Sydney": [-33.9, 151.2], "Australia/Melbourne": [-37.8, 145], "Australia/Brisbane": [-27.5, 153], "Australia/Perth": [-32, 115.9], "Australia/Adelaide": [-34.9, 138.6],
  "Australia/Hobart": [-42.9, 147.3], "Australia/Darwin": [-12.5, 130.8], "Pacific/Auckland": [-36.8, 174.8], "Asia/Kolkata": [23, 80], "Asia/Calcutta": [23, 80], "Asia/Dubai": [25.2, 55.3], "Asia/Qatar": [25.3, 51.5], "Asia/Singapore": [1.4, 103.8],
  "Asia/Bangkok": [13.8, 100.5], "Asia/Kuala_Lumpur": [3.1, 101.7], "Asia/Hong_Kong": [22.3, 114.2], "Asia/Tokyo": [35.7, 139.7], "Asia/Seoul": [37.6, 127], "Asia/Shanghai": [31.2, 121.5], "Europe/London": [51.5, -.1], "America/New_York": [40.7, -74],
  "America/Chicago": [41.9, -87.6], "America/Denver": [39.7, -105], "America/Los_Angeles": [34.1, -118.2], "America/Toronto": [43.7, -79.4] };
let N6PLACE = null;
function n6place(t) {   // about where he is. A zone not in the list: longitude from its winter clock, latitude from its part of the world
  const z = Intl.DateTimeFormat().resolvedOptions().timeZone || "", y = new Date(t).getFullYear(); if (N6PLACE && N6PLACE.z === z) return N6PLACE;
  const p = N6ZONE[z], off = -Math.max(new Date(y, 0, 1).getTimezoneOffset(), new Date(y, 6, 1).getTimezoneOffset()) / 60;
  return N6PLACE = p ? { z, lat: p[0], lon: p[1] } : { z, lat: { Europe: 48, America: 35, Australia: -33, Pacific: -18, Africa: 5, Asia: 25, Atlantic: 35, Indian: -10 }[z.split("/")[0]] || 25, lon: off * 15 };
}
// where the sun is: alt = its height in degrees, top = how high it gets today, f = 0 at sunrise, 1 at sunset; n = the same for the night
function n6sun(t) {
  t = t || N6NOW || Date.now(); const P = n6place(t), R = Math.PI / 180, d = new Date(t), day = (t - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5, B = 2 * Math.PI * (day - 81) / 364;
  const dec = 23.44 * Math.sin(2 * Math.PI * (284 + day) / 365) * R, eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B), la = P.lat * R;
  let h = (((t % 864e5) / 6e4 + 4 * P.lon + eot) / 4 - 180) % 360; if (h < -180) h += 360; if (h > 180) h -= 360;
  const sa = h => Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(h * R)) / R;
  const h0 = Math.acos(Math.max(-1, Math.min(1, (Math.sin(-.833 * R) - Math.sin(la) * Math.sin(dec)) / (Math.cos(la) * Math.cos(dec))))) / R, hn = h > 0 ? h : h + 360;
  return { alt: sa(h), top: Math.max(8, sa(0)), f: (h + h0) / (2 * h0 || 1), n: Math.max(0, Math.min(1, (hn - h0) / (360 - 2 * h0 || 1))), pm: h > 0, moon: ((t - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588853 % 1 + 1) % 1 };
}
const n6mx = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)), n6cl = v => Math.max(0, Math.min(1, v)), n6rgb = (c, a) => "rgba(" + c.join() + "," + (+a).toFixed(3) + ")";
// everything the drawing needs, as CSS values. g = the picture: where the horizon is (hz), the highest point (up), left and right end
// of the path (x0, x1, in % of the width), and the size of the sun at noon and at the horizon (r1, r0)
function n6skyVars(g, s) {
  const low = n6cl(1 - s.alt / 24), tw = n6cl(1 + s.alt / 9), nt = n6cl((-s.alt - 3) / 6), warm = Math.pow(low, 1.25), up = Math.sin(Math.max(0, s.alt) * Math.PI / 180) / Math.sin(s.top * Math.PI / 180);
  // on the page the path goes up beside the big number and over it, never through it
  const at = (f, h) => { f = Math.max(-.02, Math.min(1.02, f)); if (!g.arch) return g.x0 + (g.x1 - g.x0) * f; const k = 1 - Math.sqrt(1 - Math.pow(n6cl(h), 4)), m = (g.x0 + g.x1) / 2; return f < .5 ? g.x0 + (m - g.x0) * k : g.x1 - (g.x1 - m) * k; };
  const r = g.r1 + (g.r0 - g.r1) * Math.pow(low, 1.5), x = at(s.f, up), y = s.alt >= 0 ? g.hz - (g.hz - g.up) * up : g.hz + n6cl(-s.alt / 5) * (r + 6);
  const A = n6mx([255, 250, 243], s.pm ? [255, 196, 146] : [255, 222, 196], warm), Z = n6mx([255, 234, 216], s.pm ? [255, 112, 66] : [255, 162, 118], warm), G = n6mx([255, 206, 170], s.pm ? [255, 104, 52] : [255, 150, 100], warm);
  const nh = Math.sin(Math.PI * n6cl(s.n)), nx = at(s.n, nh), ny = g.hz - (g.hz - g.up) * nh;
  return { "--x": x.toFixed(2) + "%", "--y": y.toFixed(1) + "px", "--r": r.toFixed(1) + "px", "--a": n6rgb(A, 1), "--z": n6rgb(Z, 1), "--g1": n6rgb(G, (.30 + .34 * warm) * tw), "--g2": n6rgb(G, (.055 + .15 * warm) * tw), "--gr": (g.gl * (1 - .12 * warm)).toFixed(0) + "px",
    "--sk": n6rgb(n6mx([255, 222, 196], G, warm), .075 * tw * (1 - warm * .4)), "--hz": n6rgb(n6mx([255, 214, 186], G, warm), .22 + .5 * warm * tw), "--rf": (.75 * warm * tw).toFixed(2), "--so": s.alt > -5 ? 1 : 0, "--nt": nt.toFixed(2), "--mx": nx.toFixed(2) + "%", "--my": ny.toFixed(1) + "px" };
}
const N6SKY = { card: { hz: 154, up: 114, x0: 20, x1: 80, r1: 13, r0: 21, gl: 92, m: 9 }, page: { hz: 0, up: 0, x0: 12.5, x1: 87.5, r1: 21, r0: 46, gl: 230, m: 17, arch: 1 } };
const n6st = v => Object.keys(v).map(k => k + ":" + v[k]).join(";");
function n6moon(r, p) {   // the lit part, with its soft edge: p = 0 new, .5 full
  p = Math.max(.07, Math.min(.93, p)); const wax = p < .5, k = Math.cos(2 * Math.PI * p), rx = Math.abs(k) * r, c = r, s1 = wax ? 1 : 0, s2 = (k > 0) === wax ? 0 : 1;
  const lit = "M" + c + " 0A" + r + " " + r + " 0 0 " + s1 + " " + c + " " + 2 * r + "A" + rx.toFixed(2) + " " + r + " 0 0 " + s2 + " " + c + " 0Z";
  return '<svg class="n6-mo" viewBox="0 0 ' + 2 * r + " " + 2 * r + '"><clipPath id="n6mc' + r + '"><path d="' + lit + '"/></clipPath><circle class="d" cx="' + c + '" cy="' + c + '" r="' + r + '"/><g class="l" clip-path="url(#n6mc' + r + ')"><image href="r6/moon.webp" width="' + 2 * r + '" height="' + 2 * r + '"/></g><circle class="o" cx="' + c + '" cy="' + c + '" r="' + (r - .75) + '"/></svg>';
}
const N6STARS = { card: [[74, 30, 1.5], [91, 45, 1], [83, 59, 1], [9, 76, 1], [62, 84, 1], [93, 80, 1.5], [33, 91, 1]], page: [[9, 38, 1.5], [21, 47, 1], [92, 36, 1], [84, 45, 1.5], [6, 66, 1], [16, 80, 1.5], [94, 71, 1], [83, 84, 1], [60, 31, 1], [30, 34, 1]] };   // never behind the words
function n6sky(kind, on, g) {
  const G = Object.assign({}, N6SKY[kind], g), s = n6sun();
  return '<div class="n6-sky n6-s' + kind + (on ? " n6-on" : "") + '" data-g=\'' + JSON.stringify(G) + "' style=\"" + n6st(n6skyVars(G, s)) + ";--h:" + G.hz + 'px"><div class="n6-air"><u></u><b>' + N6STARS[kind].map(q => '<i style="left:' + q[0] + "%;top:" + q[1] + "%;width:" + q[2] + "px;height:" + q[2] + 'px"></i>').join("") + '</b><i class="n6-sun"></i>' + n6moon(G.m, s.moon) + '</div><s></s><em></em></div>';
}
// the sky already on screen follows the clock: only CSS values change
function n6sunTick() {
  if (document.hidden) return; const L = document.querySelectorAll(".n6-sky"); if (!L.length) return; const s = n6sun();
  L.forEach(e => { const v = n6skyVars(JSON.parse(e.dataset.g), s); for (const k in v) e.style.setProperty(k, v[k]); });
}
setInterval(n6sunTick, 60000);
document.addEventListener("visibilitychange", n6sunTick); addEventListener("pageshow", n6sunTick);

// ---- the card on Home ----
N6CARD.weighin = () => {
  const w = n4wmap()[N4TODAY], on = w != null || N6SMP;
  return '<a class="n4-card n4-mini n4-ins n4-k-weigh n6-wi" data-a="n4go" data-k="n4weighin">' + n6sky("card", on) + '<b class="n4-ct">Weigh-in</b>' + N4CHV + '<span class="n4-cs">Today</span>' + (on ? n6n((w == null ? 60.9 : w).toFixed(1), "kg") : '<b class="n4-big n6-ny">Not yet</b>') + "</a>";
};
// ---- the top of the page: the ruler lies on the horizon ----
const n6lit = () => n4wmap()[n4wsel0()] != null && (n4ws().wv == null || n4ws().wv === n4wmap()[n4wsel0()]);
{ const _b = n4wiBody; n4wiBody = function () { const h = _b.apply(this, arguments); return n6red() ? h : h.replace('<div class="n4-wih"', '<div class="n6-hr">' + n6sky("page", n6lit(), { hz: 389, up: 132 }) + '</div><div class="n4-wih n6-wh"'); }; }
{ const _t = n4wtop; n4wtop = function () { const r = _t.apply(this, arguments), e = $("#page .n6-spage"); if (e) e.classList.toggle("n6-on", n6lit()); return r; }; }
