// The lists under the graphs: his workouts in that range, the weeks, the months, the weigh-ins.

const ROW_ARROW =
  '<svg class="n4-rch" viewBox="0 0 8 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5l5 5-5 5"/></svg>';
function daysInRange(r) {
  const T = TODAY,
    td = dateOf(T),
    mon = weekStartDay();
  if (r === "D") return [T];
  if (r === "W") {
    const w0 = shiftDay(T, -((td.getDay() + 7 - mon) % 7));
    return [...Array(7)].map((_, i) => shiftDay(w0, i)).filter(d => d <= T);
  }
  if (r === "M") return [...Array(30)].map((_, i) => shiftDay(T, i - 29));
  if (r === "6M") {
    return monthsInWeeks(6, mon)
      .g.flat()
      .filter(d => d <= T);
  } // the same six months as the graph
  return Object.keys(daysFromLog).filter(d => d.slice(0, 4) === T.slice(0, 4));
}
const LIST_TITLES = { D: "Today", W: "This week", M: "Last 30 days", "6M": "Last 6 months", Y: "This year" };

// a workout row says the weekday, the picture already shows the muscles. Two on one day also show when they started
const clockText = ts => {
  const t = new Date(ts),
    h = t.getHours();
  return (h % 12 || 12) + ":" + String(t.getMinutes()).padStart(2, "0") + (h < 12 ? " AM" : " PM");
};
function sessionRow(s) {
  const sets = sessionSets(s.id).filter(x => !x.w),
    k = dayKindOf(s.dayKey || ""),
    th = k === "l" && /B$/.test(s.dayKey) ? KIND_PICTURES.lB : KIND_PICTURES[k] || KIND_PICTURES.c,
    d = dateOf(s.d),
    two = daysFromLog[s.d] && Object.keys(daysFromLog[s.d].ses).length > 1;
  return (
    '<button class="n4-li n4-th" data-a="wlogOpen" data-id="' +
    esc(s.id) +
    '"><span class="n4-tm"><img decoding="sync" src="' +
    th +
    '" alt=""></span><div class="n4-m"><b>' +
    WEEKDAY_NAMES[d.getDay()] +
    "</b><span>" +
    d.getDate() +
    " " +
    MONTHS_SHORT[d.getMonth()] +
    (two ? ", " + clockText(sesTime(s).a) : "") +
    ", " +
    sessionMinutes(s, sets) +
    " min</span></div><em>" +
    sets.length +
    (sets.length === 1 ? " set" : " sets") +
    "</em>" +
    ROW_ARROW +
    "</button>"
  );
}
function exerciseRows(ds, cap, mus) {
  const per = {},
    ses = {};
  ds.forEach(d =>
    (daysFromLog[d] ? daysFromLog[d].sets : []).forEach(x => {
      if (mus && !(musclesByExercise[exerciseName(x.exId)] || {})[mus]) return;
      per[x.exId] = (per[x.exId] || 0) + 1;
      const s = S.sessions[x.sessionId];
      if (s) (ses[x.exId] = ses[x.exId] || new Set()).add(sessionName(s));
    })
  );
  return Object.keys(per)
    .sort((a, b) => per[b] - per[a])
    .slice(0, cap || 40)
    .map(id => {
      const nm = exerciseName(id),
        wh = [...(ses[id] || [])].sort().join(", ");
      return (
        '<a data-a="n4exd" data-i="' +
        esc(id) +
        '" data-x="' +
        esc(nm) +
        '" class="n4-li n4-th"><span class="n4-tm"><img decoding="sync" loading="lazy" src="' +
        exThumbSrc(id) +
        '" alt=""></span><div class="n4-m"><b>' +
        esc(nm) +
        "</b><span>" +
        esc(wh) +
        "</span></div><em>" +
        per[id] +
        (per[id] === 1 ? " set" : " sets") +
        "</em>" +
        ROW_ARROW +
        "</a>"
      );
    })
    .join("");
}
const sessionsOn = ds => {
  const all = [];
  ds.forEach(d => {
    if (daysFromLog[d]) Object.values(daysFromLog[d].ses).forEach(s => all.push(s));
  });
  return all.sort((a, b) => (a.startTs < b.startTs ? 1 : -1));
};
const sessionRows = ds => sessionsOn(ds).reverse().map(sessionRow).join(""); // D and W run like the graph, Sunday on top and the newest day at the bottom

// 6M and Y show one row per month; a tap opens that month's workouts on their own page
const plural = (n, w) => fmtNumber(n) + " " + w + (n === 1 ? "" : "s");
function sumSessions(ses) {
  let sets = 0,
    min = 0;
  ses.forEach(s => {
    const x = sessionSets(s.id);
    sets += x.filter(z => !z.w).length;
    min += sessionMinutes(s, x);
  });
  return { n: ses.length, sets, time: min < 60 ? min + " min" : Math.round(min / 60) + " hr" };
}
const monthName = m => MONTHS[+m.slice(5) - 1] + (m.slice(0, 4) === TODAY.slice(0, 4) ? "" : " " + m.slice(0, 4));
function monthRows(ds, kind, r) {
  const by = {};
  sessionsOn(ds).forEach(s => {
    const m = s.d.slice(0, 7);
    (by[m] = by[m] || []).push(s);
  });
  return Object.keys(by)
    .sort()
    .reverse()
    .map(m => {
      const x = sumSessions(by[m]),
        w = kind === "work",
        a = plural(x.n, "workout"),
        b = plural(x.sets, "set");
      return (
        '<button class="n4-li n4-mr" data-a="lvMon" data-m="' +
        m +
        '" data-r="' +
        r +
        '" data-w="' +
        (w ? 1 : 0) +
        '"><div class="n4-m"><b>' +
        monthName(m) +
        "</b><span>" +
        (w ? b : a) +
        ", " +
        x.time +
        "</span></div><em>" +
        (w ? a : b) +
        "</em>" +
        ROW_ARROW +
        "</button>"
      );
    })
    .join("");
}
ACT.lvMon = el => {
  haptic();
  openPage({ kind: "n4mon", m: el.dataset.m, r: el.dataset.r, w: +el.dataset.w });
};

// M shows Week 1 to Week 4 the same way. The graph has 30 days, so the two oldest weeks have 8 days and
// the two newest 7: every day of the graph is in exactly one week. A tap opens that week.
const fourWeeks = () => {
  const d = daysInRange("M");
  return [d.slice(0, 8), d.slice(8, 16), d.slice(16, 23), d.slice(23)];
};
function daySpan(ds) {
  const a = dateOf(ds[0]),
    b = dateOf(ds[ds.length - 1]),
    m = x => " " + MONTHS_SHORT[x.getMonth()];
  return a.getDate() + (a.getMonth() === b.getMonth() ? "" : m(a)) + " to " + b.getDate() + m(b);
}
function weekRows(kind) {
  const W = fourWeeks().map(ds => ({ ds, ses: sessionsOn(ds) })),
    w = kind === "work";
  if (!W.some(x => x.ses.length)) return "";
  return W.map(({ ds, ses }, i) => {
    const x = sumSessions(ses),
      a = plural(x.n, "workout"),
      b = plural(x.sets, "set"),
      t =
        '<div class="n4-m"><b>Week ' +
        (i + 1) +
        "</b><span>" +
        daySpan(ds) +
        (x.n ? ", " + (w ? b : a) : "") +
        "</span></div><em>" +
        (w ? a : b) +
        "</em>";
    return x.n
      ? '<button class="n4-li n4-mr" data-a="lvWeek" data-i="' + i + '" data-w="' + (w ? 1 : 0) + '">' + t + ROW_ARROW + "</button>"
      : '<div class="n4-li n4-mr n4-wk0">' + t + '<i class="n4-rch"></i></div>';
  }).join("");
}
ACT.lvWeek = el => {
  haptic();
  openPage({ kind: "n4mon", wk: +el.dataset.i, w: +el.dataset.w });
};
PAGE_VIEWS.n4mon = () => {
  const p = PAGE.w ? "n4workouts" : "n4sets",
    wk = PAGE.wk != null,
    ds = wk ? fourWeeks()[PAGE.wk] : daysInRange(PAGE.r).filter(d => d.slice(0, 7) === PAGE.m),
    ses = wk ? sessionsOn(ds).reverse() : sessionsOn(ds),
    x = sumSessions(ses);
  const v = PAGE.w ? [x.n, "workout"] : [x.sets, "set"];
  return wrapHomePage(
    p,
    pageShell(
      spanTitle(),
      "n4-glow " + (PAGE.w ? "n4-k-work" : "n4-k-sets"),
      '<div class="n4-hd"><span>' +
        (PAGE.w ? "Workouts" + (wk ? ", " + daySpan(ds) : "") : wk ? daySpan(ds) : "Total") +
        "</span><b>" +
        fmtNumber(v[0]) +
        (PAGE.w ? "" : "<small>" + v[1] + (v[0] === 1 ? "" : "s") + "</small>") +
        "</b></div>" +
        '<h2 class="n4-sh">Workouts</h2><div class="n4-list">' +
        (ses.map(sessionRow).join("") || '<p class="n4-none">Nothing logged in this time.</p>') +
        '</div><div style="height:50px"></div>'
    )
  );
};

// going back from a month or a workout lands on the same row you left, not at the top
function listsBelow(kind, mus, day) {
  // day: only the D list, for that day
  const out = {},
    make = r => {
      const ds = day ? [day] : daysInRange(r),
        t = day && day !== TODAY ? longDayName(day) : LIST_TITLES[r],
        ses = r === "Y" || r === "6M" ? monthRows(ds, kind, r) : r === "M" ? weekRows(kind) : sessionRows(ds),
        ex = exerciseRows(ds, 200, mus);
      const none = '<p class="n4-none">' + (r === "D" ? "Nothing logged yet today." : "Nothing logged in this time.") + "</p>";
      if (!DEMO && !ses && !ex)
        return kind === "mus" && /^(lats|sidedelts)$/.test(mus)
          ? '<h2 class="n4-sh">Where it is</h2><div class="n4-mpic"><img decoding="sync" src="pictures/cards/' +
              mus +
              '-large.webp" alt=""></div>'
          : ""; // nothing logged, no list
      if (kind === "mus")
        return (
          (/^(lats|sidedelts)$/.test(mus)
            ? '<h2 class="n4-sh">Where it is</h2><div class="n4-mpic"><img decoding="sync" src="pictures/cards/' +
              mus +
              '-large.webp" alt=""></div>'
            : "") +
          '<h2 class="n4-sh">Exercises · ' +
          t +
          '</h2><div class="n4-list">' +
          (ex || none) +
          "</div>"
        );
      if (kind === "work") return '<h2 class="n4-sh">Workouts · ' + t + '</h2><div class="n4-list">' + (ses || none) + "</div>";
      if (kind === "ex") return '<h2 class="n4-sh">Exercises · ' + t + '</h2><div class="n4-list">' + (ex || none) + "</div>";
      return (
        '<h2 class="n4-sh">Workouts · ' +
        t +
        '</h2><div class="n4-list">' +
        (ses || none) +
        "</div>" +
        (ex ? '<h2 class="n4-sh">Sets by exercise</h2><div class="n4-list">' + ex + "</div>" : "")
      );
    };
  if (day) return make("D");
  ALL_RANGES.forEach(r => lazyField(out, r, () => make(r)));
  return lazyField(out, "all", () => out.W);
}

// The weigh-ins under the weight graph stand in rows, the way Sets does it: a row a day on W, Week 1 to 4 on M, a row a month on 6M and Y. A day opens in Weigh-in.
const kgText = v => (v == null ? "--" : v.toFixed(1) + " kg");
const meanWeight = (m, ds) => {
  const v = ds.map(d => m[d]).filter(x => x != null);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
};
const weighInRows = (m, ds) =>
  ds
    .filter(d => m[d] != null)
    .sort()
    .reverse()
    .map(d => {
      const x = dateOf(d);
      return (
        '<button class="n4-li n4-mr" data-a="lvWgDay" data-d="' +
        d +
        '"><div class="n4-m"><b>' +
        WEEKDAY_NAMES[x.getDay()] +
        "</b><span>" +
        x.getDate() +
        " " +
        MONTHS_SHORT[x.getMonth()] +
        "</span></div><em>" +
        kgText(m[d]) +
        "</em>" +
        ROW_ARROW +
        "</button>"
      );
    })
    .join("");
function weighInLists(r, m, wk, keys) {
  let h = "";
  if (r === "W") h = weighInRows(m, wk);
  else if (r === "M") {
    const W = fourWeeks();
    if (W.some(ds => ds.some(d => m[d] != null)))
      h = W.map((ds, i) => {
        const v = meanWeight(m, ds),
          t = '<div class="n4-m"><b>Week ' + (i + 1) + "</b><span>" + daySpan(ds) + "</span></div><em>" + kgText(v) + "</em>";
        return v != null
          ? '<button class="n4-li n4-mr" data-a="lvWgGrp" data-i="' + i + '">' + t + ROW_ARROW + "</button>"
          : '<div class="n4-li n4-mr n4-wk0">' + t + '<i class="n4-rch"></i></div>';
      }).join("");
  } else {
    const T = TODAY,
      ds = r === "Y" ? keys.filter(d => d.slice(0, 4) === T.slice(0, 4)) : daysInRange("6M").filter(d => m[d] != null),
      by = {};
    ds.forEach(d => (by[d.slice(0, 7)] = by[d.slice(0, 7)] || []).push(d));
    h = Object.keys(by)
      .sort()
      .reverse()
      .map(
        k =>
          '<button class="n4-li n4-mr" data-a="lvWgGrp" data-m="' +
          k +
          '" data-r="' +
          r +
          '"><div class="n4-m"><b>' +
          monthName(k) +
          "</b><span>" +
          plural(by[k].length, "weigh-in") +
          "</span></div><em>" +
          kgText(meanWeight(m, by[k])) +
          "</em>" +
          ROW_ARROW +
          "</button>"
      )
      .join("");
  }
  return h
    ? '<h2 class="n4-sh">Weigh-ins \u00b7 ' + (r === "W" ? "Last 7 days" : LIST_TITLES[r]) + '</h2><div class="n4-list">' + h + "</div>"
    : "";
}
ACT.lvWgDay = el => {
  haptic();
  openPage({ kind: "n4weighin", wsel: el.dataset.d });
};
ACT.lvWgGrp = el => {
  haptic();
  openPage(el.dataset.m ? { kind: "n4wgrp", m: el.dataset.m, r: el.dataset.r } : { kind: "n4wgrp", wk: +el.dataset.i });
};
PAGE_VIEWS.n4wgrp = () => {
  const m = weightByDay(),
    wk = PAGE.wk != null,
    ds = wk
      ? fourWeeks()[PAGE.wk]
      : (PAGE.r === "Y" ? Object.keys(m) : daysInRange("6M")).filter(d => d.slice(0, 7) === PAGE.m && d <= TODAY),
    v = meanWeight(m, ds);
  return wrapHomePage(
    "n4scale",
    pageShell(
      spanTitle(),
      "n4-glow n4-k-scale n4-scalepg",
      '<div class="n4-hd"><span>' +
        (wk ? daySpan(ds) : "Average") +
        "</span><b>" +
        (v == null ? "--" : v.toFixed(1)) +
        "<small>kg" +
        (wk ? " average" : "") +
        '</small></b></div><h2 class="n4-sh">Weigh-ins</h2><div class="n4-list">' +
        weighInRows(m, ds) +
        '</div><div style="height:50px"></div>'
    )
  );
};
const spanTitle = () => (PAGE.wk != null ? "Week " + (PAGE.wk + 1) : MONTHS[+PAGE.m.slice(5) - 1] + " " + PAGE.m.slice(0, 4)); // the title of a page of one week or month
