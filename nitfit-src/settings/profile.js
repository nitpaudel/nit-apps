// The profile sheet behind his picture on Home: who he is and his years (settings/profile-year.js), the pencil to change it, and behind the
// lines the list with At a glance (settings/profile-glance.js), Settings and his numbers.

const CHECK_ICON =
  '<svg class="n4-chk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

// It opens at 60 % with Home behind it; pulled up it is full. Views slide in on the same sheet (PROFILE_VIEWS). A page that is opened from it
// brings it up again on Back. Every number is read from his own log.
let profileViews = null; // the views on the sheet, top one last: ["root", "rec"]; null = closed
let profileToReturnTo = null; // a page was opened from the sheet: Back opens the sheet again on these views
let profileHalf = false; // the sheet stands at 60 %
function avatarHtml(size) {
  const c = homeSettings(),
    av = S.settings.avatar,
    ini = (c.prof.name.trim().slice(0, 2) || "N").toUpperCase(); // "NI", as before
  return (
    '<span class="n4-pav" style="width:' +
    size +
    "px;height:" +
    size +
    "px;font-size:" +
    Math.round(size * 0.4) +
    'px">' +
    (av ? '<img src="' + av + '" alt="">' : esc(ini)) +
    "</span>"
  );
}
const avatarFace = () => avatarHtml(44).replace(/^<span class="n4-pav"[^>]*>|<\/span>$/g, ""); // the same without its round frame
const dateText = d => {
  const x = dateOf(d);
  return (
    x.getDate() + " " + MONTHS[x.getMonth()].slice(0, 3) + (x.getFullYear() !== dateOf(TODAY).getFullYear() ? " " + x.getFullYear() : "")
  );
};
const weekOf = k => {
  const a = shiftDay(weekStartOf(TODAY), -7 * k);
  return [...Array(7)].map((_, i) => shiftDay(a, i));
}; // 0 = this week, 1 = last week
const finishedWorkouts = ses => ses.filter(s => sessionSets(s.id).length);
const opensProfileView = (t, val, v) => settingsRow(t, val, "n4psGo", { attr: ' data-v="' + v + '"' }),
  opensFromProfile = (t, val, k, r) => settingsRow(t, val, "n4psPage", { attr: ' data-k="' + k + '"' + (r ? ' data-r="' + r + '"' : "") });

// the days a round number was reached, from his own log
function milestones() {
  const S0 = finSessions(),
    H = exerciseHistory(),
    W = Object.keys(weightByDay())
      .filter(d => d <= TODAY)
      .sort();
  const at = (steps, list) => {
    const got = steps.filter(n => list.length >= n).map(n => [n, list[n - 1]]),
      nx = steps.find(n => list.length < n);
    return { got, nx, left: nx ? nx - list.length : 0 };
  };
  const sets = [];
  H.days.forEach(d => {
    for (let i = 0; i < H.day[d]; i++) sets.push(d);
  });
  let run = [],
    best = [];
  if (H.days.length)
    for (let w = weekStartOf(H.days[0]); w <= TODAY; w = shiftDay(w, 7)) {
      const e = shiftDay(w, 6),
        l = H.days.filter(d => d >= w && d <= e);
      if (l.length) {
        run.push(l[0]);
        if (run.length > best.length) best = run.slice();
      } else run = [];
    }
  return [
    [
      "Workouts",
      "workouts",
      at(
        [1, 10, 25, 50, 100, 150, 200, 250, 300, 400, 500, 750, 1000],
        S0.map(s => s.d)
      ),
    ],
    ["Sets", "sets", at([100, 500, 1000, 2500, 5000, 7500, 10000, 15000, 20000], sets)],
    ["Weeks in a row with a workout", "weeks", at([4, 8, 12, 26, 39, 52, 78, 104], best)],
    ["Weigh-ins", "weigh-ins", at([10, 50, 100, 200, 300, 365, 500, 730], W)],
  ];
}
const BIO_LONG = 150;
// the line about him. Before there was a bio his goal stood here, so it stays until he writes his own
const profileBio = p => (p.bio == null ? p.goal : p.bio) || "";
const PENCIL_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4.6 19.4l1-4.1L16.2 4.7a1.9 1.9 0 0 1 2.7 0l.4.4a1.9 1.9 0 0 1 0 2.7L8.7 18.4z"/><path d="M14.3 6.6l3.1 3.1"/></svg>';
const BLUE_CHECK =
  '<svg class="pf-ok" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="M7.2 12.4l3.2 3.2 6.4-7" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const profileWidth = () => Math.min(innerWidth, 600);
const PROFILE_LIGHT = ["root", "me", "years", "glance"]; // the views on the dark page with the quiet light. The lists stay on grey
const PROFILE_VIEWS = {
  root: [
    "",
    () => {
      const p = homeSettings().prof,
        bio = profileBio(p),
        stat = (v, l, act) => "<button" + act + "><b>" + settingNumber(v) + "</b><span>" + l + "</span></button>";
      return (
        '<div class="pf-top"><div class="pf-bt">' +
        HEALTH_MENU_BUTTON.replace('data-a="healthMenu"', 'data-a="n4psGo" data-v="menu"') +
        // the photo and the pencil on its edge are one button
        '</div><div class="pf-who"><button class="pf-pic" data-a="n4psGo" data-v="me" aria-label="Edit profile">' +
        avatarHtml(92) +
        "<i>" +
        PENCIL_ICON +
        '</i></button><div class="pf-id"><p><b' +
        (p.user.length > 13 ? ' class="s"' : "") + // a long one gets smaller, so it still stands beside the button
        ">@" +
        esc(p.user) +
        "</b>" +
        BLUE_CHECK +
        "</p><h2>" +
        esc(p.name) +
        "</h2></div></div>" +
        (bio ? '<p class="pf-bio">' + esc(bio) + "</p>" : "") +
        '<div class="pf-st">' +
        stat(finSessions().length, "Workouts", ' data-a="n4psPage" data-k="n4workouts" data-r="Y"') +
        stat(exerciseHistory().streak, "Streak", ' data-a="n4psPage" data-k="n4goal"') +
        stat(newestRecords().length, "Records", ' data-a="n4psGo" data-v="rec"') +
        "</div></div>" +
        yearPart()
      );
    },
  ],
  years: ["Ten years", () => yearWall()],
  glance: ["At a glance", () => profileGlance()],
  me: [
    "Edit profile",
    () => {
      const p = homeSettings().prof,
        bio = profileBio(p),
        f = (l, box, more) => '<label class="pf-in"><span>' + l + (more || "") + "</span>" + box + "</label>",
        line = (k, v, more) => '<input data-pf="' + k + '" value="' + esc(v) + '" autocomplete="off" enterkeyhint="done" ' + more + ">";
      return (
        '<button class="pf-ph" data-a="pickAvatar">' +
        avatarHtml(104) +
        "<span>" +
        (S.settings.avatar ? "Change photo" : "Add a photo") +
        "</span></button>" +
        f("Name", line("name", p.name, 'placeholder="Your name" maxlength="40"')) +
        f("Username", "<i>@</i>" + line("user", p.user, 'maxlength="30" autocapitalize="none" autocorrect="off" spellcheck="false"')) +
        f(
          "Bio",
          '<textarea data-pf="bio" rows="1" maxlength="' +
            BIO_LONG +
            '" enterkeyhint="done" placeholder="Something about you">' +
            esc(bio) +
            "</textarea>",
          "<small>" + bio.length + " of " + BIO_LONG + "</small>"
        )
      );
    },
  ],
  menu: [
    "Settings",
    () => {
      const c = homeSettings(),
        H = exerciseHistory(),
        m = weightByDay(),
        lw = Object.keys(m)
          .filter(d => d <= TODAY)
          .sort()
          .pop(),
        wk = new Set(finishedWorkouts(sessionsOn(weekOf(0))).map(s => s.d)).size,
        got = milestones().reduce((a, x) => a + x[2].got.length, 0);
      return (
        settingsGroup(opensProfileView("At a glance", "", "glance") + opensFromProfile("App settings", "", "n4set")) +
        settingsGroup(
          opensFromProfile("Workouts", settingNumber(finSessions().length), "n4workouts", "Y") +
            opensFromProfile("Sets", settingNumber(H.sets), "n4sets", "Y") +
            opensProfileView("Personal records", settingNumber(newestRecords().length), "rec") +
            opensProfileView("Milestones", settingNumber(got), "mile"),
          "All time"
        ) +
        settingsGroup(
          opensFromProfile("Weekly goal", wk + " of " + plural(c.goal, "day"), "n4goal") +
            opensProfileView("Last week", plural(finishedWorkouts(sessionsOn(weekOf(1))).length, "workout"), "week") +
            opensFromProfile(
              "Goal weight",
              c.body.wg ? (lw ? m[lw].toFixed(1) + " of " : "") + fmtNumber(c.body.wg) + " kg" : "Add",
              "n4body"
            )
        ) +
        settingsGroup(
          settingsRow("Share my training", "", "n4share", { blue: true }) +
            settingsRow("Save a backup file", "", "exportFile", { blue: true })
        )
      );
    },
  ],
  rec: [
    "Personal records",
    () => {
      const R = newestRecords();
      return R.length
        ? '<p class="n4-sgh">Newest first</p><div class="n4-sgp">' +
            R.map(x =>
              settingsRow(esc(x.n), fmtNumber(x.kg) + " kg", "n4psRec", { attr: ' data-x="' + esc(x.n) + '"', sub: dateText(x.d) })
            ).join("") +
            '</div><p class="n4-sgf">The heaviest weight you have lifted on each exercise, and the day you first did it.</p>'
        : '<p class="n4-pno">Your heaviest lift on every exercise shows up here.</p>';
    },
  ],
  mile: [
    "Milestones",
    () =>
      milestones()
        .map(([t, u, x]) =>
          settingsGroup(
            (x.nx
              ? settingsRow(x.nx === 1 ? "First workout" : settingNumber(x.nx) + " " + u, settingNumber(x.left) + " to go", null)
              : "") +
              x.got
                .slice(-4)
                .reverse()
                .map(g => settingsRow(g[0] === 1 ? "First workout" : settingNumber(g[0]) + " " + u, dateText(g[1]), null))
                .join(""),
            t
          )
        )
        .join(""),
  ],
  week: [
    "Last week",
    () => {
      const ds = weekOf(1),
        pv = weekOf(2),
        ses = finishedWorkouts(sessionsOn(ds)),
        x = sumSessions(ses),
        y = sumSessions(finishedWorkouts(sessionsOn(pv))),
        m = weightByDay(),
        w = meanWeight(m, ds),
        w0 = meanWeight(m, pv),
        df = w != null && w0 != null ? Math.round((w - w0) * 10) / 10 : null;
      const nr = newestRecords().filter(r => ds.includes(r.d)),
        hm = v => (v >= 60 ? Math.floor(v / 60) + " h" + (v % 60 ? " " + (v % 60) + " min" : "") : v + " min"),
        ch = (a, b, u) =>
          a === b ? "Same as the week before" : Math.abs(a - b) + " " + (u || "") + (a > b ? "more" : "less") + " than the week before";
      let h =
        '<p class="n4-sgh">' +
        daySpan(ds) +
        '</p><div class="n4-sgp">' +
        settingsRow("Workouts", settingNumber(ses.length), null, { sub: ch(ses.length, finishedWorkouts(sessionsOn(pv)).length) }) +
        settingsRow("Sets", settingNumber(x.sets), null, { sub: ch(x.sets, y.sets) }) +
        settingsRow("Time trained", hm(Math.round(ses.reduce((a, s) => a + sessionMinutes(s, sessionSets(s.id)), 0))), null) +
        settingsRow(
          "Average weight",
          w == null ? "--" : w.toFixed(1) + " kg",
          null,
          df == null
            ? {}
            : { sub: df > 0 ? "Up " + df.toFixed(1) + " kg" : df < 0 ? "Down " + (-df).toFixed(1) + " kg" : "Same as the week before" }
        ) +
        "</div>";
      if (nr.length)
        h +=
          '<p class="n4-sgh">New records</p><div class="n4-sgp">' +
          nr.map(r => settingsRow(esc(r.n), fmtNumber(r.kg) + " kg", "n4psRec", { attr: ' data-x="' + esc(r.n) + '"' })).join("") +
          "</div>";
      if (ses.length)
        h +=
          '<p class="n4-sgh">Workouts</p><div class="n4-sgp">' +
          ses
            .slice()
            .reverse()
            .map(s =>
              settingsRow(WEEKDAY_NAMES[dateOf(s.d).getDay()], plural(sessionSets(s.id).filter(z => !z.w).length, "set"), "n4psSes", {
                attr: ' data-id="' + esc(s.id) + '"',
                sub: esc(s.name || ""),
              })
            )
            .join("") +
          "</div>";
      return h;
    },
  ],
};

// draw the top view; dir 1 slides it in from the right, -1 from the left, like Apple's
function drawProfile(dir) {
  const root = $("#n4ps");
  if (!root || !profileViews) return;
  const v = profileViews[profileViews.length - 1],
    inn = $(".n4-psin", root),
    P = PROFILE_VIEWS[v];
  const sheet = $(".n4-pssheet", root),
    button = (act, icon, name) => '<button class="n4-circ" data-a="' + act + '" aria-label="' + name + '">' + icon + "</button>";
  sheet.classList.toggle("pf", PROFILE_LIGHT.includes(v));
  sheet.classList.toggle("top", v === "root");
  $(".n4-psh", root).innerHTML =
    v === "root"
      ? '<button class="pf-grab" data-a="pfGrab" aria-label="Make bigger or smaller"></button>'
      : v === "me"
        ? button("pfDrop", sampleExerciseMuscles, "Close without saving") +
          "<b>" +
          P[0] +
          '</b><button class="pf-done" data-a="n4psBack">Done</button>'
        : (profileViews.length > 1 ? button("n4psBack", BACK_ICON, "Back") : button("n4psClose", sampleExerciseMuscles, "Close")) +
          "<b>" +
          P[0] +
          "</b><span></span>";
  if (v !== "root" && profileHalf) moveProfile(false);
  inn.innerHTML = '<div class="n4-psv" data-v="' + v + '">' + P[1]() + "</div>";
  growBio();
  inn.scrollTop = 0;
  if (dir && inn.firstChild.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches)
    [inn.firstChild, $(".n4-psh b", root)].forEach(
      (e, i) =>
        e &&
        e.animate(
          [
            { transform: "translateX(" + dir * (i ? 40 : 90) + "px)", opacity: 0 },
            { transform: "none", opacity: 1 },
          ],
          { duration: 380, easing: "cubic-bezier(.32,.72,0,1)" }
        )
    );
}
// where the sheet stands: half shows 60 % of the screen, so Home stays in view
const halfPlace = sh => Math.max(0, sh.offsetHeight - Math.round(innerHeight * 0.6));
function moveProfile(half) {
  const root = $("#n4ps"),
    sh = $(".n4-pssheet", root);
  profileHalf = half;
  root.classList.toggle("half", half);
  sh.style.transition = "";
  sh.style.transform = "translateY(" + (half ? halfPlace(sh) : 0) + "px)";
}
ACT.pfGrab = () => {
  haptic();
  moveProfile(!profileHalf);
};
function openProfile(views, half) {
  let root = $("#n4ps");
  if (!root) {
    root = document.createElement("div");
    root.id = "n4ps";
    root.innerHTML =
      '<div class="n4-psscrim" data-a="n4psClose"></div><div class="n4 n4-pssheet"><div class="n4-psh"></div><div class="n4-psin"></div></div>';
    document.body.appendChild(root);
    bindProfileDrag(root);
    void root.offsetHeight;
  }
  profileViews = Array.isArray(views) ? views : ["root"];
  profileToReturnTo = null;
  profileHalf = !!half;
  drawProfile(0);
  moveProfile(!!half);
  root.classList.add("on");
  haptic();
}
function closeProfile() {
  const root = $("#n4ps");
  if (!root || !profileViews) return;
  keepTypedProfile();
  const sh = $(".n4-pssheet", root);
  sh.style.transition = "";
  sh.style.transform = "translateY(110%)";
  root.classList.remove("on", "half");
  profileViews = null;
}

// What he typed is kept with Done, and when he pulls the sheet away. The cross leaves everything as it was
function keepTypedProfile() {
  const v = {};
  $$("#n4ps [data-pf]").forEach(i => {
    v[i.dataset.pf] = i.value.replace(/\s+/g, " ").trim();
  });
  if (v.name == null) return;
  const p = homeSettings().prof,
    name = v.name || p.name,
    user = v.user.toLowerCase().replace(/[^a-z0-9._]/g, "") || p.user;
  if (name === p.name && user === p.user && v.bio === profileBio(p)) return;
  saveHomeSettings({ prof: Object.assign({}, p, { name, user, bio: v.bio }) });
  if (!PAGE) render();
}
ACT.pfDrop = () => {
  if (!profileViews) return;
  haptic();
  profileViews.pop();
  profileViews.length ? drawProfile(-1) : closeProfile();
};
// the bio box is as high as what stands in it
function growBio() {
  const t = $("#n4ps textarea");
  if (!t) return;
  t.style.height = "auto";
  t.style.height = t.scrollHeight + "px";
  $("small", t.parentNode).textContent = t.value.length + " of " + BIO_LONG;
}
document.addEventListener("input", e => {
  if (e.target.matches && e.target.matches("#n4ps textarea")) growBio();
});
document.addEventListener("keydown", e => {
  if (e.key !== "Enter" || !e.target.matches || !e.target.matches("#n4ps [data-pf]")) return;
  e.preventDefault();
  e.target.blur();
});

// Pull the sheet by its top, or by its content when that is at the top. The profile stops at 60 % and full, everything else is full or gone
function bindProfileDrag(root) {
  const sh = $(".n4-pssheet", root),
    inn = $(".n4-psin", sh);
  let y0 = null,
    x0 = 0,
    from = 0,
    dy = 0,
    head = false,
    last = [], // where the finger was just now, for its speed
    go = false;
  sh.addEventListener(
    "touchstart",
    e => {
      head = !!e.target.closest(".n4-psh");
      if (e.touches.length > 1 || e.target.closest("input, textarea") || (!head && !profileHalf && inn.scrollTop > 0)) {
        y0 = null;
        return;
      }
      y0 = e.touches[0].clientY;
      x0 = e.touches[0].clientX;
      from = profileHalf ? halfPlace(sh) : 0;
      dy = 0;
      last = [];
      go = false;
    },
    { passive: true }
  );
  sh.addEventListener(
    "touchmove",
    e => {
      if (y0 == null) return;
      const t = e.touches[0],
        side = Math.abs(t.clientX - x0);
      dy = t.clientY - y0;
      if (!go) {
        if (healthGlide && !profileHalf && glideHolds(t)) return (y0 = null); // the finger reads the year
        if ((dy < -3 && !head && !profileHalf) || side > Math.abs(dy) + 4) return (y0 = null);
        if (Math.abs(dy) < 6 || (dy < 0 && !profileHalf)) return;
        go = true;
        if (healthGlide) {
          showHealthPoint(healthGlide.box, null);
          healthGlide = null;
        }
        sh.style.transition = "none";
      }
      last.push([e.timeStamp, t.clientY]);
      if (last.length > 5) last.shift();
      sh.style.transform = "translateY(" + Math.max(0, from + dy) + "px)";
      if (e.cancelable) e.preventDefault();
    },
    { passive: false }
  );
  const up = () => {
    if (y0 == null) return;
    y0 = null;
    if (!go) return;
    const a = last[0],
      b = last[last.length - 1],
      v = b[0] > a[0] ? (b[1] - a[1]) / (b[0] - a[0]) : 0; // pixels in a thousandth of a second, down is more than 0
    if (profileHalf) {
      if (dy < -70 || v < -0.4) moveProfile(false);
      else if (dy > 110 || (v > 0.6 && dy > 24)) closeProfile();
      else moveProfile(true);
    } else if (profileViews[profileViews.length - 1] === "root") {
      if (dy > halfPlace(sh) + 90) closeProfile();
      else moveProfile(dy > 90 || (v > 0.5 && dy > 24));
    } else if (dy > 130 || (v > 0.8 && dy > 30)) closeProfile();
    else moveProfile(false);
  };
  sh.addEventListener("touchend", up);
  sh.addEventListener("touchcancel", up);
}
ACT.n4acct = () => {
  profileYear = null;
  openProfile(["root"], true);
};
ACT.n4psClose = () => closeProfile();
ACT.n4psGo = el => {
  if (!profileViews) return;
  haptic();
  profileViews.push(el.dataset.v);
  drawProfile(1);
};
ACT.n4psBack = () => {
  if (!profileViews || profileViews.length < 2) return closeProfile();
  haptic();
  keepTypedProfile();
  profileViews.pop();
  drawProfile(-1);
};
const leaveProfile = f => {
  const v = profileViews;
  haptic();
  closeProfile();
  f();
  profileToReturnTo = PAGE ? v : null;
}; // open a page from the sheet
ACT.n4psPage = el =>
  leaveProfile(() => {
    const k = el.dataset.k;
    if (el.dataset.r && HOME_PAGES[k]) {
      const st = graphState(k);
      st.r = el.dataset.r;
      st.pick = null;
    }
    openPage({ kind: k });
  });
ACT.n4psRec = el => withProfileTone("p", () => leaveProfile(() => ACT.n4exd(el)));
ACT.n4psSes = el => withProfileTone("l", () => leaveProfile(() => ACT.wlogOpen(el)));
ACT.n4set = () => leaveProfile(() => openPage({ kind: "n4set" }));

// Change photo, our own picker, so the new picture shows at once everywhere
ACT.pickAvatar = () => {
  let f = $("#n4avIn");
  if (!f) {
    f = document.createElement("input");
    f.type = "file";
    f.accept = "image/*";
    f.id = "n4avIn";
    f.style.cssText = "position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0";
    document.body.appendChild(f);
    f.addEventListener("change", () => {
      const file = f.files && f.files[0];
      f.value = "";
      if (!file) return;
      const u = URL.createObjectURL(file),
        im = new Image();
      im.onload = () => {
        const c = document.createElement("canvas"),
          N = 320,
          k = Math.min(im.width, im.height);
        c.width = c.height = N;
        c.getContext("2d").drawImage(im, (im.width - k) / 2, (im.height - k) / 2, k, k, 0, 0, N, N);
        URL.revokeObjectURL(u);
        addEvent("settings.upserted", { avatar: c.toDataURL("image/jpeg", 0.85) });
        haptic();
        render(); // the Dashboard picture
        const pic = $("#n4ps .pf-ph"); // and the one above his name, what he typed stays in its boxes
        if (pic) pic.innerHTML = avatarHtml(104) + "<span>Change photo</span>";
        toast("Photo updated");
      };
      im.onerror = () => {
        URL.revokeObjectURL(u);
        toast("That picture could not be opened");
      };
      im.src = u;
    });
  }
  f.click();
};

// the pictures of the pages you may open next are unpacked while nothing is going on, and kept
const warmedPictures = {};
function warmPicture(u) {
  if (warmedPictures[u]) return;
  const im = (warmedPictures[u] = new Image());
  im.src = u;
  if (im.decode) im.decode().catch(() => {});
}
setTimeout(() => {
  try {
    ["pictures/cards/lats-large.webp", "pictures/cards/sidedelts-large.webp"].forEach(warmPicture);
    [
      ...new Set(
        Object.values(S.sets)
          .slice(-1200)
          .map(x => x.exId)
      ),
    ]
      .slice(0, 90)
      .forEach(id => warmPicture(exThumbSrc(id)));
  } catch (e) {
    console.error(e);
  }
}, 1800);
