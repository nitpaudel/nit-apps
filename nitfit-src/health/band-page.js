// Your band: what the Garmin CIRQA fills by itself and what NitFit works out from it. Here, and only here, stands that the numbers are samples
// until a band is linked.

// [id, name, how]: in = the band sends it, own = NitFit works it out, ask = not sure, no. Checked 26 Dec 2026
const BAND_GIVES = [
  ["ready", "Recovery", "own"],
  ["strain", "Strain", "own"],
  ["sscore", "Sleep score", "in"],
  ["check", "Your night against your usual", "own"],
  ["learn", "Learning your normal", "own"],
  ["energy", "Energy", "in"],
  ["stress", "Stress", "in"],
  ["levels", "Stress: Rest, Low, Medium, High", "own"],
  ["sleep", "Time asleep", "in"],
  ["stages", "Deep, light, dream, awake", "in"],
  ["chart", "Stages through the night", "ask"],
  ["need", "Sleep need", "in"],
  ["debt", "Too little sleep", "own"],
  ["bed", "To bed and up", "in"],
  ["nap", "Naps", "in"],
  ["rhythm", "Same hours every night", "own"],
  ["eff", "Time in bed you slept", "own"],
  ["wakes", "Times you woke up", "own"],
  ["hrv", "HRV", "in"],
  ["normal", "HRV against your usual", "in"],
  ["rest", "Resting heart rate", "in"],
  ["heart", "Heart rate all day", "in"],
  ["top", "Highest and lowest heart", "in"],
  ["zones", "Time in heart zones", "in"],
  ["limits", "Where each zone starts", "in"],
  ["alerts", "Alerts for a high or low heart", "in"],
  ["breath", "Breathing rate", "in"],
  ["breaks", "Changes in your breathing", "in"],
  ["ox", "Blood oxygen", "in"],
  ["temp", "Skin temperature", "in"],
  ["steps", "Steps", "in"],
  ["km", "Distance", "in"],
  ["kcal", "Calories", "in"],
  ["still", "Sitting still, from your steps", "own"],
  ["load", "Training balance", "own"],
  ["zmin", "Hard minutes", "in"],
  ["vo2", "Fitness (VO2 max)", "in"],
  ["fitage", "Fitness age", "in"],
  ["wos", "Workouts", "in"],
  ["effect", "What a workout did for you", "in"],
  ["recover", "Hours of rest you need", "in"],
  ["route", "Map of a run", "in"],
  ["reps", "Reps the band counted", "in"],
  ["swim", "Swim lengths", "ask"],
  ["floors", "Floors", "no"],
  ["weight", "Weight", "in"],
  ["water", "Water", "in"],
  ["food", "Food", "in"],
  ["profile", "Age, height, top heart rate", "in"],
];
const GIVES_LOOK = { in: "#41dca0", own: "#6f9dff", ask: "#ffd35c", no: "#6b7080" };
PAGE_VIEWS.n4b_band = () => {
  const of = w => BAND_GIVES.filter(x => x[2] === w),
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
      "Garmin CIRQA",
      "h-pg n4-glow h-band",
      '<div class="n4-hd"><div class="n4-hd2"><span>NitFit adds</span><b>' +
        of("own").length +
        "</b></div><span>The band sends</span><b>" +
        of("in").length +
        "</b></div>" +
        group("The band sends these", "in") +
        group("NitFit works these out", "own") +
        group("Not sure yet", "ask") +
        group("Not from this band", "no") +
        '<p class="h-note">Garmin gives you a personal key for your own numbers. It is only for you, and it has to be made new at least once a year.</p>' +
        (bandIsExample()
          ? '<p class="h-note h-quiet">No band is linked yet, so Health shows sample numbers. They are never saved and never mixed with your workouts.</p>'
          : "") +
        '<div style="height:30px"></div>',
      '<span class="n4-sp"></span>'
    )
  );
};
ACT.bandPage = () => {
  haptic();
  openPage({ kind: "n4b_band" });
};
const bandRow = () =>
  '<button class="n4-card h-link" data-a="bandPage"><b>Garmin CIRQA</b><em>' +
  (bandIsExample() ? "Not linked" : "Linked") +
  "</em>" +
  ROW_ARROW +
  "</button>";
