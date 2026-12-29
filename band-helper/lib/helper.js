// NitFit's helper: the page sends a pass and asks for a day, the helper asks Garmin and sends back the day in NitFit's own shape.
// It keeps nothing and writes nothing down. Everything comes as POST, so no key, pass or number ever stands in an address or a log.
//
//   { do: "connect", key }                 -> { pass }
//   { do: "day", pass, date, night }       -> { day, missing, pass? }     one day with its curves. night: false leaves the night out (it no longer changes)
//   { do: "days", pass, from, to }         -> { days, missing, pass? }    28 days at most, one number for each thing
//   a pass in an answer is a new one: keep it and forget the old one
//   no luck: { error }                     key: Garmin doesn't take the key (it ran out, was deleted or typed wrong)   pass: not one of ours
//                                          busy: asked too often, wait says for how many seconds   garmin: Garmin is down   ask: a wrong question
import { getToken, askAll, PLACES, Refused } from "./garmin.js";
import { makePass, openPass } from "./pass.js";
import { dayFrom, daysFrom, startsBeforeMidnight } from "./shape.js";

const STATUS = { key: 401, pass: 401, busy: 429, garmin: 502, ask: 400, origin: 403 };
const HOUR = 3600000;
const isDate = d => typeof d === "string" && /^20\d\d-\d\d-\d\d$/.test(d) && new Date(d + "T00:00:00Z").toISOString().slice(0, 10) === d;
const realDate = d => {
  try {
    return isDate(d);
  } catch (_) {
    return false;
  }
};
export const shift = (d, n) => new Date(Date.parse(d + "T00:00:00Z") + n * 86400000).toISOString().slice(0, 10);

export async function answer(request, env, fetcher = fetch, now = Date.now()) {
  const home = env.PAGE_ORIGIN || "https://nitpaudel.github.io",
    say = (status, body) =>
      new Response(body == null ? null : JSON.stringify(body), {
        status,
        headers: {
          "Access-Control-Allow-Origin": home,
          "Access-Control-Allow-Methods": "POST",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "86400",
          "Cache-Control": "no-store",
          "Content-Type": "application/json",
          "X-Content-Type-Options": "nosniff",
          Vary: "Origin",
        },
      }),
    no = (why, more) => say(STATUS[why], Object.assign({ error: why }, more));
  if (request.headers.get("origin") !== home) return no("origin"); // other pages have no business here
  if (request.method === "OPTIONS") return say(204);
  if (request.method !== "POST") return no("ask");
  let q;
  try {
    const text = await request.text();
    if (text.length > 30000) return no("ask");
    q = JSON.parse(text);
  } catch (_) {
    return no("ask");
  }
  if (!q || typeof q !== "object") return no("ask");

  try {
    if (q.do === "connect") {
      const key = typeof q.key === "string" ? q.key.trim() : "";
      if (!/^[\x21-\x7e]{8,8000}$/.test(key)) return no("key");
      const t = await getToken(key, fetcher);
      return say(200, { pass: await makePass({ key, token: t.token, until: t.until, since: now }, env.PASS_SECRET) });
    }
    const wantsDay = q.do === "day" && realDate(q.date),
      wantsDays = q.do === "days" && realDate(q.from) && realDate(q.to) && q.from <= q.to && shift(q.from, 27) >= q.to;
    if (!wantsDay && !wantsDays) return no("ask");
    const who = await openPass(q.pass, env.PASS_SECRET, now);
    if (!who) return no("pass");

    let fresh = false;
    const renew = async () => {
      Object.assign(who, await getToken(who.key, fetcher));
      fresh = true;
    };
    // a token that ends within the hour is changed for a new one, like Garmin's own program does it. Right after that it is as new as it gets
    if (who.until - now < HOUR) await renew();
    const work = () => (wantsDay ? oneDay(q, who.token, fetcher) : manyDays(q, who.token, fetcher));
    let out;
    try {
      out = await work();
    } catch (e) {
      if (e.why !== "token" || fresh) throw e;
      await renew(); // Garmin threw the token away early
      out = await work();
    }
    if (fresh) out.pass = await makePass(who, env.PASS_SECRET);
    return say(200, out);
  } catch (e) {
    if (!(e instanceof Refused)) return no("garmin", { odd: true }); // an answer that nobody expected. What it was is not told
    return e.why === "busy" ? no("busy", { wait: e.wait }) : no(e.why === "token" ? "key" : e.why);
  }
}

async function oneDay({ date: d, night }, token, fetcher) {
  const Q = { summary: PLACES.summary(d), heart: PLACES.heart(d), energy: PLACES.energy(d), workouts: PLACES.workouts(d, d) };
  if (night !== false)
    Object.assign(Q, {
      sleep: PLACES.sleep(d),
      hrv: PLACES.hrv(d),
      oxygen: PLACES.oxygen(d),
      vo2: PLACES.vo2(shift(d, -27), d),
      fitAge: PLACES.fitAge(d),
    });
  Q.zones = PLACES.zones();
  const { got, missing } = await askAll(Q, token, fetcher);
  // the hours before midnight stand in the day before
  if (got.sleep && startsBeforeMidnight(got.sleep, d)) {
    const more = await askAll({ heartBefore: PLACES.heart(shift(d, -1)) }, token, fetcher).catch(e => {
      if (e.why === "garmin") return { got: {} };
      throw e;
    });
    Object.assign(got, more.got);
  }
  return { day: dayFrom(d, got, night !== false), missing };
}
async function manyDays({ from, to }, token, fetcher) {
  const Q = {};
  ["summaries", "sleeps", "hrvs", "vo2", "workouts"].forEach(n => (Q[n] = PLACES[n](from, to)));
  const { got, missing } = await askAll(Q, token, fetcher);
  return { days: daysFrom(from, to, got), missing };
}
