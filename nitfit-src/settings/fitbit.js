// Reads steps and sleep from Google Health for a Fitbit. Off until he connects it.

// The old Fitbit Web API closed in November 2026. Fitbit Air data now comes from the Google Health API
// (health.googleapis.com/v4), signed in with Google. NitFit has no server, so it uses Google's browser
// sign-in that hands back a short access token (about 1 hour). Nit signs in himself on Google's page;
// NitFit never sees his password. The token and the synced numbers stay on this phone (localStorage),
// never in the event log, so they are never in a backup or in the code.
const N4GH_KEY = "nitfit:gh",
  N4GHD_KEY = "nitfit:ghd";
const N4GH_SCOPES = [
  "openid",
  "email",
  "https://www.googleapis.com/auth/googlehealth.activity_and_fitness.readonly",
  "https://www.googleapis.com/auth/googlehealth.sleep.readonly",
];
const N4GH_API = "https://health.googleapis.com/v4/users/me/dataTypes/";
const n4ghRedirect = () => location.origin + location.pathname.replace(/index\.html$/, "");
function n4gh() {
  try {
    return JSON.parse(localStorage.getItem(N4GH_KEY) || "{}");
  } catch (_) {
    return {};
  }
}
function n4ghSet(p) {
  const g = Object.assign(n4gh(), p);
  try {
    localStorage.setItem(N4GH_KEY, JSON.stringify(g));
  } catch (_) {}
  return g;
}
function n4ghData() {
  try {
    return JSON.parse(localStorage.getItem(N4GHD_KEY) || "{}");
  } catch (_) {
    return {};
  }
}
function n4ghOk() {
  const g = n4gh();
  return !!(g.tok && g.exp > Date.now());
}
function n4ghDay(iso) {
  const d = n4ghData().days;
  return d && d[iso];
}

// sign in on Google's own page (full-page, so it also works inside the Home Screen app)
function n4ghSignIn(silent) {
  const g = n4gh();
  if (!g.cid) return;
  const st = Math.random().toString(36).slice(2) + Date.now().toString(36);
  n4ghSet({ state: st, silent: !!silent, tried: Date.now() });
  const q = new URLSearchParams({
    client_id: g.cid,
    redirect_uri: n4ghRedirect(),
    response_type: "token",
    scope: N4GH_SCOPES.join(" "),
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
    g = n4gh();
  try {
    history.replaceState(null, "", location.pathname + location.search);
  } catch (_) {}
  if (!g.state || p.get("state") !== g.state) return; // not ours
  n4ghSet({ state: null });
  if (p.get("error")) {
    n4ghSet({ need: true, err: g.silent ? "" : p.get("error") });
    if (!g.silent) setTimeout(() => toast("Fitbit sign-in was not finished"), 900);
    return;
  }
  n4ghSet({ tok: p.get("access_token"), exp: Date.now() + (+p.get("expires_in") || 3600) * 1000 - 60000, need: false, err: "", on: true });
  setTimeout(() => {
    if (!g.silent) {
      toast("Fitbit connected");
      openPage({ kind: "n4fit" });
    }
    n4ghSync(true);
  }, 700);
})();

async function n4ghFetch(path, body, method) {
  const g = n4gh(),
    r = await fetch((path.startsWith("http") ? "" : N4GH_API) + path, {
      method: method || (body ? "POST" : "GET"),
      headers: Object.assign({ Authorization: "Bearer " + g.tok }, body ? { "Content-Type": "application/json" } : {}),
      body: body ? JSON.stringify(body) : undefined,
    });
  if (r.status === 401) {
    n4ghSet({ tok: null, exp: 0 });
    throw new Error("signin");
  }
  if (!r.ok) throw new Error("http " + r.status + " " + (await r.text()).slice(0, 160));
  return r.json();
}
const n4cd = iso => {
  const p = iso.split("-").map(Number);
  return { date: { year: p[0], month: p[1], day: p[2] }, time: { hours: 0, minutes: 0, seconds: 0, nanos: 0 } };
};
const n4isoOf = c =>
  c && c.date ? c.date.year + "-" + String(c.date.month).padStart(2, "0") + "-" + String(c.date.day).padStart(2, "0") : "";

// pull the last 14 days: total and active calories per day, active calories per hour for the last 3 days, and sleep
let N4GHBUSY = false;
async function n4ghSync(force) {
  const g = n4gh();
  if (!g.on || N4GHBUSY) return;
  if (!n4ghOk()) return;
  const d0 = n4ghData();
  if (!force && d0.at && Date.now() - d0.at < 10 * 60000) return;
  N4GHBUSY = true;
  try {
    if (!g.email) {
      try {
        const u = await n4ghFetch("https://openidconnect.googleapis.com/v1/userinfo");
        if (u.email) n4ghSet({ email: u.email });
      } catch (_) {}
    }
    const RT = window.N4TODAY || N4TODAY,
      end = n4add(RT, 1),
      start = n4add(RT, -13),
      days = {};
    const day = iso => days[iso] || (days[iso] = {});
    for (const [type, key, f] of [
      ["total-calories", "totalCalories", "kt"],
      ["active-energy-burned", "activeEnergyBurned", "k"],
    ]) {
      try {
        const r = await n4ghFetch(type + "/dataPoints:dailyRollUp", {
          range: { start: n4cd(start), end: n4cd(end) },
          windowSizeDays: 1,
          pageSize: 14,
        });
        (r.rollupDataPoints || []).forEach(x => {
          const iso = n4isoOf(x.civilStartTime);
          if (iso && x[key] && x[key].kcalSum != null) day(iso)[f] = Math.round(x[key].kcalSum);
        });
      } catch (e) {
        if (e.message === "signin") throw e;
      }
    }
    // hour by hour (active calories) for the last 3 days, for the Training page graph
    try {
      const s = new Date(n4dt(n4add(RT, -2))),
        e = new Date(n4dt(end));
      const r = await n4ghFetch("active-energy-burned/dataPoints:rollUp", {
        range: { startTime: s.toISOString(), endTime: e.toISOString() },
        windowSize: "3600s",
        pageSize: 100,
      });
      (r.rollupDataPoints || []).forEach(x => {
        if (!x.startTime || !x.activeEnergyBurned) return;
        const t = new Date(x.startTime),
          iso = n4iso(t);
        const dd = day(iso);
        (dd.h || (dd.h = Array(24).fill(0)))[t.getHours()] += x.activeEnergyBurned.kcalSum || 0;
      });
    } catch (e) {
      if (e.message === "signin") throw e;
    }
    // sleep: minutes asleep, counted on the morning you woke up
    try {
      const flt = 'sleep.interval.civil_end_time >= "' + start + '" AND sleep.interval.civil_end_time < "' + end + '"';
      const r = await n4ghFetch("sleep/dataPoints?pageSize=25&filter=" + encodeURIComponent(flt));
      (r.dataPoints || []).forEach(x => {
        const s = x.sleep;
        if (!s || !s.interval || !s.summary) return;
        const iso = n4isoOf(s.interval.civilEndTime) || (s.interval.endTime ? n4iso(new Date(s.interval.endTime)) : "");
        if (iso) day(iso).sl = (day(iso).sl || 0) + (+s.summary.minutesAsleep || 0);
      });
    } catch (e) {
      if (e.message === "signin") throw e;
    }
    const keep = Object.assign({}, d0.days || {}, days);
    localStorage.setItem(N4GHD_KEY, JSON.stringify({ at: Date.now(), days: keep }));
    Object.keys(days).forEach(iso => {
      if (N4DAY[iso]) delete N4DAY[iso]._kb;
    });
    n4ghSet({ err: "" });
    if (PAGE && (PAGE.kind === "n4fit" || PAGE.kind === "n4score")) renderPage(true);
    else if (!PAGE) render();
  } catch (e) {
    n4ghSet({ err: e.message === "signin" ? "" : String(e.message || e).slice(0, 120), need: e.message === "signin" });
    if (PAGE && PAGE.kind === "n4fit") renderPage(true);
  } finally {
    N4GHBUSY = false;
  }
}

// on open: sync, or quietly get a fresh sign-in from Google when the hour is up (at most every 3 hours)
setTimeout(() => {
  const g = n4gh();
  if (!g.on || !g.cid) return;
  if (n4ghOk()) return n4ghSync();
  const busy = activeSession();
  if (!busy && !PAGE && (!g.tried || Date.now() - g.tried > 3 * 3600000)) n4ghSignIn(true);
}, 2500);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && n4gh().on && n4ghOk()) n4ghSync();
});

// The Fitbit page in Settings
const n4ago = t => {
  const m = Math.round((Date.now() - t) / 60000);
  return m < 1 ? "just now" : m < 60 ? m + " min ago" : Math.round(m / 60) + " h ago";
};
N4V.n4fit = () => {
  const g = n4gh(),
    d = n4ghData(),
    on = !!g.on,
    ok = n4ghOk();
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
    (on && d.at ? "<small>Last synced " + n4ago(d.at) + "</small>" : "") +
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
      n4row("Authorized JavaScript origin", "", "n4copy", {
        sub: esc(location.origin),
        attr: ' data-v="' + esc(location.origin) + '"',
        right: '<span class="n4-cbtn">Copy</span>',
      }) +
      n4row("Authorized redirect URI", "", "n4copy", {
        sub: esc(n4ghRedirect()),
        attr: ' data-v="' + esc(n4ghRedirect()) + '"',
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
        '<div class="n4-fbgo"><button class="n4-edsave" data-a="n4ghSyncNow">' + (N4GHBUSY ? "Syncing..." : "Sync now") + "</button></div>";
    if (g.err) h += '<p class="n4-sgf n4-warn">Last try did not work: ' + esc(g.err) + "</p>";
    const days = Object.keys(d.days || {})
      .sort()
      .reverse()
      .slice(0, 7);
    if (on && days.length)
      h += n4grp(
        days
          .map(iso => {
            const x = d.days[iso],
              t = n4dt(iso);
            return n4row(
              N4WD[t.getDay()].slice(0, 3) + " " + t.getDate() + " " + N4MON[t.getMonth()].slice(0, 3),
              x.kt != null ? n4n(x.kt) + " kcal" : "--",
              null,
              { sub: x.sl ? Math.floor(x.sl / 60) + "h " + (x.sl % 60) + "m sleep" : "" }
            );
          })
          .join(""),
        "From your Fitbit Air"
      );
    h += n4grp(
      n4row("Calories", "Training page", null) + n4row("Sleep", "Sleep card", null),
      "What NitFit reads",
      "NitFit only reads. It never changes anything in your Fitbit or Google account."
    );
    h += n4grp(
      n4row("Change Client ID", "", "n4ghReset", { blue: true }) + (on ? n4row("Disconnect Fitbit", "", "n4ghOff", { blue: true }) : "")
    );
  }
  return n4pg("n4fit", "Fitbit Air", h);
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
  n4ghSet({ cid: v });
  haptic();
  renderPage(true);
};
ACT.n4ghConnect = () => {
  haptic();
  n4ghSignIn(false);
};
ACT.n4ghSyncNow = () => {
  haptic();
  n4ghSync(true);
  renderPage(true);
};
ACT.n4ghReset = () => {
  localStorage.removeItem(N4GH_KEY);
  haptic();
  renderPage(true);
};
ACT.n4ghOff = () => {
  const g = n4gh();
  if (g.tok)
    fetch("https://oauth2.googleapis.com/revoke?token=" + encodeURIComponent(g.tok), {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    }).catch(() => {});
  n4ghSet({ tok: null, exp: 0, on: false, need: false, email: null });
  localStorage.removeItem(N4GHD_KEY);
  Object.values(N4DAY).forEach(r => {
    delete r._kb;
  });
  haptic();
  toast("Fitbit disconnected");
  renderPage(true);
};
