// =====================================================================================
// sun.js (15.45, Nit, 24 Dec 2026): the living sun on top of the Weigh-in page (15.50: not on its card any more).
// It stands where the real sun stands now: worked out from the clock, the date and the time zone of the phone (no location, no
// internet). Low and warm in the morning, pale and high at midday, deep and warm at sunset, then the moon in its real phase.
// Weighed in = the sun or the moon is full of light. Not yet = only a thin ring, or the same moon but dim.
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
  if (n6won()) return N6PLACE = { z, lat: N6W.lat, lon: N6W.lon };   // he shares his place (weather.js)
  const p = N6ZONE[z], off = -Math.max(new Date(y, 0, 1).getTimezoneOffset(), new Date(y, 6, 1).getTimezoneOffset()) / 60;
  return N6PLACE = p ? { z, lat: p[0], lon: p[1] } : { z, lat: { Europe: 48, America: 35, Australia: -33, Pacific: -18, Africa: 5, Asia: 25, Atlantic: 35, Indian: -10 }[z.split("/")[0]] || 25, lon: off * 15 };
}
// the moon of this very moment: 0 new, .25 first half, .5 full, .75 last half. Worked out from where the moon and the sun stand in the sky
// (Meeus, Astronomical Algorithms, chapters 25 and 47, the terms above 0.05 degree), right to within about half an hour
function n6phase(t) {
  const T = (t / 864e5 + 2440587.5 + 8e-4 - 2451545) / 36525, R = Math.PI / 180, S = x => Math.sin(x * R);
  const D = 297.8501921 + 445267.1114034 * T - .0018819 * T * T, M = 357.5291092 + 35999.0502909 * T, m = 134.9633964 + 477198.8675055 * T + .0087414 * T * T, F = 93.272095 + 483202.0175233 * T, E = 1 - .002516 * T;
  const moon = 6.288774 * S(m) + 1.274027 * S(2 * D - m) + .658314 * S(2 * D) + .213618 * S(2 * m) - .185116 * E * S(M) - .114332 * S(2 * F) + .058793 * S(2 * D - 2 * m) + .057066 * E * S(2 * D - M - m) + .053322 * S(2 * D + m) + .045758 * E * S(2 * D - M)
    - .040923 * E * S(M - m) - .03472 * S(D) - .030383 * E * S(M + m) + .015327 * S(2 * D - 2 * F) - .012528 * S(m + 2 * F) + .01098 * S(m - 2 * F) + .010675 * S(4 * D - m) + .010034 * S(3 * m) + .008548 * S(4 * D - 2 * m);
  const sun = (1.914602 - .004817 * T) * S(M) + .019993 * S(2 * M) + .000289 * S(3 * M);
  return (((D + moon - sun - .0057) / 360) % 1 + 1) % 1;
}
// where the sun is: alt = its height in degrees, top = how high it gets today, f = 0 at sunrise, 1 at sunset; n = the same for the night
function n6sun(t) {
  t = t || N6NOW || Date.now(); const P = n6place(t), R = Math.PI / 180, d = new Date(t), day = (t - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5, B = 2 * Math.PI * (day - 81) / 364;
  const dec = 23.44 * Math.sin(2 * Math.PI * (284 + day) / 365) * R, eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B), la = P.lat * R;
  let h = (((t % 864e5) / 6e4 + 4 * P.lon + eot) / 4 - 180) % 360; if (h < -180) h += 360; if (h > 180) h -= 360;
  // the real sunrise and sunset of today, when the weather brought them: the path runs from one to the other
  const W = n6won() && N6W.w; let fix = null; if (W && W.rise && W.set > W.rise) { const dd = Math.round((t - (W.rise + W.set) / 2) / 864e5) * 864e5; fix = [W.rise + dd, W.set + dd]; }
  const sa = h => Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(h * R)) / R;
  const h0 = Math.acos(Math.max(-1, Math.min(1, (Math.sin(-.833 * R) - Math.sin(la) * Math.sin(dec)) / (Math.cos(la) * Math.cos(dec))))) / R;
  if (fix) { const v = ((t - fix[0]) / (fix[1] - fix[0]) * 2 - 1) * h0; if (Math.abs(v - h) < 12) h = v; }
  const hn = h > 0 ? h : h + 360;
  return { alt: sa(h), top: Math.max(8, sa(0)), f: (h + h0) / (2 * h0 || 1), n: Math.max(0, Math.min(1, (hn - h0) / (360 - 2 * h0 || 1))), pm: h > 0, moon: n6phase(t), south: P.lat < 0 };
}
const n6mx = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)), n6cl = v => Math.max(0, Math.min(1, v)), n6rgb = (c, a) => "rgba(" + c.join() + "," + (+a).toFixed(3) + ")";
// everything the drawing needs, as CSS values. g = the picture: where the horizon is (hz), the highest point (up), left and right end
// of the path (x0, x1, in % of the width), and the size of the sun at noon and at the horizon (r1, r0)
function n6skyVars(g, s) {
  const low = n6cl(1 - s.alt / 24), tw = n6cl(1 + s.alt / 9), nt = n6cl((-s.alt - 3) / 6), warm = Math.pow(low, 1.25), up = Math.sin(Math.max(0, s.alt) * Math.PI / 180) / Math.sin(s.top * Math.PI / 180);
  // on the page the path climbs beside the big number (s0, s1 = so far out that even 100.5 kg stays clear) and then goes over it (from yb up)
  const at = (f, h) => { f = Math.max(-.02, Math.min(1.02, f)); if (!g.arch) return g.x0 + (g.x1 - g.x0) * f; const L = f < .5, a = L ? g.x0 : g.x1, b = L ? g.s0 : g.s1, y = g.hz - (g.hz - g.up) * n6cl(h);
    if (y > g.yb) { const k = n6cl(h / .34); return a + (b - a) * k * (2 - k); } return 50 + (b - 50) * Math.sqrt(Math.max(0, 1 - Math.pow((g.yb - y) / (g.yb - g.up), 2))); };
  const r = g.r1 + (g.r0 - g.r1) * Math.pow(low, 1.5), x = at(s.f, up), y = s.alt >= 0 ? g.hz - (g.hz - g.up) * up : g.hz + n6cl(-s.alt / 5) * (r + 6);
  const A = n6mx([255, 250, 243], s.pm ? [255, 196, 146] : [255, 222, 196], warm), Z = n6mx([255, 234, 216], s.pm ? [255, 112, 66] : [255, 162, 118], warm), G = n6mx([255, 206, 170], s.pm ? [255, 104, 52] : [255, 150, 100], warm);
  const nh = Math.sin(Math.PI * n6cl(s.n)), nx = at(s.n, nh), ny = g.hz - (g.hz - g.up) * nh;
  return { "--x": x.toFixed(2) + "%", "--y": y.toFixed(1) + "px", "--r": r.toFixed(1) + "px", "--a": n6rgb(A, 1), "--z": n6rgb(Z, 1), "--g1": n6rgb(G, (.30 + .34 * warm) * tw), "--g2": n6rgb(G, (.055 + .15 * warm) * tw), "--gr": (g.gl * (1 - .12 * warm)).toFixed(0) + "px",
    "--sk": n6rgb(n6mx([255, 222, 196], G, warm), .075 * tw * (1 - warm * .4)), "--po": n6rgb(n6mx(n6mx([255, 226, 204], G, warm), [186, 196, 222], nt), (.10 + .16 * warm) * tw + .05 * nt), "--px": (x * (1 - nt) + nx * nt).toFixed(1) + "%", "--so": s.alt > -5 ? 1 : 0, "--nt": nt.toFixed(2), "--ca": n6rgb(n6mx(n6mx([214, 211, 208], s.pm ? [255, 172, 124] : [255, 200, 164], warm * tw), [112, 115, 130], nt), 1), "--cb": n6rgb(n6mx(n6mx([112, 110, 112], s.pm ? [92, 50, 46] : [108, 78, 70], warm * tw), [46, 48, 58], nt), 1), "--mx": nx.toFixed(2) + "%", "--my": ny.toFixed(1) + "px" };
}
const N6SKY = { page: { hz: 0, up: 0, x0: 14, x1: 86, s0: 7.7, s1: 92.3, yb: 158, r1: 16, r0: 28, gl: 200, m: 13, arch: 1 } };
const n6st = v => Object.keys(v).map(k => k + ":" + v[k]).join(";");
function n6moon(r, p, south) {   // only the lit part for p, waxing on the right: the dark side is just sky. South of the equator everything stands upside down
  const wax = p < .5, k = Math.cos(2 * Math.PI * p); if (k > .985) return "";   // new moon: nothing to see but stars
  const rx = Math.abs(k) * r, s1 = wax ? 1 : 0, s2 = (k > 0) === wax ? 0 : 1, id = "n6m" + r * 10;
  const lit = "M" + r + " 0A" + r + " " + r + " 0 0 " + s1 + " " + r + " " + 2 * r + "A" + rx.toFixed(2) + " " + r + " 0 0 " + s2 + " " + r + " 0Z", im = '<image href="r6/moon46.webp" width="' + 2 * r + '" height="' + 2 * r + '"';
  return '<svg class="n6-mo" viewBox="0 0 ' + 2 * r + " " + 2 * r + '" style="--tl:' + (south ? 162 : -18) + 'deg"><defs><clipPath id="' + id + 'c"><circle cx="' + r + '" cy="' + r + '" r="' + r + '"/></clipPath><filter id="' + id + 'f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="' + r * .05 + '"/></filter>'
    + '<mask id="' + id + 'm"><path d="' + lit + '" fill="#fff" stroke="#fff" stroke-width="' + r * .03 + '" filter="url(#' + id + 'f)"/></mask></defs>'
    + '<g clip-path="url(#' + id + 'c)"><g class="l" mask="url(#' + id + 'm)">' + im + '/><rect width="' + 2 * r + '" height="' + 2 * r + '" fill="#FFFAF0" opacity="' + (.5 * Math.pow((1 + k) / 2, 1.5)).toFixed(2) + '"/></g></g></svg>';   // a thin moon is brighter to the eye
}
const N6STARS = { page: [[9, 38, 1.5], [21, 47, 1], [92, 36, 1], [84, 45, 1.5], [6, 66, 1], [16, 80, 1.5], [94, 71, 1], [83, 84, 1], [60, 31, 1], [30, 34, 1]] };   // never behind the words
// the soft light around the moon: none at new moon, and for a thin moon it sits on its bright side
function n6halo(s, r) { const f = (1 - Math.cos(2 * Math.PI * s.moon)) / 2, d = (s.moon < .5 ? 1 : -1) * r * .8 * (1 - f), a = (s.south ? 162 : -18) * Math.PI / 180; return (f < .02 ? 0 : .2 + .8 * f).toFixed(2) + ";--ex:" + (d * Math.cos(a)).toFixed(1) + "px;--ey:" + (d * Math.sin(a)).toFixed(1) + "px"; }
function n6sky(kind, on, g) {
  const G = Object.assign({}, N6SKY[kind], g), s = n6sun(), w = n6wnow(); setTimeout(() => { n6wpause(); n6wlook(); }, 60);
  return '<div class="n6-sky n6-s' + kind + (on ? " n6-on" : "") + n6wcls(w) + '" data-g=\'' + JSON.stringify(G) + "' style=\"" + n6st(n6skyVars(G, s)) + ";--h:" + G.hz + 'px"><div class="n6-air"><u></u><b>' + N6STARS[kind].map(q => '<i style="left:' + q[0] + "%;top:" + q[1] + "%;width:" + q[2] + "px;height:" + q[2] + 'px"></i>').join("") + '</b><i class="n6-ml" style="--lt:' + n6halo(s, G.m) + '"></i><i class="n6-gr"></i><div class="n6-lo"><i class="n6-sun"></i>' + n6moon(G.m, s.moon, s.south) + '</div><div class="n6-wx">' + n6wx(w) + '</div></div></div>';
}
// the sky already on screen follows the clock: only CSS values change
function n6sunTick() {
  if (document.hidden) return; const L = document.querySelectorAll(".n6-sky"); if (!L.length) return; const s = n6sun();
  L.forEach(e => { const v = n6skyVars(JSON.parse(e.dataset.g), s); for (const k in v) e.style.setProperty(k, v[k]); });
}
setInterval(() => { n6sunTick(); if (document.querySelector(".n6-spage")) { n6wget(); if (n6won()) n6wshow(); } }, 60000);
document.addEventListener("visibilitychange", n6sunTick); addEventListener("pageshow", n6sunTick);

// ---- the card on Home: a plain card like the ones beside it (15.50, Nit: "you are keeping the moon and the sun outside. Keep it normal").
// The sky lives only on the page. The bars are this week's weigh-ins; they show the difference between the days, so 0.3 kg is easy to see ----
N6CARD.weighin = () => {
  const m = n4wmap(), smp = N6SMP && m[N4TODAY] == null, w = smp ? 60.9 : m[N4TODAY], S = [61.1, 61.3, 60.9, 61, 60.8, 60.9, 61.2], wk = n4thisWeek(), v = (d, i) => smp ? S[i] : m[d];
  const L = wk.map((d, i) => d > N4TODAY ? null : v(d, i)).filter(x => x != null), lo = Math.min(...L), hi = Math.max(...L), half = Math.max(.5, (hi - lo) / 2), mid = (hi + lo) / 2;
  return n6C("n4-k-weigh", n6go("n4weighin"), "Weigh-in", "Today", w != null ? n6n(w.toFixed(1), "kg") : '<b class="n4-big n6-ny">Not yet</b>', n6wk((d, i) => { const x = v(d, i); return x == null ? 0 : 62 + (x - mid) / half * 32; }, 100));
};
// ---- the top of the page: the ruler lies on the horizon ----
const n6lit = () => n4wmap()[n4wsel0()] != null && (n4ws().wv == null || n4ws().wv === n4wmap()[n4wsel0()]);
{ const _b = n4wiBody; n4wiBody = function () { const h = _b.apply(this, arguments); return n6red() ? h : h.replace('<div class="n4-wih"', '<div class="n6-hr">' + n6sky("page", n6lit(), { hz: 376, up: 128 }) + '</div><div class="n4-wih n6-wh"'); }; }
{ const _t = n4wtop; n4wtop = function () { const r = _t.apply(this, arguments), e = $("#page .n6-spage"); if (e) e.classList.toggle("n6-on", n6lit()); return r; }; }
// the weather: asked for once the screen stands, and the quiet line under Save
{ const _b = n4wiBody; n4wiBody = function () { const h = _b.apply(this, arguments); setTimeout(n6wget, 900); return n6red() ? h : h.replace(/(<div[^>]*data-w="?ib"?[^>]*>(?:<button[^>]*>[^<]*<\/button>)?<\/div>)/, "$1" + n6wask()); }; }
{ const _rp = renderPage; renderPage = function () { const r = _rp.apply(this, arguments); n6wpause(); return r; }; }
