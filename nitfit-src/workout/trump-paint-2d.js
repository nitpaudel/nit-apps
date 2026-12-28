// The Trump card, the drawing without the graphics chip: the same moment of the same story (workout/trump-story.js), drawn with plain
// shapes and pictures that are coloured once before. Same functions as trumpGlassPainter in workout/trump-paint.js.
function trumpFlatPainter(cv, body, used, col) {
  const x = cv.getContext("2d"),
    [mw, mh] = TRUMP_MASK,
    rgb = (c, k) => "rgba(" + c.map(v => Math.round(Math.min(1, v) * 255)).join() + "," + k.toFixed(3) + ")",
    mix = (a, b, k) => a.map((v, i) => v * (1 - k) + b[i] * k),
    pics = {},
    grains = {},
    lineData = {};
  let who = null,
    masks = [],
    number = 30;

  // a part of the body, w x h dots, already in the colours of the day. lit: which of today's muscle pictures shine
  function tinted(key, side, box, w, h, lit, c, hot, dim) {
    if (pics[key]) return pics[key];
    const out = document.createElement("canvas"),
      src = lineData.x || (lineData.x = document.createElement("canvas").getContext("2d", { willReadFrequently: true })),
      calm = mix(c.c, mix(c.w, [0.86, 0.88, 0.96], 0.35), 0.7);
    src.canvas.width = out.width = w;
    src.canvas.height = out.height = h;
    const im = body.lines[side],
      kx = im.width / 600,
      ky = im.height / 1229;
    src.drawImage(im, box[0] * kx, box[1] * ky, box[2] * kx, box[3] * ky, 0, 0, w, h);
    const d = src.getImageData(0, 0, w, h),
      p = d.data;
    for (let y = 0, o = 0; y < h; y++)
      for (let i = 0; i < w; i++, o += 4) {
        const bx = ((box[0] + (box[2] * i) / w) * mw) / 600,
          by = ((box[1] + (box[3] * y) / h) * mh) / 1229,
          at = (by | 0) * mw + (bx | 0),
          inside = bx >= 0 && bx < mw && by >= 0 && by < mh;
        let m = 0;
        if (inside) lit.forEach(n => masks[n] && (m = Math.max(m, masks[n][at] / 255)));
        const l = inside ? Math.pow(Math.min(1.35, (p[o] / 255) * 1.28), 0.8) * 1.1 : 0,
          soft = (0.1 * l + 0.62 * Math.pow(l, 1.5)) * dim * (1 - m),
          s = trumpStep01(0.08, 0.58, l),
          v = trumpStep01(0.62, 1.08, l) * 0.55,
          strong = (l * 0.3 + 1.15 * Math.pow(l, 1.6)) * hot * m;
        for (let n = 0; n < 3; n++) {
          const light = calm[n] * soft + ((c.b[n] * 0.85 * (1 - s) + c.a[n] * s) * (1 - v) + v * c.w[n]) * strong;
          p[o + n] = 255 * (1 - Math.exp(-light * 1.38));
        }
        p[o + 3] = 255;
      }
    out.getContext("2d").putImageData(d, 0, 0);
    return (pics[key] = out);
  }
  const blade = i => {
    const e = who.ex[i],
      s = e.at[2];
    return tinted(
      "b" + e.id,
      e.side,
      [e.at[0] - TRUMP_HALF * s, e.at[1] - 0.7 * s, 2 * TRUMP_HALF * s, 1.4 * s],
      336,
      868,
      [i],
      col,
      2.6,
      1.7
    );
  };
  const face = (key, side, at, lit, c) =>
    tinted(key, side, [at[0] - 0.5 * at[2], at[1] - 0.7 * at[2], at[2], 1.4 * at[2]], 620, 868, lit, c, 1.9, 1.5);
  const whole = (side, lit) => tinted("w" + side + lit.map(i => who.ex[i].id), side, [0, 0, 600, 1229], 900, 1844, lit, col, 1.45, 0.62);

  // the outline of a blade, seen from the front, as points
  function outline(s) {
    const pts = [],
      corner = (cx, cy, r, from) => {
        for (let i = 0; i <= 6; i++) {
          const a = ((from + i / 6) * Math.PI) / 2;
          pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
        }
      },
      l = s.card && s.x - s.hw < -0.49 ? 0.11 : s.r,
      r = s.card && s.x + s.hw > 0.49 ? 0.11 : s.r;
    corner(s.hw - r, 0.7 - r, r, 0);
    corner(-s.hw + l, 0.7 - l, l, 1);
    corner(-s.hw + l, -0.7 + l, l, 2);
    corner(s.hw - r, -0.7 + r, r, 3);
    if (!s.gone) return pts;
    // only what is not dust yet
    const K = s.gone * 1.5 - 0.1,
      e = p => ((0.7 - p[1]) / 1.4) * 0.72 + ((p[0] + s.hw) / (2 * s.hw)) * 0.28 - K,
      out = [];
    pts.forEach((p, i) => {
      const n = pts[(i + 1) % pts.length],
        a = e(p),
        b = e(n);
      if (a > 0) out.push(p);
      // cut: where the glass ends and the dust begins there is no edge
      if (a > 0 !== b > 0) out.push([p[0] + ((n[0] - p[0]) * a) / (a - b), p[1] + ((n[1] - p[1]) * a) / (a - b), a > 0]);
    });
    return out;
  }
  // cut: the point after which the outline has a gap
  const trace = (pts, cut) => {
    const n = pts.length,
      from = cut >= 0 ? cut + 1 : 0;
    x.beginPath();
    for (let i = 0; i < n; i++) {
      const p = pts[(from + i) % n];
      x[i ? "lineTo" : "moveTo"](p[0], p[1]);
    }
    if (!(cut >= 0)) x.closePath();
  };

  function paint(S, clock) {
    const C = S.cam,
      W = cv.width,
      H = cv.height,
      see = p => trumpOnScreen(C, W, H, p),
      k = W / 390;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = "source-over";
    x.globalAlpha = 1;
    x.clearRect(0, 0, W, H);
    if (S.page < 1) {
      const gx = W / 2 + S.glow.x * H,
        gy = H * (C.cy - S.glow.y),
        g = x.createRadialGradient(gx, gy, 0, gx, gy, S.glow.r * H * 1.25);
      g.addColorStop(0, rgb(mix(col.c, col.b, 0.35), 0.3 + 0.5 * S.glow.k * 0.5));
      g.addColorStop(0.5, rgb(mix(col.c, col.b, 0.2), 0.2));
      g.addColorStop(1, rgb(col.c, 0));
      x.globalAlpha = 1 - S.page;
      x.fillStyle = "#000";
      x.fillRect(0, 0, W, H);
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
    }
    x.globalCompositeOperation = "lighter";
    if (S.lines)
      S.lines.list.forEach(l => {
        const n = 24,
          end = Math.min(1, S.lines.head);
        [
          [7 * k, 0.13],
          [1.3 * k, 0.95],
        ].forEach(([w, a]) => {
          x.beginPath();
          for (let i = 0; i <= n; i++) {
            const v = (i / n) * end;
            x[i ? "lineTo" : "moveTo"](l.x0 + l.bow * v * v, l.y0 + (l.y1 - l.y0) * v);
          }
          x.lineWidth = w;
          x.globalAlpha = a * S.lines.k;
          x.strokeStyle = rgb(mix(col.a, col.w, 0.4), 1);
          x.stroke();
        });
      });
    if (S.big) {
      const b = S.big,
        z = trumpDepth(C, b.pos),
        at = see(b.pos),
        s = (C.F * b.scale) / z / b.crop[2],
        one = (side, w, a) => {
          if (a < 0.004) return;
          const top = Math.max(...w),
            lit = w.flatMap((v, i) => (v > 0.5 * top && v > 0.4 ? [i] : [])),
            put = (im, al) => {
              if (al < 0.004) return;
              x.globalAlpha = al;
              x.drawImage(im, at[0] - b.crop[0] * s, at[1] - b.crop[1] * s, 600 * s, 1229 * s);
            };
          if (lit.length) put(whole(side, lit), a * top);
          put(whole(side, []), a * (lit.length ? 1 - top : 1));
        };
      one(b.sides[0], b.w[0], b.a * (1 - b.mix));
      one(b.sides[1], b.w[1], b.a * b.mix);
    }
    S.dust.forEach(d => d.big && dustOf(d, see, C));
    S.sheets.forEach(s => {
      if (s.a < 0.01) return;
      const c = Math.cos(s.yaw),
        n = Math.sin(s.yaw),
        c0 = s.col || col,
        put = (p, z) => see([s.pos[0] + (p[0] * c + z * n) * s.scale, s.pos[1] + p[1] * s.scale, s.pos[2] + (-p[0] * n + z * c) * s.scale]),
        pts = outline(s);
      if (pts.length > 2) {
        const toward = (s.pos[0] - C.eye[0]) * n + (s.pos[2] - C.eye[2]) * c > 0 ? -0.025 : 0.025,
          near = pts.map(p => put(p, toward)),
          far = pts.map(p => put(p, -toward)),
          left = put([-s.hw, 0], toward)[0],
          right = put([s.hw, 0], toward)[0],
          light = Math.min(1, 0.5 * s.edge),
          cut = pts.findIndex(p => p[2]);
        x.globalCompositeOperation = "source-over";
        x.globalAlpha = s.a;
        trace(near);
        x.fillStyle = "rgba(0,0,0," + (s.dark * 0.92).toFixed(3) + ")";
        x.fill();
        x.globalCompositeOperation = "lighter";
        trace(far, cut);
        x.lineWidth = 0.8 * k * s.scale;
        x.strokeStyle = rgb(mix(c0.b, c0.a, 0.45), 0.42 * light);
        x.stroke();
        // the picture in the glass, in narrow strips so it turns in depth
        const im = s.col
            ? face("u" + s.i0, s.side, s.crop, [s.i0], c0)
            : s.card
              ? face(
                  "c" + s.w.map(v => (v > 0.5 ? 1 : 0)).join(""),
                  s.side,
                  s.crop,
                  s.w.flatMap((v, i) => (v > 0.5 ? [i] : [])),
                  c0
                )
              : blade(s.i0),
          wide = Math.abs(right - left);
        if (s.dim > 0 && wide > 1.5 * k) {
          x.save();
          trace(near);
          x.clip();
          const strips = Math.max(1, Math.min(28, Math.ceil(wide / (9 * k)))),
            half = s.card || s.col ? 0.5 : TRUMP_HALF;
          x.globalAlpha = s.a * Math.min(1, 0.35 + 0.33 * s.dim);
          for (let i = 0; i < strips; i++) {
            const u0 = -s.hw + (2 * s.hw * i) / strips,
              u1 = u0 + (2 * s.hw) / strips,
              a = put([u0, 0.7], toward),
              b = put([u1, 0.7], toward),
              e = put([(u0 + u1) / 2, -0.7], toward),
              m = put([(u0 + u1) / 2, 0.7], toward),
              f0 = ((s.x + u0 * s.mag + s.turn + half) / (2 * half)) * im.width,
              f1 = ((s.x + u1 * s.mag + s.turn + half) / (2 * half)) * im.width,
              x0 = Math.min(a[0], b[0]),
              sx = Math.max(0, Math.min(f0, f1)),
              sw = Math.min(im.width - sx, Math.abs(f1 - f0));
            if (sw > 0.2) x.drawImage(im, sx, 0, sw, im.height, x0, m[1], Math.abs(b[0] - a[0]) + 0.6, e[1] - m[1]);
          }
          x.restore();
        }
        trace(near);
        x.globalAlpha = s.a;
        x.fillStyle = rgb(c0.b, 0.035 + 0.3 * s.flash);
        x.fill();
        trace(near, cut);
        x.lineWidth = 3.4 * k * s.scale;
        x.strokeStyle = rgb(mix(c0.b, c0.a, 0.5), 0.2 * light);
        x.stroke();
        x.lineWidth = 1.05 * k * Math.max(0.4, s.scale);
        const tall = x.createLinearGradient(0, Math.min(...near.map(p => p[1])), 0, Math.max(...near.map(p => p[1]))),
          edge = mix(c0.a, c0.w, 0.5);
        tall.addColorStop(0, rgb(edge, light));
        tall.addColorStop(0.55, rgb(edge, 0.45 * light));
        tall.addColorStop(1, rgb(edge, 0.85 * light));
        x.strokeStyle = tall;
        x.stroke();
      }
      const d = S.dust.find(d => !d.big && d.i === s.i0);
      if (d) dustOf(d, see, C);
    });
    if (S.mark > 0.01) {
      const m = S.markScale,
        a = see([S.markAt[0] - 0.42 * m, S.markAt[1] + 0.604 * m, S.markAt[2]]),
        b = see([S.markAt[0] + 0.42 * m, S.markAt[1] - 0.604 * m, S.markAt[2]]),
        size = ((b[1] - a[1]) / 1.208) * 0.068;
      x.globalAlpha = S.mark * 0.85;
      x.fillStyle = "#fff";
      x.font = "500 " + size.toFixed(1) + "px -apple-system, 'SF Pro Text', Inter, system-ui, sans-serif";
      x.textBaseline = "middle";
      x.textAlign = "left";
      x.fillText(number, a[0], a[1]);
      x.save();
      x.translate(b[0], b[1]);
      x.rotate(Math.PI);
      x.fillText(number, 0, 0);
      x.restore();
    }
    if (S.border > 0.01)
      [
        [22, 0.1],
        [9, 0.22],
        [2, 1],
      ].forEach(([w, a]) => {
        x.globalAlpha = Math.min(1, a * S.border);
        x.lineWidth = w * k;
        x.strokeStyle = rgb(mix(col.b, col.a, 0.6), 1);
        x.beginPath();
        const r = 46 * k;
        x.moveTo(r, 0);
        x.arcTo(W, 0, W, H, r);
        x.arcTo(W, H, 0, H, r);
        x.arcTo(0, H, 0, 0, r);
        x.arcTo(0, 0, W, 0, r);
        x.closePath();
        x.stroke();
      });
  }
  function dustOf(d, see, C) {
    const e = d.used || who.ex[d.i],
      key = d.used ? "used" + d.i : e.id + (d.big ? " big" : ""),
      g = (grains[key] =
        grains[key] || trumpGrains(body.small[e.side], masks[d.i], e.at, d.i, d.used ? 3600 : 2200, d.big ? 0.6 : d.used ? 0.5 : 0)),
      c = Math.cos(d.yaw),
      n = Math.sin(d.yaw),
      dot = (cv.width / 390) * 0.95,
      now = d.gone * 1.5 - 0.18,
      c0 = d.col || col;
    x.globalCompositeOperation = "lighter";
    x.fillStyle = rgb(mix(c0.a, c0.w, 0.35), 1);
    for (let o = 0; o < g.length; o += 8) {
      const u = (now - g[o + 2]) / 0.62;
      if (u <= 0 || u >= 1) continue;
      const s = Math.pow(u, 1.1),
        v = g[o + 4],
        r2 = g[o + 5],
        r3 = g[o + 6],
        a = Math.pow(1 - u, 1.4) * (0.2 + 0.9 * r3 * r3) * d.a * Math.min(1, u * 25);
      if (a < 0.03) continue;
      const px = (g[o] + d.wind[0] * s * (0.35 + 0.9 * v) + Math.sin(g[o + 1] * 7 + u * 5 + v * 2.2) * 0.075 * s) * d.scale,
        py = (g[o + 1] + d.wind[1] * s * (0.3 + 0.9 * r2) + Math.cos(g[o] * 8 + u * 4 + v * 2) * 0.075 * s) * d.scale,
        pz = d.wind[2] * s * (r3 * 1.3 - 0.3) * d.scale,
        p = see([d.pos[0] + px * c + pz * n, d.pos[1] + py, d.pos[2] - px * n + pz * c]);
      x.globalAlpha = Math.min(1, a);
      x.fillRect(p[0], p[1], dot * (0.7 + r3 * 0.7), dot * (0.7 + r3 * 0.7));
    }
  }
  paint.soon = [];
  return {
    canvas: cv,
    paint: (S, clock) => {
      // the big pictures are coloured while he still picks, one each frame
      const job = paint.soon.shift();
      if (job) job();
      paint(S, clock);
    },
    cast: (c, minutes) => {
      number = minutes;
      const key = c.ex.map(e => e.id).join();
      who = c;
      if (paint.key !== key) {
        masks = trumpMasks(body, c, used);
        Object.keys(pics).forEach(k => k[0] === "u" || delete pics[k]);
      }
      paint.key = key;
      const all = c.ex.map((e, i) => i).filter(i => c.ex[i].side === c.side),
        stay = all.filter(i => c.ex[i].n),
        card = lit => face("c" + c.ex.map((e, i) => (lit.includes(i) ? 1 : 0)).join(""), c.side, c.base, lit, col);
      paint.soon = [() => card(all), () => card(stay), () => whole(c.side, stay), () => whole(0, []), () => whole(1, [])].concat(
        c.ex.flatMap((e, i) => [() => blade(i), () => whole(e.side, [i])])
      );
    },
    size: (w, h) => {
      const k = Math.min(1, 620 / w);
      cv.width = Math.round(w * k);
      cv.height = Math.round(h * k);
    },
    end: () => (cv.width = cv.height = 1),
  };
}
