// Example weeks for the hidden test address ?demo=1. They live in memory only: nothing here ever writes to the log.

const textHash = s => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
};
function demoStartWeight(exId) {
  const e = getEx(exId) || {},
    eq = e.eq || "";
  if (eq === "bw") return 0;
  const band = eq === "db" ? [7.5, 22.5] : eq === "cable" ? [15, 45] : eq === "bar" ? [20, 60] : [20, 55];
  const v = band[0] + textHash(exId) * (band[1] - band[0]);
  return Math.round(v / 2.5) * 2.5;
}
function demoFill() {
  if (!DEMO || Object.keys(S.sessions).length) return;
  const d = today(),
    WEEKS = 52;
  let n = 0;
  for (let back = WEEKS * 7; back >= 0; back--) {
    const x = addDays(d, -back),
      dk = dayKeyFor(x);
    if (!dk || !planFor(dk).length) continue;
    if (back && textHash(x + "skip") < 0.18) continue; // a few missed days, like real life
    const week = Math.floor((WEEKS * 7 - back) / 7);
    const items = itemsForDay(dk, x),
      sid = "demo-" + x;
    const mins = 48 + Math.round(textHash(x + "t") * 28);
    S.sessions[sid] = {
      id: sid,
      d: x,
      dayKey: dk,
      name: DAYS[dk].name,
      demo: 1,
      startTs: x + "T06:10:00.000Z",
      endTs:
        x + "T" + String(6 + Math.floor((10 + mins) / 60)).padStart(2, "0") + ":" + String((10 + mins) % 60).padStart(2, "0") + ":00.000Z",
      items: items.map(i => ({ ex: i.ex, sets: i.n, r: i.r })),
    };
    S.bySession[sid] = [];
    items.forEach((it, ii) => {
      if (textHash(x + it.ex) < 0.1) return; // the odd exercise skipped
      const e = getEx(it.ex) || {},
        lo = (it.r || e.r || [8, 12])[0],
        hi = (it.r || e.r || [8, 12])[1];
      const kg = demoStartWeight(it.ex) + Math.floor(week / 8) * 2.5;
      const lazy = textHash(x + "lz"); // how hard that day felt
      const drop = textHash(x + it.ex + "d") < 0.24 ? 1 + Math.round(textHash(x + it.ex + "d2")) : 0;
      const bonus = textHash(x + it.ex + "b") > 0.91 ? 1 : 0;
      const nSets = Math.max(1, it.n - drop + bonus);
      for (let s = 0; s < nSets; s++) {
        const id = sid + "-" + n++;
        S.sets[id] = {
          id,
          d: x,
          ts: new Date(Date.parse(x + "T06:12:00.000Z") + ((S.bySession[sid].length * (mins - 6)) / 26) * 60000).toISOString(),
          sessionId: sid,
          exId: it.ex,
          idx: s,
          kg: kg ? Math.round((kg + s * 2.5) * 2) / 2 : 0,
          reps: Math.max(4, Math.round(hi - s - textHash(id) * 2)),
          p: 0,
          note: "",
          rir: Math.min(5, Math.round(textHash(id + "r") * 1.8 + lazy * 3.6)),
          w: false,
          q: "clean",
        };
        S.bySession[sid].push(id);
        (S.byEx[it.ex] = S.byEx[it.ex] || []).push(id);
      }
    });
    if (!S.bySession[sid].length) {
      delete S.sessions[sid];
      delete S.bySession[sid];
    }
  }
  // today Nit felt good and threw in two extra exercises of his own
  const tsid = "demo-" + d;
  if (S.sessions[tsid]) {
    const planned = {};
    (S.sessions[tsid].items || []).forEach(i => {
      planned[i.ex] = 1;
    });
    const spare = Object.keys(EXMAP)
      .filter(k => !planned[k])
      .slice(0, 2);
    spare.forEach(ex => {
      const kg = demoStartWeight(ex) || 0;
      for (let s = 0; s < 3; s++) {
        const id = tsid + "-x" + ex + s;
        S.sets[id] = {
          id,
          d,
          ts: d + "T07:20:00.000Z",
          sessionId: tsid,
          exId: ex,
          idx: s,
          kg: kg ? Math.round(kg * 2) / 2 : 0,
          reps: 10 - s,
          p: 0,
          note: "",
          rir: s === 2 ? 0 : 1,
          w: false,
          q: "clean",
        };
        S.bySession[tsid].push(id);
        (S.byEx[ex] = S.byEx[ex] || []).push(id);
      }
    });
  }
  // weigh-ins most mornings, waist once a week
  for (let back = WEEKS * 7; back >= 0; back--) {
    const x = addDays(d, -back);
    if (!back || textHash(x + "w") < 0.26) continue;
    const kg = 63.4 + ((WEEKS * 7 - back) / (WEEKS * 7)) * 1.9 + (textHash(x + "n") - 0.5) * 0.7;
    S.weights[x] = { id: "demo-w-" + x, d: x, kg: Math.round(kg * 10) / 10, bf: null, demo: 1 };
    if (dow(x) === 6)
      S.waists[x] = { id: "demo-t-" + x, d: x, inch: Math.round((31.6 - ((WEEKS * 7 - back) / (WEEKS * 7)) * 0.9) * 10) / 10, demo: 1 };
  }
}
