// Settings and its pages: app, units, notifications, storage, feedback, goal, split.

function openPickSheet(t, sub, html, opts) {
  openSheet(t, sub, '<div class="n4 n4-shc">' + html + "</div>", opts);
}
// each door of Settings has one colour, and the pages behind it keep it
const PAGE_INK = {
  n4train: "train",
  n4goal: "train",
  n4split: "train",
  n4rest: "train",
  n4mus: "train",
  n4wlog: "logging",
  n4body: "body",
  n4notif: "notif",
  n4look: "look",
  n4data: "data",
  n4sto: "data",
};
function settingsPage(k, title, body, right) {
  return (
    '<div class="n4 pf n4-spg pf-' +
    (PAGE_INK[k] || "look") +
    '" data-n4="' +
    k +
    '">' +
    pageNav(title, right) +
    body +
    '<div style="height:50px"></div></div>'
  );
}
// a choice of a few: every answer stands there, and a line lies under the one that counts. list: [value, words]
const choiceLine = (title, list, cur, attr, foot) => {
  const at = Math.max(
    0,
    list.findIndex(x => String(x[0]) === String(cur))
  );
  return (
    '<div class="pf-c">' +
    (title ? "<b>" + title + "</b>" : "") +
    '<div class="pf-co" style="--n:' +
    list.length +
    ";--at:" +
    at +
    '">' +
    list.map((x, i) => "<button" + attr(x[0]) + (i === at ? ' class="on"' : "") + ">" + x[1] + "</button>").join("") +
    "<i></i></div>" +
    (foot ? "<p>" + foot + "</p>" : "") +
    "</div>"
  );
};
const picksValue = key => v => ' data-a="n4pickv" data-key="' + key + '" data-v="' + v + '"',
  picksWith = act => v => ' data-a="' + act + '" data-v="' + v + '"';
const weeklyGoalChoice = c =>
    choiceLine(
      "Weekly goal",
      [3, 4, 5, 6, 7].map(v => [v, v]),
      c.goal,
      picksValue("goal"),
      "Days you want to train each week"
    ),
  splitChoice = c =>
    choiceLine(
      "Training split",
      [3, 4, 5, 6].map(v => [v, v]),
      c.split,
      picksValue("split"),
      "Days until it starts again"
    ),
  restChoice = c =>
    choiceLine(
      "Rest timer",
      [1, 1.5, 2, 2.5, 3].map(v => [v, v]),
      c.rest,
      picksValue("rest"),
      "Minutes after a set"
    );
const settingsRow = (t, val, act, opt) => {
  opt = opt || {};
  return (
    "<" +
    (act ? 'button data-a="' + act + '"' + (opt.attr || "") : "div") +
    ' class="n4-sr' +
    (opt.blue ? " n4-blue" : "") +
    '"><span class="n4-st">' +
    t +
    (opt.sub ? "<small>" + opt.sub + "</small>" : "") +
    "</span>" +
    (val != null && val !== "" ? '<em class="' + (opt.valBlue ? "n4-vb" : "") + '">' + val + "</em>" : "") +
    (opt.right || (act && !opt.blue ? LINK_ARROW : "")) +
    "</" +
    (act ? "button" : "div") +
    ">"
  );
};
const settingsGroup = (rows, head, foot) =>
  (head ? '<p class="n4-sgh">' + head + "</p>" : "") +
  '<div class="n4-sgp">' +
  rows +
  "</div>" +
  (foot ? '<p class="n4-sgf">' + foot + "</p>" : "");
const toggleHtml = (on, act, k) =>
  '<button class="n4-tg' + (on ? " n4-on" : "") + '" data-a="' + act + '" data-k="' + k + '" aria-label="Switch"></button>';

// Settings: six doors. Each one shows, drawn, what is set behind it
PAGE_VIEWS.n4set = () => {
  const c = homeSettings(),
    st = syncStatus(),
    w = (profileWidth() - 32 - 12) / 2,
    door = (id, k, title, now) =>
      '<button class="pf-d pf-' +
      id +
      '" data-a="n4go" data-k="' +
      k +
      '">' +
      doorSvg(id, w - 32, 86) +
      "<b>" +
      title +
      "</b><span>" +
      now +
      "</span></button>";
  const b =
    '<div class="pf-doors">' +
    door("train", "n4train", "Training", plural(c.goal, "day") + " a week") +
    door("logging", "n4wlog", "During a workout", "Sets, screen, sound") +
    door("body", "n4body", "Body", c.body.h + " cm") +
    door("notif", "n4notif", "Notifications", c.notif.all ? "On" : "Off") +
    door("look", "n4look", "Look and start", "Opens on " + START_TABS.find(x => x[0] === c.app.start)[1]) +
    door("data", "n4data", "Your data", esc(st.t || "") || "On this iPhone") +
    "</div>" +
    // made for Garmin only (Dec 26). A Fitbit that is still linked from before keeps its row, so it can be taken off
    settingsGroup(
      settingsRow("Apple Health", c.conn.apple ? "Connected" : "", "n4conn", {
        attr: ' data-k="apple"',
        right: c.conn.apple ? LINK_ARROW : '<span class="n4-cbtn">Connect</span>',
      }) +
        settingsRow("Garmin CIRQA", bandIsExample() ? "Not linked" : "Linked", "bandPage") +
        (fitbit().on ? settingsRow("Fitbit", "Connected", "n4conn", { attr: ' data-k="fitbit"' }) : ""),
      "Connections"
    ) +
    settingsGroup(
      settingsRow("Check for a new version", APP_VERSION, "n4upd", { blue: true }) +
        settingsRow("Send feedback", "", "n4go", { attr: ' data-k="n4fb"' }),
      "NitFit"
    ) +
    settingsFooter();
  return settingsPage("n4set", "Settings", b);
};

PAGE_VIEWS.n4train = () => {
  const c = homeSettings();
  return settingsPage(
    "n4train",
    "Training",
    '<div class="pf-hero">' +
      doorSvg("train", 250, 122) +
      "</div>" +
      weeklyGoalChoice(c) +
      splitChoice(c) +
      restChoice(c) +
      choiceLine(
        "Week starts on",
        [
          ["sun", "Sunday"],
          ["mon", "Monday"],
        ],
        c.wkStart,
        picksWith("n4wkset")
      ) +
      '<div class="pf-gap"></div>' +
      settingsGroup(
        settingsRow(
          "Muscles you track",
          c.mus
            .map(k => MUSCLE_NAMES[k])
            .slice(0, 2)
            .join(", ") + (c.mus.length > 2 ? " +" + (c.mus.length - 2) : ""),
          "n4go",
          { attr: ' data-k="n4mus"' }
        )
      )
  );
};
PAGE_VIEWS.n4look = () => {
  const c = homeSettings(),
    tg = (k, l, sub) => settingsRow(l, "", null, { sub, right: toggleHtml(c.app[k], "n4apptog", k) });
  return settingsPage(
    "n4look",
    "Look and start",
    choiceLine("Open NitFit on", START_TABS, c.app.start, picksWith("n4startset")) +
      '<div class="pf-gap"></div>' +
      settingsGroup(
        settingsRow("Customize Dashboard", "", "n4edit") +
          tg("ask", "Morning weigh-in", "The ruler comes up before noon until today's weight is in") +
          tg("recap", "Weekly recap", "Last week in numbers, when a new week starts") +
          tg("calm", "Less motion", "Nothing moves in, it is just there") +
          settingsRow("Real weather", "", null, {
            sub: "On Weigh-in. Asks for your location once, only to about 10 km, and keeps it on this phone",
            right: '<button class="n4-tg' + (weatherOn() ? " n4-on" : "") + '" data-a="n6wtog" aria-label="Switch"></button>',
          }),
        "",
        "Weather data by Open-Meteo.com, CC BY 4.0"
      )
  );
};
PAGE_VIEWS.n4data = () => {
  const st = syncStatus(),
    H = exerciseHistory(),
    act = (v, l) => "<div><b>" + settingNumber(v) + "</b><span>" + l + "</span></div>";
  return settingsPage(
    "n4data",
    "Your data",
    '<div class="pf-hero">' +
      doorSvg("data", Math.min(300, profileWidth() - 80), 120) +
      '</div><div class="pf-st">' +
      act(finSessions().length, "Workouts") +
      act(H.sets, "Sets") +
      act(Object.keys(weightByDay()).length, "Weigh-ins") +
      "</div>" +
      settingsGroup(
        settingsRow("Back up my data", esc(st.t || ""), "backup") +
          settingsRow("Save a backup file", "", "exportFile") +
          settingsRow("Load a backup file", "", "importFile") +
          settingsRow("Export to a spreadsheet", "", "n4csv") +
          settingsRow("Storage", "", "n4go", { attr: ' data-k="n4sto"' }) +
          settingsRow("Delete account", "", "n4del")
      )
  );
};

// new in Settings. Each one works on its own in the home-screen app, and all of
// them start off, so nothing looks different until he switches it on ----------
const START_TABS = [
  ["dashboard", "Home"],
  ["workout", "Workout"],
  ["levels", "Health"],
];
ACT.n4startset = el => {
  const c = homeSettings();
  saveHomeSettings({ app: Object.assign(c.app, { start: el.dataset.v }) });
  haptic();
  closeSheet();
  renderPage(true);
};
ACT.n4apptog = el => {
  const c = homeSettings(),
    k = el.dataset.k;
  c.app[k] = !c.app[k];
  saveHomeSettings({ app: c.app });
  applyLessMotion();
  haptic();
  renderPage(true);
};

// Less motion: pages, graphs and rings are simply there. The code asks matchMedia before it moves something, so it gets the same answer
// as with the iPhone's own Reduce Motion
{
  const mm = window.matchMedia.bind(window);
  window.matchMedia = q => {
    const r = mm(q);
    return /prefers-reduced-motion: *reduce/.test(q) && document.documentElement.classList.contains("n4calm")
      ? { matches: true, media: q, addEventListener() {}, removeEventListener() {} }
      : r;
  };
}
function applyLessMotion() {
  document.documentElement.classList.toggle("n4calm", !!homeSettings().app.calm);
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") setTimeout(greetOnOpen, 700);
});

// a spreadsheet file: one row a set, or one row a weigh-in. Opens in Numbers, Excel and Google Sheets
ACT.n4csv = () =>
  openPickSheet(
    "Export to a spreadsheet",
    "",
    '<div class="n4-pk1">' +
      [
        ["sets", "Workouts", plural(exerciseHistory().sets, "set")],
        ["kg", "Weigh-ins", plural(Object.keys(weightByDay()).length, "day")],
      ]
        .map(
          x =>
            '<button class="n4-sr" data-a="n4csvgo" data-v="' +
            x[0] +
            '"><span class="n4-st">' +
            x[1] +
            "</span><em>" +
            x[2] +
            "</em></button>"
        )
        .join("") +
      '</div><p class="hint" style="margin-top:12px">Makes a file that opens in Numbers, Excel or Google Sheets.</p>'
  );
function csvText(k) {
  const q = v => {
      v = v == null ? "" : String(v);
      if (/^[=+@]/.test(v)) v = "'" + v;
      return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
    },
    L = [];
  if (k === "kg") {
    const m = weightByDay();
    L.push(["Date", "Weight (kg)"]);
    Object.keys(m)
      .sort()
      .forEach(d => L.push([d, m[d]]));
  } else {
    L.push(["Date", "Workout", "Exercise", "Set", "Weight (kg)", "Reps", "Partial reps", "Reps left"]);
    finSessions().forEach(s => {
      const no = {};
      sessionSets(s.id)
        .filter(x => !x.w)
        .forEach(x => {
          no[x.exId] = (no[x.exId] || 0) + 1;
          L.push([s.d, s.full || s.name || "", exerciseName(x.exId), no[x.exId], x.kg || 0, x.reps, x.p || 0, x.rir == null ? "" : x.rir]);
        });
    });
  }
  return "\ufeff" + L.map(r => r.map(q).join(",")).join("\r\n") + "\r\n";
}
ACT.n4csvgo = async el => {
  const k = el.dataset.v,
    name = "nitfit-" + (k === "kg" ? "weigh-ins" : "workouts") + "-" + today() + ".csv",
    f = new File([csvText(k)], name, { type: "text/csv" });
  haptic();
  try {
    if (navigator.canShare && navigator.canShare({ files: [f] })) {
      await navigator.share({ files: [f] });
      return closeSheet();
    }
  } catch (e) {
    if (e && e.name === "AbortError") return;
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(f);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 20000);
  closeSheet();
};

// what is saved on this iPhone, and how safe it is
let storageInfo = null;
PAGE_VIEWS.n4sto = () => {
  const st = syncStatus(),
    o = storageInfo || {},
    days = Object.keys(weightByDay()).length,
    first = exerciseHistory().days[0];
  if (!storageInfo) readStorageInfo();
  return settingsPage(
    "n4sto",
    "Storage",
    settingsGroup(
      settingsRow("Workouts", settingNumber(finSessions().length), null) +
        settingsRow("Sets", settingNumber(exerciseHistory().sets), null) +
        settingsRow("Weigh-ins", settingNumber(days), null) +
        (first ? settingsRow("First workout", dateText(first), null) : ""),
      "Saved on this iPhone"
    ) +
      settingsGroup(
        settingsRow("Space used", o.mb == null ? "" : o.mb < 0.1 ? "Under 0.1 MB" : o.mb.toFixed(1) + " MB", null) +
          settingsRow("Kept when space runs low", o.keep == null ? "" : o.keep ? "Yes" : "No", null) +
          (o.keep === false ? settingsRow("Ask iPhone to keep it", "", "n4stokeep", { blue: true }) : ""),
        "",
        "NitFit lives on this iPhone. Deleting the app from your Home Screen deletes this log too, so save a backup first."
      ) +
      settingsGroup(settingsRow("Backup", esc(st.t || ""), null) + settingsRow("Save a backup file", "", "exportFile", { blue: true }))
  );
};
async function readStorageInfo() {
  const o = {};
  try {
    const e = await navigator.storage.estimate();
    o.mb = (e.usage || 0) / 1048576;
  } catch (_) {}
  try {
    o.keep = await navigator.storage.persisted();
  } catch (_) {}
  storageInfo = o;
  if (PAGE && PAGE.kind === "n4sto") renderPage(true);
}
ACT.n4stokeep = async () => {
  let y = false;
  try {
    y = await navigator.storage.persist();
  } catch (_) {}
  haptic();
  toast(y ? "Your log is kept" : "iPhone said no for now. Keep a backup file");
  storageInfo = null;
  if (PAGE && PAGE.kind === "n4sto") renderPage(true);
};

// look for a newer NitFit now, not at the next open
ACT.n4upd = async el => {
  const em = el && el.querySelector("em"),
    say = t => {
      if (em) em.textContent = t;
    };
  haptic();
  say("Checking");
  try {
    if ("serviceWorker" in navigator) {
      const r = await navigator.serviceWorker.getRegistration();
      if (r) r.update().catch(() => {});
    }
    const t = await (await fetch("index.html?nfcheck=" + Date.now(), { cache: "no-store" })).text(),
      m = /app\.([0-9a-f]{10})\.js/.exec(t),
      cur = [...document.scripts].map(s => /app\.([0-9a-f]{10})\.js/.exec(s.src)).find(Boolean);
    if (!m || !cur) throw 0;
    if (m[1] === cur[1]) {
      say("Up to date");
      return toast("You have the newest NitFit");
    }
    if (activeSession()) {
      say("New version");
      return toast("A new version is ready. Finish your workout first");
    }
    say("Updating");
    setTimeout(() => location.reload(), 500);
  } catch (_) {
    say(APP_VERSION);
    toast("Could not check. Are you online?");
  }
};

// footer, a copyright line, who built it, and Nit's links (LinkedIn, X, Instagram)
const SOCIAL_LINKS = [
  [
    "linkedin",
    "LinkedIn",
    "https://linkedin.com/in/nitpaudel",
    '<rect width="24" height="24" rx="5" fill="#0A66C2"/><path fill="#fff" d="M6.2 9.4h2.6V18H6.2zM7.5 5.3a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zM10.4 9.4h2.5v1.2h.04c.35-.66 1.2-1.36 2.47-1.36 2.64 0 3.13 1.74 3.13 4V18h-2.6v-4.2c0-1 0-2.28-1.39-2.28-1.39 0-1.6 1.09-1.6 2.2V18h-2.6z"/>',
  ],
  [
    "x",
    "X",
    "https://x.com/nitpaudel",
    '<rect width="24" height="24" rx="5" fill="#000"/><path fill="#fff" d="M15.9 5.5h2.2l-4.8 5.5 5.6 7.5h-4.4l-3.5-4.5-4 4.5H4.8l5.1-5.9L4.5 5.5h4.5l3.1 4.1zm-.8 11.7h1.2L8.9 6.7H7.6z"/>',
  ],
  [
    "instagram",
    "Instagram",
    "https://instagram.com/nitpaudel",
    '<defs><radialGradient id="n4ig" cx="30%" cy="107%" r="150%"><stop offset="0" stop-color="#fdf497"/><stop offset=".05" stop-color="#fdf497"/><stop offset=".45" stop-color="#fd5949"/><stop offset=".6" stop-color="#d6249f"/><stop offset=".9" stop-color="#285AEB"/></radialGradient></defs><rect width="24" height="24" rx="6" fill="url(#n4ig)"/><rect x="5.2" y="5.2" width="13.6" height="13.6" rx="4.2" fill="none" stroke="#fff" stroke-width="1.7"/><circle cx="12" cy="12" r="3.3" fill="none" stroke="#fff" stroke-width="1.7"/><circle cx="16.2" cy="7.8" r="1" fill="#fff"/>',
  ],
];
function settingsFooter() {
  return (
    '<div class="n4-foot"><div class="n4-soc">' +
    SOCIAL_LINKS.map(
      x => '<button data-a="n4link" data-u="' + x[2] + '" aria-label="' + x[1] + '"><svg viewBox="0 0 24 24">' + x[3] + "</svg></button>"
    ).join("") +
    '</div><p>Built by Nit Paudel</p><p class="n4-copy">Version ' +
    APP_VERSION +
    '</p><p class="n4-copy">© ' +
    new Date().getFullYear() +
    " NitFit. All rights reserved.</p></div>"
  );
}
ACT.n4link = el => {
  haptic();
  window.open(el.dataset.u, "_blank", "noopener");
};
ACT.n4wkset = el => {
  saveHomeSettings({ wkStart: el.dataset.v });
  exerciseHistoryCache = null;
  haptic();
  closeSheet();
  renderPage(true);
};

// Send feedback, a real page. What you write is kept in NitFit (it goes into your backups too), and you can share it.
PAGE_VIEWS.n4fb = () => {
  const c = homeSettings(),
    kinds = ["A problem", "An idea", "How it looks"],
    k = (PAGE && PAGE.fbk) || kinds[0];
  let h = choiceLine(
    "What is it about?",
    kinds.map(x => [x, x]),
    k,
    picksWith("n4fbk")
  );
  h +=
    '<p class="n4-sgh">Tell me more</p><div class="n4-sgp n4-fbbox"><textarea id="n4fbt" rows="6" placeholder="What happened, or what would make NitFit better?">' +
    esc((PAGE && PAGE.fbt) || "") +
    "</textarea></div>";
  h += '<p class="n4-sgf">Tap Send, then pick where it goes, like Messages or Mail. A copy stays here under Sent before.</p>';
  h += '<div class="n4-fbgo"><button class="n4-edsave" data-a="n4fbsend">Send feedback</button></div>';
  if (c.fb.length)
    h += settingsGroup(
      c.fb
        .slice()
        .reverse()
        .slice(0, 10)
        .map(
          f =>
            '<div class="n4-sr n4-fbr"><span class="n4-st">' + esc(f.t) + "<small>" + esc(f.k) + ", " + esc(f.d) + "</small></span></div>"
        )
        .join(""),
      "Sent before"
    );
  return settingsPage("n4fb", "Send feedback", h);
};
ACT.n4fbk = el => {
  if (PAGE) {
    PAGE.fbk = el.dataset.v;
    const t = $("#n4fbt");
    PAGE.fbt = t ? t.value : "";
  }
  haptic();
  renderPage(true);
};
ACT.n4fbsend = () => {
  const t = ($("#n4fbt").value || "").trim();
  if (!t) return toast("Write a few words first");
  const k = (PAGE && PAGE.fbk) || "A problem",
    d = new Date(),
    when = d.getDate() + " " + MONTHS[d.getMonth()].slice(0, 3) + ", " + d.toTimeString().slice(0, 5);
  const c = homeSettings();
  c.fb.push({ k, t, d: when, v: APP_VERSION });
  saveHomeSettings({ fb: c.fb });
  haptic();
  const msg = "NitFit feedback (" + k + ")\n\n" + t + "\n\nSent from NitFit";
  if (PAGE) PAGE.fbt = "";
  if (navigator.share)
    navigator
      .share({ title: "NitFit feedback", text: msg })
      .catch(() => {})
      .then(() => {
        toast("Feedback saved");
        renderPage(true);
      });
  else {
    toast("Feedback saved");
    renderPage(true);
  }
};
ACT.n4unit = el => {
  const c = homeSettings(),
    to = el.dataset.v;
  if (c.body.unit === to) return closeSheet();
  const f = to === "cm" ? 2.54 : 1 / 2.54;
  saveHomeSettings({
    body: Object.assign(c.body, { unit: to }),
    meas: c.meas.map(m => Object.assign(m, { v: m.v ? Math.round(m.v * f * 10) / 10 : m.v })),
  });
  haptic();
  closeSheet();
  renderPage(true);
};

// Notifications
PAGE_VIEWS.n4notif = () => {
  const n = homeSettings().notif,
    t = (k, l) => settingsRow(l, "", null, { right: toggleHtml(n[k], "n4nt", k) });
  let b =
    '<div class="pf-hero">' +
    doorSvg("notif", profileWidth() - 40, 96) +
    axisWords(DAY_WORDS) +
    "</div>" +
    settingsGroup(t("all", "Allow notifications"));
  if (n.all) {
    b += settingsGroup(
      t("wo", "Workout reminder") +
        (n.wo ? settingsRow("Time", n.woT, "n4ntime", { attr: ' data-k="woT"' }) + settingsRow("Days", n.woD, "n4ndays") : ""),
      "Training"
    );
    b += settingsGroup(
      t("wi", "Morning weigh-in") + (n.wi ? settingsRow("Time", n.wiT, "n4ntime", { attr: ' data-k="wiT"' }) : ""),
      "Body"
    );
    b += settingsGroup(t("rest", "Rest timer done") + t("pb", "New personal best"), "During a workout");
    b += settingsGroup(t("wk", "Weekly recap") + (n.wk ? settingsRow("Sent on", n.wkT, null) : ""), "Recaps");
  }
  return settingsPage("n4notif", "Notifications", b);
};
ACT.n4nt = el => {
  const c = homeSettings();
  c.notif[el.dataset.k] = !c.notif[el.dataset.k];
  saveHomeSettings({ notif: c.notif });
  haptic();
  renderPage(true);
};
ACT.n4ntime = el => {
  const k = el.dataset.k,
    cur = homeSettings().notif[k],
    opts =
      k === "wiT"
        ? ["6:00 AM", "6:30 AM", "7:00 AM", "7:30 AM", "8:00 AM"]
        : ["5:30 AM", "6:00 AM", "6:30 AM", "7:00 AM", "5:00 PM", "6:00 PM"];
  openPickSheet(
    "Time",
    "",
    '<div class="n4-pk1">' +
      opts
        .map(
          o =>
            '<button class="n4-sr" data-a="n4ntset" data-k="' +
            k +
            '" data-v="' +
            o +
            '"><span class="n4-st">' +
            o +
            "</span>" +
            (o === cur ? CHECK_ICON : "") +
            "</button>"
        )
        .join("") +
      "</div>"
  );
};
ACT.n4ntset = el => {
  const c = homeSettings();
  c.notif[el.dataset.k] = el.dataset.v;
  saveHomeSettings({ notif: c.notif });
  haptic();
  closeSheet();
  renderPage(true);
};
ACT.n4ndays = () => {
  const cur = homeSettings().notif.woD;
  openPickSheet(
    "Days",
    "",
    '<div class="n4-pk1">' +
      ["Every day", "Mon to Sat", "Mon to Fri", "Training days only"]
        .map(
          o =>
            '<button class="n4-sr" data-a="n4ntset" data-k="woD" data-v="' +
            o +
            '"><span class="n4-st">' +
            o +
            "</span>" +
            (o === cur ? CHECK_ICON : "") +
            "</button>"
        )
        .join("") +
      "</div>"
  );
};

// Connections: one tap to connect (the real link to each service comes later)
ACT.n4conn = el => {
  const k = el.dataset.k,
    name = (CONNECTIONS.find(x => x[0] === k) || [k, k])[1],
    c = homeSettings();
  if (k === "fitbit") return openPage({ kind: "n4fit" }); // real Fitbit Air sync
  if (!c.conn[k]) {
    c.conn[k] = true;
    saveHomeSettings({ conn: c.conn });
    haptic();
    toast(name + " connected");
    renderPage(true);
    return;
  }
  openPickSheet(
    name,
    "",
    '<div class="n4-pk1"><div class="n4-sr"><span class="n4-st">Status</span><em>Connected</em></div><div class="n4-sr"><span class="n4-st">Reads</span><em>Steps, sleep, heart rate</em></div></div>' +
      '<button class="big soft" style="margin-top:14px" data-a="n4disc" data-k="' +
      k +
      '">Disconnect</button>'
  );
};
ACT.n4disc = el => {
  const c = homeSettings();
  delete c.conn[el.dataset.k];
  saveHomeSettings({ conn: c.conn });
  haptic();
  closeSheet();
  renderPage(true);
};
// Delete account: switched off while NitFit is in testing, so nothing real can be lost by one tap
ACT.n4del = () =>
  openPickSheet(
    "Delete account",
    "",
    '<p class="hint">This would remove every workout, weigh-in and setting from this iPhone and from your backup. It can\'t be undone.</p>' +
      '<p class="hint" style="margin-top:10px">While NitFit is being tested, delete is switched off so your data stays safe.</p><button class="big soft" style="margin-top:14px" data-a="closeSheet">OK</button>'
  );

// one choice on a page of its own. The weekly goal also opens from the Training score card and the profile
PAGE_VIEWS.n4goal = () => {
  const c = homeSettings();
  return settingsPage(
    "n4goal",
    "Weekly goal",
    '<div class="pf-hero">' +
      doorSvg("train", 250, 122) +
      "</div>" +
      choiceLine(
        "",
        [3, 4, 5, 6, 7].map(v => [v, v]),
        c.goal,
        picksValue("goal"),
        "Days you want to train each week"
      )
  );
};
PAGE_VIEWS.n4split = () => settingsPage("n4split", "Training split", splitChoice(homeSettings()));
PAGE_VIEWS.n4rest = () => settingsPage("n4rest", "Rest timer", restChoice(homeSettings()));
ACT.n4pickv = el => {
  saveHomeSettings({ [el.dataset.key]: +el.dataset.v });
  haptic();
  renderPage(true);
};

// Muscles you track (each one is a card you can put on the Dashboard)
PAGE_VIEWS.n4mus = () => {
  const c = homeSettings();
  return settingsPage(
    "n4mus",
    "Muscles you track",
    '<div class="pf-mus">' +
      Object.keys(MUSCLE_NAMES)
        .map(
          k =>
            '<button data-a="n4mtog" data-k="' +
            k +
            '" class="' +
            (c.mus.includes(k) ? "on" : "") +
            '"><img src="pictures/cards/' +
            k +
            '.webp" alt=""><span>' +
            MUSCLE_NAMES[k] +
            "</span></button>"
        )
        .join("") +
      '</div><p class="pf-note">Each one gets a card on your Dashboard</p>'
  );
};
function toggleMuscle(k) {
  const c = homeSettings(),
    on = c.mus.includes(k),
    id = "m-" + k;
  c.mus = on ? c.mus.filter(x => x !== k) : c.mus.concat(k);
  if (on) c.dash = c.dash.filter(x => x !== id);
  else if (!c.dash.includes(id)) {
    const j = c.dash.lastIndexOf(c.dash.filter(x => x.startsWith("m-")).pop());
    c.dash.splice(j >= 0 ? j + 1 : c.dash.length, 0, id);
  }
  saveHomeSettings({ mus: c.mus, dash: c.dash });
}
ACT.n4mtog = el => {
  toggleMuscle(el.dataset.k);
  haptic();
  renderPage(true);
};

// Workout logging, redrawn in Apple's settings style (same options as before)
PAGE_VIEWS.n4wlog = () => {
  const row = r =>
    settingsRow(r[1], "", "setTog", {
      attr: ' data-k="' + r[0] + '" data-def="' + (r[4] ? 1 : 0) + '"',
      sub: r[2],
      right: '<span class="n4-tg' + (setOn(r[0], r[4]) ? " n4-on" : "") + '"></span>',
    });
  const gen = WORKOUT_SETTINGS.slice(
      1,
      WORKOUT_SETTINGS.findIndex(r => r.length === 1 && r[0] === "Display")
    ),
    disp = WORKOUT_SETTINGS.slice(WORKOUT_SETTINGS.findIndex(r => r.length === 1 && r[0] === "Display") + 1);
  const vol = S.settings.vol == null ? 0.6 : S.settings.vol,
    lv = [
      ["0", "Off"],
      ["0.35", "Soft"],
      ["0.6", "Normal"],
      ["1", "Loud"],
    ],
    i = Math.max(
      0,
      lv.findIndex(x => Math.abs(vol - +x[0]) < 0.01)
    );
  let h = settingsGroup(gen.map(row).join(""), "During a set");
  h += settingsGroup(disp.map(row).join(""), "Screen");
  h += choiceLine("Rest chime", lv, lv[i][0], picksWith("setVol"), "Plays when the rest timer ends");
  return settingsPage("n4wlog", "During a workout", h);
};

// The switches of a workout: [name, title, line under it, icon, on from the start]
const WORKOUT_SETTINGS = [
  ["General"],
  ["restOn", "Rest Timer", "Counts down after every set", "watch", true],
  ["smart", "Smart Progression", "Changes the next sets when one was too easy or too hard", "wand", true],
  ["warmAuto", "Warm-Up", "Show warm-up sets on every exercise", "fire", false],
  ["propagate", "Propagate Changes", "A weight you type fills the sets below it", "ss", true],
  ["rirTrack", "RIR Tracking", "Fill reps in reserve from your plan", "target", true],
  ["ssScroll", "Superset Auto-Scroll", "Jump between superset exercises after each set", "swap", true],
  ["autoNext", "Exercise Auto-Next", "Move on when every set of an exercise is done", "next", true],
  ["Display"],
  ["keepAlive", "Keep Alive", "Keep the screen on during a workout", "sun", true],
  ["showClock", "Workout Timer", "Show the time since you started", "clock", true],
];
ACT.setTog = el => {
  const k = el.dataset.k,
    cur = setOn(k, el.dataset.def === "1");
  addEvent("settings.upserted", { [k]: !cur });
  haptic();
  if (k === "keepAlive" && cur) wakeOff();
  renderPage(true);
};
ACT.setVol = el => {
  addEvent("settings.upserted", { vol: +el.dataset.v });
  if (+el.dataset.v) beep();
  renderPage(true);
};

// ---------- First time: which muscles do you want to track? ----------
function askMuscles() {
  const c = homeSettings();
  let seen = false;
  try {
    seen = localStorage.getItem("nitfit:musAsked") === "1";
  } catch (_) {}
  if (c.musAsked || seen || openSheetName || PAGE) return;
  // once only, even if it is closed with the X
  try {
    localStorage.setItem("nitfit:musAsked", "1");
  } catch (_) {}
  saveHomeSettings({ musAsked: true });
  openPickSheet(
    "Which muscles do you want to track?",
    "Each one gets a card with its sets this week. You can change this any time in Settings.",
    '<div class="n4-mgrid">' +
      Object.keys(MUSCLE_NAMES)
        .map(
          k =>
            '<button class="n4-mgc' +
            (c.mus.includes(k) ? " n4-on" : "") +
            '" data-a="n4mgt" data-k="' +
            k +
            '"><img src="pictures/cards/' +
            k +
            '.webp" alt=""><span>' +
            MUSCLE_NAMES[k] +
            "</span>" +
            CHECK_ICON +
            "</button>"
        )
        .join("") +
      '</div><button class="big" style="margin-top:16px" data-a="n4mgdone">Done</button>',
    { tall: true, name: "n4mus" }
  );
}
ACT.n4mgt = el => el.classList.toggle("n4-on");
ACT.n4mgdone = () => {
  const pick = $$("#sheet .n4-mgc.n4-on").map(b => b.dataset.k),
    c = homeSettings();
  const ids = pick.map(k => "m-" + k),
    keep = c.dash.filter(x => !x.startsWith("m-") || ids.includes(x)),
    add = ids.filter(x => !keep.includes(x));
  const at = keep.reduce((j, x, i) => (x.startsWith("m-") ? i : j), keep.indexOf("weighin"));
  keep.splice(at + 1, 0, ...add);
  saveHomeSettings({ mus: pick, dash: keep, musAsked: true });
  haptic();
  closeSheet();
  render();
};
setTimeout(() => {
  try {
    if (TAB === "dashboard") askMuscles();
  } catch (_) {}
}, 1600);
