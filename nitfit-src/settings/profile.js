// The profile sheet behind his picture on Home: who he is and his years (settings/profile-year.js), the pencil to change it, and behind the
// lines all settings (settingsList) with At a glance (settings/profile-glance.js) on top.

const CHECK_ICON =
  '<svg class="n4-chk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

// It opens at 60 % with Home behind it; pulled up it is full. Views slide in on the same sheet (PROFILE_VIEWS). Every number is read from his own log.
let profileViews = null; // the views on the sheet, top one last: ["root", "rec"]; null = closed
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

const BIO_LONG = 150;
// the line about him. Before there was a bio his goal stood here, so it stays until he writes his own
const profileBio = p => (p.bio == null ? p.goal : p.bio) || "";
const PENCIL_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4.6 19.4l1-4.1L16.2 4.7a1.9 1.9 0 0 1 2.7 0l.4.4a1.9 1.9 0 0 1 0 2.7L8.7 18.4z"/><path d="M14.3 6.6l3.1 3.1"/></svg>';
const BLUE_CHECK =
  '<svg class="pf-ok" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="M7.2 12.4l3.2 3.2 6.4-7" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const profileWidth = () => Math.min(innerWidth, 600);
const PROFILE_OPEN = ["root", "me", "years", "glance"], // the views without cards of rows
  PROFILE_BLACK = ["root", "me", "years", "menu", "rec", "week"]; // on the black of every page. At a glance has its blue, Health its grey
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
        f(
          "Username",
          "<i>@</i>" + line("user", p.user, 'maxlength="30" autocapitalize="none" autocorrect="off" spellcheck="false"'),
          "<small>a to z, 0 to 9 and _</small>"
        ) +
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
  menu: ["Settings", () => settingsList()], // settings/settings.js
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

// One view of the sheet with its own top row and ground. Views lie on the sheet like Apple's pages: a new one slides in from the right over the
// last one, and going back slides it away again, the same way as every page of the app (openPage) that is opened from here
const onSheet = q => $("#n4ps .n4-pslay:not(.gone) " + q);
function profileLayer(views) {
  const v = views[views.length - 1],
    P = PROFILE_VIEWS[v],
    lay = document.createElement("div"),
    button = (act, icon, name) => '<button class="n4-circ" data-a="' + act + '" aria-label="' + name + '">' + icon + "</button>";
  lay.className =
    "n4 n4-pslay" + (PROFILE_OPEN.includes(v) ? " pf" : "") + (PROFILE_BLACK.includes(v) ? " bl" : "") + (v === "root" ? " top" : "");
  lay.innerHTML =
    '<div class="n4-psh">' +
    (v === "root"
      ? '<button class="pf-grab" data-a="pfGrab" aria-label="Make bigger or smaller"></button>'
      : v === "me"
        ? button("pfDrop", sampleExerciseMuscles, "Close without saving") +
          "<b>" +
          P[0] +
          '</b><button class="pf-done" data-a="n4psBack">Done</button>'
        : (views.length > 1 ? button("n4psBack", BACK_ICON, "Back") : button("n4psClose", sampleExerciseMuscles, "Close")) +
          "<b>" +
          P[0] +
          "</b><span></span>") +
    '</div><div class="n4-psin"><div class="n4-psv" data-v="' +
    v +
    '">' +
    P[1]() +
    "</div></div>";
  return lay;
}
// what he scrolls away fades out under the row at the top. Where nothing is scrolled there is no fade, so everything stands sharp
document.addEventListener(
  "scroll",
  e => {
    const v = e.target;
    if (!v.classList || !v.classList.contains("n4-psin")) return;
    const y = between(v.scrollTop, 0, 14);
    if (v.__fade === y) return;
    v.__fade = y;
    v.classList.toggle("fades", y > 0);
    v.style.setProperty("--fade", y + "px");
  },
  { capture: true, passive: true }
);
let profileScroll = []; // how far each view under the top one was scrolled
const SLIDE = { duration: 380, easing: "cubic-bezier(.32,.72,0,1)" }; // as fast as a page
// draw the top view. dir 1 slides it in, -1 slides the last one away, 0 draws it anew where it stands
function drawProfile(dir) {
  const sheet = $("#n4ps .n4-pssheet");
  if (!sheet || !profileViews) return;
  $$(".n4-pslay.gone", sheet).forEach(e => e.remove());
  const old = $(".n4-pslay", sheet),
    y = old ? $(".n4-psin", old).scrollTop : 0,
    n = profileViews.length - 1;
  if (dir > 0) profileScroll[n - 1] = y;
  const neu = profileLayer(profileViews);
  if (profileViews[n] !== "root" && profileHalf) moveProfile(false);
  if (dir < 0) sheet.insertBefore(neu, old);
  else sheet.appendChild(neu);
  $(".n4-psin", neu).scrollTop = dir ? (dir < 0 && profileScroll[n]) || 0 : old && old.dataset.v === profileViews[n] ? y : 0;
  neu.dataset.v = profileViews[n];
  if (old) old.classList.add("gone");
  growBio();
  if (!old) return;
  if (!dir) return old.remove();
  slideLayers(dir > 0 ? neu : old, dir > 0 ? old : neu, dir > 0 ? 1 : 0, dir > 0 ? 0 : 1, () => old.remove());
}
// from and to: 0 = it lies there, 1 = it is out at the right
function slideLayers(over, under, from, to, done) {
  const at = k => "translateX(" + k * 100 + "%)",
    low = k => "translateX(" + -28 * (1 - k) + "%)";
  over.classList.add("over");
  under.animate([{ transform: low(from) }, { transform: low(to) }], SLIDE);
  over.animate([{ transform: at(from) }, { transform: at(to) }], SLIDE).onfinish = () => {
    over.classList.remove("over");
    done();
  };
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
    root.innerHTML = '<div class="n4-psscrim" data-a="n4psClose"></div><div class="n4 n4-pssheet"></div>';
    document.body.appendChild(root);
    bindProfileDrag(root);
    void root.offsetHeight;
  }
  profileViews = Array.isArray(views) ? views : ["root"];
  profileScroll = [];
  profileHalf = !!half;
  $(".n4-pssheet", root).textContent = "";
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
  pageOnSheet = null;
  document.body.classList.remove("psunder");
}
// A page that is opened from the sheet (openPage) slides in over it, and the sheet stays as it is under the page. Back slides the page away
// and there it is again
let pageOnSheet = null; // the first page over the sheet
// the view on the sheet moves with the page over it, like the one before on every view of the sheet. k: 1 = the page covers it, 0 = the page is away
function sheetFollows(k, move) {
  const lay = $("#n4ps .n4-pslay:not(.gone)");
  if (!lay) return;
  lay.style.transition = move || "none";
  lay.style.transform = k ? "translateX(" + -28 * k + "%)" : "";
}
const PAGE_SLIDE = "transform 0.38s cubic-bezier(0.32, 0.72, 0, 1)"; // as SLIDE, and as the page over it (body.psunder in styles/settings.css)
function sheetUnderPage(p) {
  pageOnSheet = p;
  document.body.classList.add("psunder");
  sheetFollows(1, PAGE_SLIDE);
}
function backToSheet() {
  pageOnSheet = null;
  drawProfile(0); // a number may be new
  if (!pageWasSwiped) {
    sheetFollows(1);
    void $("#n4ps .n4-pslay:not(.gone)").offsetWidth;
    sheetFollows(0, PAGE_SLIDE);
  }
  setTimeout(() => pageOnSheet || document.body.classList.remove("psunder"), 420);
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
    user = v.user === p.user ? p.user : userLetters(v.user) || p.user;
  if (name === p.name && user === p.user && v.bio === profileBio(p)) return;
  saveHomeSettings({ prof: Object.assign({}, p, { name, user, bio: v.bio }) });
  if (!PAGE) render();
}
ACT.pfDrop = () => {
  if (!profileViews) return;
  haptic();
  $$("#n4ps [data-pf]").forEach(i => i.removeAttribute("data-pf")); // nothing of it is kept
  profileViews.pop();
  profileViews.length ? drawProfile(-1) : closeProfile();
};
// the bio box is as high as what stands in it
function growBio() {
  const t = onSheet("textarea");
  if (!t) return;
  t.style.height = "auto";
  t.style.height = t.scrollHeight + "px";
  $("small", t.parentNode).textContent = t.value.length + " of " + BIO_LONG;
}
// a username is like Instagram's: small letters, numbers and _
const userLetters = t => t.toLowerCase().replace(/[^a-z0-9_]/g, "");
document.addEventListener("input", e => {
  if (!e.target.matches) return;
  if (e.target.matches("#n4ps textarea")) growBio();
  if (e.target.matches('#n4ps [data-pf="user"]')) {
    const t = e.target,
      v = userLetters(t.value),
      at = userLetters(t.value.slice(0, t.selectionStart)).length;
    if (v !== t.value) {
      t.value = v;
      t.setSelectionRange(at, at);
    }
  }
});
document.addEventListener("keydown", e => {
  if (e.key !== "Enter" || !e.target.matches || !e.target.matches("#n4ps [data-pf]")) return;
  e.preventDefault();
  e.target.blur();
});

// Swipe back on the sheet, as on every page: the view before stands under the one he slides away
const canSlideBack = el =>
  profileViews.length > 1 &&
  profileViews[profileViews.length - 1] !== "me" && // there the cross and Done say what happens to his words
  !el.closest(".n4-seg,.n4-gl,.h-gl,.h-turn,.gw,input,textarea");
function startSlideBack(sheet) {
  $$(".n4-pslay.gone", sheet).forEach(e => e.remove());
  const over = $(".n4-pslay", sheet),
    views = profileViews.slice(0, -1),
    under = profileLayer(views);
  under.dataset.v = views[views.length - 1];
  under.classList.add("gone");
  over.classList.add("over");
  sheet.insertBefore(under, over);
  $(".n4-psin", under).scrollTop = profileScroll[views.length - 1] || 0;
  return { over, under, x: 0 };
}
function endSlideBack(B, away) {
  B.over.style.transform = B.under.style.transform = "";
  if (away) {
    profileViews.pop();
    B.over.classList.add("gone");
    B.under.classList.remove("gone");
  }
  slideLayers(B.over, B.under, B.x, away ? 1 : 0, () => (away ? B.over : B.under).remove());
}

// Pull the sheet by its top, or by its content when that is at the top. The profile stops at 60 % and full, everything else is full or gone
function bindProfileDrag(root) {
  const sh = $(".n4-pssheet", root);
  let y0 = null,
    x0 = 0,
    from = 0,
    dy = 0,
    head = false,
    last = [], // where the finger was just now, for its speed
    go = false,
    back = null; // the finger slides the view away to the right: { over, under, x }
  sh.addEventListener(
    "touchstart",
    e => {
      if (back) return;
      head = !!e.target.closest(".n4-psh");
      if (e.touches.length > 1 || e.target.closest("input, textarea") || (!head && !profileHalf && onSheet(".n4-psin").scrollTop > 0)) {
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
      if (back) {
        const x = e.touches[0].clientX;
        last.push([e.timeStamp, x]);
        if (last.length > 5) last.shift();
        back.x = Math.max(0, x - x0) / sh.clientWidth;
        back.over.style.transform = "translateX(" + back.x * 100 + "%)";
        back.under.style.transform = "translateX(" + -28 * (1 - back.x) + "%)";
        if (e.cancelable) e.preventDefault();
        return;
      }
      if (y0 == null) return;
      const t = e.touches[0],
        side = Math.abs(t.clientX - x0);
      dy = t.clientY - y0;
      if (!go) {
        if (healthGlide && !profileHalf && glideHolds(t)) return (y0 = null); // the finger reads the year
        if (t.clientX - x0 > 8 && side > Math.abs(dy) * 1.2 && canSlideBack(e.target)) {
          back = startSlideBack(sh);
          y0 = null;
          last = [];
          return;
        }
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
    if (back) {
      const B = back,
        a = last[0],
        b = last[last.length - 1];
      back = null;
      endSlideBack(B, B.x > 0.3 || (B.x > 0.08 && b && b[0] > a[0] && (b[1] - a[1]) / (b[0] - a[0]) > 0.5));
      return;
    }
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
// open something from the sheet. A page lies over it (sheetUnderPage), for anything else it goes away
const leaveProfile = f => {
  haptic();
  f();
  if (!PAGE) closeProfile();
};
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
