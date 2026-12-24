// The real weather on the Weigh-in page, only after he taps "Show the real weather". The place is rounded, stays on the phone,
// and is never saved in the log.

// The weather shows in the sky of the page, not on the card on Home.
// A web app can't read the iPhone's Weather app, so it asks Open-Meteo.com (free, no key, CC BY 4.0). It starts only when he taps for it
// and the iPhone's own question about his location gets a yes. The place is rounded to 1 decimal (about 10 km) before it is sent, and
// it stays on this phone only (N6WK): never in the log, a backup, an export or the code. At most one look every 30 minutes, never while
// a page waits for it. No yes, no internet or old news: a clear sky that follows the clock, and no error text.
const N6WK = "nitfit:sky",
  n6tz = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "";
let N6W = null,
  N6WX = null,
  N6WB = 0; // N6WX: tests set a sky here, like { k: "rain", q: .7 }
try {
  N6W = JSON.parse(localStorage.getItem(N6WK) || "null");
} catch (_) {}
const n6won = () => !!(N6W && N6W.on && N6W.lat != null && N6W.z === n6tz()); // another time zone = another place: he is asked again
function n6wsave() {
  try {
    localStorage.setItem(N6WK, JSON.stringify(N6W || {}));
  } catch (_) {}
}

// k = the kind of sky, q = how strong, n = its name. Codes: the WMO list that Open-Meteo uses
function n6wsky(c, cl) {
  const R = (n, q) => ({ k: "rain", q, n });
  if (c >= 95) return { k: "storm", q: 1, n: "Thunder" };
  if (c === 45 || c === 48) return { k: "fog", q: 1, n: "Fog" };
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return { k: "snow", q: c === 75 || c === 86 ? 1 : c === 73 ? 0.75 : 0.5, n: "Snow" };
  if (c >= 51 && c <= 57) return R("Drizzle", 0.35);
  if ((c >= 61 && c <= 67) || (c >= 80 && c <= 82))
    return c === 65 || c === 67 || c === 82 ? R("Heavy rain", 1) : c === 63 || c === 81 ? R("Rain", 0.75) : R("Light rain", 0.5);
  if (c === 3 || cl >= 80) return { k: "cloud", q: 1, n: "Cloudy" };
  if (c === 2 || cl >= 35) return { k: "part", q: 1, n: "Partly cloudy" };
  return { k: "clear", q: 0, n: "Clear" };
}
function n6wnow() {
  if (N6WX) return N6WX;
  if (!n6won() || !N6W.w) return null;
  const a = Date.now() - N6W.w.at;
  return a >= -6e4 && a < 2 * 36e5 ? n6wsky(N6W.w.c, N6W.w.n) : null;
}
async function n6wget(now) {
  if (!n6won() || N6WB || document.hidden) return;
  const t = Date.now();
  if (!now && (t - ((N6W.w || {}).at || 0) < 30 * 6e4 || t - (N6W.tr || 0) < 10 * 6e4)) return;
  N6WB = 1;
  N6W.tr = t;
  const ac = new AbortController(),
    to = setTimeout(() => ac.abort(), 8000);
  try {
    const r = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=" +
        N6W.lat +
        "&longitude=" +
        N6W.lon +
        "&current=weather_code,cloud_cover,is_day&daily=sunrise,sunset&timeformat=unixtime&timezone=auto&forecast_days=1",
      { signal: ac.signal, credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store" }
    );
    const j = r.ok ? await r.json() : null,
      c = j && j.current,
      d = j && j.daily;
    if (c && Number.isFinite(c.weather_code) && n6won()) {
      N6W.w = {
        at: t,
        c: c.weather_code,
        n: +c.cloud_cover || 0,
        rise: d && d.sunrise ? d.sunrise[0] * 1000 : 0,
        set: d && d.sunset ? d.sunset[0] * 1000 : 0,
      };
      n6wsave();
      n6wshow();
    }
  } catch (_) {
  } finally {
    clearTimeout(to);
    N6WB = 0;
  }
}

// The drawing. The clouds are masks (pictures/weather, made by tools/pictures/make_weather.py), their color comes from the hour (n6skyVars)
// by day no cloud shapes any more, only a soft hazy sky with the sun behind it (vl, gw). At night the clouds stay as they were (nc). Around
// sunset one goes over into the other with --nt, and what can't be seen isn't there at all
function n6wx(w) {
  if (!w || w.k === "clear") return "";
  const alt = n6sun().alt,
    day = alt > -9,
    nt = alt < -3,
    k = w.k,
    q = ' style="opacity:' + (0.25 + 0.75 * w.q).toFixed(2) + '"';
  const sky =
    (day ? '<div class="vl"><i></i>' + (/rain|storm|snow/.test(k) ? "" : "<i></i>") + '</div><i class="gw"></i>' : "") +
    (nt && k !== "fog"
      ? '<div class="nc">' +
        (k !== "part" ? '<i class="ov"></i>' : "") +
        (k === "part" || k === "cloud" ? '<i class="c1"></i><i class="c2"></i>' : "") +
        "</div>"
      : "");
  const rain = '<span class="rn"' + q + "><i></i>" + (w.q > 0.4 ? "<i></i>" : "") + "</span>";
  return (
    (k === "storm" ? '<i class="fl"></i>' : "") +
    sky +
    (k === "fog"
      ? '<i class="fg"></i><i class="fg b"></i>'
      : k === "snow"
        ? '<span class="sn"' + q + "><i></i><i></i></span>"
        : k === "rain" || k === "storm"
          ? rain
          : "")
  );
}
const n6wcls = w => (w && w.k !== "clear" ? " n6w n6w-" + w.k : "");
function n6wshow() {
  // the sky on the page changes in place, nothing else is drawn again. The card on Home never shows weather
  const w = n6wnow();
  document.querySelectorAll(".n6-spage").forEach(e => {
    e.className = e.className.replace(/ n6w(-\w+)?(?= |$)/g, "") + n6wcls(w);
    const x = e.querySelector(".n6-wx"),
      h = n6wx(w);
    if (x && x.innerHTML !== h) x.innerHTML = h;
  });
  n6sunTick();
  const l = $("#page .n6-wl"),
    t = n6wlab();
  if (l && l.textContent !== t) l.textContent = t;
  n6wrow();
}
const n6wlab = () => {
  const w = n6wnow();
  return w ? " · " + w.n : "";
};

// Off screen, or under an open page: everything stands still
let N6IO = null;
function n6wpause() {
  if (!N6IO && "IntersectionObserver" in window)
    N6IO = new IntersectionObserver(L =>
      L.forEach(x => {
        x.target.__off = !x.isIntersecting;
        n6widle(x.target);
      })
    );
  document.querySelectorAll(".n6-sky").forEach(e => {
    if (!e.__io && N6IO) {
      e.__io = 1;
      N6IO.observe(e);
    }
    n6widle(e);
  });
}
const n6widle = e => e.classList.toggle("n6-idle", !!e.__off || (!!PAGE && !e.closest("#page")));

// The way in: one quiet line under Save, until it is on. Also in Settings, Look
const N6WIC =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5.6V3.8M6.6 7.8L5.3 6.5M17.4 7.8l1.3-1.3M8.3 11.2a3.9 3.9 0 0 1 7.5-.9"/><path d="M7.6 19.5h8.9a3.4 3.4 0 0 0 .4-6.8 4.9 4.9 0 0 0-9.4-.7 3.8 3.8 0 0 0 .1 7.5z"/></svg>';
function n6wrow() {
  const e = $("#page .n6-wask");
  if (e) {
    const show = !n6won() && !(N6W && N6W.no) && "geolocation" in navigator;
    e.hidden = !show;
  }
}
const n6wask = () =>
  '<button class="n6-wask" data-a="n6wgo"' +
  (n6won() || (N6W && N6W.no) || !("geolocation" in navigator) ? " hidden" : "") +
  ">" +
  N6WIC +
  "Show the real weather</button>";
let N6WASK = 0;
function n6wstart() {
  if (N6WASK || !("geolocation" in navigator)) return;
  N6WASK = 1;
  navigator.geolocation.getCurrentPosition(
    p => {
      N6WASK = 0;
      const r = v => Math.round(v * 10) / 10;
      N6W = { on: 1, lat: r(p.coords.latitude), lon: r(p.coords.longitude), z: n6tz() };
      N6PLACE = null;
      n6wsave();
      haptic();
      n6wshow();
      n6wtogdraw();
      n6wget(true);
    },
    () => {
      N6WASK = 0;
      N6W = { on: 0, no: 1 };
      n6wsave();
      n6wtogdraw();
      const e = $("#page .n6-wask");
      if (e) {
        e.textContent = "No location, so the sky follows the clock";
        e.disabled = true;
        setTimeout(n6wrow, 4000);
      }
    },
    { enableHighAccuracy: false, maximumAge: 36e5, timeout: 20000 }
  );
}
ACT.n6wgo = () => {
  haptic();
  n6wstart();
};
ACT.n6wtog = () => {
  haptic();
  if (n6won()) {
    N6W = { on: 0, no: 1 };
    N6PLACE = null;
    n6wsave();
    n6wshow();
    n6wtogdraw();
  } else n6wstart();
};
function n6wtogdraw() {
  const b = $('#page [data-a="n6wtog"]');
  if (b) b.classList.toggle("n4-on", n6won());
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) setTimeout(n6wget, 600);
});

// A phone that can't keep up gets a lighter sky: a short look at its frames, one second after rain or snow starts on the page.
// Too many late ones = one layer less, and the drops wait while he scrolls or turns the ruler ----
let N6LITE = 0,
  N6LOOK = 0;
function n6wlook() {
  if (N6LITE || N6LOOK || !$("#page .n6w-rain,#page .n6w-snow,#page .n6w-storm") || document.hidden) return;
  N6LOOK = 1;
  setTimeout(() => {
    let l = 0,
      n = 0,
      late = 0,
      t0 = performance.now();
    const k = t => {
      if (l) {
        n++;
        if (t - l > 26) late++;
      }
      l = t;
      if (performance.now() - t0 < 900) return requestAnimationFrame(k);
      N6LOOK = 0;
      if (n > 8 && !document.hidden && late / n > 0.2) {
        N6LITE = 1;
        document.documentElement.classList.add("n6lite");
        let to = 0;
        document.addEventListener(
          "scroll",
          () => {
            const e = $("#page .n6-sky");
            if (!e) return;
            e.classList.add("n6-hold");
            clearTimeout(to);
            to = setTimeout(() => e.classList.remove("n6-hold"), 140);
          },
          { capture: true, passive: true }
        );
      }
    };
    requestAnimationFrame(k);
  }, 1000);
}
