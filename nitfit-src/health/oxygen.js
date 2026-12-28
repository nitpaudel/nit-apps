// Blood oxygen: his lungs, as a tree of thin lines with a hundred ends. Out of a hundred ends as many are lit as the number says: at 97 three
// stay dark. Under them the night as a line that dives when the number drops. Longer times: the average of the nights, and the lowest dives.

const oxOf = r => r.night.ox;
const oxLowOf = r => (r.night.oxLow != null ? r.night.oxLow : null);
const OX_TOP = "#b9fbff",
  OX_AIR = "#3fd6ff",
  OX_DEEP = "#2f6bff";

// ---------- The lungs ----------
// Worked out once, in a box of 300 by 236. Fifty ends are spread in each lung, then the lines grow back from them to the windpipe: every
// group of ends is parted in two, again and again. Gives { shape: the edge of both, lines: [{ d, thick, until: how many dark ends it stays lit for }] }
let lungTree = null;
function lungs() {
  if (lungTree) return lungTree;
  const R = seededRandom(11),
    LINES = [],
    // the edge of the lung on the left of the picture: the top is narrow, the foot wide
    edge = [
      [118, 22],
      [96, 24],
      [72, 48],
      [50, 88],
      [34, 136],
      [26, 186],
      [30, 222],
      [52, 222],
      [84, 206],
      [112, 200],
      [126, 188],
      [129, 150],
      [130, 104],
      [131, 60],
      [128, 32],
    ],
    inside = (x, y, E) => {
      let q = false;
      for (let i = 0, j = E.length - 1; i < E.length; j = i++)
        if (E[i][1] > y !== E[j][1] > y && x < ((E[j][0] - E[i][0]) * (y - E[i][1])) / (E[j][1] - E[i][1]) + E[i][0]) q = !q;
      return q;
    };
  let ends = 0,
    SHAPE = "";
  [1, -1].forEach(side => {
    // the other lung is a little smaller: the heart needs room there
    const E = edge.map(p => [p[0] + (side < 0 && p[1] > 110 && p[0] > 100 ? -11 : 0), p[1]]),
      P = [];
    while (P.length < 50) {
      let best = null,
        far = -1;
      for (let k = 0; k < 60; k++) {
        const x = 26 + R() * 106,
          y = 22 + R() * 200;
        if (!inside(x, y, E)) continue;
        let q = 1e9;
        for (const p of P) q = Math.min(q, (p[0] - x) * (p[0] - x) + (p[1] - y) * (p[1] - y));
        if (q > far) {
          far = q;
          best = [x, y];
        }
      }
      P.push(best);
    }
    const X = x => (side > 0 ? x : 300 - x),
      M = [meanOf(E.map(p => p[0])), meanOf(E.map(p => p[1]))];
    aroundPoints(
      E.map(p => [X(M[0] + (p[0] - M[0]) * 1.13), M[1] + (p[1] - M[1]) * 1.07]),
      (c, V) => (SHAPE += c + V.map(twoDigits).join(" "))
    );
    SHAPE += "Z";
    const T = P.map((p, i) => ({ x: p[0], y: p[1], i: ends + i }));
    ends += 50;
    // from (x, y), where the line comes in with the direction dx, dy
    const grow = (L, x, y, dx, dy, deep) => {
      if (L.length === 1) {
        // an end: the line opens into three short twigs
        const p = L[0],
          a = Math.atan2(p.y - y, p.x - x),
          far = Math.hypot(p.x - x, p.y - y),
          l = between(far * 0.5, 4, 8.5);
        let q = bow(x, y, dx, dy, p.x, p.y);
        [-0.75, 0.1, 0.8].forEach((t, j) => {
          const f = 0.62 + j * 0.16, // along the line
            sx = x + (p.x - x) * f,
            sy = y + (p.y - y) * f,
            b = a + t + (R() - 0.5) * 0.3;
          q +=
            "M" +
            [X(j === 1 ? p.x : sx), j === 1 ? p.y : sy].map(twoDigits).join(" ") +
            "l" +
            [side * Math.cos(b) * l, Math.sin(b) * l].map(twoDigits).join(" ");
        });
        LINES.push([q, [p.i], 0.9]);
        return;
      }
      // part them across their longest side
      const mx = meanOf(L.map(p => p.x)),
        my = meanOf(L.map(p => p.y));
      let a = 0,
        b = 0,
        c = 0;
      L.forEach(p => {
        a += (p.x - mx) * (p.x - mx);
        b += (p.y - my) * (p.y - my);
        c += (p.x - mx) * (p.y - my);
      });
      const t = Math.atan2(2 * c, a - b) / 2,
        S = L.slice().sort((p, q) => (p.x - q.x) * Math.cos(t) + (p.y - q.y) * Math.sin(t)),
        half = Math.round(S.length / 2);
      [S.slice(0, half), S.slice(half)].forEach(G => {
        if (G.length === 1) return grow(G, x, y, dx, dy, deep + 1);
        const gx = meanOf(G.map(p => p.x)),
          gy = meanOf(G.map(p => p.y)),
          k = G.length > 12 ? 0.62 : 0.56,
          nx = x + (gx - x) * k,
          ny = y + (gy - y) * k,
          len = Math.hypot(nx - x, ny - y) || 1;
        LINES.push([bow(x, y, dx, dy, nx, ny), G.map(p => p.i), 0.9 + Math.pow(G.length, 0.55) * 0.34]);
        grow(G, nx, ny, (nx - x) / len, (ny - y) / len, deep + 1);
      });
    };
    // a line that leaves in the direction it came and bends to where it goes
    const bow = (x, y, dx, dy, tx, ty) => {
      const l = Math.hypot(tx - x, ty - y) * 0.42;
      return "M" + [X(x), y].map(twoDigits).join(" ") + "Q" + [X(x + dx * l), y + dy * l, X(tx), ty].map(twoDigits).join(" ");
    };
    LINES.push(["M" + X(150) + " 52Q" + X(149) + " 72 " + X(122) + " 88", T.map(p => p.i), 3.8]);
    grow(T, 122, 88, -0.83, 0.5, 0);
  });
  LINES.push(["M150 6V52", [...Array(100).keys()], 4.4]);
  // the order in which the ends go dark: far apart from each other
  const O = [...Array(100).keys()],
    dark = O.map(i => [i, (i * 37) % 100]).sort((a, b) => a[1] - b[1]);
  const place = {};
  dark.forEach((x, k) => (place[x[0]] = k));
  return (lungTree = { shape: SHAPE, lines: LINES.map(l => ({ d: l[0], thick: l[2], until: Math.max(...l[1].map(i => place[i])) })) });
}
// lit: how many of the hundred ends. A line is lit while one of the ends it feeds is
function lungLines(lit) {
  const dark = 100 - lit,
    by = {};
  lungs().lines.forEach(l => {
    const on = between(l.until + 1 - dark, 0, 1),
      k = l.thick.toFixed(1) + "|" + (on > 0.98 ? 1 : on.toFixed(1));
    (by[k] = by[k] || []).push(l.d);
  });
  return Object.keys(by)
    .map(k => {
      const [t, on] = k.split("|");
      return (
        '<path d="' +
        by[k].join("") +
        '" stroke-width="' +
        t +
        '"' +
        (+on === 1
          ? ""
          : ' style="stroke:rgba(120,170,220,.22)"/><path d="' + by[k].join("") + '" stroke-width="' + t + '" opacity="' + on + '"') +
        "/>"
      );
    })
    .join("");
}
const lungPicture = (lit, w, h, key) =>
  '<svg class="h-g h-lungs" width="' +
  w +
  '" height="' +
  h +
  '" viewBox="16 -4 268 232" aria-hidden="true"><defs>' +
  upDownColour(key, 232, [
    [0, OX_TOP],
    [90, OX_AIR],
    [225, OX_DEEP],
  ]) +
  '<radialGradient id="' +
  key +
  'g" gradientUnits="userSpaceOnUse" cx="150" cy="130" r="150"><stop offset="0" stop-color="' +
  OX_AIR +
  '" stop-opacity=".16"/><stop offset=".6" stop-color="' +
  OX_DEEP +
  '" stop-opacity=".07"/><stop offset="1" stop-color="' +
  OX_DEEP +
  '" stop-opacity="0"/></radialGradient></defs><circle cx="150" cy="130" r="150" fill="url(#' +
  key +
  'g)"/><path d="' +
  lungs().shape +
  '" fill="url(#' +
  key +
  ')" fill-opacity=".07" stroke="url(#' +
  key +
  ')" stroke-opacity=".2" stroke-width=".8"/><g class="h-air" fill="none" stroke="url(#' +
  key +
  ')" stroke-linecap="round">' +
  lungLines(lit) +
  "</g></svg>";
const oxCard = d => {
  const v = bandValue(d, oxOf);
  if (v == null) return "";
  return healthCard(
    "ox",
    "Blood oxygen",
    Math.round(v),
    "%",
    '<div class="h-right">' + lungPicture(Math.round(v), 159, 138, "hoc") + "</div>"
  );
};

// ---------- The page ----------
const oxStops = (y, b) => [
  [y(b), OX_TOP],
  [y(95), OX_AIR],
  [y(90), OX_DEEP],
];
const oxShow = v => (Math.round(v * 10) / 10).toFixed(1) + smallUnit("%");
addHealthPage("ox", {
  title: "Blood oxygen",
  day(d) {
    const n = bandDay(d).night,
      v = bandValue(d, oxOf),
      C = n.curves && n.curves.ox,
      w = pageGraphWidth(),
      size = Math.min(w, 320),
      h = 110;
    let night = "";
    if (C) {
      // the lowest of every short while, so no dive is lost
      const k = 48,
        V = [...Array(k)].map((_, i) =>
          Math.min(
            ...C.slice(Math.floor((i * C.length) / k), Math.max(Math.floor((i * C.length) / k) + 1, Math.floor(((i + 1) * C.length) / k)))
          )
        ),
        a = Math.min(89.4, ...V.map(q => q - 0.6)),
        y = q => 4 + ((100 - q) / (100 - a)) * (h - 4),
        P = V.map((q, i) => [(i / (k - 1)) * (w - 34), y(q)]);
      night =
        '<div class="h-night h-short">' +
        graphSvg(
          w - 34,
          h,
          "<defs>" +
            upDownColour("hoxl", h, oxStops(y, 98)) +
            lightUnder("hoxf", h, oxStops(y, 98), y(98), 0.3) +
            "</defs>" +
            hairlines(w - 34, h, [], [100, 95, 90].map(y)) +
            '<path d="' +
            areaUnder(P, h) +
            '" fill="url(#hoxf)"/>' +
            strokePath(smoothLine(P), "url(#hoxl)")
        ) +
        '<div class="h-side">' +
        [100, 95, 90].map(q => '<span style="top:' + twoDigits(y(q)) + 'px">' + q + "%</span>").join("") +
        '</div><i class="h-cur h-own"></i></div><div class="h-short">' +
        nightWords(n) +
        "</div>";
      const part = (w - 34) / w;
      healthGlides.oxD = {
        xs: V.map((_, i) => (i / (k - 1)) * part),
        head: i => headOf(hourClock(n.bed + (i / (k - 1)) * (n.inBed / 60)).join(" "), V[i], "%"),
        live(i, box) {
          runTo(box, i == null ? Math.round(v) : V[i], Math.round(v), q => ($(".h-air", box).innerHTML = lungLines(q)));
        },
      };
    }
    const picture = '<div class="h-mid-box">' + lungPicture(Math.round(v), size, size * 0.866, "hop") + "</div>";
    return {
      label: "Last night",
      value: String(Math.round(v)),
      unit: "%",
      side: C && ["Lowest", Math.min(...C) + smallUnit("%")],
      html: '<div class="h-plot h-whole h-close">' + (night ? glideBox("oxD", picture + night) : picture) + "</div>",
      below: '<p class="h-say">How much oxygen your blood carried. Each of the 100 branch ends is one percent.</p>',
    };
  },
  range(r) {
    return measureRange("ox", r, {
      of: oxOf,
      show: oxShow,
      markText: v => v + "%",
      from: () => 88.6,
      to: () => 100,
      months: "Y",
      edge: r !== "W",
      beside: ds => {
        const L = ds.map(d => bandValue(d, oxLowOf)).filter(v => v != null);
        return L.length ? ["Lowest", Math.min(...L) + smallUnit("%")] : null;
      },
      // two lines: the average, and how low it went. Between them hang thin threads of light
      draw(P, F) {
        const up = P.map(p => [p.x, p.y]),
          low = P.map(p => {
            const L = p.ds.map(d => bandValue(d, oxLowOf)).filter(v => v != null);
            return [p.x, F.y(L.length ? meanOf(L) : p.v)];
          }),
          A = manyPoints(up),
          B = manyPoints(low),
          K = F.key;
        return (
          "<defs>" +
          upDownColour(K, F.h, oxStops(F.y, 98)) +
          "</defs>" +
          '<path d="' +
          A.map((p, i) => (i % 2 ? "" : "M" + twoDigits(p[0]) + " " + twoDigits(p[1]) + "V" + twoDigits(B[i][1]))).join("") +
          '" stroke="url(#' +
          K +
          ')" stroke-width="1" opacity=".34"/>' +
          strokePath(linePath(B), "url(#" + K + ")", 'style="stroke-width:1.5"') +
          strokePath(linePath(A), "url(#" + K + ")")
        );
      },
    });
  },
});
