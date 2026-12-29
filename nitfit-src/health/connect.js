// CONNECT WITH YOUR TRACKER: the pages behind the last row of the menu of Health. They only ask health/real-band.js, which does the connecting.
// The key goes from his clipboard straight to connectBand(): it is not shown, not kept, and never stands in a text of the app.
// Views of the menu's sheet (PROFILE_VIEWS): healthTracker, the list; healthBand, the ways to connect or what is connected; healthKey, paste the
// key; healthGuide0 and on, how to get one at Garmin.

const TRACKERS = ["Garmin CIRQA", "Fitbit Air", "WHOOP", "Oura", "Polar", "Amazfit", "Apple Watch"];
// the ways to connect: the name, a word beside it, the view it opens
const BAND_WAYS = [["API key", "Only for you", "healthKey"]];
PROFILE_VIEWS.healthTracker = [
  "Connect with your tracker",
  () =>
    settingsGroup(
      TRACKERS.map((t, i) =>
        i
          ? '<div class="h-off">' + settingsRow(t, "Not available", null) + "</div>"
          : settingsRow(t, bandOn() ? "Connected" : "Available", "n4psGo", { attr: ' data-v="healthBand"' })
      ).join("")
    ),
];

// ---------- The band ----------
// a page with a picture on top and its words at the bottom
const bandScene = (look, picture, body) =>
  '<div class="h-band ' +
  look +
  '"><img alt="" decoding="async" src="pictures/band/' +
  picture +
  '.webp"><div class="h-bandin">' +
  body +
  "</div></div>";
// why it stopped, in his words
const BAND_TROUBLE = {
  key: "Your key ran out. Make a new one.",
  offline: "No internet right now.",
  busy: "Garmin is busy. It tries again soon.",
  garmin: "Garmin doesn't answer. It tries again soon.",
};
function sinceUpdate(at) {
  const m = Math.floor((Date.now() - at) / 60000);
  return m < 2
    ? "Updated just now"
    : m < 60
      ? "Updated " + m + " minutes ago"
      : m < 1440
        ? "Updated " + plural(Math.floor(m / 60), "hour") + " ago"
        : "Updated " + plural(Math.floor(m / 1440), "day") + " ago";
}
// three numbers of the newest day, only what the band really sent
function bandNumbers() {
  const d = newestBandDay(),
    r = bandLink().at && bandDay(d);
  if (!r) return "";
  const heart = r.day.rest,
    L = [
      r.night.asleep && [hoursMinutesHtml(r.night.asleep), "Sleep"],
      heart && [heart + "<small>bpm</small>", "Heart at rest"],
      r.day.steps != null && [settingNumber(r.day.steps), "Steps"],
    ].filter(Boolean);
  return '<div class="h-bandnum">' + L.map(q => "<div><b>" + q[0] + "</b><span>" + q[1] + "</span></div>").join("") + "</div>";
}
let bandLetGo = false; // he tapped Disconnect once
PROFILE_VIEWS.healthBand = [
  "Garmin CIRQA",
  () => {
    const B = bandLink();
    if (!B)
      return bandScene(
        "choose",
        "choose",
        '<h3>Connect your band</h3><div class="h-ways">' +
          BAND_WAYS.map(
            w => '<button data-a="n4psGo" data-v="' + w[2] + '">' + w[0] + "<span>" + w[1] + "</span>" + LINK_ARROW + "</button>"
          ).join("") +
          "</div>"
      );
    return bandScene(
      "linked",
      "done",
      "<h3>Connected</h3><p>" +
        (BAND_TROUBLE[B.trouble] || (B.at ? sinceUpdate(B.at) : "Bringing in your numbers")) +
        "</p>" +
        bandNumbers() +
        (B.trouble === "key" ? '<button class="h-bandgo" data-a="n4psGo" data-v="healthKey">New key</button>' : "") +
        '<button class="h-bandmore" data-a="bandLeave">' +
        (bandLetGo ? "Tap again to disconnect" : "Disconnect") +
        "</button>"
    );
  },
];
let bandLeaveTimer = 0;
ACT.bandLeave = async el => {
  haptic();
  clearTimeout(bandLeaveTimer);
  if (!bandLetGo) {
    bandLetGo = true;
    el.textContent = "Tap again to disconnect";
    bandLeaveTimer = setTimeout(() => {
      bandLetGo = false;
      if (el.isConnected) el.textContent = "Disconnect";
    }, 4000);
    return;
  }
  bandLetGo = false;
  await disconnectBand();
};

// ---------- The key ----------
const KEY_WRONG = {
  empty: "Nothing copied yet. Copy your key first.",
  closed: "Tap Paste, then allow it.",
  key: "Garmin didn't take this key.",
  offline: "No internet right now.",
  busy: "Garmin is busy. Try again in 15 minutes.",
  garmin: "Garmin doesn't answer. Try again soon.",
  notready: "This isn't ready yet.",
};
let keyState = ""; // "" nothing yet, "working", or why it didn't go
PROFILE_VIEWS.healthKey = [
  "",
  () =>
    bandScene(
      "key",
      "clasp",
      "<h3>Paste your key</h3>" +
        (KEY_WRONG[keyState] ? '<p role="status">' + KEY_WRONG[keyState] + "</p>" : "") +
        '<button class="h-bandgo" data-a="bandPaste"' +
        (keyState === "working" ? " disabled>Connecting" : ">Paste") +
        '</button><button class="h-bandmore" data-a="n4psGo" data-v="healthGuide0">Get a key from Garmin</button>'
    ),
];
const bandView = () => profileViews && profileViews[profileViews.length - 1];
const showKeyState = s => {
  keyState = s;
  if (bandView() === "healthKey") drawProfile(0);
};
ACT.bandPaste = async () => {
  if (keyState === "working") return;
  haptic();
  let key = "";
  try {
    key = (await navigator.clipboard.readText()).trim();
  } catch (_) {
    return showKeyState("closed");
  }
  if (!key) return showKeyState("empty");
  showKeyState("working");
  const why = await connectBand(key);
  key = "";
  if (why) return showKeyState(why);
  keyState = "";
  if (bandView() !== "healthKey") return;
  profileViews = profileViews.filter(v => v !== "healthKey" && v !== "healthBand").concat("healthBand");
  drawProfile(1);
};
// new numbers or trouble while a page about the band is open
document.addEventListener("bandchange", () => {
  if (bandView() === "healthBand" || bandView() === "healthTracker") drawProfile(0);
});

// ---------- How to get a key ----------
// One step on the screen at a time. The steps are Garmin's own (its band manual and the page of its personal key)
const GUIDE = [
  ["Plug in your band", "Use its own cable. The light flashes purple when it's ready to pair.", "It flashes purple"],
  ["Pair it with your phone", "Keep the band close. Open the Garmin Connect app and follow the screen.", "It's paired"],
  [
    "Open your key page",
    "Sign in to Garmin Connect on the web.",
    "I'm signed in",
    ["Open Garmin", "https://connect.garmin.com/app/settings/personalApiToken"],
  ],
  ["Create a key", "Tap Create Key. Read Garmin's terms, then pick how long it lasts, up to a year.", "I have a key"],
  ["Copy the key", "Garmin shows it only once. Keep it safe, like a password.", "I copied it"],
];
// the band: a loop of fine threads. With every step it fills with light a little further round
function bandLoop(k, w, h) {
  const n = 15,
    rx = Math.min(132, w * 0.38),
    ry = 46,
    all = GUIDE.length;
  let back = "",
    front = "",
    lit = "";
  for (let i = 0; i < n; i++) {
    const y = h / 2 + (i - (n - 1) / 2) * 4.6,
      half = up =>
        "M" +
        twoDigits(w / 2 - rx) +
        " " +
        twoDigits(y) +
        "A" +
        rx +
        " " +
        ry +
        " 0 0 " +
        up +
        " " +
        twoDigits(w / 2 + rx) +
        " " +
        twoDigits(y);
    back += half(1);
    front += half(0);
    lit +=
      '<path pathLength="1" stroke-dasharray="' +
      twoDigits(Math.max(0.03, k / all - i * 0.006)) +
      ' 2" d="' +
      half(0) +
      "A" +
      rx +
      " " +
      ry +
      " 0 0 0 " +
      twoDigits(w / 2 - rx) +
      " " +
      twoDigits(y) +
      '"/>';
  }
  return graphSvg(
    w,
    h,
    '<defs><linearGradient id="hloop" gradientUnits="userSpaceOnUse" x1="' +
      twoDigits(w / 2 - rx) +
      '" x2="' +
      twoDigits(w / 2 + rx) +
      '" y1="0" y2="0"><stop offset="0" stop-color="#9a7bff"/><stop offset=".55" stop-color="#4fa9f0"/><stop offset="1" stop-color="#2fe0a0"/></linearGradient></defs><g fill="none" stroke-width="1.4" stroke-linecap="round" transform="rotate(-9 ' +
      w / 2 +
      " " +
      h / 2 +
      ')"><path d="' +
      back +
      '" stroke="rgba(255,255,255,.09)"/><path d="' +
      front +
      '" stroke="rgba(255,255,255,.2)"/><g stroke="url(#hloop)">' +
      lit +
      "</g></g>"
  );
}
GUIDE.forEach((s, k) => {
  const last = k === GUIDE.length - 1;
  PROFILE_VIEWS["healthGuide" + k] = [
    "Garmin CIRQA",
    () =>
      '<div class="h-guide"><div class="h-bars">' +
      GUIDE.map((_, i) => "<i" + (i <= k ? ' class="on"' : "") + "></i>").join("") +
      "</div>" +
      bandLoop(k + 1, pageGraphWidth(), 250) +
      "<h3>" +
      s[0] +
      "</h3><p>" +
      s[1] +
      "</p>" +
      (s[3] ? '<a class="h-more2" href="' + s[3][1] + '" target="_blank" rel="noopener">' + s[3][0] + "</a>" : "") +
      '<button class="h-go" data-a="' +
      (last ? "guideDone" : "n4psGo") +
      '" data-v="healthGuide' +
      (k + 1) +
      '">' +
      s[2] +
      "</button></div>",
  ];
});
// back to the page of the key, over all the steps
ACT.guideDone = () => {
  haptic();
  keyState = "";
  profileViews = profileViews.filter(v => !/^healthGuide/.test(v));
  drawProfile(-1);
};
