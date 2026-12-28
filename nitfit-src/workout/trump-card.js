// The Trump card, what he sees: a page with the cards, the time, and one button to hold for 30 seconds.
// Letting go early changes nothing. After 30 seconds the card turns to dust, the words come, and the shorter workout opens lit up.
// The card is drawn by the graphics chip (workout/trump-shader.data.js), only while this page is open.

const TRUMP_HOLD =
  /[?&]dev\b/.test(location.search) && +new URLSearchParams(location.search).get("tsec")
    ? +new URLSearchParams(location.search).get("tsec")
    : 30; // test only: a shorter hold
const TRUMP_TIMES = [20, 30, 40, 50];
const TRUMP_CUSTOM = { from: 10, to: 90, row: 34 };
let trumpPage = null;

ACT.iwTrump = () => {
  haptic();
  closeSheet();
  openTrumpPage();
};

function openTrumpPage() {
  const s = activeSession();
  if (!s || trumpPage) return;
  const on = trumpOn(s),
    left = trumpCardsLeft(s.d),
    play = !on && left > 0,
    el = document.createElement("div"),
    T = (trumpPage = { el, left, play, minutes: 30, custom: 35, isCustom: false, hold: 0, back: 0, time: 2, state: "rest" });
  el.className = "trp";
  el.innerHTML =
    '<div class="trp-bg"></div>' +
    '<div class="trp-top"><button class="trp-x" data-a="trumpClose" aria-label="Close">' +
    ICON.close +
    "</button><h2>Trump card</h2><p>" +
    (on ? "On for this workout" : left ? left + " left this week" : "Two new cards on Sunday") +
    "</p></div>" +
    '<div class="trp-stage">' +
    (on || left > 1 ? "" : left ? "" : '<div class="trp-slot a"></div><div class="trp-slot b"></div>') +
    "</div>" +
    (play
      ? '<div class="trp-time"><div class="trp-up"><h3>Pick your time</h3>' +
        glideSwitchHtml(
          "trp-seg",
          TRUMP_TIMES.map(m => '<button data-a="trumpTime" data-m="' + m + '">' + m + "</button>").join("") +
            '<button data-a="trumpTime" data-m="custom">Custom</button>'
        ) +
        '</div><div class="trp-whl"><i></i><div class="trp-sc">' +
        Array.from({ length: TRUMP_CUSTOM.to - TRUMP_CUSTOM.from + 1 }, (_, k) => "<b>" + (TRUMP_CUSTOM.from + k) + "</b>").join("") +
        '</div><span>min</span></div></div><p class="trp-sec"></p><button class="trp-hold"><i></i><span>Hold</span></button>'
      : "") +
    '<div class="trp-msg"><b>Trump card activated</b><span>Good luck</span></div>';
  document.body.appendChild(el);
  if (play) {
    drawTrumpTime();
    placeThumb($(".trp-seg", el), null, true);
    bindTrumpWheel();
    bindTrumpHold();
  }
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      el.classList.add("in");
      // the page is on the screen first, then the card is made ready: no stop in the animation
      if (on || left) setTimeout(() => trumpPage === T && startTrumpDrawing(T), 60);
    })
  );
}
function closeTrumpPage(slow) {
  const T = trumpPage;
  if (!T) return;
  trumpPage = null;
  if (T.stop) T.stop();
  T.el.classList.add(slow ? "slow" : "quick");
  T.el.classList.remove("in");
  setTimeout(
    () => {
      T.el.remove();
      // gives the memory of the graphics chip back at once
      const x = T.gl && T.gl.getExtension("WEBGL_lose_context");
      if (x) x.loseContext();
    },
    slow ? 900 : 320
  );
}
ACT.trumpClose = () => {
  if (trumpPage && trumpPage.state !== "rest") return;
  haptic();
  closeTrumpPage();
};

// ----- the time -----
ACT.trumpTime = el => {
  const T = trumpPage;
  if (!T || T.state !== "rest") return;
  haptic();
  T.isCustom = el.dataset.m === "custom";
  T.minutes = T.isCustom ? T.custom : +el.dataset.m;
  drawTrumpTime();
};
function drawTrumpTime() {
  const T = trumpPage,
    seg = $(".trp-seg", T.el),
    pick = $$("button", seg).find(b => (T.isCustom ? b.dataset.m === "custom" : +b.dataset.m === T.minutes));
  placeThumb(seg, pick);
  T.el.classList.toggle("cus", T.isCustom);
  checkTrumpPlan(activeSession());
}
// a card is never spent on a workout that already fits in the time
function checkTrumpPlan(s) {
  const T = trumpPage;
  clearTimeout(T.check);
  T.check = setTimeout(() => {
    if (trumpPage !== T) return;
    T.same = trumpPlan(s, T.minutes).same;
    const b = $(".trp-hold", T.el);
    b.classList.toggle("off", T.same);
    $("span", b).textContent = T.same ? "Already that short" : "Hold";
  }, 60);
}
// Custom: a wheel like the iPhone's timer. A real scrolling strip, so it has the iPhone's own spin; the rows lie on a drum
function bindTrumpWheel() {
  const T = trumpPage,
    R = TRUMP_CUSTOM,
    sc = $(".trp-sc", T.el),
    rows = $$("b", sc);
  let raf = 0,
    seen = [];
  const turn = () => {
    raf = 0;
    const at = sc.scrollTop / R.row,
      mid = Math.round(at),
      now = [];
    for (let k = Math.max(0, mid - 4); k <= Math.min(rows.length - 1, mid + 4); k++) {
      const d = k - at,
        a = Math.max(-1.45, Math.min(1.45, d * 0.4)); // a drum with 2.5 rows for its radius
      rows[k].style.transform =
        "translateY(" + ((Math.sin(a) / 0.4 - d) * R.row).toFixed(1) + "px) rotateX(" + ((-a * 180) / Math.PI).toFixed(1) + "deg)";
      rows[k].style.opacity = (Math.pow(Math.cos(a), 1.6) * (Math.abs(d) < 0.5 ? 1 : 0.62)).toFixed(2);
      now.push(k);
    }
    seen.forEach(k => now.includes(k) || (rows[k].style.opacity = 0));
    seen = now;
    const v = R.from + Math.max(0, Math.min(rows.length - 1, mid));
    if (v === T.custom) return;
    T.custom = v;
    if (!T.isCustom || T.state !== "rest") return;
    haptic();
    T.minutes = v;
    checkTrumpPlan(activeSession());
  };
  rows.forEach(b => (b.style.opacity = 0));
  sc.scrollTop = (T.custom - R.from) * R.row;
  turn();
  sc.addEventListener("scroll", () => raf || (raf = requestAnimationFrame(turn)), { passive: true });
}

// ----- the hold -----
function bindTrumpHold() {
  const T = trumpPage,
    b = $(".trp-hold", T.el),
    letGo = () => {
      if (T.state !== "hold") return;
      T.state = "rest";
      T.back = T.hold;
      T.backAt = performance.now();
      T.el.classList.remove("holding");
      $("span", b).textContent = "Hold";
      T.unlisten();
    };
  b.addEventListener("pointerdown", e => {
    if (T.state !== "rest" || T.same || T.back || trumpPage !== T) return;
    e.preventDefault();
    haptic();
    T.state = "hold";
    T.hold = 0;
    T.at = performance.now();
    T.el.classList.add("holding");
    $("span", b).textContent = "Keep holding";
    const ev = ["pointerup", "pointercancel", "blur", "pagehide"];
    ev.forEach(k => window.addEventListener(k, letGo));
    document.addEventListener("visibilitychange", letGo);
    T.unlisten = () => {
      ev.forEach(k => window.removeEventListener(k, letGo));
      document.removeEventListener("visibilitychange", letGo);
    };
    if (!T.drawing) trumpClock(T);
  });
}
// how far the hold is, on every frame. Without the drawing (no graphics chip) only the button moves
function trumpStep(T) {
  const now = performance.now();
  const fill = $(".trp-hold i", T.el);
  if (T.state === "hold") {
    T.hold = Math.min(1, (now - T.at) / (TRUMP_HOLD * 1000));
    const sec = Math.max(1, Math.ceil(TRUMP_HOLD * (1 - T.hold)));
    if (sec !== T.sec) $(".trp-sec", T.el).textContent = (T.sec = sec) + (sec === 1 ? " second" : " seconds");
    fill.style.transform = "scaleX(" + T.hold.toFixed(4) + ")";
    if (T.hold >= 1) finishTrumpHold(T, now);
  } else if (T.state === "rest" && T.back) {
    const p = Math.min(1, (now - T.backAt) / 450);
    T.hold = T.back * (1 - p) * (1 - p);
    if (p >= 1) T.hold = T.back = 0;
    fill.style.transform = "scaleX(" + T.hold.toFixed(4) + ")";
  }
}
function trumpClock(T) {
  const f = () => {
    if (trumpPage !== T || T.drawing) return;
    trumpStep(T);
    if (T.state === "hold" || T.back) requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}
function finishTrumpHold(T, now) {
  T.unlisten();
  T.state = "dust";
  T.dustAt = now;
  haptic();
  const played = playTrumpCard(T.minutes);
  T.el.classList.add("done");
  if (!played) return closeTrumpPage();
  const s = activeSession();
  resumeIfPaused(s);
  setTimeout(() => renderPage(), 60); // the shorter workout is drawn behind this page
  setTimeout(() => T.el.classList.add("say"), 1800);
  setTimeout(() => {
    if (trumpPage === T) closeTrumpPage(true);
    const iw = $(".iw.trump");
    if (iw) iw.classList.add("flare");
  }, 4900);
}

// ----- the drawing -----
const trumpColors = () => {
  const c = getComputedStyle(document.body);
  return ["--trump-a", "--trump-b", "--trump-c"].map(k => {
    const h = c.getPropertyValue(k).trim();
    return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  });
};
function trumpProgram(gl, vs, fs) {
  const p = gl.createProgram();
  [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ].forEach(([type, text]) => {
    const x = gl.createShader(type);
    gl.shaderSource(x, text);
    gl.compileShader(x);
    gl.attachShader(p, x);
  });
  gl.linkProgram(p);
  return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
}
const TRUMP_CARD_VS = "attribute vec2 a;varying vec2 vP;void main(){vP=a*vec2(.52,.72);gl_Position=vec4(a,0.,1.);}";
// the dust: the last picture of the card cut into small squares. They leave from the top down, drift up, shrink and fade
const TRUMP_DUST_VS =
  "attribute vec4 q;uniform float p,cell,dp;uniform vec2 mid,siz,res;varying vec4 v;void main(){" +
  "float t=clamp((p*1.75-clamp((q.y-.15)/.7,0.,1.)*.95-q.z*.16)/.6,0.,1.),e=t*t;" +
  "vec2 c=mid+(q.xy-.5)*siz+vec2(e*(q.w-.35)*130.+18.*sin(q.z*57.+t*6.)*e,-e*(60.+fract(q.z*13.)*230.))*dp;" +
  "gl_Position=vec4(c/res*2.-1.,0.,1.);gl_Position.y*=-1.;gl_PointSize=t>0.?max(1.,cell*(1.-.7*t)):cell;" +
  "v=vec4(q.x,1.-q.y,t,mix(1.,.5+.5*q.w,min(1.,t*5.))*(1.-t));}";
const TRUMP_DUST_FS =
  "precision highp float;varying vec4 v;uniform sampler2D tex;uniform vec2 cz;void main(){" +
  "vec4 c=texture2D(tex,v.xy+(gl_PointCoord-.5)*vec2(1.,-1.)*cz);if(c.a<.97)c*=max(0.,1.-v.z*6.);gl_FragColor=c*v.w;}";

function startTrumpDrawing(T) {
  const el = T.el,
    stage = $(".trp-stage", el),
    cv = document.createElement("canvas"),
    dpr = Math.min(3, window.devicePixelRatio || 1);
  let gl = null;
  try {
    gl = cv.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      powerPreference: "high-performance",
    });
  } catch (_) {}
  const prog = gl && trumpProgram(gl, TRUMP_CARD_VS, TRUMP_SHADER);
  if (!prog) {
    // no graphics chip: a plain card in the colours of the day, the hold works the same
    stage.insertAdjacentHTML("beforeend", '<div class="trp-plain"><b>TRUMP</b></div>');
    return;
  }
  T.gl = gl;
  // where the card stands: in the middle of the stage while he picks, in the middle of the page while he holds
  const top = $(".trp-top", el).getBoundingClientRect().bottom,
    st = stage.getBoundingClientRect(),
    sec = $(".trp-sec", el),
    floor = sec ? sec.getBoundingClientRect().top : innerHeight - 40,
    bigH = Math.min(innerWidth * 1.77, ((floor - top) / 0.79) * 1.0),
    bigW = (bigH * 520) / 720,
    fan = T.left > 1 && T.play,
    restScale = Math.min(fan ? 0.715 : 0.82, (st.height * (fan ? 0.92 : 0.98)) / (bigH * 0.694)),
    restY = st.top + st.height / 2,
    holdY = (top + floor) / 2;
  let res = Math.min(1.7, dpr * 0.8);
  const size = () => {
    cv.width = Math.round(bigW * res);
    cv.height = Math.round(bigH * res);
  };
  cv.className = "trp-cv";
  cv.style.cssText = "width:" + bigW + "px;height:" + bigH + "px;left:" + (innerWidth - bigW) / 2 + "px;top:" + -bigH / 2 + "px";
  size();
  const quad = gl.createBuffer(),
    U = {},
    C = trumpColors();
  const useCard = () => {
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    const a = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  };
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  useCard();
  ["uT", "uH", "uZ", "uTilt", "uA", "uB", "uC", "uWord"].forEach(k => (U[k] = gl.getUniformLocation(prog, k)));
  gl.uniform1f(U.uZ, 1);
  gl.uniform1i(U.uWord, 0);
  ["uA", "uB", "uC"].forEach((k, i) => gl.uniform3fv(U[k], C[i]));
  const makeTexture = () => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    [
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    ].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    return t;
  };
  const card = (time, h, tx, ty) => {
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform1f(U.uT, time);
    gl.uniform1f(U.uH, h);
    gl.uniform2f(U.uTilt, tx, ty);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  // the second card stands still behind the first, drawn once
  let behind = null;
  const drawBehind = () => {
    card(5, 0, -0.1, 0.05);
    behind = document.createElement("canvas");
    behind.width = cv.width;
    behind.height = cv.height;
    behind.getContext("2d").drawImage(cv, 0, 0);
    behind.className = "trp-cv two";
    behind.style.cssText = cv.style.cssText;
    el.insertBefore(behind, cv);
    behind.style.transform = "translate(" + -innerWidth * 0.133 + "px," + restY + "px) rotate(-8deg) scale(" + restScale + ")";
  };

  let raf = 0,
    last = 0,
    lift = 0,
    slow = 0,
    frames = 0,
    dust = null;
  const frame = now => {
    if (trumpPage !== T) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    // a phone that can not keep up gets a coarser card instead of a slow one
    if (last && T.state !== "dust") {
      slow += now - last;
      if (++frames === 40) {
        if (slow / frames > 21 && res > 0.7) {
          res *= 0.78;
          size();
        }
        slow = frames = 0;
      }
    }
    last = now;
    trumpStep(T);
    if (T.state === "dust") {
      if (!dust) dust = makeDust();
      return dust();
    }
    const h = T.hold;
    T.time += dt * (1 + 2.2 * h);
    lift += ((T.state === "hold" ? 1 : 0) - lift) * Math.min(1, dt * 7);
    const a = T.time * 1.05,
      wide = 0.11 + 0.09 * lift + 0.1 * h,
      shake = Math.max(0, h - 0.6) * 5,
      x = fan ? innerWidth * 0.1 * (1 - lift) : 0;
    T.tilt = [wide * Math.sin(a), wide * 0.5 * Math.sin(T.time * 0.8 + 1)];
    card(T.time, h, T.tilt[0], T.tilt[1]);
    T.scale = restScale + (1 - restScale) * lift + 0.08 * h;
    T.y = restY + (holdY - restY) * lift;
    cv.style.transform =
      "translate(" +
      (x + (Math.random() - 0.5) * shake).toFixed(2) +
      "px," +
      (T.y + (Math.random() - 0.5) * shake).toFixed(2) +
      "px) rotate(" +
      (fan ? 6 * (1 - lift) : 0).toFixed(2) +
      "deg) scale(" +
      T.scale.toFixed(4) +
      ")";
    if (behind) behind.style.opacity = (1 - lift).toFixed(3);
    if (lift > 0.002 || T.lit) {
      T.lit = lift > 0.002;
      $(".trp-bg", el).style.opacity = (0.86 - 0.12 * lift + 0.26 * h).toFixed(3);
    }
  };

  const makeDust = () => {
    // the last picture of the card stays on the chip, then the same canvas grows over the whole page
    useCard();
    card(T.time, 1, T.tilt[0], T.tilt[1]);
    const tex = makeTexture(),
      r = Math.min(2, dpr),
      cell = Math.max(3, Math.round(2.4 * r)),
      w = bigW * T.scale * r,
      hh = bigH * T.scale * r,
      cols = Math.floor(w / cell),
      rows = Math.floor(hh / cell),
      grid = new Float32Array(cols * rows * 4);
    gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 0, 0, cv.width, cv.height, 0);
    for (let y = 0, k = 0; y < rows; y++)
      for (let i = 0; i < cols; i++) {
        grid[k++] = ((i + 0.5) * cell) / w;
        grid[k++] = ((y + 0.5) * cell) / hh;
        grid[k++] = Math.random();
        grid[k++] = Math.random();
      }
    const D = trumpProgram(gl, TRUMP_DUST_VS, TRUMP_DUST_FS),
      u = k => gl.getUniformLocation(D, k),
      buf = gl.createBuffer(),
      a = gl.getAttribLocation(D, "q"),
      W = Math.round(innerWidth * r),
      H = Math.round(innerHeight * r);
    cv.width = W;
    cv.height = H;
    cv.style.cssText = "left:0;top:0;width:100%;height:100%;transform:none";
    gl.viewport(0, 0, W, H);
    gl.useProgram(D);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, grid, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 4, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1i(u("tex"), 0);
    gl.uniform1f(u("cell"), cell);
    gl.uniform1f(u("dp"), r);
    // whole pixels, so the squares fit together like the picture they came from
    gl.uniform2f(u("mid"), Math.round(W / 2 - w / 2) + w / 2, Math.round(T.y * r - hh / 2) + hh / 2);
    gl.uniform2f(u("siz"), w, hh);
    gl.uniform2f(u("res"), W, H);
    gl.uniform2f(u("cz"), cell / w, cell / hh);
    const P = u("p"),
      bg = $(".trp-bg", el);
    return () => {
      const p = ((performance.now() - T.dustAt) / 2900) * 1.12;
      gl.uniform1f(P, p);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (p < 1.15) gl.drawArrays(gl.POINTS, 0, cols * rows);
      else cancelAnimationFrame(raf);
      bg.style.opacity = Math.max(0.34, 1 - p * 0.7).toFixed(3);
    };
  };

  const word = new Image();
  word.onload = () => {
    if (trumpPage !== T) return;
    gl.activeTexture(gl.TEXTURE0);
    makeTexture();
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, word);
    el.insertBefore(cv, $(".trp-msg", el));
    if (fan) drawBehind();
    T.drawing = true;
    raf = requestAnimationFrame(frame);
    requestAnimationFrame(() => el.classList.add("card"));
  };
  word.src = TRUMP_WORD;
  T.stop = () => cancelAnimationFrame(raf);
}
