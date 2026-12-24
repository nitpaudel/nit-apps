// The pages that open from the Home tab: Sets, Exercises, Workouts, one per muscle, Scale weight, Steps, Sleep, Weigh-in.
// HOME_PAGES[name] = { h: the page's HTML, i: the settings of its graph (null: a page without the graph) }
// i.unit "sets", i.def the range that opens first, i.rk which ranges it has, i.avgRanges where Average works.
// i.ranges and i.below (the graph data and the list under it) are filled in from the workout log by syncDayRecords.
const BACK_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
const CARD_ARROW =
  '<span class="n4-chev"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span>';
const PLUS_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';

const backButton = '<a class="n4-circ" data-a="pageBack" aria-label="Back">' + BACK_ICON + "</a>";
const pageNav = (title, right) =>
  '<div class="n4-nav">' + backButton + "<h1>" + title + "</h1>" + (right || '<span class="n4-sp"></span>') + "</div>";
// a page with the back button, its title and a body. cls: its colour (n4-k-...). Without a body: the place for the range switch and the graph
const pageShell = (title, cls, body, right, style) =>
  '<div class="n4-pg ' +
  cls +
  '"' +
  (style ? ' style="' + style + '"' : "") +
  ">" +
  pageNav(title, right) +
  (body || '<div id="app"></div>') +
  "</div>";
const graphPage = (title, cls, unit, more, right) => ({
  h: pageShell(title, "n4-glow " + cls, "", right),
  i: Object.assign({ unit, def: "W", ranges: {} }, more),
});

const HOME_PAGES = {
  n4sets: graphPage("Sets", "n4-k-sets", "sets"),
  n4ex: graphPage("Exercises", "n4-k-ex", "exercises"),
  n4workouts: graphPage("Workouts", "n4-k-work", "workouts"),
  n4scale: graphPage(
    "Scale weight",
    "n4-k-scale n4-scalepg",
    "kg",
    { rk: ["W", "M", "6M", "Y"], avgRanges: ["W", "M", "6M", "Y"] },
    '<a class="n4-circ" data-a="n4wlog" aria-label="Add weight">' + PLUS_ICON + "</a>"
  ),
  n4steps: graphPage("Steps", "n4-k-steps", "steps", { rk: ["W", "M", "6M", "Y"] }),
  n4sleep: graphPage("Sleep", "n4-k-sleep", "", { rk: ["W", "M", "6M", "Y"] }),
};
