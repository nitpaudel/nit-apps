// The + sheet: the list of all cards, and a kind's cards standing in a circle he can turn.

// The sheet: the whole list of cards, and a kind slides in from the right. n6sheet(id) = Edit : the card he picks
// takes the place of the card he held. n6sheet() = plus: it comes at the end ----------
let A6 = null; // A6: { root, rep, kind, vs, i }
const n6one = (h, wd, st) => '<div class="n4-dg e6-one' + (wd ? " wd" : "") + '"' + (st ? ' style="' + st + '"' : "") + ">" + h + "</div>";

// The pictures of every card, made once and kept until his log changes. They are made in small pieces while he only looks at Home
// (n7warm), so Edit, the + list and a kind open without waiting.
let N7PC = null;
function n7pics(K) {
  const c = n4c();
  let n = 0;
  for (const e of EV) if (e.type !== "settings.upserted") n++;
  const key = n + "|" + N4TODAY + "|" + JSON.stringify([c.meas, c.body, c.wkStart, S.settings.demo]);
  if (!N7PC || N7PC.key !== key) N7PC = { key, k: {} };
  return N7PC.k[K[0]] || (N7PC.k[K[0]] = n6vers(K[3](c), true));
}
function n7warm() {
  clearTimeout(n7warm.t);
  n7warm.t = setTimeout(function go() {
    if (document.hidden || PAGE || TAB !== "dashboard" || H6 || A6 || (E6 && E6.drag) || Date.now() - (n7warm.at || 0) < 700) {
      n7warm.t = setTimeout(go, 900);
      return;
    }
    const K = N6K.find(k => k[3](n4c()).length && !(N7PC && N7PC.k[k[0]]));
    if (!K) {
      n6warm();
      return;
    }
    n7pics(K);
    n7warm.t = setTimeout(go, 160);
  }, 1200);
}
document.addEventListener(
  "touchstart",
  () => {
    n7warm.at = Date.now();
  },
  { passive: true, capture: true }
);

// The circle: all cards of a kind stand in a ring, seen from the front. A swipe turns it, without an end
// n7pose: where a card stands. d = how many places it is away from the front one (-, left; +, right), n = how many cards there are
function n7pose(d, n, big) {
  const a = Math.abs(d),
    sg = d < 0 ? -1 : 1,
    X = big ? 107 : 62,
    k = n > 3 ? Math.max(0, Math.min(1, (a - 1) / (n / 2 - 1))) : Math.max(0, (a - 1) / 0.5);
  let x, s, r;
  if (n === 2) {
    const f = a * Math.PI;
    x = (big ? 42 : 35) * (1 - Math.cos(f)) + sg * (big ? 74 : 50) * Math.sin(f) - (big ? 0 : 30);
    s = 0.85 + 0.15 * Math.cos(f);
    r = Math.sin(f);
  } else if (a <= 1) {
    x = sg * X * (1.7 * a - 0.7 * a * a);
    s = 1 - 0.29 * Math.pow(a, 1.3);
    r = Math.sin(a * 1.9);
  } // next to each other when they change places, never through each other
  else {
    x = sg * X * Math.cos((Math.min(1, k) * Math.PI) / 2);
    s = 0.71 - 0.1 * Math.min(1, k);
    r = 0.946 * (1 - Math.min(1, k));
  }
  const dim = a <= 1 ? 0.58 * a : 0.58 + 0.2 * Math.min(1, a - 1),
    op = n > 3 ? Math.max(0, Math.min(1, 2.3 - a)) : 1;
  return {
    t: "translate3d(" + x.toFixed(1) + "px,0,0) rotateY(" + (sg * 20 * r).toFixed(1) + "deg) scale(" + s.toFixed(4) + ")",
    z: 200 - Math.round(a * 20),
    dim: dim.toFixed(3),
    op: op.toFixed(2),
  };
}
const n7dist = (i, pos, n) => {
  let d = (i - pos) % n;
  if (d > n / 2) d -= n;
  if (d <= -n / 2) d += n;
  return d;
};
const n7circ = (vs, P, big, at) =>
  '<div class="e7-c' +
  (big ? " lg" : "") +
  '" data-at="' +
  at +
  '">' +
  vs
    .map((v, i) => {
      const q = n7pose(n7dist(i, at, vs.length), vs.length, big);
      return (
        '<div class="e7-i" style="transform:' +
        q.t +
        ";z-index:" +
        q.z +
        ";opacity:" +
        q.op +
        (q.op <= 0 ? ";visibility:hidden" : "") +
        '">' +
        n6one(P[v] || "", N6BIG[n6base(v)]) +
        '<u style="opacity:' +
        q.dim +
        '"></u></div>'
      );
    })
    .join("") +
  "</div>";
function n7lay(C) {
  const n = C.it.length;
  C.it.forEach((e, i) => {
    const q = n7pose(n7dist(i, C.pos, n), n, C.big),
      st = e.style;
    if (q.op <= 0) {
      if (st.visibility !== "hidden") st.visibility = "hidden";
      return;
    }
    st.visibility = "";
    st.transform = q.t;
    st.zIndex = q.z;
    st.opacity = q.op;
    e.lastChild.style.opacity = q.dim;
  });
  const f = ((Math.round(C.pos) % n) + n) % n;
  if (f !== C.at) {
    C.at = f;
    C.el.dataset.at = f;
    if (C.on) C.on(f);
    if (navigator.vibrate) navigator.vibrate(3);
  }
}
function n7spin(el, on) {
  if (el._c) return el._c;
  const C = (el._c = { el, it: [...el.children], big: el.classList.contains("lg"), pos: +el.dataset.at, at: +el.dataset.at, on, raf: 0 }),
    W = C.big ? 140 : 86;
  if (C.it.length < 2) return C;
  const host = el.closest(".e6-st") || el; // in the list the whole row takes the finger, also through the label of app/sound-and-haptics.js
  let id = null,
    x0 = 0,
    y0 = 0,
    p0 = 0,
    lx = 0,
    lt = 0,
    v = 0,
    go = false;
  C.to = (T, v0) => {
    cancelAnimationFrame(C.raf);
    if (n6still()) {
      C.pos = T;
      n7lay(C);
      return;
    }
    const A = C.pos - T,
      w = 18,
      B = (v0 || 0) + w * A,
      s = performance.now(); // Apple's spring: quick, no bounce
    const f = now => {
      const t = Math.max(0, now - s) / 1000,
        y = (A + B * t) * Math.exp(-w * t);
      if (t > 0.2 && Math.abs(y) < 0.003) {
        C.pos = T;
        n7lay(C);
        return;
      }
      C.pos = T + y;
      n7lay(C);
      C.raf = requestAnimationFrame(f);
    };
    C.raf = requestAnimationFrame(f);
  };
  host.addEventListener("pointerdown", e => {
    if (!e.isPrimary || e.button > 0 || (C.big && e.clientX < 28)) return;
    id = e.pointerId;
    x0 = lx = e.clientX;
    y0 = e.clientY;
    lt = e.timeStamp;
    v = 0;
    go = false;
    if (C.raf) {
      cancelAnimationFrame(C.raf);
      C.raf = 0;
      if (Math.abs(C.pos - Math.round(C.pos)) > 0.06) go = true;
    }
    p0 = C.pos;
  });
  host.addEventListener("pointermove", e => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - x0;
    if (!go) {
      if (Math.abs(dx) < 6 || Math.abs(e.clientY - y0) > Math.abs(dx)) return;
      go = true;
      x0 = e.clientX;
    }
    try {
      if (!host.hasPointerCapture(id)) host.setPointerCapture(id);
    } catch (_) {}
    const dt = Math.max(1, e.timeStamp - lt);
    v = 0.6 * v + 0.4 * ((-(e.clientX - lx) / W / dt) * 1000);
    lx = e.clientX;
    lt = e.timeStamp;
    C.pos = p0 - (e.clientX - x0) / W;
    cancelAnimationFrame(C.raf);
    C.raf = requestAnimationFrame(() => {
      C.raf = 0;
      n7lay(C);
    });
  });
  const up = e => {
    if (e.pointerId !== id) return;
    id = null;
    if (!go) {
      if (C.pos !== Math.round(C.pos)) C.to(Math.round(C.pos));
      return;
    }
    if (e.timeStamp - lt > 90) v = 0;
    el._eat = Date.now();
    let T = Math.round(C.pos + Math.max(-0.45, Math.min(0.45, v * 0.05)));
    if (T === Math.round(p0) && Math.abs(v) > 1.2) T += Math.sign(v);
    else if (Math.abs(v) > 9) T += Math.sign(v) * Math.min(4, Math.floor(Math.abs(v) / 9));
    C.to(T, v);
  }; // a swipe is one card, only a really fast one goes further
  host.addEventListener("pointerup", up);
  host.addEventListener("pointercancel", up);
  host.addEventListener(
    "click",
    e => {
      if (Date.now() - (el._eat || 0) < 350) {
        e.stopPropagation();
        e.preventDefault();
        return;
      }
      if (C.big) {
        const k = C.it.indexOf(e.target.closest(".e7-i"));
        if (k >= 0 && k !== C.at) C.to(Math.round(C.pos) + Math.round(n7dist(k, Math.round(C.pos), C.it.length)));
      }
    },
    true
  );
  return C;
}
document.addEventListener(
  "pointerdown",
  e => {
    const st = e.target.closest && e.target.closest(".e6-st"),
      c = st && st.querySelector(".e7-c");
    if (c && !c._c) n7spin(c);
  },
  true
); // the first touch makes a circle ready, then the row gets this same touch

// the + list, as one ready piece of page. It is made while edit mode stands still, so plus only has to show it
function n6warm() {
  if (N7PC && N7PC.v) return N7PC.v;
  const c = n4c(),
    v = document.createElement("div");
  v.className = "e6-v";
  n7pics(N6K[0]);
  v.innerHTML =
    "<h1>Add a Card to<br>Your Dashboard</h1>" +
    N6K.map(k => [k, k[3](c)])
      .filter(x => x[1].length)
      .map(
        ([k, vs]) =>
          '<div class="e6-st" role="button" data-a="e6af" data-k="' +
          k[0] +
          '">' +
          n7circ(vs, n7pics(k), false, 0) +
          "<p>" +
          k[2]() +
          "</p></div>"
      )
      .join("<hr>");
  return (N7PC.v = v);
}

// the sheet is put together while his finger still rests on a card or edit mode has just opened, so a tap only has to move it
let N7PRE = null;
function n6mount() {
  if (N7PRE && N7PRE.v === (N7PC && N7PC.v) && N7PRE.root.isConnected) return N7PRE.root;
  n6unmount();
  const root = document.createElement("div");
  root.id = "e6a";
  root.innerHTML =
    '<div class="e6-dm" data-a="e6ax"></div><div class="n4 e6-p lst">' +
    '<div class="e6-nv"><b>Add a Card to Your Dashboard</b></div><button class="e6-gl e6-cl" data-a="e6ax" aria-label="Close">' +
    N6I.x +
    "</button></div>";
  const p = $(".e6-p", root),
    v = n6warm();
  p.insertBefore(v, p.firstChild);
  v.style.transform = v.style.transition = "";
  v.onscroll = () => p.classList.toggle("sc", v.scrollTop > 60);
  document.body.appendChild(root);
  v.scrollTop = 0;
  a6touch(p);
  $$(".e6-st", v).forEach((e, i) => e.classList.toggle("e6-lat", i > 2));
  N7PRE = { root, v };
  return root;
}
function n6unmount() {
  if (N7PRE) {
    N7PRE.root.remove();
    N7PRE = null;
  }
}
function n6sheet(id) {
  if (A6) return;
  const root = n6mount();
  N7PRE = null;
  A6 = { root, rep: id || null };
  void root.offsetHeight;
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (A6 && A6.root === root) {
        root.classList.add("on");
        document.body.classList.add("e6dim");
        setTimeout(() => {
          $$(".e6-lat", root).forEach(e => e.classList.remove("e6-lat"));
          if (A6 && A6.root === root) a6cover(true);
        }, 440); // the kinds below the screen are drawn when the sheet stands, all in one go
      }
    })
  ); // drawn first, then it moves: no dropped frame at the start
}

// once the sheet stands, the cards and the tab bar it lies on are not drawn. This made the list twice as smooth to roll
function a6cover(on) {
  if (!on) {
    $$(".e6-hid").forEach(e => e.classList.remove("e6-hid"));
    return;
  }
  const top = $(".e6-p", A6.root).getBoundingClientRect().top + 44;
  $$(E6 ? "#e6 .e6-c,#tabs" : "#main .n4-dg > [data-cid],#main .n7-ed,#tabs")
    .filter(e => e.getBoundingClientRect().top > top)
    .forEach(e => e.classList.add("e6-hid"));
}
function a6close(then) {
  const a = A6;
  if (!a) return;
  a6cover(false);
  A6 = null;
  a.root.classList.remove("on");
  document.body.classList.remove("e6dim");
  const p = $(".e6-p", a.root);
  p.style.transition = "";
  p.style.transform = "";
  setTimeout(() => a.root.remove(), 520);
  if (then) setTimeout(then, 90);
}

// one kind: its name, what it shows, and its versions side by side
function a6kind(K, front) {
  const c = n4c(),
    vs = K[3](c),
    at = front || 0,
    d = document.createElement("div");
  d.className = "e6-d";
  d.innerHTML =
    '<div class="e6-dt"><b>' +
    K[1] +
    "</b><p>" +
    K[2]() +
    '</p></div><div class="e6-sw">' +
    n7circ(vs, n7pics(K), true, at) +
    '</div><div class="e6-pa">Previously Added</div><div class="e6-ds">' +
    (vs.length > 1 ? vs.map(() => "<i></i>").join("") : "") +
    '</div><button class="e6-go" data-a="e6put"></button>';
  Object.assign(A6, { kind: K, vs, i: at, d });
  A6.root.querySelector(".e6-p").insertBefore(d, A6.root.querySelector(".e6-cl"));
  a6sync();
  n7spin($(".e7-c", d), i => {
    if (A6 && A6.d === d) {
      A6.i = i;
      a6sync();
    }
  });
}

// is this version on Home already ("Previously Added"), does it take the place of a card (swap), or does it come at the end (add)
function a6what() {
  const c = n4c(),
    v = A6.vs[A6.i];
  return n6isOn(v, c) ? "on" : A6.rep || n6now().includes(n6base(v)) ? "swap" : "add";
} // Strength is one card: another lift swaps the lift on it
function a6sync() {
  const w = a6what(),
    b = $(".e6-go", A6.d);
  A6.d.classList.toggle("was", w === "on");
  $$(".e6-ds i", A6.d).forEach((x, i) => x.classList.toggle("on", i === A6.i));
  b.disabled = w === "on";
  b.innerHTML = w === "swap" ? "Swap Current Card" : N6I.add + "Add Card";
}
ACT.e6ax = () => {
  if (!A6) return;
  haptic();
  a6close();
};
ACT.e6af = el => {
  if (!A6 || A6.d) return;
  haptic();
  const K = N6K.find(k => k[0] === el.dataset.k),
    p = $(".e6-p", A6.root);
  a6kind(K, (el.nodeType && +($(".e7-c", el) || { dataset: {} }).dataset.at) || 0);
  a6btn("back");
  void p.offsetHeight;
  p.classList.add("in");
};
ACT.e6ab = () => {
  if (!A6 || !A6.d || A6.ps) return;
  haptic();
  a6back();
};
function a6back() {
  const p = $(".e6-p", A6.root),
    d = A6.d;
  A6.d = null;
  p.classList.remove("in");
  [p, d, $(".e6-v", p), $(".e6-nv", p)].forEach(x => {
    x.style.transition = "";
    x.style.transform = "";
  });
  a6btn("x");
  setTimeout(() => d.remove(), 520);
}
function a6btn(k) {
  const b = $(".e6-cl", A6.root);
  b.dataset.a = k === "x" ? "e6ax" : "e6ab";
  b.setAttribute("aria-label", k === "x" ? "Close" : "Back");
  b.innerHTML = N6I[k];
  const s = b.firstChild;
  if (s.animate && !n6still())
    s.animate(
      [
        { opacity: 0, filter: "blur(5px)", transform: "scale(.7)" },
        { opacity: 1, filter: "blur(0)", transform: "none" },
      ],
      { duration: 260, easing: "ease-out" }
    );
}

// pull the sheet down to close it; from the left edge, pull a kind back to the list
function a6touch(p) {
  let tg = null,
    m = null,
    x0 = 0,
    y0 = 0,
    d = 0,
    lt = 0,
    ld = 0,
    sp = 0;
  const wide = () => p.clientWidth;
  p.addEventListener(
    "touchstart",
    e => {
      m = e.touches.length === 1 && A6 ? "?" : null;
      tg = e.target;
      x0 = e.touches[0].clientX;
      y0 = e.touches[0].clientY;
      d = sp = ld = 0;
      lt = e.timeStamp;
    },
    { passive: true }
  );
  p.addEventListener(
    "touchmove",
    e => {
      if (!m || m === "no" || !A6) return;
      const dx = e.touches[0].clientX - x0,
        dy = e.touches[0].clientY - y0;
      if (m === "?") {
        if (Math.hypot(dx, dy) < 2) return;
        const v = $(".e6-v", p);
        m =
          A6.d && !A6.ps && x0 < 28 && dx > Math.abs(dy)
            ? "back"
            : tg && tg.closest && tg.closest(".n7-wl")
              ? "no"
              : dy > Math.abs(dx) && (A6.d || !v || v.scrollTop <= 0)
                ? "pull"
                : "no";
        if (m === "no") return;
        if (m === "back")
          [A6.d, $(".e6-v", p), $(".e6-nv", p)].forEach(q => {
            q.style.transition = "none";
          });
        else {
          a6cover(false);
          p.style.transition = "none";
        }
      }
      if (e.cancelable) e.preventDefault();
      d = Math.max(0, m === "back" ? dx : dy);
      sp = (d - ld) / Math.max(1, e.timeStamp - lt);
      ld = d;
      lt = e.timeStamp;
      if (m === "pull") p.style.transform = "translateY(" + d + "px)";
      else {
        A6.d.style.transform = "translateX(" + d + "px)";
        const q = "translateX(" + -0.3 * (wide() - d) + "px)";
        $(".e6-v", p).style.transform = q;
      }
    },
    { passive: false }
  );
  const up = () => {
    const k = m;
    m = null;
    if (!A6 || (k !== "back" && k !== "pull")) return;
    if (k === "pull") {
      if (d > p.clientHeight * 0.3 || (sp > 0.5 && d > 24)) a6close();
      else {
        p.style.transition = "";
        p.style.transform = "";
        const a = A6;
        setTimeout(() => {
          if (A6 === a && !m) a6cover(true);
        }, 560);
      }
    } else if (d > wide() * 0.4 || sp > 0.5) a6back();
    else
      [A6.d, $(".e6-v", p), $(".e6-nv", p)].forEach(q => {
        q.style.transition = "";
        q.style.transform = "";
      });
  };
  p.addEventListener("touchend", up);
  p.addEventListener("touchcancel", up);
}
ACT.e6put = el => {
  if (!A6 || !A6.d || el.disabled) return;
  const w = a6what();
  if (w === "on") return;
  const v = A6.vs[A6.i],
    id = n6base(v),
    rep = A6.rep,
    c = n4c(),
    more = n6mus(id, true);
  let dash = n6now().slice();
  haptic();
  if (id === "strength" && v.includes(":")) more.lift = v.slice(9);
  if (n6looks(id)) more.look = Object.assign({}, c.look, { [id]: n6lk(v) });
  if (rep && rep !== id && dash.includes(rep)) {
    dash = dash.filter(x => x !== id).map(x => (x === rep ? id : x));
    if (rep.startsWith("m-")) more.mus = (more.mus || c.mus).filter(x => x !== rep.slice(2));
  } // it stands where the held card stood, never twice
  else if (!dash.includes(id)) dash.push(id);
  const old = w === "swap" ? rep || id : null;
  a6close(() => {
    if (E6) {
      const o = old && E6.el[old];
      if (o) {
        delete E6.el[old];
        o.classList.add("bye");
        setTimeout(() => o.classList.add("gone"), 120);
        setTimeout(() => o.remove(), 260);
      }
      E6.ids = dash;
      n4save(Object.assign({ dash }, more));
      if (id === "strength" || n6looks(id)) {
        const h = [...document.querySelectorAll("#main .n4-dg > [data-cid]")].find(x => x.dataset.cid === id);
        if (h) h.remove();
      }
      e6fill();
      const n = E6.el[id];
      if (n && n.animate && !n6still()) n.firstChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: "ease-out" });
    } else n6flip(() => n4save(Object.assign({ dash }, more)), id);
  });
};
