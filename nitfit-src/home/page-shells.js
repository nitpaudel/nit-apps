// The pages that open from the Home tab: Sets, Exercises, Workouts, one per muscle, Scale weight, Steps, Sleep, Weigh-in.
// N4P[name] = { h: the page's HTML, i: the settings of its graph (null: a page without the graph) }
// i.unit "sets", i.def the range that opens first, i.rk which ranges it has, i.avgRanges where Average works.
// i.ranges and i.below (the graph data and the list under it) are filled in from the workout log by lvSync.
const N4BACK =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
const N4CHV =
  '<span class="n4-chev"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span>';
const N4PLUS =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';

const n4backBtn = '<a class="n4-circ" data-a="pageBack" aria-label="Back">' + N4BACK + "</a>";
const n4nav = (title, right) =>
  '<div class="n4-nav">' + n4backBtn + "<h1>" + title + "</h1>" + (right || '<span class="n4-sp"></span>') + "</div>";
// a page with the back button, its title and a body. cls: its colour (n4-k-...). Without a body: the place for the range switch and the graph
const n4shell = (title, cls, body, right, style) =>
  '<div class="n4-pg ' +
  cls +
  '"' +
  (style ? ' style="' + style + '"' : "") +
  ">" +
  n4nav(title, right) +
  (body || '<div id="app"></div>') +
  "</div>";
const n4graph = (title, cls, unit, more, right) => ({
  h: n4shell(title, "n4-glow " + cls, "", right),
  i: Object.assign({ unit, def: "W", ranges: {} }, more),
});

const N4P = {
  n4sets: n4graph("Sets", "n4-k-sets", "sets"),
  n4ex: n4graph("Exercises", "n4-k-ex", "exercises"),
  n4workouts: n4graph("Workouts", "n4-k-work", "workouts"),
  n4scale: n4graph(
    "Scale weight",
    "n4-k-scale n4-scalepg",
    "kg",
    { rk: ["W", "M", "6M", "Y"], avgRanges: ["W", "M", "6M", "Y"] },
    '<a class="n4-circ" data-a="n4wlog" aria-label="Add weight">' + N4PLUS + "</a>"
  ),
  n4steps: n4graph("Steps", "n4-k-steps", "steps", { rk: ["W", "M", "6M", "Y"] }),
  n4sleep: n4graph("Sleep", "n4-k-sleep", "", { rk: ["W", "M", "6M", "Y"] }),
};
