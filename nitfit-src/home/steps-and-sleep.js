// The pages for Steps and Sleep (they wait for a watch or band).

function fillHealthPage(key, of, fmt, what, how) {
  const P = HOME_PAGES[key],
    R = {},
    T = TODAY,
    has = Object.keys(dayRecords).some(d => d <= T && of(d) > 0),
    mean = ds => {
      const v = ds
        .filter(d => d <= T)
        .map(of)
        .filter(x => x > 0);
      return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
    };
  [0, 1].forEach(mon => {
    const B = rangeBuckets(mon),
      sfx = mon ? "_m" : "",
      n = d => DAYS_SHORT[dateOf(d).getDay()] + " " + dateOf(d).getDate() + " " + MONTHS_SHORT[dateOf(d).getMonth()];
    const mk = (bars, bw, vl, xl, tips, ds) => {
      const mx = key === "n4sleep" ? 10 : niceMax(Math.max(1000, ...bars) * 1.12),
        v = mean(ds);
      return {
        kind: "bars",
        label: "Daily average",
        value: v ? fmt(v) : "--",
        unit: v ? undefined : "",
        fv: fmt,
        bars,
        max: mx,
        ticks: [0, mx / 2, mx],
        bw,
        vl,
        xl,
        tips,
        empty: has ? undefined : "",
      };
    };
    const mo = B.month;
    R["W" + sfx] = mk(
      B.week.map(d => (d > T ? 0 : of(d))),
      0.7,
      [...Array(8)].map((_, i) => i / 7),
      B.week.map((d, i) => ({ x: i / 7, t: DAYS_SHORT[dateOf(d).getDay()], on: d === T })),
      B.week.map(n),
      B.week
    );
    R["M" + sfx] = mk(mo.map(of), 0.66, fiveColumns(mo).vl, fiveColumns(mo).xl, mo.map(n), mo);
    const G = B.six;
    R["6M" + sfx] = Object.assign(
      mk(
        G.g.map(mean),
        0.66,
        G.vl,
        G.xl,
        G.g.map(q => "Week of " + dateOf(q[0]).getDate() + " " + MONTHS_SHORT[dateOf(q[0]).getMonth()]),
        G.g.flat()
      ),
      { xs: G.xs }
    );
    if (!mon) {
      const all = Object.keys(dayRecords),
        md = m => all.filter(d => d.slice(0, 7) === m);
      R.Y = mk(
        B.yr.map(m => mean(md(m))),
        0.62,
        [...Array(13)].map((_, i) => i / 12),
        B.yr.map((m, i) => ({ x: i / 12, t: MONTHS[i][0] })),
        B.yr.map((m, i) => MONTHS[i].slice(0, 3) + " " + m.slice(0, 4)),
        B.yr.flatMap(md)
      );
    }
  });
  P.i.ranges = R;
  P.i.below = { all: has ? "" : '<div class="n6-hw"><b>' + what + "</b><p>" + how + "</p></div>" };
}
