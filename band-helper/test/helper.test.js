import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { answer } from "../lib/helper.js";
import { openPass } from "../lib/pass.js";
import { evenly, moment } from "../lib/shape.js";
import { fakeGarmin, newFake } from "./fake-garmin.js";

const HOME = "https://nitpaudel.github.io",
  env = { PASS_SECRET: randomBytes(32).toString("base64") };
async function ask(fake, body, more = {}) {
  const r = await answer(
    new Request("https://helper.test/api/band", {
      method: "POST",
      headers: { Origin: more.origin || HOME },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
    more.env || env,
    fakeGarmin(fake),
    more.now
  );
  const text = await r.text();
  return { status: r.status, text, headers: r.headers, ...(text ? JSON.parse(text) : {}) };
}
const connect = async fake => (await ask(fake, { do: "connect", key: " " + fake.key + "\n" })).pass;

test("a good key gives a pass, and the key can't be read in it", async () => {
  const f = newFake(),
    r = await ask(f, { do: "connect", key: f.key });
  assert.equal(r.status, 200);
  assert.ok(!r.text.includes(f.key) && !Buffer.from(r.pass.split(".")[2], "base64url").toString("latin1").includes(f.key));
  assert.equal((await openPass(r.pass, env.PASS_SECRET)).key, f.key);
  assert.equal(r.headers.get("cache-control"), "no-store");
});
test("a wrong key, no key and odd keys are turned away", async () => {
  for (const key of ["another-key", "", undefined, 5, "two words here", "line\nbreak-inside-key"]) {
    const r = await ask(newFake(), { do: "connect", key });
    assert.deepEqual([r.status, r.error], [401, "key"]);
  }
});
test("without a pass, or with a changed, old or foreign one, nobody sees a number and Garmin isn't even asked", async () => {
  const f = newFake(),
    pass = await connect(f),
    n = f.asked.length,
    changed = pass.slice(0, -4) + (pass.endsWith("AAAA") ? "BBBB" : "AAAA");
  for (const p of [undefined, "", "1.x.y", changed, {}, "a".repeat(25000)]) {
    const r = await ask(f, { do: "day", pass: p, date: "2026-06-10" });
    assert.deepEqual([r.status, r.error], [401, "pass"]);
  }
  assert.equal(
    (await ask(f, { do: "day", pass, date: "2026-06-10" }, { env: { PASS_SECRET: randomBytes(32).toString("base64") } })).error,
    "pass"
  );
  assert.equal((await ask(f, { do: "day", pass, date: "2026-06-10" }, { now: Date.now() + 371 * 86400000 })).error, "pass");
  assert.equal(f.asked.length, n);
});
test("only NitFit's own page is answered", async () => {
  const r = await ask(newFake(), { do: "connect", key: "fake-key-for-tests" }, { origin: "https://bad.example" });
  assert.equal(r.status, 403);
  assert.equal(r.headers.get("access-control-allow-origin"), HOME);
  const pre = await answer(new Request("https://helper.test/api/band", { method: "OPTIONS", headers: { Origin: HOME } }), env);
  assert.equal(pre.status, 204);
  assert.equal((await answer(new Request("https://helper.test/api/band", { headers: { Origin: HOME } }), env)).status, 400);
  assert.equal((await answer(new Request("https://helper.test/api/band"), env)).status, 403);
});
test("wrong questions are refused before Garmin is asked", async () => {
  const f = newFake(),
    pass = await connect(f),
    n = f.asked.length;
  for (const q of [
    "not json",
    "null",
    {},
    { do: "day", pass, date: "2026-02-31" },
    { do: "day", pass, date: "../../x" },
    { do: "day", pass },
    { do: "days", pass, from: "2026-01-01", to: "2026-03-01" },
    { do: "days", pass, from: "2026-02-01", to: "2026-01-01" },
    { do: "all", pass },
  ])
    assert.equal((await ask(f, q)).status, 400);
  assert.equal(f.asked.length, n);
});
test("a day comes in NitFit's shape, on his own clock", async () => {
  const f = newFake(),
    r = await ask(f, { do: "day", pass: await connect(f), date: "2026-06-10" }), // a Wednesday
    { night: n, day: d } = r.day;
  assert.deepEqual(r.missing, []);
  assert.ok(n.bed > 22 && n.bed < 24 && n.up > 30 && n.up < 31, "in bed about eleven, up about half past six");
  assert.equal(n.inBed, n.asleep + 24);
  assert.equal(n.min.deep + n.min.rem + n.min.light, n.asleep);
  assert.deepEqual([n.need, n.score, n.wakes, n.oxLow, n.breaks, n.nap, n.napAt, n.br], [500, 84, 2, 91, 1, 25, 14, 14.3]);
  assert.equal(n.curves.hr.length, Math.ceil(n.inBed / 5));
  assert.ok(
    n.curves.hr.every(b => b > 50 && b < 60),
    "the hours before midnight are taken from the day before"
  );
  assert.ok(n.curves.hrv.length > 80 && n.curves.ox.every(v => v >= 95 && v <= 98));
  assert.equal(d.heart.length, 288);
  assert.deepEqual(d.off, [[540, 630]], "the hole from 9 to 10:30 is named");
  assert.ok(d.heart[18 * 12 + 3] > 110 && d.heart[17 * 12] < 85, "the workout is at six in the evening");
  assert.equal(d.energy.length, 48);
  assert.ok(d.energy[13] > d.energy[2] && d.energy[13] > d.energy[40]);
  assert.deepEqual(
    [d.steps, d.km, d.kcal, d.active, d.rest, d.maxHeart, d.zoneMin, d.vo2, d.fitAge, d.sat, d.stressAvg],
    [8123, 6.01, 2380, 610, 53, 196, 45, 47.2, 25, 570, 31]
  );
  assert.deepEqual(d.stressSplit, [480, 240, 120, 30]);
  assert.ok(d.zones[0] + d.zones[1] >= 55);
  const w = d.workouts[0];
  assert.deepEqual([w.kind, w.at, w.min, w.avg, w.max, w.reps, w.load], ["Strength", 1080, 60, 128, 140, 168, 71]);
  assert.deepEqual(w.zones, [5, 40, 13, 1, 0]);
  assert.ok(w.heart.length >= 58);
});
test("what the key doesn't give is left out and never made up", async () => {
  const f = newFake(),
    { night: n, day: d } = (await ask(f, { do: "day", pass: await connect(f), date: "2026-06-10" })).day;
  ["seg", "temp", "fall", "stir", "brBy", "hrvDeep"].forEach(k => assert.ok(!(k in n), k));
  ["stress", "hours", "quarters", "burn"].forEach(k => assert.ok(!(k in d), k));
});
test("names, places and maps never leave the helper", async () => {
  const f = newFake(),
    pass = await connect(f);
  for (const q of [
    { do: "day", pass, date: "2026-06-10" },
    { do: "days", pass, from: "2026-06-01", to: "2026-06-28" },
  ])
    assert.ok(!/PRIVATE|Latitude|userProfile|activityId/.test((await ask(f, q)).text));
});
test("a second look at today leaves the night alone", async () => {
  const f = newFake(),
    pass = await connect(f);
  f.asked = [];
  const r = await ask(f, { do: "day", pass, date: "2026-06-10", night: false });
  assert.ok(!r.day.night && r.day.day.steps);
  assert.equal(f.asked.length, 5);
});
test("many days at once", async () => {
  const f = newFake({ first: "2026-06-05" }),
    pass = await connect(f);
  f.asked = [];
  const r = await ask(f, { do: "days", pass, from: "2026-06-01", to: "2026-06-28" }),
    D = Object.keys(r.days);
  assert.deepEqual([D.length, D[0], f.asked.length], [24, "2026-06-05", 5]);
  const x = r.days["2026-06-10"];
  assert.ok(x.night.asleep > 380 && x.night.hrv > 60 && x.day.steps > 5000 && x.day.workouts.length === 1 && x.day.vo2 === 47.2);
  assert.deepEqual(x.day.stressSplit, [450, 210, 180, 30]);
  assert.deepEqual((await ask(f, { do: "days", pass, from: "2026-04-01", to: "2026-04-28" })).days, {});
});
test("one closed door at Garmin costs only that part", async () => {
  const f = newFake(),
    pass = await connect(f);
  f.refuse = { spo2acclimation: 403, "hrv-service": 500 };
  const r = await ask(f, { do: "day", pass, date: "2026-06-10" });
  assert.deepEqual([r.status, r.missing.sort()], [200, ["hrv", "oxygen"]]);
  assert.ok(r.day.day.steps && !r.day.night.hrv && !r.day.night.curves.ox);
});
test("asked too often: it stops and says how long to wait", async () => {
  const f = newFake(),
    pass = await connect(f);
  f.refuse = { usersummary: 429 };
  const r = await ask(f, { do: "day", pass, date: "2026-06-10" });
  assert.deepEqual([r.status, r.error, r.wait], [429, "busy", 120]);
});
test("Garmin is down, and none of its words are passed on", async () => {
  const f = newFake(),
    pass = await connect(f);
  f.refuse = { service: 503 };
  const r = await ask(f, { do: "day", pass, date: "2026-06-10" });
  assert.deepEqual([r.status, r.error], [502, "garmin"]);
  assert.ok(!r.text.includes("private words"));
});
test("the token is used all day, changed when it is about to end, and when Garmin throws it away early", async () => {
  const f = newFake(),
    pass = await connect(f),
    q = { do: "day", pass, date: "2026-06-10" };
  assert.ok(!(await ask(f, q)).pass);
  assert.equal(f.tokens, 1);
  const late = await ask(f, q, { now: Date.now() + 23.5 * 3600000 });
  assert.ok(late.pass && late.day.day.steps);
  assert.equal(f.tokens, 2);
  f.spoil = 1; // the first token no longer works
  const again = await ask(f, q);
  assert.ok(again.pass && again.day.day.steps);
  assert.equal((await ask(f, Object.assign({}, q, { pass: again.pass }))).status, 200);
});
test("the key ran out or he deleted it", async () => {
  const f = newFake(),
    pass = await connect(f);
  f.key = "gone";
  f.spoil = 99;
  assert.deepEqual((await ask(f, { do: "day", pass, date: "2026-06-10" })).error, "key");
});
test("empty and strange answers don't break it", async () => {
  const f = newFake({ first: "2027-01-01" }),
    pass = await connect(f),
    real = fakeGarmin(f);
  for (const odd of [
    null,
    [],
    {},
    "x",
    3,
    [null],
    { data: null },
    [{}],
    { heartRateValues: [[null, null], 5, null], sleepScores: null, movement: "{{" },
  ]) {
    const go = (url, o) => (/token$/.test(url) ? real(url, o) : Promise.resolve(Response.json(odd)));
    for (const q of [
      { do: "day", pass, date: "2026-06-10" },
      { do: "days", pass, from: "2026-06-01", to: "2026-06-28" },
    ]) {
      const r = await answer(
        new Request("https://helper.test/", { method: "POST", headers: { Origin: HOME }, body: JSON.stringify(q) }),
        env,
        go
      );
      assert.equal(r.status, 200, JSON.stringify(odd) + (await r.text()));
    }
  }
});
test("a missing secret opens nothing", async () => {
  const f = newFake();
  assert.equal((await ask(f, { do: "connect", key: f.key }, { env: {} })).status, 502);
});
test("moments and holes", () => {
  const t = Date.UTC(2026, 7, 31, 17, 1, 18);
  [t, t / 1000, "2026-08-31 17:01:18", "2026-08-31T17:01:18.0", "2026-08-31T17:01:18.000Z", { date: "2026-08-31T17:01:18Z" }].forEach(v =>
    assert.equal(moment(v), t)
  );
  [null, undefined, "", "string", 0, {}].forEach(v => assert.equal(moment(v), null));
  assert.deepEqual(
    evenly(
      [
        [0, 10],
        [900000, 40],
      ],
      0,
      3600000,
      5
    ),
    { V: [10, 20, 30, 40], off: [] }
  );
  assert.equal(evenly([], 0, 3600000, 5), null);
});
