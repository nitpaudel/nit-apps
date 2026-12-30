// The bar at the bottom with Home, Workout and Health: the glass pill, and dragging it to another tab.

// Liquid Glass tab bar (copied from Apple Fitness and Health on iOS 26)
// Rest: a see-through glass bar, the open tab sits in a dark pill and is tinted blue.
// Touch: the bar swells and turns lighter, the pill becomes a clear lens that magnifies and bends
// the icons under it (and tints them). Let go: the lens settles into the dark pill on the nearest tab.
let tabDrag = null,
  swallowTabClick = false,
  pillX = null,
  lensTimer = 0;
const tabButtons = () => $$("#tabs .tcap > button[data-tab]");
function movePill(b, jump) {
  const pill = $("#tabs .pill");
  if (!pill || !b) return;
  if (jump) pill.style.transition = "none";
  pill.style.setProperty("--x", b.offsetLeft + "px");
  pill.style.width = b.offsetWidth + "px";
  if (jump) {
    pill.offsetWidth;
    pill.style.transition = "";
  }
}
function buildLens() {
  const row = $("#tabs .lrow");
  if (!row) return;
  row.innerHTML = tabButtons()
    .map(
      b =>
        '<span style="left:' +
        b.offsetLeft +
        "px;width:" +
        b.offsetWidth +
        "px;top:" +
        b.offsetTop +
        "px;height:" +
        b.offsetHeight +
        'px">' +
        b.innerHTML +
        "</span>"
    )
    .join("");
}
function placeLens(cx) {
  const cap = $("#tabs .tcap"),
    L = $("#tabs .lens"),
    row = $("#tabs .lrow"),
    b0 = tabButtons()[0];
  if (!L || !b0) return;
  const W = cap.offsetWidth,
    H = cap.offsetHeight,
    LW = Math.round(b0.offsetWidth * 1.16),
    LH = Math.round(H * 1.22);
  cx = Math.max(LW / 2 - 6, Math.min(W - LW / 2 + 6, cx));
  const left = cx - LW / 2,
    top = (H - LH) / 2;
  L.style.width = LW + "px";
  L.style.height = LH + "px";
  L.style.top = top + "px";
  L.style.transform = "translateX(" + left.toFixed(1) + "px)";
  const T = $("#tabs");
  T.style.setProperty("--lx", left.toFixed(1) + "px");
  T.style.setProperty("--ly", top.toFixed(1) + "px");
  if (T._lw !== LW || T._lh !== LH) {
    T._lw = LW;
    T._lh = LH;
    T.style.setProperty("--lw", LW + "px");
    T.style.setProperty("--lh", LH + "px");
    T.style.setProperty(
      "--lm",
      'url("data:image/svg+xml,' +
        encodeURIComponent(
          "<svg xmlns='http://www.w3.org/2000/svg' width='" +
            LW +
            "' height='" +
            LH +
            "'><rect width='" +
            LW +
            "' height='" +
            LH +
            "' rx='" +
            LH / 2 +
            "' fill='black'/></svg>"
        ) +
        '")'
    );
    tabButtons().forEach(b => {
      b.style.setProperty("--ox", b.offsetLeft + "px");
      b.style.setProperty("--oy", b.offsetTop + "px");
    });
  }
  row.style.width = W + "px";
  row.style.height = H + "px";
  row.style.transformOrigin = cx.toFixed(1) + "px " + H / 2 + "px";
  row.style.transform = "translate(" + (-left).toFixed(1) + "px," + (-top).toFixed(1) + "px) scale(1.12)";
}
function startGlass(on) {
  $("#tabs").classList.toggle("held", on);
}

// open tab changed by a tap: the dark pill slides over (runs on the graphics chip, so it stays smooth)
function placeTabPill(noAnim) {
  const on = $("#tabs .tcap > button.on"),
    pill = $("#tabs .pill");
  if (!pill) return;
  pill.style.opacity = on ? "" : 0;
  if (!on) {
    pillX = null;
    return;
  }
  const c = on.offsetLeft + on.offsetWidth / 2,
    moved = pillX != null && Math.abs(pillX - c) > 2;
  pillX = c;
  if (noAnim || !moved) return movePill(on, true);
  pill.classList.remove("move");
  void pill.offsetWidth;
  pill.classList.add("move");
  movePill(on);
}
function resetGlass() {
  clearTimeout(lensTimer);
  const t = $("#tabs"),
    L = $("#tabs .lens");
  if (t) t.classList.remove("held");
  if (L) L.classList.remove("on", "glide");
}
function bindTabGlass() {
  const cap = $("#tabs .tcap");
  if (!cap || cap._glass) return;
  cap._glass = 1;
  lensEdgeMap();
  placeTabPill(true);
  initTabGlass();
  const scale = () => cap.getBoundingClientRect().width / cap.offsetWidth;
  const local = e => (e.clientX - cap.getBoundingClientRect().left) / scale();
  const nearest = x => {
    let best = null,
      d = 1e9;
    tabButtons().forEach(b => {
      const k = Math.abs(b.offsetLeft + b.offsetWidth / 2 - x);
      if (k < d) {
        d = k;
        best = b;
      }
    });
    return best;
  };
  const hold = () => {
    const D = tabDrag;
    if (!D || D.held) return;
    D.held = true;
    clearTimeout(lensTimer);
    try {
      cap.setPointerCapture(D.id);
    } catch (_) {}
    buildLens();
    const L = $("#tabs .lens");
    L.classList.remove("glide");
    placeLens(D.x);
    startGlass(true);
    L.classList.add("on");
    D.hover = nearest(D.x);
  };
  cap.addEventListener("pointerdown", e => {
    swallowTabClick = false; // a new finger: its tap counts
    tabDrag = { id: e.pointerId, x0: e.clientX, x: local(e), held: false, hover: null };
    const D = tabDrag;
    if (tabGlassInPlace()) {
      // the glass answers the moment the finger lands
      D.gl = D.held = true;
      try {
        cap.setPointerCapture(D.id);
      } catch (_) {}
      const bs = tabButtons(),
        on = bs.findIndex(b => b.classList.contains("on"));
      tabGlass.run = true;
      tabGlass.rid = (tabGlass.rid || 0) + 1;
      tellTabGlass({ t: "down", x: D.x, from: on >= 0 ? tabGlass.centers[on] : D.x, on, id: tabGlass.rid });
      D.hover = nearest(D.x);
      return;
    }
    D.t = setTimeout(hold, 170);
  });
  cap.addEventListener("pointermove", e => {
    const D = tabDrag;
    if (!D || D.id !== e.pointerId) return;
    D.x = local(e);
    if (D.gl) {
      tellTabGlass({ t: "move", x: D.x });
      const h = nearest(D.x);
      if (h !== D.hover) {
        D.hover = h;
      }
      e.preventDefault();
      return;
    }
    if (!D.held && Math.abs(e.clientX - D.x0) > 6) {
      clearTimeout(D.t);
      hold();
    }
    if (!D.held) return;
    placeLens(D.x);
    const h = nearest(D.x);
    if (h !== D.hover) {
      D.hover = h;
    }
    e.preventDefault();
  });
  const end = e => {
    const D = tabDrag;
    tabDrag = null;
    if (!D) return;
    clearTimeout(D.t);
    if (!D.held) return;
    swallowTabClick = true;
    setTimeout(() => (swallowTabClick = false), 350);
    const b = nearest(D.x),
      L = $("#tabs .lens"),
      c = b.offsetLeft + b.offsetWidth / 2;
    if (D.gl) {
      tellTabGlass({ t: "up", idx: tabButtons().indexOf(b) });
      landTabGlass();
      if (b.dataset.tab !== TAB && !(e && e.type === "pointercancel")) {
        b._glass = 1;
        try {
          ACT.tab(b);
        } catch (err) {
          console.error(err);
        }
        b._glass = 0;
      }
      return;
    }
    const x0 = D.x,
      t0 = performance.now(),
      dur = 230;
    const step = now => {
      const k = Math.min(1, (now - t0) / dur),
        e = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
      placeLens(x0 + (c - x0) * e);
      if (k < 1 && $("#tabs").classList.contains("held")) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    lensTimer = setTimeout(() => {
      movePill(b, true);
      resetGlass();
      if (b.dataset.tab !== TAB) {
        pillX = c;
        try {
          ACT.tab(b);
        } catch (err) {
          console.error(err);
        }
      }
    }, 240);
  };
  cap.addEventListener("pointerup", end);
  cap.addEventListener("pointercancel", end);
  cap.addEventListener("lostpointercapture", end);
  // never leave the glass stuck: a finger lifted anywhere, or the app coming back, clears it
  addEventListener(
    "pointerup",
    () =>
      setTimeout(() => {
        if (!tabDrag) resetGlass();
      }, 400),
    true
  );
  document.addEventListener("visibilitychange", () => {
    tabDrag = null;
    resetGlass();
    if (tabGlass.run) {
      tabGlass.run = false;
      tellTabGlass({ t: "stop" });
      $("#tabs").classList.remove("lgon");
      placeTabPill(true);
    }
  });
  cap.addEventListener(
    "click",
    e => {
      if (swallowTabClick) {
        e.stopPropagation();
        e.preventDefault();
        swallowTabClick = false;
      }
    },
    true
  );
  window.addEventListener("resize", () => {
    buildLens();
    placeTabPill(true);
  });
}

// the bend at the lens edge: a small map that pushes what's near the rim toward the middle,
// so icons and words curve and stretch as the lens slides over them
function lensEdgeMap() {
  const W = 160,
    H = 100,
    c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const x = c.getContext("2d"),
    img = x.createImageData(W, H),
    d = img.data,
    r = H / 2;
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const px = i + 0.5,
        py = j + 0.5,
        cx = Math.max(r, Math.min(W - r, px)),
        dx = px - cx,
        dy = py - r,
        dist = Math.hypot(dx, dy) || 1;
      const edge = Math.min(1, Math.max(0, 1 - (r - dist) / (r * 0.34))),
        k = edge * edge * (3 - 2 * edge),
        o = (j * W + i) * 4;
      d[o] = 128 - (dx / dist) * k * 127;
      d[o + 1] = 128 - (dy / dist) * k * 127;
      d[o + 2] = 128;
      d[o + 3] = 255;
    }
  x.putImageData(img, 0, 0);
  const fe = document.getElementById("lgwImg");
  if (fe) {
    fe.setAttribute("href", c.toDataURL());
    fe.setAttributeNS("http://www.w3.org/1999/xlink", "href", c.toDataURL());
  }
}

// glass buttons swell the moment a finger lands, and spring back when it lifts
(function glassPress() {
  const SEL = ".head .ib";
  let cur = null;
  const off = () => {
    if (cur) {
      const c = cur;
      cur = null;
      setTimeout(() => c.classList.remove("pr"), 90);
    }
  };
  document.addEventListener(
    "pointerdown",
    e => {
      const b = e.target.closest && e.target.closest(SEL);
      if (!b || b.disabled) return;
      off();
      cur = b;
      b.classList.add("pr");
    },
    true
  );
  ["pointerup", "pointercancel"].forEach(t => document.addEventListener(t, off, true));
  document.addEventListener(
    "pointermove",
    e => {
      if (cur && e.buttons && !cur.contains(document.elementFromPoint(e.clientX, e.clientY))) off();
    },
    true
  );
})();
