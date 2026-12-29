// The Trump card, the plan part: today's workout made shorter for the minutes he has, worked out from his own log.
// Two cards a week, both back on Sunday. The items of a workout played with a card carry trump: minutes, that is the only mark:
// the cards that are left are counted from the workouts themselves, nothing extra is saved.

const trumpOn = s => !!(s && s.items && s.items.some(it => it.trump));
// He used two cards while trying it out and got them back on 28 Dec 2026: workouts started before this moment don't count.
// Their saved log stays exactly as it is
const TRUMP_COUNTS_FROM = Date.parse("2026-12-28T09:05:00Z");
// the workouts of this week that were played with a card, the first one first
function trumpUsed(d) {
  const from = addDays(d, -noonOf(d).getDay()),
    to = addDays(from, 6),
    counts = s => s.d >= from && s.d <= to && trumpOn(s) && !(Date.parse(s.startTs) < TRUMP_COUNTS_FROM);
  return Object.values(S.sessions)
    .filter(counts)
    .sort((a, b) => (a.startTs < b.startTs ? -1 : 1));
}
// Five extra cards for one phone, asked for on 28 Dec 2026. Only that phone played a card in these few minutes, so its own log is the key:
// nothing is saved, so opening the app or an update can not add them again. They belong to that week, Sunday starts with two as always
const TRUMP_EXTRA = { cards: 5, from: Date.parse("2026-12-28T14:35:00Z"), to: Date.parse("2026-12-28T14:55:00Z") };
const trumpExtra = used => {
  const his = s => Date.parse(s.startTs) >= TRUMP_EXTRA.from && Date.parse(s.startTs) <= TRUMP_EXTRA.to;
  return used.some(his) ? TRUMP_EXTRA.cards : 0;
};
const trumpCardsLeft = d => {
  const used = trumpUsed(d);
  return Math.max(0, 2 + trumpExtra(used) - used.length);
};

// how long one set of this exercise really takes him, rest included: the middle gap between two sets of it in his log
const trumpPace = {};
function trumpSetMinutes(exId, s) {
  if (trumpPace.key !== s.id) {
    Object.keys(trumpPace).forEach(k => delete trumpPace[k]);
    trumpPace.key = s.id;
  }
  return trumpPace[exId] || (trumpPace[exId] = trumpSetPace(exId));
}
function trumpSetPace(exId) {
  const by = {},
    gaps = [];
  Object.values(S.sets).forEach(x => {
    if (x.exId === exId && !x.w && x.ts) (by[x.sessionId] = by[x.sessionId] || []).push(Date.parse(x.ts));
  });
  Object.values(by)
    .slice(-8)
    .forEach(t => {
      t.sort((a, b) => a - b);
      for (let i = 1; i < t.length; i++) {
        const g = (t[i] - t[i - 1]) / 60000;
        if (g > 0.7 && g < 7) gaps.push(g);
      }
    });
  if (gaps.length < 4) return ((getEx(exId) || {}).rest || 90) / 60 + 0.7;
  gaps.sort((a, b) => a - b);
  return Math.max(1.2, Math.min(4.5, gaps[gaps.length >> 1]));
}

// n = the sets still to do for every exercise, pairs = small exercises that share their rest, same = nothing to cut
function trumpPlan(s, minutes) {
  const items = s.items,
    N = items.length,
    ex = items.map(it => getEx(it.ex) || {}),
    tags = items.map(it => tagsOf(it.ex)),
    min = items.map(it => trumpSetMinutes(it.ex, s)),
    left = items.map(it => Math.max(0, it.n - Object.keys(loggedByIdx(s, it.ex)).length)),
    week = {},
    here = {},
    weak = brainProfile().weak || [],
    small = i => ex[i].kind !== "c",
    count = (map, ids, n) => ids.forEach((m, q) => (map[m] = (map[m] || 0) + n * (q ? 0.5 : 1)));
  setsIn(addDays(s.d, -6), s.d).forEach(x => count(x.sessionId === s.id ? here : week, tagsOf(x.exId), 1));
  // a muscle that got little work this week counts more, a weak point too, the small extras less
  const need = m =>
    ((week[m] || 0) < 4 ? 1.35 : (week[m] || 0) < 10 ? 1.1 : 0.9) *
    (weak.includes(m) ? 1.2 : ["Neck", "Forearms", "Abs", "Obliques"].includes(m) ? 0.65 : 1);
  const pairsOf = n => {
    const used = {},
      out = [];
    for (let a = 0; a < N; a++)
      for (let b = a + 1; b < N && !used[a]; b++)
        if (n[a] && n[b] && !used[b] && small(a) && small(b) && !tags[a].some(m => tags[b].includes(m))) {
          used[a] = used[b] = 1;
          out.push([a, b]);
        }
    return out;
  };
  // a set, its rest, a good minute to change the machine, three minutes to warm up; a pair saves time because the rests overlap
  const time = n =>
    n.reduce((t, k, i) => t + (k ? 1.2 + k * min[i] : 0), Object.keys(here).length ? 0 : 3) -
    pairsOf(n).reduce((t, [a, b]) => t + Math.min(n[a], n[b]) * 0.42 * (min[a] + min[b]), 0);
  // what one more set is worth: the first sets of a muscle count most
  const worth = (n, i) => {
    const h = Object.assign({}, here);
    n.forEach((k, j) => count(h, tags[j], k));
    return tags[i].reduce((t, m, q) => t + ((q ? 0.5 : 1) * need(m)) / (1 + 0.55 * (h[m] || 0)), 0);
  };
  const n = items.map(() => 0),
    big = items.findIndex((it, i) => left[i] && !small(i));
  if (big >= 0) n[big] = Math.min(2, left[big]); // the first big lift always stays
  for (;;) {
    let best = -1,
      step = 1,
      top = 0;
    const t0 = time(n);
    for (let i = 0; i < N; i++) {
      if (n[i] >= left[i]) continue;
      // a new exercise comes in with two sets: walking to a machine for one set is a waste of time
      const add = n[i] ? 1 : Math.min(2, left[i]),
        m = n.slice();
      m[i] += add;
      const t1 = time(m);
      if (t1 > minutes) continue;
      const half = n.slice();
      half[i]++;
      const v = (worth(n, i) + (add > 1 ? worth(half, i) : 0)) / Math.max(0.4, t1 - t0);
      if (v > top) {
        top = v;
        best = i;
        step = add;
      }
    }
    if (best < 0) break;
    n[best] += step;
  }
  return { n, pairs: pairsOf(n), minutes: Math.round(time(n)), same: n.every((k, i) => k === left[i]) };
}

// Plays the card: the shorter plan becomes the plan of this workout only. Sets already done stay, his weekly plan is not touched.
function playTrumpCard(minutes) {
  const s = activeSession();
  if (!s || trumpOn(s) || !trumpCardsLeft(s.d)) return false;
  const P = trumpPlan(s, minutes),
    label = {},
    move = {},
    keep = [];
  P.pairs.forEach(([a, b], q) => (label[a] = label[b] = "ABCDEFGH"[q]));
  s.items.forEach((it, i) => {
    const done = Object.keys(loggedByIdx(s, it.ex)).length;
    if (!done && !P.n[i]) return;
    move[i] = keep.length;
    const x = Object.assign({}, it, { n: done + P.n[i], trump: minutes });
    delete x.ss;
    if (label[i]) x.ss = label[i];
    keep.push(x);
  });
  if (!keep.length) return false;
  const before = openExercise,
    warm = before < 0,
    end = before >= s.items.length;
  // numbers typed but not ticked yet are kept by the place of the exercise in the list, and that place has moved
  [typedSets, pendingRir, plannedDrops, padValues].forEach(map => {
    const moved = {};
    Object.keys(map).forEach(key => {
      const drop = key.startsWith("dr:"),
        head = (drop ? "dr:" : "") + s.id + ":";
      if (!key.startsWith(head)) return;
      const rest = key.slice(head.length).split(":"),
        to = move[rest[0]];
      if (to != null) moved[head + [to].concat(rest.slice(1)).join(":")] = map[key];
      delete map[key];
    });
    Object.assign(map, moved);
  });
  editItems(items => items.splice(0, items.length, ...keep));
  const now = activeSession(),
    open = move[before],
    next = now.items.findIndex((it, i) => !exDone(now, i));
  openExercise = warm ? -1 : end ? now.items.length : open != null ? open : next < 0 ? 0 : next;
  return true;
}
