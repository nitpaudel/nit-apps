// Reads steps and sleep from Google Health for a Fitbit. Off until he connects it.

// The old Fitbit Web API closed in November 2026. Fitbit Air data now comes from the Google Health API
// (health.googleapis.com/v4), signed in with Google. NitFit has no server, so it uses Google's browser
// sign-in that hands back a short access token (about 1 hour). Nit signs in himself on Google's page;
// NitFit never sees his password. The token and the synced numbers stay on this phone (localStorage),
// never in the event log, so they are never in a backup or in the code.
const FITBIT_KEY = "nitfit:gh",
  FITBIT_DATA_KEY = "nitfit:ghd";
const FITBIT_SCOPES = [
  "openid",
  "email",
  "https://www.googleapis.com/auth/googlehealth.activity_and_fitness.readonly",
  "https://www.googleapis.com/auth/googlehealth.sleep.readonly",
];
const HEALTH_API = "https://health.googleapis.com/v4/users/me/dataTypes/";
const fitbitRedirect = () => location.origin + location.pathname.replace(/index\.html$/, "");
function fitbit() {
  try {
    return JSON.parse(localStorage.getItem(FITBIT_KEY) || "{}");
  } catch (_) {
    return {};
  }
}
function saveFitbit(p) {
  const g = Object.assign(fitbit(), p);
  try {
    localStorage.setItem(FITBIT_KEY, JSON.stringify(g));
  } catch (_) {}
  return g;
}
function fitbitData() {
  try {
    return JSON.parse(localStorage.getItem(FITBIT_DATA_KEY) || "{}");
  } catch (_) {
    return {};
  }
}
function fitbitSignedIn() {
  const g = fitbit();
  return !!(g.tok && g.exp > Date.now());
}
function n4ghDay(iso) {
  const d = fitbitData().days;
  return d && d[iso];
}

// sign in on Google's own page (full-page, so it also works inside the Home Screen app)
function fitbitSignIn(silent) {
  const g = fitbit();
  if (!g.cid) return;
  const st = Math.random().toString(36).slice(2) + Date.now().toString(36);
  saveFitbit({ state: st, silent: !!silent, tried: Date.now() });
  const q = new URLSearchParams({
    client_id: g.cid,
    redirect_uri: fitbitRedirect(),
    response_type: "token",
    scope: FITBIT_SCOPES.join(" "),
    state: st,
    include_granted_scopes: "false",
  });
  if (silent) {
    q.set("prompt", "none");
    if (g.email) q.set("login_hint", g.email);
  }
  location.assign("https://accounts.google.com/o/oauth2/v2/auth?" + q.toString());
}

// back from Google: the token comes in the part of the address after #
(function n4ghReturn() {
  const h = location.hash || "";
  if (!/(access_token|error)=/.test(h)) return;
  const p = new URLSearchParams(h.slice(1)),
    g = fitbit();
  try {
    history.replaceState(null, "", location.pathname + location.search);
  } catch (_) {}
  if (!g.state || p.get("state") !== g.state) return; // not ours
  saveFitbit({ state: null });
  if (p.get("error")) {
    saveFitbit({ need: true, err: g.silent ? "" : p.get("error") });
    if (!g.silent) setTimeout(() => toast("Fitbit sign-in was not finished"), 900);
    return;
  }
  saveFitbit({
    tok: p.get("access_token"),
    exp: Date.now() + (+p.get("expires_in") || 3600) * 1000 - 60000,
    need: false,
    err: "",
    on: true,
  });
  setTimeout(() => {
    if (!g.silent) {
      toast("Fitbit connected");
      openPage({ kind: "n4fit" });
    }
    syncFitbit(true);
  }, 700);
})();

async function fitbitFetch(path, body, method) {
  const g = fitbit(),
    r = await fetch((path.startsWith("http") ? "" : HEALTH_API) + path, {
      method: method || (body ? "POST" : "GET"),
      headers: Object.assign({ Authorization: "Bearer " + g.tok }, body ? { "Content-Type": "application/json" } : {}),
      body: body ? JSON.stringify(body) : undefined,
    });
  if (r.status === 401) {
    saveFitbit({ tok: null, exp: 0 });
    throw new Error("signin");
  }
  if (!r.ok) throw new Error("http " + r.status + " " + (await r.text()).slice(0, 160));
  return r.json();
}
const googleDate = iso => {
  const p = iso.split("-").map(Number);
  return { date: { year: p[0], month: p[1], day: p[2] }, time: { hours: 0, minutes: 0, seconds: 0, nanos: 0 } };
};
const isoOfGoogleDate = c =>
  c && c.date ? c.date.year + "-" + String(c.date.month).padStart(2, "0") + "-" + String(c.date.day).padStart(2, "0") : "";

// pull the last 14 days: total and active calories per day, active calories per hour for the last 3 days, and sleep
let fitbitBusy = false;
async function syncFitbit(force) {
  const g = fitbit();
  if (!g.on || fitbitBusy) return;
  if (!fitbitSignedIn()) return;
  const d0 = fitbitData();
  if (!force && d0.at && Date.now() - d0.at < 10 * 60000) return;
  fitbitBusy = true;
  try {
    if (!g.email) {
      try {
        const u = await fitbitFetch("https://openidconnect.googleapis.com/v1/userinfo");
        if (u.email) saveFitbit({ email: u.email });
      } catch (_) {}
    }
    const RT = TODAY,
      end = shiftDay(RT, 1),
      start = shiftDay(RT, -13),
      days = {};
    const day = iso => days[iso] || (days[iso] = {});
    for (const [type, key, f] of [
      ["total-calories", "totalCalories", "kt"],
      ["active-energy-burned", "activeEnergyBurned", "k"],
    ]) {
      try {
        const r = await fitbitFetch(type + "/dataPoints:dailyRollUp", {
          range: { start: googleDate(start), end: googleDate(end) },
          windowSizeDays: 1,
          pageSize: 14,
        });
        (r.rollupDataPoints || []).forEach(x => {
          const iso = isoOfGoogleDate(x.civilStartTime);
          if (iso && x[key] && x[key].kcalSum != null) day(iso)[f] = Math.round(x[key].kcalSum);
        });
      } catch (e) {
        if (e.message === "signin") throw e;
      }
    }
    // hour by hour (active calories) for the last 3 days, for the Training page graph
    try {
      const s = new Date(dateOf(shiftDay(RT, -2))),
        e = new Date(dateOf(end));
      const r = await fitbitFetch("active-energy-burned/dataPoints:rollUp", {
        range: { startTime: s.toISOString(), endTime: e.toISOString() },
        windowSize: "3600s",
        pageSize: 100,
      });
      (r.rollupDataPoints || []).forEach(x => {
        if (!x.startTime || !x.activeEnergyBurned) return;
        const t = new Date(x.startTime),
          iso = isoOf(t);
        const dd = day(iso);
        (dd.h || (dd.h = Array(24).fill(0)))[t.getHours()] += x.activeEnergyBurned.kcalSum || 0;
      });
    } catch (e) {
      if (e.message === "signin") throw e;
    }
    // sleep: minutes asleep, counted on the morning you woke up
    try {
      const flt = 'sleep.interval.civil_end_time >= "' + start + '" AND sleep.interval.civil_end_time < "' + end + '"';
      const r = await fitbitFetch("sleep/dataPoints?pageSize=25&filter=" + encodeURIComponent(flt));
      (r.dataPoints || []).forEach(x => {
        const s = x.sleep;
        if (!s || !s.interval || !s.summary) return;
        const iso = isoOfGoogleDate(s.interval.civilEndTime) || (s.interval.endTime ? isoOf(new Date(s.interval.endTime)) : "");
        if (iso) day(iso).sl = (day(iso).sl || 0) + (+s.summary.minutesAsleep || 0);
      });
    } catch (e) {
      if (e.message === "signin") throw e;
    }
    const keep = Object.assign({}, d0.days || {}, days);
    localStorage.setItem(FITBIT_DATA_KEY, JSON.stringify({ at: Date.now(), days: keep }));
    Object.keys(days).forEach(iso => {
      if (dayRecords[iso]) delete dayRecords[iso]._kb;
    });
    saveFitbit({ err: "" });
    if (PAGE && (PAGE.kind === "n4fit" || PAGE.kind === "n4score")) renderPage(true);
    else if (!PAGE) render();
  } catch (e) {
    saveFitbit({ err: e.message === "signin" ? "" : String(e.message || e).slice(0, 120), need: e.message === "signin" });
    if (PAGE && PAGE.kind === "n4fit") renderPage(true);
  } finally {
    fitbitBusy = false;
  }
}

// on open: sync, or quietly get a fresh sign-in from Google when the hour is up (at most every 3 hours)
setTimeout(() => {
  const g = fitbit();
  if (!g.on || !g.cid) return;
  if (fitbitSignedIn()) return syncFitbit();
  const busy = activeSession();
  if (!busy && !PAGE && (!g.tried || Date.now() - g.tried > 3 * 3600000)) fitbitSignIn(true);
}, 2500);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && fitbit().on && fitbitSignedIn()) syncFitbit();
});

// The Fitbit page in Settings
const agoText = t => {
  const m = Math.round((Date.now() - t) / 60000);
  return m < 1 ? "just now" : m < 60 ? m + " min ago" : Math.round(m / 60) + " h ago";
};
PAGE_VIEWS.n4fit = () => {
  const g = fitbit(),
    d = fitbitData(),
    on = !!g.on,
    ok = fitbitSignedIn();
  const status = !g.cid
    ? "Not set up yet"
    : !on
      ? "Not connected"
      : g.need || !ok
        ? "Signed out, tap Sign in again"
        : "Connected" + (g.email ? " as " + esc(g.email) : "");
  let h =
    '<div class="n4-fbhd"><div class="n4-fblogo"><svg viewBox="0 0 24 24"><g fill="#00B0B9">' +
    [
      [12, 3],
      [12, 7.5],
      [12, 12],
      [12, 16.5],
      [12, 21],
      [16.5, 7.5],
      [16.5, 12],
      [16.5, 16.5],
      [21, 12],
      [7.5, 7.5],
      [7.5, 12],
      [7.5, 16.5],
      [3, 12],
    ]
      .map(
        (p, i) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i < 5 ? 1.7 : i < 8 ? 1.5 : i < 9 ? 1.3 : i < 12 ? 1.2 : 1) + '"/>'
      )
      .join("") +
    "</g></svg></div>" +
    '<b>Fitbit Air</b><span class="' +
    (on && ok && !g.need ? "n4-ok" : "") +
    '">' +
    status +
    "</span>" +
    (on && d.at ? "<small>Last synced " + agoText(d.at) + "</small>" : "") +
    "</div>";
  if (!g.cid) {
    h +=
      '<p class="n4-sgh">Set up once</p><div class="n4-sgp n4-fbsteps">' +
      [
        "On a computer, open console.cloud.google.com and sign in with the Google account your Fitbit Air uses.",
        "Make a new project called NitFit.",
        "In the search bar, find Google Health API and tap Enable.",
        "Go to Google Auth Platform. Set it up as External, add your own email as a test user.",
        "Under Data Access, add the Google Health API scopes for activity and fitness, and sleep (both read only).",
        "Under Clients, make a new client of type Web application. Add the two addresses below.",
        "Copy the Client ID and paste it here.",
      ]
        .map((t, i) => '<div class="n4-fbstep"><i>' + (i + 1) + "</i><span>" + t + "</span></div>")
        .join("") +
      "</div>";
    h +=
      '<p class="n4-sgh">Addresses to add in Google Cloud</p><div class="n4-sgp n4-fbaddr">' +
      settingsRow("Authorized JavaScript origin", "", "n4copy", {
        sub: esc(location.origin),
        attr: ' data-v="' + esc(location.origin) + '"',
        right: '<span class="n4-cbtn">Copy</span>',
      }) +
      settingsRow("Authorized redirect URI", "", "n4copy", {
        sub: esc(fitbitRedirect()),
        attr: ' data-v="' + esc(fitbitRedirect()) + '"',
        right: '<span class="n4-cbtn">Copy</span>',
      }) +
      "</div>";
    h +=
      '<p class="n4-sgh">Client ID</p><div class="n4-sgp n4-fbbox"><textarea id="n4ghcid" class="n4-cid" rows="3" placeholder="Paste the Client ID, it ends in .apps.googleusercontent.com" autocapitalize="none" autocorrect="off" spellcheck="false"></textarea></div>' +
      '<p class="n4-sgf">The Client ID is not a password. NitFit keeps it on this phone only.</p><div class="n4-fbgo"><button class="n4-edsave" data-a="n4ghSaveCid">Save Client ID</button></div>';
  } else {
    if (!on || g.need || !ok)
      h +=
        '<div class="n4-fbgo"><button class="n4-edsave" data-a="n4ghConnect">' +
        (on ? "Sign in again" : "Connect Fitbit") +
        '</button></div><p class="n4-sgf">You sign in on Google\'s own page. NitFit never sees your password.</p>';
    else
      h +=
        '<div class="n4-fbgo"><button class="n4-edsave" data-a="n4ghSyncNow">' +
        (fitbitBusy ? "Syncing..." : "Sync now") +
        "</button></div>";
    if (g.err) h += '<p class="n4-sgf n4-warn">Last try did not work: ' + esc(g.err) + "</p>";
    const days = Object.keys(d.days || {})
      .sort()
      .reverse()
      .slice(0, 7);
    if (on && days.length)
      h += settingsGroup(
        days
          .map(iso => {
            const x = d.days[iso],
              t = dateOf(iso);
            return settingsRow(
              WEEKDAY_NAMES[t.getDay()].slice(0, 3) + " " + t.getDate() + " " + MONTHS[t.getMonth()].slice(0, 3),
              x.kt != null ? settingNumber(x.kt) + " kcal" : "--",
              null,
              { sub: x.sl ? Math.floor(x.sl / 60) + "h " + (x.sl % 60) + "m sleep" : "" }
            );
          })
          .join(""),
        "From your Fitbit Air"
      );
    h += settingsGroup(
      settingsRow("Calories", "Training page", null) + settingsRow("Sleep", "Sleep card", null),
      "What NitFit reads",
      "NitFit only reads. It never changes anything in your Fitbit or Google account."
    );
    h += settingsGroup(
      settingsRow("Change Client ID", "", "n4ghReset", { blue: true }) +
        (on ? settingsRow("Disconnect Fitbit", "", "n4ghOff", { blue: true }) : "")
    );
  }
  return settingsPage("n4fit", "Fitbit Air", h);
};
ACT.n4copy = el => {
  const v = el.dataset.v;
  if (navigator.clipboard)
    navigator.clipboard.writeText(v).then(
      () => toast("Copied"),
      () => toast(v)
    );
  else toast(v);
  haptic();
};
ACT.n4ghSaveCid = () => {
  const v = ($("#n4ghcid").value || "").trim();
  if (!/^[\w-]+\.apps\.googleusercontent\.com$/.test(v)) return toast("That doesn't look like a Client ID");
  saveFitbit({ cid: v });
  haptic();
  renderPage(true);
};
ACT.n4ghConnect = () => {
  haptic();
  fitbitSignIn(false);
};
ACT.n4ghSyncNow = () => {
  haptic();
  syncFitbit(true);
  renderPage(true);
};
ACT.n4ghReset = () => {
  localStorage.removeItem(FITBIT_KEY);
  haptic();
  renderPage(true);
};
ACT.n4ghOff = () => {
  const g = fitbit();
  if (g.tok)
    fetch("https://oauth2.googleapis.com/revoke?token=" + encodeURIComponent(g.tok), {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    }).catch(() => {});
  saveFitbit({ tok: null, exp: 0, on: false, need: false, email: null });
  localStorage.removeItem(FITBIT_DATA_KEY);
  Object.values(dayRecords).forEach(r => {
    delete r._kb;
  });
  haptic();
  toast("Fitbit disconnected");
  renderPage(true);
};
