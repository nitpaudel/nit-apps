// The sky on the Weigh-in card and page: the sun by day at its real height, the moon with its real phase by night. On Home the
// sky is always clear.

// The living sun of Weigh-in, on its card and on top of its page.
// It stands where the real sun stands now: worked out from the clock, the date and the time zone of the phone (no location, no
// internet). Low and warm in the morning, pale and high at midday, deep and warm at sunset, then the moon in its real phase.
// Weighed in = the sun or the moon is full of light. Not yet = only a thin ring, or the same moon but dim.
// It costs almost nothing: plain CSS, no drawing loop. updateSky() moves it once a minute, and at once when the app comes back.
let testTime = null; // tests set a time here
const ZONE_PLACES = {
  "Asia/Kathmandu": [27.7, 85.3],
  "Asia/Katmandu": [27.7, 85.3],
  "Australia/Sydney": [-33.9, 151.2],
  "Australia/Melbourne": [-37.8, 145],
  "Australia/Brisbane": [-27.5, 153],
  "Australia/Perth": [-32, 115.9],
  "Australia/Adelaide": [-34.9, 138.6],
  "Australia/Hobart": [-42.9, 147.3],
  "Australia/Darwin": [-12.5, 130.8],
  "Pacific/Auckland": [-36.8, 174.8],
  "Asia/Kolkata": [23, 80],
  "Asia/Calcutta": [23, 80],
  "Asia/Dubai": [25.2, 55.3],
  "Asia/Qatar": [25.3, 51.5],
  "Asia/Singapore": [1.4, 103.8],
  "Asia/Bangkok": [13.8, 100.5],
  "Asia/Kuala_Lumpur": [3.1, 101.7],
  "Asia/Hong_Kong": [22.3, 114.2],
  "Asia/Tokyo": [35.7, 139.7],
  "Asia/Seoul": [37.6, 127],
  "Asia/Shanghai": [31.2, 121.5],
  "Europe/London": [51.5, -0.1],
  "America/New_York": [40.7, -74],
  "America/Chicago": [41.9, -87.6],
  "America/Denver": [39.7, -105],
  "America/Los_Angeles": [34.1, -118.2],
  "America/Toronto": [43.7, -79.4],
};
let roughPlace = null;
function placeOnEarth(t) {
  // about where he is. A zone not in the list: longitude from its winter clock, latitude from its part of the world
  const z = Intl.DateTimeFormat().resolvedOptions().timeZone || "",
    y = new Date(t).getFullYear();
  if (roughPlace && roughPlace.z === z) return roughPlace;
  if (weatherOn()) return (roughPlace = { z, lat: weather.lat, lon: weather.lon }); // he shares his place (home/weather.js)
  const p = ZONE_PLACES[z],
    off = -Math.max(new Date(y, 0, 1).getTimezoneOffset(), new Date(y, 6, 1).getTimezoneOffset()) / 60;
  return (roughPlace = p
    ? { z, lat: p[0], lon: p[1] }
    : {
        z,
        lat:
          { Europe: 48, America: 35, Australia: -33, Pacific: -18, Africa: 5, Asia: 25, Atlantic: 35, Indian: -10 }[z.split("/")[0]] || 25,
        lon: off * 15,
      });
}

// the moon of this very moment: 0 new, .25 first half, .5 full, .75 last half. Worked out from where the moon and the sun stand in the sky
// (Meeus, Astronomical Algorithms, chapters 25 and 47, the terms above 0.05 degree), right to within about half an hour
function moonPhase(t) {
  const T = (t / 864e5 + 2440587.5 + 8e-4 - 2451545) / 36525,
    R = Math.PI / 180,
    S = x => Math.sin(x * R);
  const D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T,
    M = 357.5291092 + 35999.0502909 * T,
    m = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T,
    F = 93.272095 + 483202.0175233 * T,
    E = 1 - 0.002516 * T;
  const moon =
    6.288774 * S(m) +
    1.274027 * S(2 * D - m) +
    0.658314 * S(2 * D) +
    0.213618 * S(2 * m) -
    0.185116 * E * S(M) -
    0.114332 * S(2 * F) +
    0.058793 * S(2 * D - 2 * m) +
    0.057066 * E * S(2 * D - M - m) +
    0.053322 * S(2 * D + m) +
    0.045758 * E * S(2 * D - M) -
    0.040923 * E * S(M - m) -
    0.03472 * S(D) -
    0.030383 * E * S(M + m) +
    0.015327 * S(2 * D - 2 * F) -
    0.012528 * S(m + 2 * F) +
    0.01098 * S(m - 2 * F) +
    0.010675 * S(4 * D - m) +
    0.010034 * S(3 * m) +
    0.008548 * S(4 * D - 2 * m);
  const sun = (1.914602 - 0.004817 * T) * S(M) + 0.019993 * S(2 * M) + 0.000289 * S(3 * M);
  return ((((D + moon - sun - 0.0057) / 360) % 1) + 1) % 1;
}

// where the sun is: alt = its height in degrees, top = how high it gets today, f = 0 at sunrise, 1 at sunset; n = the same for the night
function sunNow(t) {
  t = t || testTime || Date.now();
  const P = placeOnEarth(t),
    R = Math.PI / 180,
    d = new Date(t),
    day = (t - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5,
    B = (2 * Math.PI * (day - 81)) / 364;
  const dec = 23.44 * Math.sin((2 * Math.PI * (284 + day)) / 365) * R,
    eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B),
    la = P.lat * R;
  let h = (((t % 864e5) / 6e4 + 4 * P.lon + eot) / 4 - 180) % 360;
  if (h < -180) h += 360;
  if (h > 180) h -= 360;
  // the real sunrise and sunset of today, when the weather brought them: the path runs from one to the other
  const W = weatherOn() && weather.w;
  let fix = null;
  if (W && W.rise && W.set > W.rise) {
    const dd = Math.round((t - (W.rise + W.set) / 2) / 864e5) * 864e5;
    fix = [W.rise + dd, W.set + dd];
  }
  const sa = h => Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(h * R)) / R;
  const h0 =
    Math.acos(Math.max(-1, Math.min(1, (Math.sin(-0.833 * R) - Math.sin(la) * Math.sin(dec)) / (Math.cos(la) * Math.cos(dec))))) / R;
  if (fix) {
    const v = (((t - fix[0]) / (fix[1] - fix[0])) * 2 - 1) * h0;
    if (Math.abs(v - h) < 12) h = v;
  }
  const hn = h > 0 ? h : h + 360;
  return {
    alt: sa(h),
    top: Math.max(8, sa(0)),
    f: (h + h0) / (2 * h0 || 1),
    n: Math.max(0, Math.min(1, (hn - h0) / (360 - 2 * h0 || 1))),
    pm: h > 0,
    moon: moonPhase(t),
    south: P.lat < 0,
  };
}
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)),
  clamp = v => Math.max(0, Math.min(1, v)),
  rgbText = (c, a) => "rgba(" + c.join() + "," + (+a).toFixed(3) + ")";

// everything the drawing needs, as CSS values. g = the picture: where the horizon is (hz), the highest point (up), left and right end
// of the path (x0, x1, in % of the width), and the size of the sun at noon and at the horizon (r1, r0)
function skyVars(g, s) {
  const low = clamp(1 - s.alt / 24),
    tw = clamp(1 + s.alt / 9),
    nt = clamp((-s.alt - 3) / 6),
    warm = Math.pow(low, 1.25),
    up = Math.sin((Math.max(0, s.alt) * Math.PI) / 180) / Math.sin((s.top * Math.PI) / 180);
  // on the page the path climbs beside the big number (s0, s1 = so far out that even 100.5 kg stays clear) and then goes over it (from yb up)
  const at = (f, h) => {
    f = Math.max(-0.02, Math.min(1.02, f));
    if (!g.arch) return g.x0 + (g.x1 - g.x0) * f;
    const L = f < 0.5,
      a = L ? g.x0 : g.x1,
      b = L ? g.s0 : g.s1,
      y = g.hz - (g.hz - g.up) * clamp(h);
    if (y > g.yb) {
      const k = clamp(h / 0.34);
      return a + (b - a) * k * (2 - k);
    }
    return 50 + (b - 50) * Math.sqrt(Math.max(0, 1 - Math.pow((g.yb - y) / (g.yb - g.up), 2)));
  };
  const r = g.r1 + (g.r0 - g.r1) * Math.pow(low, 1.5),
    x = at(s.f, up),
    y = s.alt >= 0 ? g.hz - (g.hz - g.up) * up : g.hz + clamp(-s.alt / 5) * (r + 6);
  // on Weigh-in (clear) it is golden orange all day, so nobody takes it for the moon. Behind the body on a workout page it is pale at noon
  const gold = g.clear,
    A = mix(gold ? [255, 226, 140] : [255, 250, 243], s.pm ? [255, 196, gold ? 110 : 146] : gold ? [255, 208, 128] : [255, 222, 196], warm),
    Z = mix(gold ? [255, 148, 40] : [255, 234, 216], s.pm ? [255, 112, 66] : gold ? [255, 130, 52] : [255, 162, 118], warm),
    G = mix(gold ? [255, 158, 62] : [255, 206, 170], s.pm ? [255, 104, 52] : [255, 150, 100], warm);
  const nh = Math.sin(Math.PI * clamp(s.n)),
    nx = at(s.n, nh),
    ny = g.hz - (g.hz - g.up) * nh;
  // by day the sky is clear and sharp: only a narrow rim of light round the sun, no haze and nothing on the ground. It comes back a little when
  // the sun is low and red, and at night all of it is as it was
  const haze = g.clear ? Math.max(nt, 0.6 * warm * warm) : 1;
  return {
    "--x": x.toFixed(2) + "%",
    "--y": y.toFixed(1) + "px",
    "--r": r.toFixed(1) + "px",
    "--a": rgbText(A, 1),
    "--z": rgbText(Z, 1),
    "--g1": rgbText(G, ((gold ? 0.46 : 0.3) + (gold ? 0.18 : 0.34) * warm) * tw),
    "--g2": rgbText(G, (0.055 + 0.15 * warm) * tw * haze),
    "--gr": (r * 3.2 * (1 - haze) + g.gl * (1 - 0.12 * warm) * haze).toFixed(0) + "px",
    "--sk": rgbText(mix([255, 222, 196], G, warm), 0.075 * tw * (1 - warm * 0.4) * haze),
    "--po": rgbText(mix(mix([255, 226, 204], G, warm), [186, 196, 222], nt), (0.1 + 0.16 * warm) * tw * haze + 0.05 * nt),
    "--dk": haze.toFixed(2),
    "--px": (x * (1 - nt) + nx * nt).toFixed(1) + "%",
    "--so": s.alt > -5 ? 1 : 0,
    "--nt": nt.toFixed(2),
    "--ca": rgbText(mix(mix([214, 211, 208], s.pm ? [255, 172, 124] : [255, 200, 164], warm * tw), [112, 115, 130], nt), 1),
    "--cb": rgbText(mix(mix([112, 110, 112], s.pm ? [92, 50, 46] : [108, 78, 70], warm * tw), [46, 48, 58], nt), 1),
    "--mx": nx.toFixed(2) + "%",
    "--my": ny.toFixed(1) + "px",
  };
}
const SKY_COLORS = {
  card: { hz: 160, up: 114, x0: 20, x1: 80, r1: 13, r0: 17, gl: 84, m: 7.5 },
  page: { hz: 0, up: 0, x0: 14, x1: 86, s0: 7.7, s1: 92.3, yb: 158, r1: 16, r0: 28, gl: 200, m: 13, arch: 1 },
};
const skyStyle = v =>
  Object.keys(v)
    .map(k => k + ":" + v[k])
    .join(";");
function moonSvg(r, p, south) {
  // only the lit part for p, waxing on the right: the dark side is just sky. South of the equator everything stands upside down
  const wax = p < 0.5,
    k = Math.cos(2 * Math.PI * p);
  if (k > 0.985) return ""; // new moon: nothing to see but stars
  const rx = Math.abs(k) * r,
    s1 = wax ? 1 : 0,
    s2 = k > 0 === wax ? 0 : 1,
    id = "n6m" + r * 10;
  const lit =
      "M" + r + " 0A" + r + " " + r + " 0 0 " + s1 + " " + r + " " + 2 * r + "A" + rx.toFixed(2) + " " + r + " 0 0 " + s2 + " " + r + " 0Z",
    im = '<image href="pictures/weather/moon.webp" width="' + 2 * r + '" height="' + 2 * r + '"';
  return (
    '<svg class="n6-mo" viewBox="0 0 ' +
    2 * r +
    " " +
    2 * r +
    '" style="--tl:' +
    (south ? 162 : -18) +
    'deg"><defs><clipPath id="' +
    id +
    'c"><circle cx="' +
    r +
    '" cy="' +
    r +
    '" r="' +
    r +
    '"/></clipPath><filter id="' +
    id +
    'f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="' +
    r * 0.05 +
    '"/></filter>' +
    '<mask id="' +
    id +
    'm"><path d="' +
    lit +
    '" fill="#fff" stroke="#fff" stroke-width="' +
    r * 0.03 +
    '" filter="url(#' +
    id +
    'f)"/></mask></defs>' +
    '<g clip-path="url(#' +
    id +
    'c)"><g class="l" mask="url(#' +
    id +
    'm)">' +
    im +
    '/><rect width="' +
    2 * r +
    '" height="' +
    2 * r +
    '" fill="#FFFAF0" opacity="' +
    (0.5 * Math.pow((1 + k) / 2, 1.5)).toFixed(2) +
    '"/></g></g></svg>'
  ); // a thin moon is brighter to the eye
}
const STARS_HTML = {
  card: [
    [74, 30, 1.5],
    [91, 45, 1],
    [83, 59, 1],
    [9, 76, 1],
    [62, 84, 1],
    [93, 80, 1.5],
    [33, 91, 1],
  ],
  page: [
    [9, 38, 1.5],
    [21, 47, 1],
    [92, 36, 1],
    [84, 45, 1.5],
    [6, 66, 1],
    [16, 80, 1.5],
    [94, 71, 1],
    [83, 84, 1],
    [60, 31, 1],
    [30, 34, 1],
  ],
}; // never behind the words

// the soft light around the moon: none at new moon, and for a thin moon it sits on its bright side
function moonHalo(s, r) {
  const f = (1 - Math.cos(2 * Math.PI * s.moon)) / 2,
    d = (s.moon < 0.5 ? 1 : -1) * r * 0.8 * (1 - f),
    a = ((s.south ? 162 : -18) * Math.PI) / 180;
  return (
    (f < 0.02 ? 0 : 0.2 + 0.8 * f).toFixed(2) + ";--ex:" + (d * Math.cos(a)).toFixed(1) + "px;--ey:" + (d * Math.sin(a)).toFixed(1) + "px"
  );
}
function skyHtml(kind, on, g) {
  const G = Object.assign({ clear: 1 }, SKY_COLORS[kind], g),
    s = sunNow(),
    w = kind === "card" ? null : weatherNow();
  setTimeout(() => {
    pauseHiddenSky();
    checkSkySpeed();
  }, 60);
  return (
    '<div class="n6-sky n6-s' +
    kind +
    (on ? " n6-on" : "") +
    weatherClasses(w) +
    "\" data-g='" +
    JSON.stringify(G) +
    "' style=\"" +
    skyStyle(skyVars(G, s)) +
    ";--h:" +
    G.hz +
    'px"><div class="n6-air"><u></u><b>' +
    STARS_HTML[kind].map(q => '<i style="left:' + q[0] + "%;top:" + q[1] + "%;width:" + q[2] + "px;height:" + q[2] + 'px"></i>').join("") +
    '</b><i class="n6-ml" style="--lt:' +
    moonHalo(s, G.m) +
    '"></i><i class="n6-gr"></i><div class="n6-lo"><i class="n6-sun"></i>' +
    moonSvg(G.m, s.moon, s.south) +
    '</div><div class="n6-wx">' +
    weatherLayers(w) +
    "</div></div></div>"
  );
}

// the sky already on screen follows the clock: only CSS values change
function updateSky() {
  if (document.hidden) return;
  const L = document.querySelectorAll(".n6-sky:not(.n6-fix)");
  if (!L.length) return;
  const s = sunNow();
  L.forEach(e => {
    const v = skyVars(JSON.parse(e.dataset.g), s);
    for (const k in v) e.style.setProperty(k, v[k]);
  });
}
setInterval(() => {
  updateSky();
  if (document.querySelector(".n6-spage")) {
    refreshWeather();
    if (weatherOn()) showWeather();
  }
}, 60000);
document.addEventListener("visibilitychange", updateSky);
addEventListener("pageshow", updateSky);

// The top of the page: the ruler lies on the horizon
const weighedInToday = () =>
  weightByDay()[weighInDay()] != null && (weighInView().wv == null || weighInView().wv === weightByDay()[weighInDay()]);
