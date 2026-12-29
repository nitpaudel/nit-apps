// A made-up Garmin for the tests: the addresses, names and shapes of Garmin's own pages, with invented numbers. No real person, no real key.
// "fake" says how it behaves: { key, tokens (how many it gave), asked: [paths], refuse: { "part of a path": status }, tokenLife (seconds), clock (hours) }
const TOKEN = "/personalapitoken-service/personal-api/personal-api-key/token";
const DAY = 86400000,
  t0 = d => Date.parse(d + "T00:00:00Z"),
  days = (a, b) => {
    const L = [];
    for (let t = t0(a); t <= t0(b); t += DAY) L.push(new Date(t).toISOString().slice(0, 10));
    return L;
  },
  wave = (d, k) => Math.round(Math.sin(t0(d) / DAY + k) * 4);

export const newFake = more =>
  Object.assign({ key: "fake-key-for-tests", tokens: 0, asked: [], refuse: {}, tokenLife: 86400, clock: 5.75, first: "2026-01-01", now: null, spoil: 0 }, more);

export function fakeGarmin(fake) {
  const hour = 3600000,
    sleep = d => {
      const a = t0(d) - hour + wave(d, 1) * 60000 * 5, // about eleven in the evening, on his clock
        b = t0(d) + 6.5 * hour + wave(d, 2) * 60000 * 5,
        g = t => t - fake.clock * hour,
        awake = 24 * 60,
        all = (b - a) / 1000;
      return {
        id: 1, userProfilePK: 1, calendarDate: d,
        sleepTimeSeconds: all - awake, napTimeSeconds: 1500,
        sleepStartTimestampGMT: g(a), sleepEndTimestampGMT: g(b), sleepStartTimestampLocal: a, sleepEndTimestampLocal: b,
        deepSleepSeconds: 5400, remSleepSeconds: 6000, lightSleepSeconds: all - awake - 11400, awakeSleepSeconds: awake,
        averageSpO2Value: 96.2, lowestSpO2Value: 91, averageRespirationValue: 14.3, awakeCount: 2, avgHeartRate: 54 + wave(d, 3) / 2,
        sleepScores: { overall: { value: 84, qualifierKey: "GOOD" } },
        sleepNeed: { calendarDate: d, baseline: 480, actual: 500 },
        dailyNapDTOS: [{ calendarDate: d, napTimeSec: 1500, napStartTimestampGMT: new Date(g(t0(d) + 14 * hour)).toISOString() }],
        breathingDisruptionSeverity: "LOW",
      };
    },
    hrv = d => ({ calendarDate: d, weeklyAvg: 65, lastNightAvg: 66 + wave(d, 4), lastNight5MinHigh: 92, status: "BALANCED" }),
    end = d => Math.min(t0(d) + DAY, fake.now == null ? Infinity : fake.now), // today is not over
    stamps = d => ({
      startTimestampGMT: { date: new Date(t0(d) - fake.clock * hour).toISOString(), localDate: d },
      startTimestampLocal: { date: new Date(t0(d)).toISOString(), localDate: d },
    }),
    heart = d => {
      const V = [];
      for (let t = t0(d); t < end(d); t += 120000) {
        const h = (t - t0(d)) / hour,
          hole = h >= 9 && h < 10.5, // the band lay on the table
          lift = h >= 18 && h < 19;
        V.push([t - fake.clock * hour, hole ? null : Math.round(h < 7 || h > 22.5 ? 54 : lift ? 128 + 12 * Math.sin(t / 200000) : 72 + 8 * Math.sin(h * 2))]);
      }
      return Object.assign({ calendarDate: { localDate: d }, maxHeartRate: 141, minHeartRate: 50, restingHeartRate: 53 }, stamps(d), {
        heartRateValueDescriptors: [{ index: 0, key: "timestamp" }, { index: 1, key: "heartrate" }],
        heartRateValues: V,
      });
    },
    workout = d => ({
      activityId: 7, activityName: "PRIVATE NAME", startTimeLocal: d + " 18:00:00", locationName: "PRIVATE PLACE", startLatitude: 27.7, startLongitude: 84.4,
      ownerFullName: "PRIVATE PERSON", activityType: { typeId: 13, typeKey: "strength_training" }, duration: 3500, elapsedDuration: 3600,
      averageHR: 128, maxHR: 140, calories: 310, distance: 0, activityTrainingLoad: 71.4, aerobicTrainingEffect: 2.34, anaerobicTrainingEffect: 1.1,
      totalReps: 168, hrTimeInZone_1: 300.5, hrTimeInZone_2: 2400, hrTimeInZone_3: 800, hrTimeInZone_4: 60, hrTimeInZone_5: 0,
    }),
    answers = [
      [/^\/usersummary-service\/usersummary\/daily\?calendarDate=(.+)$/, d => ({
        totalKilocalories: 2380, activeKilocalories: 610, totalSteps: 8123, totalDistanceMeters: 6010, sedentarySeconds: 34200, moderateIntensityMinutes: 21,
        vigorousIntensityMinutes: 12, maxHeartRate: 141, restingHeartRate: 53, averageStressLevel: 31, restStressDuration: 28800, lowStressDuration: 14400,
        mediumStressDuration: 7200, highStressDuration: 1800, abnormalHeartRateAlertsCount: 0, avgWakingRespirationValue: 15.4, calendarDate: d,
      })],
      [/^\/wellness-service\/wellness\/dailyHeartRate\?date=(.+)$/, heart],
      [/^\/wellness-service\/wellness\/bodyBattery\/reports\/daily\?startDate=(.+)&endDate=.+&chunks=48$/, d => {
        const V = [];
        for (let t = t0(d); t < end(d); t += 1800000) {
          const h = (t - t0(d)) / hour,
            e = h < 6.5 ? 40 + h * 7 : 86 - (h - 6.5) * 4;
          V.push([t + 60000 - fake.clock * hour, Math.round(e) - 1], [t + 900000 - fake.clock * hour, Math.round(e) + 1]);
        }
        return [{
          date: d, charged: 45, drained: 60,
          startTimestampGMT: new Date(t0(d) - fake.clock * hour).toISOString().replace("Z", ""), startTimestampLocal: new Date(t0(d)).toISOString().replace("Z", ""),
          bodyBatteryValueDescriptorDTOList: [
            { bodyBatteryValueDescriptorIndex: 0, bodyBatteryValueDescriptorKey: "timestamp" }, { bodyBatteryValueDescriptorIndex: 1, bodyBatteryValueDescriptorKey: "bodyBatteryLevel" },
          ],
          bodyBatteryValuesArray: V,
        }];
      }],
      [/^\/sleep-service\/sleep\/dailySleep\?date=(.+)$/, sleep],
      [/^\/hrv-service\/hrv\/(\d[^/]+)$/, d => {
        const s = sleep(d),
          L = [];
        for (let t = s.sleepStartTimestampLocal; t < s.sleepEndTimestampLocal; t += 300000) L.push({ hrvValue: 60 + Math.round(10 * Math.sin(t / 3e6)), readingTimeLocal: new Date(t).toISOString().slice(0, 23) });
        return { hrvSummary: hrv(d), hrvReadings: L };
      }],
      [/^\/wellness-service\/wellness\/daily\/spo2acclimation\/(.+)$/, d => {
        const s = sleep(d),
          V = [];
        for (let t = s.sleepStartTimestampLocal; t < s.sleepEndTimestampLocal; t += 60000) V.push([t - fake.clock * hour, 95 + ((t / 60000) % 4)]);
        return Object.assign({ averageSpO2: 96, spO2SingleValuesDescriptorList: [{ spo2ValueDescriptorIndex: 0, spo2ValueDescriptorKey: "timestamp" }, { spo2ValueDescriptorIndex: 1, spo2ValueDescriptorKey: "spo2Reading" }], spO2SingleValues: V }, stamps(d));
      }],
      [/^\/fitnessage-service\/fitnessage\/v2\/(.+)$/, () => ({ chronologicalAge: 30, fitnessAge: 24.6 })],
      [/^\/usersummary-service\/v2\/dailysummaries\?startDate=(.+)&endDate=(.+)$/, (a, b) => ({
        data: days(a, b).filter(d => d >= fake.first).map(d => ({
          calendarDate: d, movement: { steps: { goal: 8000, value: 7000 + wave(d, 5) * 300, distanceInMeters: 5200 } }, calories: { burnedResting: 1700, burnedActive: 540, burnedTotal: 2240 },
          heartRate: { minValue: 49, maxValue: 139, restingValue: 54 + wave(d, 6) / 2 }, intensityMinutes: { goal: 150, moderate: 20, vigorous: 5 },
          stress: { avgLevel: 30 + wave(d, 7), maxLevel: 88, restDurationInMillis: 27000000, lowStressDurationInMillis: 12600000, mediumStressDurationInMillis: 10800000, highStressDurationInMillis: 1800000 },
        })),
      })],
      [/^\/sleep-service\/sleep\/dailySleepSummariesByDate\?startDate=(.+)&endDate=(.+)$/, (a, b) => days(a, b).filter(d => d >= fake.first).map(sleep)],
      [/^\/hrv-service\/hrv\/daily\/(.+)\/(.+)$/, (a, b) => ({ hrvSummaries: days(a, b).filter(d => d >= fake.first).map(hrv) })],
      [/^\/metrics-service\/metrics\/maxmet\/daily\/(.+)\/(.+)$/, a => [{ generic: { calendarDate: a, vo2MaxPreciseValue: 47.24, vo2MaxValue: 47 } }]],
      [/^\/activitylist-service\/activities\/search\/activities\?start=0&limit=200&startDate=(.+)&endDate=(.+)$/, (a, b) => days(a, b).filter(d => d >= fake.first && new Date(t0(d)).getUTCDay() % 2 && t0(d) + 19 * hour < end(d)).map(workout)],
      [/^\/biometric-service\/heartRateZones\/v2$/, () => [{ sport: "DEFAULT", trainingMethod: "HR_MAX", maxHeartRateUsed: 196, zone1Floor: 98 }]],
    ];
  return async (url, options = {}) => {
    const u = new URL(url),
      path = u.pathname + u.search,
      auth = (options.headers || {}).Authorization;
    if (u.origin !== "https://personal.connectapi.garmin.com") throw new Error("the helper went to another place: " + url);
    fake.asked.push(path);
    for (const [part, status] of Object.entries(fake.refuse)) if (path.includes(part)) return new Response("private words of Garmin", { status, headers: status === 429 ? { "Retry-After": "120" } : {} });
    if (path === TOKEN) {
      if (options.method !== "POST" || auth !== "ApiKey " + fake.key) return new Response("no", { status: 401 });
      fake.tokens++;
      const body = Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + fake.tokenLife, n: fake.tokens })).toString("base64url");
      return new Response("head." + body + ".sign");
    }
    const n = /^Bearer head\.(.+)\.sign$/.exec(auth || "");
    if (!n || JSON.parse(Buffer.from(n[1], "base64url")).n <= fake.spoil) return new Response("no", { status: 401 });
    for (const [re, make] of answers) {
      const m = re.exec(path);
      if (m) return Response.json(make(...m.slice(1)));
    }
    return new Response("nothing here", { status: 404 });
  };
}
