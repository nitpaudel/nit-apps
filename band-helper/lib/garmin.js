// Talks to Garmin's Personal API. Addresses and names are from Garmin's own pages (developer.garmin.com, Personal API, read on 29 Dec 2026).
// The key is only good for getting a token, and the token works for a day.
const HOME = "https://personal.connectapi.garmin.com";
const TOKEN = "/personalapitoken-service/personal-api/personal-api-key/token";
const PATIENCE = 15000;

// why it didn't work: "key" (Garmin doesn't take the key), "busy" (asked too often), "garmin" (Garmin is down or slow)
export class Refused extends Error {
  constructor(why, wait) {
    super(why);
    this.why = why;
    this.wait = wait;
  }
}
const waitOf = r => {
  const s = Number(r.headers.get("retry-after"));
  return s > 0 ? Math.min(s, 86400) : 900;
};
async function ask(fetcher, path, options) {
  let r;
  try {
    r = await fetcher(HOME + path, Object.assign({ redirect: "error", signal: AbortSignal.timeout(PATIENCE) }, options));
  } catch (_) {
    throw new Refused("garmin"); // the reason is never passed on: it could hold the address or more
  }
  if (r.status === 429) throw new Refused("busy", waitOf(r));
  if (r.status >= 500) throw new Refused("garmin");
  return r;
}

// a token looks like a.b.c, and the middle part says when it ends
function endOf(token) {
  try {
    const end = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString()).exp * 1000;
    return end > 0 ? end : 0;
  } catch (_) {
    return 0;
  }
}
export async function getToken(key, fetcher) {
  const r = await ask(fetcher, TOKEN, { method: "POST", headers: { Accept: "*/*", Authorization: "ApiKey " + key } });
  if (!r.ok) throw new Refused("key");
  const token = (await r.text()).trim().replace(/^"|"$/g, ""),
    until = endOf(token);
  if (!until) throw new Refused("garmin");
  return { token, until };
}

const range = (a, b) => "startDate=" + a + "&endDate=" + b;
export const PLACES = {
  // one day
  summary: d => "/usersummary-service/usersummary/daily?calendarDate=" + d,
  heart: d => "/wellness-service/wellness/dailyHeartRate?date=" + d,
  energy: d => "/wellness-service/wellness/bodyBattery/reports/daily?" + range(d, d) + "&chunks=48",
  sleep: d => "/sleep-service/sleep/dailySleep?date=" + d,
  hrv: d => "/hrv-service/hrv/" + d,
  oxygen: d => "/wellness-service/wellness/daily/spo2acclimation/" + d,
  fitAge: d => "/fitnessage-service/fitnessage/v2/" + d,
  // from one day to another
  summaries: (a, b) => "/usersummary-service/v2/dailysummaries?" + range(a, b), // a year at most
  sleeps: (a, b) => "/sleep-service/sleep/dailySleepSummariesByDate?" + range(a, b), // 31 days at most
  hrvs: (a, b) => "/hrv-service/hrv/daily/" + a + "/" + b,
  vo2: (a, b) => "/metrics-service/metrics/maxmet/daily/" + a + "/" + b,
  workouts: (a, b) => "/activitylist-service/activities/search/activities?start=0&limit=200&" + range(a, b),
  zones: () => "/biometric-service/heartRateZones/v2",
};

// Several questions at once, three at a time. A question that Garmin has no answer to gives null and is named in "missing", so one closed door
// doesn't cost him the rest of the day
export async function askAll(questions, token, fetcher) {
  const names = Object.keys(questions),
    got = {},
    missing = [];
  let next = 0,
    stop = null;
  const worker = async () => {
    while (next < names.length && !stop) {
      const n = names[next++];
      try {
        const r = await ask(fetcher, questions[n], { headers: { Accept: "application/json", Authorization: "Bearer " + token } });
        if (r.status === 401) throw new Refused("token");
        const text = r.ok && r.status !== 204 ? await r.text() : "";
        got[n] = text ? JSON.parse(text) : null;
        if (!r.ok && r.status !== 404) missing.push(n);
      } catch (e) {
        got[n] = null;
        if (e.why === "busy" || e.why === "token") stop = e;
        else missing.push(n);
      }
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  if (stop) throw stop;
  if (missing.length === names.length) throw new Refused("garmin");
  return { got, missing };
}
