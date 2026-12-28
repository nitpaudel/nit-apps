// The Trump card, the drawing: puts one moment of the story (workout/trump-story.js) on a canvas with the graphics chip.
// If the chip is not there, workout/trump-paint-2d.js draws the same moment.

const trumpHex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
// the light, middle and dark colour of a day and its white. on: an element that has the colours of that day
function trumpColours(on) {
  const c = getComputedStyle(on),
    [a, b, d] = ["--trump-a", "--trump-b", "--trump-c"].map(k => trumpHex(c.getPropertyValue(k).trim()));
  return { a, b, c: d, w: a.map(v => 0.42 + 0.58 * v) };
}

// The pictures: the body as fine lines, front and back, and the shape of every muscle that is trained today
const trumpPictures = {};
const trumpPicture = src =>
  (trumpPictures[src] =
    trumpPictures[src] ||
    new Promise(done => {
      const im = new Image();
      im.crossOrigin = "anonymous"; // the dots of the picture are read, so it must be allowed also on a test address
      im.onload = () =>
        im.decode
          ? im.decode().then(
              () => done(im),
              () => done(im)
            )
          : done(im);
      im.onerror = () => {
        delete trumpPictures[src];
        done(null);
      };
      im.src = src;
    }));
const TRUMP_MASK = [300, 614];
// lines: the body in fine lines, front and back. muscle: the shape of every muscle that is needed, 300 x 614
async function loadTrumpBody(cast, used) {
  const [w, h] = TRUMP_MASK,
    name = ["front", "back"],
    lines = await Promise.all(name.map(v => trumpPicture("pictures/body/lines-" + v + ".webp"))),
    muscle = {},
    cv = document.createElement("canvas");
  if (!lines[0] || !lines[1]) throw new Error("no body");
  cv.width = w;
  cv.height = h;
  const x = cv.getContext("2d", { willReadFrequently: true });
  for (const e of cast.ex.concat(used))
    for (const [m] of e.m) {
      if (muscle[e.side + m]) continue;
      const im = await trumpPicture(bodyMaskSrc(name[e.side], m));
      if (!im) continue;
      x.clearRect(0, 0, w, h);
      x.drawImage(im, 0, 0, w, h);
      const d = x.getImageData(0, 0, w, h).data,
        out = (muscle[e.side + m] = new Uint8Array(w * h));
      for (let i = 0; i < out.length; i++) out[i] = d[i * 4 + 3];
    }
  return { lines, muscle, small: trumpSmallLines(lines) };
}
// For each exercise how strongly every place of the body is lit. The chip takes twelve: ten for today, two for the cards he has used
function trumpMasks(body, cast, used) {
  const all = cast.ex.slice(0, 10);
  used.forEach(u => (all[u.k] = u));
  return Array.from(all, e => {
    if (!e) return null;
    const out = new Uint8Array(TRUMP_MASK[0] * TRUMP_MASK[1]);
    e.m.forEach(([m, k]) => {
      const a = body.muscle[e.side + m];
      if (a) for (let i = 0; i < out.length; i++) if (a[i]) out[i] = 255 - ((255 - out[i]) * (255 - a[i] * k)) / 255;
    });
    return out;
  });
}
// a small copy of the lines, to know where the grains of dust begin
function trumpSmallLines(lines) {
  const w = 600,
    h = 1229,
    cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const x = cv.getContext("2d", { willReadFrequently: true });
  return lines.map(im => {
    x.drawImage(im, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data,
      out = new Uint8Array(w * h);
    for (let i = 0; i < out.length; i++) out[i] = d[i * 4];
    return out;
  });
}
// always the same grains for the same exercise
function trumpRandom(seed) {
  let a = seed * 7919 + 17;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// The dust of one exercise is made of its own lines: most grains start on the muscle. at: which part of the body, seed: a number of its own
// half: 0 a blade, .6 the big body behind the glass (only the muscle), .5 a whole used card
function trumpGrains(lines, mask, at, seed, count, half) {
  const big = half === 0.6,
    rnd = trumpRandom(seed + (big ? 50 : 1)),
    hw = half || TRUMP_HALF,
    hh = big ? 0.95 : 0.7,
    out = new Float32Array(count * 8),
    [mw] = TRUMP_MASK;
  let n = 0,
    tries = count * 60;
  while (n < count && tries-- > 0) {
    const x = (rnd() * 2 - 1) * hw,
      y = (rnd() * 2 - 1) * hh,
      bx = (at[0] + x * at[2]) | 0,
      by = (at[1] - y * at[2]) | 0,
      inside = bx >= 0 && bx < 600 && by >= 0 && by < 1229,
      l = inside ? lines[by * 600 + bx] / 200 : 0,
      m = inside && mask ? mask[(by >> 1) * mw + (bx >> 1)] / 255 : 0,
      rim = Math.max(0, 1 - Math.min(hw - Math.abs(x), hh - Math.abs(y)) / 0.008),
      much = big ? l * m : l * m * 1.3 + l * 0.12 + rim * 0.3 + 0.045;
    if (rnd() > much) continue;
    const o = n++ * 8;
    out[o] = x + (rnd() - 0.5) / 600;
    out[o + 1] = y + (rnd() - 0.5) / 600;
    out[o + 2] = ((hh - y) / (2 * hh)) * 0.72 + ((x + hw) / (2 * hw)) * 0.28 + rnd() * 0.09;
    out[o + 3] = big ? 0.9 : Math.min(1.1, much * 1.2 + 0.1);
    out[o + 4] = rnd();
    out[o + 5] = rnd();
    out[o + 6] = rnd();
    out[o + 7] = (0.0006 + rnd() * 0.0009) * (rnd() > 0.96 ? 1.9 : 1) * (big ? 1.2 : 1);
  }
  return out.subarray(0, n * 8);
}
// the "30" in two corners of the card, like on a playing card
function trumpMarkPicture(minutes) {
  const cv = document.createElement("canvas"),
    x = cv.getContext("2d");
  cv.width = 500;
  cv.height = 700;
  x.fillStyle = "#000";
  x.fillRect(0, 0, 500, 700);
  x.fillStyle = "#fff";
  x.font = "500 34px -apple-system, 'SF Pro Text', Inter, system-ui, sans-serif";
  x.textBaseline = "middle";
  x.fillText(minutes, 37, 48);
  x.translate(500, 700);
  x.rotate(Math.PI);
  x.fillText(minutes, 37, 48);
  return cv;
}

// Makes a painter: cast(cast, minutes) says who is in the story and the number on the card, size(w, h) sets the dots,
// paint(scene, clock) draws, end() gives the memory back
function trumpGlassPainter(cv, body, used, col) {
  const gl = cv.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;
  const P = {};
  for (const name of Object.keys(TRUMP_GL)) {
    const p = gl.createProgram();
    TRUMP_GL[name].forEach((text, i) => {
      const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER);
      gl.shaderSource(s, text);
      gl.compileShader(s);
      gl.attachShader(p, s);
    });
    gl.bindAttribLocation(p, 0, name === "dust" ? "p0" : "a");
    gl.bindAttribLocation(p, 1, name === "dust" ? "p1" : "s");
    gl.linkProgram(p);
    P[name] = { p, u: {} };
  }
  for (const name of Object.keys(P)) if (!gl.getProgramParameter(P[name].p, gl.LINK_STATUS)) return null;
  let now = null;
  const use = name => {
      now = P[name];
      gl.useProgram(now.p);
    },
    at = k => (k in now.u ? now.u[k] : (now.u[k] = gl.getUniformLocation(now.p, k))),
    f1 = (k, v) => gl.uniform1f(at(k), v),
    f2 = (k, a, b) => gl.uniform2f(at(k), a, b),
    v3 = (k, v) => gl.uniform3f(at(k), v[0], v[1], v[2]),
    w3 = (k, w) => [0, 1, 2].forEach(n => gl.uniform4f(at(k + n), w[n * 4] || 0, w[n * 4 + 1] || 0, w[n * 4 + 2] || 0, w[n * 4 + 3] || 0));

  // the pictures go to the chip once
  const texture = (unit, wrap, set, small) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    set();
    if (small) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, small ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return t;
  };
  body.lines.forEach((im, i) =>
    texture(i, gl.CLAMP_TO_EDGE, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, im), true)
  );
  // which muscle each exercise lights: four exercises share one picture
  const [mw, mh] = TRUMP_MASK,
    maskTex = [];
  const setMasks = masks => {
    for (let n = 0; n < 3; n++) {
      const d = new Uint8Array(mw * mh * 4);
      for (let c = 0; c < 4; c++) {
        const m = masks[n * 4 + c];
        if (m) for (let i = 0; i < m.length; i++) d[i * 4 + c] = m[i];
      }
      if (maskTex[n]) gl.deleteTexture(maskTex[n]);
      maskTex[n] = texture(2 + n, gl.CLAMP_TO_EDGE, () =>
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, mw, mh, 0, gl.RGBA, gl.UNSIGNED_BYTE, d)
      );
    }
  };
  texture(5, gl.REPEAT, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, trumpClouds()));
  let markTex = null;
  const mark = minutes => {
    if (markTex) gl.deleteTexture(markTex);
    markTex = texture(
      6,
      gl.CLAMP_TO_EDGE,
      () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, trumpMarkPicture(minutes)),
      true
    );
  };

  const buffer = (data, parts, how) => {
    const v = gl.createVertexArray(),
      b = gl.createBuffer(),
      all = parts.reduce((a, n) => a + n, 0);
    gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, how || gl.STATIC_DRAW);
    parts.reduce((o, n, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, all * 4, o * 4);
      return o + n;
    }, 0);
    return { v, b, n: data.length / all };
  };
  let who = null,
    masks = [];
  const quad = buffer(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), [2]),
    grains = {},
    // the same exercise keeps its dust when he picks another time
    grainsOf = d => {
      const e = d.used || who.ex[d.i],
        k = d.used ? "used" + d.i : e.id + (d.big ? " big" : "");
      return (grains[k] =
        grains[k] ||
        buffer(
          trumpGrains(body.small[e.side], masks[d.i], e.at, d.i, d.big ? 7000 : d.used ? 12000 : 9000, d.big ? 0.6 : d.used ? 0.5 : 0),
          [4, 4]
        ));
    },
    rnd = trumpRandom(5),
    airData = new Float32Array(120 * 8);
  for (let i = 0; i < 120; i++)
    airData.set([rnd() * 3 - 1.5, rnd() * 3.2 - 1.6, rnd() * 4 - 1.3, Math.pow(rnd(), 3) * 0.9, rnd(), rnd(), rnd(), 0.0011], i * 8);
  const air = buffer(airData, [4, 4]),
    lines = buffer(new Float32Array(12 * 2 * 61 * 6 * 4), [2, 2], gl.DYNAMIC_DRAW);
  let soon = [];
  const cast = (c, minutes) => {
    who = c;
    const key = c.ex.map(e => e.id).join();
    if (cast.key !== key) setMasks((masks = trumpMasks(body, c, used)));
    cast.key = key;
    mark(minutes);
    // the grains are worked out while he still picks, one exercise a frame, so the first dust does not wait
    soon = c.ex.flatMap((e, i) =>
      e.n
        ? []
        : [
            { i, big: 0 },
            { i, big: 1 },
          ]
    );
  };
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const turned = yaw => {
    const c = Math.cos(yaw),
      s = Math.sin(yaw);
    return [c, 0, -s, 0, 1, 0, s, 0, c];
  };
  const eye = c => {
    v3("uEye", c.eye);
    gl.uniformMatrix3fv(at("uM"), false, [...c.r, -c.u[0], -c.u[1], -c.u[2], ...c.f]);
    f1("uF", c.F);
    f1("uCy", c.cy);
    f2("uR", cv.width, cv.height);
  };
  const colours = c => {
    v3("uA", c.a);
    v3("uB", c.b);
    v3("uC", c.c);
    v3("uW", c.w);
  };
  const pictures = () =>
    ["uL0", "uL1", "uM0", "uM1", "uM2", "uN", "uT"].forEach((k, i) => {
      if (at(k)) gl.uniform1i(at(k), i);
    });
  const strip = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

  function paint(S, clock) {
    if (soon.length) grainsOf(soon.shift());
    const C = S.cam,
      W = cv.width,
      K = W / 886,
      soft = z => Math.abs(1 / C.focus - 1 / Math.max(z, 0.08)) * C.ap * C.F;
    gl.viewport(0, 0, W, cv.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindVertexArray(quad.v);
    if (S.page < 1) {
      use("room");
      colours(col);
      f2("uR", W, cv.height);
      f1("uCy", C.cy);
      f1("uPage", S.page);
      gl.uniform4f(at("uGl"), S.glow.x, S.glow.y, S.glow.r, S.glow.k);
      strip();
    }
    if (S.lines) paintLines(S.lines, K);
    if (S.big) {
      const b = S.big;
      gl.bindVertexArray(quad.v);
      use("big");
      eye(C);
      colours(col);
      pictures();
      v3("uPos", b.pos);
      f1("uScale", b.scale);
      v3("uCrop", b.crop);
      // the same side of the body before and after: one look at it is enough
      const same = b.sides[0] === b.sides[1],
        w = same ? trumpMix(b.w[0], b.w[1], b.mix) : b.w[0];
      w3("uW", w);
      w3("uV", b.w[1]);
      f1("uBk0", b.sides[0]);
      f1("uBk1", b.sides[1]);
      f1("uMix", same ? 0 : b.mix);
      f1("uAl", b.a);
      f1("uSoft", 1.6 * K);
      strip();
    }
    const dustOf = (d, base) => {
      const g = base || grainsOf(d);
      gl.bindVertexArray(g.v);
      use("dust");
      eye(C);
      colours(d.col || col);
      v3("uPos", d.pos);
      gl.uniformMatrix3fv(at("uRm"), false, turned(d.yaw));
      f1("uScale", d.scale);
      f1("uGone", d.gone);
      f1("uFo", C.focus);
      f1("uAp", C.ap);
      f1("uAmp", d.a);
      f1("uAir", base ? 1 : 0);
      f1("uTime", clock);
      f1("uK", K);
      v3("uWind", d.wind);
      gl.drawArrays(gl.POINTS, 0, g.n);
    };
    S.dust.forEach(d => d.big && dustOf(d));
    S.sheets.forEach(q => {
      if (q.a < 0.004) return;
      gl.bindVertexArray(quad.v);
      use("glass");
      eye(C);
      colours(q.col || col);
      pictures();
      const R = turned(q.yaw),
        v = trumpSub(q.pos, C.eye),
        toward = v[0] * R[6] + v[2] * R[8],
        lx = v[0] * R[0] + v[2] * R[2];
      v3("uPos", q.pos);
      gl.uniformMatrix3fv(at("uRm"), false, R);
      f1("uHw", q.hw);
      f1("uHh", 0.7);
      f1("uRad", q.r);
      f1("uTh", 0.05);
      f1("uScale", q.scale);
      f1("uSg", toward > 0 ? 1 : -1);
      f1("uSoft", soft(trumpDepth(C, q.pos)));
      f1("uX", q.x);
      f1("uCard", q.card);
      f1("uSeed", q.seed);
      f1("uLit", q.lit);
      f1("uHot", q.hot);
      f1("uDim", q.dim);
      f1("uEdge", q.edge);
      f1("uDark", q.dark);
      f1("uAl", q.a);
      f1("uGone", q.gone);
      f1("uLa", 2.1 + 0.25 * Math.sin(clock * 0.7));
      f1("uFlash", q.flash);
      f1("uMag", q.mag);
      f1("uTurn", q.turn);
      f1("uYaw", R[6]);
      f1("uBack", q.side);
      f1("uMark", 0);
      v3("uCrop", q.crop);
      w3("uW", q.w);
      // first the narrow side that looks at him, then the face
      f1("uEx", 0);
      f1("uSide", lx > 0 ? -1 : 1);
      strip();
      f1("uEx", 0.004);
      f1("uSide", 0);
      strip();
      const d = S.dust.find(d => !d.big && d.i === q.i0);
      if (d) dustOf(d);
    });
    if (S.mark > 0.004 && markTex) {
      gl.bindVertexArray(quad.v);
      use("mark");
      eye(C);
      gl.uniform1i(at("uT"), 6);
      v3("uPos", S.markAt);
      f1("uScale", S.markScale);
      f1("uAl", S.mark);
      strip();
    }
    if (S.page < 1) dustOf({ pos: [0, 0, 0], yaw: 0, scale: 1, gone: 0, a: 0.5 * (1 - S.page), wind: [0, 0, 0] }, air);
    if (S.border > 0.004) {
      gl.bindVertexArray(quad.v);
      use("border");
      colours(col);
      f2("uR", W, cv.height);
      f1("uI", S.border);
      f1("uK", K);
      strip();
    }
  }
  // the light in the gaps: thin strips that bend outward, drawn twice, once sharp and once soft
  function paintLines(L, K) {
    const n = 60,
      add = (width, tone, k) => {
        const d = [];
        L.list.forEach(q => {
          let px = 0,
            py = 0,
            last = null;
          for (let i = 0; i <= n; i++) {
            const v = i / n,
              x = q.x0 + q.bow * v * v,
              y = q.y0 + (q.y1 - q.y0) * v,
              dx = i ? x - px : 0,
              dy = i ? y - py : q.y1 - q.y0,
              l = Math.hypot(dx, dy) || 1,
              w = width * 2.4 + 1,
              nx = (-dy / l) * w,
              ny = (dx / l) * w,
              two = [
                [x - nx, y - ny, -1, v],
                [x + nx, y + ny, 1, v],
              ];
            if (last) d.push(...last[0], ...last[1], ...two[0], ...two[0], ...last[1], ...two[1]);
            last = two;
            px = x;
            py = y;
          }
        });
        gl.bindVertexArray(lines.v);
        gl.bindBuffer(gl.ARRAY_BUFFER, lines.b);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.DYNAMIC_DRAW);
        use("line");
        colours(col);
        f2("uR", cv.width, cv.height);
        f1("uI", k * L.k);
        f1("uHead", L.head);
        f1("uWd", width);
        f1("uTone", tone);
        gl.drawArrays(gl.TRIANGLES, 0, d.length / 4);
      };
    add(1.5 * K, 1, 1.25);
    add(9 * K, 0, 0.3);
  }
  return {
    canvas: cv,
    paint,
    cast,
    size: (w, h) => {
      cv.width = w;
      cv.height = h;
    },
    end: () => {
      const x = gl.getExtension("WEBGL_lose_context");
      if (x) x.loseContext();
    },
  };
}
// soft clouds that repeat, so the dust does not begin along a straight line
function trumpClouds() {
  const n = 256,
    rnd = trumpRandom(3),
    out = new Uint8Array(n * n),
    sum = new Float32Array(n * n);
  [
    [8, 0.5],
    [16, 0.28],
    [32, 0.15],
    [64, 0.07],
  ].forEach(([k, amp]) => {
    const g = Array.from({ length: k * k }, rnd);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const u = (x / n) * k,
          v = (y / n) * k,
          i = u | 0,
          j = v | 0,
          a = trumpStep01(0, 1, u - i),
          b = trumpStep01(0, 1, v - j),
          q = (p, r) => g[(r % k) * k + (p % k)];
        sum[y * n + x] += amp * ((q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b);
      }
  });
  for (let i = 0; i < out.length; i++) out[i] = Math.max(0, Math.min(255, (sum[i] - 0.2) * 425));
  return out;
}
