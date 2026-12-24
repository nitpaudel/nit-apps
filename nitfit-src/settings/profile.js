// The profile sheet: his photo, numbers, records and newest workouts, and the door to Settings.

const N4CHK =
  '<svg class="n4-chk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

// Profile (Nit: "completely new, like Apple's"): Apple's Account sheet
// Almost the full screen. A card with his picture and name, then short groups of rows. Every number is read from his own log.
// Some rows open inside the sheet and slide in like Apple's (N4PSP), the rest open their page, and Back brings the sheet up again.
// The e-mail line is his to type. It is kept on this iPhone only (N4MAILK): never in the log, a backup or the code.
let N4PS = null; // the views on the sheet, top one last: ["root", "rec"]; null = closed
let N4PSRET = null; // a page was opened from the sheet: Back opens the sheet again on these views
const N4MAILK = "nitfit:email";
const n4mail = () => {
  try {
    return localStorage.getItem(N4MAILK) || "";
  } catch (_) {
    return "";
  }
};
function n4avatar(size) {
  const c = n4c(),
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
const n4face = () => n4avatar(44).replace(/^<span class="n4-pav"[^>]*>|<\/span>$/g, ""); // the same without its round frame
const n4dtxt = d => {
  const x = n4dt(d);
  return (
    x.getDate() + " " + N4MON[x.getMonth()].slice(0, 3) + (x.getFullYear() !== n4dt(N4TODAY).getFullYear() ? " " + x.getFullYear() : "")
  );
};
const n4wkOf = k => {
  const a = n4add(n4mon0(N4TODAY), -7 * k);
  return [...Array(7)].map((_, i) => n4add(a, i));
}; // 0 = this week, 1 = last week
const n4done = ses => ses.filter(s => sessionSets(s.id).length);
const n4push = (t, val, v) => n4row(t, val, "n4psGo", { attr: ' data-v="' + v + '"' }),
  n4open = (t, val, k, r) => n4row(t, val, "n4psPage", { attr: ' data-k="' + k + '"' + (r ? ' data-r="' + r + '"' : "") });

// the days a round number was reached, from his own log
function n4miles() {
  const S0 = finSessions(),
    H = n4hist(),
    W = Object.keys(n4wmap())
      .filter(d => d <= N4TODAY)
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
    for (let w = n4mon0(H.days[0]); w <= N4TODAY; w = n4add(w, 7)) {
      const e = n4add(w, 6),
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
const N4PSP = {
  root: [
    "Account",
    () => {
      const c = n4c(),
        H = n4hist(),
        ses = finSessions(),
        m = n4wmap(),
        lw = Object.keys(m)
          .filter(d => d <= N4TODAY)
          .sort()
          .pop(),
        wk = new Set(n4done(lvSes(n4wkOf(0))).map(s => s.d)).size,
        since = H.days[0],
        got = n4miles().reduce((a, x) => a + x[2].got.length, 0);
      const sub =
        n4mail() || (since ? "Lifting since " + N4MON[+since.slice(5, 7) - 1] + " " + since.slice(0, 4) : "Tap to add your details");
      return (
        '<div class="n4-sgp"><button class="n4-pame" data-a="n4psGo" data-v="me">' +
        n4avatar(56) +
        '<span class="n4-st">' +
        esc(c.prof.name) +
        "<small>" +
        esc(sub) +
        "</small></span>" +
        N4RCH +
        "</button></div>" +
        n4grp(n4open("Settings", "", "n4set")) +
        n4grp(
          n4open("Workouts", n4n(ses.length), "n4workouts", "Y") +
            n4open("Sets", n4n(H.sets), "n4sets", "Y") +
            n4push("Personal records", n4n(n4recs().length), "rec") +
            n4push("Milestones", n4n(got), "mile"),
          "All time"
        ) +
        n4grp(
          n4open("Weekly goal", wk + " of " + lvPl(c.goal, "day"), "n4goal") +
            n4push("Last week", lvPl(n4done(lvSes(n4wkOf(1))).length, "workout"), "week") +
            n4open("Goal weight", c.body.wg ? (lw ? m[lw].toFixed(1) + " of " : "") + n4fmt(c.body.wg) + " kg" : "Add", "n4body")
        ) +
        n4grp(n4row("Share my training", "", "n4share", { blue: true }) + n4row("Save a backup file", "", "exportFile", { blue: true }))
      );
    },
  ],
  me: [
    "Your details",
    () => {
      const p = n4c().prof;
      const f = (l, k, v, more) =>
        '<label class="n4-sr n4-pfl"><span>' + l + '</span><input data-pf="' + k + '" value="' + esc(v) + '" ' + more + "></label>";
      return (
        '<button class="n4-paph" data-a="pickAvatar">' +
        n4avatar(104) +
        "<span>" +
        (S.settings.avatar ? "Change photo" : "Add a photo") +
        "</span></button>" +
        n4grp(
          f("Name", "name", p.name, 'placeholder="Your name" autocomplete="off" maxlength="40"') +
            f("Goal", "goal", p.goal, 'placeholder="What you train for" autocomplete="off" maxlength="60"')
        ) +
        n4grp(
          f(
            "Email",
            "mail",
            n4mail(),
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
      const R = n4recs();
      return R.length
        ? '<p class="n4-sgh">Newest first</p><div class="n4-sgp">' +
            R.map(x => n4row(esc(x.n), n4fmt(x.kg) + " kg", "n4psRec", { attr: ' data-x="' + esc(x.n) + '"', sub: n4dtxt(x.d) })).join("") +
            '</div><p class="n4-sgf">The heaviest weight you have lifted on each exercise, and the day you first did it.</p>'
        : '<p class="n4-pno">Your heaviest lift on every exercise shows up here.</p>';
    },
  ],
  mile: [
    "Milestones",
    () =>
      n4miles()
        .map(([t, u, x]) =>
          n4grp(
            (x.nx ? n4row(x.nx === 1 ? "First workout" : n4n(x.nx) + " " + u, n4n(x.left) + " to go", null) : "") +
              x.got
                .slice(-4)
                .reverse()
                .map(g => n4row(g[0] === 1 ? "First workout" : n4n(g[0]) + " " + u, n4dtxt(g[1]), null))
                .join(""),
            t
          )
        )
        .join(""),
  ],
  week: [
    "Last week",
    () => {
      const ds = n4wkOf(1),
        pv = n4wkOf(2),
        ses = n4done(lvSes(ds)),
        x = lvMonSum(ses),
        y = lvMonSum(n4done(lvSes(pv))),
        m = n4wmap(),
        w = lvMean(m, ds),
        w0 = lvMean(m, pv),
        df = w != null && w0 != null ? Math.round((w - w0) * 10) / 10 : null;
      const nr = n4recs().filter(r => ds.includes(r.d)),
        hm = v => (v >= 60 ? Math.floor(v / 60) + " h" + (v % 60 ? " " + (v % 60) + " min" : "") : v + " min"),
        ch = (a, b, u) =>
          a === b ? "Same as the week before" : Math.abs(a - b) + " " + (u || "") + (a > b ? "more" : "less") + " than the week before";
      let h =
        '<p class="n4-sgh">' +
        lvSpan(ds) +
        '</p><div class="n4-sgp">' +
        n4row("Workouts", n4n(ses.length), null, { sub: ch(ses.length, n4done(lvSes(pv)).length) }) +
        n4row("Sets", n4n(x.sets), null, { sub: ch(x.sets, y.sets) }) +
        n4row("Time trained", hm(Math.round(ses.reduce((a, s) => a + lvMins(s, sessionSets(s.id)), 0))), null) +
        n4row(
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
          nr.map(r => n4row(esc(r.n), n4fmt(r.kg) + " kg", "n4psRec", { attr: ' data-x="' + esc(r.n) + '"' })).join("") +
          "</div>";
      if (ses.length)
        h +=
          '<p class="n4-sgh">Workouts</p><div class="n4-sgp">' +
          ses
            .slice()
            .reverse()
            .map(s =>
              n4row(N4WD[n4dt(s.d).getDay()], lvPl(sessionSets(s.id).filter(z => !z.w).length, "set"), "n4psSes", {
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
function n4psDraw(dir) {
  const root = $("#n4ps");
  if (!root || !N4PS) return;
  const v = N4PS[N4PS.length - 1],
    inn = $(".n4-psin", root),
    P = N4PSP[v];
  $(".n4-psh", root).innerHTML =
    N4PS.length > 1
      ? '<button class="n4-circ" data-a="n4psBack" aria-label="Back">' + N4BACK + "</button><b>" + P[0] + "</b><span></span>"
      : '<button class="n4-circ" data-a="n4psClose" aria-label="Close">' + N4X + "</button><b>" + P[0] + "</b><span></span>";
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
function n4psOpen(views) {
  let root = $("#n4ps");
  if (!root) {
    root = document.createElement("div");
    root.id = "n4ps";
    root.innerHTML =
      '<div class="n4-psscrim" data-a="n4psClose"></div><div class="n4 n4-pssheet"><div class="n4-psh"></div><div class="n4-psin"></div></div>';
    document.body.appendChild(root);
    n4psDrag(root);
    void root.offsetHeight;
  }
  N4PS = Array.isArray(views) ? views : ["root"];
  N4PSRET = null;
  n4psDraw(0);
  const sh = $(".n4-pssheet", root);
  sh.style.transition = "";
  sh.style.transform = "translateY(0)";
  root.classList.add("on");
  haptic();
}
function n4psClose() {
  const root = $("#n4ps");
  if (!root || !N4PS) return;
  n4psKeep();
  const sh = $(".n4-pssheet", root);
  sh.style.transition = "";
  sh.style.transform = "translateY(110%)";
  root.classList.remove("on");
  N4PS = null;
}

// what he typed is kept when he leaves the box, goes back or closes the sheet
function n4psKeep() {
  const f = [...document.querySelectorAll("#n4ps [data-pf]")];
  if (!f.length) return;
  const v = {};
  f.forEach(i => {
    v[i.dataset.pf] = i.value.trim();
  });
  try {
    v.mail ? localStorage.setItem(N4MAILK, v.mail) : localStorage.removeItem(N4MAILK);
  } catch (_) {}
  const p = n4c().prof,
    name = v.name || p.name;
  if (name !== p.name || v.goal !== p.goal) {
    n4save({ prof: Object.assign({}, p, { name, goal: v.goal }) });
    if (!PAGE) render();
  }
}
document.addEventListener("change", e => {
  if (e.target.matches && e.target.matches("#n4ps [data-pf]")) n4psKeep();
});
document.addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.matches && e.target.matches("#n4ps [data-pf]")) e.target.blur();
});

// pull the sheet down by its top, or by its content when that is at the top, to close it
function n4psDrag(root) {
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
    if (dy > 130 || (dy / Math.max(1, Date.now() - t0) > 0.8 && dy > 30)) n4psClose();
    else sh.style.transform = "translateY(0)";
  };
  sh.addEventListener("touchend", up);
  sh.addEventListener("touchcancel", up);
}
ACT.n4acct = () => n4psOpen();
ACT.n4psClose = () => n4psClose();
ACT.n4psGo = el => {
  if (!N4PS) return;
  haptic();
  N4PS.push(el.dataset.v);
  n4psDraw(1);
};
ACT.n4psBack = () => {
  if (!N4PS || N4PS.length < 2) return n4psClose();
  haptic();
  n4psKeep();
  N4PS.pop();
  n4psDraw(-1);
};
const n4psLeave = f => {
  const v = N4PS;
  haptic();
  n4psClose();
  f();
  N4PSRET = PAGE ? v : null;
}; // open a page from the sheet
ACT.n4psPage = el =>
  n4psLeave(() => {
    const k = el.dataset.k;
    if (el.dataset.r && N4P[k]) {
      const st = n4st(k);
      st.r = el.dataset.r;
      st.pick = null;
    }
    openPage({ kind: k });
  });
ACT.n4psRec = el => n4psFrom("p", () => n4psLeave(() => ACT.n4exd(el)));
ACT.n4psSes = el => n4psFrom("l", () => n4psLeave(() => ACT.wlogOpen(el)));
ACT.n4set = () => n4psLeave(() => openPage({ kind: "n4set" }));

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
        n4psKeep();
        render();
        n4psDraw(0); // the Dashboard picture and the profile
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
const N7PICS = {};
function n7pic(u) {
  if (N7PICS[u]) return;
  const im = (N7PICS[u] = new Image());
  im.src = u;
  if (im.decode) im.decode().catch(() => {});
}
setTimeout(() => {
  try {
    ["pictures/cards/lats-large.webp", "pictures/cards/sidedelts-large.webp"].forEach(n7pic);
    [
      ...new Set(
        Object.values(S.sets)
          .slice(-1200)
          .map(x => x.exId)
      ),
    ]
      .slice(0, 90)
      .forEach(id => n7pic(exThumbSrc(id)));
  } catch (e) {
    console.error(e);
  }
}, 1800);
