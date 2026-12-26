// Your band: what each of the four bands can fill. Here, and only here, stands that the numbers are samples until a band is linked.

// [id, name, Garmin CIRQA, Fitbit Air, WHOOP, Helio]: in = the band sends it, own = NitFit works it out, both, ask = not sure, no
const BAND_GIVES = [
  ["ready", "Recovery", "own", "own", "both", "own"],
  ["strain", "Strain", "own", "own", "both", "own"],
  ["sscore", "Sleep score", "in", "own", "in", "own"],
  ["check", "Your night against your usual", "own", "own", "own", "own"],
  ["learn", "Learning your normal", "own", "own", "in", "own"],
  ["energy", "Energy", "in", "no", "no", "ask"],
  ["stress", "Stress", "in", "no", "no", "ask"],
  ["levels", "Stress by level", "ask", "no", "no", "no"],
  ["sleep", "Time asleep", "in", "in", "in", "in"],
  ["stages", "Deep, light, dream, awake", "in", "in", "in", "ask"],
  ["chart", "Stages through the night", "ask", "in", "no", "ask"],
  ["need", "Sleep need", "in", "own", "in", "own"],
  ["debt", "Too little sleep", "own", "own", "in", "own"],
  ["bed", "To bed and up", "in", "in", "in", "in"],
  ["nap", "Naps", "in", "in", "in", "ask"],
  ["rhythm", "Same hours every night", "own", "own", "in", "own"],
  ["eff", "Time in bed you slept", "own", "own", "in", "ask"],
  ["wakes", "Times you woke up", "ask", "own", "in", "no"],
  ["hrv", "HRV", "in", "in", "in", "in"],
  ["normal", "HRV against your usual", "in", "own", "own", "own"],
  ["rest", "Resting heart rate", "in", "in", "in", "ask"],
  ["heart", "Heart rate all day", "in", "in", "no", "in"],
  ["top", "Highest and lowest heart", "in", "own", "in", "own"],
  ["zones", "Time in heart zones", "in", "own", "in", "own"],
  ["limits", "Where each zone starts", "in", "own", "own", "own"],
  ["alerts", "Heart alerts", "no", "in", "no", "no"],
  ["breath", "Breathing rate", "ask", "in", "in", "no"],
  ["breaks", "Changes in your breathing", "ask", "no", "no", "no"],
  ["ox", "Blood oxygen", "in", "in", "in", "in"],
  ["temp", "Skin temperature", "ask", "in", "in", "ask"],
  ["steps", "Steps", "in", "in", "in", "in"],
  ["km", "Distance", "in", "in", "no", "ask"],
  ["kcal", "Calories", "in", "in", "in", "in"],
  ["still", "Sitting still", "ask", "in", "no", "no"],
  ["load", "Training balance", "own", "own", "own", "own"],
  ["zmin", "Hard minutes", "in", "in", "own", "own"],
  ["vo2", "Fitness (VO2 max)", "in", "in", "no", "ask"],
  ["fitage", "Fitness age", "in", "no", "no", "no"],
  ["wos", "Workouts", "in", "in", "in", "in"],
  ["effect", "What a workout did for you", "in", "no", "no", "ask"],
  ["recover", "Hours of rest you need", "ask", "no", "no", "ask"],
  ["route", "Map of a run", "in", "ask", "no", "ask"],
  ["reps", "Reps the band counted", "ask", "no", "no", "ask"],
  ["swim", "Swim lengths", "ask", "in", "no", "no"],
  ["floors", "Floors", "no", "ask", "no", "no"],
  ["weight", "Weight", "in", "in", "in", "no"],
  ["water", "Water", "in", "in", "no", "no"],
  ["food", "Food", "in", "in", "no", "no"],
  ["period", "Period", "in", "no", "no", "no"],
  ["profile", "Age, height, top heart rate", "in", "ask", "in", "no"],
];
const BAND_ABOUT = {
  garmin:
    "Garmin gives you a personal key for your own numbers. It is only for you, so your friends can't use it, and it has to be made new at least once a year.",
  fitbit: "Google lets NitFit read these after you sign in. Up to 100 people can use it, so your friends can too.",
  whoop:
    "WHOOP lets NitFit read these after you sign in, for up to 10 people. It sends the average and the top of your heart, not the whole day. Its own recovery and strain come in too, and stand apart from NitFit's.",
  helio:
    "Its app hands only a few numbers to Apple Health, and NitFit can't read Apple Health by itself. A paid extra app has to pass them on.",
};
const GIVES_LOOK = { in: "#41dca0", both: "#41dca0", own: "#6f9dff", ask: "#ffd35c", no: "#6b7080" };
PAGE_VIEWS.n4b_band = () => {
  const ids = Object.keys(BANDS),
    g = PAGE.g || 0,
    of = w => BAND_GIVES.filter(x => x[2 + g] === w || (w === "in" && x[2 + g] === "both")),
    group = (title, w) =>
      of(w).length
        ? '<div class="h-gives"><b style="color:' +
          GIVES_LOOK[w] +
          '">' +
          title +
          "</b><p>" +
          of(w)
            .map(x => "<span>" + x[1] + "</span>")
            .join("") +
          "</p></div>"
        : "";
  return wrapHomePage(
    "n4b_band",
    pageShell(
      "Your band",
      "h-pg n4-glow h-band",
      '<div class="n4-seg" style="grid-template-columns:repeat(4,1fr)"><i class="n4-th" style="width:calc((100% - 4px) / 4);transform:translateX(' +
        g * 100 +
        '%)"></i>' +
        ["Garmin", "Fitbit", "WHOOP", "Helio"]
          .map((n, i) => '<button data-a="bandPick" data-i="' + i + '" class="' + (i === g ? "on" : "") + '">' + n + "</button>")
          .join("") +
        '</div><div class="n4-hd"><div class="n4-hd2"><span>NitFit adds</span><b>' +
        of("own").length +
        "</b></div><span>The band sends</span><b>" +
        of("in").length +
        "</b></div>" +
        group("The band sends these", "in") +
        group("NitFit works these out", "own") +
        group("Not sure yet", "ask") +
        group("Not from this band", "no") +
        '<p class="h-note">' +
        BAND_ABOUT[ids[g]] +
        "</p>" +
        (bandIsExample()
          ? '<button class="n4-pill h-try" data-a="bandTry" data-b="' +
            (bandSource().band === ids[g] ? "" : ids[g]) +
            '">' +
            (bandSource().band === ids[g] ? "Show every number again" : "See Health with this band") +
            '</button><p class="h-note h-quiet">No band is linked yet, so Health shows sample numbers. They are never saved and never mixed with your workouts.</p>'
          : "") +
        '<div style="height:30px"></div>',
      '<span class="n4-sp"></span>'
    )
  );
};
ACT.bandPick = el => {
  if ((PAGE.g || 0) === +el.dataset.i) return;
  PAGE.g = +el.dataset.i;
  haptic();
  renderPage();
};
ACT.bandPage = () => {
  haptic();
  openPage({ kind: "n4b_band", g: Math.max(0, Object.keys(BANDS).indexOf(bandSource().band)) });
};
// the samples with only the numbers of one band, or all of them again. Not kept: the next start shows everything
ACT.bandTry = el => {
  haptic();
  exampleSource.band = el.dataset.b || "";
  PAGE = null;
  pageStack = [];
  render();
  $("#main").scrollTop = 0;
};
const bandRow = () =>
  '<button class="n4-card h-link" data-a="bandPage"><b>Your band</b><em>' +
  (bandIsExample() ? "Not linked" : bandName()) +
  "</em>" +
  ROW_ARROW +
  "</button>";
