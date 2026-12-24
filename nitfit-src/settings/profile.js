// The profile sheet: his photo, numbers, records and newest workouts, and the door to Settings.

const CHECK_ICON =
  '<svg class="n4-chk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

// Profile (Nit: "completely new, like Apple's"): Apple's Account sheet
// Almost the full screen. A card with his picture and name, then short groups of rows. Every number is read from his own log.
// Some rows open inside the sheet and slide in like Apple's (PROFILE_VIEWS), the rest open their page, and Back brings the sheet up again.
// The e-mail line is his to type. It is kept on this iPhone only (EMAIL_KEY): never in the log, a backup or the code.
let profileViews = null; // the views on the sheet, top one last: ["root", "rec"]; null = closed
let profileToReturnTo = null; // a page was opened from the sheet: Back opens the sheet again on these views
const EMAIL_KEY = "nitfit:email";
const savedEmail = () => {
  try {
    return localStorage.getItem(EMAIL_KEY) || "";
  } catch (_) {
    return "";
  }
};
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
const PROFILE_VIEWS = {
  root: [
    "Account",
    () => {
      const c = homeSettings(),
        H = exerciseHistory(),
        ses = finSessions(),
        m = weightByDay(),
        lw = Object.keys(m)
          .filter(d => d <= TODAY)
          .sort()
          .pop(),
        wk = new Set(finishedWorkouts(sessionsOn(weekOf(0))).map(s => s.d)).size,
        since = H.days[0],
        got = milestones().reduce((a, x) => a + x[2].got.length, 0);
      const sub =
        savedEmail() || (since ? "Lifting since " + MONTHS[+since.slice(5, 7) - 1] + " " + since.slice(0, 4) : "Tap to add your details");
      return (
        '<div class="n4-sgp"><button class="n4-pame" data-a="n4psGo" data-v="me">' +
        avatarHtml(56) +
        '<span class="n4-st">' +
        esc(c.prof.name) +
        "<small>" +
        esc(sub) +
        "</small></span>" +
        LINK_ARROW +
        "</button></div>" +
        settingsGroup(opensFromProfile("Settings", "", "n4set")) +
        settingsGroup(
          opensFromProfile("Workouts", settingNumber(ses.length), "n4workouts", "Y") +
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
  me: [
    "Your details",
    () => {
      const p = homeSettings().prof;
      const f = (l, k, v, more) =>
        '<label class="n4-sr n4-pfl"><span>' + l + '</span><input data-pf="' + k + '" value="' + esc(v) + '" ' + more + "></label>";
      return (
        '<button class="n4-paph" data-a="pickAvatar">' +
        avatarHtml(104) +
        "<span>" +
        (S.settings.avatar ? "Change photo" : "Add a photo") +
        "</span></button>" +
        settingsGroup(
          f("Name", "name", p.name, 'placeholder="Your name" autocomplete="off" maxlength="40"') +
            f("Goal", "goal", p.goal, 'placeholder="What you train for" autocomplete="off" maxlength="60"')
        ) +
        settingsGroup(
          f(
            "Email",
            "mail",
            savedEmail(),
            'type="email" inputmode="email" placeholder="Add" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="80"'
          ),
          "",
          "Shown under your name. It stays on this iPhone and is never in a backup."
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
  $(".n4-psh", root).innerHTML =
    profileViews.length > 1
      ? '<button class="n4-circ" data-a="n4psBack" aria-label="Back">' + BACK_ICON + "</button><b>" + P[0] + "</b><span></span>"
      : '<button class="n4-circ" data-a="n4psClose" aria-label="Close">' +
        sampleExerciseMuscles +
        "</button><b>" +
        P[0] +
        "</b><span></span>";
  inn.innerHTML = '<div class="n4-psv" data-v="' + v + '">' + P[1]() + "</div>";
  inn.scrollTop = 0;
  if (dir && inn.firstChild.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches)
    [inn.firstChild, $(".n4-psh b", root)].forEach((e, i) =>
      e.animate(
        [
          { transform: "translateX(" + dir * (i ? 40 : 90) + "px)", opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 380, easing: "cubic-bezier(.32,.72,0,1)" }
      )
    );
}
function openProfile(views) {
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
  drawProfile(0);
  const sh = $(".n4-pssheet", root);
  sh.style.transition = "";
  sh.style.transform = "translateY(0)";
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
  root.classList.remove("on");
  profileViews = null;
}

// what he typed is kept when he leaves the box, goes back or closes the sheet
function keepTypedProfile() {
  const f = [...document.querySelectorAll("#n4ps [data-pf]")];
  if (!f.length) return;
  const v = {};
  f.forEach(i => {
    v[i.dataset.pf] = i.value.trim();
  });
  try {
    v.mail ? localStorage.setItem(EMAIL_KEY, v.mail) : localStorage.removeItem(EMAIL_KEY);
  } catch (_) {}
  const p = homeSettings().prof,
    name = v.name || p.name;
  if (name !== p.name || v.goal !== p.goal) {
    saveHomeSettings({ prof: Object.assign({}, p, { name, goal: v.goal }) });
    if (!PAGE) render();
  }
}
document.addEventListener("change", e => {
  if (e.target.matches && e.target.matches("#n4ps [data-pf]")) keepTypedProfile();
});
document.addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.matches && e.target.matches("#n4ps [data-pf]")) e.target.blur();
});

// pull the sheet down by its top, or by its content when that is at the top, to close it
function bindProfileDrag(root) {
  const sh = $(".n4-pssheet", root),
    inn = $(".n4-psin", sh);
  let y0 = null,
    x0 = 0,
    dy = 0,
    head = false,
    t0 = 0,
    go = false;
  sh.addEventListener(
    "touchstart",
    e => {
      head = !!e.target.closest(".n4-psh");
      if (e.target.closest("input") || (!head && inn.scrollTop > 0)) {
        y0 = null;
        return;
      }
      y0 = e.touches[0].clientY;
      x0 = e.touches[0].clientX;
      dy = 0;
      t0 = Date.now();
      go = false;
    },
    { passive: true }
  );
  sh.addEventListener(
    "touchmove",
    e => {
      if (y0 == null) return;
      dy = e.touches[0].clientY - y0;
      if (!go) {
        if ((dy < -3 && !head) || Math.abs(e.touches[0].clientX - x0) > Math.abs(dy) + 4) {
          y0 = null;
          return;
        }
        if (dy < 6) return;
        go = true;
      }
      sh.style.transition = "none";
      sh.style.transform = "translateY(" + Math.max(0, dy) + "px)";
      if (e.cancelable) e.preventDefault();
    },
    { passive: false }
  );
  const up = () => {
    if (y0 == null) return;
    y0 = null;
    if (!go) return;
    sh.style.transition = "";
    if (dy > 130 || (dy / Math.max(1, Date.now() - t0) > 0.8 && dy > 30)) closeProfile();
    else sh.style.transform = "translateY(0)";
  };
  sh.addEventListener("touchend", up);
  sh.addEventListener("touchcancel", up);
}
ACT.n4acct = () => openProfile();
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
        keepTypedProfile();
        render();
        drawProfile(0); // the Dashboard picture and the profile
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
