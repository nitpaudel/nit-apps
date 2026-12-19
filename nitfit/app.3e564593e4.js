const HANDOVER_TEXT = "# NitFit audit handover\n\n## Request and boundaries\nThe requested audit was to find and fix confirmed bugs and improve performance without changing the UI or unrelated features. The user then asked to stop project work and leave handover notes. The audit is unfinished; do not resume it unless asked.\n\nPreserve the bottom navigation, score rules, ring animation, event history, demo-data safety check, build guards, and token privacy. Do not touch `daily/` or `settle/`. Never request or write Nit’s GitHub token. Do not commit or push unless asked.\n\n## Repositories and status\n- App/source repository: `nit-apps/` (`https://github.com/nitpaudel/nit-apps`), branch `main`.\n- Separate backup/data repository: `NITFIT/` (`nitfit-data`).\n- At handoff, `nit-apps` was clean and up to date with `origin/main`, at `c4fc874` (`NitFit 13.6: drop the permanent will-change that pinned a graphics layer for every ring on screen, halve the scroll blur radius and remove saturate, and make the scroll handler do nothing unless the state actually changed`).\n- No bug fixes, commits, pushes, or pull requests were made. `NITFIT/` was not changed.\n- A temporary exercise-list UI edit was reverted; `nit-apps/nitfit-src/ui.js` and `nit-apps/nitfit-src/style.css` matched their committed versions at handoff.\n\n## Work and verification so far\nRead parts of `nit-apps/nitfit-src/ui.js`, `core.js`, `sw.js`, `coach.js`, `bodymap.js`, and `style.css`. The generated `nit-apps/nitfit/index.html` was not changed.\n\nPreview publishing failed with:\n\n`ERROR: nit-apps could not be published to its preview: nitfit-src/assets/body-v4/back.bin: .bin files can't be published.`\n\nThose `.bin` files are required by the body map and are fetched from `nit-apps/nitfit-src/ui.js`; do not remove or rename them to bypass publishing.\n\nNo JavaScript syntax check, app build, or device test was run. There is no automated test suite; `nit-apps/nitfit-src/tests/` contains `icons.py`.\n\n## Suggested continuation, if authorized\n1. Inspect `dayRatingCalc()` in `nit-apps/nitfit-src/ui.js`. It appears to repeatedly scan finished sessions and past sets for each day, while the score calendar can inspect up to 120 months. Confirm whether this is actually costly before changing it.\n2. Review `weekStatsCalc()` and `weekRecords()` for repeated history scans. Any optimization must preserve exact results and refresh correctly after saved events, imports, and sync.\n3. Continue auditing for confirmed bugs, keeping changes minimal and the UI and protected rules unchanged.\n4. Build with `python3 build.py . ../nitfit` from inside `nit-apps/nitfit-src/`, or from the repository root with `python3 nitfit-src/build.py nitfit-src nitfit`.\n5. If possible, run `node --check nitfit-src/ui.js` and test the iPhone 13 standalone PWA. Preview publishing needs a safe, supported way to handle the required `.bin` assets; do not work around the restriction by breaking the body map.\n";
// ---------------------------------------------------------------------------
// Everything NitFit knows before Nit touches it: his gym's exercises, his
// week, the back fix, the cool downs and his day. Locked 20 Nov 2026.
// Smallest jump on anything in his gym is 2.5 kg.
// ---------------------------------------------------------------------------

// id, n name, m main muscle, eq kit, kind c compound / i isolation / core,
// r default rep range, rest seconds, cue one line on how to do it well.
// bw = bodyweight, t = timed in seconds.
const EXERCISES = [
  // ----- legs -----
  { id: "squat", n: "Back squat", m: "Quads", eq: "bb", kind: "c", r: [6, 8], rest: 180, cue: "Brace hard before you go down. Knees follow the toes, chest up. Start light." },
  { id: "smith_squat", n: "Smith squat", m: "Quads", eq: "smith", kind: "c", r: [8, 12], rest: 150, cue: "Feet a step in front of the bar. Easier on the lower back than a free squat." },
  { id: "leg_press", n: "Leg press", m: "Quads", eq: "machine", kind: "c", r: [10, 12], rest: 150, cue: "Feet in the middle. Never let your lower back peel off the pad at the bottom." },
  { id: "leg_press_high", n: "Leg press, feet high and wide", m: "Glutes", eq: "machine", kind: "c", r: [10, 12], rest: 150, cue: "Feet high and wide on the plate. Push through the heels. Hits glutes and hamstrings." },
  { id: "bulgarian", n: "Dumbbell Bulgarian split squat", m: "Quads", eq: "db", kind: "c", r: [8, 10], rest: 120, each: 1, cue: "Back foot on the bench. Go straight down. Weight is per dumbbell, reps per leg." },
  { id: "leg_ext", n: "Leg extension", m: "Quads", eq: "machine", kind: "i", r: [12, 15], rest: 75, cue: "Pause and squeeze at the top for a second. Lower slowly." },
  { id: "leg_curl", n: "Leg curl", m: "Hamstrings", eq: "machine", kind: "i", r: [10, 12], rest: 75, cue: "Hips stay down on the pad. Slow on the way back." },
  { id: "rdl", n: "Romanian deadlift", m: "Hamstrings", eq: "bb", kind: "c", r: [8, 10], rest: 150, cue: "Push your hips back, bar close to your legs. Stop when your back wants to round." },
  { id: "good_morning", n: "Seated good morning", m: "Lower back", eq: "bb", kind: "i", r: [12, 12], rest: 75, cue: "Sit on the bench end, light bar on your back. Lean forward with a flat back, then sit tall. Keep it light." },
  { id: "hip_thrust", n: "Hip thrust (machine)", m: "Glutes", eq: "machine", kind: "c", r: [8, 12], rest: 120, cue: "Chin tucked, ribs down. Squeeze hard at the top for a second." },
  { id: "abductor", n: "Hip abductor", m: "Glutes", eq: "machine", kind: "i", r: [15, 20], rest: 60, cue: "Lean forward a little. Slow on the way back in." },
  { id: "calf_standing", n: "Standing calf raise", m: "Calves", eq: "machine", kind: "i", r: [10, 15], rest: 75, cue: "Full stretch at the bottom, 2 second hold at the top. No bouncing." },
  { id: "calf_seated", n: "Seated calf raise", m: "Calves", eq: "machine", kind: "i", r: [12, 20], rest: 60, cue: "Hits the lower calf. Slow, and all the way down on every rep." },
  { id: "back_ext", n: "Hyperextension", m: "Lower back", eq: "bw", kind: "i", r: [12, 15], rest: 75, cue: "Rise until your body is straight, not past it. Slow and controlled." },
  { id: "lunge", n: "Dumbbell walking lunge", m: "Quads", eq: "db", kind: "c", r: [10, 12], rest: 120, each: 1, cue: "Long steps, upright chest. Reps per leg." },

  // ----- neck -----
  { id: "neck_flex", n: "Neck flexion", m: "Neck", eq: "plate", kind: "i", r: [15, 15], rest: 60, cue: "Face up on a bench, head off the end, light plate on your forehead over a towel. Slow, small range." },
  { id: "neck_side", n: "Side neck raise", m: "Neck", eq: "plate", kind: "i", r: [15, 15], rest: 60, each: 1, cue: "Lie on your side, head off the bench, light plate on the side of your head. Each side." },

  // ----- chest -----
  { id: "inc_smith_press", n: "Incline Smith press", m: "Chest", eq: "smith", kind: "c", r: [6, 10], rest: 150, cue: "Bench at 30 degrees. Touch just below the collarbone. No bouncing." },
  { id: "inc_db_press", n: "Incline dumbbell press", m: "Chest", eq: "db", kind: "c", r: [6, 10], rest: 150, cue: "Bench at 30 degrees. Elbows about 45 degrees from your body. Weight is per dumbbell." },
  { id: "flat_db_press", n: "Flat dumbbell press", m: "Chest", eq: "db", kind: "c", r: [8, 12], rest: 150, cue: "Shoulder blades pulled back and down into the bench the whole set." },
  { id: "mach_inc_press", n: "Machine incline press", m: "Chest", eq: "machine", kind: "c", r: [8, 12], rest: 120, cue: "Seat so the handles start at upper chest height. Control the way back." },
  { id: "mach_inc_fly", n: "Machine incline fly", m: "Chest", eq: "machine", kind: "i", r: [12, 15], rest: 75, cue: "Soft elbows. Squeeze for a second where the hands meet." },
  { id: "cable_fly_low", n: "Low-to-high cable fly", m: "Chest", eq: "cable", kind: "i", r: [12, 15], rest: 75, cue: "Pulleys at the bottom, hands finish at chin height. This is the upper chest." },
  { id: "pec_deck", n: "Pec deck", m: "Chest", eq: "machine", kind: "i", r: [12, 15], rest: 75, cue: "Squeeze for a full second in the middle. Do not slam the pads." },
  { id: "flat_smith", n: "Flat Smith press", m: "Chest", eq: "smith", kind: "c", r: [6, 10], rest: 150, cue: "Bar to the nipple line. Shoulder blades squeezed back." },
  { id: "dip", n: "Dips", m: "Chest", eq: "bw", kind: "c", r: [6, 12], rest: 150, cue: "Lean forward for chest. Stop when the upper arm is level." },
  { id: "pushup", n: "Push-ups", m: "Chest", eq: "bw", kind: "c", r: [12, 30], rest: 90, cue: "Body in one straight line. Hips do not sag." },

  // ----- arms -----
  { id: "preacher_curl", n: "Preacher curl", m: "Biceps", eq: "db", kind: "i", r: [10, 14], rest: 75, cue: "Armpits on the top of the pad. Don't fully lock out at the bottom." },
  { id: "incline_curl", n: "Incline dumbbell curl", m: "Biceps", eq: "db", kind: "i", r: [10, 15], rest: 75, cue: "Bench at 45, arms hanging behind you. The biggest stretch of any curl." },
  { id: "db_curl", n: "Dumbbell curl", m: "Biceps", eq: "db", kind: "i", r: [10, 14], rest: 75, cue: "Elbows still at your sides. Lower slowly, that half builds the arm." },
  { id: "rope_hammer", n: "Rope hammer curl", m: "Biceps", eq: "cable", kind: "i", r: [12, 15], rest: 75, cue: "Rope on the low pulley, thumbs up the whole way. Builds arm thickness." },
  { id: "cable_curl", n: "Cable curl", m: "Biceps", eq: "cable", kind: "i", r: [12, 15], rest: 75, cue: "Tension never drops. Stop just short of the top." },
  { id: "hammer_curl", n: "Hammer curl", m: "Biceps", eq: "db", kind: "i", r: [10, 14], rest: 75, cue: "Thumbs up the whole way." },
  { id: "tri_overhead", n: "Overhead cable triceps extension", m: "Triceps", eq: "cable", kind: "i", r: [10, 14], rest: 75, cue: "Face away from the cable. Get a full stretch behind your head." },
  { id: "tri_pushdown", n: "Cable pushdown", m: "Triceps", eq: "cable", kind: "i", r: [10, 15], rest: 75, cue: "Elbows pinned to your sides. Only the forearm moves." },
  { id: "rope_pushdown", n: "Rope pushdown", m: "Triceps", eq: "cable", kind: "i", r: [12, 15], rest: 75, cue: "Spread the rope apart at the bottom. Elbows stay pinned." },
  { id: "skullcrusher", n: "Dumbbell skullcrusher", m: "Triceps", eq: "db", kind: "i", r: [10, 14], rest: 75, cue: "Lower behind your head, not to your face. Elbows point up." },
  { id: "reverse_curl", n: "Reverse curl", m: "Forearms", eq: "db", kind: "i", r: [12, 15], rest: 60, cue: "Palms down. Go lighter than you think." },
  { id: "wrist_curl", n: "Wrist curl", m: "Forearms", eq: "db", kind: "i", r: [15, 20], rest: 60, cue: "Forearms on your thighs. Small movement." },

  // ----- back -----
  { id: "pullup", n: "Pull-ups", m: "Lats", eq: "bw", kind: "c", r: [6, 12], rest: 180, cue: "Dead hang at the bottom, chin clearly over the bar. Tag a set Cheated if you kipped." },
  { id: "chinup", n: "Chin-ups", m: "Lats", eq: "bw", kind: "c", r: [6, 12], rest: 180, cue: "Palms facing you. Dead hang at the bottom." },
  { id: "pulldown", n: "Lat pulldown", m: "Lats", eq: "cable", kind: "c", r: [6, 10], rest: 120, cue: "Bar to the top of your chest. Drive the elbows down, not back." },
  { id: "pulldown_close", n: "Close grip pulldown", m: "Lats", eq: "cable", kind: "c", r: [8, 12], rest: 120, cue: "Neutral grip. Lean back a touch, pull to the bottom of your chest." },
  { id: "rope_pullover", n: "Rope pullover", m: "Lats", eq: "cable", kind: "i", r: [10, 15], rest: 75, cue: "High pulley, arms almost straight. Sweep the rope to your thighs with control. Not heavy." },
  { id: "chest_sup_row", n: "Chest-supported row", m: "Upper back", eq: "db", kind: "c", r: [8, 12], rest: 120, cue: "Face down on the incline bench. Zero strain on your lower back." },
  { id: "cable_row", n: "Seated cable row, neutral grip", m: "Upper back", eq: "cable", kind: "c", r: [8, 12], rest: 120, cue: "Chest up, pull to your belly button. No rocking." },
  { id: "db_row", n: "One-arm dumbbell row", m: "Upper back", eq: "db", kind: "c", r: [8, 12], rest: 120, cue: "Knee and hand on the bench, flat back, pull to your hip." },
  { id: "straight_arm", n: "Straight-arm pulldown", m: "Lats", eq: "cable", kind: "i", r: [12, 15], rest: 75, cue: "Arms almost locked. Sweep the bar to your thighs." },
  { id: "y_raise", n: "Y-raise", m: "Upper back", eq: "db", kind: "i", r: [12, 15], rest: 60, cue: "Face down on the incline bench, light dumbbells, raise in a Y shape. Feel the middle back." },
  { id: "shrug", n: "Dumbbell shrug", m: "Traps", eq: "db", kind: "i", r: [10, 15], rest: 75, cue: "Straight up and down. No rolling." },

  // ----- shoulders -----
  { id: "cable_ohp_1arm", n: "One-arm cable shoulder press", m: "Shoulders", eq: "cable", kind: "c", r: [8, 12], rest: 90, each: 1, cue: "Low pulley, handle at your shoulder, press straight up. Each arm." },
  { id: "bb_ohp", n: "Barbell overhead press", m: "Shoulders", eq: "bb", kind: "c", r: [6, 10], rest: 150, cue: "Squeeze your bum and keep your ribs down so your lower back doesn't arch." },
  { id: "db_ohp", n: "Seated dumbbell shoulder press", m: "Shoulders", eq: "db", kind: "c", r: [8, 10], rest: 120, cue: "Back flat on the bench. Weight is per dumbbell." },
  { id: "cable_lat_raise", n: "Cable lateral raise (cuff)", m: "Side delts", eq: "cable", kind: "i", r: [12, 15], rest: 60, each: 1, cue: "Cuff on the wrist, cable behind you. Lead with the elbow. Each arm." },
  { id: "db_lat_raise", n: "Dumbbell lateral raise", m: "Side delts", eq: "db", kind: "i", r: [12, 20], rest: 60, cue: "Lead with the elbow, stop at shoulder height. No swinging." },
  { id: "rev_pec_deck", n: "Reverse pec deck", m: "Rear delts", eq: "machine", kind: "i", r: [12, 20], rest: 60, cue: "Face the pad. Push out with the back of the shoulder, not by squeezing the shoulder blades." },
  { id: "face_pull", n: "Face pull", m: "Rear delts", eq: "cable", kind: "i", r: [15, 20], rest: 60, cue: "Rope to your forehead, knuckles to the ceiling. This keeps your shoulders back." },

  // ----- core -----
  { id: "plank", n: "Plank", m: "Core", eq: "bw", kind: "core", t: 1, r: [30, 60], rest: 60, cue: "Squeeze the glutes, ribs tucked." },
  { id: "hang_leg_raise", n: "Hanging leg raise", m: "Core", eq: "bw", kind: "core", r: [8, 15], rest: 75, cue: "Curl the hips up, don't just swing the legs." },
  { id: "cable_crunch", n: "Cable crunch", m: "Core", eq: "cable", kind: "core", r: [12, 18], rest: 75, cue: "Round your spine down. Hips don't move." },
  // ----- 15.5: the wider library (well-proven picks for every muscle) -----
  { id: "bb_bench", n: "Barbell bench press", m: "Chest", eq: "bb", kind: "c", r: [5, 8], rest: 180, cue: "Feet planted, shoulder blades pinched. Bar touches mid chest. Use a spotter or safety bars." },
  { id: "inc_bb_bench", n: "Incline barbell bench press", m: "Chest", eq: "bb", kind: "c", r: [6, 10], rest: 150, cue: "Bench at 30 degrees. Bar touches just under the collarbone." },
  { id: "mach_chest_press", n: "Machine chest press", m: "Chest", eq: "machine", kind: "c", r: [8, 12], rest: 120, cue: "Handles at mid chest. Push, then let them come all the way back for a full stretch." },
  { id: "cable_fly_mid", n: "Cable fly", m: "Chest", eq: "cable", kind: "i", r: [12, 15], rest: 75, cue: "Pulleys at shoulder height. Hug a big tree, squeeze where the hands meet." },
  { id: "cable_fly_high", n: "High-to-low cable fly", m: "Chest", eq: "cable", kind: "i", r: [12, 15], rest: 75, cue: "Pulleys up high, hands finish at your belly button. This is the lower chest." },
  { id: "landmine_press", n: "Landmine press", m: "Chest", eq: "bb", kind: "c", r: [8, 12], rest: 120, each: 1, cue: "Bar end in one hand at your chest. Press up and across. Each arm." },
  { id: "tbar_row", n: "T-bar row", m: "Upper back", eq: "bb", kind: "c", r: [8, 12], rest: 150, cue: "Chest up, flat back. Pull the handle to your stomach, squeeze the shoulder blades." },
  { id: "bb_row", n: "Barbell row", m: "Upper back", eq: "bb", kind: "c", r: [6, 10], rest: 150, cue: "Hinge to about 45 degrees. Pull the bar to your belly button. No jerking." },
  { id: "seal_row", n: "Seal row", m: "Upper back", eq: "bb", kind: "c", r: [8, 12], rest: 120, cue: "Lie face down on a high bench. Pull the bar up to the bench. Zero cheating possible." },
  { id: "meadows_row", n: "Meadows row", m: "Lats", eq: "bb", kind: "c", r: [8, 12], rest: 120, each: 1, cue: "Landmine bar, overhand grip on the fat end. Pull your elbow high and back. Each arm." },
  { id: "mach_row", n: "Machine row", m: "Upper back", eq: "machine", kind: "c", r: [8, 12], rest: 120, cue: "Chest on the pad. Pull the elbows back, hold a second, slow on the way out." },
  { id: "wide_cable_row", n: "Wide-grip cable row", m: "Upper back", eq: "cable", kind: "c", r: [10, 12], rest: 120, cue: "Wide bar, elbows out. Pull to the bottom of your chest. Hits the upper back and rear delts." },
  { id: "sa_pulldown", n: "Single-arm lat pulldown", m: "Lats", eq: "cable", kind: "c", r: [10, 12], rest: 90, each: 1, cue: "Pull the elbow down to your hip. Big stretch at the top. Each arm." },
  { id: "deadlift", n: "Deadlift", m: "Lower back", eq: "bb", kind: "c", r: [3, 6], rest: 210, cue: "Bar over mid foot, flat back, push the floor away. Start light and build up." },
  { id: "bb_shrug", n: "Barbell shrug", m: "Traps", eq: "bb", kind: "i", r: [10, 15], rest: 75, cue: "Shrug straight up to your ears, hold a second. No rolling." },
  { id: "mach_shoulder_press", n: "Machine shoulder press", m: "Shoulders", eq: "machine", kind: "c", r: [8, 12], rest: 120, cue: "Handles just under shoulder height. Press up, slow down." },
  { id: "arnold_press", n: "Arnold press", m: "Shoulders", eq: "db", kind: "c", r: [8, 12], rest: 120, cue: "Start palms facing you, turn them out as you press up." },
  { id: "landmine_ohp", n: "Landmine shoulder press", m: "Shoulders", eq: "bb", kind: "c", r: [8, 12], rest: 90, each: 1, cue: "Half kneeling, press the bar end up and forward. Easy on the shoulders. Each arm." },
  { id: "mach_lat_raise", n: "Machine lateral raise", m: "Side delts", eq: "machine", kind: "i", r: [12, 20], rest: 60, cue: "Pads on the outside of your arms. Lift with the elbows, slow on the way down." },
  { id: "db_rear_fly", n: "Rear delt dumbbell fly", m: "Rear delts", eq: "db", kind: "i", r: [12, 20], rest: 60, cue: "Chest on an incline bench, light dumbbells. Sweep the arms out wide." },
  { id: "upright_row", n: "Cable upright row", m: "Side delts", eq: "cable", kind: "i", r: [12, 15], rest: 75, cue: "Wide grip. Pull the elbows up to shoulder height, not higher." },
  { id: "ez_curl", n: "EZ-bar curl", m: "Biceps", eq: "bb", kind: "i", r: [8, 12], rest: 90, cue: "Elbows still at your sides. Easier on the wrists than a straight bar." },
  { id: "bayesian_curl", n: "Bayesian cable curl", m: "Biceps", eq: "cable", kind: "i", r: [10, 15], rest: 75, each: 1, cue: "Face away from a low pulley, arm behind you. Big stretch at the bottom. Each arm." },
  { id: "spider_curl", n: "Spider curl", m: "Biceps", eq: "db", kind: "i", r: [10, 15], rest: 75, cue: "Chest on an incline bench, arms hanging straight down. Squeeze hard at the top." },
  { id: "conc_curl", n: "Concentration curl", m: "Biceps", eq: "db", kind: "i", r: [10, 15], rest: 60, each: 1, cue: "Elbow on your inner thigh. Slow and strict. Each arm." },
  { id: "ez_skull", n: "EZ-bar skullcrusher", m: "Triceps", eq: "bb", kind: "i", r: [8, 12], rest: 90, cue: "Lower the bar behind your head. Elbows point up and stay in." },
  { id: "jm_press", n: "JM press", m: "Triceps", eq: "smith", kind: "c", r: [8, 12], rest: 120, cue: "Close grip. Lower the bar toward your chin with elbows forward, then press. Start light." },
  { id: "cg_bench", n: "Close-grip bench press", m: "Triceps", eq: "bb", kind: "c", r: [6, 10], rest: 150, cue: "Hands shoulder width. Elbows tucked close to your body." },
  { id: "db_oh_ext", n: "Overhead dumbbell extension", m: "Triceps", eq: "db", kind: "i", r: [10, 15], rest: 75, cue: "One dumbbell in both hands behind your head. Full stretch, elbows point up." },
  { id: "cable_kickback", n: "Cable triceps kickback", m: "Triceps", eq: "cable", kind: "i", r: [12, 15], rest: 60, each: 1, cue: "Lean forward, upper arm still by your side. Straighten the arm fully. Each arm." },
  { id: "rev_wrist_curl", n: "Reverse wrist curl", m: "Forearms", eq: "db", kind: "i", r: [15, 20], rest: 60, cue: "Palms down, forearms on your thighs. Lift the back of the hand. Small and slow." },
  { id: "hack_squat", n: "Hack squat", m: "Quads", eq: "machine", kind: "c", r: [8, 12], rest: 150, cue: "Feet low and shoulder width. Go deep, knees travel forward. Back stays on the pad." },
  { id: "pendulum_squat", n: "Pendulum squat", m: "Quads", eq: "machine", kind: "c", r: [8, 12], rest: 150, cue: "Deep, slow on the way down. Push through the whole foot." },
  { id: "front_squat", n: "Front squat", m: "Quads", eq: "bb", kind: "c", r: [6, 8], rest: 180, cue: "Bar on the front of your shoulders, elbows high. Stay upright." },
  { id: "goblet_squat", n: "Goblet squat", m: "Quads", eq: "db", kind: "c", r: [10, 15], rest: 90, cue: "Hold one dumbbell at your chest. Sit down between your knees." },
  { id: "seated_leg_curl", n: "Seated leg curl", m: "Hamstrings", eq: "machine", kind: "i", r: [10, 12], rest: 75, cue: "Lean forward a little for a bigger stretch. Slow on the way back." },
  { id: "lying_leg_curl", n: "Lying leg curl", m: "Hamstrings", eq: "machine", kind: "i", r: [10, 12], rest: 75, cue: "Hips pressed into the pad. Squeeze at the top." },
  { id: "nordic_curl", n: "Nordic curl", m: "Hamstrings", eq: "bw", kind: "i", r: [4, 8], rest: 120, cue: "Ankles held down, lower your body as slowly as you can. Catch yourself with your hands." },
  { id: "db_rdl", n: "Dumbbell Romanian deadlift", m: "Hamstrings", eq: "db", kind: "c", r: [8, 12], rest: 120, cue: "Push the hips back, dumbbells close to your legs. Feel the stretch, flat back." },
  { id: "bb_hip_thrust", n: "Barbell hip thrust", m: "Glutes", eq: "bb", kind: "c", r: [8, 12], rest: 120, cue: "Upper back on the bench, pad on the bar. Chin tucked, squeeze at the top." },
  { id: "glute_kickback", n: "Cable glute kickback", m: "Glutes", eq: "cable", kind: "i", r: [12, 15], rest: 60, each: 1, cue: "Cuff on the ankle. Kick back and up, squeeze the glute. Each leg." },
  { id: "cable_abduction", n: "Cable hip abduction", m: "Glutes", eq: "cable", kind: "i", r: [12, 20], rest: 60, each: 1, cue: "Cuff on the outside ankle. Lift the leg out to the side, slow back. Each leg." },
  { id: "adductor", n: "Hip adductor", m: "Quads", eq: "machine", kind: "i", r: [12, 20], rest: 60, cue: "Squeeze the pads together, slow on the way out. Inner thighs." },
  { id: "copenhagen", n: "Copenhagen plank", m: "Core", eq: "bw", kind: "core", t: 1, r: [15, 30], rest: 60, each: 1, cue: "Side plank with the top leg on a bench. Hips up. Inner thighs. Each side." },
  { id: "calf_leg_press", n: "Leg press calf raise", m: "Calves", eq: "machine", kind: "i", r: [12, 20], rest: 60, cue: "Balls of the feet on the plate edge. Full stretch, pause at the top." },
  { id: "smith_calf", n: "Smith calf raise", m: "Calves", eq: "smith", kind: "i", r: [10, 15], rest: 60, cue: "Toes on a plate. Deep stretch at the bottom, 1 second hold at the top." },
  { id: "ab_wheel", n: "Ab wheel rollout", m: "Core", eq: "bw", kind: "core", r: [8, 15], rest: 75, cue: "Ribs tucked, roll out only as far as you can keep your back flat." },
  { id: "pallof", n: "Pallof press", m: "Core", eq: "cable", kind: "core", r: [10, 12], rest: 60, each: 1, cue: "Stand side on to the cable. Press the handle straight out and don't let it turn you. Each side." },
  { id: "woodchop", n: "Cable woodchop", m: "Core", eq: "cable", kind: "core", r: [10, 15], rest: 60, each: 1, cue: "Pull from high to low across your body. Turn from the hips. Each side." },
  { id: "neck_ext", n: "Neck extension", m: "Neck", eq: "plate", kind: "i", r: [15, 20], rest: 60, cue: "Face down on a bench, light plate on the back of your head over a towel. Slow, small range." },
];
const EXMAP = {};
EXERCISES.forEach(e => { e.step = e.eq === "bw" ? 0 : 2.5; EXMAP[e.id] = e; });
const MUSCLE_ORDER = ["Chest", "Shoulders", "Side delts", "Rear delts", "Lats", "Upper back", "Traps", "Biceps", "Triceps", "Forearms", "Quads", "Hamstrings", "Glutes", "Calves", "Lower back", "Neck", "Core"];

// ---------------------------------------------------------------------------
// The week. sets = full sets (weeks 3 and 4). p5 = sets from week 5.
// ss = superset letter. light = never to failure.
// ---------------------------------------------------------------------------
const DAYS = {
  legsA: { name: "Legs A", sub: "Quads", cool: "legs", items: [
    { ex: "squat", sets: 3, r: [6, 8] },
    { ex: "leg_press", sets: 3, r: [10, 12] },
    { ex: "bulgarian", sets: 2, r: [8, 10] },
    { ex: "leg_ext", sets: 3, r: [12, 15] },
    { ex: "leg_curl", sets: 2, r: [10, 12] },
    { ex: "calf_standing", sets: 4, r: [10, 15] },
    { ex: "good_morning", sets: 2, r: [12, 12] },
    { ex: "neck_flex", sets: 2, r: [15, 15] },
    { ex: "neck_side", sets: 2, r: [15, 15] },
  ] },
  chestA: { name: "Chest + Arms A", sub: "Free weights and cables", cool: "chest", items: [
    { ex: "inc_smith_press", sets: 3, p5: 4, r: [6, 10] },
    { ex: "flat_db_press", sets: 3, r: [8, 12] },
    { ex: "cable_fly_low", sets: 3, r: [12, 15] },
    { ex: "preacher_curl", sets: 3, r: [10, 14], ss: "A" },
    { ex: "tri_overhead", sets: 3, r: [10, 14], ss: "A" },
    { ex: "incline_curl", sets: 3, r: [10, 15], ss: "B" },
    { ex: "tri_pushdown", sets: 3, r: [10, 15], ss: "B" },
    { ex: "face_pull", sets: 2, r: [15, 20] },
  ] },
  backA: { name: "Back + Shoulders A", sub: "Width", cool: "back", items: [
    { ex: "pullup", sets: 3, p5: 4, r: [6, 12] },
    { ex: "pulldown", sets: 3, r: [6, 10], ss: "A" },
    { ex: "rope_pullover", sets: 3, r: [10, 15], ss: "A" },
    { ex: "cable_ohp_1arm", sets: 3, p5: 4, r: [8, 12] },
    { ex: "chest_sup_row", sets: 3, r: [8, 12] },
    { ex: "cable_lat_raise", sets: 3, p5: 4, r: [12, 15] },
    { ex: "rev_pec_deck", sets: 3, r: [12, 20] },
    { ex: "y_raise", sets: 2, r: [12, 15] },
    { ex: "reverse_curl", sets: 2, r: [12, 15] },
  ] },
  legsB: { name: "Legs B", sub: "Hamstrings and glutes", cool: "legs", items: [
    { ex: "rdl", sets: 3, r: [8, 10] },
    { ex: "hip_thrust", sets: 3, r: [8, 12] },
    { ex: "leg_curl", sets: 3, r: [10, 12] },
    { ex: "leg_press_high", sets: 3, r: [10, 12] },
    { ex: "abductor", sets: 2, r: [15, 20] },
    { ex: "calf_seated", sets: 4, r: [12, 20] },
    { ex: "neck_flex", sets: 2, r: [15, 15] },
    { ex: "neck_side", sets: 2, r: [15, 15] },
  ] },
  chestB: { name: "Chest + Arms B", sub: "Machines", cool: "chest", items: [
    { ex: "inc_db_press", sets: 3, p5: 4, r: [6, 10] },
    { ex: "mach_inc_press", sets: 3, r: [8, 12] },
    { ex: "mach_inc_fly", sets: 3, r: [12, 15] },
    { ex: "db_curl", sets: 3, r: [10, 14], ss: "A" },
    { ex: "skullcrusher", sets: 3, r: [10, 14], ss: "A" },
    { ex: "rope_hammer", sets: 3, r: [12, 15], ss: "B" },
    { ex: "rope_pushdown", sets: 3, r: [12, 15], ss: "B" },
    { ex: "face_pull", sets: 2, r: [15, 20] },
  ] },
  backB: { name: "Back + Shoulders B", sub: "Width, calves, arm pump", cool: "back", items: [
    { ex: "pulldown", sets: 3, p5: 5, r: [6, 10], ss: "A" },
    { ex: "rope_pullover", sets: 3, p5: 5, r: [10, 15], ss: "A" },
    { ex: "cable_row", sets: 3, r: [8, 12] },
    { ex: "db_lat_raise", sets: 4, p5: 5, r: [12, 20] },
    { ex: "bb_ohp", sets: 3, p5: 4, r: [6, 10] },
    { ex: "rev_pec_deck", sets: 2, r: [15, 20] },
    { ex: "calf_standing", sets: 3, r: [12, 15] },
    { ex: "cable_curl", sets: 2, r: [12, 15], ss: "B", light: 1 },
    { ex: "tri_overhead", sets: 2, r: [12, 15], ss: "B", light: 1 },
  ] },
};
// Sunday first
const DAYMAP = ["legsA", "chestA", "backA", "legsB", "chestB", "backB", null];
const DAY_KEYS = ["legsA", "chestA", "backA", "legsB", "chestB", "backB"];


// Muscle tags for every exercise, main muscle first (these names match the body map).
// Weekly sets: the first tag counts a full set, the others count half.
const TAGS = {
  squat: ["Quads", "Glutes", "Adductors", "Lower Back"], smith_squat: ["Quads", "Glutes", "Adductors"], leg_press: ["Quads", "Glutes", "Adductors"],
  leg_press_high: ["Glutes", "Hamstrings", "Quads"], bulgarian: ["Quads", "Glutes", "Adductors"], leg_ext: ["Quads"], leg_curl: ["Hamstrings"],
  rdl: ["Hamstrings", "Glutes", "Lower Back"], good_morning: ["Lower Back", "Hamstrings", "Glutes"], hip_thrust: ["Glutes", "Hamstrings"], abductor: ["Glutes"],
  calf_standing: ["Calves"], calf_seated: ["Calves"], back_ext: ["Lower Back", "Glutes", "Hamstrings"], lunge: ["Quads", "Glutes"],
  neck_flex: ["Neck"], neck_side: ["Neck"],
  inc_smith_press: ["Chest", "Front Delts", "Triceps"], inc_db_press: ["Chest", "Front Delts", "Triceps"], flat_db_press: ["Chest", "Front Delts", "Triceps"],
  mach_inc_press: ["Chest", "Front Delts", "Triceps"], mach_inc_fly: ["Chest", "Front Delts"], cable_fly_low: ["Chest", "Front Delts"], pec_deck: ["Chest"],
  flat_smith: ["Chest", "Front Delts", "Triceps"], dip: ["Chest", "Triceps", "Front Delts"], pushup: ["Chest", "Triceps", "Front Delts"],
  preacher_curl: ["Biceps"], incline_curl: ["Biceps"], db_curl: ["Biceps", "Forearms"], rope_hammer: ["Biceps", "Forearms"], cable_curl: ["Biceps"], hammer_curl: ["Biceps", "Forearms"],
  tri_overhead: ["Triceps"], tri_pushdown: ["Triceps"], rope_pushdown: ["Triceps"], skullcrusher: ["Triceps"], reverse_curl: ["Forearms", "Biceps"], wrist_curl: ["Forearms"],
  pullup: ["Lats", "Upper Back", "Biceps"], chinup: ["Lats", "Biceps", "Upper Back"], pulldown: ["Lats", "Upper Back", "Biceps"], pulldown_close: ["Lats", "Biceps"],
  rope_pullover: ["Lats"], chest_sup_row: ["Upper Back", "Lats", "Rear Delts", "Biceps"], cable_row: ["Upper Back", "Lats", "Biceps"], db_row: ["Lats", "Upper Back", "Biceps"],
  straight_arm: ["Lats"], y_raise: ["Upper Back", "Traps", "Rear Delts"], shrug: ["Traps"],
  cable_ohp_1arm: ["Front Delts", "Side Delts", "Triceps"], bb_ohp: ["Front Delts", "Side Delts", "Triceps"], db_ohp: ["Front Delts", "Side Delts", "Triceps"],
  cable_lat_raise: ["Side Delts"], db_lat_raise: ["Side Delts"], rev_pec_deck: ["Rear Delts", "Upper Back"], face_pull: ["Rear Delts", "Upper Back", "Traps"],
  plank: ["Abs", "Obliques"], hang_leg_raise: ["Abs", "Obliques"], cable_crunch: ["Abs"],
  // 15.5 library
  bb_bench: ["Chest", "Front Delts", "Triceps"], inc_bb_bench: ["Chest", "Front Delts", "Triceps"], mach_chest_press: ["Chest", "Front Delts", "Triceps"],
  cable_fly_mid: ["Chest"], cable_fly_high: ["Chest"], landmine_press: ["Chest", "Front Delts", "Triceps"],
  tbar_row: ["Upper Back", "Lats", "Rear Delts", "Biceps"], bb_row: ["Upper Back", "Lats", "Rear Delts", "Biceps"], seal_row: ["Upper Back", "Lats", "Rear Delts"],
  meadows_row: ["Lats", "Upper Back", "Rear Delts"], mach_row: ["Upper Back", "Lats", "Biceps"], wide_cable_row: ["Upper Back", "Rear Delts", "Lats"],
  sa_pulldown: ["Lats", "Biceps"], deadlift: ["Lower Back", "Glutes", "Hamstrings", "Traps"], bb_shrug: ["Traps"],
  mach_shoulder_press: ["Front Delts", "Side Delts", "Triceps"], arnold_press: ["Front Delts", "Side Delts", "Triceps"], landmine_ohp: ["Front Delts", "Side Delts", "Triceps"],
  mach_lat_raise: ["Side Delts"], db_rear_fly: ["Rear Delts", "Upper Back"], upright_row: ["Side Delts", "Traps"],
  ez_curl: ["Biceps", "Forearms"], bayesian_curl: ["Biceps"], spider_curl: ["Biceps"], conc_curl: ["Biceps"],
  ez_skull: ["Triceps"], jm_press: ["Triceps", "Chest"], cg_bench: ["Triceps", "Chest", "Front Delts"], db_oh_ext: ["Triceps"], cable_kickback: ["Triceps"],
  rev_wrist_curl: ["Forearms"],
  hack_squat: ["Quads", "Glutes", "Adductors"], pendulum_squat: ["Quads", "Glutes", "Adductors"], front_squat: ["Quads", "Glutes", "Adductors"], goblet_squat: ["Quads", "Glutes", "Adductors"],
  seated_leg_curl: ["Hamstrings"], lying_leg_curl: ["Hamstrings"], nordic_curl: ["Hamstrings"], db_rdl: ["Hamstrings", "Glutes", "Lower Back"],
  bb_hip_thrust: ["Glutes", "Hamstrings"], glute_kickback: ["Glutes", "Hamstrings"], cable_abduction: ["Glutes"],
  adductor: ["Adductors"], copenhagen: ["Adductors", "Obliques"], calf_leg_press: ["Calves"], smith_calf: ["Calves"],
  ab_wheel: ["Abs", "Obliques"], pallof: ["Obliques", "Abs"], woodchop: ["Obliques", "Abs"], neck_ext: ["Neck"],
};
const PROGRAM_NAME = "Nit's V-Taper Plan";

// Week 1 starts Sunday 22 Nov 2026. Anything before counts as week 1.
const PROGRAM_START = "2026-11-22";

const BACK_FIX = [
  { n: "Dead bug", dose: "2 × 8 each side", how: "On your back, arms up, knees bent in the air. Lower the opposite arm and leg slowly. Lower back stays pressed into the floor." },
  { n: "Bird dog", dose: "2 × 8 each side", how: "On hands and knees. Stretch the opposite arm and leg into a straight line, hold 2 seconds. Hips stay level." },
  { n: "Side plank", dose: "2 × 20 to 30 sec each side", how: "On your elbow, hips up, body straight from head to feet." },
  { n: "Glute bridge", dose: "2 × 12", how: "On your back, feet flat. Squeeze your bum and push your hips up. Hold 1 second." },
  { n: "Chin tuck", dose: "2 × 10", how: "Sit tall. Pull your chin straight back like a double chin. Hold 3 seconds." },
];
const COOLDOWN = {
  legs: [{ n: "Hip flexor stretch", dose: "45 sec each side" }, { n: "Hamstring stretch", dose: "45 sec each side" }, { n: "Quad stretch", dose: "30 sec each side" }],
  chest: [{ n: "Doorway chest stretch", dose: "45 sec each side" }],
  back: [{ n: "Lat stretch", dose: "45 sec each side" }],
};
const ROUTINE = [
  { t: "06:00", n: "Wake, weigh in, water, creatine 5g" },
  { t: "06:30", n: "Shake: oats, milk, banana, peanut butter" },
  { t: "07:00", n: "Gym" },
  { t: "09:30", n: "Dal bhat and eggs" },
  { t: "13:30", n: "Roti or chiura with milk or dahi" },
  { t: "16:30", n: "Banana with peanuts or chana" },
  { t: "19:30", n: "Dal bhat (chicken twice a week)" },
  { t: "21:30", n: "Sleep. Side, pillow between knees" },
];



// ---------------------------------------------------------------------------
// NitFit's own body map. Left half is drawn, the right half is its mirror.
// viewBox 0 0 200 460, centre line x = 100. Every muscle is its own shape so
// it can be lit up blue by how many sets it got.
// ---------------------------------------------------------------------------
const BODY = {
  // the body underneath (skin), drawn whole
  base: {
    front: "M100 6 C88 6 82 16 82 30 C82 42 86 50 90 54 L89 62 C80 68 70 72 58 76 C46 80 40 90 38 104 C36 120 36 140 37 160 C36 172 34 186 32 202 C29 218 27 232 26 244 C24 252 22 260 24 270 C26 278 32 278 34 270 C35 262 35 254 37 246 C40 230 44 214 47 198 C49 186 51 176 52 168 C54 182 58 196 62 208 C60 224 58 240 58 262 C58 290 60 312 64 330 C62 350 62 374 66 398 C68 412 68 424 66 434 C64 444 66 452 76 452 C84 452 86 446 84 436 C82 424 82 410 84 396 C88 372 90 352 88 334 C92 310 96 286 98 262 L100 252 Z",
    back: "M100 6 C88 6 82 16 82 30 C82 42 86 50 90 54 L89 62 C80 68 70 72 58 76 C46 80 40 90 38 104 C36 120 36 140 37 160 C36 172 34 186 32 202 C29 218 27 232 26 244 C24 252 22 260 24 270 C26 278 32 278 34 270 C35 262 35 254 37 246 C40 230 44 214 47 198 C49 186 51 176 52 168 C54 182 58 196 62 208 C60 224 58 240 58 262 C58 290 60 312 64 330 C62 350 62 374 66 398 C68 412 68 424 66 434 C64 444 66 452 76 452 C84 452 86 446 84 436 C82 424 82 410 84 396 C88 372 90 352 88 334 C92 310 96 286 98 262 L100 252 Z",
  },
  front: [
    { m: "Neck", d: "M89 50 L94 53 L99 80 L95 81 L88 60 Z" },
    { m: "Traps", d: "M86 60 L92 70 L94 79 C84 79 74 79 64 78 C72 74 80 68 86 60 Z" },
    { m: "Front Delts", d: "M62 80 C54 81 48 86 46 94 C46 102 48 110 51 117 C55 108 60 98 66 88 Z" },
    { m: "Side Delts", d: "M58 78 C48 80 41 88 39 100 C38 108 39 116 41 122 L47 118 C45 108 45 98 49 90 C52 85 55 81 58 78 Z" },
    { m: "Chest", d: "M68 84 C78 82 88 83 98 86 L98 99 C88 100 76 99 62 95 C63 91 65 87 68 84 Z" },
    { m: "Chest", d: "M61 98 C74 102 86 103 98 102 L98 122 C90 128 78 128 68 122 C62 117 57 111 55 105 C57 102 59 100 61 98 Z" },
    { m: "Serratus", d: "M60 114 L67 124 L64 128 L58 120 Z M61 128 L68 136 L65 140 L60 133 Z M62 142 L68 148 L66 152 L62 147 Z" },
    { m: "Biceps", d: "M46 124 C42 134 41 150 43 164 C45 168 48 168 49 165 L49 123 C48 122 47 122 46 124 Z" },
    { m: "Biceps", d: "M51 123 C54 124 56 132 56 142 C56 152 54 160 51 166 L51 123 Z" },
    { m: "Forearms", d: "M42 172 C45 170 48 170 50 173 C48 192 44 212 40 232 C37 234 35 232 34 229 C34 208 37 188 42 172 Z" },
    { m: "Forearms", d: "M52 175 C54 177 55 181 54 187 C53 203 49 219 45 234 L42 234 C46 214 49 194 52 175 Z" },
    { m: "Abs", d: "M87 130 L98 131 L98 148 L86 148 C85 142 85 136 87 130 Z" },
    { m: "Abs", d: "M86 151 L98 151 L98 169 L86 169 Z" },
    { m: "Abs", d: "M86 172 L98 172 L98 191 L87 191 Z" },
    { m: "Abs", d: "M87 194 L98 194 L98 238 C93 232 89 222 87 210 Z" },
    { m: "Obliques", d: "M70 130 C75 133 79 134 83 134 L83 196 C79 204 75 208 70 210 C68 196 67 178 67 160 C67 148 68 138 70 130 Z" },
    { m: "Quads", d: "M64 226 C60 250 59 280 62 306 C63 316 65 324 68 330 L73 328 C72 300 72 270 73 244 C72 236 69 230 64 226 Z" },
    { m: "Quads", d: "M75 236 C80 236 86 240 89 248 C89 276 87 300 83 318 L77 324 C75 296 74 266 75 236 Z" },
    { m: "Quads", d: "M85 296 C90 304 91 318 86 330 C82 334 77 332 76 328 C80 318 83 306 85 296 Z" },
    { m: "Adductors", d: "M91 246 L98 250 C98 266 96 280 92 290 C90 280 90 262 91 246 Z" },
    { m: "Calves", d: "M66 342 C62 356 62 376 66 394 L72 394 C72 376 72 358 70 342 Z" },
    { m: "Tibialis", d: "M75 340 C80 342 84 344 86 348 C86 372 84 396 81 420 L77 420 C77 394 75 366 75 340 Z" },
  ],
  back: [
    { m: "Traps", d: "M100 52 L100 92 C92 90 80 86 66 80 C76 74 84 66 89 58 C92 54 96 52 100 52 Z" },
    { m: "Traps", d: "M100 95 L100 142 C96 128 92 114 86 101 C80 96 74 92 69 88 C79 91 90 94 100 95 Z" },
    { m: "Rear Delts", d: "M62 80 C54 81 48 86 46 94 C46 102 48 110 51 116 C55 106 60 96 66 88 Z" },
    { m: "Side Delts", d: "M58 78 C48 80 41 88 39 100 C38 108 39 116 41 122 L47 118 C45 108 45 98 49 90 C52 85 55 81 58 78 Z" },
    { m: "Upper Back", d: "M68 94 C74 96 80 100 84 106 C86 114 86 120 84 124 L70 120 C67 112 66 102 68 94 Z" },
    { m: "Upper Back", d: "M70 123 L84 127 L87 135 L71 130 Z" },
    { m: "Lats", d: "M68 133 L88 138 L93 150 L94 172 C94 184 92 194 90 200 C82 196 74 186 70 172 C67 158 66 144 68 133 Z" },
    { m: "Lower Back", d: "M95 150 L99 152 L99 214 C95 214 91 212 88 210 C91 200 95 186 95 172 Z" },
    { m: "Triceps", d: "M46 120 C42 132 41 148 43 162 L48 165 C48 148 48 134 48 119 C47 118 47 118 46 120 Z" },
    { m: "Triceps", d: "M50 118 C54 122 55 134 54 150 C53 158 51 164 50 166 L50 118 Z" },
    { m: "Forearms", d: "M42 172 C45 170 48 170 50 173 C48 192 44 212 40 232 C37 234 35 232 34 229 C34 208 37 188 42 172 Z" },
    { m: "Forearms", d: "M52 175 C54 177 55 181 54 187 C53 203 49 219 45 234 L42 234 C46 214 49 194 52 175 Z" },
    { m: "Glutes", d: "M70 196 C78 196 87 200 92 206 L72 210 C70 206 69 201 70 196 Z" },
    { m: "Glutes", d: "M70 213 C64 224 63 237 67 247 C75 256 88 258 99 252 L99 219 C90 213 80 210 70 213 Z" },
    { m: "Hamstrings", d: "M64 262 C60 284 61 306 66 328 L76 330 C76 306 76 284 78 264 C74 262 69 262 64 262 Z" },
    { m: "Hamstrings", d: "M80 264 C86 264 92 262 96 260 C96 284 92 306 86 328 L79 330 C78 306 78 286 80 264 Z" },
    { m: "Calves", d: "M66 342 C61 356 61 378 67 398 C72 404 78 402 80 396 L80 344 C76 340 70 340 66 342 Z" },
    { m: "Calves", d: "M82 344 C86 340 92 342 94 346 C96 366 94 384 88 398 C86 402 83 402 82 398 Z" },
  ],
};
// Which body region each muscle belongs to (for the Levels lists)
const MUSCLE_GROUPS = {
  Upper: ["Chest", "Upper Back", "Lats", "Traps", "Front Delts", "Side Delts", "Rear Delts", "Biceps", "Triceps", "Forearms", "Neck"],
  Lower: ["Abs", "Obliques", "Lower Back", "Glutes", "Quads", "Hamstrings", "Adductors", "Calves"],
};
const ALL_MUSCLES = MUSCLE_GROUPS.Upper.concat(MUSCLE_GROUPS.Lower);
// which side shows each muscle best, and the crop box for small thumbnails
const MUSCLE_VIEW = {
  Chest: ["front", "up"], "Front Delts": ["front", "up"], "Side Delts": ["front", "up"], Biceps: ["front", "up"], Forearms: ["front", "up"], Abs: ["front", "mid"], Obliques: ["front", "mid"], Neck: ["front", "up"],
  Quads: ["front", "low"], Adductors: ["front", "low"], Traps: ["back", "up"], "Rear Delts": ["back", "up"], "Upper Back": ["back", "up"], Lats: ["back", "up"],
  "Lower Back": ["back", "mid"], Triceps: ["back", "up"], Glutes: ["back", "mid"], Hamstrings: ["back", "low"], Calves: ["back", "low"],
};
const CROP = { up: "26 40 148 150", mid: "26 120 148 150", low: "36 220 128 200", full: "14 0 172 460" };

// level: 0..1 for each muscle (0 = untrained). opts: {side, crop, only: [muscles] , theme}
function bodySvg(side, level, opts) {
  opts = opts || {};
  const dark = document.documentElement.dataset.theme !== "light";
  const skin = dark ? "#3a3a3c" : "#d9d9de", off = dark ? "#505054" : "#c3c3ca", line = dark ? "#1c1c1e" : "#f7f7f5";
  const blue = v => { const t = Math.max(0, Math.min(1, v)); const a = [37, 72, 160], b = [79, 140, 255]; return "rgb(" + a.map((x, i) => Math.round(x + (b[i] - x) * t)).join(",") + ")"; };
  const fill = m => { if (opts.only) return opts.only.includes(m) ? "#3b7bff" : off; const v = level ? level[m] || 0 : 0; return v > 0 ? blue(v) : off; };
  const parts = BODY[side].map(p => '<path d="' + p.d + '" fill="' + fill(p.m === "Tibialis" || p.m === "Serratus" ? "-" : p.m) + '" stroke="' + line + '" stroke-width="1.6" stroke-linejoin="round"/>').join("");
  const half = '<path d="' + BODY.base[side] + '" fill="' + skin + '"/>' + parts;
  const head = '<ellipse cx="100" cy="30" rx="16" ry="22" fill="' + skin + '"/>';
  const vb = opts.crop ? CROP[opts.crop] : CROP.full;
  return '<svg class="body" viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg">' + head + '<g>' + half + '</g><g transform="translate(200 0) scale(-1 1)">' + half + "</g></svg>";
}


// ---------- NitFit coach: pure rules, no screen code ----------
const kgTxt = k => (Math.round(k * 100) / 100).toString();
function snap(kg, step, dir) {
  if (!step) return Math.max(0, Math.round(kg * 2) / 2);
  const f = dir < 0 ? Math.floor : dir > 0 ? Math.ceil : Math.round;
  return Math.max(step, f(kg / step + (dir ? 0 : 1e-9)) * step);
}
const e1rm = (kg, reps) => kg > 0 ? kg * (1 + Math.min(reps, 30) / 30) : reps;
const fill = (n, v) => Array.from({ length: n }, () => v);
const unit = ex => ex.t ? " s" : "";

// hist: past sessions for this exercise, oldest first: [{d, sets:[{kg,reps,rir}]}], working sets only
// ctx: {sets, flags (0,1,2), deload (bool), gap (days since any last workout)}
function coachTarget(ex, hist, ctx) {
  hist = hist.map(h => ({ d: h.d, sets: h.sets.map(s => Object.assign({}, s, { raw: s.raw != null ? s.raw : s.reps, reps: s.q === "cheated" ? Math.max(0, s.reps - 2) : s.reps })) }));
  const t = coachCore(ex, hist, ctx);
  if (ctx.light && t.kg != null) t.reason = "Light pump. Stop 2 to 3 reps short of failure. " + t.reason;
  if (ctx.easy && t.tag !== "new") t.reason = "Easy week: keep 3 to 4 reps in the tank. " + t.reason;
  if (ctx.easy && t.tag === "new") t.reason = t.reason.replace("with 2 left in the tank", "with 3 to 4 left in the tank");
  return t;
}
function coachCore(ex, hist, ctx) {
  const lo = ex.r[0], hi = ex.r[1], step = ex.step || 0, n = ctx.sets || 3, u = unit(ex);
  if (!hist.length) {
    return { kg: null, reps: fill(n, null), sets: n, tag: "new", reason: ex.eq === "bw"
      ? "First time. Do as many clean ones as you can, and stop 1 or 2 before failure."
      : "First time. Pick a weight you can lift about " + Math.round((lo + hi) / 2) + " times with 2 left in the tank. Log what you really did." };
  }
  const last = hist[hist.length - 1];
  const kg = last.sets[0].kg || 0;
  let r = last.sets.map(s => s.reps);
  while (r.length < n) r.push(r[r.length - 1]);
  r = r.slice(0, n);
  const lastTxt = "Last time " + (kg ? kgTxt(kg) + " kg × " : "") + last.sets.map(s => s.raw != null ? s.raw : s.reps).join(", ") + u + ".";
  const bw = !kg;
  const down = pct => { if (bw) return kg; let nk = snap(kg * (1 - pct), step, 0); if (nk >= kg) nk = kg - step; return Math.max(step || 0, nk); };

  if (ctx.deload) {
    return { kg, reps: fill(Math.ceil(n / 2), lo), sets: Math.ceil(n / 2), tag: "easy", reason: "Easy week. Half the sets, same weight. Stop 3 reps before failure. This is how you come back stronger." };
  }
  if (ctx.gap >= 14) {
    const s = Math.max(1, Math.ceil(n * 2 / 3));
    return { kg: down(0.2), reps: fill(s, bw ? Math.max(1, Math.round(r[0] * 0.8)) : lo), sets: s, tag: "back", reason: "You were away " + ctx.gap + " days. 20% lighter and fewer sets this week. Build back." };
  }
  if (ctx.gap >= 7) {
    return { kg: down(0.1), reps: fill(n, bw ? Math.max(1, r[0] - 1) : lo), sets: n, tag: "back", reason: "You were away " + ctx.gap + " days. 10% lighter today. Back to normal next time." };
  }
  if (ctx.flags >= 2) {
    const s = Math.max(1, n - 1);
    return { kg, reps: r.slice(0, s), sets: s, tag: "hold", reason: "Bad sleep and low energy. One set less, same weight, no records today. " + lastTxt };
  }
  if (ctx.flags === 1) {
    return { kg, reps: r, sets: n, tag: "hold", reason: "Rough night or low energy. Hold the weight and match last time. " + lastTxt };
  }
  // stuck 3 sessions in a row at the same weight
  if (hist.length >= 3 && !bw) {
    const h3 = hist.slice(-3), tot = h => h.sets.reduce((a, s) => a + s.reps, 0);
    if (h3.every(h => (h.sets[0].kg || 0) === kg) && tot(h3[2]) <= tot(h3[1]) && tot(h3[1]) <= tot(h3[0]) && !r.every(x => x >= hi)) {
      return { kg: down(0.1), reps: fill(n, Math.min(hi, lo + 2)), sets: n, tag: "reset", reason: "Stuck for 3 sessions at " + kgTxt(kg) + " kg. Drop 10% and build back up. Check your sleep and food." };
    }
  }
  if (!bw && r[0] <= lo - 3) {
    const nk = down(0.04 * (lo - r[0]));
    return { kg: nk, reps: fill(n, lo), sets: n, tag: "down", reason: "Too heavy. " + lastTxt + " That is " + (lo - r[0]) + " under the range. Go to " + kgTxt(nk) + " kg." };
  }
  if (!bw && last.sets[0].rir === 0 && r[0] < lo) {
    const nk = down(0);
    return { kg: nk, reps: fill(n, lo), sets: n, tag: "down", reason: "You hit failure early. " + lastTxt + " One step lighter." };
  }
  if (!bw && r[0] >= hi + 3 && !ex.t) {
    const nk = snap(Math.max(kg * (1 + 0.04 * (r[0] - hi)), kg + step), step, 0);
    return { kg: nk, reps: fill(n, lo), sets: n, tag: "up", reason: "Too light. " + lastTxt + " Go up to " + kgTxt(nk) + " kg." };
  }
  if (r.every(x => x >= hi)) {
    if (bw) {
      const add = ex.t ? 5 : 1;
      return { kg, reps: r.map(x => x + add), sets: n, tag: "up", reason: lastTxt + " Top of the range. Add " + add + (ex.t ? " seconds" : " rep") + " to every set." };
    }
    const jump = step / kg;
    const cap = ex.kind === "c" ? hi + 3 : Math.min(25, Math.max(hi + 5, 20));
    if (jump > 0.10 && !r.every(x => x >= cap)) {
      return { kg, reps: r.map(x => Math.min(cap, x + 1)), sets: n, tag: "reps", reason: lastTxt + " The next weight is a " + Math.round(jump * 100) + "% jump, too big. Add reps first, up to " + cap + ", then go up." };
    }
    return { kg: kg + step, reps: fill(n, lo), sets: n, tag: "up", reason: lastTxt + " Every set hit the top. Add " + kgTxt(step) + " kg." };
  }
  if (r[0] >= hi) {
    return { kg, reps: r.map(x => x >= hi ? hi : x + 1), sets: n, tag: "reps", reason: lastTxt + " First set hit the top. Same weight. Bring the other sets up." };
  }
  return { kg, reps: r.map(x => Math.min(hi, Math.max(lo, x + 1))), sets: n, tag: "reps", reason: lastTxt + " Same weight. Beat it by 1 rep per set." };
}

function warmupSets(ex, kg) {
  if (!kg || ex.kind !== "c" || ex.eq === "bw") return [];
  const s = ex.step || 2.5;
  const out = [[0.5, 8], [0.7, 4], [0.85, 2]].map(([p, reps]) => [snap(kg * p, s, 0), reps]).filter(w => w[0] < kg);
  return out.filter((w, i) => i === 0 || w[0] !== out[i - 1][0]);
}

// best strength score per session for an exercise, and whether it has stalled
function stalled(hist) {
  // Small lifts sit still for a session or two between weight jumps. That is
  // normal. Stuck means four sessions with nothing better than before them.
  if (hist.length < 6) return false;
  const best = h => Math.max(...h.sets.map(s => e1rm(s.kg || 0, s.reps)));
  const b = hist.map(best), before = Math.max(...b.slice(0, -4)), recent = Math.max(...b.slice(-4));
  return recent <= before * 1.002;
}

// smooth weight trend: each day moves 10% toward the new weight. Missing days are filled in a straight line.
function trendSeries(weights) {            // weights: [{d, kg}] sorted by day
  const out = []; let t = null, prev = null;
  const dayNum = d => Math.round(Date.parse(d + "T00:00:00Z") / 864e5);
  for (const w of weights) {
    if (t === null) { t = w.kg; }
    else {
      const gap = dayNum(w.d) - dayNum(prev.d);
      for (let i = 1; i <= gap; i++) { const v = prev.kg + (w.kg - prev.kg) * i / gap; t = t + 0.1 * (v - t); }
    }
    out.push({ d: w.d, kg: w.kg, trend: t }); prev = w;
  }
  return out;
}

// weekly food check-in. days: last 14 days oldest first [{d, kcal, meals, weighed, trend}]
function foodCheckin(days, s) {              // s: {tdee, kcalTarget, goalRate, exclude}
  const last7 = days.slice(-7);
  const isLogged = x => x.meals >= 2 && x.kcal >= 0.6 * s.kcalTarget;
  const logged7 = last7.filter(isLogged).length, weigh7 = last7.filter(x => x.weighed).length;
  const hold = why => ({ status: "hold", tdee: s.tdee, kcalTarget: s.kcalTarget, reason: why });
  if (s.exclude) return hold("This week is not counted (" + s.exclude + "). Target stays at " + s.kcalTarget + ".");
  if (logged7 < 4) return hold("Only " + logged7 + " of 7 days logged. Target stays at " + s.kcalTarget + ". Log at least 4 days.");
  if (weigh7 < 3) return hold("Only " + weigh7 + " weigh-ins this week. Target stays at " + s.kcalTarget + ". Weigh in every morning.");
  const lg = days.filter(isLogged), tr = days.filter(x => x.trend != null);
  if (tr.length < 2) return hold("Not enough weight data yet. Target stays at " + s.kcalTarget + ".");
  const meanKcal = lg.reduce((a, x) => a + x.kcal, 0) / lg.length;
  const span = Math.max(1, (Date.parse(tr[tr.length - 1].d) - Date.parse(tr[0].d)) / 864e5);
  const perDay = (tr[tr.length - 1].trend - tr[0].trend) / span;
  const raw = meanKcal - perDay * 5800;
  const tdee = Math.round(s.tdee + 0.5 * (raw - s.tdee));
  const surplus = Math.min(400, Math.max(150, s.goalRate * 5800 / 7));
  let target = tdee + surplus;
  target = Math.max(s.kcalTarget - 150, Math.min(s.kcalTarget + 150, target));
  target = Math.round(target / 25) * 25;
  const wk = perDay * 7, dir = target > s.kcalTarget ? "up" : target < s.kcalTarget ? "down" : "same";
  const reason = "Weight trend " + (wk >= 0 ? "+" : "") + wk.toFixed(2) + " kg a week, eating about " + Math.round(meanKcal / 10) * 10 + ". " +
    (dir === "same" ? "Target stays at " + target + "." : "Target goes " + dir + " to " + target + ".");
  return { status: "updated", tdee, raw: Math.round(raw), kcalTarget: target, weekly: wk, reason };
}


// ---------------------------------------------------------------------------
// Smart progression with RIR (reps left in the tank).
// ---------------------------------------------------------------------------
// RIR target for every set. Easy weeks and light pumps stay at 3.
function rirTargets(ex, item, week, n) {
  if (week <= 2 || (item && item.light)) return fill(n, 3);
  const comp = ex.kind === "c";
  return Array.from({ length: n }, (_, k) => k === n - 1 ? (comp ? 1 : 0) : (comp ? 2 : 1));
}
// Reps "at the target effort": 8 reps with 4 in the tank when the target was 2
// counts like 10. Capped at 3 either way so one odd set can't swing things.
function effReps(s, tRir) {
  let r = s.reps;
  if (s.rir != null && tRir != null) r += Math.max(-3, Math.min(3, s.rir - tRir));
  if (s.q === "cheated") r -= 2;
  return Math.max(0, r);
}
function smartTarget(ex, hist, ctx) {
  const adj = hist.map(h => ({ d: h.d, sets: h.sets.map(s => Object.assign({}, s, { raw: s.reps, reps: effReps(s, s.tRir), q: "clean" })) }));
  return coachTarget(ex, adj, ctx);
}
// Rows for today, after the sets already logged in this workout.
// If a set comes out too easy or too hard, the sets after it change straight away.
function liveRows(ex, base, logged, rirT) {
  const lo = ex.r[0], hi = ex.r[1], step = ex.step || 0, n = rirT.length, rows = [], events = [];
  let kg = base.kg;
  for (let k = 0; k < n; k++) {
    const s = logged[k];
    if (s) {
      rows.push({ kg: s.kg, lo, hi, rir: rirT[k], done: true });
      if (step && s.kg > 0) {
        const eff = effReps(s, rirT[k]); let nk = s.kg, why = "";
        if (eff >= hi + 2) { nk = s.kg + step * (eff >= hi + 5 ? 2 : 1); why = "Set " + (k + 1) + " was easier than the target, so the next sets go up to " + kgTxt(nk) + " kg."; }
        else if (eff < lo - 1) { nk = Math.max(step, s.kg - step * (eff < lo - 3 ? 2 : 1)); why = "Set " + (k + 1) + " was harder than the target, so the next sets drop to " + kgTxt(nk) + " kg."; }
        if (why && k < n - 1 && !logged[k + 1]) events.push({ k, ts: s.ts, text: why, from: s.kg, to: nk });
        kg = nk;
      } else if (kg == null) kg = s.kg;
      continue;
    }
    rows.push({ kg, lo, hi, rir: rirT[k], done: false, adjusted: base.kg != null && kg != null && kg !== base.kg, reps: base.reps[k] != null ? base.reps[k] : base.reps[base.reps.length - 1] });
  }
  return { rows, events };
}



// ---------- NitFit core: storage, events, state, GitHub sync ----------
const APP_VERSION = "15.18.1";
const pad2 = n => String(n).padStart(2, "0");
const dstr = dt => dt.getFullYear() + "-" + pad2(dt.getMonth() + 1) + "-" + pad2(dt.getDate());
const today = () => dstr(new Date());
const addDays = (d, n) => { const t = new Date(d + "T12:00:00"); t.setDate(t.getDate() + n); return dstr(t); };
const dow = d => new Date(d + "T12:00:00").getDay();
const daysBetween = (a, b) => Math.round((Date.parse(b + "T12:00:00") - Date.parse(a + "T12:00:00")) / 864e5);
const dayNum = d => Math.round(Date.parse(d + "T00:00:00Z") / 864e5);
let uidT = 0, uidN = 0;
const uid = () => { const t = Date.now(); if (t === uidT) uidN++; else { uidT = t; uidN = 0; } return t.toString(36).padStart(9, "0") + uidN.toString(36).padStart(3, "0") + Math.random().toString(36).slice(2, 7).padEnd(5, "0"); };
const tzOff = () => { const o = -new Date().getTimezoneOffset(), a = Math.abs(o); return (o < 0 ? "-" : "+") + pad2(Math.floor(a / 60)) + ":" + pad2(a % 60); };
const clone = o => JSON.parse(JSON.stringify(o));
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const niceDate = d => { const t = new Date(d + "T12:00:00"); return t.getDate() + " " + MONTHS[t.getMonth()] + (t.getFullYear() !== new Date().getFullYear() ? " " + t.getFullYear() : ""); };

// ----- phone storage (IndexedDB) -----
let IDB = null; const KV = {};
function idbOpen() {
  return new Promise((res, rej) => {
    const r = indexedDB.open("nitfit", 1);
    r.onupgradeneeded = () => { const db = r.result; db.createObjectStore("events", { keyPath: "id" }); db.createObjectStore("kv"); db.createObjectStore("media"); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
function idbDo(store, mode, fn) {
  return new Promise((res, rej) => {
    const t = IDB.transaction(store, mode), rq = fn(t.objectStore(store));
    t.oncomplete = () => res(rq ? rq.result : undefined); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error || new Error("Storage stopped"));
  });
}
function kvSet(k, v) { KV[k] = v; return idbDo("kv", "readwrite", s => { s.put(v, k); }).catch(storageFail); }
async function kvLoad() {
  const keys = await idbDo("kv", "readonly", s => s.getAllKeys()), vals = await idbDo("kv", "readonly", s => s.getAll());
  keys.forEach((k, i) => KV[k] = vals[i]);
}
let storageBroken = "";
function storageFail(e) { storageBroken = (e && e.name === "QuotaExceededError") ? "Your phone is out of space. Free some space now." : "Could not save to the phone. Close NitFit and open it again."; if (typeof render === "function") render(); }

// ----- events and state -----
const DEFAULT_SETTINGS = { theme: "dark", vol: 0.6, restOn: true, smart: true, warmAuto: false, propagate: true, rirTrack: true, ssScroll: true, autoNext: true, keepAlive: true, showClock: true, dashHide: [] };
let EV = []; const EVIDS = new Set(); let S = null;
function freshState() {
  return { sessions: {}, sets: {}, bySession: {}, byEx: {}, weights: {}, waists: {}, measures: {}, settings: clone(DEFAULT_SETTINGS), program: {}, exo: {}, fixDone: {} };
}
const evSort = (a, b) => a.ts < b.ts ? -1 : a.ts > b.ts ? 1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
function rebuild() {
  EV.sort(evSort); S = freshState();
  const dead = new Set(); for (const e of EV) if (e.type === "entity.deleted" && e.p) dead.add(e.p.ref);
  for (const e of EV) if (!dead.has(e.id)) applyEvent(e);
  if (typeof demoFill === "function") demoFill();
}
function removeRef(id) {
  const st = S.sets[id];
  if (st) { delete S.sets[id]; const a = S.bySession[st.sessionId], b = S.byEx[st.exId]; if (a) a.splice(a.indexOf(id), 1); if (b) b.splice(b.indexOf(id), 1); return; }
  if (S.sessions[id]) { delete S.sessions[id]; return; }
  for (const k of ["weights", "waists", "measures"]) for (const d in S[k]) if (S[k][d].id === id) { delete S[k][d]; return; }
}
function applyEvent(e) {
  const p = e.p || {};
  switch (e.type) {
    case "session.started": if (!p.v2) break; S.sessions[e.id] = { id: e.id, d: e.d, startTs: e.ts, endTs: null, dayKey: p.dayKey, name: p.name || "", items: p.items || [] }; S.bySession[e.id] = S.bySession[e.id] || []; break;
    case "session.edited": if (S.sessions[p.sessionId]) S.sessions[p.sessionId].items = p.items; break;
    case "session.finished": if (S.sessions[p.sessionId]) S.sessions[p.sessionId].endTs = p.endTs || e.ts; break;
    case "set.logged": if (!S.sessions[p.sessionId]) break; S.sets[e.id] = { id: e.id, d: e.d, ts: e.ts, sessionId: p.sessionId, exId: p.exId, idx: p.idx, kg: p.kg || 0, reps: p.reps, p: p.p || 0, note: p.note || "", rir: p.rir == null ? null : p.rir, w: !!p.w, q: p.q || "clean", tKg: p.tKg, tReps: p.tReps, tRir: p.tRir };
      (S.bySession[p.sessionId] = S.bySession[p.sessionId] || []).push(e.id); (S.byEx[p.exId] = S.byEx[p.exId] || []).push(e.id); break;
    case "set.q": if (S.sets[p.ref]) S.sets[p.ref].q = p.q; break;
    case "set.rir": if (S.sets[p.ref]) S.sets[p.ref].rir = p.rir; break;
    case "set.note": if (S.sets[p.ref]) S.sets[p.ref].note = p.note || ""; break;
    case "set.edited": if (S.sets[p.ref]) { if (p.p != null) S.sets[p.ref].p = p.p; if (p.kg != null) S.sets[p.ref].kg = p.kg; if (p.reps != null) S.sets[p.ref].reps = p.reps; } break;
    case "entity.deleted": removeRef(p.ref); break;
    case "weight.logged": S.weights[e.d] = { id: e.id, d: e.d, kg: p.kg, bf: p.bf == null ? null : p.bf }; break;
    case "waist.logged": S.waists[e.d] = { id: e.id, d: e.d, inch: p.inch }; break;
    case "measure.logged": S.measures[e.d] = Object.assign({ id: e.id, d: e.d }, p); break;
    case "settings.upserted": Object.assign(S.settings, p); break;
    case "program.upserted": if (p.dayKey && p.items) S.program[p.dayKey] = p.items; if (p.dayKey && p.reset) delete S.program[p.dayKey]; break;
    case "exercise.upserted": S.exo[p.exId] = Object.assign(S.exo[p.exId] || {}, p); break;
    case "fix.done": S.fixDone[p.sessionId] = p.done || []; break;
  }
}
function addEvent(type, p, d) {
  const e = { id: uid(), ts: new Date().toISOString(), tz: tzOff(), d: d || today(), type, v: 1, dev: KV.dev, p };
  EV.push(e); EVIDS.add(e.id); applyEvent(e);
  idbDo("events", "readwrite", s => { s.put(e); }).catch(storageFail);
  markDirty(e.d.slice(0, 7)); syncSoon();
  return e;
}
const DIRTYSEQ = {};
function markDirty(m) { DIRTYSEQ[m] = (DIRTYSEQ[m] || 0) + 1; const a = KV.dirty || []; if (!a.includes(m)) { a.push(m); kvSet("dirty", a); } }
const getEx = id => { const b = EXMAP[id], o = S.exo[id]; return b || o ? Object.assign({ id, n: id, m: "Other", eq: "machine", kind: "i", r: [10, 15], rest: 90, step: 2.5, cue: "" }, b, o && o.custom ? o : {}) : null; };
const allExercises = () => EXERCISES.map(e => getEx(e.id)).concat(Object.values(S.exo).filter(o => o.custom && !EXMAP[o.exId]).map(o => getEx(o.exId)));

// history of one exercise: finished sets grouped by workout, oldest first
function histFor(exId, skipSid) {
  const by = {};
  for (const id of S.byEx[exId] || []) { const st = S.sets[id]; if (!st || st.w || st.sessionId === skipSid || !S.sessions[st.sessionId]) continue; (by[st.sessionId] = by[st.sessionId] || []).push(st); }
  return Object.keys(by).map(sid => ({ sid, d: S.sessions[sid].d, sets: by[sid].sort((a, b) => a.idx - b.idx) })).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.sid < b.sid ? -1 : 1);
}
const sessionSets = sid => (S.bySession[sid] || []).map(id => S.sets[id]).filter(x => x && !x.w);
const sessionAllSets = sid => (S.bySession[sid] || []).map(id => S.sets[id]).filter(Boolean);
const sessionsSorted = () => Object.values(S.sessions).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.startTs < b.startTs ? -1 : a.startTs > b.startTs ? 1 : a.id < b.id ? -1 : 1);
function activeSession() {
  const open = sessionsSorted().filter(s => !s.endTs); if (!open.length) return null;
  const s = open[open.length - 1]; return Date.now() - Date.parse(s.startTs) < 18 * 3600e3 ? s : null;
}
const weightList = () => Object.values(S.weights).sort((a, b) => a.d < b.d ? -1 : 1);
// which program week: weeks 1 and 2 are easy (2 sets), 3 and 4 the planned sets, 5 on the full sets
function programWeek(d) { const n = Math.floor(daysBetween(PROGRAM_START, d) / 7) + 1; return Math.max(1, n); }
function setsFor(item, d) { if (item.fixed) return item.sets; const w = programWeek(d); return w <= 2 ? Math.min(2, item.sets) : w <= 4 ? item.sets : (item.p5 || item.sets); }
function planFor(dayKey) { return S.program[dayKey] || (DAYS[dayKey] ? DAYS[dayKey].items : []); }

// ----- GitHub sync -----
const GH = "https://api.github.com/repos/";
const repoName = () => KV.repo || "nitpaudel/nitfit-data";
const ghH = () => ({ Authorization: "Bearer " + KV.token, Accept: "application/vnd.github+json" });
const toB64 = s => { const b = new TextEncoder().encode(s); let x = ""; for (let i = 0; i < b.length; i += 0x8000) x += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(x); };
const fromB64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, "")), c => c.charCodeAt(0)));
const ghErr = r => Object.assign(new Error(r.status === 401 ? "Your key stopped working. Paste a new one in Settings." : r.status === 403 ? "GitHub said no. The key needs Contents: Read and write on nitfit-data." : r.status === 404 ? "Can't find nitfit-data. Check the key was given access to it." : "GitHub error " + r.status), { status: r.status });
async function ghGet(path) {
  const r = await fetch(GH + repoName() + "/contents/" + path, { headers: ghH(), cache: "no-store" });
  if (r.status === 404) return null; if (!r.ok) throw ghErr(r);
  const j = await r.json(); if (Array.isArray(j)) return { list: j };
  if (j.size > 0 && !j.content) throw new Error("A data file got too big to read. Tell Claude.");
  return { text: j.content ? fromB64(j.content) : "", sha: j.sha };
}
async function ghPut(path, text, sha, message) {
  const body = { message, content: toB64(text) }; if (sha) body.sha = sha;
  const r = await fetch(GH + repoName() + "/contents/" + path, { method: "PUT", headers: Object.assign({ "Content-Type": "application/json" }, ghH()), body: JSON.stringify(body) });
  if (!r.ok) throw ghErr(r);
}
const wait = ms => new Promise(r => setTimeout(r, ms));
const monthPath = m => "log/" + m.slice(0, 4) + "/" + m + ".jsonl";
let syncing = false, syncAgain = false, syncTimer = null, syncPulled = 0;
function syncSoon() { if (!KV.token) return; clearTimeout(syncTimer); syncTimer = setTimeout(() => syncNow(), 4000); }
async function syncMonth(m) {
  for (let attempt = 0; ; attempt++) {
    const f = await ghGet(monthPath(m)), remote = [], keep = [];
    for (const line of (f ? f.text : "").split("\n")) { if (!line.trim()) continue; try { const o = JSON.parse(line); if (o && o.id) remote.push(o); else keep.push(line); } catch (_) { keep.push(line); } }
    const fresh = remote.filter(o => !EVIDS.has(o.id));
    if (fresh.length) { await idbDo("events", "readwrite", s => { fresh.forEach(o => s.put(o)); }); fresh.forEach(o => { EV.push(o); EVIDS.add(o.id); }); syncPulled += fresh.length; }
    const rid = new Set(remote.map(o => o.id)), mine = EV.filter(e => e.d && e.d.slice(0, 7) === m && !rid.has(e.id));
    if (!mine.length) return;
    const merged = remote.concat(mine).sort(evSort), mid = new Set(merged.map(o => o.id));
    if (merged.length < remote.length || remote.some(o => !mid.has(o.id))) throw new Error("Safety stop: saving would have removed data. Nothing was changed. Tell Claude.");
    try { await ghPut(monthPath(m), keep.concat(merged.map(o => JSON.stringify(o))).join("\n") + "\n", f && f.sha, "nitfit: " + m + " +" + mine.length); return; }
    catch (e) { if ((e.status === 409 || e.status === 422) && attempt < 5) { await wait(400 * (attempt + 1)); continue; } throw e; }
  }
}
async function listMonths() {
  const out = [], top = await ghGet("log"); if (!top || !top.list) return out;
  for (const y of top.list.filter(x => x.type === "dir")) { const l = await ghGet("log/" + y.name); if (l && l.list) l.list.forEach(x => { const m = /^(\d{4}-\d{2})\.jsonl$/.exec(x.name); if (m) out.push(m[1]); }); }
  return out;
}
const buildExport = () => ({ app: "NitFit", schema: 1, exported: new Date().toISOString(), events: EV.slice().sort(evSort) });
async function monthlyBackup() {
  const m = today().slice(0, 7); if (KV.backupMonth === m || !EV.length) return;
  const path = "backup/export-" + m + ".json";
  if (!(await ghGet(path))) await ghPut(path, JSON.stringify(buildExport()), null, "nitfit: monthly backup " + m);
  await kvSet("backupMonth", m);
}
async function syncNow(full) {
  if (!KV.token) return false;
  if (syncing) { syncAgain = true; return false; }
  syncing = true; syncPulled = 0; if (typeof syncPaint === "function") syncPaint();
  let okAll = true;
  try {
    const t = today(), months = new Set((KV.dirty || []).concat([t.slice(0, 7), addDays(t, -31).slice(0, 7)]));
    if (full) (await listMonths()).forEach(m => months.add(m));
    for (const m of Array.from(months).sort()) { const seq = DIRTYSEQ[m] || 0; await syncMonth(m); if ((DIRTYSEQ[m] || 0) === seq) await kvSet("dirty", (KV.dirty || []).filter(x => x !== m)); else syncAgain = true; }
    await kvSet("lastSync", Date.now()); await kvSet("syncErr", "");
    try { await monthlyBackup(); } catch (_) {}
  } catch (e) { okAll = false; await kvSet("syncErr", (navigator.onLine === false || e instanceof TypeError) ? "Offline. It will save when you are back online." : (e.message || "Could not reach GitHub.")); }
  syncing = false;
  if (syncPulled) { rebuild(); if (typeof render === "function") render(); }
  if (typeof syncPaint === "function") syncPaint();
  if (syncAgain) { syncAgain = false; setTimeout(() => syncNow(), 300); }
  return okAll;
}
async function connectKey(token) {
  token = (token || "").trim(); if (!token) throw new Error("Paste the key first.");
  const r = await fetch(GH + repoName(), { headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json" }, cache: "no-store" });
  if (r.status === 401) throw new Error("That key did not work. Copy it again from GitHub.");
  if (r.status === 404) throw new Error("The key can't see nitfit-data. When you make the key, pick Only select repositories, then nitfit-data.");
  if (!r.ok) throw new Error("GitHub said " + r.status + ". Try again.");
  const info = await r.json(); if (!info.private) throw new Error("nitfit-data is public. Make it private first.");
  await kvSet("token", token);
  EV.forEach(e => { if (e.d) markDirty(e.d.slice(0, 7)); });
  const ok = await syncNow(true);
  if (!ok) { const msg = KV.syncErr; if (/Contents|said no/.test(msg)) { await kvSet("token", ""); } throw new Error(msg); }
}
function syncStatus() {                      // {color, text}
  if (storageBroken) return { c: "red", t: storageBroken };
  if (!KV.token) return { c: "red", t: "Not backed up" };
  if (KV.syncErr) return { c: /Offline/.test(KV.syncErr) ? "amber" : "red", t: KV.syncErr };
  if (syncing) return { c: "amber", t: "Saving..." };
  if ((KV.dirty || []).length) return { c: "amber", t: "Waiting to save" };
  if (!KV.lastSync) return { c: "amber", t: "Not saved yet" };
  const s = Math.round((Date.now() - KV.lastSync) / 1000);
  return { c: s > 86400 ? "red" : "green", t: "Saved " + (s < 60 ? "just now" : s < 3600 ? Math.round(s / 60) + " min ago" : s < 86400 ? Math.round(s / 3600) + " h ago" : Math.round(s / 86400) + " days ago") };
}
async function importExport(obj) {
  if (!obj || !Array.isArray(obj.events)) throw new Error("That is not a NitFit backup file.");
  const fresh = obj.events.filter(o => o && o.id && o.type && !EVIDS.has(o.id));
  if (fresh.length) { await idbDo("events", "readwrite", s => { fresh.forEach(o => s.put(o)); }); fresh.forEach(o => { EV.push(o); EVIDS.add(o.id); if (o.d) markDirty(o.d.slice(0, 7)); }); rebuild(); syncSoon(); }
  return fresh.length;
}
async function coreBoot() {
  IDB = await idbOpen(); await kvLoad();
  if (!KV.dev) await kvSet("dev", "d" + Math.random().toString(36).slice(2, 8));
  EV = await idbDo("events", "readonly", s => s.getAll()); EV.forEach(e => EVIDS.add(e.id)); rebuild();
}

// ---------------------------------------------------------------------------
// NitFit screens: Dashboard, Workout, Levels, More, plus the workout preview
// and the logging screen. Bottom sheets for everything else.
// ---------------------------------------------------------------------------
const $ = (s, el) => (el || document).querySelector(s);
const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
const ACT = {};
let TAB = "dashboard", PAGE = null, LOGI = null, FLIP = "front", LVRANGE = 1, RINGMODE = "program", PROGOPEN = true, WKOFF = 0;
const SCROLL = {}, WARM = {}, PENDRIR = {}, DRAFT = {};
let STACK = [], CALOPEN = false, LIBOPEN = true, INFOTAB = "Instructions", INFO_ID = null, TED = null, ENTRY_D = null;
const RNG = {}, AVG = {}, PTAB = {}, CALM2 = {};
const setOn = (k, def) => { const v = S.settings[k]; return v == null ? (def == null ? true : def) : v !== false; };
const numIn = v => { if (v == null) return null; const n = parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : null; };
const fmtKg = k => (Math.round(k * 100) / 100).toString();
const fmtDur = ms => { const m = Math.max(0, Math.round(ms / 60000)); return m >= 60 ? Math.floor(m / 60) + " h " + (m % 60) + " min" : m + " min"; };
const fmtClock = ms => { const t = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60; return h + ":" + pad2(m) + ":" + pad2(t % 60); };
const isStandalone = () => navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
const DAY2 = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const ico = p => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + p + "</svg>";
const I = {
  dash: ico('<rect x="4" y="4" width="6.5" height="9" rx="1.2"/><rect x="13.5" y="4" width="6.5" height="5" rx="1.2"/><rect x="4" y="15.5" width="6.5" height="4.5" rx="1.2"/><rect x="13.5" y="11.5" width="6.5" height="8.5" rx="1.2"/>'),
  dumb: ico('<path d="M6.3 14.6l3.1 3.1M14.6 6.3l3.1 3.1M9.4 14.6l5.2-5.2M4.1 16.8l3.1 3.1M16.8 4.1l3.1 3.1M5.2 12.5l6.3 6.3M12.5 5.2l6.3 6.3"/>'),
  rocket: ico('<path d="M12 3c3 2.2 4.5 5.6 4.3 10.2L14.5 16h-5l-1.8-2.8C7.5 8.6 9 5.2 12 3z"/><circle cx="12" cy="9.5" r="1.6"/><path d="M8 13.5l-2.5 2.2.7 3.3 2.8-2M16 13.5l2.5 2.2-.7 3.3-2.8-2M10.5 19.5L12 21l1.5-1.5"/>'),
  more: ico('<circle cx="12" cy="12" r="8.5"/><circle cx="8.3" cy="12" r=".6" fill="currentColor"/><circle cx="12" cy="12" r=".6" fill="currentColor"/><circle cx="15.7" cy="12" r=".6" fill="currentColor"/>'),
  plus: ico('<path d="M12 5v14M5 12h14"/>'),
  cal: ico('<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>'),
  kebab: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5.5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="18.5" r="1.9"/></svg>',
  chev: '<svg class="chev" viewBox="0 0 9 15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5l6 6-6 6"/></svg>',
  up: ico('<path d="M6 15l6-6 6 6"/>'),
  back: ico('<path d="M15 5l-7 7 7 7"/>'),
  x: ico('<path d="M6 6l12 12M18 6L6 18"/>'),
  tick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  menu: ico('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  watch: ico('<circle cx="12" cy="13.5" r="7"/><path d="M12 13.5V10M10 3h4M18 6.5l1.3-1.3"/>'),
  wand: ico('<path d="M4 20l10.5-10.5M13 5.5l1-2.5 1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1z"/><path d="M19 12l.6 1.4 1.4.6-1.4.6L19 16l-.6-1.4-1.4-.6 1.4-.6z"/>'),
  bars: ico('<path d="M6 20v-6M12 20V6M18 20v-9"/>'),
  target: ico('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>'),
  swap: ico('<path d="M5 9h12l-3.5-3.5M19 15H7l3.5 3.5"/>'),
  ss: ico('<path d="M7 4L4 7l3 3M4 7h12a3 3 0 013 3M17 20l3-3-3-3M20 17H8a3 3 0 01-3-3"/>'),
  dup: ico('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2"/>'),
  remove: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#e8453c"/><path d="M7 12h10" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>',
  empty: ico('<path d="M4 5v14M8 12h12M15 7l5 5-5 5"/>'),
  hist: ico('<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>'),
  rotate: ico('<path d="M20 11a8 8 0 00-14.6-4.5M4 4v3.5h3.5M4 13a8 8 0 0014.6 4.5M20 20v-3.5h-3.5"/>'),
  info: ico('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'),
  fire: ico('<path d="M12 21c-4 0-6.5-2.6-6.5-6.2 0-4 3.6-5.4 4.2-9.8 2.6 1.6 4 4 4.3 6.4 1-.8 1.6-2 1.7-3.4 1.8 1.6 2.8 4 2.8 6.6C18.5 18.4 16 21 12 21z"/>'),
  scale: ico('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9.5a4 4 0 016 0L12.6 12"/>'),
  tape: ico('<circle cx="10" cy="11" r="6"/><circle cx="10" cy="11" r="2"/><path d="M16 11h4v6h-10"/>'),
  ruler: ico('<path d="M4 16L16 4l4 4L8 20z"/><path d="M8 12l2 2M11 9l2 2M14 6l2 2"/>'),
  clock: ico('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  cloud: ico('<path d="M7 18h10a4 4 0 00.5-8 5.5 5.5 0 00-10.7 1.5A3.3 3.3 0 007 18z"/>'),
  file: ico('<path d="M6 3.5h8l4 4V20a.5.5 0 01-.5.5h-11A.5.5 0 016 20z"/><path d="M14 3.5V8h4"/>'),
  moon: ico('<path d="M19 14.5A7.5 7.5 0 019.5 5a7.5 7.5 0 109.5 9.5z"/>'),
  bell: ico('<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15zM10 20.5a2 2 0 004 0"/>'),
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1"/><rect x="13.5" y="5" width="4" height="14" rx="1"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 001.5.9l10-6.5a1 1 0 000-1.7l-10-6.5A1 1 0 008 5.5z"/></svg>',
  stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="6.5" width="11" height="11" rx="2"/></svg>',
  flag: ico('<path d="M6 21V4M6 4.5h10.5l-2 4 2 4H6"/>'),
  gear: ico('<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>'),
  mini: ico('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 15.5h8"/>'),
  sliders: ico('<path d="M5 7h9M18 7h1M5 12h3M12 12h7M5 17h11M20 17h-1"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="17" r="2"/>'),
  trash: ico('<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/>'),
  pencil: ico('<path d="M4 20l1-4L16 5l3 3L8 19z"/>'),
  sun: ico('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>'),
  next: ico('<path d="M6 6l6 6-6 6M13 6l6 6-6 6"/>'),
  gym: ico('<path d="M4 20V9l8-5 8 5v11M9 20v-6h6v6"/>'),
  down: '<svg class="dn" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4.5l3 3 3-3"/></svg>',
  book: ico('<path d="M5 4.5h10a3 3 0 013 3V20H8a3 3 0 01-3-3z"/><path d="M5 17a3 3 0 013-3h10"/>'),
};

// ----- small things -----
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 2200); }
let hapticEl = null;
function haptic() {
  try {
    if (navigator.vibrate) return navigator.vibrate(8);
    if (!hapticEl) { hapticEl = document.createElement("input"); hapticEl.type = "checkbox"; hapticEl.setAttribute("switch", ""); hapticEl.style.cssText = "position:absolute;opacity:0;pointer-events:none"; document.body.appendChild(hapticEl); }
    hapticEl.checked = !hapticEl.checked;
  } catch (_) {}
}
function applyTheme() {
  const t = (S && S.settings.theme) || "dark", r = t === "system" ? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : t;
  document.documentElement.dataset.theme = r;
  try { localStorage.setItem("nitfit:theme", r); } catch (_) {}
  const m = $('meta[name="theme-color"]'); if (m) m.content = r === "light" ? "#fbfbf9" : "#181818";
}

// ----- sheets -----
let SHEET = null;
function openSheet(title, sub, html, opts) {
  opts = opts || {}; SHEET = opts.name || title;
  const sh = $("#sheet");
  sh.classList.toggle("tall", !!opts.tall);
  sh.classList.toggle("ios", !!opts.ios);        // 15.5: Apple look (SF font, iOS header and buttons)
  if (opts.titleHtml) $(".shd h3", sh).innerHTML = opts.titleHtml; else $(".shd h3", sh).textContent = title;
  $(".shd p", sh).textContent = sub || ""; $(".shd p", sh).hidden = !sub;
  $(".shd .shr", sh).innerHTML = opts.right || "";
  $(".sbody", sh).innerHTML = html; if (!opts.keep) $(".sbody", sh).scrollTop = 0;
  sh.style.transform = ""; $("#scrim").classList.add("on"); sh.classList.add("on");
  const sb = $(".sbody", sh);
  if (opts.bottom) sb.scrollTop = sb.scrollHeight;     // calendars open on the month you are in
  ringAnim(sb);
}
function closeSheet() { if (GP) gpClose(); SHEET = null; $("#sheet").classList.remove("on"); $("#scrim").classList.remove("on"); $("#sheet").style.transform = ""; if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }
ACT.closeSheet = closeSheet;
(function sheetDrag() {
  let y0 = null, dy = 0;
  document.addEventListener("touchstart", e => { if (!e.target.closest(".grab,.shd") || !$("#sheet").classList.contains("on")) return; y0 = e.touches[0].clientY; dy = 0; $("#sheet").style.transition = "none"; }, { passive: true });
  document.addEventListener("touchmove", e => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); $("#sheet").style.transform = "translateY(" + dy + "px)"; }, { passive: true });
  document.addEventListener("touchend", () => { if (y0 == null) return; y0 = null; const sh = $("#sheet"); sh.style.transition = ""; if (dy > 110) closeSheet(); else sh.style.transform = ""; });
})();

// ----- reading the plan -----
const dayKeyFor = d => DAYMAP[dow(d)];
const weekStart = d => addDays(d, -((dow(d) + 6) % 7));
const weekSun = weekStart;
const exFor = it => { const e = getEx(it.ex); return e ? Object.assign({}, e, it.r ? { r: it.r } : {}) : null; };
const tagsOf = id => TAGS[id] || ((S.exo[id] && S.exo[id].custom && S.exo[id].tags && S.exo[id].tags.length) ? S.exo[id].tags : [(getEx(id) || {}).m || "Other"]);
function itemsForDay(dk, d) { return planFor(dk).map(it => Object.assign({}, it, { n: setsFor(it, d) })); }
function ssLabels(items) { const out = [], seen = {}; items.forEach(it => { if (!it.ss) { out.push(""); return; } seen[it.ss] = (seen[it.ss] || 0) + 1; out.push(it.ss + seen[it.ss]); }); return out; }
function partnerIndex(items, i) { const it = items[i]; if (!it || !it.ss) return -1; for (let j = 0; j < items.length; j++) if (j !== i && items[j].ss === it.ss) return j; return -1; }
function lastFinishedBefore(d) { const l = sessionsSorted().filter(s => s.endTs && s.d < d); return l.length ? l[l.length - 1] : null; }
const doneOn = d => sessionsSorted().some(s => s.d === d && s.endTs && sessionSets(s.id).length);

// thumbnails: the body map, cropped, with the exercise's muscles lit up
// exercises you made yourself have no painting of their own: they use the painting of their main muscle
const exThumbSrc = exId => EXMAP[exId] ? "thumbs-v3/e-" + exId + ".webp" : "thumbs-v3/m-" + encodeURIComponent(tagsOf(exId)[0]) + ".webp";
function thumbFor(exId) { return '<img class="ti" loading="lazy" decoding="async" alt="" src="' + exThumbSrc(exId) + '">'; }
const MZOOM = { Neck: 9, Traps: 15, "Front Delts": 20, "Side Delts": 20, "Rear Delts": 21, Chest: 26, "Upper Back": 25, Lats: 29,
  Biceps: 32, Triceps: 31, Forearms: 40, Abs: 38, Obliques: 39, "Lower Back": 37, Glutes: 52, Adductors: 58, Quads: 63, Hamstrings: 64, Calves: 84 };
const zoomBody = (inner, m) => '<div class="mzoom" style="--zy:' + (MZOOM[m] || 45) + '%">' + inner + "</div>";
function muscleThumb(m) { return '<img class="ti" loading="lazy" decoding="async" alt="" src="thumbs-v3/m-' + encodeURIComponent(m) + '.webp">'; }

const shortName = id => { let n = ((getEx(id) || {}).n || "").split(",")[0].trim(); const t = n.replace(/^(Dumbbell|Barbell|Cable|Machine|Smith|Standing|Seated|One-arm|Chest-supported|Weighted|Single-arm)\s+/i, ""); if (t.split(" ").length >= 2) n = t; n = n.charAt(0).toUpperCase() + n.slice(1); return n.length > 13 ? n.slice(0, 12) + "…" : n; };
function rirFor(ex, it, week, n) { const d = rirTargets(ex, it, week, n); if (it.rirs) for (let k = 0; k < n; k++) if (it.rirs[k] != null) d[k] = it.rirs[k]; return d; }
// first-time starting weights (kg; dumbbells are per hand). Light on purpose: week 1 and 2 stop with 3 reps left.
const START = { squat: 40, smith_squat: 30, leg_press: 60, leg_press_high: 50, bulgarian: 8, leg_ext: 25, leg_curl: 25, rdl: 40, good_morning: 20, hip_thrust: 40, abductor: 30, calf_standing: 30, calf_seated: 20, lunge: 8, neck_flex: 5, neck_side: 2.5,
  inc_smith_press: 30, inc_db_press: 14, flat_db_press: 16, mach_inc_press: 30, mach_inc_fly: 25, cable_fly_low: 7.5, pec_deck: 25, flat_smith: 35, preacher_curl: 8, incline_curl: 7.5, db_curl: 10, rope_hammer: 15, cable_curl: 15, hammer_curl: 10,
  tri_overhead: 15, tri_pushdown: 20, rope_pushdown: 17.5, skullcrusher: 8, reverse_curl: 6, wrist_curl: 8, pulldown: 40, pulldown_close: 40, rope_pullover: 15, chest_sup_row: 14, cable_row: 40, db_row: 18, straight_arm: 15, y_raise: 2.5, shrug: 16,
  cable_ohp_1arm: 7.5, bb_ohp: 25, db_ohp: 12, cable_lat_raise: 5, db_lat_raise: 6, rev_pec_deck: 20, face_pull: 15, cable_crunch: 25 };
// how many reps you can do at kg, leaving rir in the tank, from a set you already did (Epley)
function repsAt(kg, ref, refRir, rir) { if (!kg || !ref.kg) return null; const e1 = ref.kg * (1 + (ref.reps + refRir) / 30); return Math.floor(30 * (e1 / kg - 1) + 0.25) - rir; }
// ----- targets for the live workout -----
const TGT = {};
function rowsFor(sess, i) {
  const it = sess.items[i], ex = exFor(it); if (!ex) return null;
  const key = sess.id + ":" + i + ":" + it.ex + ":" + it.n + ":" + (it.r || ex.r).join("-");
  const week = programWeek(sess.d), rirT = rirFor(ex, it, week, it.n);
  if (!TGT[key]) {
    const prev = lastFinishedBefore(sess.d), gap = prev ? daysBetween(prev.d, sess.d) : 0;
    let b = smartTarget(ex, histFor(it.ex, sess.id), { sets: it.n, gap, easy: week <= 2, light: !!it.light });
    if (b.kg == null && ex.eq !== "bw" && START[it.ex]) b = Object.assign({}, b, { kg: START[it.ex], guess: true, reason: "First time on this one. Start at " + fmtKg(START[it.ex]) + " kg" + (ex.eq === "db" ? " in each hand" : "") + ". If that is clearly too light or too heavy, type what you really used and the next sets fix themselves." });
    TGT[key] = b;
  }
  const base = TGT[key], logged = loggedByIdx(sess, it.ex);
  const live = liveRows(ex, base, logged, rirT);
  if (!setOn("smart")) { live.rows.forEach(r => { if (!r.done) { r.kg = base.kg; r.adjusted = false; } }); live.events = []; }
  if (it.rr) live.rows.forEach((r, k) => { if (it.rr[k]) { r.lo = it.rr[k][0]; r.hi = it.rr[k][1]; } });
  // exact reps for every set still to do
  const done = Object.values(logged).filter(x => x.reps > 0).sort((a, b) => a.idx - b.idx), ref = done[done.length - 1];
  live.rows.forEach((r, k) => {
    if (r.done) { const st = logged[k]; if (st && st.tReps != null) { r.reps = st.tReps; if (st.tKg != null) r.kg = st.tKg; } return; }
    let n = null;
    if (ref) {
      const refRir = ref.rir != null ? ref.rir : (rirT[ref.idx] != null ? rirT[ref.idx] : 2), extra = Math.floor(Math.max(0, k - ref.idx - 1) / 2);
      n = ex.eq === "bw" || !r.kg ? ref.reps + (refRir - r.rir) - extra : repsAt(r.kg, ref, refRir, r.rir);
      if (n != null) n -= ex.eq === "bw" || !r.kg ? 0 : extra;
    } else if (r.reps != null) n = r.reps;
    if (n == null) n = Math.round((r.lo + r.hi) / 2);
    r.reps = Math.max(r.lo, Math.min(r.hi, n));
  });
  return { ex, base, rirT, logged, rows: live.rows, events: live.events };
}
function loggedByIdx(sess, exId) { const out = {}; sessionSets(sess.id).filter(x => x.exId === exId).forEach(x => { out[x.idx] = x; }); return out; }
function warmLogged(sess, exId) { const out = {}; sessionAllSets(sess.id).filter(x => x.exId === exId && x.w).forEach(x => { out[x.idx] = x; }); return out; }
const autoTxt = (r, ex) => (r.kg ? fmtKg(r.kg) + " kg × " : "") + (r.reps != null ? r.reps : (r.lo === r.hi ? r.lo : r.lo + "-" + r.hi)) + (r.kg ? "" : ex.t ? " sec" : " reps");

// ===== render =====
function blurAll() { const a = document.activeElement; if (a && a !== document.body && a.blur && !(a.closest && a.closest("#sheet"))) a.blur(); }
function tabXfade() {
  const m = $("#main"); if (!m || !m.firstChild || matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const r = m.getBoundingClientRect(), cs = getComputedStyle(m), y = m.scrollTop, ov = document.createElement("div");
  ov.className = m.className + " xfade"; ov.setAttribute("aria-hidden", "true");
  ov.style.cssText = "position:fixed;left:" + r.left + "px;top:" + r.top + "px;width:" + r.width + "px;height:" + r.height + "px;overflow:hidden;pointer-events:none;z-index:1;padding:" + cs.padding + ";box-sizing:border-box";
  while (m.firstChild) ov.appendChild(m.firstChild);
  m.after(ov); ov.scrollTop = y;
  return () => {
    const ease = "cubic-bezier(.2,.8,.2,1)";
    ov.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 170, easing: "ease-out", fill: "forwards" }).onfinish = () => ov.remove();
    m.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 230, easing: ease });
    setTimeout(() => ov.remove(), 600);
  };
}
function render() {
  clearWeekCache(); clearDayCache(); blurAll(); if (GP && !SHEET) gpClose();
  if (!isStandalone() && !/dev/.test(location.search)) { $("#main").innerHTML = vInstall(); $("#tabs").hidden = true; return; }
  const m = $("#main");
  const keep = m.dataset.tab === TAB ? m.scrollTop : (SCROLL[TAB] || 0);
  m.innerHTML = TAB === "dashboard" ? vDash4() : TAB === "workout" ? vWorkout5() : TAB === "levels" ? vProgress5() : vProfile();
  m.dataset.tab = TAB; if (TAB === "levels") w5attach(); m.scrollTop = keep; ringAnim(m); edgeBind(m); LASTY = m.scrollTop; ACC = 0; FOLDLOCK = Date.now() + 400; if (keep < 40) document.body.classList.remove("tsmall");
  $$("#tabs [data-tab]").forEach(b => b.classList.toggle("on", b.dataset.tab === TAB)); tabsPill();
  const pg = $("#pager"); if (pg) pg.addEventListener("scroll", () => { const i = Math.round(pg.scrollLeft / pg.clientWidth); $$(".pdots i").forEach((d, k) => d.classList.toggle("on", k === i)); }, { passive: true });
  renderPage();
}
function renderPage(keepScroll) {
  clearWeekCache(); clearDayCache();
  const pg = $("#page"), y = pg.scrollTop; blurAll();
  if (KP && (!PAGE || PAGE.kind !== "log" || !activeSession())) { KP = null; document.body.classList.remove("kpon"); $("#kp").classList.remove("on"); }
  document.body.classList.toggle("pageon", !!PAGE);
  if (!PAGE) { pg.classList.remove("on"); $("#tabs").hidden = false; paintMini(); return; }
  if (PAGE.kind === "log" && !activeSession()) { PAGE = null; STACK = []; return renderPage(); }
  const K = PAGE.kind;
  pg.innerHTML = K.startsWith("n4") ? vPage4(K) : K === "preview" ? vPreview(PAGE.dayKey) : K === "log" ? vLog() : K === "history" ? vHistory() : K === "wset" ? vWset()
    : K === "workouts" ? vWorkouts() : K === "muscle" ? vMuscle(PAGE.m) : K === "exercise" ? vExercise(PAGE.ex) : K === "wtrend" ? vWTrend()
    : K === "scale" ? vScale("weights") : K === "waist" ? vScale("waists") : K === "weighin" ? vHabit("weights") : K === "wohabit" ? vHabit("workouts")
    : K === "exlist" ? vExList() : K === "score" ? vScore() : K === "sets" ? vSets() : K === "session" ? vSession(PAGE.id) : K === "allwo" ? vAllWo() : K === "mlist" ? vMList() : K === "expick" ? vExPick() : K === "dashcust" ? vDashCust() : K === "settings" ? vSettings() : K === "handover" ? vHandover() : "";
  pg.dataset.c = PGC[K] || "";
  pg.classList.add("on"); $("#tabs").hidden = true; paintMini(); rsgBind(pg); ringAnim(pg); edgeBind(pg);
  if (keepScroll) pg.scrollTop = y;
  const on = $("#strip .st.on"); if (on) { const st = $("#strip"); st.scrollLeft = Math.max(0, on.offsetLeft - st.clientWidth / 2 + on.clientWidth / 2); }
  if (K === "log" && setOn("keepAlive")) wakeOn();
}
function openPage(p) { if (PAGE) STACK.push(PAGE); else { SCROLL[TAB] = $("#main").scrollTop; $("#page").__slideAt = Date.now(); } PAGE = p; closeSheet(); $("#page").scrollTop = 0; renderPage(); }
ACT.pageBack = () => { PAGE = STACK.pop() || null; $("#page").scrollTop = 0; renderPage(); if (!PAGE) { const y = $("#main").scrollTop; render(); $("#main").scrollTop = y; } };
const nav = (title, right) => '<div class="nav"><button class="back" data-a="pageBack">' + I.back + "</button><h3>" + esc(title) + "</h3>" + (right || '<span style="width:44px"></span>') + "</div>";
function vInstall() {
  return '<div class="head"><div class="title">NitFit</div></div><div class="body-pad"><div class="card" style="padding:18px;margin-top:16px"><b>Open NitFit from its own icon.</b>'
    + '<ol class="ol" style="margin-top:10px"><li>Tap <b>Share</b> at the bottom of Safari.</li><li>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</li><li>Open <b>NitFit</b> from the new icon.</li></ol></div></div>';
}
function head(title, eyebrow, icons) {
  return '<div class="head">' + (eyebrow ? '<div class="eyebrow">' + esc(eyebrow) + "</div>" : "") + '<div class="trow"><div class="title">' + esc(title) + '</div><div class="icons">' + (icons || "") + "</div></div>";
}

// ===== Dashboard =====
let WSC = {};
function clearWeekCache() { WSC = {}; }
function weekStats(mode, off) {
  const ck = mode + ":" + (off || 0); if (WSC[ck]) return WSC[ck];
  return (WSC[ck] = weekStatsCalc(mode, off));
}
function weekStatsCalc(mode, off) {
  const d0 = addDays(weekStart(today()), (off || 0) * 7), d6 = addDays(d0, 6), pv = addDays(d0, -7);
  const mk = () => ({ sets: 0, ex: new Set(), mus: new Set() });
  const plan = mk(), done = mk(), last = mk(), days = [], dplan = [], dayEx = [], idx = {};
  let pdays = 0;
  for (let i = 0; i < 7; i++) {
    const d = addDays(d0, i); idx[d] = i; days.push({ sets: 0, ex: 0 }); dplan.push(0); dayEx.push(new Set());
    const dk = dayKeyFor(d); if (!dk || !planFor(dk).length) continue;
    pdays++;
    itemsForDay(dk, d).forEach(it => { plan.sets += it.n; dplan[i] += it.n; plan.ex.add(it.ex); plan.mus.add(tagsOf(it.ex)[0]); });
  }
  const add = (o, s) => sessionSets(s.id).forEach(x => { o.sets++; o.ex.add(x.exId); o.mus.add(tagsOf(x.exId)[0]); });
  sessionsSorted().forEach(s => {
    if (mode !== "all" && !s.dayKey) return;
    if (s.d >= d0 && s.d <= d6) { add(done, s); const i = idx[s.d]; if (i != null) sessionSets(s.id).forEach(x => { days[i].sets++; dayEx[i].add(x.exId); }); }
    else if (s.d >= pv && s.d < d0) add(last, s);
  });
  days.forEach((x, i) => { x.ex = dayEx[i].size; });
  const ddays = days.filter(x => x.sets > 0).length;
  return { plan, done, last, days, dplan, pdays, ddays, recs: weekRecords(d0, d6), d0, d6 };
}
// An exercise counts as a record when this week's best estimated 1-RM beats anything before this week.
function weekRecords(d0, d6) {
  const prev = {}, cur = {};
  Object.values(S.sets).forEach(x => {
    if (x.w || !x.kg) return;
    const v = e1rm(x.kg, x.reps);
    if (x.d < d0) { if (!(prev[x.exId] > v)) prev[x.exId] = Math.max(prev[x.exId] || 0, v); }
    else if (x.d <= d6) cur[x.exId] = Math.max(cur[x.exId] || 0, v);
  });
  return Object.keys(cur).filter(k => !prev[k] || cur[k] > prev[k] + 0.01).length;
}
// ===== Daily training score. Built from Nit's own rules, Dec 2026. =====
// 85 points for doing the plan properly, 15 more for records and extra work. Hard cap 100.
// A rest day gets no score at all, so it never drags the week down.
const RIRQ = r => r == null ? 0.85 : r <= 1 ? 1 : r === 2 ? 0.92 : r === 3 ? 0.78 : r === 4 ? 0.58 : 0.38;
const DRC = {};
function clearDayCache() { for (const k in DRC) delete DRC[k]; }
function dayRating(d) {
  if (DRC[d] !== undefined) return DRC[d];
  return (DRC[d] = dayRatingCalc(d));
}
function dayRatingCalc(d) {
  const dk = dayKeyFor(d), items = dk && planFor(dk).length ? itemsForDay(dk, d) : [];
  const planEx = {}; items.forEach(it => { planEx[it.ex] = (planEx[it.ex] || 0) + it.n; });
  const planSets = items.reduce((a, it) => a + it.n, 0);
  const logged = [];
  let done = 0;
  finSessions().forEach(s2 => { if (s2.d === d) { done++; sessionSets(s2.id).forEach(x => { if (!x.w) logged.push(x); }); } });
  // nothing is marked until you press Finish. A workout still running has no score yet.
  const live = Object.values(S.sessions).some(s2 => s2 && s2.d === d && !s2.done && !s2.deleted);
  if (!done && live) return { live: true };
  if (!planSets && !logged.length) return null;                   // rest day: no score at all
  if (!done) return null;                                         // planned but never started
  const byEx = {}; logged.forEach(x => { (byEx[x.exId] = byEx[x.exId] || []).push(x); });
  const planKeys = Object.keys(planEx), pExN = planKeys.length || Object.keys(byEx).length;
  const pSets = planSets || logged.length;
  // sets that count toward the plan are capped at what the plan asked for.
  // everything past that, and every set on an exercise you added yourself, is extra.
  let onPlan = 0, extraSets = 0;
  Object.keys(byEx).forEach(ex => { const got = byEx[ex].length, want = planEx[ex] || 0;
    onPlan += Math.min(got, want); extraSets += Math.max(0, got - want); });
  if (!planSets) { onPlan = logged.length; extraSets = 0; }
  const doneEx = planKeys.filter(ex => byEx[ex]).length || (planSets ? 0 : Object.keys(byEx).length);
  const fSets = Math.min(1, onPlan / pSets);
  const fEx = Math.min(1, doneEx / pExN);
  const eff = logged.length ? logged.reduce((a, x) => a + RIRQ(x.rir), 0) / logged.length : 0;
  let beat = 0, exCount = Object.keys(byEx).length;
  Object.keys(byEx).forEach(ex => {
    let now = 0, before = 0;
    (S.byEx[ex] || []).forEach(id => { const x = S.sets[id]; if (!x || x.w || !x.kg) return; const v = e1rm(x.kg, x.reps);
      if (x.d === d) now = Math.max(now, v); else if (x.d < d) before = Math.max(before, v); });
    if (now && before && now > before + 0.01) beat++;
  });
  const fPro = exCount ? beat / exCount : 0;
  // Extra work only pays once the written plan is actually done. Swapping two planned
  // exercises for two of your own does not buy you the bonus.
  const gate = Math.min(fSets, fEx);
  const fXtr = pSets ? Math.min(1, extraSets / Math.max(2, pSets * 0.25)) * gate : 0;
  const parts = [
    { k: "sets", n: "Sets", a: onPlan, b: pSets, u: "sets", fr: fSets, pts: fSets * 45, max: 45 },
    { k: "ex", n: "Exercises", a: doneEx, b: pExN, u: "exercises", fr: fEx, pts: fEx * 25, max: 25 },
    { k: "eff", n: "Effort", a: Math.round(eff * 100), b: 100, u: "%", fr: eff, pts: eff * 15, max: 15 },
    { k: "pro", n: "Progress", a: beat, b: exCount, u: "records", fr: fPro, pts: fPro * 10, max: 10 },
    { k: "xtr", n: "Extra work", a: extraSets, b: 0, u: "sets", fr: fXtr, pts: fXtr * 5, max: 5 }
  ];
  const total = Math.min(100, Math.round(parts.reduce((a, p) => a + p.pts, 0)));
  const rows = [];
  planKeys.forEach(ex => {
    const got = byEx[ex] || [], q = got.length ? got.reduce((a, x) => a + RIRQ(x.rir), 0) / got.length : 0;
    rows.push({ ex, done: got.length, plan: planEx[ex], extra: false,
      mark: got.length ? Math.min(100, Math.round(Math.min(1, got.length / planEx[ex]) * 70 + q * 30)) : null });
  });
  Object.keys(byEx).forEach(ex => {
    if (planEx[ex]) return;
    const got = byEx[ex], q = got.reduce((a, x) => a + RIRQ(x.rir), 0) / got.length;
    rows.push({ ex, done: got.length, plan: 0, extra: true, mark: Math.min(100, Math.round(70 + q * 30)) });
  });
  // best at the top, skipped at the bottom
  rows.sort((x, y) => (y.mark == null ? -1 : y.mark) - (x.mark == null ? -1 : x.mark));
  return { total, parts, rows, planSets: pSets, doneSets: logged.length, onPlan, extraSets, planEx: pExN, doneEx, rest: !planSets };
}
// The week is just the average of the days that had a plan. Rest days sit it out.
function weekAvgScore(d0) {
  let sum = 0, n = 0;
  const t = today();
  for (let i = 0; i < 7; i++) { const x = addDays(d0, i); if (x > t) break;   // days still to come do not count yet
    const r = dayRating(x); if (r && !r.live) { sum += r.total; n++; } }
  return n ? Math.round(sum / n) : 0;
}
// Four parts, 100 points. Volume 40, Consistency 30, Coverage 20, Progress 10.
const PRO_TARGET = 5;
function scoreParts(st) {
  const f = (a, b) => b > 0 ? Math.min(1, a / b) : 0;
  const parts = [
    { k: "vol", n: "Volume", a: st.done.sets, b: st.plan.sets, u: "sets", max: 40 },
    { k: "con", n: "Consistency", a: st.ddays, b: st.pdays, u: "workouts", max: 30 },
    { k: "cov", n: "Coverage", a: st.done.ex.size, b: st.plan.ex.size, u: "exercises", max: 20 },
    { k: "pro", n: "Progress", a: st.recs, b: PRO_TARGET, u: "records", max: 10 }
  ];
  parts.forEach(p => { p.fr = f(p.a, p.b); p.pts = p.fr * p.max; });
  return { parts, total: Math.round(parts.reduce((s, p) => s + p.pts, 0)) };
}
function weekScore(done, plan) { return scoreParts({ done, plan, ddays: 0, pdays: 0, recs: 0 }).total; }
const BAND = s => s >= 75 ? "Peak" : s >= 40 ? "Building" : "Light";
const dayScore = st => { const r = st.days.map((x, i) => st.dplan[i] > 0 ? Math.round(100 * Math.min(1, x.sets / st.dplan[i])) : x.sets > 0 ? 100 : 0);
  return r; };
// Open ring. size is the box, w the stroke.
function solidRing(v, frac, sub, color, track, size) {
  const S2 = size || 104;
  return '<div class="rv">' + dialSvg(S2, S2 > 120 ? 13 : 10, frac, color, track) + '<div class="rc"><b>' + v + "</b><small>" + sub + "</small></div></div>";
}
// Seven thin day bars with the weekday letters under them.
function weekBars(vals, d0) {
  const d = today(), mx = Math.max(1, ...vals);
  let b = '<div class="wkb">', l = '<div class="wkl">';
  for (let i = 0; i < 7; i++) {
    const x = addDays(d0, i), h = vals[i] ? Math.max(14, Math.round(vals[i] / mx * 100)) : 0;
    b += '<i>' + (h ? '<em style="height:' + h + '%"></em>' : "") + "</i>";
    l += '<span class="' + (x === d ? "on" : "") + '">' + DAY2[dow(x)][0] + "</span>";
  }
  return b + "</div>" + l + "</div>";
}
function ringSvg(size, stroke, frac, color) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, f = Math.max(0, Math.min(1, frac));
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + " " + size + '"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="var(--chip)" stroke-width="' + stroke + '"/>'
    + '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="' + stroke + '" stroke-linecap="round" stroke-dasharray="' + (c * f).toFixed(1) + " " + c.toFixed(1) + '" transform="rotate(-90 ' + size / 2 + " " + size / 2 + ')"/></svg>';
}
function ring(label, val, tgt, size, color, big) {
  return '<div class="ring' + (big ? " bigr" : "") + '"><div class="rv">' + ringSvg(size, big ? 4 : 3.5, tgt ? val / tgt : 0, color) + "<div><b>" + val + "</b><small>" + Math.max(0, tgt - val) + " left</small></div></div>"
    + '<div class="rl">' + label + '</div><div class="rt">' + tgt + " target</div></div>";
}
const DPOOL = {
  insights: { n: "Insights & Analytics", short: "Insights", tiles: ["workouts", "wtrend"] },
  habits: { n: "Habits", short: "Habits", tiles: ["weighin", "wohabit"] },
  body: { n: "Body Metrics", short: "Body Metrics", tiles: ["scale", "waist", "bf"] },
  muscles: { n: "Muscle Groups", short: "Muscle Groups", tiles: () => ALL_MUSCLES.map(m => "m:" + m) },
  exercises: { n: "Exercises", short: "Exercises", tiles: () => EXERCISES.map(e => "e:" + e.id) } };
const poolOf = k => typeof DPOOL[k].tiles === "function" ? DPOOL[k].tiles() : DPOOL[k].tiles;
function dashLayout() {
  const L = S.settings.dash;
  if (L && L.secs) return clone(L);
  const hide = S.settings.dashHide || [];
  return { pages: ["rings", "records"], secs: [["insights", ["workouts", "weighin", "m:Side Delts", "m:Lats"]], ["body", ["bigscale"]], ["exercises", []]]
    .map(([k, t]) => ({ k, tiles: hide.includes(k) ? [] : t })) };
}
const TILE_NAME = id => ({ workouts: "Workouts", wtrend: "Weight Trend", weighin: "Weigh-In", wohabit: "Workouts", scale: "Scale Weight", waist: "Waist", bf: "Body Fat" })[id] || (id.startsWith("m:") ? id.slice(2) : (getEx(id.slice(2)) || {}).n || id);
function tileIcon(id) {
  const sv = b => '<svg viewBox="0 0 32 24">' + b + "</svg>";
  if (id === "workouts") return sv('<rect x="4" y="9" width="6" height="11" rx="1" fill="var(--acc)"/><rect x="13" y="4" width="6" height="16" rx="1" fill="var(--acc)"/><rect x="22" y="15" width="6" height="5" rx="1" fill="var(--acc)"/>');
  if (id === "wtrend") return sv('<path d="M3 13l7 6L29 4" fill="none" stroke="var(--purple)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>');
  if (id === "weighin" || id === "wohabit") { const c = id === "weighin" ? "var(--green)" : "var(--acc)"; return sv('<rect x="3" y="9" width="7" height="7" rx="1.5" fill="' + c + '"/><rect x="12.5" y="9" width="7" height="7" rx="1.5" fill="' + c + '"/><rect x="22" y="9" width="7" height="7" rx="1.5" fill="' + c + '"/>'); }
  if (id === "scale" || id === "waist" || id === "bf") return sv('<path d="M3 16l7-5 6 3 13-9" fill="none" stroke="var(--green)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>');
  if (id.startsWith("m:")) return muscleThumb(id.slice(2));
  return thumbFor(id.slice(2));
}
function tileHtml(id) {
  const d = today();
  if (id === "workouts") { const sv = sessionsSorted().filter(s2 => s2.endTs).slice(-7).map(s2 => sessionSets(s2.id).length); return card2("openPage", ' data-k="workouts"', "Workouts", "Last 7 Workouts", barsSvg(sv, "var(--acc)"), sv.length ? sv[sv.length - 1] : "--", "sets"); }
  if (id === "wtrend") { const tr = trendSeries(weightList()), l7 = tr.filter(x => x.d >= addDays(d, -6)); return card2("openPage", ' data-c="bd" data-k="wtrend"', "Weight Trend", "Last 7 Days", dotLine(l7.map(x => x.trend), "var(--purple)"), tr.length ? tr[tr.length - 1].trend.toFixed(1) : "--", "kg"); }
  if (id === "weighin" || id === "wohabit") {
    const w = id === "weighin", days30 = Array.from({ length: 30 }, (_, i) => addDays(d, i - 29)), wk0 = weekSun(d);
    const n = w ? Object.keys(S.weights).filter(x => x >= wk0).length : sessionsSorted().filter(s2 => s2.d >= wk0 && s2.endTs && sessionSets(s2.id).length).length;
    return card2("openPage", ' data-k="' + id + '"', w ? "Weigh-In" : "Workouts", "Last 30 Days", '<div class="dots">' + days30.map(x => "<i" + ((w ? S.weights[x] : doneOn(x)) ? (w ? ' class="g"' : ' class="o"') : "") + "></i>").join("") + "</div>", w ? n + "/7" : n, "this week");
  }
  if (id === "scale" || id === "bf") { const wl = weightList().filter(x => id === "scale" || x.bf != null).slice(-7), v = x => id === "scale" ? x.kg : x.bf; return card2("openPage", ' data-k="scale"', TILE_NAME(id), "Last 7 Entries", dotLine(wl.map(v), "var(--green)"), wl.length ? v(wl[wl.length - 1]).toFixed(1) : "--", id === "scale" ? "kg" : "%"); }
  if (id === "waist") { const ws = Object.values(S.waists).sort((a, b) => a.d < b.d ? -1 : 1).slice(-7); return card2("openPage", ' data-c="bd" data-k="waist"', "Waist", "Last 7 Entries", dotLine(ws.map(x => x.inch), "var(--green)"), ws.length ? ws[ws.length - 1].inch : "--", "in"); }
  if (id.startsWith("m:")) { const m = id.slice(2), v = muscleSets(7, d)[m]; return card2("muscle", ' data-m="' + esc(m) + '"', m, "Last 7 Days", '<div class="thumb mthumb">' + muscleThumb(m) + "</div>", v ? fmtKg(v) : "--", v === 1 ? "set" : "sets"); }
  const ex = id.slice(2), hs = histFor(ex).slice(-7), v = hs.map(x => Math.max(...x.sets.map(s2 => e1rm(s2.kg || 0, s2.reps))));
  return card2("openEx", ' data-ex="' + ex + '"', TILE_NAME(id), "Last 7 Workouts", barsSvg(v.map(Math.round), "var(--blue)"), v.length ? fmtKg(Math.round(v[v.length - 1] * 2) / 2) : "--", "kg 1-RM");
}
const DASH_SECS = [["insights", "Insights & Analytics"], ["habits", "Habits"], ["body", "Body Metrics"], ["muscles", "Muscle Groups"], ["exercises", "Exercises"]];
const dashOn = k => !(S.settings.dashHide || []).includes(k);
const card2 = (act, extra, title, sub, viz, val, unit) => '<button class="ic press" data-a="' + act + '"' + (extra || "") + "><b>" + esc(title) + '</b><span class="p">' + sub + '</span><div class="viz">' + viz + '</div><div class="v">' + val + "<small>" + unit + "</small></div>" + I.chev + "</button>";
// ===== Dashboard (Apple style) =====
const D2N = { insights: "Insights & analytics", habits: "Habits", body: "Body metrics", muscles: "Muscle groups", exercises: "Exercises" };
const D2T = id => ({ workouts: "Workouts", wtrend: "Weight trend", weighin: "Weigh-in", wohabit: "Workouts", scale: "Scale weight", waist: "Waist", bf: "Body fat" })[id] || TILE_NAME(id);
const D2A = "#0A84FF", D2OFF = "currentColor";
const d2num = (v, unit) => '<div class="d2n">' + v + (unit ? "<small>" + unit + "</small>" : "") + "</div>";
const d2sign = v => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(1);
// a ring of separate little dashes, one per target item, lit when done
function tickRing(size, n, lit, big) {
  const N = n > 0 ? n : 60, c = size / 2, ro = c - 2, len = big ? 11 : 8, w = N > 80 ? 2.2 : N > 40 ? 2.6 : 3;
  let s = '<svg class="tr" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + " " + size + '">';
  for (let i = 0; i < N; i++) {
    const a = (i / N) * 2 * Math.PI - Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
    s += '<line x1="' + (c + ca * (ro - len)).toFixed(2) + '" y1="' + (c + sa * (ro - len)).toFixed(2) + '" x2="' + (c + ca * ro).toFixed(2) + '" y2="' + (c + sa * ro).toFixed(2) + '" stroke="' + (n > 0 && i < lit ? D2A : D2OFF) + '" stroke-width="' + w + '" stroke-linecap="round"/>';
  }
  return s + "</svg>";
}
// weekly score out of 100: sets count for half, exercises and muscles a quarter each
// One blue score dial, a coach line, then a Sets card and an Exercises card.
// Sets / Exercises card with a tick per day of the shown week.
// The plain English line under the dial. Says where he stands, never guesses.
// smooth line through points (Catmull-Rom turned into curves)
function d2path(P) {
  const n = P.length; if (n < 2) return "";
  if (n === 2) return "M" + P[0][0].toFixed(1) + " " + P[0][1].toFixed(1) + " L" + P[1][0].toFixed(1) + " " + P[1][1].toFixed(1);
  const dx = [], dy = [], m = [];
  for (let i = 0; i < n - 1; i++) { dx.push(P[i + 1][0] - P[i][0] || 1e-6); dy.push((P[i + 1][1] - P[i][1]) / dx[i]); }
  m[0] = dy[0]; m[n - 1] = dy[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = dy[i - 1] * dy[i] <= 0 ? 0 : (dy[i - 1] + dy[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (dy[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / dy[i], b = m[i + 1] / dy[i], h = Math.hypot(a, b);
    if (h > 3) { m[i] = 3 / h * a * dy[i]; m[i + 1] = 3 / h * b * dy[i]; }
  }
  let d = "M" + P[0][0].toFixed(1) + " " + P[0][1].toFixed(1);
  for (let i = 0; i < n - 1; i++) {
    const t = dx[i] / 3;
    d += " C" + (P[i][0] + t).toFixed(1) + " " + (P[i][1] + m[i] * t).toFixed(1) + " " + (P[i + 1][0] - t).toFixed(1) + " " + (P[i + 1][1] - m[i + 1] * t).toFixed(1) + " " + P[i + 1][0].toFixed(1) + " " + P[i + 1][1].toFixed(1);
  }
  return d;
}
let D2G = 0;
function d2chart(vals, W, H, o) {
  o = o || {}; const pts = vals.map((v, i) => [i, v]).filter(p => p[1] != null);
  if (!pts.length) return '<svg class="d2v" width="' + W + '" height="' + H + '"><line x1="2" y1="' + (H - 2) + '" x2="' + (W - 2) + '" y2="' + (H - 2) + '" stroke="currentColor" stroke-opacity=".25" stroke-width="1.5" stroke-dasharray="2 4" stroke-linecap="round"/></svg>';
  const lo = Math.min(...pts.map(p => p[1])), hi = Math.max(...pts.map(p => p[1])), sp = hi - lo || 1, n = Math.max(vals.length - 1, 1), pad = o.dots ? 4 : 2;
  const P = pts.map(p => [pad + p[0] / n * (W - pad * 2), hi === lo ? H / 2 : pad + (1 - (p[1] - lo) / sp) * (H - pad * 2 - (o.fill ? 6 : 0))]);
  const line = d2path(P), id = "d2g" + (++D2G), col = o.color || "currentColor";
  let s = '<svg class="d2v" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '">';
  if (o.fill && P.length > 1) s += '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + col + '" stop-opacity=".28"/><stop offset="1" stop-color="' + col + '" stop-opacity="0"/></linearGradient></defs><path d="' + line + " L" + P[P.length - 1][0].toFixed(1) + " " + H + " L" + P[0][0].toFixed(1) + " " + H + ' Z" fill="url(#' + id + ')"/>';
  if (P.length > 1) s += '<path d="' + line + '" fill="none" stroke="' + col + '" stroke-width="' + (o.w || 2) + '" stroke-linecap="round" stroke-linejoin="round"/>';
  if (o.avg) { const a = vals.reduce((x, y) => x + y, 0) / vals.length, ay = hi === lo ? H / 2 : pad + (1 - (a - lo) / sp) * (H - pad * 2 - (o.fill ? 6 : 0)); s += '<line x1="0" y1="' + ay.toFixed(1) + '" x2="' + W + '" y2="' + ay.toFixed(1) + '" stroke="var(--ds)" stroke-width="1.5" stroke-opacity=".55"/>'; }
  if (o.dots) s += P.map((p, i) => '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (i === P.length - 1 ? 3.6 : 2.2) + '" fill="' + col + '"' + (i === P.length - 1 ? "" : ' fill-opacity=".55"') + "/>").join("");
  else { const L = P[P.length - 1]; s += '<circle cx="' + L[0].toFixed(1) + '" cy="' + L[1].toFixed(1) + '" r="3" fill="' + col + '"/>'; }
  return s + "</svg>";
}
function d2bars(vals, W, H, col) {
  const n = Math.max(vals.length, 1), mx = Math.max(1, ...vals), bw = 7, gap = (W - n * bw) / Math.max(n - 1, 1);
  return '<svg class="d2v" width="' + W + '" height="' + H + '" style="color:' + (col || "currentColor") + '">' + (vals.length ? vals.map((v, i) => { const h = Math.max(6, v / mx * H); return '<rect x="' + (i * (bw + Math.min(gap, 9))).toFixed(1) + '" y="' + (H - h).toFixed(1) + '" width="' + bw + '" height="' + h.toFixed(1) + '" rx="3.5" fill="currentColor"' + (i === vals.length - 1 ? "" : ' fill-opacity=".3"') + "/>"; }).join("")
    : Array.from({ length: 7 }, (_, i) => '<rect x="' + i * 14 + '" y="' + (H - 6) + '" width="7" height="6" rx="3" fill="currentColor" fill-opacity=".2"/>').join("")) + "</svg>";
}
// change over the last 7 days: newest entry minus the newest entry on or before 7 days ago
function d2delta(list, key, d) {
  if (!list.length) return null; const last = list[list.length - 1], cut = addDays(d, -7), old = list.filter(x => x.d <= cut).pop();
  return old ? last[key] - old[key] : null;
}
const CHEV2 = '<span class="cchev"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 5.5L16 12l-6.5 6.5"/></svg></span>';
const d2card = (act, extra, title, sub, body, foot) => { const musc = /class-musc/.test(extra || ""), ex = (extra || "").replace(" class-musc", ""); return '<button class="d2c press' + (musc ? " musc" : "") + '" data-a="' + act + '"' + ex + '><div class="d2h"><b>' + esc(title) + "</b>" + CHEV2 + '</div><span class="d2s">' + sub + '</span><div class="d2b">' + body + '</div><div class="d2f">' + foot + "</div></button>"; };
// ===== Home screen =====
function d2tile(id) {
  const d = today(), st = weekStats("program", 0), wk0 = st.d0;
  if (id === "workouts") {
    return '<button class="d2c press" data-a="openPage" data-c="wo" data-k="workouts"><div class="d2h"><b>Workouts</b>' + CHEV2 + '</div><span class="d2s">This week</span>'
      + '<div class="d2b"><div class="d2n bl">' + st.ddays + "<small>of " + st.pdays + "</small></div>" + weekBars(st.days.map(x => x.sets), wk0) + "</div></button>";
  }
  if (id === "bigscale") {
    const list = weightList().map(x => ({ d: x.d, v: x.kg })), from = addDays(d, -29);
    const inR = list.filter(x => x.d >= from), last = inR[inR.length - 1];
    const avg = inR.length ? inR.reduce((a, x) => a + x.v, 0) / inR.length : null;
    let h = '<button class="d2c appc press" data-a="openPage" data-c="bd" data-k="scale"><div class="apph"><div class="appt"><b>Scale weight</b><span>Last 30 days</span></div>' + CHEV2 + "</div>";
    h += '<div class="appg"><div><span><i class="dot"></i>Now</span><b>' + (last ? last.v.toFixed(1) : "--") + '<small>kg</small></b></div><div><span><i class="dot g"></i>Average</span><b>' + (avg ? avg.toFixed(1) : "--") + '<small>kg</small></b></div></div>';
    h += appleChart(inR, avg, from, d) + "</button>";
    return h;
  }

  if (id === "wtrend") {
    const tr = trendSeries(weightList()), l = tr.slice(-14), last = tr[tr.length - 1], ch = d2delta(tr.map(x => ({ d: x.d, v: x.trend })), "v", d);
    return d2card("openPage", ' data-c="bd" data-k="wtrend"', "Weight", "Last 14 days", last ? d2chart(l.map(x => x.trend), 140, 46, { fill: 1, w: 2.2, color: "var(--dacc)" }) + d2num(last.trend.toFixed(1), "kg") : nodata(), last ? (ch == null ? "No change yet" : d2sign(ch) + " kg this week") : "");
  }
  if (id === "weighin") {
    const days = Array.from({ length: 60 }, (_, i) => addDays(d, i - 59));
    let prevW = null;
    const g = '<div class="dotg">' + days.map(x => {
      const w2 = S.weights[x];
      if (!w2) return "<i></i>";                       // nothing logged: stays dark
      const down = prevW != null && w2.kg < prevW;      // lighter when it dropped
      prevW = w2.kg;
      return '<i class="on" style="opacity:' + (down ? ".38" : "1") + '"></i>';
    }).join("") + "</div>";
    return d2card("openPage", ' data-c="hb" data-k="weighin"', "Weigh-in", "Last 60 days", g, "");
  }
  if (id === "wohabit") {
    const start = addDays(wk0, -21);
    let g = '<div class="d2cal">' + ["M", "T", "W", "T", "F", "S", "S"].map(x => "<span>" + x + "</span>").join("");
    for (let i = 0; i < 28; i++) { const x = addDays(start, i); g += '<i class="' + (x > d ? "fut" : doneOn(x) ? "on" : "") + (x === d ? " today" : "") + '"></i>'; }
    return d2card("openPage", ' data-k="wohabit"', "Workouts", "Last 4 weeks", g + "</div>", "");
  }
  if (id === "scale" || id === "bf" || id === "waist") {
    const isW = id === "waist", list = isW ? Object.values(S.waists).sort((a, b) => a.d < b.d ? -1 : 1).map(x => ({ d: x.d, v: +x.inch })) : weightList().filter(x => id === "scale" || x.bf != null).map(x => ({ d: x.d, v: id === "scale" ? x.kg : x.bf }));
    const unit = isW ? "in" : id === "bf" ? "%" : "kg", last = list[list.length - 1], ch = d2delta(list, "v", d);
    return d2card("openPage", ' data-k="' + (isW ? "waist" : "scale") + '"', D2T(id), "Last 7 entries",
      last ? d2chart(list.slice(-7).map(x => x.v), 150, 54, { fill: 1, w: 2.4, color: "var(--dacc)", dots: 1 }) + '<div class="d2n">' + (+last.v).toFixed(1) + "<small>" + unit + "</small></div>" : nodata(), "");
  }
  if (id.startsWith("m:")) {
    const m = id.slice(2), v = muscleSets(7, d)[m];
    return d2card("muscle", ' data-m="' + esc(m) + '" class-musc data-c=\"bd\"', m, "Last 7 days",
      '<div class="mpic">' + muscleThumb(m) + '</div><div class="d2n">' + Math.round(v || 0) + "<small>" + (Math.round(v) === 1 ? "set" : "sets") + "</small></div>", "");
  }
  const ex = id.slice(2), hs = histFor(ex).slice(-7), v = hs.map(x => Math.max(...x.sets.map(s2 => e1rm(s2.kg || 0, s2.reps)))), last = v[v.length - 1];
  return d2card("openEx", ' data-ex="' + ex + '"', D2T(id), "Last 7 workouts",
    last ? d2chart(v, 150, 54, { fill: 1, w: 2.4, color: "var(--dacc)", dots: 1 }) + '<div class="d2n">' + fmtKg(Math.round(last * 2) / 2) + "<small>kg</small></div>" : nodata(), "");
}
function appleChart(pts, avg, from, to) {
  const W = 330, H = 170, PB = 26, PT = 12, L = 2, R = 4;
  if (pts.length < 2) return '<div class="appc-e">No Data</div>';
  const vs = pts.map(p => p.v), lo0 = Math.min(...vs, avg), hi0 = Math.max(...vs, avg), pad = (hi0 - lo0) * .45 || 1;
  const lo = lo0 - pad, hi = hi0 + pad;
  const x = i => L + i / (pts.length - 1) * (W - L - R), y = v => PT + (1 - (v - lo) / (hi - lo)) * (H - PT - PB);
  const P = pts.map((p, i) => [x(i), y(p.v)]);
  // the average line as a soft running mean, the way Apple draws the grey comparison
  const win = 7, A = pts.map((_, i) => { const a = Math.max(0, i - win + 1), sl = vs.slice(a, i + 1); return [x(i), y(sl.reduce((m, v) => m + v, 0) / sl.length)]; });
  const lineP = d2path(P), lineA = d2path(A), lastP = P[P.length - 1], lastA = A[A.length - 1];
  let s = '<svg class="appsv" viewBox="0 0 ' + W + " " + H + '">';
  s += '<defs><linearGradient id="apg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--dacc)" stop-opacity=".22"/><stop offset="1" stop-color="var(--dacc)" stop-opacity="0"/></linearGradient></defs>';
  s += '<path d="' + lineP + " L" + lastP[0].toFixed(1) + " " + (H - PB) + " L" + P[0][0].toFixed(1) + " " + (H - PB) + ' Z" fill="url(#apg)"/>';
  s += '<line x1="' + lastP[0].toFixed(1) + '" y1="' + PT + '" x2="' + lastP[0].toFixed(1) + '" y2="' + (H - PB) + '" stroke="var(--dmute)" stroke-width="1.5"/>';
  s += '<path d="' + lineA + '" fill="none" stroke="var(--ds)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" stroke-opacity=".75"/>';
  s += '<path d="' + lineP + '" fill="none" stroke="var(--dacc)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>';
  s += '<circle cx="' + lastA[0].toFixed(1) + '" cy="' + lastA[1].toFixed(1) + '" r="4" fill="var(--ds)"/>';
  s += '<circle cx="' + lastP[0].toFixed(1) + '" cy="' + lastP[1].toFixed(1) + '" r="4.6" fill="var(--dacc)"/>';
  // tick dots and the three dates, like Apple's axis
  const base = H - PB + 6;
  for (let i = 0; i <= 14; i++) { const tx = L + i / 14 * (W - L - R), big = i === 0 || i === 14; s += '<rect x="' + (tx - 1).toFixed(1) + '" y="' + (base - (big ? 5 : 1)).toFixed(1) + '" width="2" height="' + (big ? 10 : 2) + '" rx="1" fill="var(--dmute)"/>'; }
  s += '<text x="' + L + '" y="' + (H + 10) + '" class="appax">' + dShort(from) + "</text>";
  s += '<text x="' + (W - R) + '" y="' + (H + 10) + '" class="appax" text-anchor="end">' + dShort(to) + "</text>";
  return '<div class="appch">' + s + "</svg></div>";
}
const nodata = () => '<div class="d2nd">No Data</div>';
function vDash() {
  const d = today(), L = dashLayout(), st = weekStats(RINGMODE, WKOFF);
  let h = '<div class="d2">' + head("Dashboard", "", '<button class="ib press" data-a="plusMenu" aria-label="Quick add">' + I.plus + '</button><button class="ib press" data-a="dashCustom" aria-label="Customize">' + I.sliders + "</button>") + "</div>";
  h += '<div class="body-pad">' + heroHtml()
    + '<div class="d2grid wkg">'
    + weekMini("Sets", "sets", st.done.sets, st.plan.sets, st.days.map(x => x.sets), st.d0)
    + weekMini("Exercises", "exlist", st.done.ex.size, st.plan.ex.size, st.days.map(x => x.ex), st.d0)
    + "</div>"
    + "";
  if (storageBroken) h += '<div class="d2bk"><i></i>' + esc(storageBroken) + "</div>";
  if (0 && activeSession()) h += '<button class="d2p press" data-a="resume"><div class="m"><b>' + esc(activeSession().name) + "</b><span>Workout in progress</span></div><em>Resume</em></button>";
  if (!S.weights[d]) h += '<button class="d2p press" data-a="weightSheet"><div class="m"><b>Morning weigh-in</b><span>After waking, before eating</span></div><span class="wbox">0.0<i>kg</i></span></button>';
  const see = {};
  L.secs.forEach(sec => { if (!sec.tiles.length) return; h += '<div class="d2sec"><h2>' + esc(D2N[sec.k] || DPOOL[sec.k].n) + "</h2>" + (see[sec.k] || "") + '</div><div class="d2grid' + (sec.tiles.length === 1 ? " one" : "") + '">' + sec.tiles.map(d2tile).join("") + "</div>"; });
  return h + "</div>";
}
// ===== Training score page =====
const I_SHARE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3"/><path d="M8 7l4-4 4 4"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>';
const SP_ICON = {
  vol: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M3 10v4M6 8v8M18 8v8M21 10v4M6 12h12"/></svg>',
  con: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3c3 4 5 6 5 9a5 5 0 0 1-10 0c0-1.3.5-2.5 1.4-3.8.7 1 1.4 1.5 2.1 1.5C11.6 9.7 11 7 12 3z"/></svg>',
  cov: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M8.3 12.2l2.5 2.5 4.9-5"/></svg>',
  pro: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15l5-5 3.5 3.5L20 6"/><path d="M15 6h5v5"/></svg>'
};
ACT.scorePage = () => { SPD = today(); openPage({ kind: "score" }); };
ACT.spWeek = el => { const v = +el.dataset.v; if (WKOFF + v > 0) return; WKOFF += v; haptic(); closeSheet(); renderPage(); };
ACT.spDay = el => { const id = el.dataset.id; if (id) ACT.viewSession({ dataset: { id } }); };
ACT.spCal = () => {
  let h = '<div class="tg" style="margin-bottom:14px"><button data-a="spWeek" data-v="-1">Earlier week</button><button data-a="spWeek" data-v="1"' + (WKOFF >= 0 ? " disabled" : "") + ">Later week</button></div>";
  h += '<div class="swy">';
  for (let i = 0; i < 10; i++) {
    const st = weekStats(RINGMODE, -i), sc = scoreParts(st).total;
    h += '<button class="swyr" data-a="spJump" data-v="' + -i + '"><b>' + (i ? dShort(st.d0) + " to " + dShort(st.d6) : "This week") + "</b><span>" + st.done.sets + " sets</span><em>" + sc + "</em></button>";
  }
  openSheet("Pick a week", "Every week you have logged", h + "</div>", { tall: true });
};
ACT.spJump = el => { WKOFF = +el.dataset.v; haptic(); closeSheet(); renderPage(); };
ACT.spShare = () => {
  const st = weekStats(RINGMODE, WKOFF), sp = scoreParts(st);
  const txt = "NitFit " + dShort(st.d0) + " to " + dShort(st.d6) + "\nTraining score " + sp.total + " of 100 (" + BAND(sp.total) + ")\n"
    + sp.parts.map(p => p.n + ": " + p.a + " of " + p.b + " " + p.u).join("\n");
  if (navigator.share) navigator.share({ text: txt }).catch(() => {});
  else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => toast("Copied")).catch(() => toast("Could not copy"));
  else toast("Sharing is not available here");
};
// Ring with the pointer sitting on the end of the arc, the way Nit drew it.
const NARROW = '<path d="M-5.4 0 H3.2 M-0.2 -3.8 L4.1 0 L-0.2 3.8" fill="none" stroke="#000" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
function dialSvg(size, w, frac, col, trk, arrow) {
  const m = size / 2, r = (size - w) / 2, c = 2 * Math.PI * r, f = Math.max(0, Math.min(1, frac));
  const C = col || "var(--dacc)", half = (w / 2) / r * 180 / Math.PI;   // the round cap, in degrees
  const L = Math.max(0, c * f - w);                                      // dash pulled in by one cap each end
  let out = '<svg class="dsv" data-f="' + f.toFixed(5) + '" data-off="' + (c - L).toFixed(3)
    + '" data-rot="' + Math.max(0, f * 360 - half * 0.9).toFixed(3) + '" width="' + size + '" height="' + size
    + '" viewBox="0 0 ' + size + " " + size + '">'
    + '<circle cx="' + m + '" cy="' + m + '" r="' + r.toFixed(2) + '" fill="none" stroke="' + (trk || "var(--dring)") + '" stroke-width="' + w + '"/>';
  if (f > 0) out += '<circle class="arc" cx="' + m + '" cy="' + m + '" r="' + r.toFixed(2) + '" fill="none" stroke="' + C + '" stroke-width="' + w
    + '" stroke-linecap="round" stroke-dasharray="' + c.toFixed(3) + '" stroke-dashoffset="' + c.toFixed(3)
    + '" transform="rotate(' + (-90 + half).toFixed(4) + " " + m + " " + m + ')"/>';
  if (arrow && f > 0.004) out += '<g class="dbg"><g transform="translate(' + m + " " + (m - r).toFixed(2) + ') scale(' + (w / 19).toFixed(3) + ')">'
    + '<path d="M-4.4 0h7.6M0.2 -3.4L3.6 0L0.2 3.4" fill="none" stroke="#000" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></g></g>';
  return out + "</svg>";
}
// Paint the empty ring first, then hand both the arc and the arrow their final value.
// The two rAFs guarantee the browser has drawn frame zero, so the transition always
// runs instead of snapping straight to the end.
let RINGT = 0;
function ringAnim(root) {
  const list = (root || document).querySelectorAll("svg.dsv[data-f]");
  if (!list.length) return;
  let any = false;
  list.forEach(sv => { if (sv.__ran) return; sv.__ran = 1; any = true; });
  if (!any) return;
  document.body.classList.add("ringing");
  clearTimeout(RINGT); RINGT = setTimeout(() => document.body.classList.remove("ringing"), 1050);
  // 14.7: a page that is still sliding in starts its rings once it has settled, so the ring and the slide
  // never fight for the same frames (that was the stutter Nit saw)
  const wait = root && root.__slideAt ? Math.max(0, 380 - (Date.now() - root.__slideAt)) : 0;
  if (wait) { clearTimeout(RINGT); RINGT = setTimeout(() => document.body.classList.remove("ringing"), 1050 + wait); }
  setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(() => {
    list.forEach(sv => {
      if (sv.__set) return; sv.__set = 1;
      const arc = sv.querySelector(".arc"), bg = sv.querySelector(".dbg");
      if (arc) arc.style.strokeDashoffset = sv.dataset.off;
      if (bg) bg.style.transform = "rotate(" + sv.dataset.rot + "deg)";
    });
  })), wait);
}
const PGC = { score: "sc", sets: "sets", exlist: "ex", workouts: "wo", allwo: "wo", wohabit: "wo", session: "wo",
  scale: "bd", waist: "bd", wtrend: "bd", muscle: "bd", weighin: "hb", exercise: "str" };
// the soft fade at the top belongs to scrolling, not to sitting still
function edgeBind(el) {
  if (el.__edge) return edgeTick(el); el.__edge = 1;
  el.addEventListener("scroll", () => edgeTick(el), { passive: true });
  edgeTick(el);
}
function edgeTick(el) {
  const on = el.scrollTop > 6;
  if (el.__sc === on) return;                      // nothing changed, so touch nothing
  el.__sc = on;
  el.classList.toggle("scrolled", on);
  document.body.classList.toggle("anyscroll", on);
}
function weekMini(title, page, val, tgt, perDay, d0) {
  return '<button class="d2c press" data-a="openPage" data-c="' + (page === "sets" ? "sets" : page === "exlist" ? "ex" : "wo") + '" data-k="' + page + '"><div class="d2h"><b>' + title + "</b>" + CHEV2 + "</div>"
    + '<span class="d2s">' + (WKOFF ? "Week of " + dShort(d0) : "This week") + '</span>'
    + '<div class="d2b"><div class="d2n bl">' + val + (tgt ? "<small>of " + tgt + "</small>" : "") + "</div>" + weekBars(perDay, d0) + "</div></button>";
}
function heroHtml() {
  const st = weekStats(RINGMODE, WKOFF), sc = weekAvgScore(st.d0);
  return '<button class="tsc press" data-a="scorePage">'
    + '<div class="tschd"><b>Training score</b>' + CHEV2 + "</div>"
    + '<div class="tscr"><div class="tsdial">' + dialSvg(134, 25, sc / 100, "#FF9500", "rgba(255,149,0,.15)", 1) + "</div>"
    + '<div class="tscm"><span>' + (WKOFF ? dShort(st.d0) : "This week") + '</span><div class="tscn"><b>' + sc + "</b><i>/100</i></div></div></div></button>";
}
let SPD = null;                                   // which day the score page is showing
const spDate = () => SPD || today();
function spGo(n) {
  const d = addDays(spDate(), n);
  if (d > today()) return;                        // never walk into a day that has not happened
  SPD = d; renderPage();
}
ACT.spPrev = () => spGo(-1);
ACT.spNext = () => spGo(1);
ACT.spPick = el => { SPD = el.dataset.d; renderPage(); };
ACT.spOpen = el => { SPD = el.dataset.d; closeSheet(); renderPage(); };
function spTitle(d) {
  const t = today();
  if (d === t) return "Today " + fullDate(d);
  return DAYL[dow(d)] + " " + fullDate(d);
}
const fullDate = d => +d.slice(8) + " " + MONTHS[+d.slice(5, 7) - 1] + " " + d.slice(0, 4);
const DAYL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
function vScore() {
  const d = spDate(), t = today(), w0 = weekStart(d), r0 = dayRating(d), r = r0 && !r0.live ? r0 : null, sc = r ? r.total : 0;
  let h = '<div class="sp" id="spwrap"><div class="spnav"><button class="bk press" data-a="pageBack" aria-label="Back">' + I.back + "</button>"
    + '<div class="tt one"><b>' + spTitle(d) + "</b></div>"
    + '<div class="spact"><button class="press" data-a="spCal" aria-label="Calendar">' + I.cal + '</button><button class="press" data-a="spShare" aria-label="Share">' + I_SHARE + "</button></div></div>";
  // the week strip, letters over rings, same as Apple
  h += '<div class="spwk">';
  for (let i = 0; i < 7; i++) {
    const x = addDays(w0, i), rr0 = dayRating(x), rr = rr0 && !rr0.live ? rr0 : null, ahead = x > t;
    h += '<button class="spwd' + (x === d ? " on" : "") + (x === t ? " now" : "") + (ahead ? " ahead" : "") + '" data-a="spPick" data-d="' + x + '"><b>' + DAY2[dow(x)][0]
      + '</b><span class="dr">' + dialSvg(40, 6, rr ? rr.total / 100 : 0, "#FF9500", "rgba(255,149,0,.15)") + "</span></button>";
  }
  h += "</div>";
  h += '<div class="spdial">' + dialSvg(256, 48, sc / 100, "#FF9500", "rgba(255,149,0,.15)", 1) + "</div>";
  if (!r) return h + (r0 && r0.live ? '<p class="spnote">Workout in progress. Your score lands when you finish it.</p>' : "") + '<div class="nppad"></div></div>';
  h += '<div class="spsc"><div class="m"><b>Training score</b><div class="n"><b>' + sc + '</b><i>/100</i></div></div><span class="spband">' + BAND(sc) + "</span></div>";
  // every exercise of that day, what you did against what was written, and its own mark
  h += '<div class="spg2">' + spMini("Sets", r.onPlan + r.extraSets, r.planSets, "sets") + spMini("Exercises", r.doneEx, r.planEx, "ex") + "</div>";
  return h + '<div class="nppad"></div></div>';
}
function spMini(title, a, b, c) {
  return '<div class="d2c" data-c="' + c + '"><div class="d2h"><b>' + title + '</b></div><span class="d2s">This day</span>'
    + '<div class="d2b"><div class="d2n bl">' + a + "<small>of " + b + "</small></div>"
    + '<div class="spmb"><i style="width:' + Math.round(Math.min(1, b ? a / b : 0) * 100) + '%"></i></div></div></div>';
}
// Apple's month calendar: one ring per day, tap a day to open it
ACT.spCal = () => {
  const t = today();
  let first = t;
  finSessions().forEach(x => { if (x.d < first) first = x.d; });
  Object.keys(S.weights || {}).forEach(k => { if (k < first) first = k; });
  const months = Math.min(120, Math.max(6, (+t.slice(0, 4) - +first.slice(0, 4)) * 12 + (+t.slice(5, 7) - +first.slice(5, 7)) + 1));
  let h = '<div class="spcal">';
  for (let m = months - 1; m >= 0; m--) {
    const first = monthStart(addMonths(t, -m));
    h += '<div class="spcm"><h3>' + MONTHS_LONG[+first.slice(5, 7) - 1] + " " + first.slice(0, 4) + "</h3><div class=\"spcg\">";
    for (let i = 0; i < 7; i++) h += '<span class="spch">' + DAY2[(i + 1) % 7][0] + "</span>";
    const lead = (dow(first) + 6) % 7;
    for (let i = 0; i < lead; i++) h += "<span></span>";
    for (let day = 1; day <= daysInMonth(first); day++) {
      const x = first.slice(0, 8) + String(day).padStart(2, "0");
      if (x > t) { h += '<span class="spcd off"><b>' + day + "</b>" + dialSvg(30, 4.5, 0, "#FF9500", "rgba(255,149,0,.13)") + "</span>"; continue; }
      const rr0b = dayRating(x), rr = rr0b && !rr0b.live ? rr0b : null;
      h += '<button class="spcd press' + (x === t ? " now" : "") + '" data-a="spOpen" data-d="' + x + '"><b>' + day + "</b>"
        + dialSvg(30, 4.5, rr ? rr.total / 100 : 0, "#FF9500", "rgba(255,149,0,.15)") + "</button>";
    }
    h += "</div></div>";
  }
  openSheet("Calendar", "Every day you have trained", h + "</div>", { tall: 1, bottom: 1 });
};
const monthStart = d => d.slice(0, 8) + "01";
function addMonths(d, n) { const y = +d.slice(0, 4), m = +d.slice(5, 7) - 1 + n; const yy = y + Math.floor(m / 12), mm = ((m % 12) + 12) % 12; return yy + "-" + String(mm + 1).padStart(2, "0") + "-" + d.slice(8); }
const daysInMonth = d => new Date(+d.slice(0, 4), +d.slice(5, 7), 0).getDate();
// swipe: left goes back a day, right goes forward
let SPX = 0, SPY = 0;
document.addEventListener("touchstart", e => { if (!PAGE || PAGE.kind !== "score" || !e.touches[0]) return; SPX = e.touches[0].clientX; SPY = e.touches[0].clientY; }, { passive: true });
document.addEventListener("touchend", e => {
  if (!PAGE || PAGE.kind !== "score" || !SPX || !e.changedTouches[0]) return;
  const dx = e.changedTouches[0].clientX - SPX, dy = e.changedTouches[0].clientY - SPY;
  SPX = 0;
  if (Math.abs(dx) < 56 || Math.abs(dy) > Math.abs(dx) * 0.7) return;
  spGo(dx < 0 ? 1 : -1);
}, { passive: true });

// ===== Detail pages, built from Nit's designs =====
const NRG = {};                                   // which range each page is on
const NRGD = { D: 1, W: 7, M: 30, Y: 365 };
const rngFrom = (k, def) => NRG[k] || def || "W";
const rangeDates = r => { const d = today(); return { from: addDays(d, -(NRGD[r] - 1)), to: d }; };
ACT.rngSet = el => {
  const k = el.dataset.k, v = el.dataset.v; if (NRG[k] === v) return;
  NRG[k] = v; haptic(); rsgPaint(el.closest(".rsg"), el); renderPage(true);
};
// The range switcher. Same glass thumb, same spring and squish as the bottom bar.
function rsg(key, opts, cur) {
  return '<div class="rsg" data-k="' + key + '"><i class="rth"></i>'
    + opts.map(o => '<button class="' + (o === cur ? "on" : "") + '" data-a="rngSet" data-k="' + key + '" data-v="' + o + '">' + o + "</button>").join("") + "</div>";
}
function rsgPaint(g, on, jump) {
  if (!g) return; const th = $(".rth", g); if (!th) return;
  on = on || $("button.on", g) || $("button", g);
  $$("button", g).forEach(b => b.classList.toggle("on", b === on));
  if (jump) th.style.transition = "none";
  th.style.width = on.offsetWidth + "px"; th.style.setProperty("--x", on.offsetLeft + "px");
  if (jump) { th.offsetWidth; th.style.transition = ""; }
  else { th.classList.remove("sq"); void th.offsetWidth; th.classList.add("sq"); }
}
// Drag it like the bottom bar: the thumb swells, follows the finger, snaps home with a spring.
function rsgBind(root) {
  $$(".rsg", root || document).forEach(g => {
    if (g._b) return; g._b = 1;
    const th = $(".rth", g), btns = () => $$("button", g);
    rsgPaint(g, null, true);
    const localX = e => e.clientX - g.getBoundingClientRect().left;
    const near = x => { let best = null, d = 1e9; btns().forEach(b => { const k = Math.abs(b.offsetLeft + b.offsetWidth / 2 - x); if (k < d) { d = k; best = b; } }); return best; };
    let D = null;
    g.addEventListener("pointerdown", e => {
      D = { id: e.pointerId, x0: e.clientX, drag: false, hov: null };
      D.t = setTimeout(() => { if (D) { D.drag = true; g.classList.add("held"); haptic(); } }, 150);
    });
    g.addEventListener("pointermove", e => {
      if (!D || D.id !== e.pointerId) return;
      if (!D.drag && Math.abs(e.clientX - D.x0) > 6) { clearTimeout(D.t); D.drag = true; g.classList.add("held"); haptic(); }
      if (!D.drag) return;
      const x = localX(e), w = th.offsetWidth, lim = g.clientWidth - w - 3;
      th.style.transition = "none"; th.style.setProperty("--x", Math.max(3, Math.min(lim, x - w / 2)) + "px");
      const h = near(x); if (h !== D.hov) { haptic(); D.hov = h; btns().forEach(b => b.classList.toggle("on", b === h)); }
      e.preventDefault();
    });
    const end = () => {
      const d = D; D = null; if (!d) return; clearTimeout(d.t);
      g.classList.remove("held"); th.style.transition = "";
      if (!d.drag || !d.hov) { rsgPaint(g, null, false); return; }
      rsgPaint(g, d.hov); const k = g.dataset.k, v = d.hov.dataset.v;
      if (NRG[k] !== v) { NRG[k] = v; setTimeout(() => renderPage(true), 60); }
    };
    g.addEventListener("pointerup", end); g.addEventListener("pointercancel", end);
    g.addEventListener("click", e => { if (e.target.closest("button") && g.classList.contains("held")) { e.stopPropagation(); e.preventDefault(); } }, true);
  });
}
// ---- page chrome ----
const npHead = (title, sub, right) => '<div class="nph"><div class="nphr"><button class="nbk press" data-a="pageBack" aria-label="Back">' + I.back + "</button>" + (right || "") + '</div><h1>' + esc(title) + "</h1>" + (sub ? "<p>" + esc(sub) + "</p>" : "") + "</div>";
const npTotal = (label, value, unit, sub, blue) => '<div class="npt"><span>' + label + '</span><div class="nptv' + (blue === false ? "" : " bl") + '">' + value + (unit ? "<small>" + unit + "</small>" : "") + "</div>" + (sub ? "<em>" + sub + "</em>" : "") + "</div>";
const npH2 = t => '<h2 class="nph2">' + esc(t) + "</h2>";
const npRow = (act, extra, name, sub, right) => '<button class="nprw press" data-a="' + act + '"' + (extra || "") + '><div class="m"><b>' + esc(name) + "</b>" + (sub ? "<span>" + esc(sub) + "</span>" : "") + "</div><em>" + right + "</em>" + I.chev + "</button>";
const npCard = inner => '<div class="npc">' + inner + "</div>";
const npAbout = (t, p) => npH2("About " + t) + '<div class="npc npab"><p>' + p + "</p></div>";
// ---- charts ----
// vertical bars with a right hand scale, dashed dividers every vstep buckets, and spaced time buckets
function npBars(vals, labels, maxHint, vstep) {
  const data = (vals || []).map(v => Number.isFinite(+v) ? Math.max(0, +v) : 0);
  const sc = npScale(Math.max(1, +maxHint || 0, ...data)), mx = sc.max, n = data.length;
  let g = "";
  for (let i = 0; i <= sc.n; i++) g += '<span class="cgl" style="bottom:' + (i / sc.n * 100) + '%"><b>' + fmtAxis(sc.s * i) + "</b></span>";
  const dv = vstep ? data.map((_, i) => i).filter(i => i > 0 && i % vstep === 0).map(i => '<span class="cvl" style="left:' + (i / n * 100).toFixed(3) + '%"></span>').join("") : "";
  const bars = data.map(v => '<i style="height:' + (v > 0 ? Math.max(2, Math.min(100, v / mx * 100)) : 0).toFixed(2) + '%"></i>').join("");
  const xs = (labels || []).map((l, i) => l === "" || l == null ? "" : '<span style="left:' + ((i + .5) / Math.max(1, n) * 100).toFixed(3) + '%">' + esc(l) + "</span>").join("");
  return '<div class="npc cch"><div class="cplot">' + g + '<div class="cbars" style="grid-template-columns:repeat(' + Math.max(1, n) + ',minmax(0,1fr))">' + dv + bars + '</div></div><div class="cx abs">' + xs + "</div></div>";
}
function npScale(v) {
  const max = Math.max(1, Number.isFinite(+v) ? +v : 1), raw = Math.max(1, Math.ceil(max / 4));
  const p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p, s = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
  const n = Math.max(2, Math.min(4, Math.ceil(max / s)));
  return { s, n, max: s * n };
}
const npNiceStep = v => {
  if (!Number.isFinite(v) || v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v))), f = v / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
};
const fmtAxis = v => v >= 1000 ? Number((v / 1000).toPrecision(3)) + "k" : Number(v.toPrecision(4)).toString();
// line with a soft fill, a right hand scale and month labels
function npLine(pts, labels, unit) {
  const W = 330, H = 158, PR = 36, PB = 22, PT = 10;
  if (!pts.length) return '<div class="npc cch"><svg class="nlv" viewBox="0 0 ' + W + " " + H + '">' + npGridOnly(W, H, PR, PB, PT) + "</svg></div>";
  const vs = pts.map(p => p.v), lo0 = Math.min(...vs), hi0 = Math.max(...vs), span = hi0 - lo0;
  const pad = (span || Math.max(1, Math.abs(hi0) * .02)) * .14, rawLo = lo0 - pad, rawHi = hi0 + pad;
  const step = npNiceStep((rawHi - rawLo) / 4);
  let lo = Math.floor(rawLo / step) * step, hi = Math.ceil(rawHi / step) * step;
  if (lo0 >= 0) lo = Math.max(0, lo);
  if (hi <= lo) hi = lo + step * 2;
  const x = i => PR / 2 + i / Math.max(1, pts.length - 1) * (W - PR - PR / 2), y = v => PT + (1 - (v - lo) / (hi - lo)) * (H - PT - PB);
  let s = '<svg class="nlv" viewBox="0 0 ' + W + " " + H + '">';
  const ticks = Math.round((hi - lo) / step);
  for (let i = 0; i <= ticks; i++) { const v = lo + step * i, yy = y(v); s += '<line x1="0" y1="' + yy.toFixed(1) + '" x2="' + (W - PR) + '" y2="' + yy.toFixed(1) + '" stroke="var(--dsep)" stroke-width="1"/><text x="' + (W - PR + 8) + '" y="' + (yy + 4).toFixed(1) + '" class="nax">' + fmtAxis(v) + "</text>"; }
  const P = pts.map((p, i) => [x(i), y(p.v)]), line = d2path(P);
  s += '<defs><linearGradient id="nlg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--dacc)" stop-opacity=".30"/><stop offset="1" stop-color="var(--dacc)" stop-opacity="0"/></linearGradient></defs>';
  if (P.length > 1 && line) {
    s += '<path d="' + line + " L" + P[P.length - 1][0].toFixed(1) + " " + (H - PB) + " L" + P[0][0].toFixed(1) + " " + (H - PB) + ' Z" fill="url(#nlg)"/>';
    s += '<path d="' + line + '" fill="none" stroke="var(--dacc)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  s += P.map(p => '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.4" fill="var(--dacc)"/>').join("");
  (labels || []).forEach(l => { s += '<text x="' + (PR / 2 + l.f * (W - PR - PR / 2)).toFixed(1) + '" y="' + (H - 4) + '" class="nax" text-anchor="middle">' + esc(l.t) + "</text>"; });
  return '<div class="npc cch">' + s + "</svg></div>";
}
function npGridOnly(W, H, PR, PB, PT) {
  let s = "";
  for (let i = 0; i <= 3; i++) { const yy = PT + i / 3 * (H - PT - PB); s += '<line x1="0" y1="' + yy.toFixed(1) + '" x2="' + (W - PR) + '" y2="' + yy.toFixed(1) + '" stroke="var(--dsep)" stroke-width="1"/>'; }
  for (let i = 0; i <= 4; i++) { const xx = i / 4 * (W - PR); s += '<line x1="' + xx.toFixed(1) + '" y1="' + PT + '" x2="' + xx.toFixed(1) + '" y2="' + (H - PB) + '" stroke="var(--dmute)" stroke-width="1" stroke-dasharray="2 4"/>'; }
  return s;
}
// month grid, blue dot on the days that count
function npCal(ym, hit) {
  const [y, m] = ym.split("-").map(Number), first = ym + "-01", d = today();
  const start = addDays(first, -((dow(first) + 6) % 7));
  let g = '<div class="npc ncal"><b>' + MONTHS_LONG[m - 1] + " " + y + '</b><div class="nch">' + ["M", "T", "W", "T", "F", "S", "S"].map(x => "<span>" + x + "</span>").join("") + '</div><div class="ncg">';
  for (let i = 0; i < 42; i++) {
    const x = addDays(start, i), out = x.slice(0, 7) !== ym;
    if (i === 35 && addDays(start, 35).slice(0, 7) !== ym) break;
    g += '<i class="' + (out ? "out" : (hit(x) ? " on" : "") + (x > d ? " fut" : "") + (x === d ? " now" : "")) + '">' + (out ? "" : +x.slice(8)) + "</i>";
  }
  return g + "</div></div>";
}
// ---- shared maths ----
function setsIn(from, to, filter) { return Object.values(S.sets).filter(x => !x.w && x.d >= from && x.d <= to && (!filter || filter(x))); }
function finSessions() { return sessionsSorted().filter(s => s.endTs && sessionSets(s.id).length); }
function sessDur(s) { return s.endTs ? Math.round((Date.parse(s.endTs) - Date.parse(s.startTs)) / 60000) : 0; }
// buckets for a range: D gives 24 hours, W gives 7 days, M gives 30 days, Y gives 12 months
function npBuckets(r) {
  const d = today(), out = [];
  if (r === "D") { for (let h = 0; h < 24; h++) out.push({ s: d, e: d, h, l: h === 0 ? "12 am" : h === 6 ? "6 am" : h === 12 ? "12 pm" : h === 18 ? "6 pm" : "" }); return out; }
  if (r === "W") { const w0 = weekStart(d); for (let i = 0; i < 7; i++) { const x = addDays(w0, i); out.push({ s: x, e: x, l: DAY2[dow(x)][0] }); } return out; }
  if (r === "M") { for (let i = 29; i >= 0; i--) { const x = addDays(d, -i); out.push({ s: x, e: x, l: (29 - i) % 7 === 0 ? +x.slice(8) : "" }); } return out; }
  for (let i = 11; i >= 0; i--) { const dt = new Date(+d.slice(0, 4), +d.slice(5, 7) - 1 - i, 1), s = dstr(dt), e = dstr(new Date(dt.getFullYear(), dt.getMonth() + 1, 0)), idx = 11 - i;
    out.push({ s, e, l: idx % 3 === 0 ? MONTHS_LONG[dt.getMonth()].slice(0, 3) : "" }); }
  return out;
}
// a day bucket only takes what was logged in that hour
const inB = (b, ts) => b.h == null || new Date(ts).getHours() === b.h;
const NSUB = { D: "Today", W: "This week", M: "Last 30 days", Y: "" };
// dashed dividers between bars: every 6 hours on D, every day on W, every 7 days on M, every 3 months on Y
const NVSTEP = { D: 6, W: 1, M: 7, Y: 3 };
const npSpan = r => { const b = npBuckets(r); return r === "D" ? dShort(today()) + " " + today().slice(0, 4) : b.length ? dShort(b[0].s) + " – " + dShort(today()) + " " + today().slice(0, 4) : ""; };
const weekPlanSets = () => { const st = weekStats("program", 0); return st.plan.sets; };

// ---- Sets ----
function vSets() {
  const k = "p:sets", r = rngFrom(k), b = npBuckets(r), st = weekStats("program", 0);
  const vals = b.map(x => setsIn(x.s, x.e, s => inB(x, s.ts)).length), tot = vals.reduce((a, v) => a + v, 0);
  const wkTot = st.done.sets;
  let h = npHead("Sets", NSUB[r]) + rsg(k, ["D", "W", "M", "Y"], r);
  h += npTotal("Total", r === "W" ? wkTot : tot, r === "W" ? "of " + st.plan.sets : "sets", r === "W" ? dShort(st.d0) + " – " + dShort(st.d6) + " " + st.d6.slice(0, 4) : npSpan(r));
  h += npBars(vals, b.map(x => x.l), undefined, NVSTEP[r]);
  return h + npPad();
}
// ---- Exercises ----
function vExList() {
  const k = "p:ex", r = rngFrom(k), b = npBuckets(r), st = weekStats("program", 0);
  const vals = b.map(x => new Set(setsIn(x.s, x.e, s => inB(x, s.ts)).map(s => s.exId)).size);
  let h = npHead("Exercises", NSUB[r]) + rsg(k, ["D", "W", "M", "Y"], r);
  h += npTotal("Total", r === "W" ? st.done.ex.size : new Set(setsIn(b[0].s, today()).map(s => s.exId)).size, "of " + st.plan.ex.size,
    r === "W" ? dShort(st.d0) + " – " + dShort(st.d6) + " " + st.d6.slice(0, 4) : npSpan(r));
  h += npBars(vals, b.map(x => x.l), undefined, NVSTEP[r]);
  const by = {}; finSessions().filter(s => s.d >= st.d0 && s.d <= st.d6).forEach(s => sessionSets(s.id).forEach(x => { const q = by[x.exId] = by[x.exId] || { n: 0, w: s.name }; q.n++; }));
  const ks = Object.keys(by);
  h += npH2("Done this week") + (ks.length ? npCard(ks.map(id => npRow("openEx", ' data-ex="' + id + '"', (getEx(id) || {}).n || id, by[id].w, by[id].n + " sets")).join("")) : npCard('<p class="npem">Nothing logged yet this week.</p>'));
  return h + npPad();
}
// ---- Workouts ----
function vWorkouts() {
  const k = "p:wo", r = rngFrom(k), st = weekStats("program", 0), d = today();
  const done = st.ddays, plan = st.pdays;
  let h = npHead("Workouts", NSUB[r]) + rsg(k, ["D", "W", "M", "Y"], r);
  if (r === "W") {
    h += npTotal("Total", done, "of " + plan, dShort(st.d0) + " – " + dShort(st.d6) + " " + st.d6.slice(0, 4));
    let row = '<div class="npc nwk"><div class="nwh">' + [0, 1, 2, 3, 4, 5, 6].map(i => "<span>" + DAY2[dow(addDays(st.d0, i))][0] + "</span>").join("") + '</div><div class="nwr">';
    for (let i = 0; i < 7; i++) { const x = addDays(st.d0, i), dk = dayKeyFor(x), has = st.days[i].sets > 0; row += '<i class="' + (has ? "on" : dk && planFor(dk).length ? "pl" : "") + '">' + (has ? I.tick : "") + "</i>"; }
    h += row + "</div></div>";
  } else {
    const b = npBuckets(r), vals = b.map(x => finSessions().filter(s => s.d >= x.s && s.d <= x.e && inB(x, s.startTs)).length);
    h += npTotal("Total", vals.reduce((a, v) => a + v, 0), "workouts", npSpan(r));
    h += npBars(vals, b.map(x => x.l), undefined, NVSTEP[r]);
  }
  const ws = finSessions().filter(s => s.d >= st.d0 && s.d <= st.d6).reverse();
  if (ws.length) h += npH2("Sessions") + npCard(ws.map(s => npRow("session", ' data-id="' + s.id + '"', s.name, niceDate(s.d) + " · " + sessDur(s) + " min", sessionSets(s.id).length + " sets")).join(""));
  h += '<button class="npall press" data-a="openPage" data-k="allwo">All workouts' + I.chev + "</button>";
  return h + npPad();
}
// ---- one session ----
function vSession(id) {
  const s = S.sessions[id]; if (!s) return npHead("Workout", "") + npPad();
  const sets = sessionSets(s.id), by = {}; sets.forEach(x => (by[x.exId] = by[x.exId] || []).push(x));
  const ks = Object.keys(by);
  let h = npHead(s.name, WEEKDAYS[dow(s.d)] + " " + dShort(s.d));
  h += '<div class="npc n3s"><div><b class="bl">' + sets.length + "</b><span>Sets</span></div><div><b>" + ks.length + "</b><span>Exercises</span></div><div><b>" + sessDur(s) + "</b><span>Minutes</span></div></div>";
  h += npH2("Exercises") + npCard(ks.map(x => { const l = by[x].sort((a, b) => a.idx - b.idx), best = l.reduce((a, b) => e1rm(b.kg || 0, b.reps) > e1rm(a.kg || 0, a.reps) ? b : a, l[0]);
    return npRow("openEx", ' data-ex="' + x + '"', (getEx(x) || {}).n || x, l.length + " set" + (l.length === 1 ? "" : "s"), (best.kg ? fmtKg(best.kg) + " kg × " : "") + best.reps); }).join(""));
  return h + npPad();
}
// ---- all workouts ----
function vAllWo() {
  const l = finSessions().slice().reverse(), tot = l.reduce((a, s) => a + sessionSets(s.id).length, 0);
  let h = npHead("All workouts", l.length + " workout" + (l.length === 1 ? "" : "s") + " · " + tot + " sets");
  const by = {}; l.forEach(s => (by[s.d.slice(0, 7)] = by[s.d.slice(0, 7)] || []).push(s));
  Object.keys(by).forEach(ym => { h += npH2(MONTHS_LONG[+ym.slice(5) - 1] + (ym.slice(0, 4) === today().slice(0, 4) ? "" : " " + ym.slice(0, 4)))
    + npCard(by[ym].map(s => npRow("session", ' data-id="' + s.id + '"', s.name, WEEKDAYS[dow(s.d)].slice(0, 3) + " " + dShort(s.d), sessionSets(s.id).length + " sets")).join("")); });
  if (!l.length) h += npCard('<p class="npem">No workouts yet.</p>');
  return h + npPad();
}
// ---- habits ----
function vHabit(kind) {
  const w = kind === "weights", d = today(), hit = x => w ? !!S.weights[x] : doneOn(x);
  let streak = 0;
  if (w) { let x = S.weights[d] ? d : addDays(d, -1); while (S.weights[x]) { streak++; x = addDays(x, -1); } }
  else { let x = weekStart(d); if (![0,1,2,3,4,5,6].some(i => doneOn(addDays(x, i)))) x = addDays(x, -7); while ([0,1,2,3,4,5,6].some(i => doneOn(addDays(x, i)))) { streak++; x = addDays(x, -7); } }
  const mn = d.slice(0, 7), total = w ? Object.keys(S.weights).filter(x => x.slice(0, 7) === mn).length : finSessions().length;
  const firstD = w ? Object.keys(S.weights).sort()[0] : (finSessions()[0] || {}).d;
  let h = npHead(w ? "Weigh-in" : "Workouts", "Habit");
  h += '<div class="npc n2s"><div><b class="bl">' + streak + "</b><span>" + (w ? (streak === 1 ? "Day streak" : "Day streak") : "Week streak") + '</span></div><div><b>' + total + "</b><span>" + (w ? "This month" : firstD ? "Since " + dShort(firstD) : "Total") + "</span></div></div>";
  const prev = dstr(new Date(+mn.slice(0, 4), +mn.slice(5) - 2, 1)).slice(0, 7);
  h += npCal(mn, hit) + npCal(prev, hit);
  if (w) h += '<button class="npbtn press" data-a="weightSheet">Log today</button>';
  return h + npPad();
}
// ---- scale weight / waist / weight trend ----
function vScale(store) {
  const w = store === "weights", k = "p:" + store, r = rngFrom(k, "M");
  const list = Object.values(S[store]).sort((a, b) => a.d < b.d ? -1 : 1).map(x => ({ d: x.d, v: w ? x.kg : +x.inch }));
  const { from } = rangeDates(r), inR = list.filter(x => x.d >= from), unit = w ? "kg" : "in", T = w ? "Scale weight" : "Waist";
  const avg = inR.length ? (inR.reduce((a, x) => a + x.v, 0) / inR.length).toFixed(1) : null;
  let h = npHead(T, "Last " + Math.min(7, list.length || 7) + " entries", '<button class="nbk press" data-a="' + (w ? "weightSheet" : "waistSheet") + '" aria-label="Add">' + I.plus + "</button>") + rsg(k, ["D", "W", "M", "Y"], r);
  h += npTotal("Average", avg == null ? "No Data" : avg, avg == null ? "" : unit, dShort(from) + " – " + dShort(today()) + " " + today().slice(0, 4), avg != null);
  h += npLine(inR, npMonthLabels(from), unit);
  h += '<button class="npbtn press" data-a="' + (w ? "weightSheet" : "waistSheet") + '">Add ' + (w ? "weight" : "waist") + "</button>";
  if (inR.length) h += npH2("Entries") + npCard(inR.slice().reverse().slice(0, 12).map(x => npRow(w ? "weightSheet" : "waistSheet", ' data-d="' + x.d + '"', x.v.toFixed(1) + " " + unit, WEEKDAYS[dow(x.d)].slice(0, 3) + " " + dShort(x.d), "")).join(""));
  return h + npAbout(T, w ? "Every weigh-in you log shows up here with its date and time." : "Measure around your belly button, relaxed, once a week at the same time.") + npPad();
}
function npMonthLabels(from) {
  const a = new Date(from + "T12:00:00"), b = new Date(today() + "T12:00:00"), span = (b - a) / 864e5 || 1, out = [];
  let cur = new Date(a.getFullYear(), a.getMonth(), 1);
  while (cur <= b) { const f = (cur - a) / 864e5 / span; if (f >= -0.02 && f <= 1.02) out.push({ f: Math.max(0, Math.min(1, f)), t: MONTHS_LONG[cur.getMonth()].slice(0, 3) }); cur = new Date(cur.getFullYear(), cur.getMonth() + 1, 1); }
  return out.length > 6 ? out.filter((_, i) => i % 2 === 0) : out;
}
function vWTrend() {
  const k = "p:wtrend", r = rngFrom(k, "M"), tr = trendSeries(weightList()), { from } = rangeDates(r);
  const inR = tr.filter(x => x.d >= from).map(x => ({ d: x.d, v: Math.round(x.trend * 10) / 10 }));
  const last = inR[inR.length - 1];
  let h = npHead("Weight", "Trend weight") + rsg(k, ["D", "W", "M", "Y"], r);
  h += npTotal("Now", last ? last.v.toFixed(1) : "No Data", last ? "kg" : "", dShort(from) + " – " + dShort(today()) + " " + today().slice(0, 4), !!last);
  h += npLine(inR, npMonthLabels(from), "kg");
  return h + npAbout("Weight", "Trend weight smooths out the daily ups and downs from water and food, so you can see the real direction.") + npPad();
}
// ---- muscle ----
const MUSCLE_SUB = { D: "Today", W: "Last 7 days", M: "Last 30 days", Y: "" };
function vMuscle(m) {
  const k = "p:m:" + m, r = rngFrom(k), { from } = rangeDates(r), d = today();
  const wk = muscleSets(NRGD[r], d)[m] || 0;
  let h = npHead(m, MUSCLE_SUB[r]) + rsg(k, ["D", "W", "M", "Y"], r);
  h += npTotal("Total", fmtKg(wk), "sets", dShort(from) + " – " + dShort(d) + " " + d.slice(0, 4));
  h += '<div class="npc nmp">' + muscleThumb(m) + "</div>";
  const sets = setsIn(from, d, x => tagsOf(x.exId).includes(m)), by = {};
  sets.forEach(x => { const q = by[x.exId] = by[x.exId] || { n: 0, d: x.d, half: tagsOf(x.exId)[0] !== m }; q.n += q.half ? .5 : 1; if (x.d > q.d) q.d = x.d; });
  const ks = Object.keys(by).sort((a, b) => by[b].n - by[a].n);
  h += npH2("Worked by") + (ks.length ? npCard(ks.map(id => npRow("openEx", ' data-ex="' + id + '"', (getEx(id) || {}).n || id, by[id].half ? "Counts as half" : WEEKDAYS[dow(by[id].d)].slice(0, 3) + " " + dShort(by[id].d), fmtKg(by[id].n) + " sets")).join("")) : npCard('<p class="npem">Nothing logged for this muscle yet.</p>'));
  return h + npPad();
}
// ---- one exercise ----
function vExercise(id) {
  const e = getEx(id) || { n: id }, k = "p:e:" + id, r = rngFrom(k, "Y");
  const from = rangeDates(r).from;
  const hist = histFor(id).filter(x => x.d >= from).map(x => ({ d: x.d, v: Math.round(Math.max(...x.sets.map(s => e1rm(s.kg || 0, s.reps))) * 2) / 2 }));
  const best = hist.length ? Math.max(...hist.map(x => x.v)) : null, last = hist[hist.length - 1];
  const tg = tagsOf(id) || [];
  let h = npHead(e.n, "Estimated 1-rep max") + rsg(k, ["D", "W", "M", "Y"], r);
  if (tg.length) h += npH2("Muscles worked") + '<div class="npc nmp">' + zoomBody(thumbFor(id), tg[0])
    + '<div class="mtags">' + tg.map((m, i) => '<span class="nptg' + (i ? " sec" : "") + '">' + esc(m) + "</span>").join("") + "</div></div>";
  h += npTotal("Best", best == null ? "No Data" : fmtKg(best), best == null ? "" : "kg", hist.length ? dShort(hist[0].d) + " – " + dShort(last.d) + " " + last.d.slice(0, 4) : dShort(from) + " – " + dShort(today()), best != null);
  h += npLine(hist, npMonthLabels(from), "kg");
  // how many sets of this one movement, week by week
  const all = histFor(id);
  if (all.length) {
    const nW = r === "D" || r === "W" ? 1 : r === "M" ? 5 : 52, w0 = weekStart(today()), vals = [], labs = [];
    for (let i = nW - 1; i >= 0; i--) {
      const a = addDays(w0, -7 * i), b = addDays(a, 6);
      vals.push(all.filter(x => x.d >= a && x.d <= b).reduce((t, x) => t + x.sets.length, 0));
      labs.push(i % Math.max(1, Math.round(nW / 5)) === 0 ? MONTHS[+a.slice(5, 7) - 1] : "");
    }
    h += npH2("Sets per week") + npBars(vals, labs);
  }
  const hs = histFor(id).slice().reverse();
  if (hs.length) h += npH2("Every session") + npCard(hs.map(x => { const b = x.sets.reduce((a, s) => e1rm(s.kg || 0, s.reps) > e1rm(a.kg || 0, a.reps) ? s : a, x.sets[0]);
    return npRow("session", ' data-id="' + (b.sessionId || "") + '"', (b.kg ? fmtKg(b.kg) + " kg × " : "") + b.reps, WEEKDAYS[dow(x.d)].slice(0, 3) + " " + dShort(x.d), fmtKg(Math.round(e1rm(b.kg || 0, b.reps) * 2) / 2) + " kg"); }).join(""));
  return h + npPad();
}
let MAXH = window.innerHeight;
window.addEventListener("resize", () => { MAXH = Math.max(MAXH, window.innerHeight); });
function fixGap() {
  if (!isStandalone() || innerHeight > innerWidth * 3 || innerWidth > innerHeight) { document.documentElement.style.setProperty("--vgap", "0px"); document.documentElement.classList.remove("gapfix"); return; }
  let pr = document.getElementById("vprobe");
  if (!pr) { pr = document.createElement("div"); pr.id = "vprobe"; pr.style.cssText = "position:absolute;left:-9px;top:0;width:1px;height:100vh;height:100lvh;visibility:hidden;pointer-events:none"; document.documentElement.appendChild(pr); }
  const vis = Math.min(innerHeight, document.documentElement.clientHeight || innerHeight);
  const full = Math.max(screen.height, pr.getBoundingClientRect().height);
  const g = Math.round(full - vis); let gap = g > 10 && g < 80 ? g : 0;
  const a = document.activeElement, typing = a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA");
  if (!gap && (typing || g >= 80) && fixGap.last) gap = fixGap.last; if (gap) fixGap.last = gap;
  document.documentElement.style.setProperty("--vgap", gap + "px"); document.documentElement.classList.toggle("gapfix", gap > 0);
}
function vMList() {
  const d = today(), mv = muscleSets(7, d);
  let h = npHead("Muscle groups", "Last 7 days");
  h += npCard(MUSCLE_ORDER.concat(ALL_MUSCLES.filter(m => !MUSCLE_ORDER.includes(m))).filter((m, i, a) => a.indexOf(m) === i && ALL_MUSCLES.includes(m))
    .map(m => '<button class="nprw press" data-a="muscle" data-m="' + esc(m) + '"><span class="npth">' + muscleThumb(m) + '</span><div class="m"><b>' + esc(m) + "</b><span>" + (mv[m] ? fmtKg(mv[m]) + " sets this week" : "Nothing logged") + "</span></div>" + I.chev + "</button>").join(""));
  return h + npPad();
}
function vExPick() {
  return npHead("Exercises", EXERCISES.length + " in your library") + '<div class="nppick">' + pickerHtml("openEx") + "</div>" + npPad();
}
const npPad = () => '<div class="nppad"></div>';
ACT.session = el => openPage({ kind: "session", id: el.dataset.id });
// ===== Demo data =====
// Lives in memory only. Nothing is ever written to the event log, so your real
// backup is untouched and switching it off puts the app straight back to empty.
let DEMO = (() => { try { return localStorage.getItem("nitfit:demo") !== "0"; } catch (_) { return true; } })();
ACT.demoTog = () => {
  DEMO = !DEMO; try { localStorage.setItem("nitfit:demo", DEMO ? "1" : "0"); } catch (_) {}
  rebuild(); haptic(); toast(DEMO ? "Demo data on" : "Demo data off"); render(); if (PAGE) renderPage();
};
const dhash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; };
function demoStart(exId) {
  const e = getEx(exId) || {}, eq = e.eq || "";
  if (eq === "bw") return 0;
  const band = eq === "db" ? [7.5, 22.5] : eq === "cable" ? [15, 45] : eq === "bar" ? [20, 60] : [20, 55];
  const v = band[0] + dhash(exId) * (band[1] - band[0]);
  return Math.round(v / 2.5) * 2.5;
}
function demoFill() {
  if (!DEMO || Object.keys(S.sessions).length) return;
  const d = today(), WEEKS = 52;
  let n = 0;
  for (let back = WEEKS * 7; back >= 0; back--) {
    const x = addDays(d, -back), dk = dayKeyFor(x);
    if (!dk || !planFor(dk).length) continue;
    if (back && dhash(x + "skip") < 0.18) continue;                       // a few missed days, like real life
    const week = Math.floor((WEEKS * 7 - back) / 7);
    const items = itemsForDay(dk, x), sid = "demo-" + x;
    const mins = 48 + Math.round(dhash(x + "t") * 28);
    S.sessions[sid] = { id: sid, d: x, dayKey: dk, name: DAYS[dk].name, demo: 1,
      startTs: x + "T06:10:00.000Z", endTs: x + "T" + String(6 + Math.floor((10 + mins) / 60)).padStart(2, "0") + ":" + String((10 + mins) % 60).padStart(2, "0") + ":00.000Z",
      items: items.map(i => ({ ex: i.ex, sets: i.n, r: i.r })) };
    S.bySession[sid] = [];
    items.forEach((it, ii) => {
      if (dhash(x + it.ex) < 0.1) return;                          // the odd exercise skipped
      const e = getEx(it.ex) || {}, lo = (it.r || e.r || [8, 12])[0], hi = (it.r || e.r || [8, 12])[1];
      const kg = demoStart(it.ex) + Math.floor(week / 8) * 2.5;
      const lazy = dhash(x + "lz");                                // how hard that day felt
      const drop = dhash(x + it.ex + "d") < 0.24 ? 1 + Math.round(dhash(x + it.ex + "d2")) : 0;
      const bonus = dhash(x + it.ex + "b") > 0.91 ? 1 : 0;
      const nSets = Math.max(1, it.n - drop + bonus);
      for (let s = 0; s < nSets; s++) {
        const id = sid + "-" + (n++);
        S.sets[id] = { id, d: x, ts: x + "T06:30:00.000Z", sessionId: sid, exId: it.ex, idx: s,
          kg: kg ? Math.round((kg + s * 2.5) * 2) / 2 : 0,
          reps: Math.max(4, Math.round(hi - s - dhash(id) * 2)), p: 0, note: "", rir: Math.min(5, Math.round(dhash(id + "r") * 1.8 + lazy * 3.6)), w: false, q: "clean" };
        S.bySession[sid].push(id); (S.byEx[it.ex] = S.byEx[it.ex] || []).push(id);
      }
    });
    if (!S.bySession[sid].length) { delete S.sessions[sid]; delete S.bySession[sid]; }
  }
  // today Nit felt good and threw in two extra exercises of his own
  const tsid = "demo-" + d;
  if (S.sessions[tsid]) {
    const planned = {}; (S.sessions[tsid].items || []).forEach(i => { planned[i.ex] = 1; });
    const spare = Object.keys(EXMAP).filter(k => !planned[k]).slice(0, 2);
    spare.forEach(ex => {
      const kg = demoStart(ex) || 0;
      for (let s = 0; s < 3; s++) {
        const id = tsid + "-x" + ex + s;
        S.sets[id] = { id, d, ts: d + "T07:20:00.000Z", sessionId: tsid, exId: ex, idx: s,
          kg: kg ? Math.round(kg * 2) / 2 : 0, reps: 10 - s, p: 0, note: "", rir: s === 2 ? 0 : 1, w: false, q: "clean" };
        S.bySession[tsid].push(id); (S.byEx[ex] = S.byEx[ex] || []).push(id);
      }
    });
  }
  // weigh-ins most mornings, waist once a week
  for (let back = WEEKS * 7; back >= 0; back--) {
    const x = addDays(d, -back);
    if (!back || dhash(x + "w") < 0.26) continue;
    const kg = 63.4 + (WEEKS * 7 - back) / (WEEKS * 7) * 1.9 + (dhash(x + "n") - 0.5) * 0.7;
    S.weights[x] = { id: "demo-w-" + x, d: x, kg: Math.round(kg * 10) / 10, bf: null, demo: 1 };
    if (dow(x) === 6) S.waists[x] = { id: "demo-t-" + x, d: x, inch: Math.round((31.6 - (WEEKS * 7 - back) / (WEEKS * 7) * 0.9) * 10) / 10, demo: 1 };
  }
}
function topExercises() { const c = {}; Object.values(S.sets).forEach(x => { if (!x.w) c[x.exId] = (c[x.exId] || 0) + 1; }); const l = Object.keys(c).sort((a, b) => c[b] - c[a]); ["pullup", "inc_smith_press"].forEach(x => { if (!l.includes(x)) l.push(x); }); return l.slice(0, 2); }
function recordsHtml() {
  const best = {}; Object.values(S.sets).forEach(x => { if (x.w || !x.kg) return; const v = e1rm(x.kg, x.reps); if (!best[x.exId] || v > best[x.exId].v) best[x.exId] = { v, x }; });
  const l = Object.values(best).sort((a, b) => a.x.d < b.x.d ? 1 : -1).slice(0, 5);
  if (!l.length) return '<div class="recs empty"><p class="small">Your best lifts show up here once you log workouts.</p></div>';
  return '<div class="recs">' + l.map(b => '<button class="rec" data-a="openEx" data-ex="' + b.x.exId + '"><b>' + esc((getEx(b.x.exId) || {}).n) + "</b><span>" + fmtKg(b.x.kg) + " kg × " + b.x.reps + " · " + dShort(b.x.d) + "</span></button>").join("") + "</div>";
}
let DC = null;
ACT.dashCustom = () => { DC = dashLayout(); openPage({ kind: "dashcust" }); };
function vDashCust() {
  const prev = { rings: '<svg viewBox="0 0 160 90"><circle cx="80" cy="32" r="21" fill="none" stroke="var(--chip)" stroke-width="5"/><circle cx="80" cy="32" r="21" fill="none" stroke="var(--acc)" stroke-width="5" stroke-linecap="round" stroke-dasharray="78 54" transform="rotate(-90 80 32)"/><rect x="20" y="66" width="56" height="17" rx="5" fill="var(--chip)"/><rect x="84" y="66" width="56" height="17" rx="5" fill="var(--chip)"/></svg>',
    records: '<svg viewBox="0 0 160 90">' + [0, 1, 2, 3, 4, 5].map(i => '<rect x="18" y="' + (10 + i * 12) + '" width="14" height="6" rx="3" fill="var(--chip)"/><rect x="40" y="' + (10 + i * 12) + '" width="' + (84 - i * 7) + '" height="6" rx="2" fill="var(--gold)"/><rect x="' + (130 - i * 7) + '" y="' + (10 + i * 12) + '" width="14" height="6" rx="3" fill="var(--chip)"/>').join("") + "</svg>" };
  let h = nav("Customize Dashboard", '<button class="navtxt" data-a="dcSave">Save</button>') + '<div class="dctop">' + DC.pages.map((p, i) => '<div class="dcp"><div class="dbox">' + prev[p] + '</div><button class="ib plain" data-a="dcPage" aria-label="Move">' + (i ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>') + "</button></div>").join("") + '</div><div class="body-pad">';
  DC.secs.forEach((sec, si) => {
    const up = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
    h += '<div class="dch"><h2>' + esc(DPOOL[sec.k].n) + '</h2><button class="ib plain"' + (si ? "" : " disabled") + ' data-a="dcMove" data-i="' + si + '" data-v="-1" aria-label="Move up">' + up + '</button><button class="ib plain"' + (si < DC.secs.length - 1 ? "" : " disabled") + ' data-a="dcMove" data-i="' + si + '" data-v="1" aria-label="Move down" style="transform:scaleY(-1)">' + up + "</button></div>";
    h += '<div class="card dcl" data-sec="' + si + '">' + sec.tiles.map((t, ti) => '<div class="dcr" data-t="' + ti + '"><span class="dci">' + tileIcon(t) + "</span><b>" + esc(TILE_NAME(t)) + '</b><span class="hdl" aria-label="Drag to reorder"><i></i><i></i></span></div>').join("")
      + '<button class="addrm" data-a="dcAdd" data-i="' + si + '">Add or Remove ' + esc(DPOOL[sec.k].short) + "</button></div>";
  });
  return h + "</div>";
}
ACT.dcPage = () => { DC.pages.reverse(); haptic(); renderPage(true); };
ACT.dcMove = el => { const i = +el.dataset.i, j = i + +el.dataset.v; if (j < 0 || j >= DC.secs.length) return; const t = DC.secs[i]; DC.secs[i] = DC.secs[j]; DC.secs[j] = t; haptic(); renderPage(true); };
ACT.dcAdd = el => { DCSEC = +el.dataset.i; paintDcAdd(); };
let DCSEC = 0;
function paintDcAdd() {
  const sec = DC.secs[DCSEC], pool = poolOf(sec.k);
  openSheet(DPOOL[sec.k].n, "Add or remove tiles", pool.map(t => '<button class="opt dct" data-a="dcTog" data-t="' + esc(t) + '"><span class="dci">' + tileIcon(t) + '</span><div class="m"><b>' + esc(TILE_NAME(t)) + '</b></div><span class="sw' + (sec.tiles.includes(t) ? " on" : "") + '"><i></i></span></button>').join("") + '<button class="big" style="margin-top:16px" data-a="dcDone">Done</button>', { name: "dcadd", keep: true, tall: pool.length > 6 });
}
ACT.dcTog = el => { const sec = DC.secs[DCSEC], t = el.dataset.t, i = sec.tiles.indexOf(t); if (i >= 0) sec.tiles.splice(i, 1); else sec.tiles.push(t); haptic(); $(".sw", el).classList.toggle("on", i < 0); };
ACT.dcDone = () => { closeSheet(); renderPage(true); };
ACT.dcSave = () => { addEvent("settings.upserted", { dash: DC }); haptic(); toast("Dashboard saved"); DC = null; ACT.pageBack(); };
// drag the two-line handle to reorder tiles inside a section
document.addEventListener("pointerdown", e => {
  const hd = e.target.closest(".dcr .hdl"); if (!hd || !DC) return; e.preventDefault();
  const row = hd.closest(".dcr"), list = row.parentElement, si = +list.dataset.sec, y0 = e.clientY; let from = +row.dataset.t, cur = from;
  row.classList.add("drag"); hd.setPointerCapture(e.pointerId);
  const rows = () => $$(".dcr", list), H = row.offsetHeight;
  const mv = ev => {
    const dy = ev.clientY - y0, to = Math.max(0, Math.min(rows().length - 1, from + Math.round(dy / H)));
    row.style.transform = "translateY(" + dy + "px)";
    rows().forEach((r, k) => { if (r === row) return; const shift = (k > from && k <= to) ? -H : (k < from && k >= to) ? H : 0; r.style.transform = shift ? "translateY(" + shift + "px)" : ""; });
    if (to !== cur) { cur = to; haptic(); }
  };
  const up = () => { hd.removeEventListener("pointermove", mv); hd.removeEventListener("pointerup", up); hd.removeEventListener("pointercancel", up);
    const t = DC.secs[si].tiles; const [x] = t.splice(from, 1); t.splice(cur, 0, x); renderPage(true); };
  hd.addEventListener("pointermove", mv); hd.addEventListener("pointerup", up); hd.addEventListener("pointercancel", up);
});
ACT.dashTog = () => {};
ACT.metricsAll = () => openSheet("Body Metrics", "", optRow(I.scale, "Scale Weight", "", "openPage", ' data-k="scale"', "chev") + optRow(I.tape, "Waist", "", "openPage", ' data-c="bd" data-k="waist"', "chev") + optRow(I.ruler, "Measurements", "Arms, calf, neck, thigh, chest", "measureSheet", "", "chev") + optRow(I.fire, "Weight Trend", "", "openPage", ' data-c="bd" data-k="wtrend"', "chev"));
ACT.openPage = el => openPage({ kind: el.dataset.k, ex: el.dataset.ex, m: el.dataset.m, id: el.dataset.id });
ACT.openEx = el => openPage({ kind: "exercise", ex: el.dataset.ex });
ACT.muscle = el => openPage({ kind: "muscle", m: el.dataset.m });
const dShort = d => +d.slice(8) + " " + MONTHS_LONG[+d.slice(5, 7) - 1].slice(0, 3);
function barsSvg(vals, color, max) {
  const W = 110, H = 56, n = Math.max(vals.length, 1), mx = max || Math.max(1, ...vals), bw = Math.min(14, W / (n * 1.6));
  const x0 = W - n * bw * 1.5;
  return '<svg width="' + W + '" height="' + H + '">' + vals.map((v, i) => { const h = Math.max(2, v / mx * (H - 4)); return '<rect x="' + (x0 + i * bw * 1.5) + '" y="' + (H - h) + '" width="' + bw + '" height="' + h + '" rx="1.5" fill="' + color + '"/>'; }).join("") + "</svg>";
}
function dotLine(vals, color) {
  if (!vals.length) return '<span class="small">No entries</span>';
  const W = 120, H = 40, lo = Math.min(...vals), hi = Math.max(...vals), sp = hi - lo || 1;
  const P = vals.map((v, i) => [vals.length === 1 ? W / 2 : 4 + i * (W - 8) / (vals.length - 1), H - 5 - (hi === lo ? 0.5 : (v - lo) / sp) * (H - 10)]);
  return '<svg width="' + W + '" height="' + H + '"><polyline points="' + P.map(p => p.join(",")).join(" ") + '" fill="none" stroke="' + color + '" stroke-width="1.6"/>' + P.map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.8" fill="var(--card)" stroke="' + color + '" stroke-width="1.5"/>').join("") + "</svg>";
}
// weighted sets per muscle over the last n days (main muscle 1, others 0.5)
function muscleSets(days, d) {
  const from = addDays(d, -(days - 1)), out = {};
  Object.values(S.sets).forEach(x => { if (x.w || x.d < from || x.d > d) return; tagsOf(x.exId).forEach((m, i) => { out[m] = (out[m] || 0) + (i === 0 ? 1 : 0.5); }); });
  return out;
}
ACT.ringMode = el => {
  if (RINGMODE === el.dataset.v) return; RINGMODE = el.dataset.v; haptic();
  const seg = el.closest(".seg"); seg.classList.toggle("right", RINGMODE === "all"); $$("button", seg).forEach(b => b.classList.toggle("on", b === el));
  render();
};
// Rule 7: the score has to show its working.
ACT.tabTo = el => { SCROLL[TAB] = $("#main").scrollTop; TAB = el.dataset.tab; render(); if (el.dataset.sub === "history") ACT.history(); };

// ===== Workout tab: dash5.js (15.0) =====
ACT.woMore = () => openSheet("More", "", optRow(I.empty, "Start Empty Workout", "", "emptyWorkout", "", "chev") + optRow(I.hist, "Workout History", "", "history", "", "chev") + optRow(I.cal, "Month Calendar", "", "calendar", "", "chev"));
ACT.createMenu = () => openSheet("Create", "", optRow(I.empty, "New Workout", "Start an empty workout and add exercises", "emptyWorkout", "", "chev") + optRow(I.cal, "Train a different day", "Pick any workout from your plan", "pickDay", "", "chev"));
ACT.noop = () => toast("Saturday is your rest day");
ACT.resume = () => { closeSheet(); closeDialog(); STACK = []; PAGE = { kind: "log" }; LOGI = null; renderPage(); };

// ===== Workout preview =====
function vPreview(dk) {
  const d = today(), items = itemsForDay(dk, d), lab = ssLabels(items), wk = programWeek(d);
  const mus = {};
  items.forEach(it => { const m = tagsOf(it.ex)[0]; mus[m] = mus[m] || { ex: 0, sets: 0 }; mus[m].ex++; mus[m].sets += it.n; });
  const mins = 10 + Math.round(items.reduce((a, it) => a + it.n * (((getEx(it.ex) || {}).rest || 90) + 45), 0) / 60) + 5;
  let h = nav(DAYS[dk].name, '<span class="navr"><button class="ib plain" data-a="prevMenu" data-day="' + dk + '" aria-label="Options">' + I.kebab + "</button></span>") + '<div class="body-pad" style="padding-top:0">';
  h += '<h2 style="margin-top:8px">Target Muscles</h2><div class="tm">' + Object.keys(mus).map(m => '<button class="tmc press" data-a="muscle" data-m="' + esc(m) + '"><div class="thumb">' + muscleThumb(m) + "</div><div><b>" + esc(m) + "</b><span>" + mus[m].ex + " exercise" + (mus[m].ex > 1 ? "s" : "") + "</span><span>" + mus[m].sets + " sets</span></div></button>").join("") + "</div>";
  h += '<div class="exhead"><div><h2>' + (items.length + 1) + ' Exercises</h2><div class="sub">Estimated workout time is ' + mins + ' min</div></div><button class="ib" data-a="addExDay" data-day="' + dk + '" aria-label="Add exercise">' + I.plus + "</button></div>";
  h += '<div class="exlist"><div class="exr"><div class="thumb word" style="margin-top:0">Back<br>fix</div><div class="m"><b>Back fix</b><div class="srow">5 moves · about 10 min</div><div class="tags">' + ["Abs", "Lower Back", "Glutes", "Neck"].map(m => '<span class="tag">' + m + "</span>").join("") + "</div></div></div>";
  items.forEach((it, i) => {
    const ex = exFor(it); if (!ex) return;
    const rt = rirFor(ex, it, wk, it.n);
    h += '<div class="exr"><div class="thumb">' + thumbFor(it.ex) + '</div><div class="m">' + (lab[i] ? '<div class="ssl">Superset ' + lab[i] + "</div>" : "") + "<b>" + esc(ex.n) + "</b>"
      + rt.map((r, k) => { const rr = it.rr && it.rr[k] ? it.rr[k] : ex.r; return '<div class="srow"><span class="sn">' + (k + 1) + "</span>" + (rr[0] === rr[1] ? rr[0] : rr[0] + "-" + rr[1]) + (ex.t ? " sec" : " reps") + (ex.each ? " each" : "") + '<span class="rir r' + r + '">' + r + "</span></div>"; }).join("")
      + '<div class="tags">' + tagsOf(it.ex).map(m => '<span class="tag">' + esc(m) + "</span>").join("") + '</div></div><button class="kebab" data-a="exOpts" data-i="' + i + '" data-day="' + dk + '">' + I.kebab + "</button></div>";
  });
  h += "</div></div>";
  const act = activeSession();
  h += '<div class="bottom">' + (act ? (act.dayKey === dk ? '<button class="big press" data-a="resume">Resume Workout</button>' : '<button class="big soft press" data-a="resume">Resume ' + esc(act.name) + "</button>") : '<button class="big press" data-a="start" data-day="' + dk + '">Start Workout</button>') + "</div>";
  return h;
}
const XP_PLUS = '<button class="ib xp-new" data-a="newExForm" aria-label="New exercise"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M12 5.5v13M5.5 12h13"/></svg></button>';

// ---- 15.5: make your own exercise (the + at the top of Add Exercise) ----
// Name it, pick the body part, its main muscle and anything else it works. It is saved in your log
// like everything else, shows in the list from then on, and is added straight to where you were adding.
const XF_PART = { "Upper body": ["Chest", "Upper Back", "Lats", "Traps", "Front Delts", "Side Delts", "Rear Delts", "Biceps", "Triceps", "Forearms", "Neck"],
  "Lower body": ["Quads", "Hamstrings", "Glutes", "Adductors", "Calves", "Lower Back"], "Core": ["Abs", "Obliques", "Lower Back"] };
const XF_EQ = [["machine", "Machine"], ["cable", "Cable"], ["db", "Dumbbell"], ["bb", "Barbell"], ["smith", "Smith"], ["bw", "Body"]];
let XF = null;
function xfChips(list, on, act) { return list.map(m => '<button class="xf-c' + (on(m) ? " on" : "") + '" data-a="' + act + '" data-v="' + esc(m) + '">' + esc(m) + "</button>").join(""); }
function xfBody() {
  const parts = Object.keys(XF_PART), others = ALL_MUSCLES.filter(m => m !== XF.main);
  return '<div class="xf">'
    + '<div class="xf-g"><input id="xfName" class="xf-in" placeholder="Exercise name" autocomplete="off" autocorrect="off" maxlength="48" value="' + esc(XF.n) + '"></div>'
    + '<div class="xf-l">Body part</div><div class="xf-seg">' + parts.map(p => '<button class="' + (XF.part === p ? "on" : "") + '" data-a="xfPart" data-v="' + p + '">' + p + "</button>").join("") + "</div>"
    + '<div class="xf-l">Main muscle</div><div class="xf-cs">' + xfChips(XF_PART[XF.part], m => m === XF.main, "xfMain") + "</div>"
    + '<div class="xf-l">Also works <span>optional</span></div><div class="xf-cs">' + xfChips(others, m => XF.also.includes(m), "xfAlso") + "</div>"
    + '<div class="xf-l">Equipment</div><div class="xf-seg xf-seg6">' + XF_EQ.map(q => '<button class="' + (XF.eq === q[0] ? "on" : "") + '" data-a="xfEq" data-v="' + q[0] + '">' + q[1] + "</button>").join("") + "</div>"
    + '<button class="xf-save press" data-a="xfSave"' + (XF.n.trim() && XF.main ? "" : " disabled") + ">Save and add</button></div>";
}
function xfShow(keep) { const t = $("#sheet .sbody"), y = t ? t.scrollTop : 0; openSheet("New Exercise", "", xfBody(), { tall: true, ios: true, keep: true }); if (keep) $("#sheet .sbody").scrollTop = y; }
ACT.newExForm = () => {
  const q = ($("#exSearch") || {}).value || "";
  XF = { n: q.trim() ? q.trim().charAt(0).toUpperCase() + q.trim().slice(1) : "", part: "Upper body", main: null, also: [], eq: "machine", back: PENDING };
  xfShow(); setTimeout(() => { const i = $("#xfName"); if (i && !XF.n) i.focus(); }, 380);
};
document.addEventListener("input", e => { if (e.target.id === "xfName" && XF) { XF.n = e.target.value; const b = $("#sheet .xf-save"); if (b) b.disabled = !(XF.n.trim() && XF.main); } });
const xfRe = () => { const i = $("#xfName"); if (i) XF.n = i.value; xfShow(true); };
ACT.xfPart = el => { XF.part = el.dataset.v; if (!XF_PART[XF.part].includes(XF.main)) XF.main = null; haptic(); xfRe(); };
ACT.xfMain = el => { XF.main = el.dataset.v; XF.also = XF.also.filter(m => m !== XF.main); haptic(); xfRe(); };
ACT.xfAlso = el => { const v = el.dataset.v; XF.also = XF.also.includes(v) ? XF.also.filter(m => m !== v) : XF.also.concat(v); haptic(); xfRe(); };
ACT.xfEq = el => { XF.eq = el.dataset.v; haptic(); xfRe(); };
ACT.xfSave = () => {
  const i = $("#xfName"); if (i) XF.n = i.value; const n = XF.n.trim().replace(/\s+/g, " ");
  if (!n || !XF.main) return;
  const same = allExercises().find(e => e.n.toLowerCase() === n.toLowerCase());
  if (same) { toast("You already have " + same.n); return; }
  const id = "my_" + n.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 24) + "_" + Date.now().toString(36);
  const big = XF.also.length > 0;
  addEvent("exercise.upserted", { exId: id, custom: true, n, m: XF.main, tags: [XF.main].concat(XF.also), eq: XF.eq, kind: big ? "c" : "i", r: big ? [8, 12] : [10, 15], rest: big ? 120 : 75, cue: "" });
  haptic(); PENDING = XF.back; XF = null;
  if (PENDING) { PENDING.ex = id; applyOrAsk(); } else { closeSheet(); toast(n + " saved"); }
};
ACT.addExDay = el => { PENDING = { kind: "add", i: null, day: el.dataset.day }; openSheet("Add Exercise", "Adds it to " + DAYS[el.dataset.day].name, pickerHtml("picked"), { tall: true, ios: true, right: XP_PLUS }); };
ACT.prevMenu = el => { const dk = el.dataset.day; openSheet(DAYS[dk].name, DAYS[dk].sub || "", (activeSession() ? "" : optRow(I.dumb, "Start workout", "", "start", ' data-day="' + dk + '"')) + optRow(I.plus, "Add exercise", "Adds it to this workout from now on", "addExDay", ' data-day="' + dk + '"') + (S.program[dk] ? optRow(I.rotate, "Reset to original plan", "Undo your swaps and changes", "resetDay", ' data-day="' + dk + '"', "red") : "")); };
ACT.resetDay = el => { if (el.dataset.sure !== "1") { el.dataset.sure = "1"; $("b", el).textContent = "Tap again to reset"; return; } addEvent("program.upserted", { dayKey: el.dataset.day, reset: true }); closeSheet(); toast("Back to the original plan"); renderPage(); };
ACT.preview = el => { if (!el.dataset.day) return; openPage({ kind: "preview", dayKey: el.dataset.day }); };
ACT.closePage = () => ACT.pageBack();
ACT.start = el => {
  if (activeSession()) return ACT.resume();
  const dk = el.dataset.day, d = today();
  addEvent("session.started", { v2: 1, dayKey: dk, name: DAYS[dk].name, items: itemsForDay(dk, d) });
  haptic(); closeSheet(); STACK = []; PAGE = { kind: "log" }; LOGI = -1; $("#page").scrollTop = 0; renderPage();
};
ACT.emptyWorkout = () => {
  if (activeSession()) return ACT.resume();
  addEvent("session.started", { v2: 1, dayKey: null, name: "Empty Workout", items: [] });
  closeSheet(); STACK = []; PAGE = { kind: "log" }; LOGI = 0; renderPage(); ACT.addEx();
};

// ===== Logging screen =====
function fixDone(s, pre, n) { const done = S.fixDone[s.id] || []; return Array.from({ length: n }, (_, i) => done.includes(pre + i)); }
function exDone(s, i) { const it = s.items[i]; return Object.keys(loggedByIdx(s, it.ex)).length >= it.n; }
function pickLogi(s) {
  if (LOGI != null && LOGI >= -1 && LOGI <= s.items.length) return LOGI;
  if (!sessionSets(s.id).length && !fixDone(s, "f", BACK_FIX.length).every(Boolean)) return -1;
  for (let i = 0; i < s.items.length; i++) if (!exDone(s, i)) return i;
  return s.items.length;
}
function vLog() {
  const s = activeSession(); LOGI = pickLogi(s);
  const P = pauseOf(s);
  let h = '<div class="lg-top"><div class="lg-bar"><button class="back" data-a="logMenu" aria-label="Workout options">' + I.menu + "</button>"
    + '<span class="clock' + (P.at ? " paused" : "") + '" id="clock"' + (setOn("showClock") ? "" : " hidden") + ">" + fmtClock(elapsed(s)) + "</span><span style=\"flex:1\"></span>"
    + '<button class="restw" id="restpill" data-a="restSheet">' + I.watch + '<span id="restt">0:00</span><i class="rbar"><b id="restbar"></b></i></button></div>';
  const lab = ssLabels(s.items), fixAll = fixDone(s, "f", BACK_FIX.length).every(Boolean);
  h += '<div class="strip" id="strip"><button class="st' + (LOGI === -1 ? " on" : "") + (fixAll ? " done" : "") + '" data-a="goEx" data-i="-1"><div class="thumb word">Back fix</div>' + (fixAll ? '<span class="ck">' + I.tick + "</span>" : "") + "</button>"
    + s.items.map((it, i) => '<button class="st' + (LOGI === i ? " on" : "") + (exDone(s, i) ? " done" : "") + '" data-a="goEx" data-i="' + i + '"><div class="thumb">' + tallThumb(it.ex) + '</div><div class="nm">' + esc(shortName(it.ex)) + "</div>" + (lab[i] ? '<span class="ssd">' + lab[i] + "</span>" : "") + (exDone(s, i) ? '<span class="ck">' + I.tick + "</span>" : "") + "</button>").join("")
    + '<button class="st' + (LOGI === s.items.length ? " on" : "") + '" data-a="goEx" data-i="' + s.items.length + '"><div class="thumb word">Cool down</div></button>'
    + '<button class="st add" data-a="addEx"><div class="thumb">' + I.plus + "</div></button></div></div>";
  h += '<div class="lg-body">';
  if (LOGI === -1) h += vFix(s, "f", "Back fix", "10 min, before anything else", BACK_FIX);
  else if (LOGI === s.items.length) h += vFix(s, "c", "Cool down", "5 min", COOLDOWN[(DAYS[s.dayKey] || {}).cool || "legs"]) + '<div class="lg-next"><button class="big press" data-a="finish">Finish Workout</button></div>';
  else h += vExPage(s, LOGI);
  setTimeout(paintRest, 0);
  return h + "</div>";
}
const tallThumb = id => thumbFor(id);
function vFix(s, pre, title, sub, list) {
  const done = fixDone(s, pre, list.length);
  let h = '<div class="lg-name">' + title + '</div><div class="lg-sub">' + sub + " · " + done.filter(Boolean).length + " of " + list.length + "</div><div style='margin-top:10px'>";
  h += list.map((x, i) => '<button class="fixrow' + (done[i] ? " done" : "") + '" data-a="fix" data-k="' + pre + i + '"><div class="m"><b>' + esc(x.n) + "</b><span>" + esc(x.dose) + (x.how ? ". " + esc(x.how) : "") + '</span></div><span class="cb' + (done[i] ? " on" : "") + '">' + I.tick + "</span></button>").join("");
  h += "</div>";
  if (pre === "f") h += '<div class="lg-next"><button class="big press" data-a="goEx" data-i="0">Start first exercise</button></div>';
  return h;
}
ACT.fix = el => {
  const s = activeSession(); if (!s) return;
  const done = (S.fixDone[s.id] || []).slice(), k = el.dataset.k, i = done.indexOf(k);
  if (i >= 0) done.splice(i, 1); else done.push(k);
  addEvent("fix.done", { sessionId: s.id, done }); haptic(); renderPage(true);
};
function vExPage(s, i) {
  const it = s.items[i], R = rowsFor(s, i); if (!R) return "";
  const ex = R.ex, bw = ex.eq === "bw", nLogged = Object.keys(R.logged).length, lab = ssLabels(s.items)[i], rirOn = setOn("rirTrack");
  const wk = s.id + ":" + i, warm = WARM[wk] != null ? WARM[wk] : setOn("warmAuto", false), wsets = (!bw && R.rows[0] && R.rows[0].kg) ? warmupSets(ex, R.rows[0].kg) : [], wl = warmLogged(s, it.ex);
  const lo = R.rows.length ? Math.min(...R.rows.map(r => r.lo)) : ex.r[0], hi = R.rows.length ? Math.max(...R.rows.map(r => r.hi)) : ex.r[1];
  let h = (lab ? '<div class="ssl">Superset ' + lab + "</div>" : "") + '<div class="lg-head"><div><div class="lg-name">' + esc(ex.n) + '</div><div class="lg-sub">Set ' + Math.min(nLogged + 1, it.n) + " of " + it.n + "</div></div>"
    + '<div class="lg-rng"><b>' + (lo === hi ? lo : lo + "-" + hi) + "</b><span>" + (ex.t ? "sec" : "reps") + "</span></div></div>";
  h += '<div class="pills"><button class="pl wand' + (R.events.length ? " lit" : "") + '" data-a="smartSheet" data-i="' + i + '" aria-label="Smart Progression">' + I.wand + "</button>"
    + '<button class="pl" data-a="infoSheet" data-ex="' + it.ex + '">' + I.bars + "Info</button>"
    + (wsets.length ? '<button class="pl' + (warm ? " on" : "") + '" data-a="warm" data-i="' + i + '">' + I.fire + "Warm Up</button>" : "")
    + '<button class="pl" data-a="targetsSheet" data-i="' + i + '">' + I.target + "Targets</button>"
    + '<button class="pl" data-a="swapEx" data-i="' + i + '">' + I.swap + "Swap</button>"
    + '<button class="pl" data-a="exOpts" data-i="' + i + '">' + I.kebab + "</button></div>";
  const allDone = nLogged >= it.n;
  h += '<div class="tbl"><div class="th"><span>Set</span><span>Auto ' + I.swap + "</span><span>" + (bw ? "" : "kg") + "</span><span>" + (ex.t ? "Sec" : "Reps") + '</span><button class="cb hcb' + (allDone ? " on" : "") + '" data-a="logAll" data-i="' + i + '" aria-label="Log all sets">' + I.tick + "</button></div>";
  if (warm) wsets.forEach((w, k) => {
    const st = wl[k];
    h += '<div class="tr warm' + (st ? " done" : "") + '"><span class="sb">W</span><span class="auto">' + fmtKg(w[0]) + " kg × " + w[1] + '</span><span class="cell"><span class="cellb ph">' + fmtKg(w[0]) + '</span></span><span class="cell"><span class="cellb ph">' + w[1] + '</span></span>'
      + '<button class="cb' + (st ? " on" : "") + '" data-a="warmTick" data-i="' + i + '" data-k="' + k + '" data-kg="' + w[0] + '" data-r="' + w[1] + '">' + I.tick + "</button></div>";
  });
  R.rows.forEach((r, k) => {
    const st = R.logged[k], dk = s.id + ":" + i + ":" + k, dr = DRAFT[dk] || {}, pr = PENDRIR[dk], rirShow = st ? (st.rir != null ? st.rir : r.rir) : (pr != null ? pr : r.rir);
    h += '<div class="tr' + (st ? " done" : "") + '" data-i="' + i + '" data-k="' + k + '"><span class="sb">' + (k + 1) + '</span><span class="auto' + (r.adjusted ? " adj" : "") + '">' + autoTxt(r, ex) + (rirOn ? "<br>" + r.rir + " RIR" : "") + "</span>"
      + '<span class="cell">' + (bw ? '<div class="bw">BW</div>' : cellBtn(i, k, "kg", st ? fmtKg(st.kg) : dr.kg, r.kg != null ? fmtKg(r.kg) : "")) + "</span>"
      + '<span class="cell">' + cellBtn(i, k, "reps", st ? st.reps + (st.p ? "+" + st.p : "") : (dr.reps != null && dr.reps !== "" ? dr.reps + (dr.p ? "+" + dr.p : "") : null), String(r.reps != null ? r.reps : r.lo)) + (rirOn && rirShow != null ? '<button class="rir r' + Math.min(6, rirShow) + '" data-a="kpOpen" data-i="' + i + '" data-k="' + k + '" data-f="reps">' + (rirShow >= 6 ? "6+" : rirShow) + "</button>" : "") + "</span>"
      + '<button class="cb' + (st ? " on" : "") + '" data-a="tick" data-i="' + i + '" data-k="' + k + '">' + I.tick + "</button></div>";
    { const nt = st ? st.note : dr.note; if (nt) h += '<div class="setnote" data-a="kpOpen" data-i="' + i + '" data-k="' + k + '" data-f="reps">' + esc(nt) + "</div>"; }
    if (st && bw) h += '<div class="qrow"><button class="clean' + (st.q !== "cheated" ? " on" : "") + '" data-a="q" data-id="' + st.id + '" data-v="clean">Clean</button><button class="cheated' + (st.q === "cheated" ? " on" : "") + '" data-a="q" data-id="' + st.id + '" data-v="cheated">Cheated</button></div>';
  });
  h += '<button class="addset press" data-a="addSet" data-i="' + i + '">' + I.plus + "</button></div>";
  h += '<div class="cue"><b>How to:</b> ' + esc(ex.cue) + "</div>";
  const p = partnerIndex(s.items, i), next = i + 1 < s.items.length ? i + 1 : s.items.length;
  h += '<div class="lg-next">' + (p >= 0 && lab.endsWith("1") ? '<button class="big soft press" data-a="goEx" data-i="' + p + '">Go to ' + esc((getEx(s.items[p].ex) || {}).n) + "</button>" : '<button class="big' + (exDone(s, i) ? "" : " soft") + ' press" data-a="goEx" data-i="' + next + '">' + (next >= s.items.length ? "Cool down and finish" : "Next exercise") + "</button>") + "</div>";
  return h;
}
ACT.goEx = el => { kpClose(true); LOGI = +el.dataset.i; haptic(); $("#page").scrollTop = 0; renderPage(); const on = $("#strip .st.on"); if (on) on.scrollIntoView({ inline: "center", block: "nearest" }); };
ACT.warm = el => { const s = activeSession(), k = s.id + ":" + el.dataset.i; WARM[k] = !WARM[k]; renderPage(true); };
ACT.warmTick = el => {
  const s = activeSession(), i = +el.dataset.i, k = +el.dataset.k, it = s.items[i], st = warmLogged(s, it.ex)[k];
  if (st) addEvent("entity.deleted", { ref: st.id }); else addEvent("set.logged", { sessionId: s.id, exId: it.ex, idx: k, kg: +el.dataset.kg, reps: +el.dataset.r, w: true });
  rebuild(); haptic(); renderPage(true);
};
ACT.tick = el => {
  const s = activeSession(); if (!s) return; if (KP) kpCommit();
  const i = +el.dataset.i, k = +el.dataset.k, it = s.items[i], R = rowsFor(s, i), ex = R.ex;
  if (R.logged[k]) { addEvent("entity.deleted", { ref: R.logged[k].id }); rebuild(); haptic(); renderPage(true); return; }
  const r = R.rows[k], D = DRAFT[s.id + ":" + i + ":" + k] || {};
  let kg = ex.eq === "bw" ? 0 : numIn(D.kg); if (kg == null) kg = r.kg;
  let reps = numIn(D.reps); if (reps == null) reps = r.reps != null ? r.reps : r.lo;
  const part = Math.max(0, Math.round(numIn(D.p) || 0));
  if (ex.eq !== "bw" && kg == null) { kpOpen(i, k, "kg"); return toast("Type the weight first"); }
  if (reps == null || reps <= 0) { kpOpen(i, k, "reps"); return toast("Type your reps"); }
  const pk = s.id + ":" + i + ":" + k, rir = !setOn("rirTrack") ? null : PENDRIR[pk] !== undefined ? PENDRIR[pk] : r.rir; delete PENDRIR[pk]; delete DRAFT[pk];
  addEvent("set.logged", { sessionId: s.id, exId: it.ex, item: i, idx: k, kg, reps: Math.round(reps), p: part, note: D.note || "", rir, tKg: r.kg, tReps: r.reps, tRir: r.rir, q: "clean" });
  kpClose(true); haptic();
  // copied weights below this set give way to whatever Smart Progression picks next
  for (let k2 = k + 1; k2 < it.n; k2++) { const D2 = DRAFT[s.id + ":" + i + ":" + k2]; if (D2 && D2.prop) { delete D2.kg; D2.prop = false; } }
  const lab = ssLabels(s.items)[i], p = partnerIndex(s.items, i), rest = it.light ? 60 : (it.rest || ex.rest);
  if (setOn("ssScroll") && p >= 0 && lab.endsWith("1") && !exDone(s, p)) { LOGI = p; toast("Superset: now " + (getEx(s.items[p].ex) || {}).n); renderPage(); return; }
  if (setOn("ssScroll") && p >= 0 && lab.endsWith("2") && !exDone(s, p)) { if (setOn("restOn")) startRest(rest); LOGI = p; renderPage(); return; }
  if (setOn("restOn")) startRest(rest);
  if (setOn("autoNext") && exDone(s, i) && (p < 0 || exDone(s, p))) {
    let n = -1; for (let j = 0; j < s.items.length; j++) if (!exDone(s, j)) { n = j; break; }
    LOGI = n < 0 ? s.items.length : n; toast(n < 0 ? "All exercises done. Cool down next." : "Next: " + (getEx(s.items[n].ex) || {}).n);
    $("#page").scrollTop = 0; renderPage(); return;
  }
  renderPage(true); nextToast(s, i, k);
};
function fillSets(s, i) {
  const R = rowsFor(s, i); if (!R) return 0; const it = s.items[i], ex = R.ex; let n = 0;
  R.rows.forEach((r, k) => {
    if (R.logged[k]) return; const pk = s.id + ":" + i + ":" + k, dr = DRAFT[pk] || {};
    let kg = ex.eq === "bw" ? 0 : numIn(dr.kg); if (kg == null) kg = r.kg;
    let reps = numIn(dr.reps); if (reps == null) reps = r.reps != null ? r.reps : r.lo;
    if (ex.eq !== "bw" && kg == null) return;
    const rir = !setOn("rirTrack") ? null : PENDRIR[pk] !== undefined ? PENDRIR[pk] : r.rir; delete PENDRIR[pk]; delete DRAFT[pk];
    addEvent("set.logged", { sessionId: s.id, exId: it.ex, item: i, idx: k, kg, reps: Math.round(reps), p: Math.max(0, Math.round(numIn(dr.p) || 0)), note: dr.note || "", rir, tKg: r.kg, tReps: r.reps, tRir: r.rir, q: "clean" }); n++;
  });
  return n;
}
function nextToast(s, i, k) {
  const R2 = rowsFor(s, i), nx = R2.rows.find(r => !r.done), ev = R2.events[R2.events.length - 1]; if (!nx) return;
  const what = (nx.kg ? fmtKg(nx.kg) + " kg × " : "") + nx.reps + (nx.kg ? "" : " reps") + ", " + nx.rir + " left in the tank";
  toast(ev && ev.k === k ? (ev.to > ev.from ? "Too easy. Next set: " : "Too hard. Next set: ") + what : "Next set: " + what);
}
ACT.logAll = el => { if (KP) kpCommit(); const s = activeSession(), i = +el.dataset.i, n = fillSets(s, i); haptic(); if (!n) toast(exDone(s, i) ? "All sets are logged" : "Type the weight first"); else if (setOn("restOn")) startRest(s.items[i].rest || (getEx(s.items[i].ex) || {}).rest || 90); renderPage(true); };
document.addEventListener("change", e => {
  const inp = e.target;
  if (inp.id === "wIn") return saveWeight(inp.value);
  if (inp.id === "entryDate") { if (inp.value) entrySheet(inp.value, ENTRY_K); return; }
  if (inp.dataset && inp.dataset.hsel) { const k = inp.dataset.hsel, cur = (CALM2[k] || today().slice(0, 7)).split("-"); if (inp.dataset.part === "m") cur[1] = pad2(+inp.value); else cur[0] = inp.value; CALM2[k] = cur.join("-"); renderPage(true); return; }
});
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.tagName === "INPUT") e.target.blur(); });
ACT.rirPick = el => kpOpen(+el.dataset.i, +el.dataset.k, "reps");
ACT.rirSet = el => {
  const s = activeSession(), i = +el.dataset.i, k = +el.dataset.k, v = +el.dataset.v, st = rowsFor(s, i).logged[k];
  if (st) addEvent("set.rir", { ref: st.id, rir: v }); else PENDRIR[s.id + ":" + i + ":" + k] = v;
  haptic(); closeSheet(); renderPage(true);
};
ACT.q = el => { addEvent("set.q", { ref: el.dataset.id, q: el.dataset.v }); haptic(); renderPage(true); };
function editItems(fn) { const s = activeSession(), items = clone(s.items); fn(items); addEvent("session.edited", { sessionId: s.id, items }); }
ACT.addSet = el => { const i = +el.dataset.i; editItems(items => { items[i].n += 1; }); renderPage(true); };
ACT.smartSheet = el => {
  const s = activeSession(), i = +el.dataset.i, R = rowsFor(s, i);
  let h = R.events.length ? '<div class="info">' + I.info + "<div>" + esc(R.events[R.events.length - 1].text) + "</div></div>" : '<div class="info">' + I.info + "<div>" + esc(R.base.reason) + "</div></div>";
  h += '<div class="elog"><h4>Event Log</h4>';
  const sets = Object.values(R.logged).sort((a, b) => a.idx - b.idx);
  if (!sets.length && !R.events.length) h += '<p class="hint">Nothing logged yet. After each set, Smart Progression checks your reps and RIR and fixes the rest of the sets if needed.</p>';
  sets.forEach(x => { const ev = R.events.find(e => e.k === x.idx); h += '<div class="ev"><span class="t">' + new Date(x.ts).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) + '</span><div class="m">Set ' + (x.idx + 1) + ": " + (x.kg ? fmtKg(x.kg) + " kg × " : "") + x.reps + (x.rir != null ? " at " + x.rir + " RIR" : "") + (ev ? '<br><span style="color:var(--blue)">' + esc(ev.text) + "</span>" : "") + "</div></div>"; });
  openSheet("Smart Progression", R.ex.n, h + "</div>");
};
ACT.targetsSheet = el => {
  const c = ctxOf(el), items = c.day ? planFor(c.day) : activeSession().items, it = items[c.i], ex = exFor(it);
  const n = c.day ? setsFor(it, today()) : it.n, rt = rirFor(ex, it, programWeek(today()), n);
  TED = { c, ex, rows: Array.from({ length: n }, (_, k) => ({ lo: it.rr && it.rr[k] ? it.rr[k][0] : ex.r[0], hi: it.rr && it.rr[k] ? it.rr[k][1] : ex.r[1], rir: rt[k] })), rest: it.rest || ex.rest, restOn: !!it.rest, def: rt };
  paintTargets();
};
function paintTargets(err) {
  const T = TED;
  let h = '<div class="tgh"><span>Set</span><span>Rep Range</span><span>RIR</span></div>' + T.rows.map((r, k) => '<div class="tgr"><button class="sb" data-a="tDel" data-k="' + k + '" aria-label="Remove set">' + (k + 1) + '</button><button class="tin gfield' + (r.hi < r.lo ? " bad" : "") + '" data-a="gpOpen" data-k="t:' + k + ':lo" data-int="1" data-label="Set ' + (k + 1) + ' reps min">' + r.lo + '</button><button class="tin gfield' + (r.hi < r.lo ? " bad" : "") + '" data-a="gpOpen" data-k="t:' + k + ':hi" data-int="1" data-label="Set ' + (k + 1) + ' reps max">' + r.hi + '</button><button class="rir r' + Math.min(6, r.rir) + '" data-a="tRir" data-k="' + k + '">' + r.rir + "</button></div>").join("");
  if (err) h += '<p class="err">' + err + "</p>";
  h += '<button class="addset" data-a="tAdd">' + I.plus + "</button><p class=\"hint\">Tap a set number to remove that set. Tap a RIR badge to change it.</p>";
  h += '<div class="trest"><div class="m"><b>Set Rest Timers</b><span>Use your own rest for this exercise</span></div><button class="sw' + (T.restOn ? " on" : "") + '" data-a="tRestOn"><i></i></button></div>';
  if (T.restOn) h += '<div class="tg"><button data-a="tRest" data-v="-15">− 15 s</button><button class="on" style="pointer-events:none">' + Math.floor(T.rest / 60) + ":" + pad2(T.rest % 60) + '</button><button data-a="tRest" data-v="15">+ 15 s</button></div>';
  h += '<button class="big" style="margin-top:18px" data-a="tSave">Save</button>';
  openSheet("Targets", T.ex.n, h, { name: "targets", keep: true });
}
ACT.tRir = el => { const r = TED.rows[+el.dataset.k]; r.rir = (r.rir + 1) % 5; haptic(); paintTargets(); };
ACT.tAdd = () => { const l = TED.rows[TED.rows.length - 1] || { lo: TED.ex.r[0], hi: TED.ex.r[1], rir: 2 }; TED.rows.push(Object.assign({}, l)); paintTargets(); };
ACT.tDel = el => { if (TED.rows.length < 2) return toast("Keep at least one set"); TED.rows.splice(+el.dataset.k, 1); paintTargets(); };
ACT.tRestOn = () => { TED.restOn = !TED.restOn; paintTargets(); };
ACT.tRest = el => { TED.rest = Math.max(15, TED.rest + +el.dataset.v); paintTargets(); };
ACT.tSave = () => {
  gpClose(); const T = TED, c = T.c; if (T.rows.some(r => r.hi < r.lo || r.lo < 1)) return paintTargets("Reps max must be the same as or higher than reps min.");
  const n = T.rows.length, same = T.rows.every(r => r.lo === T.rows[0].lo && r.hi === T.rows[0].hi);
  const upd = { r: [T.rows[0].lo, T.rows[0].hi], rr: same ? null : T.rows.map(r => [r.lo, r.hi]), rirs: T.rows.map((r, k) => r.rir === T.def[k] ? null : r.rir), rest: T.restOn ? T.rest : null };
  if (!upd.rirs.some(x => x != null)) upd.rirs = null;
  if (c.day) { const items = clone(planFor(c.day)); Object.assign(items[c.i], upd, { sets: n, fixed: true }); addEvent("program.upserted", { dayKey: c.day, items }); toast("Plan updated"); }
  else { editItems(items => { Object.assign(items[c.i], upd, { n }); }); toast("Targets saved"); }
  closeSheet(); haptic(); renderPage(true);
};
ACT.setsN = el => { const i = +el.dataset.i; editItems(items => { items[i].n = Math.max(1, items[i].n + +el.dataset.v); }); ACT.targetsSheet(el); renderPage(true); };
ACT.repR = el => { const i = +el.dataset.i, d = +el.dataset.v; editItems(items => { const ex = getEx(items[i].ex), r = (items[i].r || ex.r).slice(); items[i].r = [Math.max(1, r[0] + d * 2), Math.max(2, r[1] + d * 2)]; }); ACT.targetsSheet(el); renderPage(true); };

// exercise options (preview: changes the plan, in a workout: asks)
ACT.exOpts = el => {
  const i = +el.dataset.i, inLog = !el.dataset.day, dk = el.dataset.day || (activeSession() || {}).dayKey;
  const items = inLog ? activeSession().items : planFor(dk), it = items[i], ex = getEx(it.ex), p = partnerIndex(items, i);
  const ctx = ' data-i="' + i + '"' + (inLog ? "" : ' data-day="' + dk + '"'), n = inLog ? it.n : setsFor(it, today());
  openSheet("Exercise Options", ex.n, '<button class="opt" data-a="infoSheet" data-ex="' + it.ex + '"><span class="oi">' + I.bars + '</span><div class="m"><b>Info</b><span>Learn about the exercise</span></div>' + I.chev + "</button>"
    + '<div class="opt"><span class="oi">' + I.target + '</span><div class="m"><b>Targets</b><span>' + n + " set" + (n === 1 ? "" : "s") + '</span></div><button class="pill-btn" data-a="targetsSheet"' + ctx + ">Edit</button></div>"
    + '<button class="opt" data-a="ssPick"' + ctx + '><span class="oi">' + I.ss + '</span><div class="m"><b>Superset</b><span>' + (p >= 0 ? "With " + esc((getEx(items[p].ex) || {}).n) : "Manage superset settings") + "</span></div>" + I.chev + "</button>"
    + '<button class="opt" data-a="swapEx"' + ctx + '><span class="oi">' + I.swap + '</span><div class="m"><b>Swap</b><span>Replace with an alternate</span></div>' + I.chev + "</button>"
    + '<button class="opt" data-a="dupEx"' + ctx + '><span class="oi">' + I.dup + '</span><div class="m"><b>Duplicate Exercise</b></div></button>'
    + '<button class="opt red" data-a="removeEx"' + ctx + '><span class="oi">' + I.remove + '</span><div class="m"><b>Remove from workout</b></div></button>');
};
let PENDING = null;
function pickerHtml(act, prefer) {
  // 15.5: Apple look, every exercise (yours too), a plain iOS search field
  const by = {}; allExercises().forEach(e => { const m = tagsOf(e.id)[0]; (by[m] = by[m] || []).push(e); });
  const order = ALL_MUSCLES.filter(m => by[m]).concat(Object.keys(by).filter(m => !ALL_MUSCLES.includes(m)));
  if (prefer) order.sort((a, b) => (b === prefer) - (a === prefer));
  const glass = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.2"/><path d="M15.2 15.2L19.5 19.5"/></svg>';
  return '<div class="xp"><label class="xp-f">' + glass + '<input id="exSearch" type="search" placeholder="Search" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Search exercises"></label>'
    + order.map(m => '<div class="xp-h" data-m>' + esc(m) + '</div><div class="xp-g" data-g>' + by[m].map(e => '<button class="opt xp-r" data-a="' + act + '" data-ex="' + e.id + '" data-name="' + esc((e.n + " " + tagsOf(e.id).join(" ")).toLowerCase()) + '"><span class="xp-t">' + thumbFor(e.id) + '</span><span class="xp-m"><b>' + esc(e.n) + "</b><span>" + esc(tagsOf(e.id).join(", ")) + "</span></span></button>").join("") + "</div>").join("")
    + '<p class="xp-none" hidden>No exercise with that name yet. Tap + at the top to make it.</p></div>';
}
document.addEventListener("input", e => {
  const tr = e.target.closest && e.target.closest(".tr:not(.done)");
  if (tr && e.target.dataset.f && activeSession()) {
    const sid = activeSession().id, f = e.target.dataset.f, k = sid + ":" + tr.dataset.i + ":" + tr.dataset.k, D = (DRAFT[k] = DRAFT[k] || {}); D[f] = e.target.value; if (f === "kg") D.prop = false;
    if (f === "kg" && setOn("propagate")) { let nx = tr.nextElementSibling; while (nx) { if (nx.classList.contains("tr") && !nx.classList.contains("done") && !nx.classList.contains("warm")) { const inp = $('input[data-f="kg"]', nx), k2 = sid + ":" + nx.dataset.i + ":" + nx.dataset.k; if (inp) { inp.value = e.target.value; const D2 = (DRAFT[k2] = DRAFT[k2] || {}); D2.kg = e.target.value; D2.prop = true; }  } nx = nx.nextElementSibling; } }
    return;
  }
  if (e.target.dataset.tk != null && TED) { const r = TED.rows[+e.target.dataset.tk]; if (r) r[e.target.dataset.tf] = Math.max(0, Math.round(numIn(e.target.value) || 0)); return; }
  if (e.target.id !== "exSearch") return;
  const q = e.target.value.trim().toLowerCase();
  let all = false;
  $$("#sheet [data-g]").forEach(g => { let any = false; $$(".opt", g).forEach(r => { const on = !q || r.dataset.name.includes(q); r.hidden = !on; any = any || on; }); g.hidden = !any; all = all || any; const l = g.previousElementSibling; if (l) l.hidden = !any; });
  const nn = $("#sheet .xp-none"); if (nn) nn.hidden = all;
});
const ctxOf = el => ({ i: el.dataset.i != null ? +el.dataset.i : null, day: el.dataset.day || null });
ACT.swapEx = el => { const c = ctxOf(el), items = c.day ? planFor(c.day) : activeSession().items; PENDING = Object.assign({ kind: "swap" }, c); openSheet("Swap", "Replace " + (getEx(items[c.i].ex) || {}).n, pickerHtml("picked", tagsOf(items[c.i].ex)[0]), { tall: true, ios: true, right: XP_PLUS }); };
ACT.addEx = () => { PENDING = { kind: "add", i: null, day: null }; openSheet("Add Exercise", "", pickerHtml("picked"), { tall: true, ios: true, right: XP_PLUS }); };
ACT.dupEx = el => { PENDING = Object.assign({ kind: "dup" }, ctxOf(el)); applyOrAsk(); };
ACT.removeEx = el => { PENDING = Object.assign({ kind: "remove" }, ctxOf(el)); applyOrAsk(); };
ACT.picked = el => { PENDING.ex = el.dataset.ex; applyOrAsk(); };
ACT.ssPick = el => {
  const c = ctxOf(el), items = c.day ? planFor(c.day) : activeSession().items;
  PENDING = Object.assign({ kind: "ss" }, c);
  openSheet("Superset", (getEx(items[c.i].ex) || {}).n, '<p class="hint">Pick the exercise to pair it with. You go straight from one to the other, then rest.</p>'
    + items.map((it, j) => j === c.i ? "" : '<button class="opt" data-a="ssWith" data-j="' + j + '"><div class="thumb" style="width:44px;height:44px">' + thumbFor(it.ex) + '</div><div class="m"><b>' + esc((getEx(it.ex) || {}).n) + "</b></div></button>").join("")
    + (items[c.i].ss ? '<button class="opt red" data-a="ssWith" data-j="-1"><span class="oi">' + I.remove + '</span><div class="m"><b>Remove from superset</b></div></button>' : ""));
};
ACT.ssWith = el => { PENDING.j = +el.dataset.j; applyOrAsk(); };
function applyEditTo(items, P) {
  if (P.kind === "swap") items[P.i] = Object.assign({}, items[P.i], { ex: P.ex, r: null });
  if (P.kind === "add") items.push({ ex: P.ex, sets: 3, n: programWeek(today()) <= 2 ? 2 : 3 });
  if (P.kind === "dup") items.splice(P.i + 1, 0, Object.assign({}, items[P.i], { ss: null }));
  if (P.kind === "remove") items.splice(P.i, 1);
  if (P.kind === "ss") {
    const old = items[P.i].ss; if (old) items.forEach(x => { if (x.ss === old) x.ss = null; });
    if (P.j >= 0) { const used = new Set(items.map(x => x.ss).filter(Boolean)); const L = "ABCDEFGH".split("").find(c => !used.has(c)); if (items[P.j].ss) { const o2 = items[P.j].ss; items.forEach(x => { if (x.ss === o2) x.ss = null; }); } items[P.i].ss = L; items[P.j].ss = L; }
  }
  return items;
}
function applyOrAsk() {
  const P = PENDING;
  if (P.day) { const items = applyEditTo(clone(planFor(P.day)), P).map(x => { const o = Object.assign({}, x); delete o.n; return o; }); addEvent("program.upserted", { dayKey: P.day, items }); closeSheet(); toast("Plan updated"); renderPage(true); return; }
  const s = activeSession();
  if (P.kind === "add" || !s.dayKey) return ACT.applyEdit({ dataset: { scope: "today" } });
  openSheet(P.kind === "swap" ? "Swap" : P.kind === "remove" ? "Remove" : P.kind === "dup" ? "Duplicate" : "Superset", "Where should this change go?",
    '<button class="opt" data-a="applyEdit" data-scope="today"><div class="m"><b>Just this workout</b><span>Next ' + esc(s.name) + " goes back to the plan</span></div></button>"
    + '<button class="opt" data-a="applyEdit" data-scope="always"><div class="m"><b>Every ' + esc(s.name) + '</b><span>Changes your plan from now</span></div></button>');
}
ACT.applyEdit = el => {
  const s = activeSession(), P = PENDING; if (!s || !P) return;
  editItems(items => applyEditTo(items, P));
  if (el.dataset.scope === "always" && s.dayKey) addEvent("program.upserted", { dayKey: s.dayKey, items: activeSession().items.map(x => { const o = Object.assign({}, x); o.sets = o.sets || o.n; delete o.n; return o; }) });
  if (P.kind === "add") LOGI = activeSession().items.length - 1;
  if (P.kind === "remove" && LOGI >= activeSession().items.length) LOGI = activeSession().items.length;
  PENDING = null; closeSheet(); haptic(); renderPage(); toast(el.dataset.scope === "always" ? "Plan updated" : "Changed for this workout");
};

// menu, finish, discard
const optRow = (icon, title, sub, act, extra, cls) => '<button class="opt' + (cls ? " o-" + cls : "") + '" data-a="' + act + '"' + (extra || "") + '><span class="oi">' + icon + '</span><div class="m"><b>' + title + "</b>" + (sub ? "<span>" + sub + "</span>" : "") + "</div>" + (cls === "chev" ? I.chev : "") + "</button>";
ACT.logMenu = () => { const s = activeSession(), P = pauseOf(s); openSheet("Workout Options", "", optRow(P.at ? I.play : I.pause, P.at ? "Resume workout" : "Pause workout", "", "pauseToggle") + optRow(I.mini, "Minimize workout", "", "minimize") + optRow(I.flag, "Finish workout", "", "finish") + optRow(I.gear, "Workout settings", "", "wsettings", "", "chev") + optRow(I.plus, "Add exercise", "", "addEx") + optRow(I.trash, "Discard workout", "", "discard", "", "red")); };
ACT.minimize = () => { closeSheet(); PAGE = null; STACK = []; renderPage(); render(); };
ACT.finish = () => {
  const s = activeSession(); if (!s) return; if (KP) kpClose(); closeSheet();
  const tot = s.items.length, touched = s.items.filter((it, i) => Object.keys(loggedByIdx(s, it.ex)).length).length;
  if (tot && s.items.every((it, i) => exDone(s, i))) return finishNow();
  openDialog("Finish this workout?", "<p>You've logged " + touched + " of " + tot + " exercises. Log All Sets saves every set using the numbers on screen. Log Only Completed Sets keeps just the ones you ticked.</p>"
    + '<button class="big soft" data-a="finishAll">Log All Sets</button><button class="big" data-a="finishDone">Log Only Completed Sets</button>');
};
ACT.finishAll = () => { const s = activeSession(); s.items.forEach((_, i) => fillSets(s, i)); closeDialog(); finishNow(); };
ACT.finishDone = () => { closeDialog(); const s = activeSession(); if (!sessionSets(s.id).length) { addEvent("entity.deleted", { ref: s.id }); rebuild(); stopRest(); PAGE = null; STACK = []; render(); toast("Nothing was logged, so the workout was removed"); return; } finishNow(); };
function finishNow() {
  const s = activeSession(); if (!s) return;
  addEvent("session.finished", { sessionId: s.id }); stopRest(); wakeOff(); haptic(); syncNow();
  try { localStorage.removeItem(pauseKey(s)); } catch (_) {}
  PAGE = null; STACK = []; LOGI = null; TAB = "dashboard"; render();
  ACT.viewSession({ dataset: { id: s.id } }, true);
}
ACT.discard = el => {
  if (el && el.dataset && el.dataset.sure !== "1" && el.classList) { el.dataset.sure = "1"; $("b", el).textContent = "Tap again to delete"; return; }
  const s = activeSession(); if (s) { addEvent("entity.deleted", { ref: s.id }); try { localStorage.removeItem(pauseKey(s)); } catch (_) {} } rebuild(); closeSheet(); closeDialog(); stopRest(); wakeOff(); PAGE = null; STACK = []; render();
};
ACT.viewSession = (el, justDone) => {
  const s = S.sessions[el.dataset.id]; if (!s) return;
  const sets = sessionSets(s.id), by = {}; sets.forEach(x => (by[x.exId] = by[x.exId] || []).push(x));
  const vol = sets.reduce((a, x) => a + (x.kg || 0) * x.reps, 0), dur = s.endTs ? Date.parse(s.endTs) - Date.parse(s.startTs) : 0;
  let h = '<div class="grid2" style="margin-top:6px"><div class="ic" style="min-height:0"><span class="p">Duration</span><div class="v">' + fmtDur(dur) + '</div></div><div class="ic" style="min-height:0"><span class="p">Sets</span><div class="v">' + sets.length + '</div></div><div class="ic" style="min-height:0"><span class="p">Volume</span><div class="v">' + Math.round(vol).toLocaleString() + '<small>kg</small></div></div><div class="ic" style="min-height:0"><span class="p">Exercises</span><div class="v">' + Object.keys(by).length + "</div></div></div>";
  Object.keys(by).forEach(id => { const e = getEx(id); h += '<div class="hist-d">' + esc(e ? e.n : id) + '</div><div class="hist-s">' + by[id].sort((a, b) => a.idx - b.idx).map(setChip).join("") + "</div>"; });
  if (!justDone) h += '<button class="big red" style="margin-top:18px" data-a="delSession" data-id="' + s.id + '">Delete workout</button>';
  else h += '<button class="big" style="margin-top:20px" data-a="closeSheet">Done</button>';
  openSheet(justDone ? "Workout Complete" : s.name, justDone ? s.name + ". Go and eat." : niceDate(s.d), h, { tall: !justDone });
};
const setChip = x => "<span>" + (x.kg ? fmtKg(x.kg) + " × " : "") + x.reps + (x.p ? '<em class="pp">+' + x.p + "</em>" : "") + (x.rir != null ? ' <i class="rir r' + Math.min(6, x.rir) + '" style="font-style:normal">' + x.rir + "</i>" : "") + (x.q === "cheated" ? ' <b style="color:var(--red);font-size:11px">cheat</b>' : "") + "</span>";
ACT.delSession = el => { if (el.dataset.sure !== "1") { el.dataset.sure = "1"; el.textContent = "Tap again to delete"; return; } addEvent("entity.deleted", { ref: el.dataset.id }); rebuild(); closeSheet(); render(); toast("Workout deleted"); };

// info sheet
const EQ_NAME = { bb: "Barbell", bw: "Body weight", cable: "Cable", db: "Dumbbells", machine: "Machine", plate: "Plate-loaded machine", smith: "Smith machine" };
ACT.infoSheet = el => {
  if (el.dataset.ex) INFO_ID = el.dataset.ex; INFOTAB = el.dataset.tab || "Instructions";
  const id = INFO_ID, e = getEx(id), hist = histFor(id), tags = tagsOf(id);
  let h = '<div class="ptabs sheet-tabs">' + ["Instructions", "Details", "History"].map(t => '<button class="' + (t === INFOTAB ? "on" : "") + '" data-a="infoSheet" data-tab="' + t + '">' + t + "</button>").join("") + "</div>";
  if (INFOTAB === "Instructions") {
    const v = MUSCLE_VIEW[tags[0]] || ["front"], lv = {}; tags.forEach((m, k) => lv[m] = k ? 0.4 : 1);
    h += '<div class="infobody"><img class="ti" alt="" src="' + exThumbSrc(id) + '"></div>';
    h += '<div class="cue" style="margin-top:14px"><b>How to:</b> ' + esc(e.cue) + "</div>";
    h += '<div class="kv"><span>Rep range</span><b>' + e.r[0] + "-" + e.r[1] + (e.t ? " sec" : " reps") + (e.each ? " each side" : "") + '</b></div><div class="kv"><span>Rest</span><b>' + fmtRest(e.rest) + "</b></div>";
  } else if (INFOTAB === "Details") {
    h += '<div class="tm" style="margin-top:12px">' + tags.map((m, k) => '<button class="tmc press" data-a="muscle" data-m="' + esc(m) + '"><div class="thumb">' + muscleThumb(m) + "</div><div><b>" + esc(m) + "</b><span>" + (k ? "Secondary" : "Primary") + "</span></div></button>").join("") + "</div>";
    h += '<div class="sl">Details</div><div class="kv"><span>Type</span><b>' + (e.kind === "c" ? "Compound" : e.kind === "core" ? "Core" : "Isolation") + '</b></div><div class="kv"><span>Equipment</span><b>' + (EQ_NAME[e.eq] || e.eq) + '</b></div><div class="kv"><span>Laterality</span><b>' + (e.each ? "One side at a time" : "Both sides together") + '</b></div><div class="kv"><span>Metrics</span><b>' + (e.t ? "Time" : e.eq === "bw" ? "Reps" : "Weight × Reps") + '</b></div><div class="kv"><span>Weight step</span><b>' + (e.eq === "bw" ? "Body weight" : "2.5 kg") + "</b></div>";
  } else {
    const best = hist.length ? hist.flatMap(x => x.sets).reduce((a, s2) => e1rm(s2.kg || 0, s2.reps) > e1rm(a.kg || 0, a.reps) ? s2 : a) : null;
    if (best) h += '<div class="kv"><span>Best set</span><b>' + (best.kg ? fmtKg(best.kg) + " kg × " : "") + best.reps + '</b></div><div class="kv"><span>Estimated max</span><b>' + (best.kg ? fmtKg(Math.round(e1rm(best.kg, best.reps) * 2) / 2) + " kg" : best.reps + " reps") + '</b></div><div class="kv"><span>Workouts</span><b>' + hist.length + "</b></div>";
    if (hist.length > 1) h += '<div class="sl">Estimated max over time</div><div class="chart">' + lineChart(hist.map(x => ({ d: x.d, v: Math.max(...x.sets.map(s2 => e1rm(s2.kg || 0, s2.reps))) }))) + "</div>";
    if (hist.length) h += '<div class="sl">History</div>' + hist.slice().reverse().slice(0, 20).map(x => '<div class="hist-d">' + niceDate(x.d) + '</div><div class="hist-s">' + x.sets.map(setChip).join("") + "</div>").join("");
    else h += '<p class="hint" style="margin-top:18px">No history yet. Your sets show up here after you log them, and they stay forever.</p>';
  }
  openSheet(e.n, "", h, { tall: true, name: "info" });
};
const fmtRest = sec => sec >= 60 ? Math.floor(sec / 60) + " min" + (sec % 60 ? " " + sec % 60 + " s" : "") : sec + " s";

// ----- rest timer -----
let REST = null, restIv = null, AC = null, wake = null;
const restLeft = () => { const t = Math.max(0, Math.ceil((REST.end - Date.now()) / 1000)); return Math.floor(t / 60) + ":" + pad2(t % 60); };
function ensureAudio() { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (_) {} }
function beep() {
  try { ensureAudio(); if (!AC) return; const now = AC.currentTime, vol = S.settings.vol == null ? 0.6 : S.settings.vol;
    [0, 0.22].forEach((dt, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = "sine"; o.frequency.value = i ? 880 : 660;
      g.gain.setValueAtTime(0.0001, now + dt); g.gain.exponentialRampToValueAtTime(0.25 * vol + 0.001, now + dt + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, now + dt + 0.5);
      o.connect(g).connect(AC.destination); o.start(now + dt); o.stop(now + dt + 0.55); }); } catch (_) {}
}
function startRest(sec) { ensureAudio(); REST = { end: Date.now() + sec * 1000, total: sec * 1000, rang: false }; try { localStorage.setItem("nitfit:rest", JSON.stringify(REST)); } catch (_) {} clearInterval(restIv); restIv = setInterval(paintRest, 250); paintRest(); wakeOn(); }
function stopRest() { REST = null; clearInterval(restIv); try { localStorage.removeItem("nitfit:rest"); } catch (_) {} paintRest(); if (!(activeSession() && setOn("keepAlive"))) wakeOff(); }
function paintRest() {
  const pill = $("#restpill"), t = $("#restt"), bar = $("#restbar");
  if (!REST) { if (pill) { pill.className = "restw"; t.textContent = "0:00"; bar.style.width = "0"; } return; }
  const left = REST.end - Date.now();
  if (left <= 0 && !REST.rang) { REST.rang = true; beep(); haptic(); setTimeout(() => { if (REST && REST.rang) stopRest(); }, 5000); }
  if (pill) { pill.className = "restw " + (REST.rang ? "done" : "on"); t.textContent = REST.rang ? "Go" : restLeft(); bar.style.width = REST.rang ? "100%" : Math.max(0, Math.min(100, left / REST.total * 100)) + "%"; }
  if (SHEET === "rest") { const x = $("#restBig"); if (x) x.textContent = REST.rang ? "0:00" : restLeft(); }
}
ACT.restSheet = () => openSheet("Rest Timer", "Soft chime when it ends", '<div id="restBig" style="font-size:56px;font-weight:500;text-align:center;margin:14px 0;font-variant-numeric:tabular-nums">' + (REST ? restLeft() : "0:00") + '</div><div class="tg"><button data-a="restAdd" data-v="-15">− 15 s</button><button data-a="restAdd" data-v="15">+ 15 s</button><button data-a="restSkip">Skip</button></div>', { name: "rest" });
ACT.restAdd = el => { if (!REST) startRest(0); REST.end += +el.dataset.v * 1000; REST.total = Math.max(REST.total, REST.end - Date.now()); REST.rang = false; paintRest(); };
ACT.restSkip = () => { stopRest(); closeSheet(); };
async function wakeOn() { try { if ("wakeLock" in navigator && !wake) wake = await navigator.wakeLock.request("screen"); } catch (_) {} }
function wakeOff() { try { if (wake) wake.release(); } catch (_) {} wake = null; }

// ===== history, calendar, plus =====
function vHistory() {
  const past = sessionsSorted().filter(s => s.endTs).reverse();
  let h = '<div class="nav"><button class="back" data-a="closePage">' + I.back + '</button><h3>Workout History</h3><span style="width:44px"></span></div><div class="body-pad">';
  if (!past.length) h += '<div class="card" style="padding:24px;text-align:center;margin-top:10px"><b>No workouts yet</b><p class="small">Your finished workouts show up here.</p></div>';
  else h += '<div class="card">' + past.map(s => '<button class="mrow press" data-a="viewSession" data-id="' + s.id + '"><div class="m"><b>' + esc(s.name) + "</b><span>" + niceDate(s.d) + " · " + sessionSets(s.id).length + " sets · " + fmtDur(Date.parse(s.endTs) - Date.parse(s.startTs)) + "</span></div>" + I.chev + "</button>").join("") + "</div>";
  return h + "</div>";
}
ACT.history = () => openPage({ kind: "history" });
let CALM = null;
ACT.calendar = el => {
  if (!CALM || !(el && el.dataset && el.dataset.m)) CALM = today().slice(0, 7);
  if (el && el.dataset && el.dataset.m) CALM = el.dataset.m;
  const [y, m] = CALM.split("-").map(Number), first = new Date(y, m - 1, 1), start = addDays(dstr(first), -first.getDay()), t = today();
  const prev = dstr(new Date(y, m - 2, 1)).slice(0, 7), next = dstr(new Date(y, m, 1)).slice(0, 7);
  let h = '<div class="calnav"><button class="ib" data-a="calendar" data-m="' + prev + '">' + I.back + "</button><b>" + MONTHS_LONG[m - 1] + " " + y + '</b><button class="ib" data-a="calendar" data-m="' + next + '" style="transform:scaleX(-1)">' + I.back + "</button></div>";
  h += '<div class="calh">' + DAY2.map(x => "<span>" + x + "</span>").join("") + '</div><div class="cal">';
  for (let i = 0; i < 42; i++) { const x = addDays(start, i), out = x.slice(0, 7) !== CALM; h += '<div class="' + (out ? "out" : "") + (doneOn(x) ? " done" : "") + (x === t ? " today" : "") + '">' + +x.slice(8) + "</div>"; }
  h += '</div><div style="display:flex;gap:22px;justify-content:center;margin-top:16px;font-size:14px"><span style="display:flex;gap:8px;align-items:center"><i class="dotc" style="box-shadow:inset 0 0 0 2px var(--acc)"></i>Tracked</span><span style="display:flex;gap:8px;align-items:center"><i class="dotc" style="box-shadow:inset 0 0 0 1.5px var(--line)"></i>Untracked</span></div>';
  openSheet("Calendar", "", h, { name: "cal" });
};
ACT.plusMenu = () => {
  const act = activeSession(), dk = dayKeyFor(today());
  let h = '<div class="sc4">' + [[I.scale, "Weight", "weightSheet"], [I.tape, "Waist", "waistSheet"], [I.ruler, "Metrics", "measureSheet"], [I.hist, "History", "history"]].map(x => '<button data-a="' + x[2] + '"><span>' + x[0] + "</span>" + x[1] + "</button>").join("") + "</div>";
  const card = (lbl, k, a) => { const items = itemsForDay(k, today()), mus = []; items.forEach(it => tagsOf(it.ex).forEach(m => { if (!mus.includes(m)) mus.push(m); })); return '<button class="upnext press" data-a="' + a + '" data-day="' + k + '"><div class="m"><b>' + lbl + " · " + esc(DAYS[k].name) + '</b><div class="ex">' + esc(items.map(it => (getEx(it.ex) || {}).n).join(", ")) + '</div><div class="tags">' + mus.slice(0, 5).map(m => '<span class="tag">' + esc(m) + "</span>").join("") + "</div></div>" + I.chev + "</button>"; };
  if (act && act.dayKey) h += card("In Progress", act.dayKey, "resume");
  else if (act) h += optRow(I.dumb, "Resume " + esc(act.name), "", "resume");
  else if (dk) h += card(doneOn(today()) ? "Done today" : "Up Next", dk, "preview");
  else h += '<div class="upnext"><div class="m"><b>Rest day</b><div class="ex">Saturday is for recovery. Walk, stretch, sleep.</div></div></div>';
  if (!act) h += optRow(I.empty, "Empty Workout", "", "emptyWorkout", "", "chev") + optRow(I.cal, "Train a different day", "", "pickDay", "", "chev");
  openSheet("Shortcuts", "", h);
};
ACT.pickDay = () => openSheet("Which workout?", "", DAY_KEYS.map(k => '<button class="opt" data-a="preview" data-day="' + k + '"><div class="m"><b>' + esc(DAYS[k].name) + "</b><span>" + esc(DAYS[k].sub) + "</span></div>" + I.chev + "</button>").join(""));

// ===== body: weight, waist, measurements =====
function saveWeight(v) { const kg = numIn(v); if (kg == null) return; if (kg < 35 || kg > 150) return toast("Type it in kg"); addEvent("weight.logged", { kg: Math.round(kg * 10) / 10 }); haptic(); toast("Weight saved"); closeSheet(); render(); }
function saveWaist(v) { const inch = numIn(v); if (inch == null) return; if (inch < 20 || inch > 50) return toast("Type it in inches"); addEvent("waist.logged", { inch: Math.round(inch * 4) / 4 }); haptic(); toast("Waist saved"); closeSheet(); render(); }
const ddmmyyyy = d => d.slice(8) + "/" + d.slice(5, 7) + "/" + d.slice(0, 4);
function entrySheet(d, kind) {
  kind = kind || "scale"; ENTRY_D = d; ENTRY_K = kind; const w = S.weights[d], wa = S.waists[d], fut = d > today();
  GV.eW = w ? String(WUNIT === "lb" ? Math.round(w.kg * 2.2046226 * 10) / 10 : w.kg) : ""; GV.eBf = w && w.bf != null ? String(w.bf) : ""; GV.eWa = wa ? String(wa.inch) : "";
  const title = '<label class="dpick">' + ddmmyyyy(d) + " " + I.down + '<input type="date" id="entryDate" value="' + d + '"></label>';
  const has = kind === "waist" ? wa : w;
  const right = has ? '<button class="ib plain" data-a="entryDel" aria-label="Delete">' + I.trash + "</button>" : "";
  const body = fut ? '<p class="hint" style="margin-top:6px">This day has not happened yet. Pick today or an earlier day.</p>'
    : kind === "waist" ? '<div class="ef one"><div><label>Waist</label>' + gField("eWa", GV.eWa, "in", "Waist", "0.25") + '</div></div><button class="big" style="margin-top:14px" data-a="entrySave">Save</button>'
    : ''
      + '<div class="ef one"><div><label>Weight</label>' + gField("eW", GV.eW, WUNIT, "Weight", "0.1") + '</div></div><button class="big" style="margin-top:14px" data-a="entrySave">Save</button>';
  openSheet("", kind === "waist" ? "Waist" : "Scale Weight", body, { titleHtml: title, right, name: "entry" });
  if (!fut && !has) setTimeout(() => { const f = $('[data-k="' + (kind === "waist" ? "eWa" : "eW") + '"]'); if (f) ACT.gpOpen(f); }, 380);
}
let ENTRY_K = "scale";
let WUNIT = (() => { try { return localStorage.getItem("nitfit:wunit") || "kg"; } catch (_) { return "kg"; } })();
ACT.wUnit = el => { const v = el.dataset.v; if (v === WUNIT) return; const cur = numIn(GV.eW); WUNIT = v; try { localStorage.setItem("nitfit:wunit", v); } catch (_) {}
  if (cur != null) GV.eW = String(Math.round((v === "lb" ? cur * 2.2046226 : cur / 2.2046226) * 10) / 10);
  haptic(); entrySheet(ENTRY_D, ENTRY_K); };
ACT.weightSheet = el => entrySheet((el && el.dataset && el.dataset.d) || today(), "scale");
ACT.entrySave = () => {
  gpClose(); const d = ENTRY_D, raw = numIn(GV.eW), kg = raw == null ? null : (WUNIT === "lb" ? raw / 2.2046226 : raw), bf = null, inch = numIn(GV.eWa);
  if (ENTRY_K === "waist") {
    if (inch == null) return toast("Type your waist");
    if (inch < 20 || inch > 50) return toast("Waist should be in inches");
    addEvent("waist.logged", { inch: Math.round(inch * 4) / 4 }, d);
  } else {
    if (kg == null) return toast("Type your weight");
    if (kg < 35 || kg > 150) return toast("Weight should be in kg");
    if (bf != null && (bf < 3 || bf > 40)) return toast("Body fat should be a %");
    addEvent("weight.logged", bf == null ? { kg: Math.round(kg * 10) / 10 } : { kg: Math.round(kg * 10) / 10, bf: Math.round(bf * 10) / 10 }, d);
  }
  haptic(); closeSheet(); toast("Saved"); render(); if (PAGE) renderPage(true);
};
ACT.entryDel = el => { if (el.dataset.sure !== "1") { el.dataset.sure = "1"; el.classList.add("warn"); toast("Tap the bin again to delete"); return; } const d = ENTRY_D, x = ENTRY_K === "waist" ? S.waists[d] : S.weights[d]; if (x) addEvent("entity.deleted", { ref: x.id }); rebuild(); closeSheet(); toast("Deleted"); render(); if (PAGE) renderPage(true); };
ACT.saveW = () => saveWeight($("#wEdit").value);
ACT.waistSheet = el => entrySheet((el && el.dataset && el.dataset.d) || today(), "waist");
ACT.saveWa = () => saveWaist($("#waEdit").value);
const MEAS = [["armR", "Arm, relaxed"], ["armF", "Arm, flexed"], ["calf", "Calf"], ["neck", "Neck"], ["thigh", "Thigh"], ["chest", "Chest"]];
ACT.measureSheet = () => {
  const last = Object.values(S.measures).sort((a, b) => a.d < b.d ? 1 : -1)[0] || {};
  MEAS.forEach(([k]) => { GV["m:" + k] = ""; });
  openSheet("Measurements", "Inches, once a month", MEAS.map(([k, n]) => '<div class="kv" style="align-items:center"><span>' + n + "</span>" + gField("m:" + k, "", "in", n, "0.25", last[k] ? String(last[k]) : "in") + "</div>").join("") + '<button class="big" style="margin-top:14px" data-a="saveMeas">Save</button>', { name: "meas" });
};
ACT.saveMeas = () => { gpClose(); const p = {}; MEAS.forEach(([k]) => { const v = numIn(GV["m:" + k]); if (v != null) p[k] = v; }); if (!Object.keys(p).length) return toast("Type at least one"); addEvent("measure.logged", p); closeSheet(); toast("Saved"); render(); };

// ===== Progress tab: dash5.js (15.0) =====
// ===== Profile and Settings =====
function weekStreak() {
  const fin = sessionsSorted().filter(x => x.endTs && sessionSets(x.id).length).map(x => x.d); if (!fin.length) return 0;
  let w = weekSun(today()), n = 0; if (!fin.some(d => d >= w)) w = addDays(w, -7);
  while (fin.some(d => d >= w && d <= addDays(w, 6))) { n++; w = addDays(w, -7); }
  return n;
}
function vProfile() {
  const first = EV.length ? EV.reduce((a, e) => e.d < a ? e.d : a, EV[0].d) : today(), fin = sessionsSorted().filter(x => x.endTs && sessionSets(x.id).length);
  const sets = Object.values(S.sets).filter(x => !x.w).length, wl = weightList(), ws = Object.values(S.waists).sort((a, b) => a.d < b.d ? -1 : 1);
  let h = '<div class="d2 pf">' + head("Profile", "", '<button class="ib" data-a="settings" aria-label="Settings">' + '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><circle cx="5.5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="18.5" cy="12" r="1.9"/></svg>' + "</button>") + '</div><div class="body-pad">';
  h += '<div class="pfh"><button class="pfa" data-a="pickAvatar" aria-label="Change photo">' + (S.settings.avatar ? '<img src="' + S.settings.avatar + '" alt="">' : "N") + "<i>" + I.pencil + '</i></button><div class="pfn"><b>Nit</b><span>Training since ' + MONTHS_LONG[+first.slice(5, 7) - 1] + " " + first.slice(0, 4) + "</span></div></div>";
  h += '<div class="pfs"><div><b>' + fin.length + "</b><span>Workouts</span></div><div><b>" + sets + "</b><span>Sets</span></div><div><b>" + weekStreak() + "</b><span>Week streak</span></div></div>";
  const kg = wl.length ? wl[wl.length - 1].kg : null, kg0 = wl.length ? wl[0].kg : null, wa = ws.length ? +ws[ws.length - 1].inch : null;
  h += '<div class="d2sec"><h2>Body</h2></div><div class="d2grid">'
    + d2card("openPage", ' data-k="scale"', "Weight", wl.length ? "Since " + dShort(wl[0].d) : "No entries yet", d2num(kg == null ? "--" : kg.toFixed(1), kg == null ? "" : "kg"), kg == null ? "Log your morning weight" : (kg - kg0 === 0 ? "No change yet" : d2sign(kg - kg0) + " kg in total"))
    + d2card("openPage", ' data-c="bd" data-k="waist"', "Waist", ws.length ? "Latest entry" : "No entries yet", d2num(wa == null ? "--" : wa.toFixed(1), wa == null ? "" : "in"), ws.length ? dShort(ws[ws.length - 1].d) : "Measure each week") + "</div>";
  h += '<div class="d2sec"><h2>Personal records</h2></div>' + recordsHtml();
  h += '<div class="d2sec"><h2>Recent workouts</h2>' + (fin.length ? '<button class="d2see" data-a="history">See all</button>' : "") + "</div>";
  h += fin.length ? '<div class="pfl">' + fin.slice(-5).reverse().map(x => '<div class="pfr"><div class="m"><b>' + esc(x.name || "Workout") + "</b><span>" + dShort(x.d) + "</span></div><em>" + sessionSets(x.id).length + " sets</em></div>").join("") + "</div>"
    : '<div class="pfl"><div class="pfr"><div class="m"><span>Your finished workouts show up here.</span></div></div></div>';
  return h + "</div></div>";
}
ACT.settings = () => openPage({ kind: "settings" });
// profile photo: picked from the phone, cut to a square, made small, saved with the rest of your data
ACT.pickAvatar = () => { let f = $("#avIn"); if (!f) { f = document.createElement("input"); f.type = "file"; f.accept = "image/*"; f.id = "avIn"; f.hidden = true; document.body.appendChild(f); f.addEventListener("change", () => { const file = f.files[0]; f.value = ""; if (!file) return; const im = new Image(), u = URL.createObjectURL(file); im.onload = () => { const c = document.createElement("canvas"), N = 240, k = Math.min(im.width, im.height); c.width = c.height = N; c.getContext("2d").drawImage(im, (im.width - k) / 2, (im.height - k) / 2, k, k, 0, 0, N, N); URL.revokeObjectURL(u); addEvent("settings.upserted", { avatar: c.toDataURL("image/jpeg", 0.82) }); paintAvatar(); render(); haptic(); }; im.src = u; }); } f.click(); };
function paintAvatar() {
  const b = $("#tabs .tyou"); if (!b) return;
  b.innerHTML = '<span class="tbg"></span><span class="tic"><svg viewBox="0 0 24 24" aria-hidden="true"><defs><clipPath id="tuc"><circle cx="12" cy="12" r="8.4"/></clipPath></defs><circle cx="12" cy="12" r="9.3" fill="none" stroke="currentColor" stroke-width="1.8"/><g clip-path="url(#tuc)" fill="currentColor"><circle cx="12" cy="9.6" r="3.3"/><ellipse cx="12" cy="19.6" rx="6.4" ry="4.6"/></g></svg></span>';
  b.setAttribute("aria-label", "Profile");
}
function vSettings() {
  const st = syncStatus(), t = S.settings.theme || "dark";
  let h = nav("Settings") + "<div class='body-pad'>";
  h += "<h2>General</h2><div class='card'>" + optRow(I.scale, "Weight", weightList().length ? weightList().slice(-1)[0].kg.toFixed(1) + " kg" : "", "openPage", ' data-k="scale"', "chev")
    + optRow(I.tape, "Waist", "", "openPage", ' data-c="bd" data-k="waist"', "chev") + optRow(I.ruler, "Measurements", "", "measureSheet", "", "chev")
    + optRow(I.clock, "Daily Routine", "", "routine", "", "chev") + optRow(I.book, "Units", "Kilograms and inches", "units", "", "chev") + optRow(I.wand, "Demo data", DEMO ? "On. Fake weeks so you can see the screens" : "Off. Your real data only", "demoTog", "", DEMO ? "tick" : "") + "</div>";
  h += "<h2>Feature Settings</h2><div class='card'>" + optRow(I.dash, "Dashboard", "", "dashCustom", "", "chev") + optRow(I.dumb, "Workout", "", "wsettings", "", "chev")
    + optRow(I.hist, "Exercises", "", "openPage", ' data-k="exlist"', "chev") + "</div>";
  h += '<h2>Theme</h2><div class="themes">' + [["system", "System"], ["light", "Light"], ["dark", "Dark"]].map(([k, n]) => '<button class="th-c' + (t === k ? " on" : "") + '" data-a="theme" data-v="' + k + '"><div class="th-p ' + k + '"><b>Aa</b><span><i></i><i></i><i></i><i></i></span></div>' + n + "</button>").join("") + "</div>";
  h += "<h2>Data Management</h2><div class='card'>"
    + '<button class="opt" data-a="backup"><span class="oi">' + I.cloud + '</span><div class="m"><b>Backup</b><span>' + esc(st.t) + '</span></div><span class="dotc" style="background:var(--' + (st.c === "green" ? "green" : st.c === "amber" ? "gold" : "red") + ')"></span></button>'
    + optRow(I.file, "Save a backup file", "", "exportFile") + optRow(I.file, "Load a backup file", "", "importFile") + "</div>";
  h += '<h2>Project Notes</h2><div class="card">' + optRow(I.book, "Audit handover", "Project status and follow-up checks", "handover", "", "chev") + "</div>";
  h += '<p class="hint" style="text-align:center;margin-top:24px">' + EV.length + " entries saved</p>";
  return h + "</div>";
}
function handoverInline(s) { return esc(s).replace(/`([^`]+)`/g, "<code>$1</code>"); }
function handoverMarkup() {
  return HANDOVER_TEXT.trim().split(/\n\s*\n/).map(block => {
    const m = block.match(/^(#{1,3})\s+(.+)$/);
    if (m) { const tag = "h" + (m[1].length + 1); return "<" + tag + ">" + handoverInline(m[2]) + "</" + tag + ">"; }
    const lines = block.split(/\r?\n/);
    if (lines.every(x => /^- /.test(x))) return "<ul>" + lines.map(x => "<li>" + handoverInline(x.slice(2)) + "</li>").join("") + "</ul>";
    if (lines.every(x => /^\d+\. /.test(x))) return "<ol>" + lines.map(x => "<li>" + handoverInline(x.replace(/^\d+\. /, "")) + "</li>").join("") + "</ol>";
    return "<p>" + lines.map(handoverInline).join("<br>") + "</p>";
  }).join("");
}
function vHandover() { return nav("Audit Handover") + '<div class="body-pad"><article class="card handover-doc">' + handoverMarkup() + "</article></div>"; }
ACT.handover = () => openPage({ kind: "handover" });
ACT.units = () => openSheet("Units", "", '<div class="kv"><span>Weight</span><b>Kilograms</b></div><div class="kv"><span>Waist and measurements</span><b>Inches</b></div><div class="kv"><span>Height</span><b>Centimetres</b></div><p class="hint" style="margin-top:12px">Weights move in 2.5 kg steps.</p>');
ACT.theme = el => { addEvent("settings.upserted", { theme: el.dataset.v }); applyTheme(); haptic(); render(); };
ACT.toggleRest = () => { addEvent("settings.upserted", { restOn: S.settings.restOn === false }); render(); };
ACT.routine = () => { const dt = new Date(), now = dt.getHours() * 60 + dt.getMinutes(); openSheet("Daily Routine", "Your day", ROUTINE.map(r => { const mm = +r.t.slice(0, 2) * 60 + +r.t.slice(3); return '<div class="kv"><span style="' + (mm <= now ? "" : "color:var(--text)") + '">' + r.t + '</span><b style="text-align:right;font-weight:' + (mm <= now ? 400 : 500) + '">' + esc(r.n) + "</b></div>"; }).join("")); };
ACT.backup = () => {
  const st = syncStatus();
  let h = '<div class="kv"><span>Status</span><b>' + esc(st.t) + '</b></div><div class="kv"><span>Private repo</span><b>' + esc(repoName()) + "</b></div>";
  if (KV.token) h += '<button class="big" style="margin-top:14px" data-a="syncNow">Back up now</button><button class="big soft" style="margin-top:10px" data-a="newKey">Change key</button>';
  else h += keySteps();
  openSheet("Backup", "Saves to GitHub automatically", h, { name: "backup" });
};
function keySteps() {
  return '<ol class="ol" style="margin-top:12px"><li>Open <a href="https://github.com/settings/personal-access-tokens/new" target="_blank">github.com/settings/personal-access-tokens/new</a></li><li>Name: <b>NitFit backup</b>. Expiration: <b>No expiration</b>.</li><li>Repository access: <b>Only select repositories</b>, then <b>nitfit-data</b>.</li><li>Permissions: <b>Contents</b>, set to <b>Read and write</b>. Tap <b>Generate token</b> and copy it.</li></ol>'
    + '<input class="field" id="keyIn" placeholder="Paste the key here" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="big" style="margin-top:10px" data-a="connect">Connect</button><p class="hint" id="keyErr"></p>';
}
ACT.newKey = () => openSheet("Change key", "", keySteps());
ACT.connect = async el => { const err = $("#keyErr"); el.textContent = "Connecting..."; err.textContent = ""; try { await connectKey($("#keyIn").value); toast("Backed up"); closeSheet(); render(); } catch (e) { err.textContent = e.message; err.classList.add("err"); el.textContent = "Connect"; } };
ACT.syncNow = async () => { toast("Backing up..."); const ok = await syncNow(true); toast(ok ? "Backed up" : (KV.syncErr || "Could not back up")); if (SHEET === "backup") ACT.backup(); };
function syncPaint() {}
ACT.exportFile = () => { const blob = new Blob([JSON.stringify(buildExport())], { type: "application/json" }), a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "nitfit-" + today() + ".json"; document.body.appendChild(a); a.click(); a.remove(); };
ACT.importFile = () => $("#importIn").click();

// ----- charts -----
function lineChart(pts) {
  const W = 340, H = 140, pl = 4, pr = 34, pt = 8, pb = 20;
  let vs = pts.map(p => p.v).concat(pts.filter(p => p.raw != null).map(p => p.raw)), lo = Math.min(...vs), hi = Math.max(...vs);
  if (hi - lo < 1) { lo -= 0.5; hi += 0.5; } const pad = (hi - lo) * 0.12; lo -= pad; hi += pad;
  const t0 = dayNum(pts[0].d), t1 = Math.max(t0 + 1, dayNum(pts[pts.length - 1].d));
  const X = d => pl + (dayNum(d) - t0) / (t1 - t0) * (W - pl - pr), Y = v => pt + (1 - (v - lo) / (hi - lo)) * (H - pt - pb);
  const P = pts.map(p => [X(p.d), Y(p.v)]);
  let d = "M" + P[0][0].toFixed(1) + " " + P[0][1].toFixed(1);
  for (let i = 1; i < P.length; i++) { const a = P[i - 2] || P[i - 1], b = P[i - 1], c = P[i], e = P[i + 1] || c; d += " C" + (b[0] + (c[0] - a[0]) / 6).toFixed(1) + " " + (b[1] + (c[1] - a[1]) / 6).toFixed(1) + " " + (c[0] - (e[0] - b[0]) / 6).toFixed(1) + " " + (c[1] - (e[1] - b[1]) / 6).toFixed(1) + " " + c[0].toFixed(1) + " " + c[1].toFixed(1); }
  let s = '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none">';
  [hi - pad, lo + pad].forEach(v => { s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="var(--line)" stroke-dasharray="2 4"/><text x="' + (W - pr + 6) + '" y="' + (Y(v) + 4).toFixed(1) + '">' + Math.round(v * 10) / 10 + "</text>"; });
  pts.forEach(p => { if (p.raw != null) s += '<circle cx="' + X(p.d).toFixed(1) + '" cy="' + Y(p.raw).toFixed(1) + '" r="2" fill="var(--text3)"/>'; });
  s += '<path d="' + d + '" fill="none" stroke="var(--blue)" stroke-width="2.4" stroke-linecap="round" vector-effect="non-scaling-stroke"/>';
  s += '<text x="' + pl + '" y="' + (H - 3) + '">' + niceDate(pts[0].d) + '</text><text x="' + (W - pr) + '" y="' + (H - 3) + '" text-anchor="end">' + niceDate(pts[pts.length - 1].d) + "</text>";
  return s + "</svg>";
}

// ----- tabs and taps -----
ACT.tab = el => { const t = el.dataset.tab; SCROLL[TAB] = $("#main").scrollTop; if (t === TAB) { $("#main").scrollTo({ top: 0, behavior: "smooth" }); return; }
  const bs = tabBtns(), from = bs.findIndex(b => b.classList.contains("on")), to = bs.indexOf(el), cen = b => b.offsetLeft + b.offsetWidth / 2;
  TAB = t; if (!el._glass) haptic(); $$("#tabs [data-tab]").forEach(b => b.classList.toggle("on", b.dataset.tab === TAB));
  const fade = () => { render(); const m = $("#main"); if (m.animate) m.animate([{ opacity: .55 }, { opacity: 1 }], { duration: 160, easing: "ease-out" }); rfLater(350); };
  if (el._glass) { fade(); return; }
  if (to >= 0 && lgOk()) { LG.run = true; LG.rid = (LG.rid || 0) + 1; lgMsg({ t: "fly", from: from >= 0 ? from : to, to, id: LG.rid }); fade(); return; }
  tabsPill(); requestAnimationFrame(() => setTimeout(fade, 0)); };
document.addEventListener("click", e => { const el = e.target.closest("[data-a]"); if (!el) return; const f = ACT[el.dataset.a]; if (f) { e.preventDefault(); f(el, e); } });
// 14.6: the app code now loads after the page itself, so this may run after DOMContentLoaded
(fn => document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", fn) : fn())(() => {
  $("#importIn").addEventListener("change", async e => { const f = e.target.files[0]; if (!f) return; try { const n = await importExport(JSON.parse(await f.text())); toast(n + " entries loaded"); render(); } catch (er) { toast(er.message || "Could not read that file"); } e.target.value = ""; });
});


// ===== app keypad (no iPhone keyboard while logging) =====
// one layout for every keypad:  1 2 3 [hide] / 4 5 6 [delete] / 7 8 9 [extra] / [corner] 0 0 [go]
function padGrid(act, hideAct, extra, corner, go, note) {
  const k = v => '<button class="kk" data-a="' + act + '" data-v="' + v + '">' + v + "</button>";
  const hide = '<button class="ks" data-a="' + hideAct + '" aria-label="Hide keypad"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="4" width="18" height="11" rx="2"/><path d="M7 8h.01M11 8h.01M15 8h.01M7 11h10M9 19l3 2 3-2"/></svg></button>';
  const del = '<button class="kk del" data-a="' + act + '" data-v="del" aria-label="Delete"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20.4 4.6h-9.1c-.56 0-1.09.23-1.46.64L4.2 11.03a1.42 1.42 0 0 0 0 1.94l5.64 5.79c.37.41.9.64 1.46.64h9.1c1.05 0 1.9-.85 1.9-1.9V6.5c0-1.05-.85-1.9-1.9-1.9z"/><path d="M12.7 9.7l5.1 4.6M17.8 9.7l-5.1 4.6"/></svg></button>';
  return '<div class="kp-grid">' + k(1) + k(2) + k(3) + hide + k(4) + k(5) + k(6) + (note || '<span class="ks dim"></span>') + k(7) + k(8) + k(9) + extra + corner + k(0) + del + go + "</div>";
}

let KP = null;
function cellBtn(i, k, f, val, ph) {
  const has = val != null && val !== "", on = KP && KP.i === i && KP.k === k && (KP.f === f || (f === "reps" && (KP.f === "p" || KP.f === "rir")));
  return '<button class="cellb' + (has ? "" : " ph") + (on ? " act" : "") + '" data-a="kpOpen" data-i="' + i + '" data-k="' + k + '" data-f="' + f + '">' + (has ? esc(String(val)) : esc(ph || "")) + "</button>";
}
const kpKey = () => activeSession().id + ":" + KP.i + ":" + KP.k;
function kpCtx() { const s = activeSession(), R = rowsFor(s, KP.i); return { s, R, ex: R.ex, it: s.items[KP.i], st: R.logged[KP.k], r: R.rows[KP.k] }; }
function kpOpen(i, k, f) {
  if (KP) kpCommit();
  const s = activeSession(); if (!s) return;
  KP = { i, k, f: f === "kg" && (getEx(s.items[i].ex) || {}).eq === "bw" ? "reps" : f, buf: "", typed: false };
  document.body.classList.add("kpon"); renderPage(true); paintKp(); kpReveal();
}
ACT.kpOpen = el => { haptic(); kpOpen(+el.dataset.i, +el.dataset.k, el.dataset.f); };
function kpReveal() {
  requestAnimationFrame(() => setTimeout(() => {
    if (!KP) return; const row = $('.tr[data-i="' + KP.i + '"][data-k="' + KP.k + '"]'), pg = $("#page"), kp = $("#kp"), top = $(".lg-top"); if (!row) return;
    const rb = row.getBoundingClientRect(), limit = window.innerHeight - kp.offsetHeight - 12, head = top ? top.getBoundingClientRect().bottom + 8 : 0;
    if (rb.bottom > limit) pg.scrollTo({ top: pg.scrollTop + rb.bottom - limit, behavior: "smooth" }); else if (rb.top < head) pg.scrollTo({ top: pg.scrollTop - (head - rb.top), behavior: "smooth" });
  }, 60));
}
function kpCommit() {
  if (!KP || !KP.typed || KP.f === "rir") return;
  const c = kpCtx(), v = KP.buf;
  if (c.st) { const n = numIn(v); if (n == null) return; addEvent("set.edited", KP.f === "kg" ? { ref: c.st.id, kg: n } : KP.f === "reps" ? { ref: c.st.id, reps: Math.round(n) } : { ref: c.st.id, p: Math.round(n) }); return; }
  const D = (DRAFT[kpKey()] = DRAFT[kpKey()] || {}); D[KP.f] = v; if (KP.f === "kg") D.prop = false;
  if (KP.f === "kg" && setOn("propagate") && v !== "") for (let k2 = KP.k + 1; k2 < c.it.n; k2++) { if (c.R.logged[k2]) continue; const D2 = (DRAFT[activeSession().id + ":" + KP.i + ":" + k2] = DRAFT[activeSession().id + ":" + KP.i + ":" + k2] || {}); if (!D2.kg || D2.prop) { D2.kg = v; D2.prop = true; } }
}
function kpClose(silent) { if (!KP) return; if (!silent) kpCommit(); KP = null; document.body.classList.remove("kpon"); $("#kp").classList.remove("on"); if (!silent) renderPage(true); }
ACT.kpHide = () => { haptic(); kpClose(); };
function kpCur() {
  const c = kpCtx(), D = DRAFT[kpKey()] || {};
  if (KP.typed) return KP.buf;
  if (KP.f === "kg") return c.st ? fmtKg(c.st.kg) : (D.kg != null && D.kg !== "" ? D.kg : (c.r.kg != null ? fmtKg(c.r.kg) : ""));
  if (KP.f === "p") return c.st ? String(c.st.p || 0) : String(D.p || 0);
  return c.st ? String(c.st.reps) : (D.reps != null && D.reps !== "" ? D.reps : String(c.r.reps != null ? c.r.reps : c.r.lo));
}
function kpShow() {
  const cell = $('.tr[data-i="' + KP.i + '"][data-k="' + KP.k + '"] .cellb[data-f="' + (KP.f === "kg" ? "kg" : "reps") + '"]'); if (!cell) return;
  const c = kpCtx(), D = DRAFT[kpKey()] || {};
  if (!KP.typed && KP.f !== "p") { cell.textContent = kpCur(); cell.classList.add("ph", "act"); return; }
  if (KP.f === "kg") { cell.textContent = KP.buf; cell.classList.toggle("ph", false); }
  else { const full = KP.f === "reps" ? (KP.typed ? KP.buf : "") : (c.st ? c.st.reps : (D.reps || (c.r.reps != null ? c.r.reps : c.r.lo))), pp = KP.f === "p" ? (KP.typed ? KP.buf : "") : (c.st ? c.st.p : D.p); cell.innerHTML = esc(String(full)) + (KP.f === "p" || +pp ? '<em class="pp">+' + esc(String(pp || "")) + "</em>" : ""); cell.classList.remove("ph"); }
  cell.classList.add("act");
}
function paintKp() {
  const el = $("#kp"); if (!KP) { el.classList.remove("on"); return; }
  const c = kpCtx(), rirOn = setOn("rirTrack"), pk = kpKey(), rirCur = c.st ? c.st.rir : (PENDRIR[pk] !== undefined ? PENDRIR[pk] : c.r.rir), isKg = KP.f === "kg";
  let top = "";
  if (isKg) {
    const v = numIn(kpCur());
    top = '<div class="kp-info">' + (c.ex.eq === "bb" && v ? (v >= 20 ? fmtKg((v - 20) / 2) + " kg each side + 20 kg bar" : "Lighter than the 20 kg bar") : c.ex.eq === "db" && v ? fmtKg(v) + " kg in each hand" : "Weights move in 2.5 kg steps") + "</div>";
  } else if (rirOn) top = '<div class="kp-rir">' + [0, 1, 2, 3, 4, 5, 6, 7].map(v => '<button class="rir r' + Math.min(6, v) + (v === 7 ? " rplus" : "") + (rirCur === v ? " sel" : "") + '" data-a="kpRir" data-v="' + v + '">' + (v === 7 ? "+" : v === 0 ? "F" : v) + "</button>").join("") + "</div>";
  const extra = isKg ? '<div class="ks pm"><button data-a="kpStep" data-v="-1">−</button><button data-a="kpStep" data-v="1">+</button></div>' : '<div class="ks pm fp"><button class="' + (KP.f !== "p" ? "on" : "") + '" data-a="kpMode" data-v="reps">F</button><button class="' + (KP.f === "p" ? "on" : "") + '" data-a="kpMode" data-v="p">P</button></div>';
  const corner = isKg ? '<button class="kk" data-a="kpKey" data-v=".">.</button>' : '<span class="kk"></span>';
  const note = '<button class="ks" data-a="kpNote" aria-label="Add a note"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M8 15.5l1-3 6-6 2 2-6 6z"/></svg></button>';
  const go = '<button class="ks go" data-a="kpGo" aria-label="' + (isKg ? "Next" : "Log set") + '">' + (isKg ? I.next : I.tick) + "</button>";
  el.innerHTML = '<div class="kp-top">' + top + "</div>" + padGrid("kpKey", "kpHide", extra, corner, go, note);
  el.classList.add("on"); kpShow();
}
ACT.kpNote = () => {
  if (!KP) return; kpCommit(); const c = kpCtx(), key = kpKey(), cur = c.st ? (c.st.note || "") : ((DRAFT[key] || {}).note || "");
  NOTEK = { key, ref: c.st ? c.st.id : null, i: KP.i, k: KP.k };
  openSheet("Note", c.ex.n + " · Set " + (KP.k + 1), '<textarea class="field note" id="noteIn" rows="4" placeholder="How did it feel? Grip, pain, machine number...">' + esc(cur) + '</textarea><button class="big" style="margin-top:12px" data-a="noteSave">Save note</button>', { name: "note" });
};
let NOTEK = null;
ACT.noteSave = () => {
  const v = ($("#noteIn").value || "").trim(); if (!NOTEK) return;
  if (NOTEK.ref) addEvent("set.note", { ref: NOTEK.ref, note: v }); else (DRAFT[NOTEK.key] = DRAFT[NOTEK.key] || {}).note = v;
  NOTEK = null; $("#noteIn").blur(); closeSheet(); toast(v ? "Note saved" : "Note removed"); renderPage(true); if (KP) paintKp();
};
ACT.kpKey = el => {
  if (!KP) return; const v = el.dataset.v; haptic();
  if (KP.f === "rir") { if (v === "del" || v === ".") return; return ACT.kpRir({ dataset: { v: String(Math.min(6, +v)) } }); }
  // a digit replaces the planned number; delete takes off only the last digit of what is shown
  if (!KP.typed) { KP.buf = v === "del" ? String(kpCur() || "") : ""; KP.typed = true; }
  if (v === "del") KP.buf = KP.buf.slice(0, -1);
  else if (v === ".") { if (KP.f === "kg" && !KP.buf.includes(".")) KP.buf = (KP.buf || "0") + "."; }
  else if (KP.buf.replace(".", "").length < 5) KP.buf = KP.buf === "0" ? v : KP.buf + v;
  kpShow(); if (KP.f === "kg") paintKp();
};
ACT.kpStep = el => {
  const c = kpCtx(), cur = numIn(kpCur()) || 0, step = KP.f === "kg" ? (c.ex.step || 2.5) : 1;
  KP.buf = String(Math.max(0, Math.round((cur + step * +el.dataset.v) * 100) / 100)); KP.typed = true; haptic(); kpShow(); paintKp();
};
ACT.kpMode = el => {
  kpCommit(); const v = el.dataset.v;
  KP = { i: KP.i, k: KP.k, f: KP.f === v && v === "rir" ? "reps" : v, buf: "", typed: false };
  if (KP.f === "p") toast("Now typing partial reps"); else if (KP.f === "rir") toast("Type reps in reserve, 0 to 6"); haptic(); paintKp();
};
ACT.kpRir = el => {
  const c = kpCtx(), cur = c.st ? c.st.rir : (PENDRIR[kpKey()] !== undefined ? PENDRIR[kpKey()] : c.r.rir); let v = +el.dataset.v; if (v === cur) v = null;
  if (c.st) addEvent("set.rir", { ref: c.st.id, rir: v }); else PENDRIR[kpKey()] = v;
  haptic(); const keep = { i: KP.i, k: KP.k, f: KP.f === "rir" ? "reps" : KP.f }; kpCommit(); KP = Object.assign(keep, { typed: false, buf: "" }); renderPage(true); paintKp();
};
ACT.kpGo = () => {
  if (!KP) return; const c = kpCtx();
  if (KP.f === "kg") { kpCommit(); KP = { i: KP.i, k: KP.k, f: "reps", buf: "", typed: false }; renderPage(true); paintKp(); kpReveal(); return; }
  kpCommit();
  if (c.st) { kpClose(true); renderPage(true); return; }
  const btn = $('.tr[data-i="' + KP.i + '"][data-k="' + KP.k + '"] [data-a="tick"]'); const i = KP.i, k = KP.k;
  kpClose(true); ACT.tick(btn || { dataset: { i: String(i), k: String(k) }, closest: () => null });
};

// ===== the same keypad for any other number box =====
const GV = {}; let GP = null;
function gField(k, val, unit, label, step, ph) { return '<button class="gfield fin" data-a="gpOpen" data-k="' + k + '" data-unit="' + (unit || "") + '" data-label="' + esc(label || "") + '" data-step="' + (step || "1") + '"' + (ph ? ' data-ph="' + esc(ph) + '"' : "") + '><span class="gv' + (val ? "" : " ph") + '">' + esc(val || ph || "") + '</span><span class="gu">' + (unit || "") + "</span></button>"; }
function gpEl() { return $('[data-a="gpOpen"][data-k="' + GP.k + '"]'); }
function gpShow() {
  const el = gpEl(); if (!el) return; const v = GP.typed ? GP.buf : (GV[GP.k] != null ? GV[GP.k] : "");
  const t = $(".gv", el) || el; t.textContent = v || (GP.typed ? "" : (el.dataset.ph || (el.classList.contains("wbox") ? "kg" : ""))); t.classList.toggle("ph", !v);
  $$(".gfield.act").forEach(x => x.classList.remove("act")); el.classList.add("act");
}
ACT.gpOpen = el => {
  if (KP) kpClose(); if (GP) gpCommit();
  const k = el.dataset.k; if (k.startsWith("t:")) { const [, rk, f] = k.split(":"); GV[k] = String(TED.rows[+rk][f]); }
  GP = { k, int: el.dataset.int === "1", step: +(el.dataset.step || 1), label: el.dataset.label || "", unit: el.dataset.unit || "", buf: "", typed: false };
  document.body.classList.add("gpon"); haptic(); paintGp(); el.scrollIntoView({ block: "center", behavior: "smooth" });
};
function gpCommit() {
  if (!GP || !GP.typed) return; GV[GP.k] = GP.buf;
  if (GP.k.startsWith("t:") && TED) { const [, rk, f] = GP.k.split(":"); TED.rows[+rk][f] = Math.max(0, Math.round(numIn(GP.buf) || 0)); }
}
function gpClose() { if (!GP) return; gpCommit(); const k = GP.k; GP = null; document.body.classList.remove("gpon"); const kp = $("#kp"); kp.classList.remove("on", "gp"); $$(".gfield.act").forEach(x => x.classList.remove("act")); if (k.startsWith("t:") && TED && SHEET === "targets") paintTargets(); }
function paintGp() {
  const el = $("#kp"), L = { 2: "ABC", 3: "DEF", 4: "GHI", 5: "JKL", 6: "MNO", 7: "PQRS", 8: "TUV", 9: "WXYZ" };
  const k = v => '<button class="ik" data-a="gpKey" data-v="' + v + '"><b>' + v + "</b>" + (L[v] ? "<i>" + L[v] + "</i>" : "") + "</button>";
  el.innerHTML = '<div class="ipad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(k).join("") + (GP.int ? '<span class="ik blank"></span>' : '<button class="ik blank" data-a="gpKey" data-v=".">.</button>') + k(0)
    + '<button class="ik blank" data-a="gpKey" data-v="del" aria-label="Delete"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20.4 4.6h-9.1c-.56 0-1.09.23-1.46.64L4.2 11.03a1.42 1.42 0 0 0 0 1.94l5.64 5.79c.37.41.9.64 1.46.64h9.1c1.05 0 1.9-.85 1.9-1.9V6.5c0-1.05-.85-1.9-1.9-1.9z"/><path d="M12.7 9.7l5.1 4.6M17.8 9.7l-5.1 4.6"/></svg></button></div>';
  el.classList.add("on", "gp"); gpShow();
  requestAnimationFrame(() => document.body.style.setProperty("--kph", el.offsetHeight + "px"));
}
ACT.gpKey = el => {
  if (!GP) return; const v = el.dataset.v; haptic();
  if (!GP.typed) { GP.buf = v === "del" ? String(GV[GP.k] || "") : ""; GP.typed = true; }
  if (v === "del") GP.buf = GP.buf.slice(0, -1);
  else if (v === ".") { if (!GP.int && !GP.buf.includes(".")) GP.buf = (GP.buf || "0") + "."; }
  else if (GP.buf.replace(".", "").length < 5) GP.buf = GP.buf === "0" ? v : GP.buf + v;
  gpShow();
};
ACT.gpStep = el => { const cur = numIn(GP.typed ? GP.buf : GV[GP.k]) || (GP.k === "wIn" ? (weightList().slice(-1)[0] || { kg: 60 }).kg : 0); GP.buf = String(Math.max(0, Math.round((cur + GP.step * +el.dataset.v) * 100) / 100)); GP.typed = true; haptic(); gpShow(); };
ACT.gpDone = () => { const k = GP && GP.k; gpCommit(); const v = GV[k]; gpClose(); if (k === "wIn" && v) saveWeight(v); };

document.addEventListener("pointerdown", e => { if (GP && !e.target.closest("#kp") && !e.target.closest(".gfield") && !e.target.closest("[data-a=\"entrySave\"],[data-a=\"tSave\"],[data-a=\"saveMeas\"]")) gpClose(); }, true);
// ===== pause, mini player, dialog =====
const pauseKey = s => "nitfit:pause:" + s.id;
function pauseOf(s) { try { return JSON.parse(localStorage.getItem(pauseKey(s)) || "null") || { at: null, total: 0 }; } catch (_) { return { at: null, total: 0 }; } }
function elapsed(s) { const P = pauseOf(s); return (P.at || Date.now()) - Date.parse(s.startTs) - (P.total || 0); }
ACT.pauseToggle = () => {
  const s = activeSession(); if (!s) return; const P = pauseOf(s);
  if (P.at) { P.total = (P.total || 0) + Date.now() - P.at; P.at = null; toast("Workout resumed"); } else { P.at = Date.now(); toast("Workout paused"); }
  try { localStorage.setItem(pauseKey(s), JSON.stringify(P)); } catch (_) {}
  closeSheet(); haptic(); if (PAGE) renderPage(true); else paintMini();
};
function paintMini() {
  const m = $("#mini"), s = activeSession(), show = !!(s && !PAGE && (isStandalone() || /dev/.test(location.search)));
  m.hidden = !show; document.body.classList.toggle("hasmini", show);
  if (!show) return;
  const ci = pickLogi(s), P = pauseOf(s), th = [];
  [ci, ci + 1].forEach(i => { if (i >= 0 && i < s.items.length) th.push('<span class="thumb">' + tallThumb(s.items[i].ex) + "</span>"); });
  m.innerHTML = '<button class="mm" data-a="resume"><span class="clock" id="mclock">' + fmtClock(elapsed(s)) + '</span><span class="mth">' + th.join("") + "</span></button>"
    + '<button class="mb" data-a="pauseToggle" aria-label="' + (P.at ? "Resume" : "Pause") + '">' + (P.at ? I.play : I.pause) + '</button><button class="mb" data-a="finish" aria-label="Finish">' + I.stop + "</button>";
}
function openDialog(title, html) { $("#dlg h3").textContent = title; $("#dlg .db").innerHTML = html; $("#dlg").classList.add("on"); }
function closeDialog() { $("#dlg").classList.remove("on"); }
ACT.closeDialog = closeDialog;

// ===== workout settings =====
const WSET = [["General"],
  ["restOn", "Rest Timer", "Counts down after every set", "watch", true],
  ["smart", "Smart Progression", "Changes the next sets when one was too easy or too hard", "wand", true],
  ["warmAuto", "Warm-Up", "Show warm-up sets on every exercise", "fire", false],
  ["propagate", "Propagate Changes", "A weight you type fills the sets below it", "ss", true],
  ["rirTrack", "RIR Tracking", "Fill reps in reserve from your plan", "target", true],
  ["ssScroll", "Superset Auto-Scroll", "Jump between superset exercises after each set", "swap", true],
  ["autoNext", "Exercise Auto-Next", "Move on when every set of an exercise is done", "next", true],
  ["Display"],
  ["keepAlive", "Keep Alive", "Keep the screen on during a workout", "sun", true],
  ["showClock", "Workout Timer", "Show the time since you started", "clock", true]];
function vWset() {
  let h = nav("Workout") + '<div class="body-pad">', open = false;
  WSET.forEach(r => {
    if (r.length === 1) { if (open) h += "</div>"; h += "<h2>" + r[0] + '</h2><div class="card">'; open = true; return; }
    const on = setOn(r[0], r[4]);
    h += '<button class="opt" data-a="setTog" data-k="' + r[0] + '" data-def="' + (r[4] ? 1 : 0) + '"><span class="oi">' + I[r[3]] + '</span><div class="m"><b>' + r[1] + "</b><span>" + r[2] + '</span></div><span class="sw' + (on ? " on" : "") + '"><i></i></span></button>';
  });
  if (open) h += "</div>";
  h += '<h2>Rest chime</h2><div class="card" style="padding:14px 16px"><div class="tg" style="margin:0">' + [["0", "Off"], ["0.35", "Soft"], ["0.6", "Normal"], ["1", "Loud"]].map(([v, n]) => '<button class="' + (Math.abs((S.settings.vol == null ? 0.6 : S.settings.vol) - +v) < 0.01 ? "on" : "") + '" data-a="setVol" data-v="' + v + '">' + n + "</button>").join("") + "</div></div>";
  return h + "</div>";
}
ACT.wsettings = () => openPage({ kind: "wset" });
ACT.setTog = el => { const k = el.dataset.k, cur = setOn(k, el.dataset.def === "1"); addEvent("settings.upserted", { [k]: !cur }); haptic(); if (k === "keepAlive" && cur) wakeOff(); renderPage(true); };
ACT.setVol = el => { addEvent("settings.upserted", { vol: +el.dataset.v }); if (+el.dataset.v) beep(); renderPage(true); };

// ===== charts and metric pages =====
const RANGES = [["1W", 7], ["1M", 30], ["3M", 91], ["6M", 182], ["1Y", 365], ["All", 0]];
function rangeOf(key, firstD, def) {
  const r = RNG[key] || def || "1M", days = (RANGES.find(x => x[0] === r) || [0, 30])[1], to = today();
  let from = days ? addDays(to, -(days - 1)) : (firstD && firstD < to ? firstD : addDays(to, -29));
  return { from, to, r };
}
function rangeRow(key, def, avg) {
  const cur = RNG[key] || def || "1M";
  return '<div class="rngw"><div class="rng">' + RANGES.map(([n]) => '<button class="' + (n === cur ? "on" : "") + '" data-a="rng" data-k="' + key + '" data-v="' + n + '">' + n + "</button>").join("") + "</div>"
    + (avg ? '<button class="avg" data-a="avg" data-k="' + key + '">' + (AVG[key] || "D") + " " + I.down + "</button>" : "") + "</div>";
}
ACT.rng = el => { RNG[el.dataset.k] = el.dataset.v; haptic(); renderPage(true); };
ACT.avg = el => { const k = el.dataset.k; openSheet("Chart Averaging", "", [["D", "Daily"], ["W", "Weekly"], ["M", "Monthly"]].map(([v, n]) => '<button class="opt" data-a="avgSet" data-k="' + k + '" data-v="' + v + '"><div class="m"><b>' + v + " - " + n + '</b></div><span class="radio' + ((AVG[k] || "D") === v ? " on" : "") + '"></span></button>').join("")); };
ACT.avgSet = el => { AVG[el.dataset.k] = el.dataset.v; closeSheet(); renderPage(true); };
ACT.ptab = el => { PTAB[el.dataset.k] = el.dataset.v; haptic(); renderPage(true); };
const ptabs = (key, list) => '<div class="ptabs">' + list.map(t => '<button class="' + ((PTAB[key] || list[0]) === t ? "on" : "") + '" data-a="ptab" data-k="' + key + '" data-v="' + t + '">' + t + "</button>").join("") + "</div>";
function fmtRange(a, b) {
  const da = +a.slice(8), db = +b.slice(8), ma = MONTHS_LONG[+a.slice(5, 7) - 1].slice(0, 3), mb = MONTHS_LONG[+b.slice(5, 7) - 1].slice(0, 3);
  if (a.slice(0, 4) !== b.slice(0, 4)) return da + " " + ma + " " + a.slice(0, 4) + " - " + db + " " + mb + " " + b.slice(0, 4);
  if (ma !== mb) return da + " " + ma + " - " + db + " " + mb + " " + b.slice(0, 4);
  return (da === db ? "" : da + " - ") + db + " " + mb + " " + b.slice(0, 4);
}
const statHead = (a, b, sub) => '<div class="stath"><div><span>' + a[0] + "</span><b>" + a[1] + "<small>" + a[2] + "</small></b></div><div><span>" + b[0] + "</span><b>" + b[1] + "<small>" + b[2] + "</small></b></div></div>" + (sub ? '<div class="sub stdate">' + sub + "</div>" : "");
function buckets(from, to, mode) {
  const out = [];
  if (mode === "M") { let y = +from.slice(0, 4), m = +from.slice(5, 7); while (true) { const s0 = y + "-" + pad2(m) + "-01"; if (s0 > to) break; const nx = m === 12 ? (y + 1) + "-01-01" : y + "-" + pad2(m + 1) + "-01"; out.push({ s: s0 < from ? from : s0, e: addDays(nx, -1), l: MONTHS_LONG[m - 1].slice(0, 3) }); m++; if (m > 12) { m = 1; y++; } } return out; }
  if (mode === "W") { let x = weekSun(from); while (x <= to) { out.push({ s: x, e: addDays(x, 6), l: dShort(x) }); x = addDays(x, 7); } return out; }
  const n = daysBetween(from, to) + 1; for (let i = 0; i < n; i++) { const x = addDays(from, i); out.push({ s: x, e: x, l: n <= 7 ? DAY2[dow(x)] : dShort(x) }); } return out;
}
function niceMax(v) { if (v <= 0) return 10; const p = Math.pow(10, Math.floor(Math.log10(v))), f = v / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; }
function barChart(vals, labels, color, opt) {
  opt = opt || {}; const series = Array.isArray(vals[0]) ? vals : [vals], colors = Array.isArray(color) ? color : [color];
  const tot = series[0].map((_, i) => series.reduce((a, sv) => a + (sv[i] || 0), 0));
  const W = 340, H = 200, pr = 30, pb = 24, n = Math.max(1, tot.length), mx = niceMax(Math.max(0, ...tot)), cw = (W - pr) / n, bw = Math.max(2, Math.min(18, cw * 0.62));
  let s = '<svg viewBox="0 0 ' + W + " " + H + '">';
  [0, 0.5, 1].forEach(f => { const y = (H - pb) - f * (H - pb - 8); s += '<line x1="0" x2="' + (W - pr) + '" y1="' + y + '" y2="' + y + '" stroke="var(--line)" stroke-dasharray="' + (f ? "3 4" : "0") + '"/><text x="' + (W - 4) + '" y="' + (y + 4) + '" text-anchor="end">' + Math.round(mx * f * 10) / 10 + "</text>"; });
  for (let i = 0; i < n; i++) { let base = H - pb; series.forEach((sv, j) => { const v = sv[i] || 0; if (!v) return; const h = v / mx * (H - pb - 8); base -= h; s += '<rect x="' + (i * cw + (cw - bw) / 2).toFixed(1) + '" y="' + base.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="2" fill="' + colors[j % colors.length] + '"/>'; }); }
  const every = Math.ceil(n / 6); labels.forEach((l, i) => { if (i % every) return; s += '<text x="' + (i * cw + cw / 2).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle">' + esc(l) + "</text>"; });
  return s + "</svg>";
}
function emptyLine(from, to) { const b = buckets(from, to, daysBetween(from, to) > 60 ? "M" : "D"); return barChart(b.map(() => 0), b.map(x => x.l), "var(--blue)"); }
const legend = items => '<div class="lgd">' + items.map(([n, c, k]) => '<span><i class="' + (k || "bar") + '" style="--c:' + c + '"></i>' + n + "</span>").join("") + "</div>";
const TUT = {}, TUTS = {
  wtrend: [["What is Weight Trend?", "Your scale number jumps around every day. The trend is the real direction hiding under all that noise."],
    ["How does it work?", "Each weigh-in is blended with your recent ones, so one salty dinner or a glass of water can't fool you."],
    ["How to use it", "Weigh in every morning, the same way. Judge your progress by the trend line and the weekly change, not by today's number."]],
  workouts: [["Sets and volume", "Sets counts every hard set you finish. Volume is weight times reps, added up."],
    ["What to look for", "A slow rise over the weeks means you are doing more work. A sudden drop usually means missed sessions or poor sleep."]] };
function tutorial(id) {
  try { if (localStorage.getItem("nitfit:tut:" + id)) return ""; } catch (_) {}
  const st = TUTS[id], i = TUT[id] || 0, [t, p] = st[i];
  return '<div class="tutc"><b>' + (i ? I.wand : I.info) + esc(t) + "</b><p>" + esc(p) + '</p><div class="tb"><button class="dis" data-a="tutDis" data-id="' + id + '">Dismiss Tutorial</button><span></span>'
    + (i ? '<button class="pv" data-a="tutGo" data-id="' + id + '" data-v="-1">Previous</button>' : "") + (i < st.length - 1 ? '<button class="pv" data-a="tutGo" data-id="' + id + '" data-v="1">Next</button>' : '<button class="pv" data-a="tutDis" data-id="' + id + '">Done</button>') + "</div></div>";
}
ACT.tutGo = el => { TUT[el.dataset.id] = (TUT[el.dataset.id] || 0) + +el.dataset.v; haptic(); renderPage(true); };
ACT.tutDis = el => { try { localStorage.setItem("nitfit:tut:" + el.dataset.id, "1"); } catch (_) {} renderPage(true); };
ACT.tutShow = el => { try { localStorage.removeItem("nitfit:tut:" + el.dataset.id); } catch (_) {} TUT[el.dataset.id] = 0; renderPage(true); };
const CAP = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 4L1.5 9 12 14l8-3.8V16h1.8V9z"/><path d="M6 12.6V16c0 1.6 2.7 3 6 3s6-1.4 6-3v-3.4L12 15.5z"/></svg>';
function tip(id, title, text) {
  try { if (localStorage.getItem("nitfit:tip:" + id)) return ""; } catch (_) {}
  return '<div class="tipc"><b>' + I.info + title + "</b><p>" + text + '</p><button data-a="tipOff" data-id="' + id + '">Got it</button></div>';
}
ACT.tipOff = el => { try { localStorage.setItem("nitfit:tip:" + el.dataset.id, "1"); } catch (_) {} renderPage(true); };

// iPhone sometimes reports the screen size late (right after opening, or when coming back to the app)
// without any resize event, so check again a few times and on every return. This stops the page
// from ending in a straight cut above the bottom of the screen.
fixGap(); addEventListener("resize", () => setTimeout(fixGap, 60)); addEventListener("orientationchange", () => setTimeout(fixGap, 300));
[50, 250, 700, 1500, 3000].forEach(t => setTimeout(fixGap, t));
// the bar waits until the screen size has settled, then fades in already in its final place (no jump on open)
document.documentElement.classList.add("barwait"); setTimeout(() => { fixGap(); requestAnimationFrame(() => { document.documentElement.classList.remove("barwait"); if (window.rfPos) rfPos(); }); }, 320);
addEventListener("pageshow", () => { fixGap(); setTimeout(fixGap, 300); });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { fixGap(); setTimeout(fixGap, 300); setTimeout(fixGap, 1000); } });
if (window.visualViewport) visualViewport.addEventListener("resize", () => setTimeout(fixGap, 60));
function healViewport(force) {
  const a = document.activeElement; if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA")) return;
  window.scrollTo(0, 0);
  if (!force && window.innerHeight >= MAXH - 4) return;
  const els = [$("#main"), $("#page")], ys = els.map(e => e.scrollTop);
  els.forEach(e => { e.style.display = "none"; }); void document.body.offsetHeight;
  els.forEach((e, i) => { e.style.display = ""; e.scrollTop = ys[i]; });
}
document.addEventListener("focusout", e => { if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) { setTimeout(healViewport, 150); setTimeout(healViewport, 600); } });
if (window.visualViewport) visualViewport.addEventListener("resize", () => setTimeout(healViewport, 120));
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") setTimeout(() => healViewport(true), 200); });
// Instagram style: scroll down and the tab bar gets a little smaller, scroll back up and it comes back.
// Only a real swipe counts: the bounce at the top or bottom of a page and tiny finger jitter are ignored.
let LASTY = 0, ACC = 0, FOLDLOCK = 0;
function setFold(on) {
  if (document.body.classList.contains("tsmall") === on) return;
  document.body.classList.toggle("tsmall", on); FOLDLOCK = Date.now() + 280; ACC = 0;
}
function bindCompact() {
  const m = $("#main");
  m.addEventListener("scroll", () => {
    const y = m.scrollTop, max = m.scrollHeight - m.clientHeight, dy = y - LASTY; LASTY = y;
    if (y <= 0 || y >= max - 1) { ACC = 0; if (y <= 0) setFold(false); return; }
    if (y < 40) { ACC = 0; return setFold(false); }
    if (Math.abs(dy) > 160) { ACC = 0; return; }
    if ((ACC > 0) !== (dy > 0) && Math.abs(dy) < 4) return;
    ACC = (ACC > 0) === (dy > 0) ? ACC + dy : dy;
    if (Date.now() < FOLDLOCK) return;
    if (ACC > 36 && y > 100) setFold(true); else if (ACC < -28) setFold(false);
  }, { passive: true });
}
// ----- liquid glass tab bar (like WhatsApp) -----
// Tap: the glass pill slides to the tab. Press and hold: the pill swells into a lens you can drag along the bar,
// the icon under it grows a little. Let go: it shrinks back into the pill on the nearest tab and opens it.
// ----- Liquid Glass tab bar (copied from Apple Fitness and Health on iOS 26) -----
// Rest: a see-through glass bar, the open tab sits in a dark pill and is tinted blue.
// Touch: the bar swells and turns lighter, the pill becomes a clear lens that magnifies and bends
// the icons under it (and tints them). Let go: the lens settles into the dark pill on the nearest tab.
let TABDRAG = null, TABEATCLICK = false, TABX = null, LENST = 0;
const tabBtns = () => $$("#tabs .tcap > button[data-tab]");
function pillTo(b, jump) {
  const pill = $("#tabs .pill"); if (!pill || !b) return;
  if (jump) pill.style.transition = "none";
  pill.style.setProperty("--x", b.offsetLeft + "px"); pill.style.width = b.offsetWidth + "px";
  if (jump) { pill.offsetWidth; pill.style.transition = ""; }
}
function lensBuild() {
  const row = $("#tabs .lrow"); if (!row) return;
  row.innerHTML = tabBtns().map(b => '<span style="left:' + b.offsetLeft + "px;width:" + b.offsetWidth + "px;top:" + b.offsetTop + "px;height:" + b.offsetHeight + 'px">' + b.innerHTML + "</span>").join("");
}
function lensAt(cx) {
  const cap = $("#tabs .tcap"), L = $("#tabs .lens"), row = $("#tabs .lrow"), b0 = tabBtns()[0]; if (!L || !b0) return;
  const W = cap.offsetWidth, H = cap.offsetHeight, LW = Math.round(b0.offsetWidth * 1.16), LH = Math.round(H * 1.22);
  cx = Math.max(LW / 2 - 6, Math.min(W - LW / 2 + 6, cx));
  const left = cx - LW / 2, top = (H - LH) / 2;
  L.style.width = LW + "px"; L.style.height = LH + "px"; L.style.top = top + "px"; L.style.transform = "translateX(" + left.toFixed(1) + "px)";
  const T = $("#tabs"); T.style.setProperty("--lx", left.toFixed(1) + "px"); T.style.setProperty("--ly", top.toFixed(1) + "px");
  if (T._lw !== LW || T._lh !== LH) { T._lw = LW; T._lh = LH; T.style.setProperty("--lw", LW + "px"); T.style.setProperty("--lh", LH + "px");
    T.style.setProperty("--lm", 'url("data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='" + LW + "' height='" + LH + "'><rect width='" + LW + "' height='" + LH + "' rx='" + LH / 2 + "' fill='black'/></svg>") + '")');
    tabBtns().forEach(b => { b.style.setProperty("--ox", b.offsetLeft + "px"); b.style.setProperty("--oy", b.offsetTop + "px"); }); }
  row.style.width = W + "px"; row.style.height = H + "px";
  row.style.transformOrigin = cx.toFixed(1) + "px " + (H / 2) + "px";
  row.style.transform = "translate(" + (-left).toFixed(1) + "px," + (-top).toFixed(1) + "px) scale(1.12)";
}
function glassOn(on) { $("#tabs").classList.toggle("held", on); }
// open tab changed by a tap: the dark pill slides over (runs on the graphics chip, so it stays smooth)
function tabsPill(noAnim) {
  const on = $("#tabs .tcap > button.on"), pill = $("#tabs .pill"); if (!pill) return;
  pill.style.opacity = on ? "" : 0; if (!on) { TABX = null; return; }
  const c = on.offsetLeft + on.offsetWidth / 2, moved = TABX != null && Math.abs(TABX - c) > 2; TABX = c;
  if (noAnim || !moved) return pillTo(on, true);
  pill.classList.remove("move"); void pill.offsetWidth; pill.classList.add("move"); pillTo(on);
}
function glassReset() { clearTimeout(LENST); const t = $("#tabs"), L = $("#tabs .lens"); if (t) t.classList.remove("held"); if (L) L.classList.remove("on", "glide"); }
function tabsGlass() {
  const cap = $("#tabs .tcap"); if (!cap || cap._glass) return; cap._glass = 1;
  lensWarp(); tabsPill(true); lgInit(); rfInit();
  const scale = () => cap.getBoundingClientRect().width / cap.offsetWidth;
  const local = e => (e.clientX - cap.getBoundingClientRect().left) / scale();
  const nearest = x => { let best = null, d = 1e9; tabBtns().forEach(b => { const k = Math.abs(b.offsetLeft + b.offsetWidth / 2 - x); if (k < d) { d = k; best = b; } }); return best; };
  const hold = () => {
    const D = TABDRAG; if (!D || D.held) return; D.held = true; clearTimeout(LENST);
    try { cap.setPointerCapture(D.id); } catch (_) {}
    lensBuild(); const L = $("#tabs .lens"); L.classList.remove("glide"); lensAt(D.x); glassOn(true); L.classList.add("on");
    D.hover = nearest(D.x); haptic();
  };
  cap.addEventListener("pointerdown", e => {
    TABDRAG = { id: e.pointerId, x0: e.clientX, x: local(e), held: false, hover: null }; const D = TABDRAG;
    if (lgOk()) {
      // the glass answers the moment the finger lands
      D.gl = D.held = true; try { cap.setPointerCapture(D.id); } catch (_) {}
      const bs = tabBtns(), on = bs.findIndex(b => b.classList.contains("on"));
      LG.run = true; LG.rid = (LG.rid || 0) + 1; lgMsg({ t: "down", x: D.x, from: on >= 0 ? LG.centers[on] : D.x, on, id: LG.rid });
      D.hover = nearest(D.x); haptic(); return;
    }
    D.t = setTimeout(hold, 170);
  });
  cap.addEventListener("pointermove", e => {
    const D = TABDRAG; if (!D || D.id !== e.pointerId) return; D.x = local(e);
    if (D.gl) { lgMsg({ t: "move", x: D.x }); const h = nearest(D.x); if (h !== D.hover) { if (Math.abs(e.clientX - D.x0) > 6) haptic(); D.hover = h; } e.preventDefault(); return; }
    if (!D.held && Math.abs(e.clientX - D.x0) > 6) { clearTimeout(D.t); hold(); }
    if (!D.held) return;
    lensAt(D.x); const h = nearest(D.x); if (h !== D.hover) { haptic(); D.hover = h; }
    e.preventDefault();
  });
  const end = e => {
    const D = TABDRAG; TABDRAG = null; if (!D) return; clearTimeout(D.t); if (!D.held) return;
    TABEATCLICK = true; setTimeout(() => TABEATCLICK = false, 350);
    const b = nearest(D.x), L = $("#tabs .lens"), c = b.offsetLeft + b.offsetWidth / 2;
    if (D.gl) {
      lgMsg({ t: "up", idx: tabBtns().indexOf(b) });
      if (b.dataset.tab !== TAB && !(e && e.type === "pointercancel")) { b._glass = 1; try { ACT.tab(b); } catch (err) { console.error(err); } b._glass = 0; }
      return;
    }
    const x0 = D.x, t0 = performance.now(), dur = 230;
    const step = now => { const k = Math.min(1, (now - t0) / dur), e = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2); lensAt(x0 + (c - x0) * e); if (k < 1 && $("#tabs").classList.contains("held")) requestAnimationFrame(step); };
    requestAnimationFrame(step);
    LENST = setTimeout(() => {
      pillTo(b, true); glassReset();
      if (b.dataset.tab !== TAB) { TABX = c; try { ACT.tab(b); } catch (err) { console.error(err); } }
    }, 240);
  };
  cap.addEventListener("pointerup", end); cap.addEventListener("pointercancel", end);
  // never leave the glass stuck: a finger lifted anywhere, or the app coming back, clears it
  addEventListener("pointerup", () => setTimeout(() => { if (!TABDRAG) glassReset(); }, 400), true);
  document.addEventListener("visibilitychange", () => { TABDRAG = null; glassReset(); if (LG.run) { LG.run = false; lgMsg({ t: "stop" }); $("#tabs").classList.remove("lgon"); tabsPill(true); } });
  cap.addEventListener("click", e => { if (TABEATCLICK) { e.stopPropagation(); e.preventDefault(); TABEATCLICK = false; } }, true);
  window.addEventListener("resize", () => { lensBuild(); tabsPill(true); });
}
// the bend at the lens edge: a small map that pushes what's near the rim toward the middle,
// so icons and words curve and stretch as the lens slides over them
function lensWarp() {
  const W = 160, H = 100, c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d"), img = x.createImageData(W, H), d = img.data, r = H / 2;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const px = i + .5, py = j + .5, cx = Math.max(r, Math.min(W - r, px)), dx = px - cx, dy = py - r, dist = Math.hypot(dx, dy) || 1;
    const edge = Math.min(1, Math.max(0, 1 - (r - dist) / (r * 0.34))), k = edge * edge * (3 - 2 * edge), o = (j * W + i) * 4;
    d[o] = 128 - (dx / dist) * k * 127; d[o + 1] = 128 - (dy / dist) * k * 127; d[o + 2] = 128; d[o + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const fe = document.getElementById("lgwImg"); if (fe) { fe.setAttribute("href", c.toDataURL()); fe.setAttributeNS("http://www.w3.org/1999/xlink", "href", c.toDataURL()); }
}

// ----- Clear glass lens for the bar -----
// Apple's bar does not blur. You see the page through it, sharp. Near the top and bottom edge the page
// bends: first it gets squeezed toward the edge, then right at the edge it shows up flipped.
// Safari can't bend what is behind an element, so the bar draws its own copy of the page in thin strips,
// each strip moved and stretched with the scroll. Nothing is blurred.
const RF = { k: 1.6, M: 10, R: 22, last: 0 };
function rfZones(H) {
  // droop, never a flip: the page behind the top and bottom edge stretches toward the edge. Middle stays straight.
  const Z = Math.round(H * .3), b = .64, a = Z - b * Z;
  return [[0, Z, a, b], [Z, H - Z, 0, 1], [H - Z, H, H - a - b * H, b]];
}
function rfInit() {
  return; // scroll droop removed (glitchy on iPhone)
  if (RF.els) return; RF.els = [];
  const css = [...document.querySelectorAll("style")].map(x => x.textContent).join("\n");
  [["#tabs .tcap", ".tbg"], ["#tabs .tyou", ".tbg"]].forEach(([sel, before]) => {
    const el = $(sel); if (!el) return;
    const w = document.createElement("div"); w.className = "rfw"; w.setAttribute("aria-hidden", "true");
    el.insertBefore(w, el.querySelector(before));
    // sealed box: the bar's own styles can't reach the copied page, the page's styles come with it
    const root = w.attachShadow({ mode: "open" }), st = document.createElement("style"), box = document.createElement("div"), tint = document.createElement("div");
    st.textContent = css + "\n.rfbox{position:absolute;inset:0;overflow:hidden;border-radius:inherit}.rfs{position:absolute;left:0;right:0;overflow:hidden}.rfo{position:absolute;left:0;right:0;height:0}.rftint{position:absolute;inset:0;border-radius:inherit;background:var(--gl);box-shadow:var(--glrim);pointer-events:none}";
    box.className = "rfbox"; root.append(st, box);
    RF.els.push({ el, w, box });
  });
  const m = $("#main"); m.addEventListener("scroll", rfMove, { passive: true });
  let mv = 0; m.addEventListener("scroll", () => {
    const T = $("#tabs"); if (T.classList.contains("rfstale") && !LG.run) { clearTimeout(RFT); rfSync(); }
    T.classList.add("rfmov"); clearTimeout(mv); mv = setTimeout(() => T.classList.remove("rfmov"), 160);
  }, { passive: true });
  let hx = 0; m.addEventListener("scroll", e => { if (e.target !== m) { clearTimeout(hx); hx = setTimeout(rfSync, 160); } }, { passive: true, capture: true });
  new MutationObserver(() => rfLater(600)).observe(m, { childList: true, subtree: true, characterData: true });
  setInterval(rfPos, 400);
  addEventListener("resize", () => rfLater(150));
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { rfPos(); rfLater(400); } });
  rfSync();
}
let RFT = 0;
function rfLater(ms) { if (!RF.els) return; clearTimeout(RFT); $("#tabs").classList.add("rfstale"); RFT = setTimeout(function go() { if (LG.run) { RFT = setTimeout(go, 200); return; } (window.requestIdleCallback || setTimeout)(rfSync, { timeout: 300 }); }, ms); }
function rfRect(el) { const t = $("#tabs").getBoundingClientRect(); let x = 0, y = 0, e = el; while (e && e.id !== "tabs") { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return { left: t.left + x, top: t.top + y }; }
function rfPos() {
  if (!RF.els) return; let moved = false;
  RF.els.forEach(o => { const r = rfRect(o.el); if (o.top == null || Math.abs(r.top - o.top) > .5 || Math.abs(r.left - (o.left || 0)) > .5) { o.top = r.top; o.left = r.left; moved = true; } });
  if (moved) rfMove();
}
function rfSync() {
  if (!RF.els) return; RF.last = Date.now(); const m = $("#main"); if (!m) return;
  const mr = m.getBoundingClientRect(), cs = getComputedStyle(m);
  RF.m = { top: mr.top, left: mr.left };
  const bs = getComputedStyle(document.body); RF.els.forEach(o => { o.box.style.cssText = "font-family:" + bs.fontFamily + ";font-size:" + bs.fontSize + ";line-height:" + bs.lineHeight + ";color:" + bs.color + ";letter-spacing:" + bs.letterSpacing + ";font-weight:" + bs.fontWeight + ";-webkit-font-smoothing:antialiased;text-align:left;white-space:normal"; });
  const sx = []; m.querySelectorAll("*").forEach(e => { if (e.scrollLeft > 0) { e.dataset.rfx = sx.length; sx.push(e.scrollLeft); } });
  const src = document.createElement("div"); src.className = m.className + " rfm"; src.dataset.tab = m.dataset.tab || ""; src.innerHTML = m.innerHTML;
  src.querySelectorAll("[id]").forEach(e => e.removeAttribute("id")); src.querySelectorAll("script").forEach(e => e.remove());
  // keep every box at its real size so the copy lines up exactly with the page
  src.querySelectorAll("video,iframe").forEach(e => { e.style.visibility = "hidden"; e.removeAttribute("src"); });
  src.querySelectorAll("input,textarea,select,button,a").forEach(e => { e.tabIndex = -1; });
  src.querySelectorAll("img").forEach(e => { e.loading = "eager"; e.decoding = "sync"; });
  src.style.cssText = "position:absolute;top:0;width:" + m.clientWidth + "px;padding:" + cs.padding + ";box-sizing:border-box;margin:0;height:auto;max-height:none;overflow:visible;transform-origin:0 0";
  RF.els.forEach(o => {
    const r = rfRect(o.el), H = o.el.offsetHeight; o.top = r.top; o.left = r.left; o.H = H; o.zones = rfZones(H);
    const frag = document.createDocumentFragment(); o.clones = [];
    o.zones.forEach(([y0, y1]) => {
      const st = document.createElement("div"); st.className = "rfs"; st.style.cssText = "top:" + y0 + "px;height:" + (y1 - y0) + "px";
      const off = document.createElement("div"); off.className = "rfo"; off.style.top = -y0 + "px";
      const c = src.cloneNode(true); c.style.left = (mr.left - r.left) + "px"; off.appendChild(c); st.appendChild(off); frag.appendChild(st); o.clones.push(c);
    });
    o.box.replaceChildren(frag);
    o.box.querySelectorAll("[data-rfx]").forEach(e => { e.scrollLeft = sx[+e.dataset.rfx] || 0; });
    const oc = m.querySelectorAll("canvas"), cc = o.box.querySelectorAll(".rfm canvas");
    cc.forEach((c, i) => { const s0 = oc[i % (oc.length || 1)]; if (!s0 || !s0.width) return; try { c.getContext("2d").drawImage(s0, 0, 0); } catch (_) {} });
  });
  m.querySelectorAll("[data-rfx]").forEach(e => e.removeAttribute("data-rfx"));
  $("#tabs").classList.remove("rfstale");
  rfMove();
}
function rfMove() {
  if (!RF.m || !RF.els) return; if (RF.chk !== 1) { RF.chk = 1; requestAnimationFrame(() => { RF.chk = 0; rfPos(); }); } const y = $("#main").scrollTop;
  RF.els.forEach(o => {
    if (!o.clones) return;
    o.zones.forEach(([, , a, b], i) => {
      const T = (RF.m.top - y - o.top - a) / b;
      o.clones[i].style.transform = "translate(0," + T.toFixed(2) + "px) scale(1," + (1 / b).toFixed(4) + ")";
    });
  });
}
// glass buttons swell the moment a finger lands, and spring back when it lifts
(function glassPress() {
  const SEL = ".head .ib,.navr .ib,.b3home,#tabs .tyou"; let cur = null;
  const off = () => { if (cur) { const c = cur; cur = null; setTimeout(() => c.classList.remove("pr"), 90); } };
  document.addEventListener("pointerdown", e => { const b = e.target.closest && e.target.closest(SEL); if (!b || b.disabled) return; off(); cur = b; b.classList.add("pr"); }, true);
  ["pointerup", "pointercancel"].forEach(t => document.addEventListener(t, off, true));
  document.addEventListener("pointermove", e => { if (cur && e.buttons && !cur.contains(document.elementFromPoint(e.clientX, e.clientY))) off(); }, true);
})();
// ----- Liquid Glass v8 -----
// The glass is drawn by the graphics chip on its own worker thread, so it keeps moving even while a page
// is being drawn. It starts the moment a finger touches the bar. While it runs, one canvas draws the whole
// row: the plain row outside the bubble, and inside it a magnified, tinted copy that bends at the rim.
const LG = { ok: false, ready: false, run: false, M: 16 };
// lgCore runs in the worker (or on the page if workers can't draw). It only talks through messages.
function lgCore(post) {
  const VS = "attribute vec2 a;varying vec2 vP;uniform vec2 uCan;void main(){vP=(a*.5+.5)*uCan;vP.y=uCan.y-vP.y;gl_Position=vec4(a,0.,1.);}";
  const FS = "precision highp float;varying vec2 vP;uniform sampler2D tA,tB;uniform vec2 uCan,uBar;uniform vec4 uLens,uTint,uPill;" +
    "uniform float uM,uMag,uRef,uBand,uRim,uDpr,uSh,uPA;" +
    "void main(){vec2 q=vP-vec2(uM);vec2 dl=q-uLens.xy;float hw=uLens.z,hh=uLens.w;" +
    "float sx=max(abs(dl.x)-(hw-hh),0.);vec2 e=vec2(sx*sign(dl.x),dl.y);float le=length(e);float d=le-hh;vec2 n=e/max(le,1e-3);" +
    "float ins=clamp(.5-d*uDpr,0.,1.);vec4 outc=texture2D(tA,vP/uCan);" +
    "float t=clamp(-d/(hh*.55),0.,1.);float k=(1.-t);k=k*k;" +
    "vec2 src=uLens.xy+dl/uMag-n*k*uRef;vec4 con=texture2D(tB,(src+vec2(uM))/uCan);" +
    "vec2 bc=uBar*.5;float bsx=max(abs(q.x-bc.x)-(bc.x-bc.y),0.);float bd=length(vec2(bsx,q.y-bc.y))-bc.y;" +
    "vec4 col=uPill*uPA;vec4 tc=uTint*clamp(.5+bd*uDpr,0.,1.);col=tc+col*(1.-tc.a);col=con+col*(1.-con.a);" +
    "float band=(1.-smoothstep(1.2,7.,-d))*smoothstep(0.,1.2,-d)*smoothstep(.45,.92,abs(n.y))*uBand;" +
    "col=vec4(col.rgb*(1.-band),col.a+band*(1.-col.a));" +
    "float rim=(1.-smoothstep(0.,1.6,-d))*(.28+.55*max(0.,dot(n,vec2(-.45,-.89)))+.3*max(0.,dot(n,vec2(.45,.89))))*uRim;" +
    "col=vec4(vec3(rim)+col.rgb*(1.-rim),rim+col.a*(1.-rim));" +
    "float ds=length(vec2(sx,dl.y-3.))-hh;float sh=(1.-ins)*exp(-max(ds,0.)/5.)*.22*uSh;" +
    "vec4 bl=outc+vec4(0.,0.,0.,sh)*(1.-outc.a);gl_FragColor=col*ins+bl*(1.-ins);}";
  let gl, U, cv, D, TA = [], TR = [], TB, S = null, raf = 0, shown = false;
  const now = () => performance.now();
  const RAF = typeof requestAnimationFrame === "function" ? requestAnimationFrame.bind(self) : f => setTimeout(() => f(now()), 16);
  const CAF = typeof cancelAnimationFrame === "function" ? cancelAnimationFrame.bind(self) : clearTimeout;
  function init(c) {
    cv = c; gl = cv.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false }); if (!gl) throw new Error("no webgl");
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error("link"); gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const al = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
    U = {}; ["tA", "tB", "uCan", "uBar", "uLens", "uTint", "uPill", "uM", "uMag", "uRef", "uBand", "uRim", "uDpr", "uSh", "uPA"].forEach(k => U[k] = gl.getUniformLocation(pr, k));
    gl.uniform1i(U.tA, 0); gl.uniform1i(U.tB, 1);
  }
  function tex(img, t) {
    t = t || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR));
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE)); return t;
  }
  function spring(key, target, k, z, dt) { const v = S[key + "v"], x = S[key], c = 2 * Math.sqrt(k) * z, a = -k * (x - target) - c * v; S[key + "v"] = v + a * dt; S[key] = x + S[key + "v"] * dt; }
  function draw() {
    const lens = { hw: D.tabW * .52, hh: D.H * .55 }, pill = { hw: D.tabW / 2, hh: D.pillH / 2 };
    const p = Math.max(0, Math.min(1.15, S.s)), A = Math.max(0, Math.min(1, p)), sp = Math.abs(S.xv), st = Math.min(.3, sp / 2400);
    const hw = (pill.hw + (lens.hw - pill.hw) * p) * (1 + st), hh = (pill.hh + (lens.hh - pill.hh) * p) * (1 - st * .25);
    const cx = Math.max(hw - 6, Math.min(D.W - hw + 6, S.x));
    gl.viewport(0, 0, cv.width, cv.height);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, (S.end ? TR : TA)[S.on] || TA[0]);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, TB);
    gl.uniform2f(U.uCan, D.CW, D.CH); gl.uniform2f(U.uBar, D.W, D.H); gl.uniform1f(U.uM, D.M); gl.uniform1f(U.uDpr, D.dpr);
    gl.uniform4f(U.uLens, cx, D.H / 2, hw, hh);
    const t = D.tint, pc = D.pill; gl.uniform4f(U.uTint, t[0] * t[3], t[1] * t[3], t[2] * t[3], t[3] * A); gl.uniform4f(U.uPill, pc[0] * pc[3], pc[1] * pc[3], pc[2] * pc[3], pc[3]);
    gl.uniform1f(U.uPA, Math.max(0, 1 - A * 2.2)); gl.uniform1f(U.uMag, 1 + .16 * A); gl.uniform1f(U.uRef, 8 * A + Math.min(9, sp * .004));
    gl.uniform1f(U.uBand, (D.light ? .15 : .42) * A); gl.uniform1f(U.uRim, Math.min(1, A * 1.35)); gl.uniform1f(U.uSh, A);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  function loop() {
    if (!S) return; const tn = now(), dt = Math.min(.034, Math.max(.004, (tn - S.t) / 1000)) * (self.LGSLOW || 1); S.t = tn;
    if (S.mode === "hold") { spring("x", S.tx, 1500, .9, dt); spring("s", 1, 900, .78, dt); }
    else if (S.mode === "pop") { spring("s", 1, 900, .78, dt); if (now() - S.pt > 170 / (self.LGSLOW || 1)) { S.mode = "end"; S.end = true; S.on = S.to; } }
    else if (S.mode === "fly") {
      spring("x", S.tx, 650, .82, dt); spring("s", Math.abs(S.x - S.tx) > 14 ? 1 : .15, 750, .8, dt);
      if (Math.abs(S.x - S.tx) < 1.5 && Math.abs(S.xv) < 60) { S.mode = "end"; S.end = true; S.on = S.to; }
    } else if (S.mode === "end") { spring("x", S.tx, 700, 1, dt); spring("s", -.05, 560, 1, dt); if (S.s <= .01) { S.s = 0; draw(); const id = S.id; S = null; post({ t: "done", id }); return; } }
    draw(); if (!shown) { shown = true; post({ t: "shown", id: S.id }); }
    raf = RAF(loop);
  }
  function begin(x, on) {
    if (!S) { S = { x, xv: 0, s: 0, sv: 0, tx: x, mode: "hold", on: Math.max(0, on), to: on, end: false, t: now() }; shown = false; CAF(raf); raf = RAF(loop); }
    else { S.mode = "hold"; S.end = false; }
  }
  return m => {
    try {
      if (m.t === "init") { init(m.cv); return; }
      if (m.t === "tex") {
        D = m.d; if (cv.width !== D.pw || cv.height !== D.ph) { cv.width = D.pw; cv.height = D.ph; }
        TA = m.A.map((b, i) => tex(b, TA[i])); TR = m.R.map((b, i) => tex(b, TR[i])); TB = tex(m.B, TB);
        m.A.concat(m.R, [m.B]).forEach(b => b.close && b.close()); post({ t: "ready" }); return;
      }
      if (!D) return;
      if (m.t === "down") { begin(m.from, m.on); S.tx = m.x; if (S.id !== m.id) { S.id = m.id; shown = false; } }
      else if (m.t === "move") { if (S && S.mode === "hold") S.tx = m.x; }
      else if (m.t === "up") { if (S) { S.mode = "fly"; S.tx = D.centers[m.idx]; S.to = m.idx; } }
      else if (m.t === "fly") { begin(D.centers[m.from], m.from); S.mode = m.from === m.to ? "pop" : "fly"; S.pt = now(); S.tx = D.centers[m.to]; S.to = m.to; if (S.id !== m.id) { S.id = m.id; shown = false; } }
      else if (m.t === "clear") { if (!S) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } }
      else if (m.t === "stop") { S = null; CAF(raf); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
      else if (m.t === "slow") self.LGSLOW = m.v;
    } catch (err) { post({ t: "error", e: String(err) }); }
  };
}
// where the row sits right now, relative to the glass canvas; if it moved since the glass was drawn, redraw first
function lgSig() { const cap = $("#tabs .tcap"); if (!cap) return ""; return tabBtns().map(b => { const i = b.querySelector(".tic"), l = b.querySelector(".tlb"); return [b.offsetLeft, b.offsetWidth, i.offsetTop, i.offsetLeft, l.offsetTop, l.offsetHeight].join(","); }).join("|") + "|" + cap.offsetWidth + "x" + cap.offsetHeight; }
function lgOk() { return !!LG.ready; }
function lgCheck() { if (!LG.ok || LG.run || !LG.ready) return; if (lgSig() !== LG.sig) lgBuild(); }
setInterval(lgCheck, 1500);
function lgMsg(m, transfer) { if (LG.worker) LG.worker.postMessage(m, transfer || []); else if (LG.local) LG.local(m); }
function lgOnMsg(m) {
  const T = $("#tabs");
  if (m.t === "ready") LG.ready = true;
  else if (m.t === "shown") { if (LG.run && m.id === LG.rid) T.classList.add("lgon"); }
  else if (m.t === "done") { if (m.id !== LG.rid) return;
    LG.run = false; const b = tabBtns().find(x => x.classList.contains("on")); if (b) { pillTo(b, true); TABX = b.offsetLeft + b.offsetWidth / 2; }
    T.classList.remove("lgon"); requestAnimationFrame(() => lgMsg({ t: "clear" }));
  } else if (m.t === "error") { console.error("glass", m.e); LG.ok = LG.ready = false; T.classList.remove("lgon"); LG.run = false; }
}
function lgInit() {
  const cap = $("#tabs .tcap"); if (!cap || LG.cv) return;
  try {
    const cv = document.createElement("canvas"); cv.className = "lgl"; cap.appendChild(cv); LG.cv = cv;
    let done = false;
    if (cv.transferControlToOffscreen && typeof Worker === "function" && !/[?&]noworker/.test(location.search)) {
      try {
        const src = "self.LGSLOW=1;const h=(" + lgCore.toString() + ")(m=>postMessage(m));onmessage=e=>h(e.data);";
        const w = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
        const off = cv.transferControlToOffscreen(); w.onmessage = e => lgOnMsg(e.data); w.onerror = e => { console.error(e); };
        w.postMessage({ t: "init", cv: off }, [off]); LG.worker = w; LG.mode = "worker"; done = true;
      } catch (err) { console.error(err); }
    }
    if (!done) { const h = lgCore(m => setTimeout(() => lgOnMsg(m), 0)); h({ t: "init", cv }); LG.local = h; LG.mode = "page"; }
    LG.ok = true; lgBuild();
    window.addEventListener("resize", () => lgBuild());
    if (window.ResizeObserver) new ResizeObserver(() => { if (!LG.run) lgBuild(); }).observe(cap);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") setTimeout(() => { if (!LG.run && lgSig() !== LG.sig) lgBuild(); }, 400); });
    [600, 1800].forEach(t => setTimeout(() => { if (!LG.run && lgSig() !== LG.sig) lgBuild(); }, t));
    new MutationObserver(() => lgBuild()).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  } catch (err) { console.error(err); LG.ok = false; }
}
const LGIMG = {};
function lgIcon(svg, color, px) {
  const c = svg.cloneNode(true); c.removeAttribute("class"); c.setAttribute("color", color); c.setAttribute("width", px); c.setAttribute("height", px);
  const s = new XMLSerializer().serializeToString(c); if (LGIMG[s]) return LGIMG[s];
  const im = new Image(); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
  return LGIMG[s] = im.decode().then(() => im);
}
let LGBUILD = 0;
async function lgBuild() {
  if (!LG.ok || LG.run) return; const my = ++LGBUILD; LG.ready = false;
  try { await document.fonts.ready; } catch (_) {}
  const cap = $("#tabs .tcap"), M = LG.M, W0 = cap.offsetWidth, H0 = cap.offsetHeight;
  LG.cv.style.cssText = "left:" + -M + "px;top:" + -M + "px;width:" + (W0 + 2 * M) + "px;height:" + (H0 + 2 * M) + "px";
  const cvr = LG.cv.getBoundingClientRect(), sc = cvr.width / (W0 + 2 * M) || 1, cr = { left: cvr.left + M * sc, top: cvr.top + M * sc };
  const W = W0, H = H0, dpr = Math.min(3, devicePixelRatio || 1), CW = W + 2 * M, CH = H + 2 * M;
  const cs = getComputedStyle($("#tabs")), acc = cs.getPropertyValue("--gacc").trim() || "#3E9BFF";
  const btns = tabBtns(), txt = cs.getPropertyValue("--gltext").trim() || "#f5f5f7", light = document.documentElement.dataset.theme === "light";
  const rel = el => { const r = el.getBoundingClientRect(); return { x: (r.left - cr.left) / sc + M, y: (r.top - cr.top) / sc + M, w: r.width / sc, h: r.height / sc }; };
  const draw = async (inLens, onIdx, rest) => {
    const c = document.createElement("canvas"); c.width = Math.round(CW * dpr); c.height = Math.round(CH * dpr); const x = c.getContext("2d"); x.scale(dpr, dpr);
    for (let i = 0; i < btns.length; i++) {
      const b = btns[i], svg = b.querySelector(inLens || i === onIdx ? ".tic .f" : ".tic .o") || b.querySelector(".tic svg"), color = inLens || (rest && i === onIdx) ? acc : txt;
      const r = rel(svg), im = await lgIcon(svg, color, Math.round(r.w * dpr)); x.drawImage(im, r.x, r.y, r.w, r.h);
      const l = b.querySelector(".tlb"), lr = rel(l), ls = getComputedStyle(l);
      x.font = ls.fontWeight + " " + ls.fontSize + " " + ls.fontFamily; if ("letterSpacing" in x) x.letterSpacing = ls.letterSpacing;
      x.textAlign = "center"; x.fillStyle = color;
      const mk = document.createElement("span"); mk.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline"; l.appendChild(mk);
      const base = (mk.getBoundingClientRect().top - cr.top) / sc + M; mk.remove();
      if (!inLens) { x.shadowColor = light ? "rgba(255,255,255,.6)" : "rgba(0,0,0,.35)"; x.shadowBlur = 8 * dpr; }
      x.fillText(l.textContent, lr.x + lr.w / 2, base); x.shadowColor = "transparent"; x.shadowBlur = 0;
    }
    return createImageBitmap(c);
  };
  const A = [], R = []; for (let i = 0; i < btns.length; i++) { A.push(await draw(false, i)); R.push(await draw(false, i, true)); }
  const B = await draw(true, -1); if (my !== LGBUILD) return;
  LG.sig = lgSig();
  const pillEl = $("#tabs .pill"), pcs = pillEl ? getComputedStyle(pillEl).backgroundColor : "rgba(8,8,10,.62)";
  const num = s => (s.match(/[\d.]+/g) || [0, 0, 0, 1]).map(Number), pv = num(pcs);
  const d = { W, H, CW, CH, M, dpr, pw: Math.round(CW * dpr), ph: Math.round(CH * dpr), light, tabW: btns[0].offsetWidth, pillH: pillEl ? pillEl.offsetHeight : 50,
    tint: (v => [v[0] / 255, v[1] / 255, v[2] / 255, v.length > 3 ? v[3] : 1])(num(cs.getPropertyValue("--gl")) ), pill: [pv[0] / 255, pv[1] / 255, pv[2] / 255, pv.length > 3 ? pv[3] : 1],
    centers: btns.map(b => b.offsetLeft + b.offsetWidth / 2) };
  Object.assign(LG, d);
  lgMsg({ t: "tex", d, A, R, B }, A.concat(R, [B]));
}
ACT.expandTabs = () => setFold(false);
// ----- boot -----
// 14.5: Apple's grey spinner on black while NitFit opens (Nit, 13 Dec), gone once the first screen is drawn
function bootDone() { const b = document.getElementById("nfboot"); if (!b) return; b.classList.add("go"); setTimeout(() => b.remove(), 300); }
setTimeout(bootDone, 6000);
// 14.6: a newer NitFit was saved in the background. If the app opened only a moment ago, reload once now
// (the spinner covers it); otherwise the new version shows the next time NitFit opens.
const BOOT_AT = Date.now();
if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", e => {
  if (!e.data || e.data.t !== "nitfit-updated") return;
  if (Date.now() - BOOT_AT < 8000 && !sessionStorage.getItem("nitfit:reloaded")) { sessionStorage.setItem("nitfit:reloaded", "1"); location.reload(); }
});   // never leave the spinner up, whatever happens
async function boot() {
  try { await coreBoot(); } catch (e) { bootDone(); $("#main").innerHTML = '<div class="head"><div class="title">NitFit</div></div><p class="hint" style="padding:20px">NitFit could not open its storage. Close it and open it again.</p>'; return; }
  applyTheme(); paintAvatar(); render(); bindCompact(); tabsGlass();
  requestAnimationFrame(bootDone);
  try { const r = JSON.parse(localStorage.getItem("nitfit:rest") || "null"); if (r && r.end > Date.now()) { REST = r; restIv = setInterval(paintRest, 250); } } catch (_) {}
  if (activeSession()) { PAGE = { kind: "log" }; renderPage(); }
  try { matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => { if (S.settings.theme === "system") { applyTheme(); render(); } }); } catch (_) {}
  if (KV.token) syncNow(true);
  if ("serviceWorker" in navigator && isStandalone()) navigator.serviceWorker.register("sw.js").catch(() => {});
  setInterval(() => { const s = activeSession(); if (!s) return; const P = pauseOf(s), t = fmtClock(elapsed(s)); ["#clock", "#mclock"].forEach(q => { const el = $(q); if (el) { el.textContent = t; el.classList.toggle("paused", !!P.at); } }); }, 1000);
  let lastDay = today();
  document.addEventListener("visibilitychange", () => { if (document.visibilityState !== "visible") return; if (today() !== lastDay) { lastDay = today(); render(); } if (KV.token) syncNow(); if (REST) paintRest(); });
}
boot();

// Built by dash4/build_dash4.py. Do not edit by hand; change the builder and run it again.
const N4P = {"n4dash":{"h":"<div class=\"n4-dhead\"><h1 class=\"n4-lt\">Dashboard</h1><a class=\"n4-avatar\" data-a=\"n4acct\" aria-label=\"Profile\">NI</a></div><div class=\"n4-dpad\"><div class=\"n4-dg\"><!--c:score--><a class=\"n4-card n4-ring n4-k-score n4-w2\" data-a=\"n4go\" data-k=\"n4score\"><b class=\"n4-ct\">Training score</b><span class=\"n4-chev\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 5l7 7-7 7\"/></svg></span><div class=\"n4-rw\"><div class=\"n4-rd\"><svg class=\"dsv n4-k-score\" data-f=\"0.80000\" data-off=\"75.664\" data-rot=\"274.170\" width=\"108\" height=\"108\" viewBox=\"0 0 108 108\"><circle cx=\"54\" cy=\"54\" r=\"43.50\" fill=\"none\" stroke=\"var(--trk)\" stroke-width=\"21\"/><circle class=\"arc\" cx=\"54\" cy=\"54\" r=\"43.50\" fill=\"none\" stroke=\"var(--c)\" stroke-width=\"21\" stroke-linecap=\"round\" stroke-dasharray=\"273.319\" stroke-dashoffset=\"273.319\" transform=\"rotate(-76.1700 54 54)\" style=\"transition:stroke-dashoffset .9s cubic-bezier(.25,.46,.2,1)\"/><g class=\"dbg\" style=\"transform-origin:54px 54px;transition:transform .9s cubic-bezier(.25,.46,.2,1)\"><g transform=\"translate(54 10.50) scale(1.105)\"><g class=\"n4-pop\"><path d=\"M-4.4 0h7.6M0.2 -3.4L3.6 0L0.2 3.4\" fill=\"none\" stroke=\"#000\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g></g></g></svg></div><div class=\"n4-rm\"><span>This week</span><b class=\"n4-cc\">80<i>/100</i></b></div></div></a><!--/c--><!--c:sets--><a class=\"n4-card n4-mini n4-k-sets\" data-a=\"n4go\" data-k=\"n4sets\"><b class=\"n4-ct\">Sets</b><span class=\"n4-chev\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 5l7 7-7 7\"/></svg></span><span class=\"n4-cs\">This week</span><b class=\"n4-big n4-cc\">119</b><div class=\"n4-wk\"><div class=\"n4-wp\"><i><em style=\"height:64%\"></em></i><i><em style=\"height:73%\"></em></i><i><em style=\"height:82%\"></em></i><i><em style=\"height:91%\"></em></i><i><em style=\"height:68%\"></em></i><i><em style=\"height:86%\"></em></i><i><em style=\"height:77%\"></em></i></div><div class=\"n4-wx\"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span class=\"n4-on\">S</span><span>S</span></div></div></a><!--/c--><!--c:ex--><a class=\"n4-card n4-mini n4-k-ex\" data-a=\"n4go\" data-k=\"n4ex\"><b class=\"n4-ct\">Exercises</b><span class=\"n4-chev\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 5l7 7-7 7\"/></svg></span><span class=\"n4-cs\">This week</span><b class=\"n4-big n4-cc\">37</b><div class=\"n4-wk\"><div class=\"n4-wp\"><i><em style=\"height:91%\"></em></i><i><em style=\"height:76%\"></em></i><i><em style=\"height:76%\"></em></i><i><em style=\"height:91%\"></em></i><i><em style=\"height:76%\"></em></i><i><em style=\"height:76%\"></em></i><i><em style=\"height:76%\"></em></i></div><div class=\"n4-wx\"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span class=\"n4-on\">S</span><span>S</span></div></div></a><!--/c--><!--c:weigh--><a class=\"n4-card n4-row n4-wrow n4-k-weigh n4-w2\" data-a=\"weightSheet\"><span class=\"n4-wl\"><b class=\"n4-ct\">Morning weigh-in</b><span class=\"n4-wsub\">@WSUB@</span></span><span class=\"n4-rv\">@WRV@</span></a><!--/c--><!--c:h-ins--><a class=\"n4-sech n4-w2\" data-a=\"n4go\" data-k=\"n4insights\">Insights &amp; analytics<svg viewBox=\"0 0 9 15\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l6 6-6 6\"/></svg></a><!--/c--><!--c:work--><div class=\"n4-card n4-mini n4-ins n4-k-work n4-wkcard\" data-a=\"n4wkcard\"><b class=\"n4-ct\">Workouts</b><span class=\"n4-chev\" data-a=\"n4go\" data-k=\"n4workouts\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 5l7 7-7 7\"/></svg></span>@WKCARD@</div><!--/c--><!--c:weighin--><a class=\"n4-card n4-mini n4-ins n4-k-weigh\" data-a=\"n4go\" data-k=\"n4weighin\"><b class=\"n4-ct\">Weigh-in</b><span class=\"n4-chev\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 5l7 7-7 7\"/></svg></span><span class=\"n4-cs\">Last 5 weeks</span><div class=\"n4-cal35\"><i class=\"n4-y\"></i><i class=\"n4-dn\"></i><i class=\"n4-dn\"></i><i class=\"n4-y\"></i><i class=\"n4-dn\"></i><i class=\"n4-y\"></i><i class=\"n4-y\"></i><i class=\"n4-dn\"></i><i class=\"n4-dn\"></i><i class=\"n4-y\"></i><i class=\"n4-y\"></i><i class=\"n4-y\"></i><i class=\"n4-y\"></i><i class=\"n4-dn\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"n4-dn\"></i><i class=\"n4-y\"></i><i class=\"n4-y\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"n4-y\"></i><i class=\"n4-dn\"></i><i class=\"n4-y\"></i><i class=\"n4-dn\"></i><i class=\"n4-y\"></i><i class=\"n4-y\"></i><i class=\"n4-dn\"></i><i class=\"n4-dn\"></i><i class=\"n4-y\"></i><i class=\"n4-dn\"></i><i class=\"n4-y\"></i><i class=\"n4-y\"></i><i class=\"n4-dn\"></i></div></a><!--/c--><!--c:m-lats--><a class=\"n4-card n4-mini n4-ins n4-k-body\" data-a=\"n4go\" data-k=\"n4lats\"><b class=\"n4-ct\">Lats</b><span class=\"n4-chev\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 5l7 7-7 7\"/></svg></span><span class=\"n4-cs\">Last 7 days</span><img class=\"n4-bodyc\" src=\"r4/c-lats.webp\" alt=\"\"><b class=\"n4-big n4-cc n4-lo\">8<small>sets</small></b></a><!--/c--><!--c:m-sidedelts--><a class=\"n4-card n4-mini n4-ins n4-k-body\" data-a=\"n4go\" data-k=\"n4sdelts\"><b class=\"n4-ct\">Side Delts</b><span class=\"n4-chev\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 5l7 7-7 7\"/></svg></span><span class=\"n4-cs\">Last 7 days</span><img class=\"n4-bodyc\" src=\"r4/c-sidedelts.webp\" alt=\"\"><b class=\"n4-big n4-cc n4-lo\">9<small>sets</small></b></a><!--/c--><!--c:h-body--><h2 class=\"n4-sech n4-nolink n4-w2\">Body metrics</h2><!--/c--><!--c:scale--><a class=\"n4-card n4-w2 n4-scw n4-k-scale\" data-a=\"n4go\" data-k=\"n4scale\"><b class=\"n4-ct\">Scale weight</b><span class=\"n4-chev\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 5l7 7-7 7\"/></svg></span><span class=\"n4-cs\">Last 30 days</span><div class=\"n4-scs\"><div><span><i class=\"n4-dot\"></i>Today</span><b class=\"n4-cc\">65.3<small>kg</small></b></div><div><span><i class=\"n4-dot n4-g\"></i>Average</span><b>64.9<small>kg</small></b></div></div><svg class=\"n4-scg\" viewBox=\"0 0 318 188\" preserveAspectRatio=\"none\" width=\"100%\" height=\"188\"><defs><linearGradient id=\"n4scf\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"var(--c)\" stop-opacity=\".26\"/><stop offset=\"1\" stop-color=\"var(--c)\" stop-opacity=\"0\"/></linearGradient></defs><path d=\"M4.0 112.9 C5.8 111.6 11.1 104.7 14.7 104.7 C18.3 104.7 21.8 110.2 25.4 112.9 C28.9 115.7 32.5 121.2 36.1 121.2 C39.6 121.2 43.2 114.3 46.8 112.9 C50.3 111.6 53.9 117.1 57.4 112.9 C61.0 108.8 64.6 93.7 68.1 88.2 C71.7 82.7 75.3 80.0 78.8 80.0 C82.4 80.0 80.6 85.5 89.5 88.2 C98.4 91.0 123.4 96.5 132.3 96.5 C141.2 96.5 139.4 92.4 143.0 88.2 C146.5 84.1 146.5 75.9 153.7 71.8 C160.8 67.6 178.6 63.5 185.7 63.5 C192.9 63.5 192.9 71.8 196.4 71.8 C200.0 71.8 203.5 63.5 207.1 63.5 C210.7 63.5 214.2 70.4 217.8 71.8 C221.4 73.1 224.9 74.5 228.5 71.8 C232.0 69.0 235.6 56.7 239.2 55.3 C242.7 53.9 246.3 60.8 249.9 63.5 C253.4 66.3 257.0 73.1 260.6 71.8 C264.1 70.4 267.7 56.7 271.2 55.3 C274.8 53.9 278.4 63.5 281.9 63.5 C285.5 63.5 289.1 59.4 292.6 55.3 C296.2 51.2 299.7 40.2 303.3 38.8 C306.9 37.5 312.2 45.7 314.0 47.1 L314.0 160 L4.0 160 Z\" fill=\"url(#n4scf)\"/><path d=\"M4.0 112.9 C5.8 112.3 11.1 109.3 14.7 108.8 C18.3 108.4 21.8 109.5 25.4 110.2 C28.9 110.9 32.5 112.5 36.1 112.9 C39.6 113.4 43.2 112.9 46.8 112.9 C50.3 112.9 53.9 113.5 57.4 112.9 C61.0 112.4 64.6 110.8 68.1 109.4 C71.7 108.0 75.3 105.9 78.8 104.7 C82.4 103.5 80.6 103.1 89.5 102.4 C98.4 101.6 123.4 101.2 132.3 100.0 C141.2 98.8 139.4 97.1 143.0 95.3 C146.5 93.5 146.5 91.6 153.7 89.4 C160.8 87.3 178.6 83.9 185.7 82.4 C192.9 80.8 192.9 80.8 196.4 80.0 C200.0 79.2 203.5 78.4 207.1 77.6 C210.7 76.9 214.2 76.3 217.8 75.3 C221.4 74.3 224.9 73.1 228.5 71.8 C232.0 70.4 235.6 68.0 239.2 67.1 C242.7 66.1 246.3 65.9 249.9 65.9 C253.4 65.9 257.0 67.3 260.6 67.1 C264.1 66.9 267.7 65.1 271.2 64.7 C274.8 64.3 278.4 65.1 281.9 64.7 C285.5 64.3 289.1 63.5 292.6 62.4 C296.2 61.2 299.7 58.6 303.3 57.6 C306.9 56.7 312.2 56.7 314.0 56.5\" fill=\"none\" stroke=\"rgba(235,235,245,.42)\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M4.0 112.9 C5.8 111.6 11.1 104.7 14.7 104.7 C18.3 104.7 21.8 110.2 25.4 112.9 C28.9 115.7 32.5 121.2 36.1 121.2 C39.6 121.2 43.2 114.3 46.8 112.9 C50.3 111.6 53.9 117.1 57.4 112.9 C61.0 108.8 64.6 93.7 68.1 88.2 C71.7 82.7 75.3 80.0 78.8 80.0 C82.4 80.0 80.6 85.5 89.5 88.2 C98.4 91.0 123.4 96.5 132.3 96.5 C141.2 96.5 139.4 92.4 143.0 88.2 C146.5 84.1 146.5 75.9 153.7 71.8 C160.8 67.6 178.6 63.5 185.7 63.5 C192.9 63.5 192.9 71.8 196.4 71.8 C200.0 71.8 203.5 63.5 207.1 63.5 C210.7 63.5 214.2 70.4 217.8 71.8 C221.4 73.1 224.9 74.5 228.5 71.8 C232.0 69.0 235.6 56.7 239.2 55.3 C242.7 53.9 246.3 60.8 249.9 63.5 C253.4 66.3 257.0 73.1 260.6 71.8 C264.1 70.4 267.7 56.7 271.2 55.3 C274.8 53.9 278.4 63.5 281.9 63.5 C285.5 63.5 289.1 59.4 292.6 55.3 C296.2 51.2 299.7 40.2 303.3 38.8 C306.9 37.5 312.2 45.7 314.0 47.1\" fill=\"none\" stroke=\"var(--c)\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"314.0\" cy=\"56.5\" r=\"3.6\" fill=\"#8E8E93\" stroke=\"#1C1C1E\" stroke-width=\"2\"/><circle cx=\"314.0\" cy=\"47.1\" r=\"4.6\" fill=\"var(--c)\" stroke=\"#1C1C1E\" stroke-width=\"2\"/><line x1=\"4.0\" x2=\"4.0\" y1=\"161.0\" y2=\"169.0\" stroke=\"rgba(235,235,245,.45)\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><circle cx=\"14.7\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"25.4\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"36.1\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"46.8\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"57.4\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"68.1\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"78.8\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"89.5\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"100.2\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"110.9\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"121.6\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"132.3\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"143.0\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"153.7\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><line x1=\"164.3\" x2=\"164.3\" y1=\"161.0\" y2=\"169.0\" stroke=\"rgba(235,235,245,.45)\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><circle cx=\"175.0\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"185.7\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"196.4\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"207.1\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"217.8\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"228.5\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"239.2\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"249.9\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"260.6\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"271.2\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"281.9\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"292.6\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"303.3\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><line x1=\"314.0\" x2=\"314.0\" y1=\"161.0\" y2=\"169.0\" stroke=\"rgba(235,235,245,.45)\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><text x=\"3.0\" y=\"183\" class=\"n4-sct\">13 Nov</text><text x=\"164.3\" y=\"183\" class=\"n4-sct\" text-anchor=\"middle\">28 Nov</text><text x=\"315.0\" y=\"183\" class=\"n4-sct\" text-anchor=\"end\">12 Dec</text></svg></a><!--/c--><!--end--></div></div>","c":"","i":null},"n4score":{"h":"<div class=\"n4-snav\"><a class=\"n4-circ\" data-a=\"pageBack\" aria-label=\"Back\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 5l-7 7 7 7\"/></svg></a><div class=\"n4-tt\">@TITLE@</div><div class=\"n4-caps\"><i data-a=\"n4cal\" aria-label=\"Calendar\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3.5\" y=\"5\" width=\"17\" height=\"15\" rx=\"2.5\"/><path d=\"M3.5 9.5h17M8 3v4M16 3v4\"/><path d=\"M7.5 13h1M11.5 13h1M15.5 13h1M7.5 16.5h1M11.5 16.5h1\" stroke-width=\"2\"/></svg></i><i data-a=\"n4share\" aria-label=\"Share\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 15V3\"/><path d=\"M8 7l4-4 4 4\"/><path d=\"M6 11H5.5A1.5 1.5 0 0 0 4 12.5v7A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5H18\"/></svg></i></div></div><div class=\"n4-swk n4-k-score\">@WEEK@</div><div id=\"n4day\" class=\"n4-dayb\"><div class=\"n4-sbig\">@DIAL@</div><div class=\"n4-blk n4-k-score\"><span class=\"n4-bl\">Training score</span><b class=\"n4-bn n4-cc\">@SCORE@/100</b></div><div class=\"n4-sg\"><div class=\"n4-g2\"><a class=\"n4-card n4-mini n4-k-sets\" data-a=\"n4go\" data-k=\"n4sets\"><b class=\"n4-ct\">Sets</b><span class=\"n4-chev\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 5l7 7-7 7\"/></svg></span><span class=\"n4-cs\">@DAYW@</span><b class=\"n4-big n4-cc\">@SETS@</b>@BODY@</a><a class=\"n4-card n4-mini n4-k-ex\" data-a=\"n4go\" data-k=\"n4ex\"><b class=\"n4-ct\">Exercises</b><span class=\"n4-chev\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 5l7 7-7 7\"/></svg></span><span class=\"n4-cs\">@DAYW@</span><b class=\"n4-big n4-cc\">@EXN@</b>@EXD@</a></div></div><div class=\"n4-blk n4-kopen n4-k-move\">@MOVE@</div><div class=\"n4-two\"><div class=\"n4-k-steps\"><span class=\"n4-bl\">Steps</span><b class=\"n4-bn n4-q\">@STEPS@</b></div><div class=\"n4-k-dist\"><span class=\"n4-bl\">Distance</span><b class=\"n4-bn n4-q\">@DIST@<i>KM</i></b></div></div><div class=\"n4-two n4-one n4-k-elev\"><div><span class=\"n4-bl\">Elevation gain</span><b class=\"n4-bn n4-q\">@ELEV@<i>M</i></b></div></div><div style=\"height:40px\"></div></div>","c":"","i":null},"n4sets":{"h":"<div class=\"n4-pg n4-glow n4-k-sets\"><div class=\"n4-nav\"><a class=\"n4-circ\" data-a=\"pageBack\" aria-label=\"Back\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 5l-7 7 7 7\"/></svg></a><h1>Sets</h1><span class=\"n4-sp\"></span></div><div id=\"app\"></div></div>","c":"","i":{"unit":"sets","def_":"W","ranges":{"D":{"kind":"bars","label":"Total","value":"17","bars":[0,0,0,0,0,0,0,11,6,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"max":12,"ticks":[0,6.0,12],"bw":0.7,"vl":[0,0.25,0.5,0.75,1],"xl":[{"x":0.0,"t":"12 am"},{"x":0.25,"t":"6 am"},{"x":0.5,"t":"12 pm"},{"x":0.75,"t":"6 pm"}],"tips":["0:00 to 1:00","1:00 to 2:00","2:00 to 3:00","3:00 to 4:00","4:00 to 5:00","5:00 to 6:00","6:00 to 7:00","7:00 to 8:00","8:00 to 9:00","9:00 to 10:00","10:00 to 11:00","11:00 to 12:00","12:00 to 13:00","13:00 to 14:00","14:00 to 15:00","15:00 to 16:00","16:00 to 17:00","17:00 to 18:00","18:00 to 19:00","19:00 to 20:00","20:00 to 21:00","21:00 to 22:00","22:00 to 23:00","23:00 to 24:00"]},"W":{"kind":"bars","label":"Total","value":"119","bars":[14,16,18,20,15,19,17],"max":24,"ticks":[0,12.0,24],"bw":0.7,"vl":[0.0,0.14285714285714285,0.2857142857142857,0.42857142857142855,0.5714285714285714,0.7142857142857143,0.8571428571428571,1.0],"xl":[{"x":0.0,"t":"Sun","on":false},{"x":0.14285714285714285,"t":"Mon","on":false},{"x":0.2857142857142857,"t":"Tue","on":false},{"x":0.42857142857142855,"t":"Wed","on":false},{"x":0.5714285714285714,"t":"Thu","on":false},{"x":0.7142857142857143,"t":"Fri","on":false},{"x":0.8571428571428571,"t":"Sat","on":true}],"tips":["Sun 6 Dec","Mon 7 Dec","Tue 8 Dec","Wed 9 Dec","Thu 10 Dec","Fri 11 Dec","Sat 12 Dec"]},"M":{"kind":"bars","label":"Total","value":"330","bars":[16,0,16,13,16,0,16,0,12,15,14,14,15,15,12,0,0,0,0,9,12,16,0,14,16,18,20,15,19,17],"max":24,"ticks":[0,12.0,24],"bw":0.66,"vl":[0.06666666666666667,0.3,0.5333333333333333,0.7666666666666667,1],"xl":[{"x":0.06666666666666667,"t":"15"},{"x":0.3,"t":"22"},{"x":0.5333333333333333,"t":"29"},{"x":0.7666666666666667,"t":"6"}],"tips":["Fri 13 Nov","Sat 14 Nov","Sun 15 Nov","Mon 16 Nov","Tue 17 Nov","Wed 18 Nov","Thu 19 Nov","Fri 20 Nov","Sat 21 Nov","Sun 22 Nov","Mon 23 Nov","Tue 24 Nov","Wed 25 Nov","Thu 26 Nov","Fri 27 Nov","Sat 28 Nov","Sun 29 Nov","Mon 30 Nov","Tue 1 Dec","Wed 2 Dec","Thu 3 Dec","Fri 4 Dec","Sat 5 Dec","Sun 6 Dec","Mon 7 Dec","Tue 8 Dec","Wed 9 Dec","Thu 10 Dec","Fri 11 Dec","Sat 12 Dec"],"avg":{"v":11.0,"label":"Daily average","text":"11.0","from":0}},"6M":{"kind":"bars","label":"Total","value":"695","bars":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,42,55,56,41,28,70,89,73,85,37,119],"max":160,"ticks":[0,80.0,160],"bw":0.66,"vl":[0.0,0.11538461538461539,0.2692307692307692,0.46153846153846156,0.6153846153846154,0.7692307692307693,0.9615384615384616,1],"xl":[{"x":0.0,"t":"J"},{"x":0.11538461538461539,"t":"J"},{"x":0.2692307692307692,"t":"A"},{"x":0.46153846153846156,"t":"S"},{"x":0.6153846153846154,"t":"O"},{"x":0.7692307692307693,"t":"N"},{"x":0.9615384615384616,"t":"D"}],"tips":["Week of 14 Jun","Week of 21 Jun","Week of 28 Jun","Week of 5 Jul","Week of 12 Jul","Week of 19 Jul","Week of 26 Jul","Week of 2 Aug","Week of 9 Aug","Week of 16 Aug","Week of 23 Aug","Week of 30 Aug","Week of 6 Sep","Week of 13 Sep","Week of 20 Sep","Week of 27 Sep","Week of 4 Oct","Week of 11 Oct","Week of 18 Oct","Week of 25 Oct","Week of 1 Nov","Week of 8 Nov","Week of 15 Nov","Week of 22 Nov","Week of 29 Nov","Week of 6 Dec"],"avg":{"v":63.18181818181818,"label":"Weekly average","text":"63.2","from":15}},"Y":{"kind":"bars","label":"Total","value":"695","bars":[0,0,0,0,0,0,0,0,0,222,317,156],"max":400,"ticks":[0,200.0,400],"bw":0.62,"vl":[0.0,0.08333333333333333,0.16666666666666666,0.25,0.3333333333333333,0.4166666666666667,0.5,0.5833333333333334,0.6666666666666666,0.75,0.8333333333333334,0.9166666666666666,1.0],"xl":[{"x":0.0,"t":"J"},{"x":0.08333333333333333,"t":"F"},{"x":0.16666666666666666,"t":"M"},{"x":0.25,"t":"A"},{"x":0.3333333333333333,"t":"M"},{"x":0.4166666666666667,"t":"J"},{"x":0.5,"t":"J"},{"x":0.5833333333333334,"t":"A"},{"x":0.6666666666666666,"t":"S"},{"x":0.75,"t":"O"},{"x":0.8333333333333334,"t":"N"},{"x":0.9166666666666666,"t":"D"}],"tips":["Jan 2026","Feb 2026","Mar 2026","Apr 2026","May 2026","Jun 2026","Jul 2026","Aug 2026","Sep 2026","Oct 2026","Nov 2026","Dec 2026"],"avg":{"v":231.66666666666666,"label":"Monthly average","text":"231.7","from":9}},"W_m":{"kind":"bars","label":"Total","value":"105","bars":[16,18,20,15,19,17,0],"max":24,"ticks":[0,12.0,24],"bw":0.7,"vl":[0.0,0.14285714285714285,0.2857142857142857,0.42857142857142855,0.5714285714285714,0.7142857142857143,0.8571428571428571,1.0],"xl":[{"x":0.0,"t":"Mon","on":false},{"x":0.14285714285714285,"t":"Tue","on":false},{"x":0.2857142857142857,"t":"Wed","on":false},{"x":0.42857142857142855,"t":"Thu","on":false},{"x":0.5714285714285714,"t":"Fri","on":false},{"x":0.7142857142857143,"t":"Sat","on":true},{"x":0.8571428571428571,"t":"Sun","on":false}],"tips":["Mon 7 Dec","Tue 8 Dec","Wed 9 Dec","Thu 10 Dec","Fri 11 Dec","Sat 12 Dec","Sun 13 Dec"]},"M_m":{"kind":"bars","label":"Total","value":"330","bars":[16,0,16,13,16,0,16,0,12,15,14,14,15,15,12,0,0,0,0,9,12,16,0,14,16,18,20,15,19,17],"max":24,"ticks":[0,12.0,24],"bw":0.66,"vl":[0.1,0.3333333333333333,0.5666666666666667,0.8,1],"xl":[{"x":0.1,"t":"16"},{"x":0.3333333333333333,"t":"23"},{"x":0.5666666666666667,"t":"30"},{"x":0.8,"t":"7"}],"tips":["Fri 13 Nov","Sat 14 Nov","Sun 15 Nov","Mon 16 Nov","Tue 17 Nov","Wed 18 Nov","Thu 19 Nov","Fri 20 Nov","Sat 21 Nov","Sun 22 Nov","Mon 23 Nov","Tue 24 Nov","Wed 25 Nov","Thu 26 Nov","Fri 27 Nov","Sat 28 Nov","Sun 29 Nov","Mon 30 Nov","Tue 1 Dec","Wed 2 Dec","Thu 3 Dec","Fri 4 Dec","Sat 5 Dec","Sun 6 Dec","Mon 7 Dec","Tue 8 Dec","Wed 9 Dec","Thu 10 Dec","Fri 11 Dec","Sat 12 Dec"],"avg":{"v":11.0,"label":"Daily average","text":"11.0","from":0}},"6M_m":{"kind":"bars","label":"Total","value":"695","bars":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,42,55,56,41,42,71,90,72,70,51,105],"max":120,"ticks":[0,60.0,120],"bw":0.66,"vl":[0.0,0.11538461538461539,0.2692307692307692,0.46153846153846156,0.6153846153846154,0.7692307692307693,0.9615384615384616,1],"xl":[{"x":0.0,"t":"J"},{"x":0.11538461538461539,"t":"J"},{"x":0.2692307692307692,"t":"A"},{"x":0.46153846153846156,"t":"S"},{"x":0.6153846153846154,"t":"O"},{"x":0.7692307692307693,"t":"N"},{"x":0.9615384615384616,"t":"D"}],"tips":["Week of 15 Jun","Week of 22 Jun","Week of 29 Jun","Week of 6 Jul","Week of 13 Jul","Week of 20 Jul","Week of 27 Jul","Week of 3 Aug","Week of 10 Aug","Week of 17 Aug","Week of 24 Aug","Week of 31 Aug","Week of 7 Sep","Week of 14 Sep","Week of 21 Sep","Week of 28 Sep","Week of 5 Oct","Week of 12 Oct","Week of 19 Oct","Week of 26 Oct","Week of 2 Nov","Week of 9 Nov","Week of 16 Nov","Week of 23 Nov","Week of 30 Nov","Week of 7 Dec"],"avg":{"v":63.18181818181818,"label":"Weekly average","text":"63.2","from":15}}},"avgRanges":["M","6M","Y"],"below":{"D":"<h2 class=\"n4-sh\">Today</h2><div class=\"n4-list\"><div class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-slegs.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Legs C</b><span>12 Dec, 62 min</span></div><em>17 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></div></div><h2 class=\"n4-sh\">Exercises</h2><div class=\"n4-list\"><a data-a=\"n4exd\" data-x=\"Back squat\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-quads.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Back squat</b><span>Legs C</span></div><em>5 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a data-a=\"n4exd\" data-x=\"Leg press\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-quads.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Leg press</b><span>Legs C</span></div><em>3 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a data-a=\"n4exd\" data-x=\"Romanian deadlift\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-hams.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Romanian deadlift</b><span>Legs C</span></div><em>3 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a data-a=\"n4exd\" data-x=\"Lying leg curl\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-hams.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Lying leg curl</b><span>Legs C</span></div><em>3 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a data-a=\"n4exd\" data-x=\"Standing calf raise\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-calves.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Standing calf raise</b><span>Legs C</span></div><em>3 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a></div>","all":"<h2 class=\"n4-sh\">Sessions</h2><div class=\"n4-list\"><div class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-slegs.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Legs C</b><span>12 Dec, 62 min</span></div><em>17 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></div><div class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-spush.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Push B</b><span>11 Dec, 60 min</span></div><em>19 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></div><div class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-slegs.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Legs B</b><span>10 Dec, 55 min</span></div><em>15 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></div><div class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-spull.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Pull A</b><span>9 Dec, 61 min</span></div><em>20 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></div><div class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-spush.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Push A</b><span>8 Dec, 58 min</span></div><em>18 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></div><div class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-slegs.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Legs A</b><span>7 Dec, 64 min</span></div><em>16 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></div><div class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-slegs.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Legs B</b><span>6 Dec, 53 min</span></div><em>14 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></div></div>"},"def":"W"}},"n4ex":{"h":"<div class=\"n4-pg n4-glow n4-k-ex\"><div class=\"n4-nav\"><a class=\"n4-circ\" data-a=\"pageBack\" aria-label=\"Back\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 5l-7 7 7 7\"/></svg></a><h1>Exercises</h1><span class=\"n4-sp\"></span></div><div id=\"app\"></div></div>","c":"","i":{"unit":"exercises","ranges":{"D":{"kind":"bars","label":"Total","value":"5","bars":[0,0,0,0,0,0,0,3,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"max":4,"ticks":[0,2.0,4],"bw":0.7,"vl":[0,0.25,0.5,0.75,1],"xl":[{"x":0.0,"t":"12 am"},{"x":0.25,"t":"6 am"},{"x":0.5,"t":"12 pm"},{"x":0.75,"t":"6 pm"}],"tips":["0:00 to 1:00","1:00 to 2:00","2:00 to 3:00","3:00 to 4:00","4:00 to 5:00","5:00 to 6:00","6:00 to 7:00","7:00 to 8:00","8:00 to 9:00","9:00 to 10:00","10:00 to 11:00","11:00 to 12:00","12:00 to 13:00","13:00 to 14:00","14:00 to 15:00","15:00 to 16:00","16:00 to 17:00","17:00 to 18:00","18:00 to 19:00","19:00 to 20:00","20:00 to 21:00","21:00 to 22:00","22:00 to 23:00","23:00 to 24:00"]},"W":{"kind":"bars","label":"Total","value":"37","bars":[6,5,5,6,5,5,5],"max":8,"ticks":[0,4.0,8],"bw":0.7,"vl":[0.0,0.14285714285714285,0.2857142857142857,0.42857142857142855,0.5714285714285714,0.7142857142857143,0.8571428571428571,1.0],"xl":[{"x":0.0,"t":"Sun","on":false},{"x":0.14285714285714285,"t":"Mon","on":false},{"x":0.2857142857142857,"t":"Tue","on":false},{"x":0.42857142857142855,"t":"Wed","on":false},{"x":0.5714285714285714,"t":"Thu","on":false},{"x":0.7142857142857143,"t":"Fri","on":false},{"x":0.8571428571428571,"t":"Sat","on":true}],"tips":["Sun 6 Dec","Mon 7 Dec","Tue 8 Dec","Wed 9 Dec","Thu 10 Dec","Fri 11 Dec","Sat 12 Dec"]},"M":{"kind":"bars","label":"Total","value":"130","bars":[7,0,7,6,7,0,7,0,5,7,6,6,7,7,5,0,0,0,0,4,5,7,0,6,5,5,6,5,5,5],"max":8,"ticks":[0,4.0,8],"bw":0.66,"vl":[0.06666666666666667,0.3,0.5333333333333333,0.7666666666666667,1],"xl":[{"x":0.06666666666666667,"t":"15"},{"x":0.3,"t":"22"},{"x":0.5333333333333333,"t":"29"},{"x":0.7666666666666667,"t":"6"}],"tips":["Fri 13 Nov","Sat 14 Nov","Sun 15 Nov","Mon 16 Nov","Tue 17 Nov","Wed 18 Nov","Thu 19 Nov","Fri 20 Nov","Sat 21 Nov","Sun 22 Nov","Mon 23 Nov","Tue 24 Nov","Wed 25 Nov","Thu 26 Nov","Fri 27 Nov","Sat 28 Nov","Sun 29 Nov","Mon 30 Nov","Tue 1 Dec","Wed 2 Dec","Thu 3 Dec","Fri 4 Dec","Sat 5 Dec","Sun 6 Dec","Mon 7 Dec","Tue 8 Dec","Wed 9 Dec","Thu 10 Dec","Fri 11 Dec","Sat 12 Dec"],"avg":{"v":4.333333333333333,"label":"Daily average","text":"4.3","from":0}},"6M":{"kind":"bars","label":"Total","value":"289","bars":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,18,24,24,18,12,31,39,32,38,16,37],"max":50,"ticks":[0,25.0,50],"bw":0.66,"vl":[0.0,0.11538461538461539,0.2692307692307692,0.46153846153846156,0.6153846153846154,0.7692307692307693,0.9615384615384616,1],"xl":[{"x":0.0,"t":"J"},{"x":0.11538461538461539,"t":"J"},{"x":0.2692307692307692,"t":"A"},{"x":0.46153846153846156,"t":"S"},{"x":0.6153846153846154,"t":"O"},{"x":0.7692307692307693,"t":"N"},{"x":0.9615384615384616,"t":"D"}],"tips":["Week of 14 Jun","Week of 21 Jun","Week of 28 Jun","Week of 5 Jul","Week of 12 Jul","Week of 19 Jul","Week of 26 Jul","Week of 2 Aug","Week of 9 Aug","Week of 16 Aug","Week of 23 Aug","Week of 30 Aug","Week of 6 Sep","Week of 13 Sep","Week of 20 Sep","Week of 27 Sep","Week of 4 Oct","Week of 11 Oct","Week of 18 Oct","Week of 25 Oct","Week of 1 Nov","Week of 8 Nov","Week of 15 Nov","Week of 22 Nov","Week of 29 Nov","Week of 6 Dec"],"avg":{"v":26.272727272727273,"label":"Weekly average","text":"26.3","from":15}},"Y":{"kind":"bars","label":"Total","value":"289","bars":[0,0,0,0,0,0,0,0,0,96,140,53],"max":160,"ticks":[0,80.0,160],"bw":0.62,"vl":[0.0,0.08333333333333333,0.16666666666666666,0.25,0.3333333333333333,0.4166666666666667,0.5,0.5833333333333334,0.6666666666666666,0.75,0.8333333333333334,0.9166666666666666,1.0],"xl":[{"x":0.0,"t":"J"},{"x":0.08333333333333333,"t":"F"},{"x":0.16666666666666666,"t":"M"},{"x":0.25,"t":"A"},{"x":0.3333333333333333,"t":"M"},{"x":0.4166666666666667,"t":"J"},{"x":0.5,"t":"J"},{"x":0.5833333333333334,"t":"A"},{"x":0.6666666666666666,"t":"S"},{"x":0.75,"t":"O"},{"x":0.8333333333333334,"t":"N"},{"x":0.9166666666666666,"t":"D"}],"tips":["Jan 2026","Feb 2026","Mar 2026","Apr 2026","May 2026","Jun 2026","Jul 2026","Aug 2026","Sep 2026","Oct 2026","Nov 2026","Dec 2026"],"avg":{"v":96.33333333333333,"label":"Monthly average","text":"96.3","from":9}},"W_m":{"kind":"bars","label":"Total","value":"31","bars":[5,5,6,5,5,5,0],"max":8,"ticks":[0,4.0,8],"bw":0.7,"vl":[0.0,0.14285714285714285,0.2857142857142857,0.42857142857142855,0.5714285714285714,0.7142857142857143,0.8571428571428571,1.0],"xl":[{"x":0.0,"t":"Mon","on":false},{"x":0.14285714285714285,"t":"Tue","on":false},{"x":0.2857142857142857,"t":"Wed","on":false},{"x":0.42857142857142855,"t":"Thu","on":false},{"x":0.5714285714285714,"t":"Fri","on":false},{"x":0.7142857142857143,"t":"Sat","on":true},{"x":0.8571428571428571,"t":"Sun","on":false}],"tips":["Mon 7 Dec","Tue 8 Dec","Wed 9 Dec","Thu 10 Dec","Fri 11 Dec","Sat 12 Dec","Sun 13 Dec"]},"M_m":{"kind":"bars","label":"Total","value":"130","bars":[7,0,7,6,7,0,7,0,5,7,6,6,7,7,5,0,0,0,0,4,5,7,0,6,5,5,6,5,5,5],"max":8,"ticks":[0,4.0,8],"bw":0.66,"vl":[0.1,0.3333333333333333,0.5666666666666667,0.8,1],"xl":[{"x":0.1,"t":"16"},{"x":0.3333333333333333,"t":"23"},{"x":0.5666666666666667,"t":"30"},{"x":0.8,"t":"7"}],"tips":["Fri 13 Nov","Sat 14 Nov","Sun 15 Nov","Mon 16 Nov","Tue 17 Nov","Wed 18 Nov","Thu 19 Nov","Fri 20 Nov","Sat 21 Nov","Sun 22 Nov","Mon 23 Nov","Tue 24 Nov","Wed 25 Nov","Thu 26 Nov","Fri 27 Nov","Sat 28 Nov","Sun 29 Nov","Mon 30 Nov","Tue 1 Dec","Wed 2 Dec","Thu 3 Dec","Fri 4 Dec","Sat 5 Dec","Sun 6 Dec","Mon 7 Dec","Tue 8 Dec","Wed 9 Dec","Thu 10 Dec","Fri 11 Dec","Sat 12 Dec"],"avg":{"v":4.333333333333333,"label":"Daily average","text":"4.3","from":0}},"6M_m":{"kind":"bars","label":"Total","value":"289","bars":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,18,24,24,18,18,32,39,32,31,22,31],"max":50,"ticks":[0,25.0,50],"bw":0.66,"vl":[0.0,0.11538461538461539,0.2692307692307692,0.46153846153846156,0.6153846153846154,0.7692307692307693,0.9615384615384616,1],"xl":[{"x":0.0,"t":"J"},{"x":0.11538461538461539,"t":"J"},{"x":0.2692307692307692,"t":"A"},{"x":0.46153846153846156,"t":"S"},{"x":0.6153846153846154,"t":"O"},{"x":0.7692307692307693,"t":"N"},{"x":0.9615384615384616,"t":"D"}],"tips":["Week of 15 Jun","Week of 22 Jun","Week of 29 Jun","Week of 6 Jul","Week of 13 Jul","Week of 20 Jul","Week of 27 Jul","Week of 3 Aug","Week of 10 Aug","Week of 17 Aug","Week of 24 Aug","Week of 31 Aug","Week of 7 Sep","Week of 14 Sep","Week of 21 Sep","Week of 28 Sep","Week of 5 Oct","Week of 12 Oct","Week of 19 Oct","Week of 26 Oct","Week of 2 Nov","Week of 9 Nov","Week of 16 Nov","Week of 23 Nov","Week of 30 Nov","Week of 7 Dec"],"avg":{"v":26.272727272727273,"label":"Weekly average","text":"26.3","from":15}}},"avgRanges":["M","6M","Y"],"below":{"D":"<h2 class=\"n4-sh\">Done today</h2><div class=\"n4-list\"><a data-a=\"n4exd\" data-x=\"Back squat\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-quads.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Back squat</b><span>Legs C</span></div><em>5 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a data-a=\"n4exd\" data-x=\"Leg press\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-quads.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Leg press</b><span>Legs C</span></div><em>3 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a data-a=\"n4exd\" data-x=\"Romanian deadlift\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-hams.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Romanian deadlift</b><span>Legs C</span></div><em>3 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a data-a=\"n4exd\" data-x=\"Lying leg curl\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-hams.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Lying leg curl</b><span>Legs C</span></div><em>3 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a data-a=\"n4exd\" data-x=\"Standing calf raise\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-calves.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Standing calf raise</b><span>Legs C</span></div><em>3 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a></div>","all":"<h2 class=\"n4-sh\">Done this week</h2><div class=\"n4-list\"><a data-a=\"n4exd\" data-x=\"Back squat\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-quads.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Back squat</b><span>Legs A, Legs B, Legs C</span></div><em>13 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a data-a=\"n4exd\" data-x=\"Leg press\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-quads.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Leg press</b><span>Legs A, Legs B, Legs C</span></div><em>9 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a data-a=\"n4exd\" data-x=\"Romanian deadlift\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-hams.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Romanian deadlift</b><span>Legs A, Legs B, Legs C</span></div><em>9 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a data-a=\"n4exd\" data-x=\"Lying leg curl\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-hams.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Lying leg curl</b><span>Legs A, Legs B, Legs C</span></div><em>8 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a data-a=\"n4exd\" data-x=\"Standing calf raise\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-calves.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Standing calf raise</b><span>Legs A, Legs B, Legs C</span></div><em>9 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a data-a=\"n4exd\" data-x=\"Incline dumbbell press\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-upchest.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Incline dumbbell press</b><span>Push A, Push B</span></div><em>8 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a data-a=\"n4exd\" data-x=\"Flat bench press\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-midchest.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Flat bench press</b><span>Push A, Push B</span></div><em>8 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a data-a=\"n4exd\" data-x=\"Seated dumbbell shoulder press\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-frontdelts.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Seated dumbbell shoulder press</b><span>Push A, Push B</span></div><em>6 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a data-a=\"n4exd\" data-x=\"Cable lateral raise\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-sidedelts.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Cable lateral raise</b><span>Push A, Push B</span></div><em>9 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a data-a=\"n4exd\" data-x=\"Overhead cable triceps extension\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-triceps.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Overhead cable triceps extension</b><span>Push A, Push B</span></div><em>6 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a data-a=\"n4exd\" data-x=\"Pull-ups\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-lats.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Pull-ups</b><span>Pull A</span></div><em>4 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a data-a=\"n4exd\" data-x=\"Lat pulldown\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-lats.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Lat pulldown</b><span>Pull A</span></div><em>4 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a data-a=\"n4exd\" data-x=\"Chest-supported row\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-upperback.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Chest-supported row</b><span>Pull A</span></div><em>4 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a data-a=\"n4exd\" data-x=\"Face pull\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-reardelts.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Face pull</b><span>Pull A</span></div><em>3 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a data-a=\"n4exd\" data-x=\"Incline dumbbell curl\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-biceps.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Incline dumbbell curl</b><span>Pull A</span></div><em>3 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a data-a=\"n4exd\" data-x=\"Preacher curl\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-biceps.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Preacher curl</b><span>Pull A</span></div><em>2 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a></div>"},"def":"W"}},"n4workouts":{"h":"<div class=\"n4-pg n4-glow n4-k-work\"><div class=\"n4-nav\"><a class=\"n4-circ\" data-a=\"pageBack\" aria-label=\"Back\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 5l-7 7 7 7\"/></svg></a><h1>Workouts</h1><span class=\"n4-sp\"></span></div><div id=\"app\"></div></div>","c":"","i":{"unit":"workouts","ranges":{"D":{"kind":"bars","label":"Total","value":"1","bars":[0,0,0,0,0,0,0,60,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"max":80,"ticks":[0,40.0,80],"bw":0.7,"vl":[0,0.25,0.5,0.75,1],"xl":[{"x":0.0,"t":"12 am"},{"x":0.25,"t":"6 am"},{"x":0.5,"t":"12 pm"},{"x":0.75,"t":"6 pm"}],"tips":["0:00 to 1:00","1:00 to 2:00","2:00 to 3:00","3:00 to 4:00","4:00 to 5:00","5:00 to 6:00","6:00 to 7:00","7:00 to 8:00","8:00 to 9:00","9:00 to 10:00","10:00 to 11:00","11:00 to 12:00","12:00 to 13:00","13:00 to 14:00","14:00 to 15:00","15:00 to 16:00","16:00 to 17:00","17:00 to 18:00","18:00 to 19:00","19:00 to 20:00","20:00 to 21:00","21:00 to 22:00","22:00 to 23:00","23:00 to 24:00"],"pu":"min"},"W":{"kind":"bars","label":"Total","value":"7","bars":[53,64,58,61,55,60,62],"max":80,"ticks":[0,40.0,80],"bw":0.7,"vl":[0.0,0.14285714285714285,0.2857142857142857,0.42857142857142855,0.5714285714285714,0.7142857142857143,0.8571428571428571,1.0],"xl":[{"x":0.0,"t":"Sun","on":false},{"x":0.14285714285714285,"t":"Mon","on":false},{"x":0.2857142857142857,"t":"Tue","on":false},{"x":0.42857142857142855,"t":"Wed","on":false},{"x":0.5714285714285714,"t":"Thu","on":false},{"x":0.7142857142857143,"t":"Fri","on":false},{"x":0.8571428571428571,"t":"Sat","on":true}],"tips":["Sun 6 Dec","Mon 7 Dec","Tue 8 Dec","Wed 9 Dec","Thu 10 Dec","Fri 11 Dec","Sat 12 Dec"],"pu":"min"},"M":{"kind":"bars","label":"Total","value":"22","bars":[43,0,56,69,45,0,58,0,71,47,60,73,49,62,38,0,0,0,0,51,64,40,0,53,64,58,61,55,60,62],"max":80,"ticks":[0,40.0,80],"bw":0.66,"vl":[0.06666666666666667,0.3,0.5333333333333333,0.7666666666666667,1],"xl":[{"x":0.06666666666666667,"t":"15"},{"x":0.3,"t":"22"},{"x":0.5333333333333333,"t":"29"},{"x":0.7666666666666667,"t":"6"}],"tips":["Fri 13 Nov","Sat 14 Nov","Sun 15 Nov","Mon 16 Nov","Tue 17 Nov","Wed 18 Nov","Thu 19 Nov","Fri 20 Nov","Sat 21 Nov","Sun 22 Nov","Mon 23 Nov","Tue 24 Nov","Wed 25 Nov","Thu 26 Nov","Fri 27 Nov","Sat 28 Nov","Sun 29 Nov","Mon 30 Nov","Tue 1 Dec","Wed 2 Dec","Thu 3 Dec","Fri 4 Dec","Sat 5 Dec","Sun 6 Dec","Mon 7 Dec","Tue 8 Dec","Wed 9 Dec","Thu 10 Dec","Fri 11 Dec","Sat 12 Dec"],"avg":{"v":41.3,"label":"Daily average","text":"41.3 min","from":0},"pu":"min"},"6M":{"kind":"bars","label":"Total","value":"48","bars":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2.55,3.35,3.73,2.92,2.0,4.78,5.37,4.98,5.48,2.58,6.88],"max":8,"ticks":[0,4.0,8],"bw":0.66,"vl":[0.0,0.11538461538461539,0.2692307692307692,0.46153846153846156,0.6153846153846154,0.7692307692307693,0.9615384615384616,1],"xl":[{"x":0.0,"t":"J"},{"x":0.11538461538461539,"t":"J"},{"x":0.2692307692307692,"t":"A"},{"x":0.46153846153846156,"t":"S"},{"x":0.6153846153846154,"t":"O"},{"x":0.7692307692307693,"t":"N"},{"x":0.9615384615384616,"t":"D"}],"tips":["Week of 14 Jun","Week of 21 Jun","Week of 28 Jun","Week of 5 Jul","Week of 12 Jul","Week of 19 Jul","Week of 26 Jul","Week of 2 Aug","Week of 9 Aug","Week of 16 Aug","Week of 23 Aug","Week of 30 Aug","Week of 6 Sep","Week of 13 Sep","Week of 20 Sep","Week of 27 Sep","Week of 4 Oct","Week of 11 Oct","Week of 18 Oct","Week of 25 Oct","Week of 1 Nov","Week of 8 Nov","Week of 15 Nov","Week of 22 Nov","Week of 29 Nov","Week of 6 Dec"],"avg":{"v":4.057575757575758,"label":"Weekly average","text":"4.1 hr","from":15},"pu":"hr"},"Y":{"kind":"bars","label":"Total","value":"48","bars":[0,0,0,0,0,0,0,0,0,14.55,20.62,9.47],"max":24,"ticks":[0,12.0,24],"bw":0.62,"vl":[0.0,0.08333333333333333,0.16666666666666666,0.25,0.3333333333333333,0.4166666666666667,0.5,0.5833333333333334,0.6666666666666666,0.75,0.8333333333333334,0.9166666666666666,1.0],"xl":[{"x":0.0,"t":"J"},{"x":0.08333333333333333,"t":"F"},{"x":0.16666666666666666,"t":"M"},{"x":0.25,"t":"A"},{"x":0.3333333333333333,"t":"M"},{"x":0.4166666666666667,"t":"J"},{"x":0.5,"t":"J"},{"x":0.5833333333333334,"t":"A"},{"x":0.6666666666666666,"t":"S"},{"x":0.75,"t":"O"},{"x":0.8333333333333334,"t":"N"},{"x":0.9166666666666666,"t":"D"}],"tips":["Jan 2026","Feb 2026","Mar 2026","Apr 2026","May 2026","Jun 2026","Jul 2026","Aug 2026","Sep 2026","Oct 2026","Nov 2026","Dec 2026"],"avg":{"v":14.877777777777778,"label":"Monthly average","text":"14.9 hr","from":9},"pu":"hr"},"W_m":{"kind":"bars","label":"Total","value":"6","bars":[64,58,61,55,60,62,0],"max":80,"ticks":[0,40.0,80],"bw":0.7,"vl":[0.0,0.14285714285714285,0.2857142857142857,0.42857142857142855,0.5714285714285714,0.7142857142857143,0.8571428571428571,1.0],"xl":[{"x":0.0,"t":"Mon","on":false},{"x":0.14285714285714285,"t":"Tue","on":false},{"x":0.2857142857142857,"t":"Wed","on":false},{"x":0.42857142857142855,"t":"Thu","on":false},{"x":0.5714285714285714,"t":"Fri","on":false},{"x":0.7142857142857143,"t":"Sat","on":true},{"x":0.8571428571428571,"t":"Sun","on":false}],"tips":["Mon 7 Dec","Tue 8 Dec","Wed 9 Dec","Thu 10 Dec","Fri 11 Dec","Sat 12 Dec","Sun 13 Dec"],"pu":"min"},"M_m":{"kind":"bars","label":"Total","value":"22","bars":[43,0,56,69,45,0,58,0,71,47,60,73,49,62,38,0,0,0,0,51,64,40,0,53,64,58,61,55,60,62],"max":80,"ticks":[0,40.0,80],"bw":0.66,"vl":[0.1,0.3333333333333333,0.5666666666666667,0.8,1],"xl":[{"x":0.1,"t":"16"},{"x":0.3333333333333333,"t":"23"},{"x":0.5666666666666667,"t":"30"},{"x":0.8,"t":"7"}],"tips":["Fri 13 Nov","Sat 14 Nov","Sun 15 Nov","Mon 16 Nov","Tue 17 Nov","Wed 18 Nov","Thu 19 Nov","Fri 20 Nov","Sat 21 Nov","Sun 22 Nov","Mon 23 Nov","Tue 24 Nov","Wed 25 Nov","Thu 26 Nov","Fri 27 Nov","Sat 28 Nov","Sun 29 Nov","Mon 30 Nov","Tue 1 Dec","Wed 2 Dec","Thu 3 Dec","Fri 4 Dec","Sat 5 Dec","Sun 6 Dec","Mon 7 Dec","Tue 8 Dec","Wed 9 Dec","Thu 10 Dec","Fri 11 Dec","Sat 12 Dec"],"avg":{"v":41.3,"label":"Daily average","text":"41.3 min","from":0},"pu":"min"},"6M_m":{"kind":"bars","label":"Total","value":"48","bars":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2.55,3.35,3.73,2.92,3.02,4.63,5.43,4.83,4.7,3.47,6.0],"max":8,"ticks":[0,4.0,8],"bw":0.66,"vl":[0.0,0.11538461538461539,0.2692307692307692,0.46153846153846156,0.6153846153846154,0.7692307692307693,0.9615384615384616,1],"xl":[{"x":0.0,"t":"J"},{"x":0.11538461538461539,"t":"J"},{"x":0.2692307692307692,"t":"A"},{"x":0.46153846153846156,"t":"S"},{"x":0.6153846153846154,"t":"O"},{"x":0.7692307692307693,"t":"N"},{"x":0.9615384615384616,"t":"D"}],"tips":["Week of 15 Jun","Week of 22 Jun","Week of 29 Jun","Week of 6 Jul","Week of 13 Jul","Week of 20 Jul","Week of 27 Jul","Week of 3 Aug","Week of 10 Aug","Week of 17 Aug","Week of 24 Aug","Week of 31 Aug","Week of 7 Sep","Week of 14 Sep","Week of 21 Sep","Week of 28 Sep","Week of 5 Oct","Week of 12 Oct","Week of 19 Oct","Week of 26 Oct","Week of 2 Nov","Week of 9 Nov","Week of 16 Nov","Week of 23 Nov","Week of 30 Nov","Week of 7 Dec"],"avg":{"v":4.057575757575758,"label":"Weekly average","text":"4.1 hr","from":15},"pu":"hr"}},"avgRanges":["M","6M","Y"],"below":{"all":"<h2 class=\"n4-sh\">Sessions</h2><div class=\"n4-list\"><div class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-slegs.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Legs C</b><span>12 Dec, 62 min</span></div><em>17 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></div><div class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-spush.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Push B</b><span>11 Dec, 60 min</span></div><em>19 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></div><div class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-slegs.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Legs B</b><span>10 Dec, 55 min</span></div><em>15 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></div><div class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-spull.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Pull A</b><span>9 Dec, 61 min</span></div><em>20 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></div><div class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-spush.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Push A</b><span>8 Dec, 58 min</span></div><em>18 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></div><div class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-slegs.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Legs A</b><span>7 Dec, 64 min</span></div><em>16 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></div><div class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-slegs.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Legs B</b><span>6 Dec, 53 min</span></div><em>14 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></div></div>"},"def":"W"}},"n4lats":{"h":"<div class=\"n4-pg n4-glow n4-k-body\"><div class=\"n4-nav\"><a class=\"n4-circ\" data-a=\"pageBack\" aria-label=\"Back\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 5l-7 7 7 7\"/></svg></a><h1>Lats</h1><span class=\"n4-sp\"></span></div><div id=\"app\"></div></div>","c":"","i":{"unit":"sets","ranges":{"D":{"kind":"bars","label":"Total","value":"0","bars":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"max":6,"ticks":[0,3.0,6],"bw":0.7,"vl":[0,0.25,0.5,0.75,1],"xl":[{"x":0.0,"t":"12 am"},{"x":0.25,"t":"6 am"},{"x":0.5,"t":"12 pm"},{"x":0.75,"t":"6 pm"}],"tips":["0:00 to 1:00","1:00 to 2:00","2:00 to 3:00","3:00 to 4:00","4:00 to 5:00","5:00 to 6:00","6:00 to 7:00","7:00 to 8:00","8:00 to 9:00","9:00 to 10:00","10:00 to 11:00","11:00 to 12:00","12:00 to 13:00","13:00 to 14:00","14:00 to 15:00","15:00 to 16:00","16:00 to 17:00","17:00 to 18:00","18:00 to 19:00","19:00 to 20:00","20:00 to 21:00","21:00 to 22:00","22:00 to 23:00","23:00 to 24:00"]},"W":{"kind":"bars","label":"Total","value":"8","bars":[0,0,0,8,0,0,0],"max":10,"ticks":[0,5.0,10],"bw":0.7,"vl":[0.0,0.14285714285714285,0.2857142857142857,0.42857142857142855,0.5714285714285714,0.7142857142857143,0.8571428571428571,1.0],"xl":[{"x":0.0,"t":"Sun","on":false},{"x":0.14285714285714285,"t":"Mon","on":false},{"x":0.2857142857142857,"t":"Tue","on":false},{"x":0.42857142857142855,"t":"Wed","on":false},{"x":0.5714285714285714,"t":"Thu","on":false},{"x":0.7142857142857143,"t":"Fri","on":false},{"x":0.8571428571428571,"t":"Sat","on":true}],"tips":["Sun 6 Dec","Mon 7 Dec","Tue 8 Dec","Wed 9 Dec","Thu 10 Dec","Fri 11 Dec","Sat 12 Dec"]},"M":{"kind":"bars","label":"Total","value":"36","bars":[0,0,0,5,0,0,0,0,5,0,0,6,0,0,5,0,0,0,0,0,0,7,0,0,0,0,8,0,0,0],"max":10,"ticks":[0,5.0,10],"bw":0.66,"vl":[0.06666666666666667,0.3,0.5333333333333333,0.7666666666666667,1],"xl":[{"x":0.06666666666666667,"t":"15"},{"x":0.3,"t":"22"},{"x":0.5333333333333333,"t":"29"},{"x":0.7666666666666667,"t":"6"}],"tips":["Fri 13 Nov","Sat 14 Nov","Sun 15 Nov","Mon 16 Nov","Tue 17 Nov","Wed 18 Nov","Thu 19 Nov","Fri 20 Nov","Sat 21 Nov","Sun 22 Nov","Mon 23 Nov","Tue 24 Nov","Wed 25 Nov","Thu 26 Nov","Fri 27 Nov","Sat 28 Nov","Sun 29 Nov","Mon 30 Nov","Tue 1 Dec","Wed 2 Dec","Thu 3 Dec","Fri 4 Dec","Sat 5 Dec","Sun 6 Dec","Mon 7 Dec","Tue 8 Dec","Wed 9 Dec","Thu 10 Dec","Fri 11 Dec","Sat 12 Dec"],"avg":{"v":1.3333333333333333,"label":"Daily average","text":"1.3","from":3}},"6M":{"kind":"bars","label":"Total","value":"91","bars":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,6,6,12,6,0,12,13,10,11,7,8],"max":16,"ticks":[0,8.0,16],"bw":0.66,"vl":[0.0,0.11538461538461539,0.2692307692307692,0.46153846153846156,0.6153846153846154,0.7692307692307693,0.9615384615384616,1],"xl":[{"x":0.0,"t":"J"},{"x":0.11538461538461539,"t":"J"},{"x":0.2692307692307692,"t":"A"},{"x":0.46153846153846156,"t":"S"},{"x":0.6153846153846154,"t":"O"},{"x":0.7692307692307693,"t":"N"},{"x":0.9615384615384616,"t":"D"}],"tips":["Week of 14 Jun","Week of 21 Jun","Week of 28 Jun","Week of 5 Jul","Week of 12 Jul","Week of 19 Jul","Week of 26 Jul","Week of 2 Aug","Week of 9 Aug","Week of 16 Aug","Week of 23 Aug","Week of 30 Aug","Week of 6 Sep","Week of 13 Sep","Week of 20 Sep","Week of 27 Sep","Week of 4 Oct","Week of 11 Oct","Week of 18 Oct","Week of 25 Oct","Week of 1 Nov","Week of 8 Nov","Week of 15 Nov","Week of 22 Nov","Week of 29 Nov","Week of 6 Dec"],"avg":{"v":8.272727272727273,"label":"Weekly average","text":"8.3","from":15}},"Y":{"kind":"bars","label":"Total","value":"91","bars":[0,0,0,0,0,0,0,0,0,30,46,15],"max":50,"ticks":[0,25.0,50],"bw":0.62,"vl":[0.0,0.08333333333333333,0.16666666666666666,0.25,0.3333333333333333,0.4166666666666667,0.5,0.5833333333333334,0.6666666666666666,0.75,0.8333333333333334,0.9166666666666666,1.0],"xl":[{"x":0.0,"t":"J"},{"x":0.08333333333333333,"t":"F"},{"x":0.16666666666666666,"t":"M"},{"x":0.25,"t":"A"},{"x":0.3333333333333333,"t":"M"},{"x":0.4166666666666667,"t":"J"},{"x":0.5,"t":"J"},{"x":0.5833333333333334,"t":"A"},{"x":0.6666666666666666,"t":"S"},{"x":0.75,"t":"O"},{"x":0.8333333333333334,"t":"N"},{"x":0.9166666666666666,"t":"D"}],"tips":["Jan 2026","Feb 2026","Mar 2026","Apr 2026","May 2026","Jun 2026","Jul 2026","Aug 2026","Sep 2026","Oct 2026","Nov 2026","Dec 2026"],"avg":{"v":30.333333333333332,"label":"Monthly average","text":"30.3","from":9}},"W_m":{"kind":"bars","label":"Total","value":"8","bars":[0,0,8,0,0,0,0],"max":10,"ticks":[0,5.0,10],"bw":0.7,"vl":[0.0,0.14285714285714285,0.2857142857142857,0.42857142857142855,0.5714285714285714,0.7142857142857143,0.8571428571428571,1.0],"xl":[{"x":0.0,"t":"Mon","on":false},{"x":0.14285714285714285,"t":"Tue","on":false},{"x":0.2857142857142857,"t":"Wed","on":false},{"x":0.42857142857142855,"t":"Thu","on":false},{"x":0.5714285714285714,"t":"Fri","on":false},{"x":0.7142857142857143,"t":"Sat","on":true},{"x":0.8571428571428571,"t":"Sun","on":false}],"tips":["Mon 7 Dec","Tue 8 Dec","Wed 9 Dec","Thu 10 Dec","Fri 11 Dec","Sat 12 Dec","Sun 13 Dec"]},"M_m":{"kind":"bars","label":"Total","value":"36","bars":[0,0,0,5,0,0,0,0,5,0,0,6,0,0,5,0,0,0,0,0,0,7,0,0,0,0,8,0,0,0],"max":10,"ticks":[0,5.0,10],"bw":0.66,"vl":[0.1,0.3333333333333333,0.5666666666666667,0.8,1],"xl":[{"x":0.1,"t":"16"},{"x":0.3333333333333333,"t":"23"},{"x":0.5666666666666667,"t":"30"},{"x":0.8,"t":"7"}],"tips":["Fri 13 Nov","Sat 14 Nov","Sun 15 Nov","Mon 16 Nov","Tue 17 Nov","Wed 18 Nov","Thu 19 Nov","Fri 20 Nov","Sat 21 Nov","Sun 22 Nov","Mon 23 Nov","Tue 24 Nov","Wed 25 Nov","Thu 26 Nov","Fri 27 Nov","Sat 28 Nov","Sun 29 Nov","Mon 30 Nov","Tue 1 Dec","Wed 2 Dec","Thu 3 Dec","Fri 4 Dec","Sat 5 Dec","Sun 6 Dec","Mon 7 Dec","Tue 8 Dec","Wed 9 Dec","Thu 10 Dec","Fri 11 Dec","Sat 12 Dec"],"avg":{"v":1.3333333333333333,"label":"Daily average","text":"1.3","from":3}},"6M_m":{"kind":"bars","label":"Total","value":"91","bars":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,6,6,12,6,6,6,13,10,11,7,8],"max":16,"ticks":[0,8.0,16],"bw":0.66,"vl":[0.0,0.11538461538461539,0.2692307692307692,0.46153846153846156,0.6153846153846154,0.7692307692307693,0.9615384615384616,1],"xl":[{"x":0.0,"t":"J"},{"x":0.11538461538461539,"t":"J"},{"x":0.2692307692307692,"t":"A"},{"x":0.46153846153846156,"t":"S"},{"x":0.6153846153846154,"t":"O"},{"x":0.7692307692307693,"t":"N"},{"x":0.9615384615384616,"t":"D"}],"tips":["Week of 15 Jun","Week of 22 Jun","Week of 29 Jun","Week of 6 Jul","Week of 13 Jul","Week of 20 Jul","Week of 27 Jul","Week of 3 Aug","Week of 10 Aug","Week of 17 Aug","Week of 24 Aug","Week of 31 Aug","Week of 7 Sep","Week of 14 Sep","Week of 21 Sep","Week of 28 Sep","Week of 5 Oct","Week of 12 Oct","Week of 19 Oct","Week of 26 Oct","Week of 2 Nov","Week of 9 Nov","Week of 16 Nov","Week of 23 Nov","Week of 30 Nov","Week of 7 Dec"],"avg":{"v":8.272727272727273,"label":"Weekly average","text":"8.3","from":15}}},"avgRanges":["M","6M","Y"],"below":{"all":"<h2 class=\"n4-sh\">Where it is</h2><div class=\"n4-mpic\"><img decoding=\"async\" src=\"r4/m-lats.webp\" alt=\"\"></div><h2 class=\"n4-sh\">Exercises</h2><div class=\"n4-list\"><a data-a=\"n4exd\" data-x=\"Pull-ups\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-lats.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Pull-ups</b><span>Pull A</span></div><em>4 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a data-a=\"n4exd\" data-x=\"Lat pulldown\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-lats.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Lat pulldown</b><span>Pull A</span></div><em>4 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a></div>"},"def":"W"}},"n4sdelts":{"h":"<div class=\"n4-pg n4-glow n4-k-body\"><div class=\"n4-nav\"><a class=\"n4-circ\" data-a=\"pageBack\" aria-label=\"Back\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 5l-7 7 7 7\"/></svg></a><h1>Side Delts</h1><span class=\"n4-sp\"></span></div><div id=\"app\"></div></div>","c":"","i":{"unit":"sets","ranges":{"D":{"kind":"bars","label":"Total","value":"0","bars":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"max":6,"ticks":[0,3.0,6],"bw":0.7,"vl":[0,0.25,0.5,0.75,1],"xl":[{"x":0.0,"t":"12 am"},{"x":0.25,"t":"6 am"},{"x":0.5,"t":"12 pm"},{"x":0.75,"t":"6 pm"}],"tips":["0:00 to 1:00","1:00 to 2:00","2:00 to 3:00","3:00 to 4:00","4:00 to 5:00","5:00 to 6:00","6:00 to 7:00","7:00 to 8:00","8:00 to 9:00","9:00 to 10:00","10:00 to 11:00","11:00 to 12:00","12:00 to 13:00","13:00 to 14:00","14:00 to 15:00","15:00 to 16:00","16:00 to 17:00","17:00 to 18:00","18:00 to 19:00","19:00 to 20:00","20:00 to 21:00","21:00 to 22:00","22:00 to 23:00","23:00 to 24:00"]},"W":{"kind":"bars","label":"Total","value":"9","bars":[0,0,4,0,0,5,0],"max":6,"ticks":[0,3.0,6],"bw":0.7,"vl":[0.0,0.14285714285714285,0.2857142857142857,0.42857142857142855,0.5714285714285714,0.7142857142857143,0.8571428571428571,1.0],"xl":[{"x":0.0,"t":"Sun","on":false},{"x":0.14285714285714285,"t":"Mon","on":false},{"x":0.2857142857142857,"t":"Tue","on":false},{"x":0.42857142857142855,"t":"Wed","on":false},{"x":0.5714285714285714,"t":"Thu","on":false},{"x":0.7142857142857143,"t":"Fri","on":false},{"x":0.8571428571428571,"t":"Sat","on":true}],"tips":["Sun 6 Dec","Mon 7 Dec","Tue 8 Dec","Wed 9 Dec","Thu 10 Dec","Fri 11 Dec","Sat 12 Dec"]},"M":{"kind":"bars","label":"Total","value":"25","bars":[0,0,0,3,0,0,0,0,3,0,0,3,0,0,3,0,0,0,0,0,0,4,0,0,0,4,0,0,5,0],"max":6,"ticks":[0,3.0,6],"bw":0.66,"vl":[0.06666666666666667,0.3,0.5333333333333333,0.7666666666666667,1],"xl":[{"x":0.06666666666666667,"t":"15"},{"x":0.3,"t":"22"},{"x":0.5333333333333333,"t":"29"},{"x":0.7666666666666667,"t":"6"}],"tips":["Fri 13 Nov","Sat 14 Nov","Sun 15 Nov","Mon 16 Nov","Tue 17 Nov","Wed 18 Nov","Thu 19 Nov","Fri 20 Nov","Sat 21 Nov","Sun 22 Nov","Mon 23 Nov","Tue 24 Nov","Wed 25 Nov","Thu 26 Nov","Fri 27 Nov","Sat 28 Nov","Sun 29 Nov","Mon 30 Nov","Tue 1 Dec","Wed 2 Dec","Thu 3 Dec","Fri 4 Dec","Sat 5 Dec","Sun 6 Dec","Mon 7 Dec","Tue 8 Dec","Wed 9 Dec","Thu 10 Dec","Fri 11 Dec","Sat 12 Dec"],"avg":{"v":0.9259259259259259,"label":"Daily average","text":"0.9","from":3}},"6M":{"kind":"bars","label":"Total","value":"53","bars":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,3,6,3,0,6,7,6,6,4,9],"max":10,"ticks":[0,5.0,10],"bw":0.66,"vl":[0.0,0.11538461538461539,0.2692307692307692,0.46153846153846156,0.6153846153846154,0.7692307692307693,0.9615384615384616,1],"xl":[{"x":0.0,"t":"J"},{"x":0.11538461538461539,"t":"J"},{"x":0.2692307692307692,"t":"A"},{"x":0.46153846153846156,"t":"S"},{"x":0.6153846153846154,"t":"O"},{"x":0.7692307692307693,"t":"N"},{"x":0.9615384615384616,"t":"D"}],"tips":["Week of 14 Jun","Week of 21 Jun","Week of 28 Jun","Week of 5 Jul","Week of 12 Jul","Week of 19 Jul","Week of 26 Jul","Week of 2 Aug","Week of 9 Aug","Week of 16 Aug","Week of 23 Aug","Week of 30 Aug","Week of 6 Sep","Week of 13 Sep","Week of 20 Sep","Week of 27 Sep","Week of 4 Oct","Week of 11 Oct","Week of 18 Oct","Week of 25 Oct","Week of 1 Nov","Week of 8 Nov","Week of 15 Nov","Week of 22 Nov","Week of 29 Nov","Week of 6 Dec"],"avg":{"v":4.818181818181818,"label":"Weekly average","text":"4.8","from":15}},"Y":{"kind":"bars","label":"Total","value":"53","bars":[0,0,0,0,0,0,0,0,0,15,25,13],"max":30,"ticks":[0,15.0,30],"bw":0.62,"vl":[0.0,0.08333333333333333,0.16666666666666666,0.25,0.3333333333333333,0.4166666666666667,0.5,0.5833333333333334,0.6666666666666666,0.75,0.8333333333333334,0.9166666666666666,1.0],"xl":[{"x":0.0,"t":"J"},{"x":0.08333333333333333,"t":"F"},{"x":0.16666666666666666,"t":"M"},{"x":0.25,"t":"A"},{"x":0.3333333333333333,"t":"M"},{"x":0.4166666666666667,"t":"J"},{"x":0.5,"t":"J"},{"x":0.5833333333333334,"t":"A"},{"x":0.6666666666666666,"t":"S"},{"x":0.75,"t":"O"},{"x":0.8333333333333334,"t":"N"},{"x":0.9166666666666666,"t":"D"}],"tips":["Jan 2026","Feb 2026","Mar 2026","Apr 2026","May 2026","Jun 2026","Jul 2026","Aug 2026","Sep 2026","Oct 2026","Nov 2026","Dec 2026"],"avg":{"v":17.666666666666668,"label":"Monthly average","text":"17.7","from":9}},"W_m":{"kind":"bars","label":"Total","value":"9","bars":[0,4,0,0,5,0,0],"max":6,"ticks":[0,3.0,6],"bw":0.7,"vl":[0.0,0.14285714285714285,0.2857142857142857,0.42857142857142855,0.5714285714285714,0.7142857142857143,0.8571428571428571,1.0],"xl":[{"x":0.0,"t":"Mon","on":false},{"x":0.14285714285714285,"t":"Tue","on":false},{"x":0.2857142857142857,"t":"Wed","on":false},{"x":0.42857142857142855,"t":"Thu","on":false},{"x":0.5714285714285714,"t":"Fri","on":false},{"x":0.7142857142857143,"t":"Sat","on":true},{"x":0.8571428571428571,"t":"Sun","on":false}],"tips":["Mon 7 Dec","Tue 8 Dec","Wed 9 Dec","Thu 10 Dec","Fri 11 Dec","Sat 12 Dec","Sun 13 Dec"]},"M_m":{"kind":"bars","label":"Total","value":"25","bars":[0,0,0,3,0,0,0,0,3,0,0,3,0,0,3,0,0,0,0,0,0,4,0,0,0,4,0,0,5,0],"max":6,"ticks":[0,3.0,6],"bw":0.66,"vl":[0.1,0.3333333333333333,0.5666666666666667,0.8,1],"xl":[{"x":0.1,"t":"16"},{"x":0.3333333333333333,"t":"23"},{"x":0.5666666666666667,"t":"30"},{"x":0.8,"t":"7"}],"tips":["Fri 13 Nov","Sat 14 Nov","Sun 15 Nov","Mon 16 Nov","Tue 17 Nov","Wed 18 Nov","Thu 19 Nov","Fri 20 Nov","Sat 21 Nov","Sun 22 Nov","Mon 23 Nov","Tue 24 Nov","Wed 25 Nov","Thu 26 Nov","Fri 27 Nov","Sat 28 Nov","Sun 29 Nov","Mon 30 Nov","Tue 1 Dec","Wed 2 Dec","Thu 3 Dec","Fri 4 Dec","Sat 5 Dec","Sun 6 Dec","Mon 7 Dec","Tue 8 Dec","Wed 9 Dec","Thu 10 Dec","Fri 11 Dec","Sat 12 Dec"],"avg":{"v":0.9259259259259259,"label":"Daily average","text":"0.9","from":3}},"6M_m":{"kind":"bars","label":"Total","value":"53","bars":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,3,6,3,3,3,7,6,6,4,9],"max":10,"ticks":[0,5.0,10],"bw":0.66,"vl":[0.0,0.11538461538461539,0.2692307692307692,0.46153846153846156,0.6153846153846154,0.7692307692307693,0.9615384615384616,1],"xl":[{"x":0.0,"t":"J"},{"x":0.11538461538461539,"t":"J"},{"x":0.2692307692307692,"t":"A"},{"x":0.46153846153846156,"t":"S"},{"x":0.6153846153846154,"t":"O"},{"x":0.7692307692307693,"t":"N"},{"x":0.9615384615384616,"t":"D"}],"tips":["Week of 15 Jun","Week of 22 Jun","Week of 29 Jun","Week of 6 Jul","Week of 13 Jul","Week of 20 Jul","Week of 27 Jul","Week of 3 Aug","Week of 10 Aug","Week of 17 Aug","Week of 24 Aug","Week of 31 Aug","Week of 7 Sep","Week of 14 Sep","Week of 21 Sep","Week of 28 Sep","Week of 5 Oct","Week of 12 Oct","Week of 19 Oct","Week of 26 Oct","Week of 2 Nov","Week of 9 Nov","Week of 16 Nov","Week of 23 Nov","Week of 30 Nov","Week of 7 Dec"],"avg":{"v":4.818181818181818,"label":"Weekly average","text":"4.8","from":15}}},"avgRanges":["M","6M","Y"],"below":{"all":"<h2 class=\"n4-sh\">Where it is</h2><div class=\"n4-mpic\"><img decoding=\"async\" src=\"r4/m-sidedelts.webp\" alt=\"\"></div><h2 class=\"n4-sh\">Exercises</h2><div class=\"n4-list\"><a data-a=\"n4exd\" data-x=\"Cable lateral raise\" class=\"n4-li n4-th\"><span class=\"n4-tm\"><img decoding=\"async\" src=\"r4/t-sidedelts.webp\" alt=\"\"></span><div class=\"n4-m\"><b>Cable lateral raise</b><span>Push A, Push B</span></div><em>9 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a></div>"},"def":"W"}},"n4scale":{"h":"<div class=\"n4-pg n4-glow n4-k-scale n4-scalepg\"><div class=\"n4-nav\"><a class=\"n4-circ\" data-a=\"pageBack\" aria-label=\"Back\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 5l-7 7 7 7\"/></svg></a><h1>Scale weight</h1><a class=\"n4-circ\" data-a=\"weightSheet\" aria-label=\"Add weight\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\"><path d=\"M12 5v14M5 12h14\"/></svg></a></div><div id=\"app\"></div></div>","c":"","i":{"unit":"kg","ranges":{"D":{"kind":"bars","line":true,"nodots":false,"label":"Today","value":"65.3","bars":[0,0,0,0,0,0,0,65.3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"av":[0,0,0,0,0,0,0,65.186,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"min":64,"max":66,"ticks":[64,65.0,66],"bw":0.7,"xl":[{"x":0.0,"t":"12 am"},{"x":0.25,"t":"6 am"},{"x":0.5,"t":"12 pm"},{"x":0.75,"t":"6 pm"}],"vl":[0,0.25,0.5,0.75,1],"tips":["0:00","1:00","2:00","3:00","4:00","5:00","6:00","7:00","8:00","9:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00","18:00","19:00","20:00","21:00","22:00","23:00"],"avg":null},"W":{"kind":"bars","line":true,"nodots":true,"label":"Today","value":"65.3","bars":[65.1,65.0,65.2,65.1,65.2,65.4,65.3],"av":[65.1,65.1,65.1,65.1,65.167,65.233,65.3],"min":64.5,"max":65.5,"ticks":[64.5,65.0,65.5],"bw":0.62,"xl":[{"x":0.0,"t":"Sun","on":false},{"x":0.14285714285714285,"t":"Mon","on":false},{"x":0.2857142857142857,"t":"Tue","on":false},{"x":0.42857142857142855,"t":"Wed","on":false},{"x":0.5714285714285714,"t":"Thu","on":false},{"x":0.7142857142857143,"t":"Fri","on":false},{"x":0.8571428571428571,"t":"Sat","on":true}],"vl":[0.0,0.14285714285714285,0.2857142857142857,0.42857142857142855,0.5714285714285714,0.7142857142857143,0.8571428571428571,1.0],"tips":["Sun 6 Dec","Mon 7 Dec","Tue 8 Dec","Wed 9 Dec","Thu 10 Dec","Fri 11 Dec","Sat 12 Dec"],"avg":{"v":0,"text":"","label":"Average"}},"M":{"kind":"bars","line":true,"nodots":true,"label":"Today","value":"65.3","bars":[64.5,64.6,64.5,64.4,64.5,64.5,64.8,64.9,64.8,0,0,0,64.7,64.8,65.0,0,0,65.1,65.0,65.1,65.0,65.0,65.2,65.1,65.0,65.2,65.1,65.2,65.4,65.3],"av":[64.371,64.4,64.4,64.414,64.457,64.471,64.543,64.6,64.629,0,0,0,64.657,64.714,64.786,0,0,64.871,64.9,64.929,64.957,65.0,65.057,65.071,65.057,65.086,65.086,65.114,65.171,65.186],"min":63,"max":67,"ticks":[63,65.0,67],"bw":0.66,"xl":[{"x":0.06666666666666667,"t":"15"},{"x":0.3,"t":"22"},{"x":0.5333333333333333,"t":"29"},{"x":0.7666666666666667,"t":"6"}],"vl":[0.06666666666666667,0.3,0.5333333333333333,0.7666666666666667,1],"tips":["Fri 13 Nov","Sat 14 Nov","Sun 15 Nov","Mon 16 Nov","Tue 17 Nov","Wed 18 Nov","Thu 19 Nov","Fri 20 Nov","Sat 21 Nov","Sun 22 Nov","Mon 23 Nov","Tue 24 Nov","Wed 25 Nov","Thu 26 Nov","Fri 27 Nov","Sat 28 Nov","Sun 29 Nov","Mon 30 Nov","Tue 1 Dec","Wed 2 Dec","Thu 3 Dec","Fri 4 Dec","Sat 5 Dec","Sun 6 Dec","Mon 7 Dec","Tue 8 Dec","Wed 9 Dec","Thu 10 Dec","Fri 11 Dec","Sat 12 Dec"],"avg":{"v":0,"text":"","label":"Average"}},"6M":{"kind":"bars","line":true,"nodots":true,"label":"Today","value":"65.3","bars":[62.88,63.11,63.3,63.57,63.38,63.05,63.04,63.22,63.28,63.58,63.93,63.94,63.82,63.78,63.65,63.72,63.9,64.13,64.35,64.42,64.43,64.4,64.63,64.83,65.07,65.19],"av":[62.702,62.831,62.981,63.216,63.34,63.324,63.26,63.172,63.147,63.279,63.5,63.681,63.816,63.868,63.798,63.742,63.763,63.85,64.025,64.201,64.334,64.401,64.47,64.574,64.732,64.929],"min":62,"max":66,"ticks":[62,64.0,66],"bw":0.66,"xl":[{"x":0.0,"t":"J"},{"x":0.11538461538461539,"t":"J"},{"x":0.2692307692307692,"t":"A"},{"x":0.46153846153846156,"t":"S"},{"x":0.6153846153846154,"t":"O"},{"x":0.7692307692307693,"t":"N"},{"x":0.9615384615384616,"t":"D"}],"vl":[0.0,0.11538461538461539,0.2692307692307692,0.46153846153846156,0.6153846153846154,0.7692307692307693,0.9615384615384616,1],"tips":["Week of 14 Jun","Week of 21 Jun","Week of 28 Jun","Week of 5 Jul","Week of 12 Jul","Week of 19 Jul","Week of 26 Jul","Week of 2 Aug","Week of 9 Aug","Week of 16 Aug","Week of 23 Aug","Week of 30 Aug","Week of 6 Sep","Week of 13 Sep","Week of 20 Sep","Week of 27 Sep","Week of 4 Oct","Week of 11 Oct","Week of 18 Oct","Week of 25 Oct","Week of 1 Nov","Week of 8 Nov","Week of 15 Nov","Week of 22 Nov","Week of 29 Nov","Week of 6 Dec"],"avg":{"v":0,"text":"","label":"Average"}},"W_m":{"kind":"bars","line":true,"nodots":true,"label":"Today","value":"65.3","bars":[65.0,65.2,65.1,65.2,65.4,65.3,0],"av":[65.1,65.1,65.1,65.167,65.233,65.3,0],"min":64.5,"max":65.5,"ticks":[64.5,65.0,65.5],"bw":0.62,"xl":[{"x":0.0,"t":"Mon","on":false},{"x":0.14285714285714285,"t":"Tue","on":false},{"x":0.2857142857142857,"t":"Wed","on":false},{"x":0.42857142857142855,"t":"Thu","on":false},{"x":0.5714285714285714,"t":"Fri","on":false},{"x":0.7142857142857143,"t":"Sat","on":true},{"x":0.8571428571428571,"t":"Sun","on":false}],"vl":[0.0,0.14285714285714285,0.2857142857142857,0.42857142857142855,0.5714285714285714,0.7142857142857143,0.8571428571428571,1.0],"tips":["Mon 7 Dec","Tue 8 Dec","Wed 9 Dec","Thu 10 Dec","Fri 11 Dec","Sat 12 Dec","Sun 13 Dec"],"avg":{"v":0,"text":"","label":"Average"}},"M_m":{"kind":"bars","line":true,"nodots":true,"label":"Today","value":"65.3","bars":[64.5,64.6,64.5,64.4,64.5,64.5,64.8,64.9,64.8,0,0,0,64.7,64.8,65.0,0,0,65.1,65.0,65.1,65.0,65.0,65.2,65.1,65.0,65.2,65.1,65.2,65.4,65.3],"av":[64.371,64.4,64.4,64.414,64.457,64.471,64.543,64.6,64.629,0,0,0,64.657,64.714,64.786,0,0,64.871,64.9,64.929,64.957,65.0,65.057,65.071,65.057,65.086,65.086,65.114,65.171,65.186],"min":63,"max":67,"ticks":[63,65.0,67],"bw":0.66,"xl":[{"x":0.1,"t":"16"},{"x":0.3333333333333333,"t":"23"},{"x":0.5666666666666667,"t":"30"},{"x":0.8,"t":"7"}],"vl":[0.1,0.3333333333333333,0.5666666666666667,0.8,1],"tips":["Fri 13 Nov","Sat 14 Nov","Sun 15 Nov","Mon 16 Nov","Tue 17 Nov","Wed 18 Nov","Thu 19 Nov","Fri 20 Nov","Sat 21 Nov","Sun 22 Nov","Mon 23 Nov","Tue 24 Nov","Wed 25 Nov","Thu 26 Nov","Fri 27 Nov","Sat 28 Nov","Sun 29 Nov","Mon 30 Nov","Tue 1 Dec","Wed 2 Dec","Thu 3 Dec","Fri 4 Dec","Sat 5 Dec","Sun 6 Dec","Mon 7 Dec","Tue 8 Dec","Wed 9 Dec","Thu 10 Dec","Fri 11 Dec","Sat 12 Dec"],"avg":{"v":0,"text":"","label":"Average"}},"6M_m":{"kind":"bars","line":true,"nodots":true,"label":"Today","value":"65.3","bars":[62.9,63.17,63.33,63.57,63.32,63.02,63.07,63.22,63.38,63.6,63.94,63.95,63.83,63.73,63.65,63.78,63.88,64.17,64.38,64.38,64.45,64.4,64.65,64.83,65.07,65.2],"av":[62.695,62.842,63.0,63.242,63.347,63.309,63.244,63.156,63.171,63.317,63.535,63.718,63.832,63.865,63.792,63.75,63.762,63.871,64.055,64.204,64.346,64.403,64.47,64.583,64.739,64.939],"min":62,"max":66,"ticks":[62,64.0,66],"bw":0.66,"xl":[{"x":0.0,"t":"J"},{"x":0.11538461538461539,"t":"J"},{"x":0.2692307692307692,"t":"A"},{"x":0.46153846153846156,"t":"S"},{"x":0.6153846153846154,"t":"O"},{"x":0.7692307692307693,"t":"N"},{"x":0.9615384615384616,"t":"D"}],"vl":[0.0,0.11538461538461539,0.2692307692307692,0.46153846153846156,0.6153846153846154,0.7692307692307693,0.9615384615384616,1],"tips":["Week of 15 Jun","Week of 22 Jun","Week of 29 Jun","Week of 6 Jul","Week of 13 Jul","Week of 20 Jul","Week of 27 Jul","Week of 3 Aug","Week of 10 Aug","Week of 17 Aug","Week of 24 Aug","Week of 31 Aug","Week of 7 Sep","Week of 14 Sep","Week of 21 Sep","Week of 28 Sep","Week of 5 Oct","Week of 12 Oct","Week of 19 Oct","Week of 26 Oct","Week of 2 Nov","Week of 9 Nov","Week of 16 Nov","Week of 23 Nov","Week of 30 Nov","Week of 7 Dec"],"avg":{"v":0,"text":"","label":"Average"}},"Y":{"kind":"bars","line":true,"nodots":true,"label":"Today","value":"65.3","bars":[61.5,61.65,61.74,61.78,61.72,61.52,61.61,61.58,61.92,62.07,62.28,62.3,62.14,62.03,62.07,62.17,62.62,62.72,62.81,62.84,62.88,62.58,62.7,62.6,62.9,63.17,63.33,63.57,63.32,63.02,63.07,63.22,63.38,63.6,63.94,63.95,63.83,63.73,63.65,63.78,63.88,64.17,64.38,64.38,64.45,64.4,64.65,64.83,65.07,65.2,0,0,0],"av":[61.5,61.575,61.63,61.668,61.723,61.692,61.661,61.611,61.66,61.795,61.962,62.141,62.197,62.188,62.136,62.103,62.222,62.394,62.579,62.748,62.815,62.78,62.752,62.691,62.695,62.842,63.0,63.242,63.347,63.309,63.244,63.156,63.171,63.317,63.535,63.718,63.832,63.865,63.792,63.75,63.762,63.871,64.055,64.204,64.346,64.403,64.47,64.583,64.739,64.939,0,0,0],"min":60,"max":66,"ticks":[60,63.0,66],"bw":0.66,"xl":[{"x":0.0,"t":"J"},{"x":0.07547169811320754,"t":"F"},{"x":0.1509433962264151,"t":"M"},{"x":0.24528301886792453,"t":"A"},{"x":0.32075471698113206,"t":"M"},{"x":0.41509433962264153,"t":"J"},{"x":0.49056603773584906,"t":"J"},{"x":0.5660377358490566,"t":"A"},{"x":0.660377358490566,"t":"S"},{"x":0.7358490566037735,"t":"O"},{"x":0.8113207547169812,"t":"N"},{"x":0.9056603773584906,"t":"D"}],"vl":[0.0,0.07547169811320754,0.1509433962264151,0.24528301886792453,0.32075471698113206,0.41509433962264153,0.49056603773584906,0.5660377358490566,0.660377358490566,0.7358490566037735,0.8113207547169812,0.9056603773584906,1],"tips":["Week of 29 Dec","Week of 5 Jan","Week of 12 Jan","Week of 19 Jan","Week of 26 Jan","Week of 2 Feb","Week of 9 Feb","Week of 16 Feb","Week of 23 Feb","Week of 2 Mar","Week of 9 Mar","Week of 16 Mar","Week of 23 Mar","Week of 30 Mar","Week of 6 Apr","Week of 13 Apr","Week of 20 Apr","Week of 27 Apr","Week of 4 May","Week of 11 May","Week of 18 May","Week of 25 May","Week of 1 Jun","Week of 8 Jun","Week of 15 Jun","Week of 22 Jun","Week of 29 Jun","Week of 6 Jul","Week of 13 Jul","Week of 20 Jul","Week of 27 Jul","Week of 3 Aug","Week of 10 Aug","Week of 17 Aug","Week of 24 Aug","Week of 31 Aug","Week of 7 Sep","Week of 14 Sep","Week of 21 Sep","Week of 28 Sep","Week of 5 Oct","Week of 12 Oct","Week of 19 Oct","Week of 26 Oct","Week of 2 Nov","Week of 9 Nov","Week of 16 Nov","Week of 23 Nov","Week of 30 Nov","Week of 7 Dec","Week of 14 Dec","Week of 21 Dec","Week of 28 Dec"],"avg":{"v":0,"text":"","label":"Average"}}},"avgRanges":["W","M","6M","Y"],"below":{"all":""},"rk":["W","M","6M","Y"],"def":"W"}},"n4weighin":{"h":"<div class=\"n4-pg n4-k-weigh n4-wipg\"><div class=\"n4-snav\"><a class=\"n4-circ\" data-a=\"pageBack\" aria-label=\"Back\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 5l-7 7 7 7\"/></svg></a><div class=\"n4-tt\">Weigh-in</div><div class=\"n4-caps\"><i data-a=\"n4wcal\" aria-label=\"Calendar\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3.5\" y=\"5\" width=\"17\" height=\"15\" rx=\"2.5\"/><path d=\"M3.5 9.5h17M8 3v4M16 3v4\"/><path d=\"M7.5 13h1M11.5 13h1M15.5 13h1M7.5 16.5h1M11.5 16.5h1\" stroke-width=\"2\"/></svg></i><i data-a=\"n4wshare\" aria-label=\"Share\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 15V3\"/><path d=\"M8 7l4-4 4 4\"/><path d=\"M6 11H5.5A1.5 1.5 0 0 0 4 12.5v7A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5H18\"/></svg></i></div></div><div id=\"n4wi\"></div><a class=\"n4-card n4-row n4-k-weigh n4-wscl\" data-a=\"n4go\" data-k=\"n4scale\"><b class=\"n4-ct\">Scale weight</b><span class=\"n4-rv\"><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></span></a><div style=\"height:30px\"></div></div>","c":"","i":null},"n4account":{"h":"<div class=\"n4-sheet\"><div class=\"n4-shn\"><a class=\"n4-circ\" data-a=\"pageBack\" aria-label=\"Close\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\"><path d=\"M6 6l12 12M18 6L6 18\"/></svg></a><h1>Account</h1><span class=\"n4-sp\"></span></div><div class=\"n4-agrp\"><a class=\"n4-arw n4-prof\" data-a=\"n4you\"><span class=\"n4-avatar n4-big\">NI</span><span class=\"n4-at\">Nit<small>you@example.com</small></span><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a></div><div class=\"n4-agrp\"><a class=\"n4-arw\" data-a=\"settings\"><span class=\"n4-at\">Notifications</span><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a class=\"n4-arw\" data-a=\"n4soon\"><span class=\"n4-at\">Customise dashboard</span><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a></div><div class=\"n4-agrp\"><a class=\"n4-arw\" data-a=\"settings\"><span class=\"n4-at\">Body details</span><em>176 cm</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a class=\"n4-arw\" data-a=\"settings\"><span class=\"n4-at\">Weekly sets goal</span><em>120 sets</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a class=\"n4-arw\" data-a=\"settings\"><span class=\"n4-at\">Training split</span><em>6 days</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a class=\"n4-arw\" data-a=\"settings\"><span class=\"n4-at\">Rest timer</span><em>2 min</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a class=\"n4-arw\" data-a=\"settings\"><span class=\"n4-at\">Units of measurement</span><em>kg, km</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a></div><div class=\"n4-agrp\"><a class=\"n4-arw\" data-a=\"n4soon\"><span class=\"n4-at\">Fitbit</span><em>Not connected</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a class=\"n4-arw\" data-a=\"n4soon\"><span class=\"n4-at\">Apple Health</span><em>Not connected</em><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a><a class=\"n4-arw\" data-a=\"settings\"><span class=\"n4-at\">Privacy</span><svg class=\"n4-rch\" viewBox=\"0 0 8 13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.5 1.5l5 5-5 5\"/></svg></a></div><div class=\"n4-agrp\"><a class=\"n4-arw n4-acc\" data-a=\"exportFile\"><span class=\"n4-at\">Export my data</span></a><a class=\"n4-arw n4-acc\" data-a=\"backup\"><span class=\"n4-at\">Back up my data</span></a></div><div class=\"n4-agrp\"><a class=\"n4-arw n4-acc\" data-a=\"n4soon\"><span class=\"n4-at\">Send feedback</span></a></div><p class=\"n4-afoot\">NitFit @VER@</p></div>","c":"n4-shbody","i":null},"n4insights":{"h":"<div class=\"n4-pg\"><div class=\"n4-nav\"><a class=\"n4-circ\" data-a=\"pageBack\" aria-label=\"Back\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 5l-7 7 7 7\"/></svg></a><h1>Insights</h1><span class=\"n4-sp\"></span></div><div class=\"n4-dpad\" style=\"padding-top:12px\"><div class=\"n4-dg\"><!--c:work--><div class=\"n4-card n4-mini n4-ins n4-k-work n4-wkcard\" data-a=\"n4wkcard\"><b class=\"n4-ct\">Workouts</b><span class=\"n4-chev\" data-a=\"n4go\" data-k=\"n4workouts\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 5l7 7-7 7\"/></svg></span>@WKCARD@</div><!--/c--><!--c:weighin--><a class=\"n4-card n4-mini n4-ins n4-k-weigh\" data-a=\"n4go\" data-k=\"n4weighin\"><b class=\"n4-ct\">Weigh-in</b><span class=\"n4-chev\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 5l7 7-7 7\"/></svg></span><span class=\"n4-cs\">Last 5 weeks</span><div class=\"n4-cal35\"><i class=\"n4-y\"></i><i class=\"n4-dn\"></i><i class=\"n4-dn\"></i><i class=\"n4-y\"></i><i class=\"n4-dn\"></i><i class=\"n4-y\"></i><i class=\"n4-y\"></i><i class=\"n4-dn\"></i><i class=\"n4-dn\"></i><i class=\"n4-y\"></i><i class=\"n4-y\"></i><i class=\"n4-y\"></i><i class=\"n4-y\"></i><i class=\"n4-dn\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"n4-dn\"></i><i class=\"n4-y\"></i><i class=\"n4-y\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"n4-y\"></i><i class=\"n4-dn\"></i><i class=\"n4-y\"></i><i class=\"n4-dn\"></i><i class=\"n4-y\"></i><i class=\"n4-y\"></i><i class=\"n4-dn\"></i><i class=\"n4-dn\"></i><i class=\"n4-y\"></i><i class=\"n4-dn\"></i><i class=\"n4-y\"></i><i class=\"n4-y\"></i><i class=\"n4-dn\"></i></div></a><!--/c--><!--c:m-lats--><a class=\"n4-card n4-mini n4-ins n4-k-body\" data-a=\"n4go\" data-k=\"n4lats\"><b class=\"n4-ct\">Lats</b><span class=\"n4-chev\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 5l7 7-7 7\"/></svg></span><span class=\"n4-cs\">Last 7 days</span><img class=\"n4-bodyc\" src=\"r4/c-lats.webp\" alt=\"\"><b class=\"n4-big n4-cc n4-lo\">8<small>sets</small></b></a><!--/c--><!--c:m-sidedelts--><a class=\"n4-card n4-mini n4-ins n4-k-body\" data-a=\"n4go\" data-k=\"n4sdelts\"><b class=\"n4-ct\">Side Delts</b><span class=\"n4-chev\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 5l7 7-7 7\"/></svg></span><span class=\"n4-cs\">Last 7 days</span><img class=\"n4-bodyc\" src=\"r4/c-sidedelts.webp\" alt=\"\"><b class=\"n4-big n4-cc n4-lo\">9<small>sets</small></b></a><!--/c--><!--c:h-body--><h2 class=\"n4-sech n4-nolink n4-w2\">Body metrics</h2><!--/c--><!--c:scale--><a class=\"n4-card n4-w2 n4-scw n4-k-scale\" data-a=\"n4go\" data-k=\"n4scale\"><b class=\"n4-ct\">Scale weight</b><span class=\"n4-chev\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 5l7 7-7 7\"/></svg></span><span class=\"n4-cs\">Last 30 days</span><div class=\"n4-scs\"><div><span><i class=\"n4-dot\"></i>Today</span><b class=\"n4-cc\">65.3<small>kg</small></b></div><div><span><i class=\"n4-dot n4-g\"></i>Average</span><b>64.9<small>kg</small></b></div></div><svg class=\"n4-scg\" viewBox=\"0 0 318 188\" preserveAspectRatio=\"none\" width=\"100%\" height=\"188\"><defs><linearGradient id=\"n4scf\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"var(--c)\" stop-opacity=\".26\"/><stop offset=\"1\" stop-color=\"var(--c)\" stop-opacity=\"0\"/></linearGradient></defs><path d=\"M4.0 112.9 C5.8 111.6 11.1 104.7 14.7 104.7 C18.3 104.7 21.8 110.2 25.4 112.9 C28.9 115.7 32.5 121.2 36.1 121.2 C39.6 121.2 43.2 114.3 46.8 112.9 C50.3 111.6 53.9 117.1 57.4 112.9 C61.0 108.8 64.6 93.7 68.1 88.2 C71.7 82.7 75.3 80.0 78.8 80.0 C82.4 80.0 80.6 85.5 89.5 88.2 C98.4 91.0 123.4 96.5 132.3 96.5 C141.2 96.5 139.4 92.4 143.0 88.2 C146.5 84.1 146.5 75.9 153.7 71.8 C160.8 67.6 178.6 63.5 185.7 63.5 C192.9 63.5 192.9 71.8 196.4 71.8 C200.0 71.8 203.5 63.5 207.1 63.5 C210.7 63.5 214.2 70.4 217.8 71.8 C221.4 73.1 224.9 74.5 228.5 71.8 C232.0 69.0 235.6 56.7 239.2 55.3 C242.7 53.9 246.3 60.8 249.9 63.5 C253.4 66.3 257.0 73.1 260.6 71.8 C264.1 70.4 267.7 56.7 271.2 55.3 C274.8 53.9 278.4 63.5 281.9 63.5 C285.5 63.5 289.1 59.4 292.6 55.3 C296.2 51.2 299.7 40.2 303.3 38.8 C306.9 37.5 312.2 45.7 314.0 47.1 L314.0 160 L4.0 160 Z\" fill=\"url(#n4scf)\"/><path d=\"M4.0 112.9 C5.8 112.3 11.1 109.3 14.7 108.8 C18.3 108.4 21.8 109.5 25.4 110.2 C28.9 110.9 32.5 112.5 36.1 112.9 C39.6 113.4 43.2 112.9 46.8 112.9 C50.3 112.9 53.9 113.5 57.4 112.9 C61.0 112.4 64.6 110.8 68.1 109.4 C71.7 108.0 75.3 105.9 78.8 104.7 C82.4 103.5 80.6 103.1 89.5 102.4 C98.4 101.6 123.4 101.2 132.3 100.0 C141.2 98.8 139.4 97.1 143.0 95.3 C146.5 93.5 146.5 91.6 153.7 89.4 C160.8 87.3 178.6 83.9 185.7 82.4 C192.9 80.8 192.9 80.8 196.4 80.0 C200.0 79.2 203.5 78.4 207.1 77.6 C210.7 76.9 214.2 76.3 217.8 75.3 C221.4 74.3 224.9 73.1 228.5 71.8 C232.0 70.4 235.6 68.0 239.2 67.1 C242.7 66.1 246.3 65.9 249.9 65.9 C253.4 65.9 257.0 67.3 260.6 67.1 C264.1 66.9 267.7 65.1 271.2 64.7 C274.8 64.3 278.4 65.1 281.9 64.7 C285.5 64.3 289.1 63.5 292.6 62.4 C296.2 61.2 299.7 58.6 303.3 57.6 C306.9 56.7 312.2 56.7 314.0 56.5\" fill=\"none\" stroke=\"rgba(235,235,245,.42)\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M4.0 112.9 C5.8 111.6 11.1 104.7 14.7 104.7 C18.3 104.7 21.8 110.2 25.4 112.9 C28.9 115.7 32.5 121.2 36.1 121.2 C39.6 121.2 43.2 114.3 46.8 112.9 C50.3 111.6 53.9 117.1 57.4 112.9 C61.0 108.8 64.6 93.7 68.1 88.2 C71.7 82.7 75.3 80.0 78.8 80.0 C82.4 80.0 80.6 85.5 89.5 88.2 C98.4 91.0 123.4 96.5 132.3 96.5 C141.2 96.5 139.4 92.4 143.0 88.2 C146.5 84.1 146.5 75.9 153.7 71.8 C160.8 67.6 178.6 63.5 185.7 63.5 C192.9 63.5 192.9 71.8 196.4 71.8 C200.0 71.8 203.5 63.5 207.1 63.5 C210.7 63.5 214.2 70.4 217.8 71.8 C221.4 73.1 224.9 74.5 228.5 71.8 C232.0 69.0 235.6 56.7 239.2 55.3 C242.7 53.9 246.3 60.8 249.9 63.5 C253.4 66.3 257.0 73.1 260.6 71.8 C264.1 70.4 267.7 56.7 271.2 55.3 C274.8 53.9 278.4 63.5 281.9 63.5 C285.5 63.5 289.1 59.4 292.6 55.3 C296.2 51.2 299.7 40.2 303.3 38.8 C306.9 37.5 312.2 45.7 314.0 47.1\" fill=\"none\" stroke=\"var(--c)\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"314.0\" cy=\"56.5\" r=\"3.6\" fill=\"#8E8E93\" stroke=\"#1C1C1E\" stroke-width=\"2\"/><circle cx=\"314.0\" cy=\"47.1\" r=\"4.6\" fill=\"var(--c)\" stroke=\"#1C1C1E\" stroke-width=\"2\"/><line x1=\"4.0\" x2=\"4.0\" y1=\"161.0\" y2=\"169.0\" stroke=\"rgba(235,235,245,.45)\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><circle cx=\"14.7\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"25.4\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"36.1\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"46.8\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"57.4\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"68.1\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"78.8\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"89.5\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"100.2\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"110.9\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"121.6\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"132.3\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"143.0\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"153.7\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><line x1=\"164.3\" x2=\"164.3\" y1=\"161.0\" y2=\"169.0\" stroke=\"rgba(235,235,245,.45)\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><circle cx=\"175.0\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"185.7\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"196.4\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"207.1\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"217.8\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"228.5\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"239.2\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"249.9\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"260.6\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"271.2\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"281.9\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"292.6\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><circle cx=\"303.3\" cy=\"165.0\" r=\".9\" fill=\"rgba(235,235,245,.32)\"/><line x1=\"314.0\" x2=\"314.0\" y1=\"161.0\" y2=\"169.0\" stroke=\"rgba(235,235,245,.45)\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><text x=\"3.0\" y=\"183\" class=\"n4-sct\">13 Nov</text><text x=\"164.3\" y=\"183\" class=\"n4-sct\" text-anchor=\"middle\">28 Nov</text><text x=\"315.0\" y=\"183\" class=\"n4-sct\" text-anchor=\"end\">12 Dec</text></svg></a><!--/c--></div><div style=\"height:40px\"></div></div></div>","c":"","i":null}};
const N4DAY = {"2026-10-01":{"f":0.811,"s":14,"x":[5,2,2,2,2,1],"t":"c","k":525,"kt":1390,"st":7786,"di":5.68,"el":25,"h":7,"m":38,"n":"Chest + Arms A"},"2026-10-02":{"f":0.772,"s":14,"x":[4,3,2,2,2,1],"t":"b","k":485,"kt":1326,"st":2488,"di":1.82,"el":20,"h":7,"m":51,"n":"Back + Shoulders A"},"2026-10-03":{"f":0.832,"s":14,"x":[4,3,2,2,2,1],"t":"l","k":543,"kt":1352,"st":6170,"di":4.5,"el":38,"h":7,"m":64,"n":"Legs A"},"2026-10-04":{"f":0.12,"s":0,"x":[],"t":"","k":222,"kt":1049,"st":2690,"di":1.96,"el":13,"h":0},"2026-10-05":{"f":0.188,"s":0,"x":[],"t":"","k":125,"kt":978,"st":3222,"di":2.35,"el":15,"h":0},"2026-10-06":{"f":0.763,"s":14,"x":[5,2,2,2,2,1],"t":"c","k":476,"kt":1343,"st":8027,"di":5.86,"el":28,"h":7,"m":40,"n":"Chest + Arms B"},"2026-10-07":{"f":0.85,"s":14,"x":[3,3,3,2,2,1],"t":"b","k":394,"kt":1291,"st":3115,"di":2.27,"el":6,"h":7,"m":53,"n":"Back + Shoulders B"},"2026-10-08":{"f":0.835,"s":13,"x":[3,2,2,2,2,2],"t":"l","k":520,"kt":1328,"st":7823,"di":5.71,"el":8,"h":7,"m":66,"n":"Legs B"},"2026-10-09":{"f":0.318,"s":0,"x":[],"t":"","k":223,"kt":1017,"st":4971,"di":3.63,"el":30,"h":0},"2026-10-10":{"f":0.871,"s":14,"x":[4,4,2,2,1,1],"t":"c","k":470,"kt":1362,"st":6819,"di":4.98,"el":38,"h":7,"m":42,"n":"Chest + Arms A"},"2026-10-11":{"f":0.153,"s":0,"x":[],"t":"","k":252,"kt":1053,"st":1920,"di":1.4,"el":35,"h":0},"2026-10-12":{"f":0.283,"s":0,"x":[],"t":"","k":265,"kt":1098,"st":4781,"di":3.49,"el":33,"h":0},"2026-10-13":{"f":0.812,"s":14,"x":[4,3,2,2,2,1],"t":"b","k":528,"kt":1311,"st":5550,"di":4.05,"el":8,"h":7,"m":55,"n":"Back + Shoulders A"},"2026-10-14":{"f":0.871,"s":14,"x":[4,3,3,2,1,1],"t":"l","k":456,"kt":1281,"st":7836,"di":5.72,"el":26,"h":7,"m":68,"n":"Legs A"},"2026-10-15":{"f":0.858,"s":14,"x":[3,3,3,2,2,1],"t":"c","k":469,"kt":1263,"st":5558,"di":4.06,"el":19,"h":7,"m":44,"n":"Chest + Arms B"},"2026-10-16":{"f":0.167,"s":0,"x":[],"t":"","k":205,"kt":1050,"st":4476,"di":3.27,"el":35,"h":0},"2026-10-17":{"f":0.776,"s":14,"x":[4,3,2,2,2,1],"t":"b","k":500,"kt":1284,"st":5520,"di":4.03,"el":36,"h":7,"m":57,"n":"Back + Shoulders B"},"2026-10-18":{"f":0.125,"s":0,"x":[],"t":"","k":121,"kt":950,"st":4999,"di":3.65,"el":16,"h":0},"2026-10-19":{"f":0.274,"s":0,"x":[],"t":"","k":250,"kt":1058,"st":2340,"di":1.71,"el":14,"h":0},"2026-10-20":{"f":0.746,"s":13,"x":[3,2,2,2,2,2],"t":"l","k":399,"kt":1234,"st":4642,"di":3.39,"el":20,"h":7,"m":70,"n":"Legs B"},"2026-10-21":{"f":0.814,"s":14,"x":[3,3,3,2,2,1],"t":"c","k":553,"kt":1425,"st":7332,"di":5.35,"el":6,"h":7,"m":46,"n":"Chest + Arms A"},"2026-10-22":{"f":0.816,"s":14,"x":[3,3,2,2,2,2],"t":"b","k":443,"kt":1266,"st":5417,"di":3.95,"el":21,"h":7,"m":59,"n":"Back + Shoulders A"},"2026-10-23":{"f":0.211,"s":0,"x":[],"t":"","k":171,"kt":972,"st":5440,"di":3.97,"el":32,"h":0},"2026-10-24":{"f":0.305,"s":0,"x":[],"t":"","k":156,"kt":960,"st":4483,"di":3.27,"el":17,"h":0},"2026-10-25":{"f":0.302,"s":0,"x":[],"t":"","k":178,"kt":1075,"st":1554,"di":1.13,"el":24,"h":0},"2026-10-26":{"f":0.156,"s":0,"x":[],"t":"","k":238,"kt":1023,"st":1570,"di":1.15,"el":18,"h":0},"2026-10-27":{"f":0.829,"s":14,"x":[4,3,3,2,1,1],"t":"l","k":529,"kt":1373,"st":5356,"di":3.91,"el":12,"h":7,"m":72,"n":"Legs A"},"2026-10-28":{"f":0.125,"s":0,"x":[],"t":"","k":181,"kt":1042,"st":4141,"di":3.02,"el":10,"h":0},"2026-10-29":{"f":0.782,"s":14,"x":[5,3,3,1,1,1],"t":"c","k":518,"kt":1359,"st":6719,"di":4.9,"el":34,"h":7,"m":48,"n":"Chest + Arms B"},"2026-10-30":{"f":0.245,"s":0,"x":[],"t":"","k":223,"kt":1117,"st":3651,"di":2.67,"el":13,"h":0},"2026-10-31":{"f":0.21,"s":0,"x":[],"t":"","k":181,"kt":1003,"st":1876,"di":1.37,"el":35,"h":0},"2026-11-01":{"f":0.831,"s":14,"x":[4,4,2,2,1,1],"t":"b","k":444,"kt":1317,"st":6046,"di":4.41,"el":21,"h":7,"m":61,"n":"Back + Shoulders B"},"2026-11-02":{"f":0.224,"s":0,"x":[],"t":"","k":110,"kt":978,"st":1733,"di":1.27,"el":4,"h":0},"2026-11-03":{"f":0.789,"s":15,"x":[4,3,2,2,2,1,1],"t":"l","k":497,"kt":1294,"st":4577,"di":3.34,"el":18,"h":7,"m":74,"n":"Legs B"},"2026-11-04":{"f":0.76,"s":13,"x":[4,2,2,2,2,1],"t":"c","k":405,"kt":1256,"st":6264,"di":4.57,"el":19,"h":7,"m":50,"n":"Chest + Arms A"},"2026-11-05":{"f":0.846,"s":14,"x":[4,3,2,2,2,1],"t":"b","k":500,"kt":1355,"st":5821,"di":4.25,"el":8,"h":7,"m":63,"n":"Back + Shoulders A"},"2026-11-06":{"f":0.863,"s":14,"x":[3,3,2,2,2,2],"t":"l","k":538,"kt":1389,"st":4030,"di":2.94,"el":25,"h":7,"m":39,"n":"Legs A"},"2026-11-07":{"f":0.316,"s":0,"x":[],"t":"","k":254,"kt":1054,"st":4654,"di":3.4,"el":4,"h":0},"2026-11-08":{"f":0.855,"s":15,"x":[4,3,2,2,2,1,1],"t":"c","k":397,"kt":1279,"st":3673,"di":2.68,"el":5,"h":7,"m":52,"n":"Chest + Arms B"},"2026-11-09":{"f":0.862,"s":14,"x":[4,3,2,2,2,1],"t":"b","k":526,"kt":1331,"st":5803,"di":4.24,"el":27,"h":7,"m":65,"n":"Back + Shoulders B"},"2026-11-10":{"f":0.85,"s":14,"x":[4,3,3,2,1,1],"t":"l","k":480,"kt":1284,"st":8218,"di":6.0,"el":22,"h":7,"m":41,"n":"Legs B"},"2026-11-11":{"f":0.787,"s":14,"x":[3,3,3,2,2,1],"t":"c","k":528,"kt":1370,"st":8045,"di":5.87,"el":10,"h":7,"m":54,"n":"Chest + Arms A"},"2026-11-12":{"f":0.816,"s":16,"x":[3,3,2,2,2,2,2],"t":"b","k":490,"kt":1344,"st":7307,"di":5.33,"el":18,"h":7,"m":67,"n":"Back + Shoulders A"},"2026-11-13":{"f":0.8,"s":16,"x":[4,3,2,2,2,2,1],"t":"l","k":472,"kt":1262,"st":5314,"di":3.88,"el":24,"h":7,"m":43,"n":"Legs A"},"2026-11-14":{"f":0.148,"s":0,"x":[],"t":"","k":189,"kt":1008,"st":2241,"di":1.64,"el":14,"h":0},"2026-11-15":{"f":0.882,"s":16,"x":[4,3,2,2,2,2,1],"t":"c","k":553,"kt":1452,"st":7801,"di":5.69,"el":30,"h":7,"m":56,"n":"Chest + Arms B"},"2026-11-16":{"f":0.78,"s":13,"x":[3,3,2,2,2,1],"t":"b","k":443,"kt":1285,"st":2643,"di":1.93,"el":31,"h":7,"m":69,"n":"Back + Shoulders B"},"2026-11-17":{"f":0.849,"s":16,"x":[5,4,3,1,1,1,1],"t":"l","k":560,"kt":1416,"st":2864,"di":2.09,"el":24,"h":7,"m":45,"n":"Legs B"},"2026-11-18":{"f":0.211,"s":0,"x":[],"t":"","k":134,"kt":1034,"st":4182,"di":3.05,"el":17,"h":0},"2026-11-19":{"f":0.792,"s":16,"x":[4,4,2,2,2,1,1],"t":"c","k":483,"kt":1298,"st":5351,"di":3.91,"el":15,"h":7,"m":58,"n":"Chest + Arms A"},"2026-11-20":{"f":0.258,"s":0,"x":[],"t":"","k":166,"kt":1012,"st":3925,"di":2.87,"el":12,"h":0},"2026-11-21":{"f":0.778,"s":12,"x":[6,2,2,1,1],"t":"b","k":475,"kt":1275,"st":8118,"di":5.93,"el":35,"h":7,"m":71,"n":"Back + Shoulders A"},"2026-11-22":{"f":0.828,"s":15,"x":[3,3,3,2,2,1,1],"t":"l","k":518,"kt":1405,"st":7368,"di":5.38,"el":18,"h":7,"m":47,"n":"Legs A"},"2026-11-23":{"f":0.81,"s":14,"x":[4,3,3,2,1,1],"t":"c","k":448,"kt":1280,"st":2803,"di":2.05,"el":37,"h":7,"m":60,"n":"Chest + Arms B"},"2026-11-24":{"f":0.838,"s":14,"x":[3,3,3,2,2,1],"t":"b","k":523,"kt":1389,"st":5638,"di":4.12,"el":31,"h":7,"m":73,"n":"Back + Shoulders B"},"2026-11-25":{"f":0.852,"s":15,"x":[7,3,1,1,1,1,1],"t":"l","k":531,"kt":1384,"st":3270,"di":2.39,"el":22,"h":7,"m":49,"n":"Legs B"},"2026-11-26":{"f":0.815,"s":15,"x":[3,3,2,2,2,2,1],"t":"c","k":394,"kt":1215,"st":8398,"di":6.13,"el":34,"h":7,"m":62,"n":"Chest + Arms A"},"2026-11-27":{"f":0.826,"s":12,"x":[4,3,3,1,1],"t":"b","k":468,"kt":1269,"st":7581,"di":5.53,"el":11,"h":7,"m":38,"n":"Back + Shoulders A"},"2026-11-28":{"f":0.215,"s":0,"x":[],"t":"","k":144,"kt":956,"st":5958,"di":4.35,"el":34,"h":0},"2026-11-29":{"f":0.129,"s":0,"x":[],"t":"","k":183,"kt":1015,"st":4488,"di":3.28,"el":21,"h":0},"2026-11-30":{"f":0.198,"s":0,"x":[],"t":"","k":192,"kt":990,"st":6474,"di":4.73,"el":11,"h":0},"2026-12-01":{"f":0.172,"s":0,"x":[],"t":"","k":278,"kt":1135,"st":1766,"di":1.29,"el":27,"h":0},"2026-12-02":{"f":0.713,"s":9,"x":[5,2,1,1],"t":"l","k":558,"kt":1371,"st":7461,"di":5.45,"el":24,"h":7,"m":51,"n":"Legs A"},"2026-12-03":{"f":0.767,"s":12,"x":[4,3,3,1,1],"t":"c","k":516,"kt":1345,"st":5510,"di":4.02,"el":28,"h":7,"m":64,"n":"Chest + Arms B"},"2026-12-04":{"f":0.889,"s":16,"x":[3,3,3,2,2,2,1],"t":"b","k":433,"kt":1313,"st":3896,"di":2.84,"el":16,"h":7,"m":40,"n":"Back + Shoulders B"},"2026-12-05":{"f":0.287,"s":0,"x":[],"t":"","k":178,"kt":1024,"st":2398,"di":1.75,"el":6,"h":0},"2026-12-06":{"f":0.859,"s":14,"x":[4,3,2,2,2,1],"t":"l","k":481,"kt":1355,"st":7749,"di":5.66,"el":22,"h":7,"m":53,"n":"Legs B"},"2026-12-07":{"f":0.78,"s":16,"x":[4,3,3,3,3],"t":"l","k":444,"kt":1319,"st":4948,"di":3.61,"el":4,"h":7,"m":64,"n":"Legs A"},"2026-12-08":{"f":0.85,"s":18,"x":[4,4,3,4,3],"t":"p","k":393,"kt":1276,"st":2748,"di":2.01,"el":13,"h":7,"m":58,"n":"Push A"},"2026-12-09":{"f":0.91,"s":20,"x":[4,4,4,3,3,2],"t":"u","k":465,"kt":1363,"st":4012,"di":2.93,"el":15,"h":7,"m":61,"n":"Pull A"},"2026-12-10":{"f":0.72,"s":15,"x":[4,3,3,2,3],"t":"l","k":469,"kt":1318,"st":8736,"di":6.38,"el":4,"h":7,"m":55,"n":"Legs B"},"2026-12-11":{"f":0.86,"s":19,"x":[4,4,3,5,3],"t":"p","k":483,"kt":1350,"st":3238,"di":2.36,"el":34,"h":7,"m":60,"n":"Push B"},"2026-12-12":{"f":0.88,"s":17,"x":[5,3,3,3,3],"t":"l","k":486,"kt":1312,"st":4218,"di":3.13,"el":24,"h":7,"m":62,"n":"Legs C"}};
const N4WK = {"m0": "2026-12-06", "today": "2026-12-12", "avg": 268};
const N4WT = {"2026-01-01":61.5,"2026-01-02":61.5,"2026-01-05":61.7,"2026-01-06":61.8,"2026-01-07":61.4,"2026-01-08":61.8,"2026-01-09":61.6,"2026-01-10":61.6,"2026-01-12":61.8,"2026-01-14":61.9,"2026-01-15":61.6,"2026-01-17":61.6,"2026-01-18":61.8,"2026-01-19":61.6,"2026-01-20":61.6,"2026-01-21":62.0,"2026-01-22":61.9,"2026-01-23":61.7,"2026-01-24":61.9,"2026-01-26":61.6,"2026-01-27":61.9,"2026-01-29":61.9,"2026-01-30":61.7,"2026-01-31":61.5,"2026-02-02":61.6,"2026-02-04":61.6,"2026-02-06":61.3,"2026-02-08":61.6,"2026-02-09":61.3,"2026-02-10":61.7,"2026-02-11":61.7,"2026-02-12":61.7,"2026-02-13":61.5,"2026-02-14":61.6,"2026-02-15":61.8,"2026-02-17":61.5,"2026-02-18":61.5,"2026-02-19":61.7,"2026-02-20":61.5,"2026-02-21":61.6,"2026-02-22":61.7,"2026-02-24":61.8,"2026-02-25":62.0,"2026-02-26":61.8,"2026-02-27":61.7,"2026-02-28":62.1,"2026-03-01":62.1,"2026-03-02":62.1,"2026-03-03":62.1,"2026-03-04":61.9,"2026-03-05":62.0,"2026-03-06":62.2,"2026-03-07":62.1,"2026-03-09":62.4,"2026-03-10":62.2,"2026-03-12":62.4,"2026-03-13":62.2,"2026-03-15":62.2,"2026-03-17":62.4,"2026-03-18":62.4,"2026-03-19":62.5,"2026-03-20":62.2,"2026-03-21":62.1,"2026-03-22":62.2,"2026-03-24":62.4,"2026-03-25":62.1,"2026-03-27":62.2,"2026-03-28":62.1,"2026-03-29":61.9,"2026-03-30":62.0,"2026-03-31":62.2,"2026-04-01":61.9,"2026-04-03":62.0,"2026-04-04":62.1,"2026-04-05":62.0,"2026-04-06":62.0,"2026-04-07":62.2,"2026-04-08":62.3,"2026-04-09":62.3,"2026-04-10":61.9,"2026-04-11":61.9,"2026-04-12":61.9,"2026-04-13":62.3,"2026-04-14":62.0,"2026-04-15":62.4,"2026-04-16":62.0,"2026-04-17":62.1,"2026-04-18":62.2,"2026-04-21":62.5,"2026-04-22":62.6,"2026-04-23":62.6,"2026-04-24":62.6,"2026-04-25":62.7,"2026-04-26":62.7,"2026-04-27":62.8,"2026-04-30":62.7,"2026-05-01":62.8,"2026-05-02":62.5,"2026-05-03":62.8,"2026-05-04":62.6,"2026-05-05":62.9,"2026-05-06":63.0,"2026-05-07":62.9,"2026-05-08":62.6,"2026-05-09":62.9,"2026-05-10":62.8,"2026-05-11":62.9,"2026-05-12":62.9,"2026-05-13":62.9,"2026-05-14":62.9,"2026-05-15":62.6,"2026-05-16":62.7,"2026-05-17":63.0,"2026-05-19":63.0,"2026-05-20":63.0,"2026-05-21":62.7,"2026-05-22":62.8,"2026-05-23":62.9,"2026-05-24":62.9,"2026-05-27":62.6,"2026-05-28":62.7,"2026-05-29":62.4,"2026-05-30":62.4,"2026-05-31":62.8,"2026-06-02":62.7,"2026-06-05":62.7,"2026-06-06":62.6,"2026-06-07":62.8,"2026-06-08":62.6,"2026-06-09":62.4,"2026-06-10":62.7,"2026-06-14":62.7,"2026-06-15":62.8,"2026-06-16":62.7,"2026-06-18":63.0,"2026-06-19":63.0,"2026-06-20":63.1,"2026-06-21":62.8,"2026-06-22":63.0,"2026-06-23":63.1,"2026-06-24":63.3,"2026-06-25":63.3,"2026-06-26":63.3,"2026-06-27":63.0,"2026-06-29":63.3,"2026-06-30":63.3,"2026-07-02":63.2,"2026-07-03":63.5,"2026-07-04":63.2,"2026-07-05":63.5,"2026-07-06":63.6,"2026-07-07":63.6,"2026-07-12":63.5,"2026-07-13":63.4,"2026-07-15":63.2,"2026-07-16":63.4,"2026-07-18":63.4,"2026-07-19":63.2,"2026-07-20":63.1,"2026-07-21":63.2,"2026-07-22":63.0,"2026-07-24":62.9,"2026-07-25":62.9,"2026-07-26":63.0,"2026-07-27":63.1,"2026-07-28":62.9,"2026-07-29":63.1,"2026-07-30":63.2,"2026-07-31":62.9,"2026-08-01":63.1,"2026-08-02":63.2,"2026-08-03":63.0,"2026-08-04":63.4,"2026-08-05":63.2,"2026-08-07":63.0,"2026-08-08":63.5,"2026-08-09":63.2,"2026-08-10":63.3,"2026-08-11":63.3,"2026-08-13":63.2,"2026-08-15":63.4,"2026-08-16":63.7,"2026-08-17":63.4,"2026-08-19":63.7,"2026-08-21":63.5,"2026-08-23":63.8,"2026-08-24":63.9,"2026-08-25":63.7,"2026-08-26":64.0,"2026-08-27":64.0,"2026-08-28":64.1,"2026-08-29":64.0,"2026-08-30":63.9,"2026-09-01":64.1,"2026-09-02":64.1,"2026-09-03":63.9,"2026-09-04":63.7,"2026-09-07":63.8,"2026-09-08":63.7,"2026-09-10":64.0,"2026-09-11":63.7,"2026-09-12":63.9,"2026-09-13":63.9,"2026-09-14":63.6,"2026-09-15":63.7,"2026-09-16":63.8,"2026-09-17":63.8,"2026-09-18":63.9,"2026-09-20":63.6,"2026-09-21":63.6,"2026-09-22":63.5,"2026-09-24":63.7,"2026-09-25":63.8,"2026-09-26":63.7,"2026-09-27":63.6,"2026-09-29":63.8,"2026-09-30":63.5,"2026-10-01":63.6,"2026-10-02":63.8,"2026-10-03":64.0,"2026-10-04":64.0,"2026-10-05":63.6,"2026-10-07":63.9,"2026-10-08":64.0,"2026-10-09":63.9,"2026-10-10":64.0,"2026-10-12":64.1,"2026-10-13":64.0,"2026-10-14":64.1,"2026-10-15":64.4,"2026-10-16":64.1,"2026-10-17":64.1,"2026-10-18":64.4,"2026-10-19":64.3,"2026-10-21":64.2,"2026-10-22":64.3,"2026-10-23":64.4,"2026-10-24":64.5,"2026-10-25":64.6,"2026-10-26":64.2,"2026-10-28":64.5,"2026-10-29":64.6,"2026-10-31":64.2,"2026-11-01":64.4,"2026-11-02":64.5,"2026-11-03":64.5,"2026-11-04":64.6,"2026-11-05":64.2,"2026-11-06":64.4,"2026-11-08":64.5,"2026-11-09":64.3,"2026-11-10":64.2,"2026-11-11":64.4,"2026-11-12":64.3,"2026-11-13":64.5,"2026-11-14":64.6,"2026-11-15":64.5,"2026-11-16":64.4,"2026-11-17":64.5,"2026-11-18":64.5,"2026-11-19":64.8,"2026-11-20":64.9,"2026-11-21":64.8,"2026-11-25":64.7,"2026-11-26":64.8,"2026-11-27":65.0,"2026-11-30":65.1,"2026-12-01":65.0,"2026-12-02":65.1,"2026-12-03":65.0,"2026-12-04":65.0,"2026-12-05":65.2,"2026-12-06":65.1,"2026-12-07":65.0,"2026-12-08":65.2,"2026-12-09":65.1,"2026-12-10":65.2,"2026-12-11":65.4,"2026-12-12":65.3};
const N4XH = {"Incline dumbbell press":[["2026-01-06","22x6,22x6,22x5,22x5"],["2026-01-09","22x5,22x5,22x4,22x4"],["2026-01-13","22x6,22x6,22x5,22x5"],["2026-01-16","22x7,22x7,22x6,22x6"],["2026-01-20","22x7,22x7,22x6,22x6"],["2026-01-23","22x7,22x7,22x6,22x6"],["2026-01-27","22x8,22x8,22x7,22x7"],["2026-02-03","22x8,22x8,22x7,22x7"],["2026-02-06","22x8,22x8,22x7,22x7"],["2026-02-13","22x9,22x9,22x8,22x8"],["2026-02-17","22x9,22x9,22x8,22x8"],["2026-02-20","22x9,22x9,22x8,22x8"],["2026-02-24","22x9,22x9,22x8,22x8"],["2026-02-27","22x9,22x9,22x8,22x8"],["2026-03-03","22x9,22x9,22x8,22x8"],["2026-03-06","22x10,22x10,22x9,22x9"],["2026-03-10","22x9,22x9,22x8,22x8"],["2026-03-13","24x6,24x6,24x5,24x5"],["2026-03-20","24x6,24x6,24x5,24x5"],["2026-03-24","24x7,24x7,24x6,24x6"],["2026-03-27","24x7,24x7,24x6,24x6"],["2026-04-03","24x7,24x7,24x6,24x6"],["2026-04-07","24x6,24x6,24x5,24x5"],["2026-04-10","24x7,24x7,24x6,24x6"],["2026-04-14","24x8,24x8,24x7,24x7"],["2026-04-17","24x8,24x8,24x7,24x7"],["2026-04-21","24x8,24x8,24x7,24x7"],["2026-04-24","24x8,24x8,24x7,24x7"],["2026-04-28","24x7,24x7,24x6,24x6"],["2026-05-01","24x8,24x8,24x7,24x7"],["2026-05-05","24x9,24x9,24x8,24x8"],["2026-05-08","24x9,24x9,24x8,24x8"],["2026-05-12","24x9,24x9,24x8,24x8"],["2026-05-15","24x8,24x8,24x7,24x7"],["2026-05-19","24x8,24x8,24x7,24x7"],["2026-05-22","24x9,24x9,24x8,24x8"],["2026-05-26","24x10,24x10,24x9,24x9"],["2026-05-29","24x10,24x10,24x9,24x9"],["2026-06-02","24x10,24x10,24x9,24x9"],["2026-06-05","26x6,26x6,26x5,26x5"],["2026-06-09","26x6,26x6,26x5,26x5"],["2026-06-12","26x6,26x6,26x5,26x5"],["2026-06-16","26x6,26x6,26x5,26x5"],["2026-06-23","26x7,26x7,26x6,26x6"],["2026-06-26","26x6,26x6,26x5,26x5"],["2026-06-30","26x7,26x7,26x6,26x6"],["2026-07-10","26x8,26x8,26x7,26x7"],["2026-07-21","26x8,26x8,26x7,26x7"],["2026-07-24","26x8,26x8,26x7,26x7"],["2026-07-28","26x8,26x8,26x7,26x7"],["2026-07-31","26x8,26x8,26x7,26x7"],["2026-08-04","26x9,26x9,26x8,26x8"],["2026-08-07","26x9,26x9,26x8,26x8"],["2026-08-11","26x8,26x8,26x7,26x7"],["2026-08-14","26x9,26x9,26x8,26x8"],["2026-08-18","26x8,26x8,26x7,26x7"],["2026-08-21","26x9,26x9,26x8,26x8"],["2026-08-25","26x10,26x10,26x9,26x9"],["2026-08-28","26x10,26x10,26x9,26x9"],["2026-09-01","26x10,26x10,26x9,26x9"],["2026-09-04","26x10,26x10,26x9,26x9"],["2026-09-11","28x6,28x6,28x5,28x5"],["2026-09-15","28x6,28x6,28x5,28x5"],["2026-09-18","28x7,28x7,28x6,28x6"],["2026-09-22","28x7,28x7,28x6,28x6"],["2026-09-25","28x7,28x7,28x6,28x6"],["2026-09-29","28x7,28x7,28x6,28x6"],["2026-10-01","28x7,28x7,28x6,28x6"],["2026-10-06","28x7,28x7,28x6,28x6"],["2026-10-10","28x7,28x7,28x6,28x6"],["2026-10-15","28x8,28x8,28x7,28x7"],["2026-10-21","28x8,28x8,28x7,28x7"],["2026-10-29","28x8,28x8,28x7,28x7"],["2026-11-04","28x8,28x8,28x7,28x7"],["2026-11-08","28x9,28x9,28x8,28x8"],["2026-11-11","28x9,28x9,28x8,28x8"],["2026-11-15","28x9,28x9,28x8,28x8"],["2026-11-19","28x9,28x9,28x8,28x8"],["2026-11-23","28x8,28x8,28x7,28x7"],["2026-11-26","28x9,28x9,28x8,28x8"],["2026-12-03","28x10,28x10,28x9,28x9"],["2026-12-08","28x10,28x10,28x9,28x9"],["2026-12-11","28x10,28x10,28x9,28x9"]],"Flat bench press":[["2026-01-06","65x5,65x5,65x4,65x4"],["2026-01-09","65x5,65x5,65x4,65x4"],["2026-01-13","65x5,65x5,65x4,65x4"],["2026-01-16","65x6,65x6,65x5,65x5"],["2026-01-20","65x6,65x6,65x5,65x5"],["2026-01-23","65x6,65x6,65x5,65x5"],["2026-01-27","65x7,65x7,65x6,65x6"],["2026-02-03","65x7,65x7,65x6,65x6"],["2026-02-06","65x7,65x7,65x6,65x6"],["2026-02-13","65x8,65x8,65x7,65x7"],["2026-02-17","67.5x5,67.5x5,67.5x4,67.5x4"],["2026-02-20","67.5x5,67.5x5,67.5x4,67.5x4"],["2026-02-24","67.5x5,67.5x5,67.5x4,67.5x4"],["2026-02-27","67.5x6,67.5x6,67.5x5,67.5x5"],["2026-03-03","67.5x6,67.5x6,67.5x5,67.5x5"],["2026-03-06","67.5x6,67.5x6,67.5x5,67.5x5"],["2026-03-10","67.5x6,67.5x6,67.5x5,67.5x5"],["2026-03-13","67.5x7,67.5x7,67.5x6,67.5x6"],["2026-03-20","67.5x7,67.5x7,67.5x6,67.5x6"],["2026-03-24","67.5x7,67.5x7,67.5x6,67.5x6"],["2026-03-27","67.5x7,67.5x7,67.5x6,67.5x6"],["2026-04-03","67.5x7,67.5x7,67.5x6,67.5x6"],["2026-04-07","67.5x7,67.5x7,67.5x6,67.5x6"],["2026-04-10","70x5,70x5,70x4,70x4"],["2026-04-14","70x5,70x5,70x4,70x4"],["2026-04-17","70x5,70x5,70x4,70x4"],["2026-04-21","70x6,70x6,70x5,70x5"],["2026-04-24","70x5,70x5,70x4,70x4"],["2026-04-28","70x6,70x6,70x5,70x5"],["2026-05-01","70x6,70x6,70x5,70x5"],["2026-05-05","70x6,70x6,70x5,70x5"],["2026-05-08","70x6,70x6,70x5,70x5"],["2026-05-12","70x7,70x7,70x6,70x6"],["2026-05-15","70x7,70x7,70x6,70x6"],["2026-05-19","70x7,70x7,70x6,70x6"],["2026-05-22","70x7,70x7,70x6,70x6"],["2026-05-26","70x7,70x7,70x6,70x6"],["2026-05-29","70x8,70x8,70x7,70x7"],["2026-06-02","70x8,70x8,70x7,70x7"],["2026-06-05","72.5x5,72.5x5,72.5x4,72.5x4"],["2026-06-09","72.5x5,72.5x5,72.5x4,72.5x4"],["2026-06-12","72.5x5,72.5x5,72.5x4,72.5x4"],["2026-06-16","72.5x6,72.5x6,72.5x5,72.5x5"],["2026-06-23","72.5x5,72.5x5,72.5x4,72.5x4"],["2026-06-26","72.5x6,72.5x6,72.5x5,72.5x5"],["2026-06-30","72.5x6,72.5x6,72.5x5,72.5x5"],["2026-07-10","72.5x7,72.5x7,72.5x6,72.5x6"],["2026-07-21","72.5x6,72.5x6,72.5x5,72.5x5"],["2026-07-24","72.5x7,72.5x7,72.5x6,72.5x6"],["2026-07-28","72.5x8,72.5x8,72.5x7,72.5x7"],["2026-07-31","72.5x8,72.5x8,72.5x7,72.5x7"],["2026-08-04","72.5x8,72.5x8,72.5x7,72.5x7"],["2026-08-07","75x5,75x5,75x4,75x4"],["2026-08-11","75x4,75x4,75x3,75x3"],["2026-08-14","75x5,75x5,75x4,75x4"],["2026-08-18","75x6,75x6,75x5,75x5"],["2026-08-21","75x6,75x6,75x5,75x5"],["2026-08-25","75x6,75x6,75x5,75x5"],["2026-08-28","75x6,75x6,75x5,75x5"],["2026-09-01","75x6,75x6,75x5,75x5"],["2026-09-04","75x6,75x6,75x5,75x5"],["2026-09-11","75x6,75x6,75x5,75x5"],["2026-09-15","75x7,75x7,75x6,75x6"],["2026-09-18","75x7,75x7,75x6,75x6"],["2026-09-22","75x7,75x7,75x6,75x6"],["2026-09-25","75x7,75x7,75x6,75x6"],["2026-09-29","75x8,75x8,75x7,75x7"],["2026-10-01","75x8,75x8,75x7,75x7"],["2026-10-06","75x8,75x8,75x7,75x7"],["2026-10-10","77.5x5,77.5x5,77.5x4,77.5x4"],["2026-10-15","77.5x5,77.5x5,77.5x4,77.5x4"],["2026-10-21","77.5x6,77.5x6,77.5x5,77.5x5"],["2026-10-29","77.5x6,77.5x6,77.5x5,77.5x5"],["2026-11-04","77.5x6,77.5x6,77.5x5,77.5x5"],["2026-11-08","77.5x6,77.5x6,77.5x5,77.5x5"],["2026-11-11","77.5x7,77.5x7,77.5x6,77.5x6"],["2026-11-15","77.5x6,77.5x6,77.5x5,77.5x5"],["2026-11-19","77.5x7,77.5x7,77.5x6,77.5x6"],["2026-11-23","77.5x6,77.5x6,77.5x5,77.5x5"],["2026-11-26","77.5x7,77.5x7,77.5x6,77.5x6"],["2026-12-03","77.5x7,77.5x7,77.5x6,77.5x6"],["2026-12-08","77.5x8,77.5x8,77.5x7,77.5x7"],["2026-12-11","77.5x7,77.5x7,77.5x6,77.5x6"]],"Seated dumbbell shoulder press":[["2026-01-06","16x6,16x6,16x5"],["2026-01-09","16x6,16x6,16x5"],["2026-01-13","16x6,16x6,16x5"],["2026-01-16","16x7,16x7,16x6"],["2026-01-20","16x7,16x7,16x6"],["2026-01-23","16x7,16x7,16x6"],["2026-01-27","16x7,16x7,16x6"],["2026-02-03","16x7,16x7,16x6"],["2026-02-06","16x8,16x8,16x7"],["2026-02-13","16x8,16x8,16x7"],["2026-02-17","16x8,16x8,16x7"],["2026-02-20","16x8,16x8,16x7"],["2026-02-24","16x8,16x8,16x7"],["2026-02-27","16x7,16x7,16x6"],["2026-03-03","16x9,16x9,16x8"],["2026-03-06","16x9,16x9,16x8"],["2026-03-10","16x9,16x9,16x8"],["2026-03-13","16x9,16x9,16x8"],["2026-03-20","16x8,16x8,16x7"],["2026-03-24","16x9,16x9,16x8"],["2026-03-27","16x10,16x10,16x9"],["2026-04-03","16x10,16x10,16x9"],["2026-04-07","16x10,16x10,16x9"],["2026-04-10","18x6,18x6,18x5"],["2026-04-14","18x6,18x6,18x5"],["2026-04-17","18x6,18x6,18x5"],["2026-04-21","18x6,18x6,18x5"],["2026-04-24","18x7,18x7,18x6"],["2026-04-28","18x7,18x7,18x6"],["2026-05-01","18x7,18x7,18x6"],["2026-05-05","18x6,18x6,18x5"],["2026-05-08","18x6,18x6,18x5"],["2026-05-12","18x6,18x6,18x5"],["2026-05-15","18x7,18x7,18x6"],["2026-05-19","18x7,18x7,18x6"],["2026-05-22","18x8,18x8,18x7"],["2026-05-26","18x8,18x8,18x7"],["2026-05-29","18x8,18x8,18x7"],["2026-06-02","18x8,18x8,18x7"],["2026-06-05","18x8,18x8,18x7"],["2026-06-09","18x8,18x8,18x7"],["2026-06-12","18x8,18x8,18x7"],["2026-06-16","18x8,18x8,18x7"],["2026-06-23","18x9,18x9,18x8"],["2026-06-26","18x9,18x9,18x8"],["2026-06-30","18x9,18x9,18x8"],["2026-07-10","18x9,18x9,18x8"],["2026-07-21","18x10,18x10,18x9"],["2026-07-24","18x10,18x10,18x9"],["2026-07-28","18x10,18x10,18x9"],["2026-07-31","18x10,18x10,18x9"],["2026-08-04","18x10,18x10,18x9"],["2026-08-07","20x6,20x6,20x5"],["2026-08-11","20x6,20x6,20x5"],["2026-08-14","20x5,20x5,20x4"],["2026-08-18","20x6,20x6,20x5"],["2026-08-21","20x7,20x7,20x6"],["2026-08-25","20x7,20x7,20x6"],["2026-08-28","20x6,20x6,20x5"],["2026-09-01","20x6,20x6,20x5"],["2026-09-04","20x7,20x7,20x6"],["2026-09-11","20x7,20x7,20x6"],["2026-09-15","20x7,20x7,20x6"],["2026-09-18","20x6,20x6,20x5"],["2026-09-22","20x8,20x8,20x7"],["2026-09-25","20x8,20x8,20x7"],["2026-09-29","20x7,20x7,20x6"],["2026-10-01","20x8,20x8,20x7"],["2026-10-06","20x8,20x8,20x7"],["2026-10-10","20x8,20x8,20x7"],["2026-10-15","20x8,20x8,20x7"],["2026-10-21","20x8,20x8,20x7"],["2026-10-29","20x9,20x9,20x8"],["2026-11-04","20x9,20x9,20x8"],["2026-11-08","20x9,20x9,20x8"],["2026-11-11","20x9,20x9,20x8"],["2026-11-15","20x9,20x9,20x8"],["2026-11-19","20x9,20x9,20x8"],["2026-11-23","20x9,20x9,20x8"],["2026-11-26","20x10,20x10,20x9"],["2026-12-03","20x10,20x10,20x9"],["2026-12-08","20x10,20x10,20x9"],["2026-12-11","20x10,20x10,20x9"]],"Cable lateral raise":[["2026-01-06","5x10,5x10,5x9,5x9"],["2026-01-09","5x10,5x10,5x9,5x9"],["2026-01-13","5x11,5x11,5x10,5x10"],["2026-01-16","5x11,5x11,5x10,5x10"],["2026-01-20","5x11,5x11,5x10,5x10"],["2026-01-23","5x10,5x10,5x9,5x9"],["2026-01-27","5x11,5x11,5x10,5x10"],["2026-02-03","5x12,5x12,5x11,5x11"],["2026-02-06","5x12,5x12,5x11,5x11"],["2026-02-13","5x12,5x12,5x11,5x11"],["2026-02-17","5x13,5x13,5x12,5x12"],["2026-02-20","5x12,5x12,5x11,5x11"],["2026-02-24","5x12,5x12,5x11,5x11"],["2026-02-27","5x13,5x13,5x12,5x12"],["2026-03-03","5x13,5x13,5x12,5x12"],["2026-03-06","5x13,5x13,5x12,5x12"],["2026-03-10","5x14,5x14,5x13,5x13"],["2026-03-13","5x13,5x13,5x12,5x12"],["2026-03-20","5x14,5x14,5x13,5x13"],["2026-03-24","5x14,5x14,5x13,5x13"],["2026-03-27","5x14,5x14,5x13,5x13"],["2026-04-03","5x15,5x15,5x14,5x14"],["2026-04-07","5x15,5x15,5x14,5x14"],["2026-04-10","6x10,6x10,6x9,6x9"],["2026-04-14","6x10,6x10,6x9,6x9"],["2026-04-17","6x10,6x10,6x9,6x9"],["2026-04-21","6x10,6x10,6x9,6x9"],["2026-04-24","6x11,6x11,6x10,6x10"],["2026-04-28","6x11,6x11,6x10,6x10"],["2026-05-01","6x11,6x11,6x10,6x10"],["2026-05-05","6x11,6x11,6x10,6x10"],["2026-05-08","6x10,6x10,6x9,6x9"],["2026-05-12","6x11,6x11,6x10,6x10"],["2026-05-15","6x11,6x11,6x10,6x10"],["2026-05-19","6x11,6x11,6x10,6x10"],["2026-05-22","6x12,6x12,6x11,6x11"],["2026-05-26","6x12,6x12,6x11,6x11"],["2026-05-29","6x12,6x12,6x11,6x11"],["2026-06-02","6x12,6x12,6x11,6x11"],["2026-06-05","6x13,6x13,6x12,6x12"],["2026-06-09","6x13,6x13,6x12,6x12"],["2026-06-12","6x13,6x13,6x12,6x12"],["2026-06-16","6x13,6x13,6x12,6x12"],["2026-06-23","6x13,6x13,6x12,6x12"],["2026-06-26","6x13,6x13,6x12,6x12"],["2026-06-30","6x14,6x14,6x13,6x13"],["2026-07-10","6x13,6x13,6x12,6x12"],["2026-07-21","6x14,6x14,6x13,6x13"],["2026-07-24","6x15,6x15,6x14,6x14"],["2026-07-28","6x15,6x15,6x14,6x14"],["2026-07-31","6x15,6x15,6x14,6x14"],["2026-08-04","6x15,6x15,6x14,6x14"],["2026-08-07","7x10,7x10,7x9,7x9"],["2026-08-11","7x10,7x10,7x9,7x9"],["2026-08-14","7x10,7x10,7x9,7x9"],["2026-08-18","7x11,7x11,7x10,7x10"],["2026-08-21","7x11,7x11,7x10,7x10"],["2026-08-25","7x11,7x11,7x10,7x10"],["2026-08-28","7x11,7x11,7x10,7x10"],["2026-09-01","7x11,7x11,7x10,7x10"],["2026-09-04","7x11,7x11,7x10,7x10"],["2026-09-11","7x11,7x11,7x10,7x10"],["2026-09-15","7x12,7x12,7x11,7x11"],["2026-09-18","7x12,7x12,7x11,7x11"],["2026-09-22","7x12,7x12,7x11,7x11"],["2026-09-25","7x12,7x12,7x11,7x11"],["2026-09-29","7x12,7x12,7x11,7x11"],["2026-10-01","7x12,7x12,7x11,7x11"],["2026-10-06","7x12,7x12,7x11,7x11"],["2026-10-10","7x13,7x13,7x12,7x12"],["2026-10-15","7x13,7x13,7x12,7x12"],["2026-10-21","7x13,7x13,7x12,7x12"],["2026-10-29","7x13,7x13,7x12,7x12"],["2026-11-04","7x14,7x14,7x13,7x13"],["2026-11-08","7x14,7x14,7x13,7x13"],["2026-11-11","7x14,7x14,7x13,7x13"],["2026-11-15","7x14,7x14,7x13,7x13"],["2026-11-19","7x14,7x14,7x13,7x13"],["2026-11-23","7x13,7x13,7x12,7x12"],["2026-11-26","7x14,7x14,7x13,7x13"],["2026-12-03","7x15,7x15,7x14,7x14"],["2026-12-08","7x14,7x14,7x13,7x13"],["2026-12-11","7x14,7x14,7x14,7x13,7x13"]],"Overhead cable triceps extension":[["2026-01-06","15x8,15x8,15x7"],["2026-01-09","15x8,15x8,15x7"],["2026-01-13","15x8,15x8,15x7"],["2026-01-16","15x9,15x9,15x8"],["2026-01-20","15x9,15x9,15x8"],["2026-01-23","15x8,15x8,15x7"],["2026-01-27","15x9,15x9,15x8"],["2026-02-03","15x8,15x8,15x7"],["2026-02-06","15x10,15x10,15x9"],["2026-02-13","15x10,15x10,15x9"],["2026-02-17","15x9,15x9,15x8"],["2026-02-20","15x10,15x10,15x9"],["2026-02-24","15x9,15x9,15x8"],["2026-02-27","15x10,15x10,15x9"],["2026-03-03","15x11,15x11,15x10"],["2026-03-06","15x11,15x11,15x10"],["2026-03-10","15x11,15x11,15x10"],["2026-03-13","15x11,15x11,15x10"],["2026-03-20","15x11,15x11,15x10"],["2026-03-24","15x11,15x11,15x10"],["2026-03-27","15x12,15x12,15x11"],["2026-04-03","15x12,15x12,15x11"],["2026-04-07","15x12,15x12,15x11"],["2026-04-10","17.5x7,17.5x7,17.5x6"],["2026-04-14","17.5x7,17.5x7,17.5x6"],["2026-04-17","17.5x7,17.5x7,17.5x6"],["2026-04-21","17.5x8,17.5x8,17.5x7"],["2026-04-24","17.5x8,17.5x8,17.5x7"],["2026-04-28","17.5x9,17.5x9,17.5x8"],["2026-05-01","17.5x9,17.5x9,17.5x8"],["2026-05-05","17.5x9,17.5x9,17.5x8"],["2026-05-08","17.5x9,17.5x9,17.5x8"],["2026-05-12","17.5x9,17.5x9,17.5x8"],["2026-05-15","17.5x9,17.5x9,17.5x8"],["2026-05-19","17.5x9,17.5x9,17.5x8"],["2026-05-22","17.5x9,17.5x9,17.5x8"],["2026-05-26","17.5x10,17.5x10,17.5x9"],["2026-05-29","17.5x10,17.5x10,17.5x9"],["2026-06-02","17.5x10,17.5x10,17.5x9"],["2026-06-05","17.5x10,17.5x10,17.5x9"],["2026-06-09","17.5x10,17.5x10,17.5x9"],["2026-06-12","17.5x10,17.5x10,17.5x9"],["2026-06-16","17.5x9,17.5x9,17.5x8"],["2026-06-23","17.5x11,17.5x11,17.5x10"],["2026-06-26","17.5x11,17.5x11,17.5x10"],["2026-06-30","17.5x11,17.5x11,17.5x10"],["2026-07-10","17.5x11,17.5x11,17.5x10"],["2026-07-21","17.5x12,17.5x12,17.5x11"],["2026-07-24","17.5x12,17.5x12,17.5x11"],["2026-07-28","17.5x12,17.5x12,17.5x11"],["2026-07-31","17.5x12,17.5x12,17.5x11"],["2026-08-04","17.5x12,17.5x12,17.5x11"],["2026-08-07","20x8,20x8,20x7"],["2026-08-11","20x8,20x8,20x7"],["2026-08-14","20x8,20x8,20x7"],["2026-08-18","20x8,20x8,20x7"],["2026-08-21","20x9,20x9,20x8"],["2026-08-25","20x8,20x8,20x7"],["2026-08-28","20x9,20x9,20x8"],["2026-09-01","20x9,20x9,20x8"],["2026-09-04","20x9,20x9,20x8"],["2026-09-11","20x9,20x9,20x8"],["2026-09-15","20x8,20x8,20x7"],["2026-09-18","20x9,20x9,20x8"],["2026-09-22","20x10,20x10,20x9"],["2026-09-25","20x9,20x9,20x8"],["2026-09-29","20x10,20x10,20x9"],["2026-10-01","20x9,20x9,20x8"],["2026-10-06","20x10,20x10,20x9"],["2026-10-10","20x10,20x10,20x9"],["2026-10-15","20x9,20x9,20x8"],["2026-10-21","20x10,20x10,20x9"],["2026-10-29","20x11,20x11,20x10"],["2026-11-04","20x11,20x11,20x10"],["2026-11-08","20x11,20x11,20x10"],["2026-11-11","20x11,20x11,20x10"],["2026-11-15","20x11,20x11,20x10"],["2026-11-19","20x11,20x11,20x10"],["2026-11-23","20x11,20x11,20x10"],["2026-11-26","20x12,20x12,20x11"],["2026-12-03","20x12,20x12,20x11"],["2026-12-08","20x12,20x12,20x11"],["2026-12-11","20x12,20x12,20x11"]],"Pull-ups":[["2026-01-07","0x6,0x6,0x5,0x5"],["2026-01-10","0x6,0x6,0x5,0x5"],["2026-01-14","0x6,0x6,0x5,0x5"],["2026-01-21","0x6,0x6,0x5,0x5"],["2026-01-24","0x6,0x6,0x5,0x5"],["2026-01-28","0x6,0x6,0x5,0x5"],["2026-01-31","0x7,0x7,0x6,0x6"],["2026-02-07","0x6,0x6,0x5,0x5"],["2026-02-11","0x7,0x7,0x6,0x6"],["2026-02-14","0x7,0x7,0x6,0x6"],["2026-02-18","0x7,0x7,0x6,0x6"],["2026-02-25","0x7,0x7,0x6,0x6"],["2026-02-28","0x7,0x7,0x6,0x6"],["2026-03-04","0x7,0x7,0x6,0x6"],["2026-03-11","0x7,0x7,0x6,0x6"],["2026-03-18","0x7,0x7,0x6,0x6"],["2026-03-21","0x7,0x7,0x6,0x6"],["2026-03-28","0x7,0x7,0x6,0x6"],["2026-04-01","0x8,0x8,0x7,0x7"],["2026-04-04","0x8,0x8,0x7,0x7"],["2026-04-08","0x8,0x8,0x7,0x7"],["2026-04-15","0x8,0x8,0x7,0x7"],["2026-04-18","0x8,0x8,0x7,0x7"],["2026-04-22","0x8,0x8,0x7,0x7"],["2026-04-25","0x8,0x8,0x7,0x7"],["2026-05-06","0x8,0x8,0x7,0x7"],["2026-05-09","0x8,0x8,0x7,0x7"],["2026-05-13","0x8,0x8,0x7,0x7"],["2026-05-16","0x8,0x8,0x7,0x7"],["2026-05-20","0x8,0x8,0x7,0x7"],["2026-05-23","0x8,0x8,0x7,0x7"],["2026-05-27","0x8,0x8,0x7,0x7"],["2026-05-30","0x8,0x8,0x7,0x7"],["2026-06-03","0x7,0x7,0x6,0x6"],["2026-06-06","0x9,0x9,0x8,0x8"],["2026-06-10","0x9,0x9,0x8,0x8"],["2026-06-17","0x9,0x9,0x8,0x8"],["2026-06-20","0x9,0x9,0x8,0x8"],["2026-06-24","0x9,0x9,0x8,0x8"],["2026-07-04","0x9,0x9,0x8,0x8"],["2026-07-08","0x9,0x9,0x8,0x8"],["2026-07-11","0x8,0x8,0x7,0x7"],["2026-07-18","0x9,0x9,0x8,0x8"],["2026-07-22","0x9,0x9,0x8,0x8"],["2026-07-25","0x9,0x9,0x8,0x8"],["2026-07-29","0x8,0x8,0x7,0x7"],["2026-08-01","0x9,0x9,0x8,0x8"],["2026-08-05","0x9,0x9,0x8,0x8"],["2026-08-08","0x9,0x9,0x8,0x8"],["2026-08-12","0x9,0x9,0x8,0x8"],["2026-08-15","0x9,0x9,0x8,0x8"],["2026-08-19","0x10,0x10,0x9,0x9"],["2026-08-22","0x10,0x10,0x9,0x9"],["2026-08-26","0x10,0x10,0x9,0x9"],["2026-08-29","0x10,0x10,0x9,0x9"],["2026-09-02","0x10,0x10,0x9,0x9"],["2026-09-05","0x10,0x10,0x9,0x9"],["2026-09-09","0x10,0x10,0x9,0x9"],["2026-09-12","0x9,0x9,0x8,0x8"],["2026-09-16","0x10,0x10,0x9,0x9"],["2026-09-19","0x10,0x10,0x9,0x9"],["2026-09-23","0x10,0x10,0x9,0x9"],["2026-09-30","0x10,0x10,0x9,0x9"],["2026-10-02","0x10,0x10,0x9,0x9"],["2026-10-07","0x10,0x10,0x9,0x9"],["2026-10-13","0x10,0x10,0x9,0x9"],["2026-10-17","0x10,0x10,0x9,0x9"],["2026-10-22","0x10,0x10,0x9,0x9"],["2026-11-01","0x10,0x10,0x9,0x9"],["2026-11-05","0x11,0x11,0x10,0x10"],["2026-11-09","0x11,0x11,0x10,0x10"],["2026-11-12","0x11,0x11,0x10,0x10"],["2026-11-16","0x10,0x10,0x9,0x9"],["2026-11-21","0x11,0x11,0x10,0x10"],["2026-11-24","0x11,0x11,0x10,0x10"],["2026-11-27","0x11,0x11,0x10,0x10"],["2026-12-04","0x10,0x10,0x9,0x9"],["2026-12-09","0x11,0x11,0x10,0x10"]],"Lat pulldown":[["2026-01-07","50x8,50x8,50x7,50x7"],["2026-01-10","50x8,50x8,50x7,50x7"],["2026-01-14","50x9,50x9,50x8,50x8"],["2026-01-21","50x9,50x9,50x8,50x8"],["2026-01-24","50x10,50x10,50x9,50x9"],["2026-01-28","50x10,50x10,50x9,50x9"],["2026-01-31","50x11,50x11,50x10,50x10"],["2026-02-07","50x10,50x10,50x9,50x9"],["2026-02-11","50x11,50x11,50x10,50x10"],["2026-02-14","50x12,50x12,50x11,50x11"],["2026-02-18","52.5x8,52.5x8,52.5x7,52.5x7"],["2026-02-25","52.5x9,52.5x9,52.5x8,52.5x8"],["2026-02-28","52.5x9,52.5x9,52.5x8,52.5x8"],["2026-03-04","52.5x9,52.5x9,52.5x8,52.5x8"],["2026-03-11","52.5x10,52.5x10,52.5x9,52.5x9"],["2026-03-18","52.5x10,52.5x10,52.5x9,52.5x9"],["2026-03-21","52.5x11,52.5x11,52.5x10,52.5x10"],["2026-03-28","52.5x11,52.5x11,52.5x10,52.5x10"],["2026-04-01","52.5x11,52.5x11,52.5x10,52.5x10"],["2026-04-04","52.5x12,52.5x12,52.5x11,52.5x11"],["2026-04-08","52.5x12,52.5x12,52.5x11,52.5x11"],["2026-04-15","55x8,55x8,55x7,55x7"],["2026-04-18","55x8,55x8,55x7,55x7"],["2026-04-22","55x9,55x9,55x8,55x8"],["2026-04-25","55x9,55x9,55x8,55x8"],["2026-05-06","55x9,55x9,55x8,55x8"],["2026-05-09","55x10,55x10,55x9,55x9"],["2026-05-13","55x9,55x9,55x8,55x8"],["2026-05-16","55x11,55x11,55x10,55x10"],["2026-05-20","55x11,55x11,55x10,55x10"],["2026-05-23","55x11,55x11,55x10,55x10"],["2026-05-27","55x11,55x11,55x10,55x10"],["2026-05-30","55x12,55x12,55x11,55x11"],["2026-06-03","55x11,55x11,55x10,55x10"],["2026-06-06","57.5x8,57.5x8,57.5x7,57.5x7"],["2026-06-10","57.5x8,57.5x8,57.5x7,57.5x7"],["2026-06-17","57.5x9,57.5x9,57.5x8,57.5x8"],["2026-06-20","57.5x8,57.5x8,57.5x7,57.5x7"],["2026-06-24","57.5x9,57.5x9,57.5x8,57.5x8"],["2026-07-04","57.5x10,57.5x10,57.5x9,57.5x9"],["2026-07-08","57.5x10,57.5x10,57.5x9,57.5x9"],["2026-07-11","57.5x10,57.5x10,57.5x9,57.5x9"],["2026-07-18","57.5x11,57.5x11,57.5x10,57.5x10"],["2026-07-22","57.5x11,57.5x11,57.5x10,57.5x10"],["2026-07-25","57.5x11,57.5x11,57.5x10,57.5x10"],["2026-07-29","57.5x12,57.5x12,57.5x11,57.5x11"],["2026-08-01","57.5x12,57.5x12,57.5x11,57.5x11"],["2026-08-05","60x8,60x8,60x7,60x7"],["2026-08-08","60x8,60x8,60x7,60x7"],["2026-08-12","60x8,60x8,60x7,60x7"],["2026-08-15","60x9,60x9,60x8,60x8"],["2026-08-19","60x9,60x9,60x8,60x8"],["2026-08-22","60x9,60x9,60x8,60x8"],["2026-08-26","60x9,60x9,60x8,60x8"],["2026-08-29","60x10,60x10,60x9,60x9"],["2026-09-02","60x10,60x10,60x9,60x9"],["2026-09-05","60x10,60x10,60x9,60x9"],["2026-09-09","60x10,60x10,60x9,60x9"],["2026-09-12","60x10,60x10,60x9,60x9"],["2026-09-16","60x11,60x11,60x10,60x10"],["2026-09-19","60x11,60x11,60x10,60x10"],["2026-09-23","60x11,60x11,60x10,60x10"],["2026-09-30","60x12,60x12,60x11,60x11"],["2026-10-02","60x12,60x12,60x11,60x11"],["2026-10-07","60x12,60x12,60x11,60x11"],["2026-10-13","62.5x8,62.5x8,62.5x7,62.5x7"],["2026-10-17","62.5x9,62.5x9,62.5x8,62.5x8"],["2026-10-22","62.5x9,62.5x9,62.5x8,62.5x8"],["2026-11-01","62.5x10,62.5x10,62.5x9,62.5x9"],["2026-11-05","62.5x9,62.5x9,62.5x8,62.5x8"],["2026-11-09","62.5x10,62.5x10,62.5x9,62.5x9"],["2026-11-12","62.5x10,62.5x10,62.5x9,62.5x9"],["2026-11-16","62.5x10,62.5x10,62.5x9,62.5x9"],["2026-11-21","62.5x11,62.5x11,62.5x10,62.5x10"],["2026-11-24","62.5x11,62.5x11,62.5x10,62.5x10"],["2026-11-27","62.5x11,62.5x11,62.5x10,62.5x10"],["2026-12-04","62.5x12,62.5x12,62.5x11,62.5x11"],["2026-12-09","62.5x12,62.5x12,62.5x11,62.5x11"]],"Chest-supported row":[["2026-01-07","50x8,50x8,50x7,50x7"],["2026-01-10","50x9,50x9,50x8,50x8"],["2026-01-14","50x9,50x9,50x8,50x8"],["2026-01-21","50x9,50x9,50x8,50x8"],["2026-01-24","50x10,50x10,50x9,50x9"],["2026-01-28","50x10,50x10,50x9,50x9"],["2026-01-31","50x10,50x10,50x9,50x9"],["2026-02-07","50x11,50x11,50x10,50x10"],["2026-02-11","50x11,50x11,50x10,50x10"],["2026-02-14","50x11,50x11,50x10,50x10"],["2026-02-18","50x12,50x12,50x11,50x11"],["2026-02-25","50x12,50x12,50x11,50x11"],["2026-02-28","52.5x8,52.5x8,52.5x7,52.5x7"],["2026-03-04","52.5x8,52.5x8,52.5x7,52.5x7"],["2026-03-11","52.5x9,52.5x9,52.5x8,52.5x8"],["2026-03-18","52.5x9,52.5x9,52.5x8,52.5x8"],["2026-03-21","52.5x10,52.5x10,52.5x9,52.5x9"],["2026-03-28","52.5x10,52.5x10,52.5x9,52.5x9"],["2026-04-01","52.5x10,52.5x10,52.5x9,52.5x9"],["2026-04-04","52.5x10,52.5x10,52.5x9,52.5x9"],["2026-04-08","52.5x11,52.5x11,52.5x10,52.5x10"],["2026-04-15","52.5x11,52.5x11,52.5x10,52.5x10"],["2026-04-18","52.5x11,52.5x11,52.5x10,52.5x10"],["2026-04-22","52.5x11,52.5x11,52.5x10,52.5x10"],["2026-04-25","52.5x12,52.5x12,52.5x11,52.5x11"],["2026-05-06","55x8,55x8,55x7,55x7"],["2026-05-09","55x8,55x8,55x7,55x7"],["2026-05-13","55x8,55x8,55x7,55x7"],["2026-05-16","55x9,55x9,55x8,55x8"],["2026-05-20","55x9,55x9,55x8,55x8"],["2026-05-23","55x9,55x9,55x8,55x8"],["2026-05-27","55x8,55x8,55x7,55x7"],["2026-05-30","55x10,55x10,55x9,55x9"],["2026-06-03","55x10,55x10,55x9,55x9"],["2026-06-06","55x10,55x10,55x9,55x9"],["2026-06-10","55x10,55x10,55x9,55x9"],["2026-06-17","55x11,55x11,55x10,55x10"],["2026-06-20","55x11,55x11,55x10,55x10"],["2026-06-24","55x11,55x11,55x10,55x10"],["2026-07-04","55x12,55x12,55x11,55x11"],["2026-07-08","55x12,55x12,55x11,55x11"],["2026-07-11","57.5x8,57.5x8,57.5x7,57.5x7"],["2026-07-18","57.5x8,57.5x8,57.5x7,57.5x7"],["2026-07-22","57.5x8,57.5x8,57.5x7,57.5x7"],["2026-07-25","57.5x9,57.5x9,57.5x8,57.5x8"],["2026-07-29","57.5x9,57.5x9,57.5x8,57.5x8"],["2026-08-01","57.5x9,57.5x9,57.5x8,57.5x8"],["2026-08-05","57.5x9,57.5x9,57.5x8,57.5x8"],["2026-08-08","57.5x10,57.5x10,57.5x9,57.5x9"],["2026-08-12","57.5x10,57.5x10,57.5x9,57.5x9"],["2026-08-15","57.5x10,57.5x10,57.5x9,57.5x9"],["2026-08-19","57.5x10,57.5x10,57.5x9,57.5x9"],["2026-08-22","57.5x9,57.5x9,57.5x8,57.5x8"],["2026-08-26","57.5x10,57.5x10,57.5x9,57.5x9"],["2026-08-29","57.5x11,57.5x11,57.5x10,57.5x10"],["2026-09-02","57.5x11,57.5x11,57.5x10,57.5x10"],["2026-09-05","57.5x11,57.5x11,57.5x10,57.5x10"],["2026-09-09","57.5x10,57.5x10,57.5x9,57.5x9"],["2026-09-12","57.5x11,57.5x11,57.5x10,57.5x10"],["2026-09-16","57.5x12,57.5x12,57.5x11,57.5x11"],["2026-09-19","57.5x12,57.5x12,57.5x11,57.5x11"],["2026-09-23","57.5x12,57.5x12,57.5x11,57.5x11"],["2026-09-30","60x8,60x8,60x7,60x7"],["2026-10-02","60x8,60x8,60x7,60x7"],["2026-10-07","60x9,60x9,60x8,60x8"],["2026-10-13","60x9,60x9,60x8,60x8"],["2026-10-17","60x9,60x9,60x8,60x8"],["2026-10-22","60x8,60x8,60x7,60x7"],["2026-11-01","60x10,60x10,60x9,60x9"],["2026-11-05","60x10,60x10,60x9,60x9"],["2026-11-09","60x10,60x10,60x9,60x9"],["2026-11-12","60x10,60x10,60x9,60x9"],["2026-11-16","60x10,60x10,60x9,60x9"],["2026-11-21","60x11,60x11,60x10,60x10"],["2026-11-24","60x11,60x11,60x10,60x10"],["2026-11-27","60x11,60x11,60x10,60x10"],["2026-12-04","60x11,60x11,60x10,60x10"],["2026-12-09","60x12,60x12,60x11,60x11"]],"Face pull":[["2026-01-07","15x12,15x12,15x11"],["2026-01-10","15x12,15x12,15x11"],["2026-01-14","15x12,15x12,15x11"],["2026-01-21","15x13,15x13,15x12"],["2026-01-24","15x13,15x13,15x12"],["2026-01-28","15x13,15x13,15x12"],["2026-01-31","15x13,15x13,15x12"],["2026-02-07","15x13,15x13,15x12"],["2026-02-11","15x13,15x13,15x12"],["2026-02-14","15x13,15x13,15x12"],["2026-02-18","15x13,15x13,15x12"],["2026-02-25","15x14,15x14,15x13"],["2026-02-28","15x14,15x14,15x13"],["2026-03-04","15x14,15x14,15x13"],["2026-03-11","15x14,15x14,15x13"],["2026-03-18","15x14,15x14,15x13"],["2026-03-21","15x14,15x14,15x13"],["2026-03-28","15x15,15x15,15x14"],["2026-04-01","15x15,15x15,15x14"],["2026-04-04","15x15,15x15,15x14"],["2026-04-08","15x15,15x15,15x14"],["2026-04-15","17.5x12,17.5x12,17.5x11"],["2026-04-18","17.5x12,17.5x12,17.5x11"],["2026-04-22","17.5x12,17.5x12,17.5x11"],["2026-04-25","17.5x12,17.5x12,17.5x11"],["2026-05-06","17.5x13,17.5x13,17.5x12"],["2026-05-09","17.5x12,17.5x12,17.5x11"],["2026-05-13","17.5x13,17.5x13,17.5x12"],["2026-05-16","17.5x13,17.5x13,17.5x12"],["2026-05-20","17.5x12,17.5x12,17.5x11"],["2026-05-23","17.5x13,17.5x13,17.5x12"],["2026-05-27","17.5x13,17.5x13,17.5x12"],["2026-05-30","17.5x13,17.5x13,17.5x12"],["2026-06-03","17.5x13,17.5x13,17.5x12"],["2026-06-06","17.5x13,17.5x13,17.5x12"],["2026-06-10","17.5x14,17.5x14,17.5x13"],["2026-06-17","17.5x14,17.5x14,17.5x13"],["2026-06-20","17.5x14,17.5x14,17.5x13"],["2026-06-24","17.5x14,17.5x14,17.5x13"],["2026-07-04","17.5x14,17.5x14,17.5x13"],["2026-07-08","17.5x14,17.5x14,17.5x13"],["2026-07-11","17.5x14,17.5x14,17.5x13"],["2026-07-18","17.5x15,17.5x15,17.5x14"],["2026-07-22","17.5x15,17.5x15,17.5x14"],["2026-07-25","17.5x15,17.5x15,17.5x14"],["2026-07-29","17.5x15,17.5x15,17.5x14"],["2026-08-01","17.5x15,17.5x15,17.5x14"],["2026-08-05","20x12,20x12,20x11"],["2026-08-08","20x11,20x11,20x10"],["2026-08-12","20x12,20x12,20x11"],["2026-08-15","20x11,20x11,20x10"],["2026-08-19","20x12,20x12,20x11"],["2026-08-22","20x12,20x12,20x11"],["2026-08-26","20x13,20x13,20x12"],["2026-08-29","20x12,20x12,20x11"],["2026-09-02","20x13,20x13,20x12"],["2026-09-05","20x13,20x13,20x12"],["2026-09-09","20x13,20x13,20x12"],["2026-09-12","20x13,20x13,20x12"],["2026-09-16","20x13,20x13,20x12"],["2026-09-19","20x13,20x13,20x12"],["2026-09-23","20x13,20x13,20x12"],["2026-09-30","20x13,20x13,20x12"],["2026-10-02","20x13,20x13,20x12"],["2026-10-07","20x13,20x13,20x12"],["2026-10-13","20x14,20x14,20x13"],["2026-10-17","20x14,20x14,20x13"],["2026-10-22","20x14,20x14,20x13"],["2026-11-01","20x14,20x14,20x13"],["2026-11-05","20x14,20x14,20x13"],["2026-11-09","20x14,20x14,20x13"],["2026-11-12","20x14,20x14,20x13"],["2026-11-16","20x14,20x14,20x13"],["2026-11-21","20x15,20x15,20x14"],["2026-11-24","20x15,20x15,20x14"],["2026-11-27","20x15,20x15,20x14"],["2026-12-04","20x15,20x15,20x14"],["2026-12-09","20x15,20x15,20x14"]],"Incline dumbbell curl":[["2026-01-07","10x8,10x8,10x7"],["2026-01-10","10x8,10x8,10x7"],["2026-01-14","10x8,10x8,10x7"],["2026-01-21","10x9,10x9,10x8"],["2026-01-24","10x9,10x9,10x8"],["2026-01-28","10x8,10x8,10x7"],["2026-01-31","10x9,10x9,10x8"],["2026-02-07","10x9,10x9,10x8"],["2026-02-11","10x9,10x9,10x8"],["2026-02-14","10x9,10x9,10x8"],["2026-02-18","10x9,10x9,10x8"],["2026-02-25","10x10,10x10,10x9"],["2026-02-28","10x10,10x10,10x9"],["2026-03-04","10x9,10x9,10x8"],["2026-03-11","10x10,10x10,10x9"],["2026-03-18","10x10,10x10,10x9"],["2026-03-21","10x10,10x10,10x9"],["2026-03-28","10x10,10x10,10x9"],["2026-04-01","10x10,10x10,10x9"],["2026-04-04","10x11,10x11,10x10"],["2026-04-08","10x11,10x11,10x10"],["2026-04-15","10x11,10x11,10x10"],["2026-04-18","10x11,10x11,10x10"],["2026-04-22","10x11,10x11,10x10"],["2026-04-25","10x10,10x10,10x9"],["2026-05-06","10x11,10x11,10x10"],["2026-05-09","10x10,10x10,10x9"],["2026-05-13","10x11,10x11,10x10"],["2026-05-16","10x12,10x12,10x11"],["2026-05-20","10x12,10x12,10x11"],["2026-05-23","10x12,10x12,10x11"],["2026-05-27","10x11,10x11,10x10"],["2026-05-30","10x12,10x12,10x11"],["2026-06-03","10x12,10x12,10x11"],["2026-06-06","12x7,12x7,12x6"],["2026-06-10","12x8,12x8,12x7"],["2026-06-17","12x8,12x8,12x7"],["2026-06-20","12x8,12x8,12x7"],["2026-06-24","12x8,12x8,12x7"],["2026-07-04","12x9,12x9,12x8"],["2026-07-08","12x9,12x9,12x8"],["2026-07-11","12x9,12x9,12x8"],["2026-07-18","12x9,12x9,12x8"],["2026-07-22","12x9,12x9,12x8"],["2026-07-25","12x9,12x9,12x8"],["2026-07-29","12x8,12x8,12x7"],["2026-08-01","12x9,12x9,12x8"],["2026-08-05","12x9,12x9,12x8"],["2026-08-08","12x9,12x9,12x8"],["2026-08-12","12x8,12x8,12x7"],["2026-08-15","12x10,12x10,12x9"],["2026-08-19","12x10,12x10,12x9"],["2026-08-22","12x10,12x10,12x9"],["2026-08-26","12x10,12x10,12x9"],["2026-08-29","12x10,12x10,12x9"],["2026-09-02","12x10,12x10,12x9"],["2026-09-05","12x10,12x10,12x9"],["2026-09-09","12x10,12x10,12x9"],["2026-09-12","12x10,12x10,12x9"],["2026-09-16","12x10,12x10,12x9"],["2026-09-19","12x10,12x10,12x9"],["2026-09-23","12x10,12x10,12x9"],["2026-09-30","12x11,12x11,12x10"],["2026-10-02","12x11,12x11,12x10"],["2026-10-07","12x11,12x11,12x10"],["2026-10-13","12x11,12x11,12x10"],["2026-10-17","12x11,12x11,12x10"],["2026-10-22","12x11,12x11,12x10"],["2026-11-01","12x11,12x11,12x10"],["2026-11-05","12x11,12x11,12x10"],["2026-11-09","12x10,12x10,12x9"],["2026-11-12","12x11,12x11,12x10"],["2026-11-16","12x11,12x11,12x10"],["2026-11-21","12x12,12x12,12x11"],["2026-11-24","12x12,12x12,12x11"],["2026-11-27","12x11,12x11,12x10"],["2026-12-04","12x12,12x12,12x11"],["2026-12-09","12x11,12x11,12x10"]],"Preacher curl":[["2026-01-07","20x8,20x7"],["2026-01-10","20x8,20x7"],["2026-01-14","20x9,20x8"],["2026-01-21","20x9,20x8"],["2026-01-24","20x9,20x8"],["2026-01-28","20x9,20x8"],["2026-01-31","20x9,20x8"],["2026-02-07","20x10,20x9"],["2026-02-11","20x10,20x9"],["2026-02-14","20x10,20x9"],["2026-02-18","20x10,20x9"],["2026-02-25","20x10,20x9"],["2026-02-28","20x11,20x10"],["2026-03-04","20x10,20x9"],["2026-03-11","20x11,20x10"],["2026-03-18","20x11,20x10"],["2026-03-21","20x11,20x10"],["2026-03-28","20x12,20x11"],["2026-04-01","20x12,20x11"],["2026-04-04","20x12,20x11"],["2026-04-08","20x12,20x11"],["2026-04-15","22.5x8,22.5x7"],["2026-04-18","22.5x8,22.5x7"],["2026-04-22","22.5x8,22.5x7"],["2026-04-25","22.5x9,22.5x8"],["2026-05-06","22.5x9,22.5x8"],["2026-05-09","22.5x9,22.5x8"],["2026-05-13","22.5x9,22.5x8"],["2026-05-16","22.5x9,22.5x8"],["2026-05-20","22.5x9,22.5x8"],["2026-05-23","22.5x9,22.5x8"],["2026-05-27","22.5x10,22.5x9"],["2026-05-30","22.5x9,22.5x8"],["2026-06-03","22.5x9,22.5x8"],["2026-06-06","22.5x9,22.5x8"],["2026-06-10","22.5x10,22.5x9"],["2026-06-17","22.5x10,22.5x9"],["2026-06-20","22.5x11,22.5x10"],["2026-06-24","22.5x11,22.5x10"],["2026-07-04","22.5x11,22.5x10"],["2026-07-08","22.5x11,22.5x10"],["2026-07-11","22.5x11,22.5x10"],["2026-07-18","22.5x10,22.5x9"],["2026-07-22","22.5x11,22.5x10"],["2026-07-25","22.5x12,22.5x11"],["2026-07-29","22.5x12,22.5x11"],["2026-08-01","22.5x12,22.5x11"],["2026-08-05","25x8,25x7"],["2026-08-08","25x7,25x6"],["2026-08-12","25x8,25x7"],["2026-08-15","25x8,25x7"],["2026-08-19","25x8,25x7"],["2026-08-22","25x9,25x8"],["2026-08-26","25x9,25x8"],["2026-08-29","25x9,25x8"],["2026-09-02","25x9,25x8"],["2026-09-05","25x9,25x8"],["2026-09-09","25x9,25x8"],["2026-09-12","25x9,25x8"],["2026-09-16","25x9,25x8"],["2026-09-19","25x9,25x8"],["2026-09-23","25x9,25x8"],["2026-09-30","25x10,25x9"],["2026-10-02","25x10,25x9"],["2026-10-07","25x10,25x9"],["2026-10-13","25x9,25x8"],["2026-10-17","25x10,25x9"],["2026-10-22","25x10,25x9"],["2026-11-01","25x11,25x10"],["2026-11-05","25x11,25x10"],["2026-11-09","25x11,25x10"],["2026-11-12","25x11,25x10"],["2026-11-16","25x11,25x10"],["2026-11-21","25x10,25x9"],["2026-11-24","25x10,25x9"],["2026-11-27","25x12,25x11"],["2026-12-04","25x12,25x11"],["2026-12-09","25x12,25x11"]],"Back squat":[["2026-01-05","80x5,80x5,80x4,80x4"],["2026-01-08","80x5,80x5,80x4,80x4"],["2026-01-12","80x5,80x5,80x4,80x4"],["2026-01-15","80x5,80x5,80x4,80x4"],["2026-01-19","80x7,80x7,80x6,80x6"],["2026-01-22","80x7,80x7,80x6,80x6"],["2026-01-26","80x7,80x7,80x6,80x6"],["2026-01-29","80x8,80x8,80x7,80x7"],["2026-02-02","80x8,80x8,80x7,80x7"],["2026-02-05","82.5x5,82.5x5,82.5x4,82.5x4"],["2026-02-09","82.5x5,82.5x5,82.5x4,82.5x4"],["2026-02-16","82.5x6,82.5x6,82.5x5,82.5x5"],["2026-02-19","82.5x6,82.5x6,82.5x5,82.5x5"],["2026-02-23","82.5x7,82.5x7,82.5x6,82.5x6"],["2026-02-26","82.5x7,82.5x7,82.5x6,82.5x6"],["2026-03-02","82.5x7,82.5x7,82.5x6,82.5x6"],["2026-03-09","82.5x8,82.5x8,82.5x7,82.5x7"],["2026-03-12","82.5x7,82.5x7,82.5x6,82.5x6"],["2026-03-16","85x5,85x5,85x4,85x4"],["2026-03-23","85x6,85x6,85x5,85x5"],["2026-03-26","85x6,85x6,85x5,85x5"],["2026-04-02","85x7,85x7,85x6,85x6"],["2026-04-06","85x7,85x7,85x6,85x6"],["2026-04-13","85x7,85x7,85x6,85x6"],["2026-04-16","85x8,85x8,85x7,85x7"],["2026-04-20","85x8,85x8,85x7,85x7"],["2026-04-23","87.5x5,87.5x5,87.5x4,87.5x4"],["2026-04-27","87.5x4,87.5x4,87.5x3,87.5x3"],["2026-05-04","87.5x6,87.5x6,87.5x5,87.5x5"],["2026-05-07","87.5x5,87.5x5,87.5x4,87.5x4"],["2026-05-11","87.5x6,87.5x6,87.5x5,87.5x5"],["2026-05-14","87.5x7,87.5x7,87.5x6,87.5x6"],["2026-05-18","87.5x7,87.5x7,87.5x6,87.5x6"],["2026-05-21","87.5x7,87.5x7,87.5x6,87.5x6"],["2026-05-25","87.5x7,87.5x7,87.5x6,87.5x6"],["2026-05-28","87.5x6,87.5x6,87.5x5,87.5x5"],["2026-06-01","87.5x8,87.5x8,87.5x7,87.5x7"],["2026-06-04","87.5x8,87.5x8,87.5x7,87.5x7"],["2026-06-11","90x5,90x5,90x4,90x4"],["2026-06-15","90x6,90x6,90x5,90x5"],["2026-06-22","90x6,90x6,90x5,90x5"],["2026-06-25","90x6,90x6,90x5,90x5"],["2026-06-29","90x7,90x7,90x6,90x6"],["2026-07-02","90x7,90x7,90x6,90x6"],["2026-07-06","90x7,90x7,90x6,90x6"],["2026-07-09","90x6,90x6,90x5,90x5"],["2026-07-16","90x8,90x8,90x7,90x7"],["2026-07-20","90x7,90x7,90x6,90x6"],["2026-07-23","92.5x5,92.5x5,92.5x4,92.5x4"],["2026-07-27","92.5x5,92.5x5,92.5x4,92.5x4"],["2026-07-30","92.5x6,92.5x6,92.5x5,92.5x5"],["2026-08-03","92.5x5,92.5x5,92.5x4,92.5x4"],["2026-08-06","92.5x6,92.5x6,92.5x5,92.5x5"],["2026-08-10","92.5x6,92.5x6,92.5x5,92.5x5"],["2026-08-13","92.5x7,92.5x7,92.5x6,92.5x6"],["2026-08-17","92.5x7,92.5x7,92.5x6,92.5x6"],["2026-08-20","92.5x7,92.5x7,92.5x6,92.5x6"],["2026-08-24","92.5x7,92.5x7,92.5x6,92.5x6"],["2026-08-27","92.5x6,92.5x6,92.5x5,92.5x5"],["2026-08-31","92.5x8,92.5x8,92.5x7,92.5x7"],["2026-09-03","92.5x8,92.5x8,92.5x7,92.5x7"],["2026-09-07","95x5,95x5,95x4,95x4"],["2026-09-10","95x4,95x4,95x3,95x3"],["2026-09-14","95x6,95x6,95x5,95x5"],["2026-09-17","95x6,95x6,95x5,95x5"],["2026-09-21","95x6,95x6,95x5,95x5"],["2026-09-24","95x6,95x6,95x5,95x5"],["2026-09-28","95x6,95x6,95x5,95x5"],["2026-10-03","95x7,95x7,95x6,95x6"],["2026-10-08","95x7,95x7,95x6,95x6"],["2026-10-14","95x7,95x7,95x6,95x6"],["2026-10-20","95x8,95x8,95x7,95x7"],["2026-10-27","97.5x5,97.5x5,97.5x4,97.5x4"],["2026-11-03","97.5x6,97.5x6,97.5x5,97.5x5"],["2026-11-06","97.5x6,97.5x6,97.5x5,97.5x5"],["2026-11-10","97.5x6,97.5x6,97.5x5,97.5x5"],["2026-11-13","97.5x6,97.5x6,97.5x5,97.5x5"],["2026-11-17","97.5x6,97.5x6,97.5x5,97.5x5"],["2026-11-22","97.5x7,97.5x7,97.5x6,97.5x6"],["2026-11-25","97.5x7,97.5x7,97.5x6,97.5x6"],["2026-12-02","97.5x7,97.5x7,97.5x6,97.5x6"],["2026-12-06","97.5x8,97.5x8,97.5x7,97.5x7"],["2026-12-07","97.5x8,97.5x8,97.5x7,97.5x7"],["2026-12-10","97.5x7,97.5x7,97.5x6,97.5x6"],["2026-12-12","100x5,100x5,100x5,100x4,100x4"]],"Leg press":[["2026-01-05","140x8,140x8,140x7"],["2026-01-08","140x9,140x9,140x8"],["2026-01-12","140x9,140x9,140x8"],["2026-01-15","140x10,140x10,140x9"],["2026-01-19","140x10,140x10,140x9"],["2026-01-22","140x11,140x11,140x10"],["2026-01-26","140x11,140x11,140x10"],["2026-01-29","140x11,140x11,140x10"],["2026-02-02","140x12,140x12,140x11"],["2026-02-05","145x8,145x8,145x7"],["2026-02-09","145x9,145x9,145x8"],["2026-02-16","145x9,145x9,145x8"],["2026-02-19","145x10,145x10,145x9"],["2026-02-23","145x10,145x10,145x9"],["2026-02-26","145x10,145x10,145x9"],["2026-03-02","145x11,145x11,145x10"],["2026-03-09","145x12,145x12,145x11"],["2026-03-12","145x12,145x12,145x11"],["2026-03-16","150x8,150x8,150x7"],["2026-03-23","150x8,150x8,150x7"],["2026-03-26","150x9,150x9,150x8"],["2026-04-02","150x10,150x10,150x9"],["2026-04-06","150x10,150x10,150x9"],["2026-04-13","150x11,150x11,150x10"],["2026-04-16","150x11,150x11,150x10"],["2026-04-20","150x11,150x11,150x10"],["2026-04-23","155x8,155x8,155x7"],["2026-04-27","155x8,155x8,155x7"],["2026-05-04","155x9,155x9,155x8"],["2026-05-07","155x9,155x9,155x8"],["2026-05-11","155x10,155x10,155x9"],["2026-05-14","155x10,155x10,155x9"],["2026-05-18","155x10,155x10,155x9"],["2026-05-21","155x11,155x11,155x10"],["2026-05-25","155x11,155x11,155x10"],["2026-05-28","155x10,155x10,155x9"],["2026-06-01","155x12,155x12,155x11"],["2026-06-04","155x12,155x12,155x11"],["2026-06-11","160x9,160x9,160x8"],["2026-06-15","160x9,160x9,160x8"],["2026-06-22","160x10,160x10,160x9"],["2026-06-25","160x10,160x10,160x9"],["2026-06-29","160x10,160x10,160x9"],["2026-07-02","160x10,160x10,160x9"],["2026-07-06","160x11,160x11,160x10"],["2026-07-09","160x11,160x11,160x10"],["2026-07-16","160x12,160x12,160x11"],["2026-07-20","160x12,160x12,160x11"],["2026-07-23","165x8,165x8,165x7"],["2026-07-27","165x9,165x9,165x8"],["2026-07-30","165x9,165x9,165x8"],["2026-08-03","165x9,165x9,165x8"],["2026-08-06","165x9,165x9,165x8"],["2026-08-10","165x10,165x10,165x9"],["2026-08-13","165x10,165x10,165x9"],["2026-08-17","165x10,165x10,165x9"],["2026-08-20","165x11,165x11,165x10"],["2026-08-24","165x10,165x10,165x9"],["2026-08-27","165x11,165x11,165x10"],["2026-08-31","165x12,165x12,165x11"],["2026-09-03","165x12,165x12,165x11"],["2026-09-07","170x8,170x8,170x7"],["2026-09-10","170x8,170x8,170x7"],["2026-09-14","170x9,170x9,170x8"],["2026-09-17","170x9,170x9,170x8"],["2026-09-21","170x8,170x8,170x7"],["2026-09-24","170x10,170x10,170x9"],["2026-09-28","170x10,170x10,170x9"],["2026-10-03","170x10,170x10,170x9"],["2026-10-08","170x11,170x11,170x10"],["2026-10-14","170x11,170x11,170x10"],["2026-10-20","170x12,170x12,170x11"],["2026-10-27","175x8,175x8,175x7"],["2026-11-03","175x9,175x9,175x8"],["2026-11-06","175x9,175x9,175x8"],["2026-11-10","175x9,175x9,175x8"],["2026-11-13","175x9,175x9,175x8"],["2026-11-17","175x10,175x10,175x9"],["2026-11-22","175x10,175x10,175x9"],["2026-11-25","175x11,175x11,175x10"],["2026-12-02","175x11,175x11,175x10"],["2026-12-06","175x12,175x12,175x11"],["2026-12-07","175x12,175x12,175x11"],["2026-12-10","175x12,175x12,175x11"],["2026-12-12","180x8,180x8,180x7"]],"Romanian deadlift":[["2026-01-05","70x6,70x6,70x5"],["2026-01-08","70x7,70x7,70x6"],["2026-01-12","70x7,70x7,70x6"],["2026-01-15","70x8,70x8,70x7"],["2026-01-19","70x8,70x8,70x7"],["2026-01-22","70x8,70x8,70x7"],["2026-01-26","70x9,70x9,70x8"],["2026-01-29","70x9,70x9,70x8"],["2026-02-02","70x10,70x10,70x9"],["2026-02-05","72.5x6,72.5x6,72.5x5"],["2026-02-09","72.5x7,72.5x7,72.5x6"],["2026-02-16","72.5x7,72.5x7,72.5x6"],["2026-02-19","72.5x8,72.5x8,72.5x7"],["2026-02-23","72.5x8,72.5x8,72.5x7"],["2026-02-26","72.5x8,72.5x8,72.5x7"],["2026-03-02","72.5x9,72.5x9,72.5x8"],["2026-03-09","72.5x10,72.5x10,72.5x9"],["2026-03-12","72.5x10,72.5x10,72.5x9"],["2026-03-16","75x6,75x6,75x5"],["2026-03-23","75x7,75x7,75x6"],["2026-03-26","75x7,75x7,75x6"],["2026-04-02","75x8,75x8,75x7"],["2026-04-06","75x8,75x8,75x7"],["2026-04-13","75x9,75x9,75x8"],["2026-04-16","75x9,75x9,75x8"],["2026-04-20","75x10,75x10,75x9"],["2026-04-23","77.5x6,77.5x6,77.5x5"],["2026-04-27","77.5x5,77.5x5,77.5x4"],["2026-05-04","77.5x6,77.5x6,77.5x5"],["2026-05-07","77.5x7,77.5x7,77.5x6"],["2026-05-11","77.5x8,77.5x8,77.5x7"],["2026-05-14","77.5x8,77.5x8,77.5x7"],["2026-05-18","77.5x8,77.5x8,77.5x7"],["2026-05-21","77.5x9,77.5x9,77.5x8"],["2026-05-25","77.5x9,77.5x9,77.5x8"],["2026-05-28","77.5x9,77.5x9,77.5x8"],["2026-06-01","77.5x10,77.5x10,77.5x9"],["2026-06-04","77.5x10,77.5x10,77.5x9"],["2026-06-11","80x7,80x7,80x6"],["2026-06-15","80x7,80x7,80x6"],["2026-06-22","80x8,80x8,80x7"],["2026-06-25","80x8,80x8,80x7"],["2026-06-29","80x8,80x8,80x7"],["2026-07-02","80x8,80x8,80x7"],["2026-07-06","80x9,80x9,80x8"],["2026-07-09","80x8,80x8,80x7"],["2026-07-16","80x10,80x10,80x9"],["2026-07-20","80x10,80x10,80x9"],["2026-07-23","82.5x6,82.5x6,82.5x5"],["2026-07-27","82.5x7,82.5x7,82.5x6"],["2026-07-30","82.5x7,82.5x7,82.5x6"],["2026-08-03","82.5x7,82.5x7,82.5x6"],["2026-08-06","82.5x7,82.5x7,82.5x6"],["2026-08-10","82.5x8,82.5x8,82.5x7"],["2026-08-13","82.5x8,82.5x8,82.5x7"],["2026-08-17","82.5x8,82.5x8,82.5x7"],["2026-08-20","82.5x9,82.5x9,82.5x8"],["2026-08-24","82.5x9,82.5x9,82.5x8"],["2026-08-27","82.5x9,82.5x9,82.5x8"],["2026-08-31","82.5x10,82.5x10,82.5x9"],["2026-09-03","82.5x10,82.5x10,82.5x9"],["2026-09-07","85x6,85x6,85x5"],["2026-09-10","85x6,85x6,85x5"],["2026-09-14","85x7,85x7,85x6"],["2026-09-17","85x7,85x7,85x6"],["2026-09-21","85x7,85x7,85x6"],["2026-09-24","85x8,85x8,85x7"],["2026-09-28","85x8,85x8,85x7"],["2026-10-03","85x7,85x7,85x6"],["2026-10-08","85x9,85x9,85x8"],["2026-10-14","85x9,85x9,85x8"],["2026-10-20","85x10,85x10,85x9"],["2026-10-27","87.5x6,87.5x6,87.5x5"],["2026-11-03","87.5x7,87.5x7,87.5x6"],["2026-11-06","87.5x7,87.5x7,87.5x6"],["2026-11-10","87.5x7,87.5x7,87.5x6"],["2026-11-13","87.5x8,87.5x8,87.5x7"],["2026-11-17","87.5x7,87.5x7,87.5x6"],["2026-11-22","87.5x8,87.5x8,87.5x7"],["2026-11-25","87.5x9,87.5x9,87.5x8"],["2026-12-02","87.5x9,87.5x9,87.5x8"],["2026-12-06","87.5x10,87.5x10,87.5x9"],["2026-12-07","87.5x9,87.5x9,87.5x8"],["2026-12-10","87.5x10,87.5x10,87.5x9"],["2026-12-12","90x6,90x6,90x5"]],"Lying leg curl":[["2026-01-05","35x7,35x7,35x6"],["2026-01-08","35x8,35x8,35x7"],["2026-01-12","35x9,35x9,35x8"],["2026-01-15","35x8,35x8,35x7"],["2026-01-19","35x9,35x9,35x8"],["2026-01-22","35x9,35x9,35x8"],["2026-01-26","35x9,35x9,35x8"],["2026-01-29","35x10,35x10,35x9"],["2026-02-02","35x10,35x10,35x9"],["2026-02-05","35x10,35x10,35x9"],["2026-02-09","35x9,35x9,35x8"],["2026-02-16","35x11,35x11,35x10"],["2026-02-19","35x11,35x11,35x10"],["2026-02-23","35x11,35x11,35x10"],["2026-02-26","35x11,35x11,35x10"],["2026-03-02","35x11,35x11,35x10"],["2026-03-09","35x12,35x12,35x11"],["2026-03-12","35x12,35x12,35x11"],["2026-03-16","37.5x8,37.5x8,37.5x7"],["2026-03-23","37.5x9,37.5x9,37.5x8"],["2026-03-26","37.5x9,37.5x9,37.5x8"],["2026-04-02","37.5x9,37.5x9,37.5x8"],["2026-04-06","37.5x9,37.5x9,37.5x8"],["2026-04-13","37.5x10,37.5x10,37.5x9"],["2026-04-16","37.5x10,37.5x10,37.5x9"],["2026-04-20","37.5x10,37.5x10,37.5x9"],["2026-04-23","37.5x10,37.5x10,37.5x9"],["2026-04-27","37.5x10,37.5x10,37.5x9"],["2026-05-04","37.5x11,37.5x11,37.5x10"],["2026-05-07","37.5x11,37.5x11,37.5x10"],["2026-05-11","37.5x11,37.5x11,37.5x10"],["2026-05-14","37.5x11,37.5x11,37.5x10"],["2026-05-18","37.5x11,37.5x11,37.5x10"],["2026-05-21","37.5x11,37.5x11,37.5x10"],["2026-05-25","37.5x12,37.5x12,37.5x11"],["2026-05-28","37.5x12,37.5x12,37.5x11"],["2026-06-01","37.5x12,37.5x12,37.5x11"],["2026-06-04","37.5x12,37.5x12,37.5x11"],["2026-06-11","40x8,40x8,40x7"],["2026-06-15","40x8,40x8,40x7"],["2026-06-22","40x9,40x9,40x8"],["2026-06-25","40x9,40x9,40x8"],["2026-06-29","40x9,40x9,40x8"],["2026-07-02","40x9,40x9,40x8"],["2026-07-06","40x9,40x9,40x8"],["2026-07-09","40x10,40x10,40x9"],["2026-07-16","40x10,40x10,40x9"],["2026-07-20","40x10,40x10,40x9"],["2026-07-23","40x10,40x10,40x9"],["2026-07-27","40x10,40x10,40x9"],["2026-07-30","40x10,40x10,40x9"],["2026-08-03","40x11,40x11,40x10"],["2026-08-06","40x11,40x11,40x10"],["2026-08-10","40x10,40x10,40x9"],["2026-08-13","40x11,40x11,40x10"],["2026-08-17","40x11,40x11,40x10"],["2026-08-20","40x11,40x11,40x10"],["2026-08-24","40x11,40x11,40x10"],["2026-08-27","40x12,40x12,40x11"],["2026-08-31","40x12,40x12,40x11"],["2026-09-03","40x12,40x12,40x11"],["2026-09-07","42.5x7,42.5x7,42.5x6"],["2026-09-10","42.5x8,42.5x8,42.5x7"],["2026-09-14","42.5x7,42.5x7,42.5x6"],["2026-09-17","42.5x8,42.5x8,42.5x7"],["2026-09-21","42.5x9,42.5x9,42.5x8"],["2026-09-24","42.5x9,42.5x9,42.5x8"],["2026-09-28","42.5x9,42.5x9,42.5x8"],["2026-10-03","42.5x9,42.5x9,42.5x8"],["2026-10-08","42.5x9,42.5x9,42.5x8"],["2026-10-14","42.5x9,42.5x9,42.5x8"],["2026-10-20","42.5x10,42.5x10,42.5x9"],["2026-10-27","42.5x10,42.5x10,42.5x9"],["2026-11-03","42.5x10,42.5x10,42.5x9"],["2026-11-06","42.5x11,42.5x11,42.5x10"],["2026-11-10","42.5x11,42.5x11,42.5x10"],["2026-11-13","42.5x11,42.5x11,42.5x10"],["2026-11-17","42.5x11,42.5x11,42.5x10"],["2026-11-22","42.5x11,42.5x11,42.5x10"],["2026-11-25","42.5x11,42.5x11,42.5x10"],["2026-12-02","42.5x12,42.5x12,42.5x11"],["2026-12-06","42.5x12,42.5x12,42.5x11"],["2026-12-07","42.5x12,42.5x12,42.5x11"],["2026-12-10","42.5x11,42.5x10"],["2026-12-12","45x8,45x8,45x7"]],"Standing calf raise":[["2026-01-05","60x10,60x10,60x9"],["2026-01-08","60x9,60x9,60x8"],["2026-01-12","60x11,60x11,60x10"],["2026-01-15","60x11,60x11,60x10"],["2026-01-19","60x11,60x11,60x10"],["2026-01-22","60x12,60x12,60x11"],["2026-01-26","60x12,60x12,60x11"],["2026-01-29","60x12,60x12,60x11"],["2026-02-02","60x12,60x12,60x11"],["2026-02-05","60x13,60x13,60x12"],["2026-02-09","60x13,60x13,60x12"],["2026-02-16","60x13,60x13,60x12"],["2026-02-19","60x14,60x14,60x13"],["2026-02-23","60x14,60x14,60x13"],["2026-02-26","60x14,60x14,60x13"],["2026-03-02","60x13,60x13,60x12"],["2026-03-09","60x15,60x15,60x14"],["2026-03-12","60x15,60x15,60x14"],["2026-03-16","65x10,65x10,65x9"],["2026-03-23","65x11,65x11,65x10"],["2026-03-26","65x10,65x10,65x9"],["2026-04-02","65x11,65x11,65x10"],["2026-04-06","65x12,65x12,65x11"],["2026-04-13","65x12,65x12,65x11"],["2026-04-16","65x12,65x12,65x11"],["2026-04-20","65x12,65x12,65x11"],["2026-04-23","65x13,65x13,65x12"],["2026-04-27","65x13,65x13,65x12"],["2026-05-04","65x13,65x13,65x12"],["2026-05-07","65x13,65x13,65x12"],["2026-05-11","65x14,65x14,65x13"],["2026-05-14","65x14,65x14,65x13"],["2026-05-18","65x14,65x14,65x13"],["2026-05-21","65x14,65x14,65x13"],["2026-05-25","65x14,65x14,65x13"],["2026-05-28","65x15,65x15,65x14"],["2026-06-01","65x15,65x15,65x14"],["2026-06-04","65x15,65x15,65x14"],["2026-06-11","70x10,70x10,70x9"],["2026-06-15","70x11,70x11,70x10"],["2026-06-22","70x11,70x11,70x10"],["2026-06-25","70x11,70x11,70x10"],["2026-06-29","70x11,70x11,70x10"],["2026-07-02","70x11,70x11,70x10"],["2026-07-06","70x12,70x12,70x11"],["2026-07-09","70x12,70x12,70x11"],["2026-07-16","70x12,70x12,70x11"],["2026-07-20","70x12,70x12,70x11"],["2026-07-23","70x13,70x13,70x12"],["2026-07-27","70x13,70x13,70x12"],["2026-07-30","70x13,70x13,70x12"],["2026-08-03","70x13,70x13,70x12"],["2026-08-06","70x13,70x13,70x12"],["2026-08-10","70x14,70x14,70x13"],["2026-08-13","70x13,70x13,70x12"],["2026-08-17","70x13,70x13,70x12"],["2026-08-20","70x14,70x14,70x13"],["2026-08-24","70x14,70x14,70x13"],["2026-08-27","70x15,70x15,70x14"],["2026-08-31","70x15,70x15,70x14"],["2026-09-03","70x14,70x14,70x13"],["2026-09-07","75x9,75x9,75x8"],["2026-09-10","75x10,75x10,75x9"],["2026-09-14","75x10,75x10,75x9"],["2026-09-17","75x11,75x11,75x10"],["2026-09-21","75x11,75x11,75x10"],["2026-09-24","75x11,75x11,75x10"],["2026-09-28","75x11,75x11,75x10"],["2026-10-03","75x11,75x11,75x10"],["2026-10-08","75x12,75x12,75x11"],["2026-10-14","75x12,75x12,75x11"],["2026-10-20","75x12,75x12,75x11"],["2026-10-27","75x13,75x13,75x12"],["2026-11-03","75x13,75x13,75x12"],["2026-11-06","75x13,75x13,75x12"],["2026-11-10","75x12,75x12,75x11"],["2026-11-13","75x13,75x13,75x12"],["2026-11-17","75x14,75x14,75x13"],["2026-11-22","75x14,75x14,75x13"],["2026-11-25","75x13,75x13,75x12"],["2026-12-02","75x15,75x15,75x14"],["2026-12-06","75x15,75x15,75x14"],["2026-12-07","75x15,75x15,75x14"],["2026-12-10","75x15,75x15,75x14"],["2026-12-12","80x10,80x10,80x9"]]};

// ---------------------------------------------------------------------------
// NitFit 14.0: the new dashboard section (Dec 2026 design, built in Figma).
// The screens come from dash4data.js (made by dash4/build_dash4.py).
// Every number on these screens is a dummy number for now, on purpose.
// Only the Home tab and the pages it opens use this. Workout, Progress,
// profile and the bottom tab bar are untouched.
// ---------------------------------------------------------------------------
const N4RK = ["D", "W", "M", "6M", "Y"];
let N4STILL = false;   // 14.7: picking a bar redraws the graph without making it rise again
const N4ST = {};                                    // per page: { r: range, avg: on/off, pick: bar index }
const n4st = k => N4ST[k] || (N4ST[k] = { r: (N4P[k].i || {}).def || "W", avg: false, pick: null });
function n4fmt(v) { if (v == null) return ""; const p = (Math.round(v * 10) / 10).toString().split("."); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ","); return p.join("."); }
const n4axis = v => v >= 1000 ? (v / 1000) + "k" : n4fmt(v);
function n4bars(r, avgOn, pick) {
  // 14.2: drawn like Apple's Steps chart. Grid lines stop where the numbers start, bars have a soft
  // light top, the Average line only covers the time that has data and fades in over grey bars.
  const n = r.bars.length, b0 = r.min || 0, top = r.max - b0, bw = r.bw || .6;
  let h = '<div class="n4-ch' + (avgOn ? " n4-avg" : "") + (N4STILL ? " n4-still" : "") + '"><div class="n4-pl" data-a="n4pick">';
  r.ticks.forEach(t => { h += '<span class="n4-hl" style="bottom:' + ((t - b0) / top * 100) + '%"><b>' + n4axis(t) + "</b></span>"; });
  (r.vl || []).forEach(x => { h += '<span class="n4-vl" style="left:' + (x * 100) + '%"></span>'; });
  h += '<div class="n4-bars">';
  if (r.line) h += n4line(r, n, b0, top, pick);
  else if (r.dots) r.bars.forEach((v, i) => { if (!v) return; const lo = r.lo[i], hi = r.hi[i];
    // weight, like Apple Health: a dot for one weigh-in, a soft capsule from lowest to highest for many
    h += '<em data-i="' + i + '" class="n4-dot' + (i === pick ? " n4-sel" : "") + '" style="left:' + ((i + .5) / n * 100) + "%;bottom:calc(" + ((lo - b0) / top * 100) + "% - 4px);height:calc(" + ((hi - lo) / top * 100) + '% + 8px)"></em>'; });
  else r.bars.forEach((v, i) => { if (!v) return; const w = bw / n * 100, l = (i + (1 - bw) / 2) / n * 100;
    h += '<em data-i="' + i + '"' + (i === pick ? ' class="n4-sel"' : "") + ' style="left:' + l + "%;width:" + w + "%;height:" + Math.max(.6, (v - b0) / top * 100) + '%"></em>'; });
  h += "</div>";
  if (r.avg && !r.line) { const f = r.avg.from || 0, l = (f + (1 - bw) / 2) / n * 100;
    h += '<span class="n4-av" style="bottom:' + ((r.avg.v - b0) / top * 100) + "%;left:" + l + '%"><b>' + r.avg.text + "</b></span>"; }
  if (r.empty) h += '<div class="n4-empty">' + r.empty + "</div>";
  h += '</div><div class="n4-xl">';
  (r.xl || []).forEach(s => { h += '<span class="' + (s.c ? "n4-c" : "") + (s.on ? " n4-on" : "") + '" style="left:' + (s.x * 100) + '%">' + s.t + "</span>"; });
  return h + "</div></div>";
}
// smooth curve through points (Catmull-Rom as cubic curves), like the dashboard Scale weight card
function n4smooth(P) {
  // 14.6: a monotone curve (Fritsch-Carlson): smooth, but it never dips below or rises above the
  // points it joins, so a flat run that then climbs looks flat and then climbs, with no fake dip
  if (P.length < 2) return P.length ? "M" + P[0][0] + " " + P[0][1] : "";
  const n = P.length, dx = [], m = [], t = [];
  for (let i = 0; i < n - 1; i++) { dx[i] = P[i + 1][0] - P[i][0]; m[i] = dx[i] ? (P[i + 1][1] - P[i][1]) / dx[i] : 0; }
  t[0] = m[0]; t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : 3 * (dx[i - 1] + dx[i]) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]);
  let d = "M" + P[0][0].toFixed(1) + " " + P[0][1].toFixed(1);
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += " C" + [P[i][0] + h, P[i][1] + t[i] * h, P[i + 1][0] - h, P[i + 1][1] - t[i + 1] * h, P[i + 1][0], P[i + 1][1]].map(v => v.toFixed(1)).join(" ");
  }
  return d;
}
// 14.3: scale weight as a real line graph with very tiny dots; the Average curve draws in from the left
function n4line(r, n, b0, top, pick) {
  const X = i => (i + .5) / n * 1000, Y = v => (1 - (v - b0) / top) * 1000;
  const P = [], A = []; r.bars.forEach((v, i) => { if (v) { P.push([X(i), Y(v)]); if (r.av) A.push([X(i), Y(r.av[i])]); } });
  let h = '<svg class="n4-lg" viewBox="0 0 1000 1000" preserveAspectRatio="none"><path d="' + n4smooth(P) + '" vector-effect="non-scaling-stroke"/></svg>';
  if (A.length > 1) h += '<div class="n4-lgav"><svg viewBox="0 0 1000 1000" preserveAspectRatio="none"><path d="' + n4smooth(A) + '" vector-effect="non-scaling-stroke"/></svg></div>';
  if (!r.nodots) r.bars.forEach((v, i) => { if (v) h += '<i class="n4-lgd' + (i === pick ? " n4-sel" : "") + '" style="left:' + ((i + .5) / n * 100) + "%;bottom:" + ((v - b0) / top * 100) + '%"></i>'; });
  return h;
}
const n4rng = (k, st) => { const R = N4P[k].i.ranges; return (n4wsd() && R[st.r + "_m"]) || R[st.r]; };
// the part of an inside page under the D W M 6M Y switch
function n4inner(k) {
  const cfg = N4P[k].i, st = n4st(k), r = n4rng(k, st);
  const canAvg = !!r.avg && (cfg.avgRanges || []).indexOf(st.r) >= 0; if (!canAvg) st.avg = false;
  const unit = r.unit === undefined ? cfg.unit : r.unit;
  let lbl, val, u = unit, picked = false;
  if (!st.avg && st.pick != null && r.tips && r.kind === "bars" && r.bars[st.pick]) { lbl = r.tips[st.pick]; val = n4fmt(r.bars[st.pick]); picked = true; }
  else { st.pick = null; lbl = r.label; val = r.value; }
  if (picked && r.pu) u = r.pu;   // 14.5: Workouts bars are minutes (or hours), the heading counts workouts
  if (val === "1" && u && /s$/.test(u)) u = u.slice(0, -1);
  let h = '<div class="n4-hd' + (picked ? " n4-pick" : "") + '"><span>' + lbl + "</span><b>" + val + (u ? "<small>" + u + "</small>" : "") + "</b></div>";
  h += '<div id="n4viz">' + (r.kind === "html" ? r.html : n4bars(r, st.avg, st.pick)) + "</div>";
  h += '<div id="n4pill">' + (canAvg ? '<button class="n4-pill' + (st.avg ? " n4-on" : "") + '" data-a="n4avg">Average</button>'
    : (r.pill !== undefined ? r.pill : (cfg.avgRanges && cfg.avgRanges.length ? '<div class="n4-pill n4-off">Average</div>' : ""))) + "</div>";
  h += '<div id="n4below">' + ((cfg.below && (cfg.below[st.r] !== undefined ? cfg.below[st.r] : cfg.below.all)) || "") + "</div>";
  return h;
}
const n4rk = k => (N4P[k] && N4P[k].i && N4P[k].i.rk) || N4RK;   // 14.7: a page can have fewer ranges (Scale weight: W M 6M Y)
function n4seg(k) {
  const st = n4st(k), rk = n4rk(k); if (rk.indexOf(st.r) < 0) st.r = rk[0]; const i = rk.indexOf(st.r);
  return '<div class="n4-seg" style="grid-template-columns:repeat(' + rk.length + ',1fr)"><i class="n4-th" style="width:calc((100% - 4px) / ' + rk.length + ');transform:translateX(' + (i * 100) + '%)"></i>'
    + rk.map(x => '<button data-a="n4r" data-r="' + x + '" style="font-weight:' + (x === st.r ? 600 : 500) + '">' + x + "</button>").join("") + "</div>";
}
function n4wrap(k, body) { return '<div class="n4 ' + (N4P[k].c || "") + '" data-n4="' + k + '">' + body + "</div>"; }
// Home tab
function vDash4() {
  let h = n4layout(N4P.n4dash.h);   // 14.8: your card order from Customize Dashboard
  h = h.replace(/(<a class="n4-avatar"[^>]*>)NI<\/a>/, (_, a) => a + n4avatar(44).replace(/^<span class="n4-pav"[^>]*>|<\/span>$/g, "") + "</a>");
  // 14.5 Morning weigh-in row: today's weight and how it moved, or a Log button when it is not in yet
  const t = today(), w = S.weights[t];
  let sub, rv;
  if (w) {
    const m = n4wmap(), pk = n4wprev(m, t), kg = +w.kg, df = pk ? Math.round((kg - m[pk]) * 10) / 10 : null;
    const when = pk === n4add(t, -1) ? "yesterday" : "last time";
    sub = df == null ? "Logged today" : df > 0 ? "Up " + df.toFixed(1) + " kg from " + when : df < 0 ? "Down " + (-df).toFixed(1) + " kg from " + when : "Same as " + when;
    rv = '<b class="n4-cc">' + kg.toFixed(1) + "<small>kg</small></b>" + N4RCH;
  } else { sub = "Not logged yet today"; rv = '<span class="n4-wlog">Log</span>'; }
  h = h.replace("@WSUB@", sub).replace("@WRV@", rv).replace("@WKCARD@", n4wkBody());
  // real things that still have to work: a workout in progress, and a storage warning
  let live = "";
  if (storageBroken) live += '<div class="d2bk"><i></i>' + esc(storageBroken) + "</div>";
  if (0 && activeSession()) live += '<button class="d2p press" data-a="resume"><div class="m"><b>' + esc(activeSession().name) + "</b><span>Workout in progress</span></div><em>Resume</em></button>";
  if (live) h = h.replace('<div class="n4-dpad">', '<div class="n4-dpad"><div class="n4-live">' + live + "</div>");
  return n4wrap("n4dash", h);
}
// pages opened from the Home tab
function vPage4(k) {
  if (k.startsWith("n4x") && !N4P[k]) n4xBuild(k);
  if (N4V[k]) return N4V[k]();   // 14.8: Settings, Customize Dashboard, Body details and their pages
  const P = N4P[k]; if (!P) return "";
  if (k === "n4score") return n4wrap(k, n4scorePage((PAGE && PAGE.day) || N4TODAY));
  if (k === "n4weighin") return n4wrap(k, P.h.replace('<div id="n4wi"></div>', '<div id="n4wi">' + n4wiBody() + "</div>"));
  let h = P.h.replace(/NitFit @VER@/g, "NitFit " + APP_VERSION).replace("@WKCARD@", n4wkBody());
  if (P.i) h = h.replace('<div id="app"></div>', n4seg(k) + '<div id="n4in">' + n4inner(k) + "</div>");
  return n4wrap(k, h);
}
// redraw only the part under the switch, so the switch can slide
function n4redraw() {
  const k = PAGE && PAGE.kind, box = $("#n4in"); if (!k || !box || !N4P[k] || !N4P[k].i) return;
  const st = n4st(k), seg = $("#page .n4-seg");
  if (seg) { $(".n4-th", seg).style.transform = "translateX(" + (n4rk(k).indexOf(st.r) * 100) + "%)"; $$("button", seg).forEach(b => { b.style.fontWeight = b.dataset.r === st.r ? "600" : "500"; }); }
  // Speed: the lists under the chart often stay the same when only the range or a bar changes.
  // Keep them and redraw only the chart part above them.
  const h = n4inner(k), j = h.indexOf('<div id="n4below">'), nb = $("#n4below", box);
  if (j > 0 && nb && box._n4b === h.slice(j)) {
    while (box.firstChild && box.firstChild !== nb) box.removeChild(box.firstChild);
    nb.insertAdjacentHTML("beforebegin", h.slice(0, j));
  } else { box.innerHTML = h; box._n4b = j > 0 ? h.slice(j) : null; }
}
ACT.n4go = el => openPage({ kind: el.dataset.k });
ACT.n4acct = () => openPage({ kind: "n4account" });
ACT.n4soon = () => toast("Not built yet");
ACT.n4you = () => { PAGE = null; STACK = []; TAB = "profile"; render(); };
ACT.n4r = el => { const k = PAGE && PAGE.kind; if (!k) return; const st = n4st(k); if (st.r === el.dataset.r) return; st.r = el.dataset.r; st.pick = null; haptic(); n4redraw(); };
ACT.n4avg = () => {
  const k = PAGE && PAGE.kind; if (!k) return; const st = n4st(k); st.avg = !st.avg; haptic();
  const ch = $("#n4in .n4-ch"), pill = $("#n4in .n4-pill"), hadPick = st.pick != null; st.pick = null;
  if (!ch || !pill || hadPick) return n4redraw();
  ch.classList.toggle("n4-avg", st.avg); pill.classList.toggle("n4-on", st.avg);
};
ACT.n4pick = (el, e) => {
  const k = PAGE && PAGE.kind; if (!k || !e) return; const st = n4st(k), r = n4rng(k, st);
  if (st.avg || !r.tips || r.kind !== "bars") return;
  const rc = el.getBoundingClientRect(), i = Math.floor((e.clientX - rc.left) / rc.width * r.bars.length);
  if (i < 0 || i >= r.bars.length || !r.bars[i]) return;
  st.pick = st.pick === i ? null : i; N4STILL = true; n4redraw(); N4STILL = false;
};

// ---------------------------------------------------------------------------
// 14.2: the Training score page works for any day, like Apple Fitness's day page:
// week strip of rings, swipe, a month ring calendar and a Share button.
// Dummy numbers come from N4DAY (one record per day, made by build_dash4.py).
// ---------------------------------------------------------------------------
const N4MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const N4WD = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const n4dt = s => { const p = s.split("-").map(Number); return new Date(p[0], p[1] - 1, p[2]); };
const n4iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const n4add = (s, n) => { const d = n4dt(s); d.setDate(d.getDate() + n); return n4iso(d); };
// 14.9: weeks start on Sunday (Nit, 14 Dec); Settings > Week starts on can make it Monday
const n4wsd = () => { try { return S.settings.n4 && S.settings.n4.wkStart === "mon" ? 1 : 0; } catch (_) { return 0; } };
const n4wl = () => n4wsd() ? "MTWTFSS" : "SMTWTFS";
const n4mon0 = s => { const d = n4dt(s); d.setDate(d.getDate() - ((d.getDay() + 7 - n4wsd()) % 7)); return n4iso(d); };   // first day of that week
// 14.3: the Training score page uses the real today. Dummy days run to 11 Dec; any later day up to
// today gets a quiet dummy day (today itself: the day has only just begun, like Apple's morning ring)
(function n4fill() {
  // 14.9.2 (Nit): the sample days run right up to today, in the same push, pull, legs week as the rest
  // (Sun rest, Mon legs, Tue push, Wed pull, Thu legs, Fri push, Sat legs). Today has no workout yet,
  // so its ring and score are 0, but it carries today's plan so the Sets and Exercises cards can show it.
  const t = new Date(), real = t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
  const PLAN = ["", "l", "p", "u", "l", "p", "l"], NX = { l: 5, p: 5, u: 6 }, NM = { l: "Legs", p: "Push", u: "Pull" };
  let d = Object.keys(N4DAY).sort().pop();
  window.N4SAMP = d;   // 14.10.1: the last day of the full sample week, the same data the inside pages show
  while (d < real) {
    const p = d.split("-").map(Number), x = new Date(p[0], p[1] - 1, p[2] + 1);
    d = x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0");
    let a = (+d.replace(/-/g, "")) >>> 0; const R = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
    const ty = PLAN[x.getDay()], isT = d === real, tr = ty && !isT;
    const st = isT ? 245 : 1500 + Math.round(R() * 5000);
    if (tr) {
      const n = NX[ty], sets = 15 + Math.round(R() * 6), xs = Array(n).fill(1);
      for (let i = n; i < sets; i++) xs[Math.floor(R() * n)]++;
      xs.sort((u, v) => v - u);
      const k = 390 + Math.round(R() * 170);
      N4DAY[d] = { f: +(.7 + R() * .22).toFixed(3), s: sets, x: xs, t: ty, k, kt: k + 780 + Math.round(R() * 120), st, di: +(st * .00073).toFixed(2), el: 3 + Math.round(R() * 30), h: 7, m: 50 + Math.round(R() * 15), n: NM[ty] };
    } else {
      const k = isT ? 21 : 110 + Math.round(R() * 170);
      N4DAY[d] = { f: 0, s: 0, x: [], t: "", k, kt: k + (isT ? 380 : 800), st, di: +(st * .00073).toFixed(2), el: isT ? 1 : 3 + Math.round(R() * 30), h: 0 };
      if (isT && ty) N4DAY[d].pl = { t: ty, x: NX[ty] };
    }
  }
  if (N4DAY[real] && !N4DAY[real].s) N4DAY[real].f = 0;   // nothing trained yet today: ring and score at 0
  window.N4REAL = real;
})();
// 14.10.1 (Nit, 14 Dec): following the real week left the dashboard at 0 on a Monday (Sunday rest, today not
// trained yet), while the inside pages showed the sample week. The dashboard is back on the sample week.
const N4TODAY = window.N4SAMP || window.N4REAL;
// a ring, the same maths as dial() in build_dash4.py. still: drawn finished, with no animation
function n4dial(size, w, f, kcls, arrow, still) {
  const m = size / 2, r = (size - w) / 2, c = 2 * Math.PI * r; f = Math.max(0, Math.min(1, f || 0));
  const half = (w / 2) / r * 180 / Math.PI, L = Math.max(.01, c * f - w), off = c - L, rot = Math.max(half, f * 360 - half);
  let s = '<svg class="dsv ' + kcls + '"' + (still ? "" : ' data-f="' + f.toFixed(5) + '" data-off="' + off.toFixed(3) + '" data-rot="' + rot.toFixed(3) + '"')
    + ' width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + " " + size + '">'
    + '<circle cx="' + m + '" cy="' + m + '" r="' + r.toFixed(2) + '" fill="none" stroke="var(--trk)" stroke-width="' + w + '"/>';
  if (f > 0) s += '<circle class="arc" cx="' + m + '" cy="' + m + '" r="' + r.toFixed(2) + '" fill="none" stroke="var(--c)" stroke-width="' + w + '" stroke-linecap="round" stroke-dasharray="' + c.toFixed(3)
    + '" stroke-dashoffset="' + (still ? off : c).toFixed(3) + '" transform="rotate(' + (-90 + half).toFixed(4) + " " + m + " " + m + ')"' + (still ? "" : ' style="transition:stroke-dashoffset .9s cubic-bezier(.25,.46,.2,1)"') + "/>";
  if (arrow && f > .004) s += '<g class="dbg" style="transform-origin:' + m + "px " + m + "px;" + (still ? "transform:rotate(" + rot + "deg)" : "transition:transform .9s cubic-bezier(.25,.46,.2,1)") + '"><g transform="translate(' + m + " " + (m - r).toFixed(2) + ") scale(" + (w / 19).toFixed(3)
    + ')"><g' + (still ? "" : ' class="n4-pop"') + '><path d="M-4.4 0h7.6M0.2 -3.4L3.6 0L0.2 3.4" fill="none" stroke="#000" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></g></g></g>';
  return s + "</svg>";
}
function n4rnd(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const n4pickOf = (R, a) => a[Math.floor(R() * a.length)];
// calories through the day: Apple's thin Move graph. 14.6 (Nit, 13 Dec): real-looking days, about 2,000
// to 3,000 kcal in all, the workout as the big block in the morning, walks at lunch and after work.
// Today only counts up to now. The day's numbers (rec.k active, rec.kt total) are made here, once.
function n4kcal(rec, iso) {
  if (rec._kb && iso !== N4TODAY && !(typeof n4ghDay === "function" && n4ghDay(iso))) return rec._kb;
  const R = n4rnd(+iso.replace(/-/g, "") * 7 + 3), work = !!(rec.s || rec.h), w = [];
  const walkL = R() < .75, walkE = R() < .8, busy = .6 + R() * .9;
  for (let q = 0; q < 96; q++) {
    const h = q / 4; let x = 0;
    if (h < 6 || h >= 22.5) x = R() < .08 ? .15 : 0;
    else if (work && h >= 7 && h < 8.1) x = 7 + R() * 6;
    else if (work && (h >= 6.6 && h < 7 || h >= 8.1 && h < 8.5)) x = 2 + R() * 2.5;
    else if (walkL && h >= 12.5 && h < 13.25) x = 3 + R() * 3;
    else if (walkE && h >= 17.5 && h < 18.5) x = 3.5 + R() * 3.5;
    else x = R() < .55 ? R() * 1.6 * busy : .2;
    w.push(x);
  }
  const sum = w.reduce((a, b) => a + b, 0), act = (work ? 560 : 300) + Math.round(R() * (work ? 520 : 380)) + (R() < .12 ? 320 : 0);
  const bars = w.map(x => x / sum * act), bmr = 1640 + Math.round(R() * 170);
  let k = act, kt = bmr + act;
  if (iso === N4TODAY) {   // only the part of today that has happened
    const t = new Date(), q = Math.min(96, Math.floor((t.getHours() * 60 + t.getMinutes()) / 15));
    for (let i = q; i < 96; i++) bars[i] = 0;
    k = Math.round(bars.reduce((a, b) => a + b, 0)); kt = Math.round(bmr * q / 96) + k;
  }
  // 14.10: real numbers from his Fitbit Air when they have synced (hour by hour where Google has them)
  const gd = typeof n4ghDay === "function" ? n4ghDay(iso) : null;
  if (gd && (gd.h || gd.k != null || gd.kt != null)) {
    let b = bars;
    if (gd.h) b = [...Array(96)].map((_, q) => (gd.h[q >> 2] || 0) / 4);
    else if (gd.k != null) { const s0 = bars.reduce((a, x) => a + x, 0) || 1; b = bars.map(x => x / s0 * gd.k); }
    const ka = gd.k != null ? gd.k : b.reduce((a, x) => a + x, 0);
    rec.k = Math.round(gd.kt != null ? Math.min(ka, gd.kt) : ka); rec.kt = Math.round(gd.kt != null ? gd.kt : kt - k + ka); rec._gh = 1;
    return b;
  }
  rec.k = Math.round(k); rec.kt = Math.round(kt);
  return (rec._kb = bars);
}
// 14.7.2 Calories (Nit, 14 Dec): no card, an open section like Steps and Distance. Hair-thin bars, one per
// quarter hour, brighter the more you burned. NitFit's own touches: the workout window glows softly behind
// its bars with its name, the busiest moment carries its number, and today shows where "now" is.
function n4move(rec, iso) {
  const v = n4kcal(rec, iso), mx = Math.max(...v, 1), pk = v.indexOf(Math.max(...v)), isT = iso === N4TODAY;
  const t = new Date(), nowQ = isT ? Math.min(96, Math.floor((t.getHours() * 60 + t.getMinutes()) / 15)) : 96;
  const rest = Math.max(0, rec.kt - rec.k), work = !!(rec.s || rec.h);
  // 14.9.1 (Nit): one bar per hour so every bar is clear, no number over the tallest bar, and dotted lines
  // behind with a kcal scale on the right, the same graph style as the Sets inside page. Scrub to read an hour.
  const nh = Math.ceil(nowQ / 4), hv = [...Array(24)].map((_, hr) => { let k = 0; for (let q = hr * 4; q < Math.min(hr * 4 + 4, nowQ); q++) k += v[q]; return k; });
  const pkv = Math.max(...hv, 1), step = [25, 50, 100, 150, 200, 250, 300, 400, 500].find(x => x * 2 >= pkv * 1.06) || 500, top = step * 2;
  let g = '<div class="n4-ch n4-kch"><div class="n4-pl n4-mbars" data-d="' + iso + '" data-n="' + nh + '">';
  [0, step, top].forEach(t => { g += '<span class="n4-hl" style="bottom:' + (t / top * 100) + '%"><b>' + t + "</b></span>"; });   // 14.9.2: numbers only
  g += '<div class="n4-bars">' + hv.map((k, hr) => hr >= nh ? "" : '<i data-h="' + hr + '" style="left:' + (hr / 24 * 100) + "%;width:" + (100 / 24) + '%">' + (k ? '<em style="height:' + Math.max(1.5, k / top * 100).toFixed(1) + '%"></em>' : '<s></s>') + "</i>").join("") + "</div>";
  g += '</div><div class="n4-xl">' + ["12 AM", "6 AM", "12 PM", "6 PM"].map((t, i) => '<span style="left:' + (i * 25) + '%">' + t + "</span>").join("") + "</div></div>";
  const sub = n4fmt(rec.k) + " active, " + n4fmt(rest) + " resting" + (isT ? " so far" : "");
  return '<span class="n4-bl">Calories</span><b class="n4-bn n4-cc n4-kbig" data-v="' + n4fmt(rec.kt) + '">' + n4fmt(rec.kt) + "<i>KCAL</i></b>"
    + '<span class="n4-ksub" data-v="' + sub + '">' + sub + "</span>" + g;
}
// 14.9: scrub the calories graph. The hour under your finger lights up and the number shows that hour's kcal.
let N4MSEL = null, N4MDOWN = null;
const n4hr = h => (h % 12 || 12) + (h < 12 ? " AM" : " PM");
function n4mShow(box, hr) {
  const card = box.closest(".n4-kopen") || box.parentElement.parentElement, big = card.querySelector(".n4-kbig"), sub = card.querySelector(".n4-ksub");
  N4MSEL = hr; box.classList.toggle("n4-scrub", hr != null);
  box.querySelectorAll("i[data-h]").forEach(i => i.classList.toggle("n4-hon", hr != null && +i.dataset.h === hr));
  if (hr == null) { big.innerHTML = big.dataset.v + "<i>KCAL</i>"; sub.textContent = sub.dataset.v; return; }
  const iso = box.dataset.d, v = n4kcal(N4DAY[iso], iso), t = new Date(), nq = iso === N4TODAY ? Math.min(96, Math.floor((t.getHours() * 60 + t.getMinutes()) / 15)) : 96;
  let k = 0; for (let q = hr * 4; q < Math.min(hr * 4 + 4, nq); q++) k += v[q];
  big.innerHTML = n4fmt(Math.round(k)) + "<i>KCAL</i>"; sub.textContent = n4hr(hr) + " to " + n4hr((hr + 1) % 24);
}
function n4mAt(box, x) { const r = box.getBoundingClientRect(), nh = +box.dataset.n; return Math.max(0, Math.min(nh - 1, Math.floor((x - r.left) / r.width * 24))); }
document.addEventListener("pointerdown", e => { const box = e.target.closest && e.target.closest(".n4-mbars"); if (!box) return;
  N4MDOWN = { box, x: e.clientX, y: e.clientY, was: N4MSEL, h: n4mAt(box, e.clientX), moved: false }; n4mShow(box, N4MDOWN.h); haptic(); });
document.addEventListener("pointermove", e => { if (!N4MDOWN) return; if (Math.abs(e.clientX - N4MDOWN.x) > 6) N4MDOWN.moved = true;
  const h = n4mAt(N4MDOWN.box, e.clientX); if (h !== N4MSEL) { n4mShow(N4MDOWN.box, h); if (navigator.vibrate) navigator.vibrate(3); } });
const n4mUp = () => { if (!N4MDOWN) return; const d = N4MDOWN; N4MDOWN = null; if (!d.moved && d.was === d.h) n4mShow(d.box, null); };
document.addEventListener("pointerup", n4mUp); document.addEventListener("pointercancel", n4mUp);
// week strip: M to S, a small ring per day; the day you are looking at sits in a grey circle, today's letter is orange
function n4week(iso) {
  const m0 = n4mon0(iso); let h = "";
  for (let i = 0; i < 7; i++) {
    const d = n4add(m0, i), rec = N4DAY[d], fu = d > N4TODAY;
    h += '<button class="n4-swd' + (d === iso ? " n4-on" : "") + (d === N4TODAY ? " n4-td" : "") + (fu || !rec ? " n4-fu" : "") + '"' + (fu || !rec ? "" : ' data-a="n4day" data-d="' + d + '"') + "><b>" + n4wl()[i] + "</b>"
      + n4dial(40, 8, rec && !fu ? rec.f : 0, "n4-k-score") + "</button>";
  }
  return h;
}
function n4ord(n) { const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
function n4dayword(iso) { return iso === N4TODAY ? "Today" : iso === n4add(N4TODAY, -1) ? "Yesterday" : n4dt(iso).getDate() + " " + N4MON[n4dt(iso).getMonth()].slice(0, 3); }
function n4title(iso) { const d = n4dt(iso); return (iso === N4TODAY ? "Today " : N4WD[d.getDay()] + " ") + d.getDate() + " " + N4MON[d.getMonth()].slice(0, 3) + " " + d.getFullYear(); }
function n4scorePage(iso) {
  const rec = N4DAY[iso] || N4DAY[N4TODAY];
  n4kcal(rec, iso);   // 14.6: sets rec.k and rec.kt for this day before they are shown
  const pl = !rec.s && rec.pl;   // 14.9.2: not trained yet, show the plan with 0 bars
  const body = pl ? '<div class="n4-bodyday n4-plan' + (pl.t === "l" ? " n4-legs" : "") + '"><img decoding="async" src="r4/day-' + pl.t + '-front.webp" alt=""><img decoding="async" src="r4/day-' + pl.t + '-back.webp" alt=""></div>'
    : rec.t ? '<div class="n4-bodyday' + (rec.t === "l" ? " n4-legs" : "") + '"><img decoding="async" src="r4/day-' + rec.t + '-front.webp" alt=""><img decoding="async" src="r4/day-' + rec.t + '-back.webp" alt=""></div>' : '<div class="n4-rest">' + (iso === N4TODAY ? "No workout yet" : "Rest day") + "</div>";
  const mx = Math.max(5, ...rec.x);
  const exd = pl ? '<div class="n4-eb n4-eb0" style="grid-template-columns:repeat(' + pl.x + ',1fr)">' + "<i><em></em></i>".repeat(pl.x) + "</div>" + n4exAxis(pl.x)
    : rec.x.length ? '<div class="n4-eb" style="grid-template-columns:repeat(' + rec.x.length + ',1fr)">' + rec.x.map(v => '<i><em style="height:' + (v / mx * 100).toFixed(1) + '%"></em></i>').join("")
    + '</div>' + n4exAxis(rec.x.length) : '<div class="n4-rest">' + (iso === N4TODAY ? "No workout yet" : "Rest day") + "</div>";
  return N4P.n4score.h.replace("@TITLE@", n4title(iso)).replace("@WEEK@", n4week(iso)).replace("@DIAL@", n4dial(256, 50, rec.f, "n4-k-score", true))
    .replace("@SCORE@", Math.round(rec.f * 100)).replace(/@DAYW@/g, n4dayword(iso)).replace("@SETS@", rec.s).replace("@BODY@", body)
    .replace("@EXN@", rec.x.length).replace("@EXD@", exd).replace("@KCAL@", n4fmt(rec.k)).replace("@MOVE@", n4move(rec, iso))
    .replace("@STEPS@", n4fmt(rec.st)).replace("@DIST@", (+rec.di).toFixed(2)).replace("@ELEV@", rec.el);
}
// go to another day. dir: -1 = an earlier day (slides in from the left), 1 = a later day
function n4goDay(iso, dir) {
  if (!PAGE || PAGE.kind !== "n4score" || !N4DAY[iso] || iso > N4TODAY) return;
  const cur = PAGE.day || N4TODAY; if (iso === cur) return;
  PAGE.day = iso; haptic(); renderPage();
  const b = $("#n4day"); if (b) b.classList.add(dir == null ? (iso < cur ? "n4-inl" : "n4-inr") : dir < 0 ? "n4-inl" : "n4-inr");
}
ACT.n4day = el => n4goDay(el.dataset.d);
// swipe like Apple's day page: finger left to right = yesterday, right to left = the next day
let N4SX = 0, N4SY = 0;
document.addEventListener("touchstart", e => { if (!PAGE || PAGE.kind !== "n4score" || !e.touches[0] || $("#n4cal") || e.touches[0].clientX < 22) return; N4SX = e.touches[0].clientX; N4SY = e.touches[0].clientY; }, { passive: true });
document.addEventListener("touchend", e => {
  if (!PAGE || PAGE.kind !== "n4score" || !N4SX || !e.changedTouches[0]) return;
  const dx = e.changedTouches[0].clientX - N4SX, dy = e.changedTouches[0].clientY - N4SY; N4SX = 0;
  if (Math.abs(dx) < 56 || Math.abs(dy) > Math.abs(dx) * .7) return;
  const cur = PAGE.day || N4TODAY; n4goDay(n4add(cur, dx > 0 ? -1 : 1), dx > 0 ? -1 : 1);
}, { passive: true });

// ----- the ring calendar sheet (Apple Fitness's calendar), opened from the calendar button -----
function n4calHTML() {
  const first = Object.keys(N4DAY).sort()[0], cur = (PAGE && PAGE.day) || N4TODAY;
  let d = n4dt(first.slice(0, 8) + "01"), end = n4dt(N4TODAY); end = new Date(end.getFullYear(), end.getMonth() + 2, 0);   // through next month
  let h = "";
  while (d <= end) {
    const y = d.getFullYear(), mo = d.getMonth(), n = new Date(y, mo + 1, 0).getDate(), lead = (new Date(y, mo, 1).getDay() + 7 - n4wsd()) % 7;
    // like Apple: the month's short name on its own row, over the column of its first day
    h += '<section class="n4-cm" data-t="' + N4MON[mo] + " " + y + '"><div class="n4-cmh"><span style="grid-column:' + (lead + 1) + '">' + N4MON[mo].slice(0, 3) + '</span></div><div class="n4-cg">';
    for (let i = 0; i < lead; i++) h += "<i></i>";
    for (let k = 1; k <= n; k++) {
      const iso = n4iso(new Date(y, mo, k)), rec = N4DAY[iso], fu = iso > N4TODAY;
      h += '<button class="n4-cd' + (fu ? " n4-fu" : "") + (iso === N4TODAY ? " n4-td" : "") + (iso === cur ? " n4-cur" : "") + '"' + (rec && !fu ? ' data-a="n4calday" data-d="' + iso + '"' : "")
        + "><b>" + k + "</b>" + n4dial(36, 9, rec && !fu ? rec.f : 0, "n4-k-score", false, true) + "</button>";
    }
    h += "</div></section>"; d = new Date(y, mo + 1, 1);
  }
  return '<div class="n4 n4-calov" id="n4cal"><div class="n4-calsh"><div class="n4-calhd"><button class="n4-circ n4-calx" data-a="n4calx" aria-label="Close">'
    + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2 id="n4calt"></h2></div>'
    + '<div class="n4-calwk">' + n4wl().split("").map(l => "<span>" + l + "</span>").join("") + '</div><div class="n4-calsc" id="n4calsc">' + h + "</div></div></div>";
}
function n4calTitle() {
  const sc = $("#n4calsc"), t = $("#n4calt"); if (!sc || !t) return;
  const top = sc.getBoundingClientRect().top + sc.clientHeight * .3; let name = "";
  sc.querySelectorAll(".n4-cm").forEach(s => { if (s.getBoundingClientRect().top <= top) name = s.dataset.t; });
  if (!name) name = sc.querySelector(".n4-cm").dataset.t;
  if (t.textContent !== name) t.textContent = name;
}
ACT.n4cal = () => {
  if ($("#n4cal")) return; haptic();
  document.body.insertAdjacentHTML("beforeend", n4calHTML());
  const ov = $("#n4cal"), sc = $("#n4calsc"), cur = (PAGE && PAGE.day) || N4TODAY;
  // open on the month of the day you are looking at, with that week in view
  const el = sc.querySelector(".n4-cur") || sc.querySelector(".n4-td");
  if (el) sc.scrollTop = Math.max(0, el.offsetTop - sc.clientHeight * .45);
  n4calTitle(); sc.addEventListener("scroll", n4calTitle, { passive: true });
  requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add("n4-open")));
};
ACT.n4calx = () => { const ov = $("#n4cal"); if (!ov) return; ov.classList.remove("n4-open"); setTimeout(() => ov.remove(), 380); };
ACT.n4calday = el => { const d = el.dataset.d; ACT.n4calx(); if (PAGE && PAGE.kind === "n4score") n4goDay(d); };

// ----- Share: like Apple, the iPhone share sheet with a picture of that day's ring and the date -----
ACT.n4share = async () => {
  const iso = (PAGE && PAGE.day) || N4TODAY, rec = N4DAY[iso]; if (!rec) return;
  const d = n4dt(iso), long = d.getDate() + " " + N4MON[d.getMonth()] + " " + d.getFullYear(), short = d.getDate() + " " + N4MON[d.getMonth()].slice(0, 3);
  const text = "Check out my training score from " + short;
  let file = null;
  try {
    const S = 720, cv = document.createElement("canvas"); cv.width = S; cv.height = S;
    let g; try { g = cv.getContext("2d", { colorSpace: "display-p3" }); } catch (e) { g = null; } if (!g) g = cv.getContext("2d");
    const p3 = CSS.supports && CSS.supports("color", "color(display-p3 1 1 1)");
    const col = p3 ? "color(display-p3 .924 .400 .130)" : "#FA5F00", trk = p3 ? "color(display-p3 .27 .12 .05)" : "#43200C";
    g.fillStyle = "#000"; g.fillRect(0, 0, S, S);
    const cx = S / 2, cy = S * .45, w = 150, r = 300 - w / 2, f = Math.max(0, Math.min(1, rec.f));
    g.lineWidth = w; g.lineCap = "round"; g.strokeStyle = trk; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
    const a0 = -Math.PI / 2, a1 = a0 + Math.PI * 2 * f;
    if (f > 0) { g.strokeStyle = col; g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke();
      // the arrow on the start of the ring, like Apple's ring
      g.save(); g.translate(cx + r * Math.cos(a0), cy + r * Math.sin(a0)); g.rotate(a0 + Math.PI / 2); g.scale(w / 19, w / 19);
      g.strokeStyle = "#000"; g.lineWidth = 1.65; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(-4.4, 0); g.lineTo(3.2, 0); g.moveTo(.2, -3.4); g.lineTo(3.6, 0); g.lineTo(.2, 3.4); g.stroke(); g.restore(); }
    g.textAlign = "center"; g.fillStyle = col; g.font = "600 92px -apple-system, system-ui, sans-serif"; g.fillText(Math.round(f * 100) + "/100", cx, S * .86);
    g.fillStyle = "rgba(235,235,245,.6)"; g.font = "400 44px -apple-system, system-ui, sans-serif"; g.fillText(long, cx, S * .935);
    const blob = await new Promise(res => cv.toBlob(res, "image/png"));
    if (blob) file = new File([blob], "Training score.png", { type: "image/png" });
  } catch (e) { file = null; }
  try {
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: text, text });
    else if (navigator.share) await navigator.share({ text });
    else if (file) { const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
  } catch (e) { /* closed the share sheet */ }
};

// 14.4: back swipe on the inside pages, like iOS: a finger moving left to right from anywhere on the
// page (the middle too, either thumb) drags the page and lets go back. Up-and-down scrolling still wins
// when the finger moves more up or down. Not on the Training score page, where a swipe changes the day.
let N4EX = null, N4EY = 0, N4EDX = 0, N4ET = 0, N4EON = false;
document.addEventListener("touchstart", e => {
  N4EX = null; N4EON = false; const t = e.touches[0];
  if (!t || e.touches.length > 1 || !PAGE || !PAGE.kind || !PAGE.kind.startsWith("n4") || PAGE.kind === "n4score" || $("#n4cal")) return;
  N4EX = t.clientX; N4EY = t.clientY; N4EDX = 0; N4ET = Date.now();
}, { passive: true });
document.addEventListener("touchmove", e => {
  if (N4EX == null || !e.touches[0]) return;
  const dx = e.touches[0].clientX - N4EX, dy = e.touches[0].clientY - N4EY, pg = $("#page");
  if (!N4EON) {
    if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { N4EX = null; return; }   // scrolling
    if (dx > 10 && dx > Math.abs(dy) * 1.2) { N4EON = true; pg.style.transition = "none"; }
    else return;
  }
  e.preventDefault();
  N4EDX = Math.max(0, dx); pg.style.transform = "translateX(" + N4EDX + "px)";
}, { passive: false });
document.addEventListener("touchend", () => {
  if (N4EX == null) return; N4EX = null; if (!N4EON) return; N4EON = false;
  const pg = $("#page"), w = pg.clientWidth || 390, fast = N4EDX > 50 && Date.now() - N4ET < 260;
  pg.style.transition = "transform .28s cubic-bezier(.25,1,.5,1)";
  if (N4EDX > w * .3 || fast) {
    pg.style.transform = "translateX(" + w + "px)";
    setTimeout(() => { pg.style.transition = "none"; pg.style.transform = ""; ACT.pageBack(); setTimeout(() => { pg.style.transition = ""; }, 30); }, 240);
  } else { pg.style.transform = ""; setTimeout(() => { pg.style.transition = ""; }, 300); }
});
document.addEventListener("touchcancel", () => { if (N4EON) { const pg = $("#page"); pg.style.transition = ""; pg.style.transform = ""; } N4EX = null; N4EON = false; });

// ---------------------------------------------------------------------------
// 14.5 (Nit, 13 Dec): date axes like the Scale weight card: a tall tick at the start, the middle and
// the end, each with its label, and calm, evenly spaced small dots between them (never crowded).
// ---------------------------------------------------------------------------
function n4exAxis(n) {
  const pad = "padding:0 calc(50% / " + n + ")";
  if (n < 3) return '<div class="n4-ebt" style="' + pad + '"><i></i><span></span>' + (n > 1 ? "<i></i>" : "") + '</div><div class="n4-ebx" style="' + pad + '"><span>1st</span>' + (n > 1 ? "<span>" + n4ord(n) + "</span>" : "") + "</div>";
  const m = Math.round((n - 1) / 2), f = m / (n - 1);
  return '<div class="n4-ebt" style="' + pad + '"><i></i><span style="flex:' + m + '"></span><i></i><span style="flex:' + (n - 1 - m) + '"></span><i></i></div>'
    + '<div class="n4-ebx n4-ebx3" style="' + pad + '"><div><span>1st</span><span style="left:' + (f * 100).toFixed(2) + '%">' + n4ord(m + 1) + "</span><span>" + n4ord(n) + "</span></div></div>";
}

// ---------------------------------------------------------------------------
// 14.5 Weigh-in page, rebuilt in Apple's style (Nit, 13 Dec): a week strip at the top that shows which
// days have a weigh-in, the picked day's weight, one month at a time, and the streak.
// Sample weigh-ins come from N4WT; anything Nit really logs in NitFit wins over the sample.
// ---------------------------------------------------------------------------
const N4RCH = '<svg class="n4-rch" viewBox="0 0 8 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5l5 5-5 5"/></svg>';
function n4wmap() {
  const m = Object.assign({}, N4WT);
  try { Object.keys(S.weights || {}).forEach(k => { const w = S.weights[k]; if (w && +w.kg && !w.demo) m[k] = Math.round(+w.kg * 10) / 10; }); } catch (e) {}
  return m;
}
function n4wprev(m, iso) {   // the weigh-in before iso (sorted keys, binary search: fast for a year of days)
  if (!m.__k) Object.defineProperty(m, "__k", { value: Object.keys(m).sort() });
  const k = m.__k; let lo = 0, hi = k.length - 1, b = null;
  while (lo <= hi) { const mid = (lo + hi) >> 1; if (k[mid] < iso) { b = k[mid]; lo = mid + 1; } else hi = mid - 1; }
  return b;
}
// up = weighed more or the same as last time (full teal), dn = less (faded teal), miss = no weigh-in,
// td = today with nothing yet, fu = still to come
function n4wstate(m, iso) {
  if (iso > N4TODAY) return "fu";
  if (m[iso] == null) return iso === N4TODAY ? "td" : "miss";
  const p = n4wprev(m, iso); return p && m[iso] < m[p] ? "dn" : "up";
}
function n4wiBody() {
  const m = n4wmap(), sel = (PAGE && PAGE.wsel) || N4TODAY, mon = (PAGE && PAGE.wmon) || sel.slice(0, 7);
  // week strip, like the Training score page
  const m0 = n4mon0(sel); let wk = "";
  for (let i = 0; i < 7; i++) {
    const d = n4add(m0, i), s = n4wstate(m, d);
    wk += '<button class="n4-wid n4-w-' + s + (d === sel ? " n4-on" : "") + (d === N4TODAY ? " n4-td" : "") + '"' + (s === "fu" ? "" : ' data-a="n4wsel" data-d="' + d + '"')
      + "><b>" + n4wl()[i] + "</b><i>" + n4dt(d).getDate() + "</i></button>";
  }
  // the picked day
  const sd = n4dt(sel), kg = m[sel], p = n4wprev(m, sel), st = n4wstate(m, sel);
  const lbl = (sel === N4TODAY ? "Today" : N4WD[sd.getDay()]) + ", " + sd.getDate() + " " + N4MON[sd.getMonth()].slice(0, 3);
  let hd = '<div class="n4-wihd"><span>' + lbl + "</span>";
  if (kg != null) {
    const df = p ? Math.round((kg - m[p]) * 10) / 10 : null, pd = p ? n4dt(p) : null;
    const from = p === n4add(sel, -1) ? (sel === N4TODAY ? "yesterday" : N4WD[pd.getDay()]) : p ? pd.getDate() + " " + N4MON[pd.getMonth()].slice(0, 3) : "";
    hd += "<b>" + kg.toFixed(1) + "<small>kg</small></b><em>" + (df == null ? "First weigh-in" : df > 0 ? "Up " + df.toFixed(1) + " kg from " + from : df < 0 ? "Down " + (-df).toFixed(1) + " kg from " + from : "Same as " + from) + "</em></div>";
  } else if (st === "td") hd += '<b class="n4-no">Not logged yet</b></div><button class="n4-pill n4-c n4-wilog" data-a="weightSheet">Log today\'s weight</button>';
  else hd += '<b class="n4-no">No weigh-in</b><em>You did not weigh in this day</em></div>';
  // one month
  const y = +mon.slice(0, 4), mo = +mon.slice(5, 7) - 1, n = new Date(y, mo + 1, 0).getDate(), lead = (new Date(y, mo, 1).getDay() + 7 - n4wsd()) % 7;
  const first = Object.keys(N4WT).sort()[0].slice(0, 7), canPrev = mon > first, canNext = mon < N4TODAY.slice(0, 7);
  let g = ""; for (let i = 0; i < lead; i++) g += "<i></i>";
  let got = 0, past = 0;
  for (let k = 1; k <= n; k++) {
    const d = n4iso(new Date(y, mo, k)), s = n4wstate(m, d);
    if (s === "up" || s === "dn") got++;
    if (s !== "fu") past++;
    g += '<button class="n4-wic n4-w-' + s + (d === sel ? " n4-on" : "") + '"' + (s === "fu" ? "" : ' data-a="n4wsel" data-d="' + d + '"') + ">" + k + "</button>";
  }
  const CH = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="' + (d < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7") + '"/></svg>';
  const cal = '<div class="n4-wimc"><div class="n4-wimh"><h3>' + N4MON[mo] + " " + y + "</h3>"
    + '<button class="n4-wiar" data-a="n4wmon" data-m="-1" aria-label="Previous month"' + (canPrev ? "" : " disabled") + ">" + CH(-1) + "</button>"
    + '<button class="n4-wiar" data-a="n4wmon" data-m="1" aria-label="Next month"' + (canNext ? "" : " disabled") + ">" + CH(1) + "</button></div>"
    + '<div class="n4-wimw">' + n4wl().split("").map(l => "<span>" + l + "</span>").join("") + '</div><div class="n4-wimg" id="n4wimg">' + g + "</div>"
    + '<div class="n4-wileg"><span><i class="n4-w-up"></i>Up</span><span><i class="n4-w-dn"></i>Down</span><span><i class="n4-w-miss"></i>Missed</span></div></div>';
  // streak (up to today, or yesterday when today is not in yet) and this month
  let streak = 0, x = m[N4TODAY] != null ? N4TODAY : n4add(N4TODAY, -1); while (m[x] != null) { streak++; x = n4add(x, -1); }
  const tiles = '<div class="n4-witl"><div><span>Day streak</span><b>' + streak + "<small>" + (streak === 1 ? "day" : "days") + "</small></b></div>"
    + "<div><span>" + N4MON[mo] + "</span><b>" + got + "<small>of " + past + " days</small></b></div></div>";
  return '<div class="n4-wiwk">' + wk + "</div>" + hd + cal + tiles;
}
function n4wiRedraw(anim) {
  const box = $("#n4wi"); if (!box) return;
  box.innerHTML = n4wiBody();
  const g = $("#n4wimg"); if (g && anim) g.classList.add(anim);
}
ACT.n4wsel = el => {
  if (!PAGE || PAGE.kind !== "n4weighin") return; const d = el.dataset.d; if (!d || d > N4TODAY) return;
  const oldMon = PAGE.wmon || (PAGE.wsel || N4TODAY).slice(0, 7);
  PAGE.wsel = d; PAGE.wmon = d.slice(0, 7); haptic(); n4wiRedraw(PAGE.wmon === oldMon ? null : PAGE.wmon < oldMon ? "n4-inl" : "n4-inr");
};
ACT.n4wmon = el => {
  if (!PAGE || PAGE.kind !== "n4weighin") return;
  const cur = PAGE.wmon || (PAGE.wsel || N4TODAY).slice(0, 7), dir = +el.dataset.m;
  const d = new Date(+cur.slice(0, 4), +cur.slice(5, 7) - 1 + dir, 1), nm = n4iso(d).slice(0, 7);
  if (nm > N4TODAY.slice(0, 7) || nm < Object.keys(N4WT).sort()[0].slice(0, 7)) return;
  PAGE.wmon = nm; haptic(); n4wiRedraw(dir < 0 ? "n4-inl" : "n4-inr");
};
// after a weight is saved, the Weigh-in page shows it straight away
(function () {
  const sw = saveWeight; saveWeight = function (v) { const r = sw.apply(this, arguments); if (PAGE && PAGE.kind === "n4weighin") n4wiRedraw(); return r; };
  const sv = ACT.saveW; if (sv) ACT.saveW = function () { const r = sv.apply(this, arguments); if (PAGE && PAGE.kind === "n4weighin") n4wiRedraw(); return r; };
})();

// ---------------------------------------------------------------------------
// 14.6 Exercise detail page (Nit, 13 Dec: progressive overload). Tap an exercise row on the Sets or
// Exercises page: a graph of the heaviest weight each session (reps for body-weight moves), with
// D W M 6M Y, and every session below with each set's weight and reps. Sample data: N4XH.
// ---------------------------------------------------------------------------
const N4XN = Object.keys(N4XH);
const n4xSets = str => str.split(",").map(x => { const p = x.split("x"); return { kg: +p[0], r: +p[1] }; });
function n4xNice(lo, hi, step) {
  const span = hi - lo, pad = Math.max(step, span * .2); let a = Math.floor((lo - pad) / step) * step, b = Math.ceil((hi + pad) / step) * step;
  if (a < 0) a = 0; if (((b - a) / step) % 2) b += step; return [a, b];
}
function n4xBuild(k) {
  const name = N4XN[+k.slice(3)]; if (!name) return;
  const hist = N4XH[name].map(([d, s]) => ({ d, sets: n4xSets(s) })).filter(x => x.d <= N4TODAY);
  const bw = hist.every(x => x.sets.every(z => !z.kg)), unit = bw ? "reps" : "kg";
  const top = x => bw ? Math.max(...x.sets.map(z => z.r)) : Math.max(...x.sets.map(z => z.kg));
  const best = x => { let b = x.sets[0]; x.sets.forEach(z => { if (bw ? z.r > b.r : z.kg > b.kg || z.kg === b.kg && z.r > b.r) b = z; }); return b; };
  const step = bw ? 1 : Math.min(...hist.map(top).map((v, i, a) => i ? Math.abs(v - a[i - 1]) : 99).filter(v => v > 0).concat([2.5]));
  const by = {}; hist.forEach(x => { by[x.d] = x; });
  const fmtD = d => { const t = n4dt(d); return N4WD[t.getDay()].slice(0, 3) + " " + t.getDate() + " " + N4MON[t.getMonth()].slice(0, 3); };
  const setTxt = z => (bw ? "Body weight" : n4fmt(z.kg) + " kg") + " × " + z.r;
  // every session; "New best" when it beat every session before it
  let run = -1; const isPB = {}; hist.forEach(x => { const t = top(x); if (t > run && run >= 0) isPB[x.d] = true; run = Math.max(run, t); });
  const sessRows = list => list.slice().reverse().slice(0, 12).map(x => {
    const vol = x.sets.reduce((a, z) => a + z.kg * z.r, 0);
    return '<div class="n4-xs"><div class="n4-xsh"><b>' + fmtD(x.d) + "</b>" + (isPB[x.d] ? '<em>New best</em>' : "") + "<span>" + x.sets.length + " sets" + (bw ? "" : " · " + n4fmt(vol) + " kg") + "</span></div>"
      + x.sets.map((z, i) => '<div class="n4-xsr"><i>' + (i + 1) + "</i><b>" + (bw ? "Body weight" : n4fmt(z.kg) + "<small>kg</small>") + "</b><span>" + z.r + " reps</span></div>").join("") + "</div>";
  }).join("");
  const tiles = (a, b) => '<div class="n4-xtl"><div><span>' + a[0] + "</span><b>" + a[1] + "</b></div><div><span>" + b[0] + "</span><b>" + b[1] + "</b></div></div>";
  const below = (list, shown) => {
    if (!list.length) return '<h2 class="n4-sh">Sessions</h2><p class="n4-xno">No sessions in this time.</p>';
    const f = list[0], l = list[list.length - 1], ch = top(l) - top(f), bs = list.map(best).reduce((a, z) => (bw ? z.r > a.r : z.kg > a.kg || z.kg === a.kg && z.r > a.r) ? z : a);
    const chTxt = list.length < 2 ? "First session" : ch > 0 ? "+" + n4fmt(ch) + " " + unit : ch < 0 ? "−" + n4fmt(-ch) + " " + unit : "Same";
    return tiles(["Best set", setTxt(bs)], [list.length < 2 ? "Progress" : "Since " + fmtD(f.d).slice(4), chTxt]) + '<h2 class="n4-sh">Sessions</h2>' + sessRows(shown || list);
  };
  // the graph for each range
  const slot = (days, tips, xl, vl, bwid) => {
    const bars = days.map(g => { let m = 0; g.forEach(d => { if (by[d]) m = Math.max(m, top(by[d])); }); return m; });
    const got = bars.filter(v => v), [lo, hi] = got.length ? n4xNice(Math.min(...got), Math.max(...got), step) : [0, 10];
    const list = hist.filter(x => x.d >= days[0][0] && x.d <= days[days.length - 1][days[days.length - 1].length - 1]);
    return { kind: "bars", line: true, label: "Heaviest", value: got.length ? n4fmt(Math.max(...got)) : "0", bars, min: lo, max: hi, ticks: [lo, (lo + hi) / 2, hi],
      bw: bwid, xl, vl, tips, empty: got.length ? undefined : "No sessions in this time", _list: list };
  };
  const day = d => [d], wk0 = n4mon0(N4TODAY), R = {};
  // D: the last session, one bar per set (its reps), the weight on the tip
  const last = hist[hist.length - 1], ls = last.sets, mr = Math.max(...ls.map(z => z.r)), mx = mr <= 8 ? 8 : mr <= 12 ? 12 : 16;
  R.D = { kind: "bars", label: last.d === N4TODAY ? "Today" : "Last session, " + fmtD(last.d), value: bw ? String(mr) : n4fmt(top(last)), bars: ls.map(z => z.r), max: mx, ticks: [0, mx / 2, mx], bw: .5, pu: "reps",
    tips: ls.map((z, i) => "Set " + (i + 1) + (bw ? "" : ", " + n4fmt(z.kg) + " kg")), xl: ls.map((z, i) => ({ x: i / ls.length, t: "Set " + (i + 1) })), vl: ls.map((z, i) => i / ls.length).concat([1]), _list: [last] };
  const wd = [...Array(7)].map((_, i) => n4add(wk0, i));
  R.W = slot(wd.map(day), wd.map(fmtD), wd.map((d, i) => ({ x: i / 7, t: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i], on: d === N4TODAY })), [...Array(8)].map((_, i) => i / 7), .62);
  const md = [...Array(30)].map((_, i) => n4add(N4TODAY, i - 29)), mon = md.map((d, i) => n4dt(d).getDay() === n4wsd() ? i : -1).filter(i => i >= 0);
  R.M = slot(md.map(day), md.map(fmtD), mon.map(i => ({ x: i / 30, t: String(n4dt(md[i]).getDate()) })), mon.map(i => i / 30).concat([1]), .66);
  const weeks = (n, end) => [...Array(n)].map((_, i) => [...Array(7)].map((_, j) => n4add(end, (i - n + 1) * 7 + j)));
  const w6 = weeks(26, wk0), f6 = w6.map((w, i) => i === 0 || n4dt(w[0]).getMonth() !== n4dt(w6[i - 1][0]).getMonth() ? i : -1).filter(i => i >= 0);
  R["6M"] = slot(w6, w6.map(w => "Week of " + fmtD(w[0]).slice(4)), f6.map(i => ({ x: i / 26, t: N4MON[n4dt(w6[i][6]).getMonth()][0] })), f6.map(i => i / 26).concat([1]), .66);
  const wy = weeks(53, wk0), fy = wy.map((w, i) => i === 0 || n4dt(w[6]).getMonth() !== n4dt(wy[i - 1][6]).getMonth() ? i : -1).filter(i => i > 0);
  R.Y = slot(wy, wy.map(w => "Week of " + fmtD(w[0]).slice(4)), fy.map(i => ({ x: i / 53, t: N4MON[n4dt(wy[i][6]).getMonth()][0] })), fy.map(i => i / 53).concat([1]), .66);
  R["6M"].nodots = R.Y.nodots = true;
  const bl = {}; N4RK.forEach(r => { bl[r] = below(R[r]._list); delete R[r]._list; });
  // D: the last session against the one before it
  if (hist.length > 1) bl.D = below([hist[hist.length - 2], last], [last]);
  const h = N4P.n4ex.h.replace("n4-k-ex", "n4-k-ex n4-xpg").replace(/<h1>[^<]*<\/h1>/, "<h1>" + esc(name) + "</h1>");
  N4P[k] = { h, c: N4P.n4ex.c, i: { unit, ranges: R, avgRanges: [], below: bl, def: "M" } };
}
ACT.n4exd = el => { const i = N4XN.indexOf(el.dataset.x); if (i < 0) return toast("No history for this one yet"); haptic(); openPage({ kind: "n4x" + i }); };

// ---------------------------------------------------------------------------
// 14.6 Weigh-in page: the calendar and share buttons, like the Training score page.
// Calendar: every month as one scrolling sheet, each day coloured like the page (up, down, missed);
// tap a day to open it. Share: a picture of the day's weight and date for the iPhone share sheet.
// ---------------------------------------------------------------------------
function n4wcalHTML() {
  const m = n4wmap(), first = Object.keys(N4WT).sort()[0], cur = (PAGE && PAGE.wsel) || N4TODAY;
  let d = n4dt(first.slice(0, 8) + "01"); const end = n4dt(N4TODAY); let h = "";
  while (d.getFullYear() < end.getFullYear() || d.getFullYear() === end.getFullYear() && d.getMonth() <= end.getMonth()) {
    const y = d.getFullYear(), mo = d.getMonth(), n = new Date(y, mo + 1, 0).getDate(), lead = (new Date(y, mo, 1).getDay() + 7 - n4wsd()) % 7;
    h += '<section class="n4-cm" data-t="' + N4MON[mo] + " " + y + '"><div class="n4-cmh"><span style="grid-column:' + (lead + 1) + '">' + N4MON[mo].slice(0, 3) + '</span></div><div class="n4-cg">';
    for (let i = 0; i < lead; i++) h += "<i></i>";
    for (let k = 1; k <= n; k++) {
      const iso = n4iso(new Date(y, mo, k)), st = n4wstate(m, iso);
      h += '<button class="n4-wcd n4-w-' + st + (iso === cur ? " n4-on" : "") + '"' + (st === "fu" ? "" : ' data-a="n4wcalday" data-d="' + iso + '"') + "><b>" + k + "</b></button>";
    }
    h += "</div></section>"; d = new Date(y, mo + 1, 1);
  }
  return '<div class="n4 n4-calov n4-k-weigh" id="n4cal"><div class="n4-calsh"><div class="n4-calhd"><button class="n4-circ n4-calx" data-a="n4calx" aria-label="Close">'
    + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2 id="n4calt"></h2></div>'
    + '<div class="n4-calwk">' + n4wl().split("").map(l => "<span>" + l + "</span>").join("") + '</div><div class="n4-calsc" id="n4calsc">' + h + "</div></div></div>";
}
ACT.n4wcal = () => {
  if ($("#n4cal")) return; haptic();
  document.body.insertAdjacentHTML("beforeend", n4wcalHTML());
  const ov = $("#n4cal"), sc = $("#n4calsc"), el = sc.querySelector(".n4-on") || sc.lastElementChild;
  if (el) sc.scrollTop = Math.max(0, el.offsetTop - sc.clientHeight * .45);
  n4calTitle(); sc.addEventListener("scroll", n4calTitle, { passive: true });
  requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add("n4-open")));
};
ACT.n4wcalday = el => { const d = el.dataset.d; ACT.n4calx(); if (PAGE && PAGE.kind === "n4weighin") ACT.n4wsel({ dataset: { d } }); };
ACT.n4wshare = async () => {
  const m = n4wmap(), iso = (PAGE && PAGE.wsel) || N4TODAY, kg = m[iso], d = n4dt(iso);
  const long = d.getDate() + " " + N4MON[d.getMonth()] + " " + d.getFullYear(), short = d.getDate() + " " + N4MON[d.getMonth()].slice(0, 3);
  if (kg == null) return toast("No weigh-in on " + short);
  const text = "My weigh-in on " + short + ": " + kg.toFixed(1) + " kg";
  let file = null;
  try {
    const S = 720, cv = document.createElement("canvas"); cv.width = S; cv.height = S;
    let g; try { g = cv.getContext("2d", { colorSpace: "display-p3" }); } catch (e) { g = null; } if (!g) g = cv.getContext("2d");
    const p3 = CSS.supports && CSS.supports("color", "color(display-p3 1 1 1)"), col = p3 ? "color(display-p3 .386 .838 .787)" : "#00D9C9";
    g.fillStyle = "#000"; g.fillRect(0, 0, S, S); g.textAlign = "center";
    g.fillStyle = "rgba(235,235,245,.6)"; g.font = "600 34px -apple-system, system-ui, sans-serif"; g.fillText("WEIGH-IN", S / 2, S * .33);
    g.fillStyle = col; g.font = "600 150px ui-rounded, -apple-system, system-ui, sans-serif"; g.fillText(kg.toFixed(1), S / 2, S * .56);
    g.fillStyle = "rgba(235,235,245,.6)"; g.font = "500 48px -apple-system, system-ui, sans-serif"; g.fillText("kg", S / 2, S * .66);
    g.font = "400 40px -apple-system, system-ui, sans-serif"; g.fillText(long, S / 2, S * .8);
    const blob = await new Promise(res => cv.toBlob(res, "image/png")); if (blob) file = new File([blob], "Weigh-in.png", { type: "image/png" });
  } catch (e) { file = null; }
  try {
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: text, text });
    else if (navigator.share) await navigator.share({ text });
    else toast(text);
  } catch (e) { /* closed the share sheet */ }
};

// ---------------------------------------------------------------------------
// 14.7 dashboard Workouts card (Nit, 14 Dec): "Workouts this week". A bar per day, Monday to Sunday;
// a full bar is 100 and each bar is that day's Training score. Tap a day: how long you trained that day.
// Tap the card again: back to the week, with the number of workouts and the average training time a week.
// The tap on the arrow, or on the card while it shows the week, opens the Workouts page.
// ---------------------------------------------------------------------------
let N4WKSEL = null;
const n4hm = m => (m >= 60 ? Math.floor(m / 60) + "h " : "") + (m % 60 || m < 60 ? (m % 60) + "m" : "").trim();
function n4wkBody(still) {
  // 14.7.1 (Nit): the same thin bars as the Sets and Exercises cards, no average line, the normal card size.
  // The number sits on one line with "this week" (or the day's time with the day), so the bars keep their full length.
  const days = [...Array(7)].map((_, i) => n4add(n4mon0(N4TODAY), i)), recs = days.map(d => N4DAY[d]);
  const n = recs.filter(r => r && r.m).length, sel = N4WKSEL, sr = sel != null ? recs[sel] : null;
  let top;
  if (sel == null) top = '<b class="n4-big n4-cc n4-wkn">' + n + "<small>this week</small></b>";
  else { const d = n4dt(days[sel]); top = '<b class="n4-big n4-cc n4-wkn">' + (sr && sr.m ? sr.m + "<small>min, " : "Rest<small>") + N4WD[d.getDay()].slice(0, 3) + " " + d.getDate() + "</small></b>"; }
  const ti = days.indexOf(N4TODAY);
  const cols = recs.map((r, i) => { const v = r && r.m && days[i] <= N4TODAY ? Math.round(r.f * 100) : 0;   // 14.9: rest day = empty
    return '<i data-a="n4wkbar" data-i="' + i + '" class="' + (sel != null && sel !== i ? "n4-dim" : "") + (sel === i ? " n4-on" : "") + '">' + (v ? '<em style="height:' + v + '%"></em>' : "") + "</i>"; }).join("");
  const lab = n4wl().split("").map((l, i) => '<span class="' + (i === sel ? "n4-sel" : i === ti && sel == null ? "n4-on" : "") + '">' + l + "</span>").join("");
  return top + '<div class="n4-wk n4-wkw' + (still ? " n4-still" : "") + '"><div class="n4-wp">' + cols + '</div><div class="n4-wx">' + lab + "</div></div>";
}
function n4wkRedraw() { $$(".n4-wkcard").forEach(c => { const chev = c.querySelector(".n4-chev"), ct = c.querySelector(".n4-ct"); c.innerHTML = ""; c.append(ct, chev); c.insertAdjacentHTML("beforeend", n4wkBody(true)); }); }
ACT.n4wkbar = el => { const i = +el.dataset.i; N4WKSEL = N4WKSEL === i ? null : i; haptic(); n4wkRedraw(); };
ACT.n4wkcard = () => { if (N4WKSEL != null) { N4WKSEL = null; haptic(); n4wkRedraw(); return; } openPage({ kind: "n4workouts" }); };

// ===== 14.8: Profile, Settings, Customize Dashboard, Body details (Nit, 14 Dec 2026) =====
// Profile: a sheet from the round picture on the Dashboard, opens to about 80% (drag up for full).
// Settings, Customize Dashboard and Body details are pages. Everything you change is saved with the
// rest of your data (settings.upserted, key "n4"), so backups carry it too. Numbers are sample data.

const N4DASH0 = ["score", "sets", "ex", "weigh", "h-ins", "work", "weighin", "m-lats", "m-sidedelts", "scale"];   // 14.9: no "Body metrics" heading on the Dashboard
// muscles you can track with a "sets in the last 7 days" card
const N4MUS = { lats: "Lats", sidedelts: "Side Delts", chest: "Chest", biceps: "Biceps", triceps: "Triceps", frontdelts: "Front Delts", reardelts: "Rear Delts",
  upperback: "Upper Back", traps: "Traps", abs: "Abs", forearms: "Forearms", quads: "Quads", hams: "Hamstrings", glutes: "Glutes", calves: "Calves" };
// body parts a measurement card can show (its picture)
const N4PART = { waist: "Waist", chest: "Chest", arms: "Arms", shoulders: "Shoulders", thighs: "Thighs", calves: "Calves", neck: "Neck", forearms: "Forearms", glutes: "Hips" };
const N4MEAS0 = [{ id: "waist", n: "Waist", p: "waist", v: 30.7 }, { id: "chest", n: "Chest", p: "chest", v: 39.5 }, { id: "arms", n: "Arms", p: "arms", v: 14.2 },
  { id: "shoulders", n: "Shoulders", p: "shoulders", v: 47 }, { id: "thighs", n: "Thighs", p: "thighs", v: 22.4 }, { id: "calves", n: "Calves", p: "calves", v: 14.6 }];
const N4CONN = [["apple", "Apple Health"], ["fitbit", "Fitbit"], ["whoop", "WHOOP"], ["garmin", "Garmin"], ["oura", "Oura Ring"], ["polar", "Polar"], ["samsung", "Samsung Health"], ["amazfit", "Amazfit"]];
const N4NOTIF0 = { all: true, wo: true, woT: "6:30 AM", woD: "Mon to Sat", wi: true, wiT: "7:00 AM", rest: true, pb: true, wk: true, wkT: "Sunday, 8:00 PM" };

function n4c() {   // everything 14.8 keeps, with defaults filled in
  const c = (S.settings && S.settings.n4) || {};
  return {
    prof: Object.assign({ name: "Nit Paudel", user: "nit", goal: "V-taper by July 2027" }, c.prof || {}),
    dash: (c.dash || N4DASH0).filter(x => x !== "h-body"),
    mus: c.mus || ["lats", "sidedelts"], musAsked: !!c.musAsked,
    body: Object.assign({ h: 176, bd: "", sex: "", w0: 63.4, wg: 72, unit: "in" }, c.body || {}),
    meas: c.meas || N4MEAS0.map(x => Object.assign({}, x)),
    notif: Object.assign({}, N4NOTIF0, c.notif || {}),
    conn: c.conn || {},
    goal: c.goal || 6, split: c.split || 6, rest: c.rest || 2, wkStart: c.wkStart || "sun", fb: c.fb || [],
  };
}
function n4save(patch) { const c = n4c(); Object.assign(c, patch); addEvent("settings.upserted", { n4: c }); }
const n4n = v => Number(v).toLocaleString("en-US");
const N4BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
const N4X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const N4DOTS = '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5.5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="18.5" cy="12" r="1.9"/></svg>';
const N4CHV = '<span class="n4-chev"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span>';
const N4CHK = '<svg class="n4-chk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

// ---------- sample history, read once from the exercise log (N4XH) ----------
const N4XMUS = { "Back squat": { quads: 1, glutes: 1 }, "Leg press": { quads: 1, glutes: .5 }, "Romanian deadlift": { hams: 1, glutes: 1 }, "Lying leg curl": { hams: 1 },
  "Standing calf raise": { calves: 1 }, "Incline dumbbell press": { chest: 1, frontdelts: .5 }, "Flat bench press": { chest: 1, triceps: .5 },
  "Seated dumbbell shoulder press": { frontdelts: 1, triceps: .5 }, "Cable lateral raise": { sidedelts: 1 }, "Overhead cable triceps extension": { triceps: 1 },
  "Pull-ups": { lats: 1, biceps: .5 }, "Lat pulldown": { lats: 1, biceps: .5 }, "Chest-supported row": { upperback: 1, lats: .5, reardelts: .5 },
  "Face pull": { reardelts: 1, traps: .5 }, "Incline dumbbell curl": { biceps: 1, forearms: .5 }, "Preacher curl": { biceps: 1, forearms: .5 } };
let N4HIST = null;
function n4hist() {
  if (N4HIST) return N4HIST;
  const day = {}, mus7 = {}, mus26 = {}, best = {}, first = {}, nSess = {};
  const t7 = n4add(N4TODAY, -6), t26 = n4add(N4TODAY, -181);
  for (const name in N4XH) for (const [d, s] of N4XH[name]) {
    if (d > N4TODAY) continue;
    const sets = s.split(","), n = sets.length, kg = Math.max(...sets.map(x => +x.split("x")[0]));
    day[d] = (day[d] || 0) + n; nSess[name] = (nSess[name] || 0) + 1;
    if (!first[name]) first[name] = { d, kg, r: +sets[0].split("x")[1] };
    if (!best[name] || kg > best[name].kg) best[name] = { d, kg };
    const mm = N4XMUS[name] || {};
    for (const m in mm) { if (d >= t7) mus7[m] = (mus7[m] || 0) + n * mm[m]; if (d >= t26) mus26[m] = (mus26[m] || 0) + n * mm[m]; }
  }
  const days = Object.keys(day).sort();
  let streak = 0, w = n4mon0(N4TODAY);   // first day of this week
  if (!days.some(d => d >= w)) w = n4add(w, -7);
  while (days.some(d => d >= w && d <= n4add(w, 6))) { streak++; w = n4add(w, -7); }
  N4HIST = { day, days, mus7, mus26, best, first, nSess, streak, sets: days.reduce((a, d) => a + day[d], 0) };
  return N4HIST;
}

// ---------- the dashboard, in your order ----------
// 14.9.2 (Nit): the Training score card follows this week's real days, so on a day with no training yet it reads 0
function n4weekScore() { const d = n4thisWeek(N4TODAY).filter(x => x <= N4TODAY); return d.length ? d.reduce((a, x) => a + ((N4DAY[x] || {}).f || 0), 0) / d.length : 0; }
function n4scoreCard(h) {
  const f = n4weekScore();
  return h.replace(/<svg class="dsv[\s\S]*?<\/svg>/, n4dial(108, 21, f, "n4-k-score", true)).replace(/(<b class="n4-cc">)\d+(<i>)/, "$1" + Math.round(f * 100) + "$2");
}
let N4STOCK = {};
// 14.9: Sets and Exercises cards are drawn live, so the week follows "Week starts on" and a tap on a day shows that day
const N4DSEL = { sets: null, ex: null };
function n4dayBody(kind, still) {
  const days = n4thisWeek(N4TODAY), recs = days.map(d => N4DAY[d]), sel = N4DSEL[kind];
  const val = (r, d) => !r || d > N4TODAY ? 0 : kind === "sets" ? (r.s || 0) : (r.x || []).length;
  const vals = days.map((d, i) => val(recs[i], d)), mx = Math.max(1, ...vals) * 1.1, ti = days.indexOf(N4TODAY);
  let top;
  if (sel == null) top = '<span class="n4-cs">This week</span><b class="n4-big n4-cc">' + vals.reduce((a, b) => a + b, 0) + "</b>";
  else { const d = n4dt(days[sel]); top = '<span class="n4-cs">' + N4WD[d.getDay()].slice(0, 3) + " " + d.getDate() + " " + N4MON[d.getMonth()].slice(0, 3) + '</span><b class="n4-big n4-cc">' + (vals[sel] || "Rest") + "</b>"; }
  const cols = vals.map((v, i) => '<i data-a="n4dbar" data-c="' + kind + '" data-i="' + i + '" class="' + (sel != null && sel !== i ? "n4-dim" : "") + '">' + (v ? '<em style="height:' + Math.round(v / mx * 100) + '%"></em>' : "") + "</i>").join("");
  const lab = n4wl().split("").map((l, i) => '<span class="' + (i === sel ? "n4-sel" : i === ti && sel == null ? "n4-on" : "") + '">' + l + "</span>").join("");
  return top + '<div class="n4-wk n4-wkw' + (still ? " n4-still" : "") + '"><div class="n4-wp">' + cols + '</div><div class="n4-wx">' + lab + "</div></div>";
}
function n4dayCard(kind) {
  const t = kind === "sets" ? "Sets" : "Exercises", k = kind === "sets" ? "n4-k-sets" : "n4-k-ex";
  return '<div class="n4-card n4-mini ' + k + ' n4-dcard" data-a="n4dcard" data-c="' + kind + '"><b class="n4-ct">' + t + "</b>"
    + N4CHV.replace('<span class="n4-chev">', '<span class="n4-chev" data-a="n4go" data-k="n4' + kind + '">') + '<div class="n4-dcb">' + n4dayBody(kind) + "</div></div>";
}
function n4dayRedraw(kind) { $$('.n4-dcard[data-c="' + kind + '"] .n4-dcb').forEach(b => { b.innerHTML = n4dayBody(kind, true); }); }   // 14.9.1: bars rise on open, not on a tap
ACT.n4dbar = el => { const k = el.dataset.c, i = +el.dataset.i; N4DSEL[k] = N4DSEL[k] === i ? null : i; haptic(); n4dayRedraw(k); };
ACT.n4dcard = el => { const k = el.dataset.c; if (N4DSEL[k] != null) { N4DSEL[k] = null; haptic(); n4dayRedraw(k); return; } openPage({ kind: "n4" + k }); };

function n4layout(h) {
  const i = h.indexOf('<div class="n4-dg">'), j = h.indexOf("<!--end-->"); if (i < 0 || j < 0) return h;
  const inner = h.slice(i + 19, j), stock = {};
  inner.replace(/<!--c:([\w-]+)-->([\s\S]*?)<!--\/c-->/g, (_, id, html) => { stock[id] = html; return ""; });
  const c = n4c(); let out = "";
  N4STOCK = stock;
  c.dash.forEach(id => { const html = id === "sets" || id === "ex" ? n4dayCard(id) : id === "score" && stock.score ? n4scoreCard(stock.score) : stock[id] != null ? stock[id] : n4card(id, c);
    out += html.replace(/^(\s*<(?:a|div|h2)\b)/, '$1 data-cid="' + id + '"'); });
  return h.slice(0, i + 19) + out + h.slice(j);
}
function n4wkmini(vals, ti) {
  const mx = Math.max(1, ...vals) * 1.1;
  return '<div class="n4-wk"><div class="n4-wp">' + vals.map(v => "<i>" + (v ? '<em style="height:' + Math.round(v / mx * 100) + '%"></em>' : "") + "</i>").join("")
    + '</div><div class="n4-wx">' + "MTWTFSS".split("").map((l, k) => "<span" + (k === ti ? ' class="n4-on"' : "") + ">" + l + "</span>").join("") + "</div></div>";
}
function n4thisWeek(t) { const m0 = n4mon0(t || N4TODAY); return [...Array(7)].map((_, k) => n4add(m0, k)); }
function n4sleep(d) { if (d > N4TODAY) return 0; const gs = typeof n4ghDay === "function" && n4ghDay(d); if (gs && gs.sl) return gs.sl / 60; let a = (+d.replace(/-/g, "") * 7919) >>> 0; a = (a * 1664525 + 1013904223) >>> 0; return 6.1 + (a / 4294967296) * 2.1; }
function n4card(id, c) {
  const card = (k, act, title, sub, inner) => '<a class="n4-card n4-mini n4-ins ' + k + '" ' + act + '><b class="n4-ct">' + title + "</b>" + N4CHV + (sub ? '<span class="n4-cs">' + sub + "</span>" : "") + inner + "</a>";
  if (id === "h-ins") return '<a class="n4-sech n4-w2" data-a="n4go" data-k="n4insights">Insights &amp; analytics</a>';
  if (id === "h-body") return '<h2 class="n4-sech n4-nolink n4-w2">Body metrics</h2>';
  if (id.startsWith("m-")) {
    const k = id.slice(2), n = Math.round(n4hist().mus7[k] || 0);
    return card("n4-k-body", 'data-a="n4soon"', N4MUS[k] || k, "Last 7 days", '<img class="n4-bodyc" src="r4/c-' + k + '.webp" alt=""><b class="n4-big n4-cc n4-lo">' + n + "<small>sets</small></b>");
  }
  if (id.startsWith("b-")) {
    const m = c.meas.find(x => x.id === id.slice(2)); if (!m) return "";
    return card("n4-k-body", 'data-a="n4go" data-k="n4body"', esc(m.n), "Latest", '<img class="n4-bodyc" src="r4/c-' + (N4PART[m.p] ? m.p : "waist") + '.webp" alt=""><b class="n4-big n4-cc n4-lo">'
      + (m.v ? (+m.v).toFixed(1) : "--") + "<small>" + c.body.unit + "</small></b>");
  }
  const wk = n4thisWeek(), ti = wk.indexOf(N4TODAY);
  if (id === "steps") return card("n4-k-steps", 'data-a="n4go" data-k="n4score"', "Steps", "",
    '<b class="n4-big n4-cc n4-wkn">' + n4n((N4DAY[N4TODAY] || {}).st || 0) + "<small>today</small></b>" + n4wkmini(wk.map(d => (N4DAY[d] || {}).st || 0), ti));
  if (id === "sleep") { const v = n4sleep(N4TODAY), hh = Math.floor(v), mm = Math.round((v - hh) * 60);
    return card("n4-k-sleep", 'data-a="n4soon"', "Sleep", "", '<b class="n4-big n4-cc n4-wkn">' + hh + "<small>h</small> " + mm + "<small>m</small></b>" + n4wkmini(wk.map(n4sleep), ti)); }
  if (id === "records") {
    const H = n4hist(), names = Object.keys(H.best).filter(n => H.best[n].kg > 0).sort((a, b) => H.best[a].d < H.best[b].d ? 1 : -1), n = names[0];
    if (!n) return "";
    const b = H.best[n], p = b.d.split("-");
    return card("n4-k-rec", 'data-a="n4exd" data-x="' + esc(n) + '"', "Records", "Newest", '<span class="n4-recn">' + esc(n) + '</span><span class="n4-recd">' + +p[2] + " " + N4MON[+p[1] - 1].slice(0, 3)
      + '</span><b class="n4-big n4-cc n4-lo">' + b.kg + "<small>kg</small></b>");
  }
  return "";
}

// ---------- Profile sheet ----------
let N4PS = null;   // {el, y, mode}
function n4avatar(size) {
  const c = n4c(), av = S.settings.avatar, ini = (c.prof.name.trim().slice(0, 2) || "N").toUpperCase();   // "NI", as before
  return '<span class="n4-pav" style="width:' + size + "px;height:" + size + "px;font-size:" + Math.round(size * .4) + 'px">' + (av ? '<img src="' + av + '" alt="">' : esc(ini)) + "</span>";
}
function n4psBody() {
  const c = n4c(), H = n4hist(), wk = n4thisWeek(), since = H.days[0] || N4TODAY, sp = since.split("-");
  let h = '<div class="n4-psg"><i></i></div>'
    + '<div class="n4-pstop"><button class="n4-circ" data-a="n4psClose" aria-label="Close">' + N4X + '</button><b class="n4-psu">' + esc(c.prof.user) + '</b><button class="n4-circ" data-a="n4set" aria-label="Settings">' + N4DOTS + "</button></div>";
  // header, Instagram's order: picture on the left, name and the numbers beside it
  h += '<div class="n4-pshead"><button class="n4-psav" data-a="n4editProf" aria-label="Edit profile">' + n4avatar(88) + "</button>"
    + '<div class="n4-psr"><b class="n4-psn">' + esc(c.prof.name) + '</b><div class="n4-psst">'
    + "<div><b>" + n4n(H.days.length) + "</b><span>workouts</span></div><div><b>" + n4n(H.sets) + "</b><span>sets</span></div><div><b>" + H.streak + "</b><span>week streak</span></div></div></div></div>";
  h += '<p class="n4-psbio">Lifting since ' + N4MON[+sp[1] - 1] + " " + sp[0] + (c.prof.goal ? '<br><span class="n4-psgoal">Goal</span> ' + esc(c.prof.goal) : "") + "</p>";
  h += '<div class="n4-psbtn"><button data-a="n4editProf">Edit profile</button><button data-a="n4share">Share profile</button></div>';
  // Training year: every day of the last 26 weeks, one dot each (new orange; more sets, brighter)
  const end = n4add(n4mon0(N4TODAY), 6), start = n4add(end, -181);
  let dots = "", mon = "", trained = 0, run = 0, best = 0, lastM = -1, lastL = -9;
  for (let wI = 0; wI < 26; wI++) {
    const w0 = n4add(start, wI * 7), m = +w0.slice(5, 7) - 1; let any = false;
    const lab = m !== lastM && wI < 24 && wI - lastL >= 3; if (lab) lastL = wI; mon += "<span>" + (lab ? N4MON[m].slice(0, 3) : "") + "</span>"; lastM = m;
    for (let k = 0; k < 7; k++) {
      const d = n4add(w0, k), s = H.day[d] || 0, lv = d > N4TODAY ? "n4-fu" : s >= 20 ? "n4-l3" : s >= 12 ? "n4-l2" : s ? "n4-l1" : "";
      if (s && d <= N4TODAY) { trained++; any = true; }
      dots += '<i class="' + lv + (d === N4TODAY ? " n4-td" : "") + '" style="grid-column:' + (wI + 1) + ";grid-row:" + (k + 1) + '"></i>';
    }
    if (any) { run++; best = Math.max(best, run); } else if (w0 <= N4TODAY) run = 0;
  }
  h += '<div class="n4-pscard"><b class="n4-pst">Training year</b><span class="n4-pss">Last 26 weeks</span><div class="n4-tym">' + mon + '</div><div class="n4-ty n4-k-nav">' + dots + "</div>"
    + '<p class="n4-tyx">You trained <b>' + trained + " days</b>. Your longest run is <b>" + best + " weeks</b> in a row.</p></div>";
  return h + '<div style="height:calc(env(safe-area-inset-bottom) + 40px)"></div>';
}
function n4psOpen(full) {
  let root = $("#n4ps");
  if (!root) {
    root = document.createElement("div"); root.id = "n4ps";
    root.innerHTML = '<div class="n4-psscrim" data-a="n4psClose"></div><div class="n4 n4-pssheet"><div class="n4-psin"></div></div>';
    document.body.appendChild(root); n4psDrag(root);
  }
  const sh = $(".n4-pssheet", root), inn = $(".n4-psin", sh);
  inn.innerHTML = n4psBody(); inn.scrollTop = 0;
  root.classList.add("on"); sh.style.transition = ""; n4psSet(full ? "full" : "mid");
  haptic(); ringAnim(inn);
}
function n4psSet(mode) {
  const root = $("#n4ps"); if (!root) return; const sh = $(".n4-pssheet", root);
  N4PS = mode; sh.classList.toggle("n4-full", mode === "full");
  sh.style.transform = mode === "full" ? "translateY(0)" : "translateY(var(--psmid))";
}
function n4psClose() {
  const root = $("#n4ps"); if (!root) return; const sh = $(".n4-pssheet", root);
  sh.style.transition = ""; sh.style.transform = "translateY(110%)"; root.classList.remove("on"); N4PS = null;
}
// drag the sheet by its top part: up to full, down to the middle or away. Content pulled down at its top drags too.
function n4psDrag(root) {
  const sh = $(".n4-pssheet", root); let y0 = null, base = 0, dy = 0, fromTop = false, t0 = 0;
  const mid = () => window.innerHeight * .2;
  sh.addEventListener("touchstart", e => {
    const inn = $(".n4-psin", sh); fromTop = !!e.target.closest(".n4-psg,.n4-pstop");
    if (!fromTop && (inn.scrollTop > 0 || e.target.closest("input,textarea"))) { y0 = null; return; }
    y0 = e.touches[0].clientY; dy = 0; t0 = Date.now(); base = N4PS === "full" ? 0 : mid();
  }, { passive: true });
  sh.addEventListener("touchmove", e => {
    if (y0 == null) return; dy = e.touches[0].clientY - y0;
    const inn = $(".n4-psin", sh);
    if (!fromTop && (dy < 0 && N4PS === "full")) { y0 = null; return; }      // let the content scroll up
    if (!fromTop && dy < 0 && N4PS === "mid") { inn.style.overflow = "hidden"; }
    const y = Math.max(0, base + dy); sh.style.transition = "none"; sh.style.transform = "translateY(" + (y < 0 ? y / 3 : y) + "px)";
    if (e.cancelable) e.preventDefault();
  }, { passive: false });
  sh.addEventListener("touchend", () => {
    if (y0 == null) return; y0 = null; const inn = $(".n4-psin", sh); inn.style.overflow = "";
    sh.style.transition = ""; const v = dy / Math.max(1, Date.now() - t0), y = base + dy;
    if (y > mid() + 120 || v > .9) n4psClose();
    else if (y < mid() * .5 || v < -.5) n4psSet("full");
    else n4psSet("mid");
  });
}
ACT.n4acct = () => n4psOpen(false);
ACT.n4psClose = () => n4psClose();
let N4PSRET = false;   // back from Settings opens the profile again
ACT.n4set = () => { const fromPs = !!N4PS; n4psClose(); N4PSRET = fromPs; openPage({ kind: "n4set" }); };
ACT.n4share = () => {
  const c = n4c(), H = n4hist(), t = c.prof.name + " on NitFit: " + n4n(H.days.length) + " workouts, " + n4n(H.sets) + " sets, " + H.streak + " week streak.";
  if (navigator.share) navigator.share({ title: c.prof.name, text: t }).catch(() => {});
  else if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast("Copied to share"), () => toast(t));
};
ACT.n4editProf = () => {
  const c = n4c().prof;
  n4openSheet("Edit profile", "", '<div class="n4-ed"><button class="n4-edav" data-a="pickAvatar">' + n4avatar(72) + "<span>Change photo</span></button>"
    + '<label>Name<input id="n4pfN" value="' + esc(c.name) + '" autocomplete="name"></label><label>Username<input id="n4pfU" value="' + esc(c.user) + '" autocapitalize="none"></label>'
    + '<label>Goal<input id="n4pfG" value="' + esc(c.goal) + '" placeholder="What you are training for"></label><button class="n4-edsave" data-a="n4profSave">Save</button></div>');
};
ACT.n4profSave = () => {
  const n = $("#n4pfN").value.trim(), u = $("#n4pfU").value.trim().replace(/^@/, "").replace(/\s+/g, ""), g = $("#n4pfG").value.trim();
  if (!n) return toast("Add your name");
  n4save({ prof: { name: n, user: u || "you", goal: g } }); haptic(); closeSheet(); render(); if (N4PS) n4psOpen(N4PS === "full");
};
// a new photo also shows on the profile and the Dashboard
(function () { const b = ACT.pageBack; ACT.pageBack = el => { b(el); if (!PAGE && N4PSRET) { N4PSRET = false; n4psOpen(false); } }; })();

// ---------- pages ----------
const N4V = {};
function n4openSheet(t, sub, html, opts) { openSheet(t, sub, '<div class="n4 n4-shc">' + html + "</div>", opts); }
function n4pg(k, title, body, right) {
  return '<div class="n4 n4-spg" data-n4="' + k + '"><div class="n4-nav"><a class="n4-circ" data-a="pageBack" aria-label="Back">' + N4BACK + "</a><h1>" + title + "</h1>" + (right || '<span class="n4-sp"></span>') + "</div>" + body + '<div style="height:50px"></div></div>';
}
const n4row = (t, val, act, opt) => { opt = opt || {};
  return "<" + (act ? 'button data-a="' + act + '"' + (opt.attr || "") : "div") + ' class="n4-sr' + (opt.blue ? " n4-blue" : "") + '"><span class="n4-st">' + t + (opt.sub ? "<small>" + opt.sub + "</small>" : "") + "</span>"
    + (val != null && val !== "" ? '<em class="' + (opt.valBlue ? "n4-vb" : "") + '">' + val + "</em>" : "") + (opt.right || (act && !opt.blue ? N4RCH : "")) + "</" + (act ? "button" : "div") + ">"; };
const n4grp = (rows, head, foot) => (head ? '<p class="n4-sgh">' + head + "</p>" : "") + '<div class="n4-sgp">' + rows + "</div>" + (foot ? '<p class="n4-sgf">' + foot + "</p>" : "");
const n4tog = (on, act, k) => '<button class="n4-tg' + (on ? " n4-on" : "") + '" data-a="' + act + '" data-k="' + k + '" aria-label="Switch"></button>';

N4V.n4set = () => {
  const c = n4c(), n = c.notif, st = typeof syncStatus === "function" ? syncStatus() : { t: "" };
  let b = n4grp(n4row("Notifications", n.all ? "On" : "Off", "n4go", { attr: ' data-k="n4notif"', valBlue: true }) + n4row("Customize Dashboard", "", "n4go", { attr: ' data-k="n4cust"' }));
  b += n4grp(n4row("Body details", c.body.h + " cm", "n4go", { attr: ' data-k="n4body"' }) + n4row("Muscles", c.mus.map(k => N4MUS[k]).slice(0, 2).join(", ") + (c.mus.length > 2 ? " +" + (c.mus.length - 2) : ""), "n4go", { attr: ' data-k="n4mus"' })
    + n4row("Weekly goal", c.goal + " workouts", "n4go", { attr: ' data-k="n4goal"' }) + n4row("Training split", c.split + " days", "n4go", { attr: ' data-k="n4split"' }) + n4row("Rest timer", c.rest + " min", "n4go", { attr: ' data-k="n4rest"' }));
  b += n4grp(n4row("Workout logging", "", "n4go", { attr: ' data-k="n4wlog"' }) + n4row("Units", "kg and " + (c.body.unit === "cm" ? "cm" : "inches"), "n4units") + n4row("Week starts on", c.wkStart === "mon" ? "Monday" : "Sunday", "n4wkst"));
  const nc = N4CONN.filter(x => c.conn[x[0]]).length;
  // 14.9 (Nit): only WHOOP and Apple Health here, the rest one tap deeper
  c.conn.fitbit = typeof n4gh === "function" && !!n4gh().on;
  const top2 = N4CONN.filter(x => x[0] === "whoop" || x[0] === "apple"), more = N4CONN.filter(x => !top2.includes(x) && c.conn[x[0]]).length;
  b += n4grp(top2.map(x => n4row(x[1], c.conn[x[0]] ? "Connected" : "", "n4conn", { attr: ' data-k="' + x[0] + '"', right: c.conn[x[0]] ? N4RCH : '<span class="n4-cbtn">Connect</span>' })).join("")
    + n4row("More apps to connect", more ? more + " connected" : "", "n4go", { attr: ' data-k="n4conns"' }), "Connections", "Tap Connect and NitFit starts reading your steps, sleep and heart rate.");
  b += n4grp(n4row("Back up my data", "", "backup", { blue: true, sub: esc(st.t || "") }) + n4row("Save a backup file", "", "exportFile", { blue: true }) + n4row("Load a backup file", "", "importFile", { blue: true })
    + n4row("Delete account", "", "n4del", { blue: true }), "Your data");
  b += n4grp(n4row("Send feedback", "", "n4go", { blue: true, attr: ' data-k="n4fb"' }));
  b += n4foot();
  return n4pg("n4set", "Settings", b);
};
ACT.n4set2 = ACT.n4set;
// 14.9: footer, a copyright line, who built it, and Nit's links (LinkedIn, X, Instagram)
const N4SOC = [
  ["linkedin", "LinkedIn", "https://linkedin.com/in/nitpaudel", '<rect width="24" height="24" rx="5" fill="#0A66C2"/><path fill="#fff" d="M6.2 9.4h2.6V18H6.2zM7.5 5.3a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zM10.4 9.4h2.5v1.2h.04c.35-.66 1.2-1.36 2.47-1.36 2.64 0 3.13 1.74 3.13 4V18h-2.6v-4.2c0-1 0-2.28-1.39-2.28-1.39 0-1.6 1.09-1.6 2.2V18h-2.6z"/>'],
  ["x", "X", "https://x.com/nitpaudel", '<rect width="24" height="24" rx="5" fill="#000"/><path fill="#fff" d="M15.9 5.5h2.2l-4.8 5.5 5.6 7.5h-4.4l-3.5-4.5-4 4.5H4.8l5.1-5.9L4.5 5.5h4.5l3.1 4.1zm-.8 11.7h1.2L8.9 6.7H7.6z"/>'],
  ["instagram", "Instagram", "https://instagram.com/nitpaudel", '<defs><radialGradient id="n4ig" cx="30%" cy="107%" r="150%"><stop offset="0" stop-color="#fdf497"/><stop offset=".05" stop-color="#fdf497"/><stop offset=".45" stop-color="#fd5949"/><stop offset=".6" stop-color="#d6249f"/><stop offset=".9" stop-color="#285AEB"/></radialGradient></defs><rect width="24" height="24" rx="6" fill="url(#n4ig)"/><rect x="5.2" y="5.2" width="13.6" height="13.6" rx="4.2" fill="none" stroke="#fff" stroke-width="1.7"/><circle cx="12" cy="12" r="3.3" fill="none" stroke="#fff" stroke-width="1.7"/><circle cx="16.2" cy="7.8" r="1" fill="#fff"/>']];
function n4foot() {
  return '<div class="n4-foot"><div class="n4-soc">' + N4SOC.map(x => '<button data-a="n4link" data-u="' + x[2] + '" aria-label="' + x[1] + '"><svg viewBox="0 0 24 24">' + x[3] + "</svg></button>").join("")
    + '</div><p>Built by Nit Paudel</p><p class="n4-copy">© ' + new Date().getFullYear() + " NitFit. All rights reserved.</p></div>";
}
ACT.n4link = el => { haptic(); window.open(el.dataset.u, "_blank", "noopener"); };
ACT.n4wkst = () => {
  const cur = n4c().wkStart;
  n4openSheet("Week starts on", "", '<div class="n4-pk1">' + [["sun", "Sunday"], ["mon", "Monday"]].map(x => '<button class="n4-sr" data-a="n4wkset" data-v="' + x[0] + '"><span class="n4-st">' + x[1] + "</span>" + (cur === x[0] ? N4CHK : "") + "</button>").join("")
    + '</div><p class="hint" style="margin-top:12px">Every week on your Dashboard, graphs and calendars starts on this day.</p>');
};
ACT.n4wkset = el => { n4save({ wkStart: el.dataset.v }); N4HIST = null; haptic(); closeSheet(); renderPage(true); };

// 14.9: Send feedback, a real page. What you write is kept in NitFit (it goes into your backups too), and you can share it.
N4V.n4fb = () => {
  const c = n4c(), kinds = ["A problem", "An idea", "How it looks"], k = (PAGE && PAGE.fbk) || kinds[0];
  let h = '<p class="n4-sgh">What is it about?</p><div class="n4-fbk">' + kinds.map(x => '<button class="' + (x === k ? "n4-on" : "") + '" data-a="n4fbk" data-v="' + x + '">' + x + "</button>").join("") + "</div>";
  h += '<p class="n4-sgh">Tell me more</p><div class="n4-sgp n4-fbbox"><textarea id="n4fbt" rows="6" placeholder="What happened, or what would make NitFit better?">' + esc((PAGE && PAGE.fbt) || "") + "</textarea></div>";
  h += '<p class="n4-sgf">Tap Send, then pick where it goes, like Messages or Mail. A copy stays here under Sent before.</p>';
  h += '<div class="n4-fbgo"><button class="n4-edsave" data-a="n4fbsend">Send feedback</button></div>';
  if (c.fb.length) h += n4grp(c.fb.slice().reverse().slice(0, 10).map(f => '<div class="n4-sr n4-fbr"><span class="n4-st">' + esc(f.t) + "<small>" + esc(f.k) + ", " + esc(f.d) + "</small></span></div>").join(""), "Sent before");
  return n4pg("n4fb", "Send feedback", h);
};
ACT.n4fbk = el => { if (PAGE) { PAGE.fbk = el.dataset.v; const t = $("#n4fbt"); PAGE.fbt = t ? t.value : ""; } haptic(); renderPage(true); };
ACT.n4fbsend = () => {
  const t = ($("#n4fbt").value || "").trim(); if (!t) return toast("Write a few words first");
  const k = (PAGE && PAGE.fbk) || "A problem", d = new Date(), when = d.getDate() + " " + N4MON[d.getMonth()].slice(0, 3) + ", " + d.toTimeString().slice(0, 5);
  const c = n4c(); c.fb.push({ k, t, d: when, v: APP_VERSION }); n4save({ fb: c.fb }); haptic();
  const msg = "NitFit feedback (" + k + ")\n\n" + t + "\n\nSent from NitFit";
  if (PAGE) PAGE.fbt = "";
  if (navigator.share) navigator.share({ title: "NitFit feedback", text: msg }).catch(() => {}).then(() => { toast("Feedback saved"); renderPage(true); });
  else { toast("Feedback saved"); renderPage(true); }
};
ACT.n4units = () => {
  const u = n4c().body.unit;
  n4openSheet("Units", "", '<div class="n4-pk1">' + [["in", "Inches"], ["cm", "Centimetres"]].map(x => '<button class="n4-sr" data-a="n4unit" data-v="' + x[0] + '"><span class="n4-st">Body measurements in ' + x[1].toLowerCase() + "</span>" + (u === x[0] ? N4CHK : "") + "</button>").join("")
    + '</div><p class="hint" style="margin-top:12px">Weight is always kilograms. Weights move in 2.5 kg steps.</p>');
};
ACT.n4unit = el => { const c = n4c(), to = el.dataset.v; if (c.body.unit === to) return closeSheet();
  const f = to === "cm" ? 2.54 : 1 / 2.54; n4save({ body: Object.assign(c.body, { unit: to }), meas: c.meas.map(m => Object.assign(m, { v: m.v ? Math.round(m.v * f * 10) / 10 : m.v })) }); haptic(); closeSheet(); renderPage(true); };

// Notifications
N4V.n4notif = () => {
  const n = n4c().notif, t = (k, l) => n4row(l, "", null, { right: n4tog(n[k], "n4nt", k) });
  let b = n4grp(t("all", "Allow notifications"));
  if (n.all) {
    b += n4grp(t("wo", "Workout reminder") + (n.wo ? n4row("Time", n.woT, "n4ntime", { attr: ' data-k="woT"' }) + n4row("Days", n.woD, "n4ndays") : ""), "Training", "A nudge on training days if you haven't started a workout by then.");
    b += n4grp(t("wi", "Morning weigh-in") + (n.wi ? n4row("Time", n.wiT, "n4ntime", { attr: ' data-k="wiT"' }) : ""), "Body");
    b += n4grp(t("rest", "Rest timer done") + t("pb", "New personal best"), "During a workout");
    b += n4grp(t("wk", "Weekly recap") + (n.wk ? n4row("Sent on", n.wkT, null) : ""), "Recaps", "The weekly recap sums up your sets, workouts and weigh-ins.");
  }
  return n4pg("n4notif", "Notifications", b);
};
ACT.n4nt = el => { const c = n4c(); c.notif[el.dataset.k] = !c.notif[el.dataset.k]; n4save({ notif: c.notif }); haptic(); renderPage(true); };
ACT.n4ntime = el => {
  const k = el.dataset.k, cur = n4c().notif[k], opts = k === "wiT" ? ["6:00 AM", "6:30 AM", "7:00 AM", "7:30 AM", "8:00 AM"] : ["5:30 AM", "6:00 AM", "6:30 AM", "7:00 AM", "5:00 PM", "6:00 PM"];
  n4openSheet("Time", "", '<div class="n4-pk1">' + opts.map(o => '<button class="n4-sr" data-a="n4ntset" data-k="' + k + '" data-v="' + o + '"><span class="n4-st">' + o + "</span>" + (o === cur ? N4CHK : "") + "</button>").join("") + "</div>");
};
ACT.n4ntset = el => { const c = n4c(); c.notif[el.dataset.k] = el.dataset.v; n4save({ notif: c.notif }); haptic(); closeSheet(); renderPage(true); };
ACT.n4ndays = () => {
  const cur = n4c().notif.woD;
  n4openSheet("Days", "", '<div class="n4-pk1">' + ["Every day", "Mon to Sat", "Mon to Fri", "Training days only"].map(o => '<button class="n4-sr" data-a="n4ntset" data-k="woD" data-v="' + o + '"><span class="n4-st">' + o + "</span>" + (o === cur ? N4CHK : "") + "</button>").join("") + "</div>");
};

// Connections: one tap to connect (the real link to each service comes later)
ACT.n4conn = el => {
  const k = el.dataset.k, name = (N4CONN.find(x => x[0] === k) || [k, k])[1], c = n4c();
  if (k === "fitbit") return openPage({ kind: "n4fit" });   // 14.10: real Fitbit Air sync
  if (!c.conn[k]) { c.conn[k] = true; n4save({ conn: c.conn }); haptic(); toast(name + " connected"); renderPage(true); return; }
  n4openSheet(name, "", '<div class="n4-pk1"><div class="n4-sr"><span class="n4-st">Status</span><em>Connected</em></div><div class="n4-sr"><span class="n4-st">Reads</span><em>Steps, sleep, heart rate</em></div></div>'
    + '<button class="big soft" style="margin-top:14px" data-a="n4disc" data-k="' + k + '">Disconnect</button>');
};
ACT.n4disc = el => { const c = n4c(); delete c.conn[el.dataset.k]; n4save({ conn: c.conn }); haptic(); closeSheet(); renderPage(true); };
N4V.n4conns = () => { const c = n4c(); c.conn.fitbit = typeof n4gh === "function" && !!n4gh().on;
  return n4pg("n4conns", "More apps to connect", n4grp(N4CONN.filter(x => x[0] !== "whoop" && x[0] !== "apple").map(x => n4row(x[1], c.conn[x[0]] ? "Connected" : "", "n4conn", { attr: ' data-k="' + x[0] + '"', right: c.conn[x[0]] ? N4RCH : '<span class="n4-cbtn">Connect</span>' })).join(""), "", "NitFit only reads. It never writes to these apps.")); };

// Delete account: switched off while NitFit is in testing, so nothing real can be lost by one tap
ACT.n4del = () => n4openSheet("Delete account", "", '<p class="hint">This would remove every workout, weigh-in and setting from this iPhone and from your backup. It can\'t be undone.</p>'
  + '<p class="hint" style="margin-top:10px">While NitFit is being tested, delete is switched off so your data stays safe.</p><button class="big soft" style="margin-top:14px" data-a="closeSheet">OK</button>');

// simple choice pages
function n4choice(k, title, key, list, unit, foot) {
  const cur = n4c()[key];
  return n4pg(k, title, n4grp(list.map(v => '<button class="n4-sr" data-a="n4pickv" data-key="' + key + '" data-v="' + v + '"><span class="n4-st">' + v + " " + unit + "</span>" + (v === cur ? N4CHK : "") + "</button>").join(""), "", foot));
}
N4V.n4goal = () => n4choice("n4goal", "Weekly goal", "goal", [3, 4, 5, 6, 7], "workouts", "Your Training score counts this many workouts as a full week.");
N4V.n4split = () => n4choice("n4split", "Training split", "split", [3, 4, 5, 6], "days a week", "Push, pull and legs, repeated over your training days.");
N4V.n4rest = () => n4choice("n4rest", "Rest timer", "rest", [1, 1.5, 2, 2.5, 3], "min", "Starts by itself when you finish a set.");
ACT.n4pickv = el => { n4save({ [el.dataset.key]: +el.dataset.v }); haptic(); renderPage(true); };

// Muscles you track (each one is a card you can put on the Dashboard)
N4V.n4mus = () => { const c = n4c();
  return n4pg("n4mus", "Muscles you track", n4grp(Object.keys(N4MUS).map(k => '<button class="n4-sr n4-thr" data-a="n4mtog" data-k="' + k + '"><img src="r4/c-' + k + '.webp" alt=""><span class="n4-st">' + N4MUS[k] + "</span>" + (c.mus.includes(k) ? N4CHK : "") + "</button>").join(""), "",
    "Each muscle you track gets a card on your Dashboard with its sets for the last 7 days.")); };
function n4mtoggle(k) {
  const c = n4c(), on = c.mus.includes(k), id = "m-" + k;
  c.mus = on ? c.mus.filter(x => x !== k) : c.mus.concat(k);
  if (on) c.dash = c.dash.filter(x => x !== id);
  else if (!c.dash.includes(id)) { const j = c.dash.lastIndexOf(c.dash.filter(x => x.startsWith("m-")).pop()); c.dash.splice(j >= 0 ? j + 1 : c.dash.length, 0, id); }
  n4save({ mus: c.mus, dash: c.dash });
}
ACT.n4mtog = el => { n4mtoggle(el.dataset.k); haptic(); renderPage(true); };

// Body details
N4V.n4body = () => {
  const c = n4c(), b = c.body, u = b.unit;
  let h = n4grp(n4row("Height", b.h ? b.h + " cm" : "Add", "n4bset", { attr: ' data-k="h"' }) + n4row("Birthday", b.bd || "Add", "n4bset", { attr: ' data-k="bd"' }) + n4row("Sex", b.sex || "Add", "n4bset", { attr: ' data-k="sex"' }));
  h += n4grp(n4row("Starting weight", b.w0 ? b.w0 + " kg" : "Add", "n4bset", { attr: ' data-k="w0"' }) + n4row("Goal weight", b.wg ? b.wg + " kg" : "Add", "n4bset", { attr: ' data-k="wg"' }), "Weight", "Your latest weight comes from your morning weigh-in.");
  h += n4grp(c.meas.map(m => n4row(esc(m.n), m.v ? (+m.v).toFixed(1) + " " + u : "Add", "n4mset", { attr: ' data-id="' + m.id + '"' })).join("") + n4row("Add a measurement", "", "n4madd", { blue: true }), "Measurements",
    "These stay on your iPhone. Each one can be a card on your Dashboard.");
  return n4pg("n4body", "Body details", h);
};
ACT.n4bset = el => {
  const k = el.dataset.k, b = n4c().body, L = { h: ["Height", "cm"], w0: ["Starting weight", "kg"], wg: ["Goal weight", "kg"] };
  if (k === "sex") return n4openSheet("Sex", "", '<div class="n4-pk1">' + ["Male", "Female", "Prefer not to say"].map(o => '<button class="n4-sr" data-a="n4bpick" data-k="sex" data-v="' + o + '"><span class="n4-st">' + o + "</span>" + (b.sex === o ? N4CHK : "") + "</button>").join("") + "</div>");
  if (k === "bd") return n4openSheet("Birthday", "", '<div class="n4-ed"><label>Birthday<input id="n4bv" type="date" value="' + esc(b.bdIso || "") + '"></label><button class="n4-edsave" data-a="n4bsave" data-k="bd">Save</button></div>');
  n4openSheet(L[k][0], "", '<div class="n4-ed"><label>' + L[k][0] + " (" + L[k][1] + ')<input id="n4bv" inputmode="decimal" value="' + (b[k] || "") + '"></label><button class="n4-edsave" data-a="n4bsave" data-k="' + k + '">Save</button></div>');
  setTimeout(() => { const i = $("#n4bv"); if (i) i.focus(); }, 350);
};
ACT.n4bpick = el => { const c = n4c(); c.body[el.dataset.k] = el.dataset.v; n4save({ body: c.body }); haptic(); closeSheet(); renderPage(true); };
ACT.n4bsave = el => {
  const k = el.dataset.k, v = $("#n4bv").value.trim(), c = n4c();
  if (k === "bd") { if (!v) return closeSheet(); const p = v.split("-"); c.body.bdIso = v; c.body.bd = +p[2] + " " + N4MON[+p[1] - 1].slice(0, 3) + " " + p[0]; }
  else { const x = parseFloat(v.replace(",", ".")); if (!(x > 0)) return toast("Type a number"); c.body[k] = Math.round(x * 10) / 10; }
  n4save({ body: c.body }); haptic(); closeSheet(); renderPage(true);
};
ACT.n4mset = el => {
  const c = n4c(), m = c.meas.find(x => x.id === el.dataset.id); if (!m) return;
  n4openSheet(m.n, "", '<div class="n4-ed"><label>' + esc(m.n) + " (" + c.body.unit + ')<input id="n4mv" inputmode="decimal" value="' + (m.v || "") + '"></label><button class="n4-edsave" data-a="n4msave" data-id="' + m.id + '">Save</button>'
    + '<button class="n4-edrm" data-a="n4mrm" data-id="' + m.id + '">Remove ' + esc(m.n) + "</button></div>");
  setTimeout(() => { const i = $("#n4mv"); if (i) i.focus(); }, 350);
};
ACT.n4msave = el => { const c = n4c(), m = c.meas.find(x => x.id === el.dataset.id), x = parseFloat($("#n4mv").value.replace(",", ".")); if (!m) return; if (!(x > 0)) return toast("Type a number");
  m.v = Math.round(x * 10) / 10; n4save({ meas: c.meas }); haptic(); closeSheet(); renderPage(true); };
ACT.n4mrm = el => { const c = n4c(), id = el.dataset.id; n4save({ meas: c.meas.filter(x => x.id !== id), dash: c.dash.filter(x => x !== "b-" + id) }); haptic(); closeSheet(); renderPage(true); };
ACT.n4madd = () => {
  n4openSheet("Add a measurement", "", '<div class="n4-ed"><label>Name<input id="n4mn" placeholder="For example Hips, Forearm, Neck"></label><p class="n4-edh">Body part for its picture</p><div class="n4-parts">'
    + Object.keys(N4PART).map((p, i) => '<button class="n4-part' + (i ? "" : " n4-on") + '" data-a="n4mpart" data-p="' + p + '"><img src="r4/c-' + p + '.webp" alt=""><span>' + N4PART[p] + "</span></button>").join("")
    + '</div><button class="n4-edsave" data-a="n4maddsave">Add</button></div>');
};
ACT.n4mpart = el => { $$("#sheet .n4-part").forEach(b => b.classList.toggle("n4-on", b === el)); const n = $("#n4mn"); if (n && !n.value) n.placeholder = N4PART[el.dataset.p]; };
ACT.n4maddsave = () => {
  const on = $("#sheet .n4-part.n4-on"), p = on ? on.dataset.p : "waist", n = $("#n4mn").value.trim() || N4PART[p], c = n4c();
  c.meas.push({ id: "x" + Date.now().toString(36), n, p, v: 0 }); n4save({ meas: c.meas }); haptic(); closeSheet(); renderPage(true); toast(n + " added");
};

// ---------- Customize Dashboard: nothing fixed, drag to move, minus to remove, plus to add ----------
function n4catalog(c) {
  const L = {
    score: ["Training score", "n4-k-score", "ring"], sets: ["Sets", "n4-k-sets", "bars"], ex: ["Exercises", "n4-k-ex", "bars"], weigh: ["Morning weigh-in", "n4-k-weigh", "dot"],
    work: ["Workouts", "n4-k-work", "bars"], weighin: ["Weigh-in", "n4-k-weigh", "cal"], scale: ["Scale weight", "n4-k-scale", "line"],
    steps: ["Steps", "n4-k-steps", "bars"], sleep: ["Sleep", "n4-k-sleep", "moon"], records: ["Records", "n4-k-rec", "cup"],
    "h-ins": ["Insights & analytics", "n4-k-quiet", "title"], "h-body": ["Body metrics", "n4-k-quiet", "title"] };
  Object.keys(N4MUS).forEach(k => { L["m-" + k] = [N4MUS[k], "n4-k-body", "img:" + k, "Sets for one muscle"]; });
  c.meas.forEach(m => { L["b-" + m.id] = [m.n, "n4-k-body", "img:" + (N4PART[m.p] ? m.p : "waist"), "Body measurement"]; });
  return L;
}
const N4WIDE = { score: 1, weigh: 1, scale: 1, "h-ins": 1, "h-body": 1 };
function n4glyph(g) {
  if (g.startsWith("img:")) return '<img src="r4/c-' + g.slice(4) + '.webp" alt="">';
  const s = { ring: '<circle cx="12" cy="12" r="7" fill="none" stroke="var(--c)" stroke-width="3"/>', bars: '<path d="M6 18v-6M10 18V8M14 18v-8M18 18V6" stroke="var(--c)" stroke-width="2.4" stroke-linecap="round"/>',
    dot: '<circle cx="12" cy="12" r="4.5" fill="var(--c)"/>', cal: '<g fill="var(--c)"><circle cx="7" cy="9" r="1.8"/><circle cx="12" cy="9" r="1.8"/><circle cx="17" cy="9" r="1.8"/><circle cx="7" cy="15" r="1.8"/><circle cx="12" cy="15" r="1.8" opacity=".4"/><circle cx="17" cy="15" r="1.8"/></g>',
    line: '<path d="M4 15l5-4 4 3 7-6" fill="none" stroke="var(--c)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>', moon: '<path d="M16 15.5A6.5 6.5 0 0 1 9.5 6a6.5 6.5 0 1 0 6.5 9.5z" fill="var(--c)"/>',
    cup: '<path d="M8 5h8v4a4 4 0 0 1-8 0zM12 13v4M9 19h6M8 7H5a3 3 0 0 0 3 3M16 7h3a3 3 0 0 1-3 3" fill="none" stroke="var(--c)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    title: '<path d="M6 9h12M6 13h8" stroke="var(--l2)" stroke-width="2.2" stroke-linecap="round"/>' }[g] || "";
  return '<svg viewBox="0 0 24 24">' + s + "</svg>";
}
N4V.n4cust = () => {
  const c = n4c(), L = n4catalog(c), on = c.dash.filter(id => L[id]);
  const prev = '<div class="n4-cpv">' + on.map(id => '<i class="' + L[id][1] + (N4WIDE[id] ? " n4-pw" : "") + (L[id][2] === "title" ? " n4-pt" : "") + '"><span>' + n4glyph(L[id][2]) + "</span>" + esc(L[id][0]) + "</i>").join("") + "</div>";
  let h = '<div class="n4-cpvw">' + prev + '</div><p class="n4-sgf">Hold the lines on the right and drag to move a card. Nothing is fixed.</p>';
  h += '<p class="n4-sgh">On your Dashboard</p><div class="n4-sgp n4-cl" id="n4cl">' + on.map(id => '<div class="n4-cr ' + L[id][1] + '" data-id="' + id + '"><button class="n4-crm" data-a="n4crm" data-id="' + id + '" aria-label="Remove"></button><span class="n4-cic">' + n4glyph(L[id][2]) + '</span><span class="n4-st">' + esc(L[id][0]) + (L[id][3] ? "<small>" + L[id][3] + "</small>" : "") + '</span><span class="n4-chd" aria-label="Move"><i></i><i></i><i></i></span></div>').join("") + "</div>";
  const groups = [["Activity", ["score", "sets", "ex", "weigh", "work", "weighin", "scale", "steps", "sleep", "records"]], ["Muscles", Object.keys(N4MUS).map(k => "m-" + k)],
    ["Body measurements", c.meas.map(m => "b-" + m.id)], ["Section titles", ["h-ins"]]];
  groups.forEach(([g, ids]) => {
    const rest = ids.filter(id => L[id] && !c.dash.includes(id)); if (!rest.length && g !== "Body measurements") return;
    h += '<p class="n4-sgh">' + g + '</p><div class="n4-sgp">' + rest.map(id => '<button class="n4-cr ' + L[id][1] + '" data-a="n4cadd" data-id="' + id + '"><span class="n4-cp"></span><span class="n4-cic">' + n4glyph(L[id][2]) + '</span><span class="n4-st">' + esc(L[id][0]) + "</span></button>").join("")
      + (g === "Body measurements" ? '<button class="n4-sr n4-blue" data-a="n4madd"><span class="n4-st">Add a measurement</span></button>' : "") + "</div>";
  });
  h += n4grp(n4row("Reset to the standard layout", "", "n4creset", { blue: true }));
  return n4pg("n4cust", "Customize Dashboard", h, '<a class="n4-done" data-a="pageBack">Done</a>');
};
ACT.n4crm = el => { const c = n4c(), id = el.dataset.id, row = el.closest(".n4-cr");
  const go = () => { n4save({ dash: c.dash.filter(x => x !== id) }); renderPage(true); };
  haptic(); if (row) { row.classList.add("n4-out"); setTimeout(go, 220); } else go(); };
ACT.n4cadd = el => { const c = n4c(), id = el.dataset.id; if (!c.dash.includes(id)) c.dash.push(id);
  if (id.startsWith("m-") && !c.mus.includes(id.slice(2))) c.mus.push(id.slice(2)); n4save({ dash: c.dash, mus: c.mus }); haptic(); renderPage(true); };
ACT.n4creset = () => { n4save({ dash: N4DASH0.slice(), mus: ["lats", "sidedelts"] }); haptic(); renderPage(true); toast("Back to the standard layout"); };
// drag by the handle (touch and mouse)
(function n4cdrag() {
  let row = null, list = null, y0 = 0, ph = null, rows = [], H = 0, top0 = 0;
  const down = e => {
    const hd = e.target.closest && e.target.closest(".n4-chd"); if (!hd) return;
    row = hd.closest(".n4-cr"); list = row.parentElement; e.preventDefault();
    const y = (e.touches ? e.touches[0] : e).clientY, r = row.getBoundingClientRect(); y0 = y; H = r.height; top0 = r.top;
    ph = document.createElement("div"); ph.className = "n4-cph"; ph.style.height = H + "px"; list.insertBefore(ph, row);
    row.classList.add("n4-lift"); row.style.width = r.width + "px"; row.style.top = r.top + "px"; row.style.left = r.left + "px";
    document.body.appendChild(row); row.style.position = "fixed"; haptic();
  };
  const move = e => {
    if (!row) return; if (e.cancelable) e.preventDefault();
    const y = (e.touches ? e.touches[0] : e).clientY; row.style.top = (top0 + y - y0) + "px";
    const mid = top0 + y - y0 + H / 2; rows = [...list.children].filter(x => x !== ph);
    let before = null; for (const r of rows) { const b = r.getBoundingClientRect(); if (mid < b.top + b.height / 2) { before = r; break; } }
    if (before !== ph.nextSibling) { list.insertBefore(ph, before); haptic && navigator.vibrate && navigator.vibrate(4); }
  };
  const up = () => {
    if (!row) return; row.classList.remove("n4-lift"); row.style.cssText = ""; list.insertBefore(row, ph); ph.remove();
    const ids = [...list.querySelectorAll(".n4-cr")].map(x => x.dataset.id); row = null;
    n4save({ dash: ids }); renderPage(true);
  };
  document.addEventListener("touchstart", down, { passive: false }); document.addEventListener("mousedown", down);
  document.addEventListener("touchmove", move, { passive: false }); document.addEventListener("mousemove", move);
  document.addEventListener("touchend", up); document.addEventListener("mouseup", up);
})();

// ---------- first time: which muscles do you want to track? ----------
function n4askMuscles() {
  const c = n4c(); let seen = false; try { seen = localStorage.getItem("nitfit:musAsked") === "1"; } catch (_) {}
  if (c.musAsked || seen || SHEET || PAGE) return;
  // 14.9 (Nit): once only, even if it is closed with the X
  try { localStorage.setItem("nitfit:musAsked", "1"); } catch (_) {}
  n4save({ musAsked: true });
  n4openSheet("Which muscles do you want to track?", "Each one gets a card with its sets for the last 7 days. You can change this any time in Settings.",
    '<div class="n4-mgrid">' + Object.keys(N4MUS).map(k => '<button class="n4-mgc' + (c.mus.includes(k) ? " n4-on" : "") + '" data-a="n4mgt" data-k="' + k + '"><img src="r4/c-' + k + '.webp" alt=""><span>' + N4MUS[k] + "</span>" + N4CHK + "</button>").join("")
    + '</div><button class="big" style="margin-top:16px" data-a="n4mgdone">Done</button>', { tall: true, name: "n4mus" });
}
ACT.n4mgt = el => el.classList.toggle("n4-on");
ACT.n4mgdone = () => {
  const pick = $$("#sheet .n4-mgc.n4-on").map(b => b.dataset.k), c = n4c();
  const ids = pick.map(k => "m-" + k), keep = c.dash.filter(x => !x.startsWith("m-") || ids.includes(x)), add = ids.filter(x => !keep.includes(x));
  const at = keep.reduce((j, x, i) => x.startsWith("m-") ? i : j, keep.indexOf("weighin")); keep.splice(at + 1, 0, ...add);
  n4save({ mus: pick, dash: keep, musAsked: true }); haptic(); closeSheet(); render();
};
setTimeout(() => { try { if (TAB === "dashboard") n4askMuscles(); } catch (_) {} }, 1600);

// ---------- 14.9: press and hold a Dashboard card: it lifts, the rest blurs, and a menu offers Edit and Hide (like Apple Fitness) ----------
let N4LP = null, N4LPAT = 0;
const N4PEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1z"/></svg>';
const N4MIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M8 12h8"/></svg>';
function n4fam(id) {
  if (id.startsWith("m-")) return "muscles";
  if (id.startsWith("b-")) return "body";
  if (id.startsWith("h-")) return null;
  return "activity";
}
function n4lpOpen(card) {
  const id = card.dataset.cid; if (!id) return;
  const r = card.getBoundingClientRect(), fam = n4fam(id);
  N4LP = { id, card }; N4LPAT = Date.now(); haptic(); if (navigator.vibrate) navigator.vibrate(12);
  const root = document.createElement("div"); root.id = "n4lp";
  const M = $("#main").getBoundingClientRect(), mw = 250, below = r.bottom + 130 < window.innerHeight - 20;
  const right = r.left + r.width / 2 > M.left + M.width / 2, left = Math.min(Math.max(right ? r.right - mw : r.left, M.left + 12), M.right - mw - 12);
  const mTop = below ? r.bottom + 10 : r.top - 10 - (fam ? 112 : 58);
  root.innerHTML = '<div class="n4-lpbg" data-a="n4lpClose"></div><div class="n4 n4-shc n4-lpc" style="left:' + r.left + "px;top:" + r.top + "px;width:" + r.width + "px;height:" + r.height + 'px"></div>'
    + '<div class="n4 n4-shc n4-lpm" style="left:' + left + "px;top:" + mTop + "px;width:" + mw + "px;transform-origin:" + (right ? "100%" : "0%") + (below ? " 0" : " 100%") + '"><div class="n4-lpmi">'
    + (fam ? '<button data-a="n4lpEdit">' + N4PEN + "<span>Edit</span></button>" : "") + '<button class="n4-red" data-a="n4lpHide">' + N4MIN + "<span>Hide</span></button></div></div>";
  const clone = card.cloneNode(true); clone.removeAttribute("data-a"); clone.querySelectorAll("[data-a]").forEach(x => x.removeAttribute("data-a"));
  clone.style.width = "100%"; clone.style.height = "100%"; clone.style.margin = "0";
  root.querySelector(".n4-lpc").appendChild(clone);
  document.body.appendChild(root); card.style.visibility = "hidden";
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add("on")));
}
function n4lpClose(after) {
  const root = $("#n4lp"); if (!root) { if (after) after(); return; }
  root.classList.remove("on"); const c = N4LP && N4LP.card;
  setTimeout(() => { root.remove(); if (c) c.style.visibility = ""; N4LP = null; if (after) after(); }, 260);
}
ACT.n4lpClose = () => n4lpClose();
ACT.n4lpHide = () => { const id = N4LP && N4LP.id; if (!id) return; haptic();
  n4lpClose(() => { const c = n4c(); n4save({ dash: c.dash.filter(x => x !== id) }); render(); toast("Hidden. Add it back in Customize Dashboard"); }); };
ACT.n4lpEdit = () => { const id = N4LP && N4LP.id; if (!id) return; haptic(); n4lpClose(() => n4addCard(n4fam(id), id)); };
(function n4lpBind() {
  let t = null, x0 = 0, y0 = 0, el = null;
  const start = (e, x, y) => {
    const c = e.target.closest && e.target.closest("#main .n4-dg > [data-cid]"); if (!c || $("#n4lp")) return;
    el = c; x0 = x; y0 = y; clearTimeout(t); el.classList.add("n4-press");
    t = setTimeout(() => { if (el) { el.classList.remove("n4-press"); n4lpOpen(el); el = null; } }, 480);
  };
  const move = (x, y) => { if (el && Math.hypot(x - x0, y - y0) > 9) { clearTimeout(t); el.classList.remove("n4-press"); el = null; } };
  const end = () => { clearTimeout(t); if (el) el.classList.remove("n4-press"); el = null; };
  document.addEventListener("touchstart", e => start(e, e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  document.addEventListener("touchmove", e => move(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  document.addEventListener("touchend", end); document.addEventListener("touchcancel", end);
  document.addEventListener("mousedown", e => { if (e.button === 0) start(e, e.clientX, e.clientY); });
  document.addEventListener("mousemove", e => move(e.clientX, e.clientY)); document.addEventListener("mouseup", end);
  // the tap that ends a long press does not also open the card
  document.addEventListener("click", e => { if (Date.now() - N4LPAT < 700 && !(e.target.closest && e.target.closest("#n4lp"))) { e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener("contextmenu", e => { if (e.target.closest && e.target.closest("#main .n4-dg > [data-cid]")) e.preventDefault(); });
})();

// ---------- 14.9: Add Card sheet (Edit opens it on that card's kind): swipe through the cards, then Add Card ----------
const N4FAM = {
  activity: ["Activity", "Cards for your training, weigh-ins, steps and sleep.", () => ["score", "sets", "ex", "weigh", "work", "weighin", "scale", "steps", "sleep", "records"]],
  muscles: ["Muscles", "Sets for one muscle over the last 7 days, with the muscle lit up.", () => Object.keys(N4MUS).map(k => "m-" + k)],
  body: ["Body measurements", "Your latest measurement, with that part of the body lit up.", c => c.meas.map(m => "b-" + m.id)] };
let N4AC = null;
function n4cardHtml(id, c) {
  const h = id === "sets" || id === "ex" ? n4dayCard(id) : N4STOCK[id] != null ? N4STOCK[id] : n4card(id, c);
  return h.replace("@WKCARD@", n4wkBody(true)).replace("@WSUB@", "Your weight this morning").replace("@WRV@", '<span class="n4-wlog">Log</span>')
    .replace(/ data-a="[^"]*"/g, "").replace(/ data-k="[^"]*"/g, "");
}
function n4addCard(fam, startId) {
  const F = N4FAM[fam]; if (!F) return; const c = n4c(), ids = F[2](c).filter(id => n4cardHtml(id, c)), i0 = Math.max(0, ids.indexOf(startId));
  N4AC = { fam, ids, i: i0, from: startId };
  const pages = ids.map(id => '<div class="n4-acpg"><div class="n4-acv' + (N4WIDE[id] ? " n4-acw" : "") + '"><div class="n4-dg">' + n4cardHtml(id, c).replace(/^(\s*<(?:a|div|h2)\b)/, "$1 data-pv") + "</div></div></div>").join("");
  n4openSheet(F[0], F[1], '<div class="n4-ac"><div class="n4-acs" id="n4acs">' + pages + '</div><div class="n4-acd" id="n4acd">' + ids.map((_, i) => "<i" + (i === i0 ? ' class="n4-on"' : "") + "></i>").join("")
    + '</div><p class="n4-acp" id="n4acp"></p><button class="n4-edsave" id="n4acb" data-a="n4acAdd">Add Card</button></div>', { tall: true, name: "n4ac" });
  const sc = $("#n4acs"); sc.scrollLeft = i0 * sc.clientWidth; n4acSync();
  sc.addEventListener("scroll", () => { const i = Math.round(sc.scrollLeft / Math.max(1, sc.clientWidth)); if (i !== N4AC.i) { N4AC.i = i; n4acSync(); } }, { passive: true });
  ringAnim($("#sheet"));
}
function n4acSync() {
  if (!N4AC) return; const id = N4AC.ids[N4AC.i], on = n4c().dash.includes(id);
  $$("#n4acd i").forEach((d, k) => d.classList.toggle("n4-on", k === N4AC.i));
  const p = $("#n4acp"), b = $("#n4acb"); if (p) p.textContent = on ? "Previously Added" : ""; if (b) { b.textContent = on ? "Added" : "Add Card"; b.classList.toggle("n4-dis", on); }
}
ACT.n4acAdd = () => {
  if (!N4AC) return; const id = N4AC.ids[N4AC.i], c = n4c(); if (c.dash.includes(id)) return;
  const at = c.dash.indexOf(N4AC.from); c.dash.splice(at >= 0 ? at + 1 : c.dash.length, 0, id);
  if (id.startsWith("m-") && !c.mus.includes(id.slice(2))) c.mus.push(id.slice(2));
  n4save({ dash: c.dash, mus: c.mus }); haptic(); closeSheet(); N4AC = null; render(); toast("Card added");
};


// ---------- 14.9.2: Workout logging, redrawn in Apple's settings style (same options as before) ----------
N4V.n4wlog = () => {
  const row = r => n4row(r[1], "", "setTog", { attr: ' data-k="' + r[0] + '" data-def="' + (r[4] ? 1 : 0) + '"', sub: r[2], right: '<span class="n4-tg' + (setOn(r[0], r[4]) ? " n4-on" : "") + '"></span>' });
  const gen = WSET.slice(1, WSET.findIndex(r => r.length === 1 && r[0] === "Display")), disp = WSET.slice(WSET.findIndex(r => r.length === 1 && r[0] === "Display") + 1);
  const vol = S.settings.vol == null ? .6 : S.settings.vol, lv = [["0", "Off"], ["0.35", "Soft"], ["0.6", "Normal"], ["1", "Loud"]], i = Math.max(0, lv.findIndex(x => Math.abs(vol - +x[0]) < .01));
  let h = n4grp(gen.map(row).join(""), "During a set", "These change how sets fill in and move while you train.");
  h += n4grp(disp.map(row).join(""), "Screen");
  h += '<p class="n4-sgh">Rest chime</p><div class="n4-wseg"><i style="transform:translateX(' + (i * 100) + '%)"></i>' + lv.map((x, k) => '<button data-a="setVol" data-v="' + x[0] + '" class="' + (k === i ? "n4-on" : "") + '">' + x[1] + "</button>").join("") + "</div>"
    + '<p class="n4-sgf">Plays when the rest timer ends.</p>';
  return n4pg("n4wlog", "Workout logging", h);
};

// ---------- 14.9.2: tap anywhere else and a picked bar or day lets go (Nit: everywhere) ----------
document.addEventListener("pointerdown", e => {
  const t = e.target, in_ = sel => !!(t.closest && t.closest(sel));
  if ((N4DSEL.sets != null || N4DSEL.ex != null) && !in_(".n4-dcard")) { ["sets", "ex"].forEach(k => { if (N4DSEL[k] != null) { N4DSEL[k] = null; n4dayRedraw(k); } }); }
  if (typeof N4WKSEL !== "undefined" && N4WKSEL != null && !in_(".n4-wkcard")) { N4WKSEL = null; n4wkRedraw(); }
  if (N4MSEL != null && !in_(".n4-mbars")) { const b = $(".n4-mbars"); if (b) n4mShow(b, null); else N4MSEL = null; }
  const k = PAGE && PAGE.kind;
  if (k && N4P[k] && N4P[k].i && !in_(".n4-pl") && !in_(".n4-seg")) { const st = n4st(k); if (st.pick != null) { st.pick = null; N4STILL = true; n4redraw(); N4STILL = false; } }
}, true);

// ---------- 14.9.2: Change photo, our own picker, so the new picture shows at once everywhere ----------
ACT.pickAvatar = () => {
  let f = $("#n4avIn");
  if (!f) {
    f = document.createElement("input"); f.type = "file"; f.accept = "image/*"; f.id = "n4avIn";
    f.style.cssText = "position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0"; document.body.appendChild(f);
    f.addEventListener("change", () => {
      const file = f.files && f.files[0]; f.value = ""; if (!file) return;
      const u = URL.createObjectURL(file), im = new Image();
      im.onload = () => {
        const c = document.createElement("canvas"), N = 320, k = Math.min(im.width, im.height); c.width = c.height = N;
        c.getContext("2d").drawImage(im, (im.width - k) / 2, (im.height - k) / 2, k, k, 0, 0, N, N); URL.revokeObjectURL(u);
        addEvent("settings.upserted", { avatar: c.toDataURL("image/jpeg", .85) }); haptic();
        $$(".n4-edav .n4-pav").forEach(a => { a.outerHTML = n4avatar(72); });          // the Edit profile sheet
        const keepPs = N4PS; render(); if (keepPs) n4psOpen(keepPs === "full");        // the Dashboard picture and the profile
        toast("Photo updated");
      };
      im.onerror = () => { URL.revokeObjectURL(u); toast("That picture could not be opened"); };
      im.src = u;
    });
  }
  f.click();
};

// ===== 14.10: Fitbit Air sync (Nit, 14 Dec 2026) =====
// The old Fitbit Web API closed in November 2026. Fitbit Air data now comes from the Google Health API
// (health.googleapis.com/v4), signed in with Google. NitFit has no server, so it uses Google's browser
// sign-in that hands back a short access token (about 1 hour). Nit signs in himself on Google's page;
// NitFit never sees his password. The token and the synced numbers stay on this phone (localStorage),
// never in the event log, so they are never in a backup or in the code.
const N4GH_KEY = "nitfit:gh", N4GHD_KEY = "nitfit:ghd";
const N4GH_SCOPES = ["openid", "email", "https://www.googleapis.com/auth/googlehealth.activity_and_fitness.readonly", "https://www.googleapis.com/auth/googlehealth.sleep.readonly"];
const N4GH_API = "https://health.googleapis.com/v4/users/me/dataTypes/";
const n4ghRedirect = () => location.origin + location.pathname.replace(/index\.html$/, "");
function n4gh() { try { return JSON.parse(localStorage.getItem(N4GH_KEY) || "{}"); } catch (_) { return {}; } }
function n4ghSet(p) { const g = Object.assign(n4gh(), p); try { localStorage.setItem(N4GH_KEY, JSON.stringify(g)); } catch (_) {} return g; }
function n4ghData() { try { return JSON.parse(localStorage.getItem(N4GHD_KEY) || "{}"); } catch (_) { return {}; } }
function n4ghOk() { const g = n4gh(); return !!(g.tok && g.exp > Date.now()); }
function n4ghDay(iso) { const d = n4ghData().days; return d && d[iso]; }

// sign in on Google's own page (full-page, so it also works inside the Home Screen app)
function n4ghSignIn(silent) {
  const g = n4gh(); if (!g.cid) return;
  const st = Math.random().toString(36).slice(2) + Date.now().toString(36);
  n4ghSet({ state: st, silent: !!silent, tried: Date.now() });
  const q = new URLSearchParams({ client_id: g.cid, redirect_uri: n4ghRedirect(), response_type: "token", scope: N4GH_SCOPES.join(" "), state: st, include_granted_scopes: "false" });
  if (silent) { q.set("prompt", "none"); if (g.email) q.set("login_hint", g.email); }
  location.assign("https://accounts.google.com/o/oauth2/v2/auth?" + q.toString());
}
// back from Google: the token comes in the part of the address after #
(function n4ghReturn() {
  const h = location.hash || ""; if (!/(access_token|error)=/.test(h)) return;
  const p = new URLSearchParams(h.slice(1)), g = n4gh();
  try { history.replaceState(null, "", location.pathname + location.search); } catch (_) {}
  if (!g.state || p.get("state") !== g.state) return;   // not ours
  n4ghSet({ state: null });
  if (p.get("error")) { n4ghSet({ need: true, err: g.silent ? "" : p.get("error") }); if (!g.silent) setTimeout(() => toast("Fitbit sign-in was not finished"), 900); return; }
  n4ghSet({ tok: p.get("access_token"), exp: Date.now() + (+p.get("expires_in") || 3600) * 1000 - 60000, need: false, err: "", on: true });
  setTimeout(() => { if (!g.silent) { toast("Fitbit connected"); openPage({ kind: "n4fit" }); } n4ghSync(true); }, 700);
})();

async function n4ghFetch(path, body, method) {
  const g = n4gh(), r = await fetch((path.startsWith("http") ? "" : N4GH_API) + path, { method: method || (body ? "POST" : "GET"),
    headers: Object.assign({ Authorization: "Bearer " + g.tok }, body ? { "Content-Type": "application/json" } : {}), body: body ? JSON.stringify(body) : undefined });
  if (r.status === 401) { n4ghSet({ tok: null, exp: 0 }); throw new Error("signin"); }
  if (!r.ok) throw new Error("http " + r.status + " " + (await r.text()).slice(0, 160));
  return r.json();
}
const n4cd = iso => { const p = iso.split("-").map(Number); return { date: { year: p[0], month: p[1], day: p[2] }, time: { hours: 0, minutes: 0, seconds: 0, nanos: 0 } }; };
const n4isoOf = c => c && c.date ? c.date.year + "-" + String(c.date.month).padStart(2, "0") + "-" + String(c.date.day).padStart(2, "0") : "";
// pull the last 14 days: total and active calories per day, active calories per hour for the last 3 days, and sleep
let N4GHBUSY = false;
async function n4ghSync(force) {
  const g = n4gh(); if (!g.on || N4GHBUSY) return;
  if (!n4ghOk()) return;
  const d0 = n4ghData(); if (!force && d0.at && Date.now() - d0.at < 10 * 60000) return;
  N4GHBUSY = true;
  try {
    if (!g.email) { try { const u = await n4ghFetch("https://openidconnect.googleapis.com/v1/userinfo"); if (u.email) n4ghSet({ email: u.email }); } catch (_) {} }
    const RT = window.N4REAL || N4TODAY, end = n4add(RT, 1), start = n4add(RT, -13), days = {};
    const day = iso => days[iso] || (days[iso] = {});
    for (const [type, key, f] of [["total-calories", "totalCalories", "kt"], ["active-energy-burned", "activeEnergyBurned", "k"]]) {
      try {
        const r = await n4ghFetch(type + "/dataPoints:dailyRollUp", { range: { start: n4cd(start), end: n4cd(end) }, windowSizeDays: 1, pageSize: 14 });
        (r.rollupDataPoints || []).forEach(x => { const iso = n4isoOf(x.civilStartTime); if (iso && x[key] && x[key].kcalSum != null) day(iso)[f] = Math.round(x[key].kcalSum); });
      } catch (e) { if (e.message === "signin") throw e; }
    }
    // hour by hour (active calories) for the last 3 days, for the Training page graph
    try {
      const s = new Date(n4dt(n4add(RT, -2))), e = new Date(n4dt(end));
      const r = await n4ghFetch("active-energy-burned/dataPoints:rollUp", { range: { startTime: s.toISOString(), endTime: e.toISOString() }, windowSize: "3600s", pageSize: 100 });
      (r.rollupDataPoints || []).forEach(x => { if (!x.startTime || !x.activeEnergyBurned) return; const t = new Date(x.startTime), iso = n4iso(t);
        const dd = day(iso); (dd.h || (dd.h = Array(24).fill(0)))[t.getHours()] += x.activeEnergyBurned.kcalSum || 0; });
    } catch (e) { if (e.message === "signin") throw e; }
    // sleep: minutes asleep, counted on the morning you woke up
    try {
      const flt = 'sleep.interval.civil_end_time >= "' + start + '" AND sleep.interval.civil_end_time < "' + end + '"';
      const r = await n4ghFetch("sleep/dataPoints?pageSize=25&filter=" + encodeURIComponent(flt));
      (r.dataPoints || []).forEach(x => { const s = x.sleep; if (!s || !s.interval || !s.summary) return;
        const iso = n4isoOf(s.interval.civilEndTime) || (s.interval.endTime ? n4iso(new Date(s.interval.endTime)) : "");
        if (iso) day(iso).sl = (day(iso).sl || 0) + (+s.summary.minutesAsleep || 0); });
    } catch (e) { if (e.message === "signin") throw e; }
    const keep = Object.assign({}, d0.days || {}, days);
    localStorage.setItem(N4GHD_KEY, JSON.stringify({ at: Date.now(), days: keep }));
    Object.keys(days).forEach(iso => { if (N4DAY[iso]) delete N4DAY[iso]._kb; });
    n4ghSet({ err: "" });
    if (PAGE && (PAGE.kind === "n4fit" || PAGE.kind === "n4score")) renderPage(true); else if (!PAGE) render();
  } catch (e) {
    n4ghSet({ err: e.message === "signin" ? "" : String(e.message || e).slice(0, 120), need: e.message === "signin" });
    if (PAGE && PAGE.kind === "n4fit") renderPage(true);
  } finally { N4GHBUSY = false; }
}
// on open: sync, or quietly get a fresh sign-in from Google when the hour is up (at most every 3 hours)
setTimeout(() => {
  const g = n4gh(); if (!g.on || !g.cid) return;
  if (n4ghOk()) return n4ghSync();
  const busy = typeof activeSession === "function" && activeSession();
  if (!busy && !PAGE && (!g.tried || Date.now() - g.tried > 3 * 3600000)) n4ghSignIn(true);
}, 2500);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && n4gh().on && n4ghOk()) n4ghSync(); });

// ---------- the Fitbit page in Settings ----------
const n4ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? "just now" : m < 60 ? m + " min ago" : Math.round(m / 60) + " h ago"; };
N4V.n4fit = () => {
  const g = n4gh(), d = n4ghData(), on = !!g.on, ok = n4ghOk();
  const status = !g.cid ? "Not set up yet" : !on ? "Not connected" : g.need || !ok ? "Signed out, tap Sign in again" : "Connected" + (g.email ? " as " + esc(g.email) : "");
  let h = '<div class="n4-fbhd"><div class="n4-fblogo"><svg viewBox="0 0 24 24"><g fill="#00B0B9">' + [[12, 3], [12, 7.5], [12, 12], [12, 16.5], [12, 21], [16.5, 7.5], [16.5, 12], [16.5, 16.5], [21, 12], [7.5, 7.5], [7.5, 12], [7.5, 16.5], [3, 12]].map((p, i) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i < 5 ? 1.7 : i < 8 ? 1.5 : i < 9 ? 1.3 : i < 12 ? 1.2 : 1) + '"/>').join("") + "</g></svg></div>"
    + '<b>Fitbit Air</b><span class="' + (on && ok && !g.need ? "n4-ok" : "") + '">' + status + "</span>" + (on && d.at ? '<small>Last synced ' + n4ago(d.at) + "</small>" : "") + "</div>";
  if (!g.cid) {
    h += '<p class="n4-sgh">Set up once</p><div class="n4-sgp n4-fbsteps">'
      + ["On a computer, open console.cloud.google.com and sign in with the Google account your Fitbit Air uses.",
         "Make a new project called NitFit.",
         "In the search bar, find Google Health API and tap Enable.",
         "Go to Google Auth Platform. Set it up as External, add your own email as a test user.",
         "Under Data Access, add the Google Health API scopes for activity and fitness, and sleep (both read only).",
         "Under Clients, make a new client of type Web application. Add the two addresses below.",
         "Copy the Client ID and paste it here."].map((t, i) => '<div class="n4-fbstep"><i>' + (i + 1) + "</i><span>" + t + "</span></div>").join("") + "</div>";
    h += '<p class="n4-sgh">Addresses to add in Google Cloud</p><div class="n4-sgp n4-fbaddr">'
      + n4row("Authorized JavaScript origin", "", "n4copy", { sub: esc(location.origin), attr: ' data-v="' + esc(location.origin) + '"', right: '<span class="n4-cbtn">Copy</span>' })
      + n4row("Authorized redirect URI", "", "n4copy", { sub: esc(n4ghRedirect()), attr: ' data-v="' + esc(n4ghRedirect()) + '"', right: '<span class="n4-cbtn">Copy</span>' }) + "</div>";
    h += '<p class="n4-sgh">Client ID</p><div class="n4-sgp n4-fbbox"><textarea id="n4ghcid" class="n4-cid" rows="3" placeholder="Paste the Client ID, it ends in .apps.googleusercontent.com" autocapitalize="none" autocorrect="off" spellcheck="false"></textarea></div>'
      + '<p class="n4-sgf">The Client ID is not a password. NitFit keeps it on this phone only.</p><div class="n4-fbgo"><button class="n4-edsave" data-a="n4ghSaveCid">Save Client ID</button></div>';
  } else {
    if (!on || g.need || !ok) h += '<div class="n4-fbgo"><button class="n4-edsave" data-a="n4ghConnect">' + (on ? "Sign in again" : "Connect Fitbit") + '</button></div><p class="n4-sgf">You sign in on Google\'s own page. NitFit never sees your password.</p>';
    else h += '<div class="n4-fbgo"><button class="n4-edsave" data-a="n4ghSyncNow">' + (N4GHBUSY ? "Syncing..." : "Sync now") + "</button></div>";
    if (g.err) h += '<p class="n4-sgf n4-warn">Last try did not work: ' + esc(g.err) + "</p>";
    const days = Object.keys(d.days || {}).sort().reverse().slice(0, 7);
    if (on && days.length) h += n4grp(days.map(iso => { const x = d.days[iso], t = n4dt(iso);
      return n4row(N4WD[t.getDay()].slice(0, 3) + " " + t.getDate() + " " + N4MON[t.getMonth()].slice(0, 3), x.kt != null ? n4n(x.kt) + " kcal" : "--", null, { sub: x.sl ? Math.floor(x.sl / 60) + "h " + (x.sl % 60) + "m sleep" : "" }); }).join(""), "From your Fitbit Air");
    h += n4grp(n4row("Calories", "Training page", null) + n4row("Sleep", "Sleep card", null), "What NitFit reads", "NitFit only reads. It never changes anything in your Fitbit or Google account.");
    h += n4grp(n4row("Change Client ID", "", "n4ghReset", { blue: true }) + (on ? n4row("Disconnect Fitbit", "", "n4ghOff", { blue: true }) : ""));
  }
  return n4pg("n4fit", "Fitbit Air", h);
};
ACT.n4copy = el => { const v = el.dataset.v; if (navigator.clipboard) navigator.clipboard.writeText(v).then(() => toast("Copied"), () => toast(v)); else toast(v); haptic(); };
ACT.n4ghSaveCid = () => {
  const v = ($("#n4ghcid").value || "").trim();
  if (!/^[\w-]+\.apps\.googleusercontent\.com$/.test(v)) return toast("That doesn't look like a Client ID");
  n4ghSet({ cid: v }); haptic(); renderPage(true);
};
ACT.n4ghConnect = () => { haptic(); n4ghSignIn(false); };
ACT.n4ghSyncNow = () => { haptic(); n4ghSync(true); renderPage(true); };
ACT.n4ghReset = () => { localStorage.removeItem(N4GH_KEY); haptic(); renderPage(true); };
ACT.n4ghOff = () => {
  const g = n4gh(); if (g.tok) fetch("https://oauth2.googleapis.com/revoke?token=" + encodeURIComponent(g.tok), { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" } }).catch(() => {});
  n4ghSet({ tok: null, exp: 0, on: false, need: false, email: null }); localStorage.removeItem(N4GHD_KEY);
  Object.values(N4DAY).forEach(r => { delete r._kb; }); haptic(); toast("Fitbit disconnected"); renderPage(true);
};

// ===== NitFit 15.0: the new Workout tab and the new Progress tab (Dec 15 2026) =====
// Built from scratch. One big thing on top of each page, our own muscle paintings instead of icons,
// very few words. Workout reads your real plan and real log (Start opens the real logging screen).
// Progress reads the same sample weeks as Home until real data takes over Home too.

const W5MUS = ["Chest", "Upper Back", "Lats", "Traps", "Front Delts", "Side Delts", "Rear Delts", "Biceps", "Triceps", "Forearms", "Neck", "Abs", "Obliques", "Lower Back", "Glutes", "Quads", "Hamstrings", "Adductors", "Calves"];
const W5VIEW = {
  front: ["Chest", "Traps", "Front Delts", "Side Delts", "Biceps", "Forearms", "Neck", "Abs", "Obliques", "Glutes", "Quads", "Adductors", "Calves"],
  back: ["Upper Back", "Lats", "Traps", "Side Delts", "Rear Delts", "Triceps", "Forearms", "Neck", "Lower Back", "Glutes", "Hamstrings", "Adductors", "Calves"],
};
const W5I = {
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5.6v12.8c0 .8.9 1.3 1.6.9l10.2-6.4c.6-.4.6-1.3 0-1.7L9.6 4.7C8.9 4.3 8 4.8 8 5.6z" fill="currentColor"/></svg>',
  tick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 12.5l4.2 4.2L18.5 7.8"/></svg>',
  chev: '<svg viewBox="0 0 9 15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5l6 6-6 6"/></svg>',
  hist: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6"/><path d="M3.5 4.5V9H8"/><path d="M12 7.5V12l3 2"/></svg>',
  cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4L3.5 7.5 7 11"/><path d="M3.5 7.5H16a4.5 4.5 0 0 1 0 9h-1"/><path d="M17 20l3.5-3.5L17 13"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V6a2 2 0 0 1 2-2h13v13H6a2 2 0 0 0-2 2zm0 0a2 2 0 0 0 2 2h13"/></svg>',
};
function w5weekStart(d) { const mon = n4c().wkStart === "mon"; return addDays(d, -((dow(d) + (mon ? 6 : 0)) % 7)); }
function w5nextDay(d) { for (let i = 1; i <= 7; i++) { const x = addDays(d, i), dk = dayKeyFor(x); if (dk) return { x, dk }; } return null; }
const w5when = (x, d) => x === addDays(d, 1) ? "tomorrow" : WEEKDAYS[dow(x)];

// ---------- WORKOUT (15.3: the wallet) ----------
// Seven cards, one for each of the next seven days. The next workout is open on top; the rest are
// stacked under it, like Apple Wallet. Tap a card and it opens where it sits; the others move to make
// room, so all seven stay in view. A finished day simply rolls off the front: no done marks.
// Under the wallet: Recent workouts, like the latest transactions under a card in Wallet.
// which picture a day gets: its kind from the plan (back, chest + arms, quad legs, hamstring legs),
// plus the abs when the day has an abs exercise (other plans, or abs added later)
function w7kind(k) {
  if (!k || !DAYS[k]) return "rest";
  const c = DAYS[k].cool || "";
  if (c === "back" || c === "chest" || c === "legs") return c;
  const w = {}; planFor(k).forEach(it => tagsOf(it.ex).forEach((m, i) => { w[m] = (w[m] || 0) + (it.sets || 3) * (i ? .5 : 1); }));
  const sum = ms => ms.reduce((a, m) => a + (w[m] || 0), 0);
  const L = sum(["Quads", "Hamstrings", "Glutes", "Adductors", "Calves"]), B = sum(["Lats", "Upper Back", "Rear Delts", "Traps", "Lower Back"]), C = sum(["Chest", "Biceps", "Triceps", "Front Delts"]);
  return L >= B && L >= C ? "legs" : B >= C ? "back" : "chest";
}
function w7pic(k) {
  const kind = w7kind(k); if (kind === "rest") return "rest";
  let key = kind;
  if (kind === "legs") { const first = planFor(k).map(it => tagsOf(it.ex)[0]); const q = first.filter(m => m === "Quads").length, h = first.filter(m => m === "Hamstrings" || m === "Glutes").length; key = q >= h ? "legsA" : "legsB"; }
  const abs = planFor(k).some(it => ["Abs", "Obliques"].includes(tagsOf(it.ex)[0]));
  return key + (abs && (key === "chest" || key === "legsA") ? "-abs" : "");
}
const w7img = k => "w8/card-" + w7pic(k) + ".webp";
const W7MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 14.6A8 8 0 1 1 9.4 4.5a6.4 6.4 0 0 0 10.1 10.1z" fill="currentColor"/></svg>';
// 15.5: Apple style (SF Symbols look) icons: calendar, plus, and the + menu
const W7CAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.8"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="M7.5 13h1M11.5 13h1M15.5 13h1M7.5 16.5h1M11.5 16.5h1" stroke-width="2"/></svg>';
const W7PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><path d="M12 5.5v13M5.5 12h13"/></svg>';
const W7SF = {
  dumbbell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="6.5" width="3.2" height="11" rx="1.3"/><rect x="15.8" y="6.5" width="3.2" height="11" rx="1.3"/><path d="M2.8 9.8v4.4M21.2 9.8v4.4M8.2 12h7.6"/></svg>',
  addc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.7"/><path d="M12 8v8M8 12h8"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9.5 6.5h10.5M9.5 12h10.5M9.5 17.5h10.5"/><circle cx="5" cy="6.5" r="1.25" fill="currentColor" stroke="none"/><circle cx="5" cy="12" r="1.25" fill="currentColor" stroke="none"/><circle cx="5" cy="17.5" r="1.25" fill="currentColor" stroke="none"/></svg>',
  cycle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19.2 11.2A7.3 7.3 0 0 0 6.4 7.1"/><path d="M4.8 12.8a7.3 7.3 0 0 0 12.8 4.1"/><path d="M6.3 3.6v3.6h3.6"/><path d="M17.7 20.4v-3.6h-3.6"/></svg>',
  chev: '<svg class="w7s-ch" viewBox="0 0 8 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5L6.5 7l-5 5.5"/></svg>',
};
// rest day picture follows the clock: sunrise in the morning, sun in the day, moon at night
const W7SUNRISE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 9.6a5 5 0 0 0-5 5h10a5 5 0 0 0-5-5z" fill="currentColor"/><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M3 17.6h18M6 20.4h12M12 3.4v2.8M4.6 8.4l1.9 1.6M19.4 8.4l-1.9 1.6"/></g></svg>';
const W7SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.6" fill="currentColor"/><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M12 2.6v2.4M12 19v2.4M2.6 12H5M19 12h2.4M5.4 5.4l1.7 1.7M16.9 16.9l1.7 1.7M5.4 18.6l1.7-1.7M16.9 7.1l1.7-1.7"/></g></svg>';
function w7restIcon() { const h = new Date().getHours(); return h >= 5 && h < 12 ? ["sunrise", W7SUNRISE] : h >= 12 && h < 18 ? ["sun", W7SUN] : ["moon", W7MOON]; }
const W7DB = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/></svg>';
const W7AMB = { back: "rgba(98,86,255,.55)", chest: "rgba(232,40,96,.5)", legs: "rgba(236,128,28,.5)", rest: "rgba(150,150,160,.28)" };
const W7OPEN_H = 330, W7PEEK = 54, W7SH = 104, W7GAP = 12;
let W7OPEN = 0, W7KEY = "", W7T = 0, W7BLOCK = 0, W7FOLD = false, W7LAST = { t: 0, i: -1 }, W7PEND = 0;
// leaving the tab puts the wallet back to normal
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest('[data-a="tab"],[data-a="tabTo"]'); if (b && b.dataset.tab !== "workout") { W7FOLD = false; W7OPEN = 0; } }, true);
// the second tap of a double tap must not land on whatever the first tap opened
document.addEventListener("click", e => { if (W7BLOCK && Date.now() - W7BLOCK < 450 && !(e.target.closest && e.target.closest(".w7-cd"))) { e.stopPropagation(); e.preventDefault(); } }, true);

function w7days() {
  const d = today(), act = activeSession();
  const doneToday = sessionsSorted().some(s => s.d === d && s.endTs && sessionSets(s.id).length);
  const s0 = act || !doneToday ? d : addDays(d, 1), out = [];
  for (let i = 0; i < 7; i++) {
    const x = addDays(s0, i), k = dayKeyFor(x);
    const when = x === d ? "Today" : x === addDays(d, 1) ? "Tomorrow" : WEEKDAYS[dow(x)];
    if (i === 0 && act) { const ak = act.dayKey && DAYS[act.dayKey] ? act.dayKey : null; out.push({ x, k: ak, kind: ak ? w7kind(ak) : "rest", when, title: act.name, eb: "In progress", live: 1 });
      if (ak === k) continue; }   // 15.9: a workout from another day in progress no longer hides today's card
    out.push({ x, k, kind: w7kind(k), when, title: k ? DAYS[k].name : "Rest day", eb: when });
  }
  return out;
}
function w7card(c, i) {
  let btn;
  const pl = '<i class="w7-pl">' + W5I.play + "</i>";
  if (c.live) btn = '<button class="w7-go press" data-a="w7start" data-live="1">' + pl + "Resume</button>";
  else if (c.k) btn = '<button class="w7-go press" data-a="w7start" data-day="' + c.k + '">' + pl + "Start</button>";
  else btn = '<button class="w7-go w7-soft press" data-a="w7start" data-empty="1"><i class="w7-pl">' + W5I.plus + "</i>Empty workout</button>";
  const art = c.k ? '<div class="w7-glow"></div><img class="w7-art' + (w7pic(c.k).startsWith("legs") ? " w7-artl" : "") + '" alt="" decoding="async" src="' + w7img(c.k) + '">' : (() => { const r = w7restIcon(); return '<i class="w7-moon w7-' + r[0] + '">' + r[1] + "</i>"; })();
  return '<div class="w7-c w7-' + c.kind + '" data-i="' + i + '" data-a="w7tap"' + (c.k ? ' data-day="' + c.k + '"' : "") + ' role="button" tabindex="0" aria-label="' + esc(c.title + ", " + c.when) + '">'
    + '<div class="w7-sheen"></div>' + art + '<div class="w7-fade"></div>'
    + '<div class="w7-top"><span class="w7-name">' + esc(c.title) + '</span><span class="w7-eb">' + esc(c.eb) + '</span><span class="w7-when">' + esc(c.when) + "</span></div>"
    + (c.k ? "" : '<span class="w7-sub">Recovery is part of the plan</span>')
    + '<b class="w7-t">' + esc(c.title).replace(" + ", " +<br>") + '</b><div class="w7-btns">' + btn + "</div></div>";
}
function w7recent() {
  const all = sessionsSorted().filter(s => s.endTs && sessionSets(s.id).length).slice(-3).reverse();
  if (!all.length) return "";
  const d = today(), lab = x => x === d ? "Today" : x === addDays(d, -1) ? "Yesterday" : daysBetween(x, d) < 7 ? WEEKDAYS[dow(x)] : Number(x.slice(8)) + " " + MONTHS[Number(x.slice(5, 7)) - 1];
  return '<div class="w7-rh"><b>Recent Workouts</b><button class="w7-all press" data-a="history">Show All</button></div><div class="w7-rl">'
    + all.map(s => {
      const n = sessionSets(s.id).length, m = Math.max(1, sessDur(s)), kd = s.dayKey && DAYS[s.dayKey] ? w7kind(s.dayKey) : "rest";
      return '<button class="w7-r press" data-a="viewSession" data-id="' + s.id + '"><i class="w7-ri w7-' + kd + '">' + W7DB + '</i><span class="w7-rm"><b>' + esc(s.name) + "</b><span>" + n + " sets · " + m + ' min</span></span><span class="w7-rd">' + lab(s.d) + "</span></button>";
    }).join("") + "</div>";
}
function vWorkout5() {
  const days = w7days(), key = days[0].x + days.map(c => c.k || "r").join("");
  if (key !== W7KEY) { W7KEY = key; W7OPEN = 0; }
  let h = '<div class="n4-dhead"><h1 class="n4-lt">Workout</h1><div class="w7-hb"><button class="w5-ib press" data-a="n4cal" aria-label="Calendar">' + W7CAL + '</button><button class="w5-ib press" data-a="w7plus" aria-label="New">' + W7PLUS + "</button></div></div>";
  const pos = w7pos(days.length);
  h += '<div class="w7-amb" id="w7amb" style="background-color:' + W7AMB[days[W7OPEN].kind] + '"></div>';
  h += '<div class="w7-wal" id="w7wal" style="height:' + pos.h + 'px">' + days.map((c, i) => w7card(c, i).replace('class="w7-c ', 'style="transform:translateY(' + pos.t[i] + "px);height:" + pos.hh[i] + "px;z-index:" + (i + 1) + '" class="w7-c ' + (i === W7OPEN && !W7FOLD ? "w7-open " : "") + (i === days.length - 1 ? "w7-last " : ""))).join("") + "</div>";
  // 15.8: no Recent Workouts section on the Workout tab
  return '<div class="n4 w5x w7x" data-w5="workout">' + h + "</div>";
}
// where each card sits: the open card shows whole, the others peek
function w7pos(n) {
  const t = [], hh = []; let y = 0;
  for (let i = 0; i < n; i++) {
    t.push(y);
    if (i === W7OPEN && !W7FOLD) { hh.push(W7OPEN_H); y += W7OPEN_H + W7GAP; }
    else { hh.push(i === n - 1 ? W7SH : W7SH); y += W7PEEK; }
  }
  const last = n - 1;
  return { t, hh, h: t[last] + hh[last] };
}
function w7lay() {
  const w = document.getElementById("w7wal"); if (!w) return;
  const cs = [...w.querySelectorAll(".w7-c")], p = w7pos(cs.length);
  w.classList.add("w7-anim");
  cs.forEach((c, i) => { c.style.transform = "translateY(" + p.t[i] + "px)"; c.style.height = p.hh[i] + "px"; c.classList.toggle("w7-open", i === W7OPEN && !W7FOLD); });
  w.classList.toggle("w7-folded", W7FOLD);
  w.style.height = p.h + "px";
  const a = document.getElementById("w7amb"); if (a) { const k = cs[W7OPEN].className.match(/w7-(back|chest|legs|rest)/); a.style.backgroundColor = W7AMB[k ? k[1] : "rest"]; }
  const m = $("#main"), r = w.getBoundingClientRect(), top = r.top + p.t[W7OPEN];
  if (m && !W7FOLD && (top < 90 || top + W7OPEN_H > innerHeight - 110)) m.scrollTo({ top: m.scrollTop + top - 120, behavior: "smooth" });
}
// one tap opens a card where it sits (a tap on the open card shows its exercises);
// a double tap anywhere on the wallet folds every card down to its name row, today's too
ACT.w7tap = el => {
  const i = +el.dataset.i, now = Date.now();
  if (now - W7LAST.t < 380) { clearTimeout(W7PEND); W7LAST = { t: 0, i: -1 }; W7BLOCK = now; if (!W7FOLD) { haptic(); W7FOLD = true; W7T = now; w7lay(); } return; }
  W7LAST = { t: now, i };
  if (W7FOLD) { haptic(); W7FOLD = false; W7OPEN = i; W7T = now; w7lay(); return; }
  if (now - W7T < 600) return;
  if (i === W7OPEN) {                                                   // wait a moment: it may be the start of a double tap
    if (!el.dataset.day) return;
    clearTimeout(W7PEND); W7PEND = setTimeout(() => { if (W7FOLD || !el.isConnected) return; W7BLOCK = Date.now(); ACT.preview(el); }, 300);
    return;
  }
  haptic(); W7OPEN = i; W7T = now; w7lay();
};
ACT.w7start = el => {
  if (Date.now() - W7T < 600 || W7FOLD) return;
  W7T = W7BLOCK = Date.now();
  if (el.dataset.live) return ACT.resume();
  if (el.dataset.empty) return ACT.emptyWorkout();
  ACT.w5go(el);
};
const w7row = (icon, title, sub, act, extra) => '<button class="w7s-r press" data-a="' + act + '"' + (extra || "") + '><i class="w7s-i">' + icon + '</i><span class="w7s-m"><b>' + title + "</b>" + (sub ? "<span>" + sub + "</span>" : "") + "</span>" + W7SF.chev + "</button>";
ACT.w7plus = () => {
  const c = w7days()[W7OPEN], dk = c && !c.live && c.k && DAYS[c.k] && !W7FOLD ? c.k : null;
  openSheet("New", "", '<div class="w7s-g">' + w7row(W7SF.dumbbell, "New workout", "Start empty and add exercises", "emptyWorkout")
    + (dk ? w7row(W7SF.addc, "Add exercise", "Adds it to " + esc(DAYS[dk].name), "addExDay", ' data-day="' + dk + '"') : "")
    + w7row(W7SF.list, "Exercises", "Everything you trained, by day, week and month", "w7exlist")
    + w7row(W7SF.cycle, "Train a different day", "Pick any day from your plan", "pickDay") + "</div>", { ios: true });
};
ACT.w7exlist = () => { closeSheet(); openPage({ kind: "n4ex" }); };
// a day picked on the calendar opens that day's Training score
const _w7calday = ACT.n4calday;
ACT.n4calday = el => { if (PAGE && PAGE.kind === "n4score") return _w7calday(el); const d = el.dataset.d; ACT.n4calx(); openPage({ kind: "n4score", day: d }); };
document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("w7-c")) { e.preventDefault(); ACT.w7tap(e.target); } });

ACT.w5rest = () => toast("Rest day. Recovery is part of the plan.");

// Start (15.5): Apple Fitness style. A ring draws in with "Ready", then 3, 2, 1 while the ring runs
// down, with the workout's name under it, then the workout opens. About 4.5 seconds. Taps do not
// skip it (a double tap used to cut it short).
const W8CD = { back: ["#A99BFF", "#6A58FF", "#2A2366"], chest: ["#FF7A9A", "#FF2D5A", "#5C1024"], legs: ["#FFC75A", "#FF9500", "#5E3606"], rest: ["#D8D8DE", "#9A9AA2", "#3A3A3E"] };
ACT.w5go = el => {
  if (activeSession()) return ACT.resume();
  const dk = el.dataset.day; if (!dk || !DAYS[dk]) return;
  if (document.querySelector(".w8-cd")) return;
  haptic();
  const kind = w7kind(dk), col = W8CD[kind] || W8CD.rest, R = 112, C = 2 * Math.PI * R, GAP = 0, LR = C * (360 - GAP) / 360;
  // rings drawn as paths so they always run clockwise: Ready starts at the bottom, the countdown at the top
  const ringD = top => top ? "M130 18A112 112 0 1 1 130 242A112 112 0 1 1 130 18" : "M130 242A112 112 0 1 1 130 18A112 112 0 1 1 130 242";
  const ov = document.createElement("div"); ov.className = "w8-cd w8-" + kind;
  ov.innerHTML = '<div class="w8-mid"><svg class="w8-ring" viewBox="0 0 260 260" aria-hidden="true"><defs><linearGradient id="w8g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + col[1] + '"/><stop offset="1" stop-color="' + col[0] + '"/></linearGradient></defs>'
    + '<circle class="w8-trk" cx="130" cy="130" r="' + R + '" stroke="' + col[2] + '"/>'
    + '<path class="w8-rdy" d="' + ringD(false) + '" stroke="url(#w8g)" stroke-dasharray="0 ' + C.toFixed(1) + '" transform="rotate(' + (GAP / 2) + ' 130 130)"/>'
    + '<path class="w8-arc" d="' + ringD(true) + '" stroke="url(#w8g)" stroke-dasharray="' + C.toFixed(1) + " " + C.toFixed(1) + '"/></svg>'
    + '<b class="w8-txt w8-ready">Ready</b><b class="w8-txt w8-num" aria-live="polite"></b></div>'
    + '<div class="w8-name">' + esc(DAYS[dk].name) + "</div>";
  ov.addEventListener("click", e => { e.stopPropagation(); e.preventDefault(); }, true);
  ov.addEventListener("dblclick", e => { e.stopPropagation(); e.preventDefault(); }, true);
  document.body.appendChild(ov);
  const rdy = ov.querySelector(".w8-rdy"), arc = ov.querySelector(".w8-arc"), num = ov.querySelector(".w8-num"), rt = ov.querySelector(".w8-ready");
  const T_READY = 1400, T_CD = 3000, t0 = performance.now(); let shown = 0, done = false;
  const FREEZE = /[?&]dev\b/.test(location.search) ? +(new URLSearchParams(location.search).get("cdt") || 0) : 0;   // test only: hold one moment
  const go = () => { if (done) return; done = true; ov.classList.add("w8-out"); setTimeout(() => ov.remove(), 380); ACT.start({ dataset: { day: dk } }); };
  const setNum = n => { if (n === shown) return; shown = n; num.classList.remove("w8-in"); void num.offsetWidth; num.textContent = String(n); num.classList.add("w8-in"); haptic(); };
  requestAnimationFrame(() => { ov.classList.add("w8-on"); });
  const frame = now => {
    if (!ov.isConnected || done) return;
    const t = FREEZE || now - t0;
    if (t < T_READY) {
      const p = Math.min(1, t / 520), e = 1 - Math.pow(1 - p, 3);                 // the ring draws in, clockwise from the bottom
      rdy.setAttribute("stroke-dasharray", (LR * e).toFixed(1) + " " + C.toFixed(1)); rdy.style.opacity = LR * e < 2 ? "0" : "";
      rt.classList.toggle("w8-in", t > 240);
      rt.classList.toggle("w8-gone", t > T_READY - 150);
    } else {
      ov.classList.add("w8-run");
      const q = Math.min(1, (t - T_READY) / T_CD);
      arc.setAttribute("stroke-dasharray", (C * (1 - q)).toFixed(1) + " " + C.toFixed(1));   // the ring runs down toward the top
      arc.style.opacity = C * (1 - q) < 26 ? String(Math.max(0, (C * (1 - q)) / 26)) : "";   // 15.11: no dot left on the ring at the end
      if (q < 1) setNum(Math.max(1, 3 - Math.floor((t - T_READY) / 1000)));
      if (q >= 1 && !FREEZE) return setTimeout(go, 120);
    }
    if (FREEZE) return;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
};

// ---------- PROGRESS DATA ----------
// Same sample weeks as Home (N4DAY). Each trained day spreads its sets over the muscles that day type trains.
const W5SPLIT = {
  l: { Quads: 5, Hamstrings: 3.5, Glutes: 3.5, Adductors: 1.5, Calves: 2.5, "Lower Back": 1.5, Neck: 1.5, Abs: 1 },
  p: { Chest: 6, "Front Delts": 2.5, "Side Delts": 3, Triceps: 4, Abs: 1, Obliques: 0.8 },
  u: { Lats: 5, "Upper Back": 4, "Rear Delts": 2.5, Biceps: 3.5, Traps: 1.5, Forearms: 1.5, "Side Delts": 1 },
};
W5SPLIT.c = W5SPLIT.p; W5SPLIT.b = W5SPLIT.u;   // older sample weeks call push days c and pull days b
const W5LIFTS = {
  l: [["squat", 80, 2.5, [6, 8]], ["rdl", 70, 2.5, [8, 10]], ["leg_press", 140, 5, [10, 12]]],
  p: [["inc_smith_press", 50, 2.5, [6, 10]], ["flat_db_press", 22, 1, [8, 12]], ["cable_lat_raise", 7.5, 1.25, [12, 15]]],
  u: [["pulldown", 55, 2.5, [6, 10]], ["chest_sup_row", 40, 2.5, [8, 12]]],
};
W5LIFTS.c = W5LIFTS.p; W5LIFTS.b = W5LIFTS.u;
let W5D = null, W5SEL = null, W5HALF = "Upper";
const W5SHORT = { inc_smith_press: "Incline Smith", chest_sup_row: "Chest row", rdl: "Romanian DL", pulldown: "Lat pulldown" };
function w5data() {
  if (W5D && W5D.key === N4TODAY + n4c().wkStart) return W5D;
  const days = Object.keys(N4DAY).filter(x => x <= N4TODAY).sort(), first = days[0];
  const weeks = []; let ws = w5weekStart(first);
  while (ws <= N4TODAY) { weeks.push({ s: ws, e: addDays(ws, 6), m: {}, sets: 0, n: 0, days: [] }); ws = addDays(ws, 7); }
  const lifts = {}, cnt = {}; let seed = 7;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  days.forEach(x => {
    const r = N4DAY[x], wkI = Math.floor((Date.parse(x) - Date.parse(weeks[0].s)) / 864e5 / 7), W = weeks[wkI];
    if (!W) return; W.days.push({ d: x, on: r.s > 0 });
    if (!(r.s > 0) || !W5SPLIT[r.t]) return;
    W.sets += r.s; W.n++;
    const sp = W5SPLIT[r.t], tot = Object.values(sp).reduce((a, b) => a + b, 0);
    Object.keys(sp).forEach(m => { W.m[m] = (W.m[m] || 0) + r.s * sp[m] / tot; });
    (W5LIFTS[r.t] || []).forEach(([id, kg0, step, rr]) => {
      const k = cnt[id] = (cnt[id] || 0) + 1;
      const kg = kg0 + step * Math.floor((k - 1) / 2) - (k % 7 === 0 ? step : 0);
      const reps = rr[0] + Math.floor(rnd() * (rr[1] - rr[0] + 1));
      (lifts[id] = lifts[id] || []).push({ d: x, kg, reps, e: kg * (1 + reps / 30) });
    });
  });
  // personal records: a session that beats every earlier one for that lift
  const prs = [];
  Object.keys(lifts).forEach(id => { let best = 0; lifts[id].forEach(s => { if (s.e > best + 0.01) { if (best) prs.push(Object.assign({ id }, s)); best = s.e; } }); });
  prs.sort((a, b) => a.d < b.d ? 1 : -1);
  // week streak: weeks in a row, up to this one, with at least one workout
  let streak = 0; for (let i = weeks.length - 1; i >= 0; i--) { if (weeks[i].n) streak++; else break; }
  const total = weeks.reduce((a, w) => a + w.n, 0);
  return W5D = { key: N4TODAY + n4c().wkStart, weeks, lifts, prs, streak, total, first };
}
const w5r = v => Math.round(v * 2) / 2;
const w5range = W => { const a = W.s, b = W.e > N4TODAY ? N4TODAY : W.e, ma = MONTHS[+a.slice(5, 7) - 1], mb = MONTHS[+b.slice(5, 7) - 1]; return +a.slice(8) + (ma === mb ? "" : " " + ma) + " to " + +b.slice(8) + " " + mb; };

// ---------- PROGRESS ----------
function vProgress5() {
  const D = w5data(); if (W5SEL == null || W5SEL >= D.weeks.length) W5SEL = D.weeks.length - 1;
  let h = '<div class="n4-dhead"><h1 class="n4-lt">Progress</h1></div><div class="n4-dpad">';

  // 1. YOUR BODY, painted by how much you trained each muscle, with a week scrubber under it
  const view = v => '<div class="w5-bv" data-v="' + v + '"><img class="w5-bd" alt="" decoding="async" src="w5/' + v + '-d.webp">'
    + W5VIEW[v].map(m => '<i class="w5-ml" data-m="' + esc(m) + '" style="background-image:url(w5/' + v + "-p.webp);-webkit-mask-image:url(w5/mk-" + v + "-" + m.toLowerCase().replace(/ /g, "") + ".png);mask-image:url(w5/mk-" + v + "-" + m.toLowerCase().replace(/ /g, "") + '.png)"></i>').join("") + "</div>";
  h += '<div class="w5-map"><div class="w5-bodies">' + view("front") + view("back") + '</div>'
    + '<div class="w5-sum"><b class="n" id="w5cnt">0</b><span id="w5cntl">muscles trained</span></div><div class="w5-sub" id="w5wk"></div></div>';
  const mx = Math.max(...D.weeks.map(w => w.sets), 1);
  h += '<div class="w5-scrub" id="w5scrub" aria-label="Pick a week">' + D.weeks.map((w, i) => '<i data-i="' + i + '" style="--h:' + Math.max(6, Math.round(w.sets / mx * 100)) + '%"></i>').join("") + '</div>'
    + '<div class="w5-sax"><span>' + +D.weeks[0].s.slice(8) + " " + MONTHS[+D.weeks[0].s.slice(5, 7) - 1] + "</span><span>Drag to go back in time</span><span>This week</span></div>";

  // 2. SETS PER MUSCLE (follows the scrubber)
  h += '<div class="n4-card w5-spm"><div class="w5-spmh"><b class="n4-ct">Sets per muscle</b><div class="w5-seg2">' + ["Upper", "Lower"].map(g => '<button class="' + (W5HALF === g ? "on" : "") + '" data-a="w5half" data-v="' + g + '">' + g + "</button>").join("") + '</div></div><div id="w5spm"></div>'
    + '<div class="w5-band"><i></i>10 to 20 sets a week is the growth zone</div></div>';

  // 3. STRENGTH: your main lifts, best estimated one-rep max and how far it moved
  const main = ["squat", "inc_smith_press", "pulldown", "rdl"].filter(id => D.lifts[id]);
  h += '<div class="w5-sh"><b>Strength</b></div><div class="w5-g2">' + main.map(id => {
    const L = D.lifts[id], cur = Math.max(...L.slice(-4).map(s => s.e)), st = Math.max(...L.slice(0, 2).map(s => s.e)), pc = Math.round((cur / st - 1) * 100);
    const v = L.map(s => s.e), lo = Math.min(...v), hi = Math.max(...v), n = v.length;
    const pts = v.map((e, i) => (i / (n - 1) * 100).toFixed(1) + "," + (30 - (e - lo) / ((hi - lo) || 1) * 26 - 2).toFixed(1)).join(" ");
    return '<a class="n4-card w5-st press" data-a="infoSheet" data-ex="' + id + '" data-tab="History"><b class="w5-stn">' + esc(W5SHORT[id] || (getEx(id) || {}).n || id) + '</b><b class="n w5-stv">' + Math.round(cur) + "<small>kg</small></b>"
      + '<span class="w5-stp">' + (pc >= 0 ? "Up " : "Down ") + Math.abs(pc) + "% since " + MONTHS[+D.first.slice(5, 7) - 1] + "</span>"
      + '<svg class="w5-sl" viewBox="0 0 100 30" preserveAspectRatio="none"><polyline points="' + pts + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg></a>';
  }).join("") + "</div>";
  h += '<p class="w5-foot">Best estimated one-rep max in the last 2 weeks.</p>';

  // 4. RECORDS
  const recent = D.prs.slice(0, 4);
  if (recent.length) h += '<div class="w5-sh"><b>Records</b></div><div class="n4-card w5-list">' + recent.map(p => {
    const isNew = (Date.parse(N4TODAY) - Date.parse(p.d)) / 864e5 < 7;
    return '<button class="w5-pr press" data-a="infoSheet" data-ex="' + p.id + '" data-tab="History"><img class="w5-prt" alt="" loading="lazy" src="' + exThumbSrc(p.id) + '"><span class="w5-prm"><b>' + esc((getEx(p.id) || {}).n || p.id) + "</b><span>" + fmtKg(p.kg) + " kg × " + p.reps + (isNew ? '<em class="w5-new">New</em>' : "") + "</span></span><span class=\"w5-prd\">" + +p.d.slice(8) + " " + MONTHS[+p.d.slice(5, 7) - 1] + "</span></button>";
  }).join("") + "</div>";

  // 5. SHOWING UP: week streak and every training day since you started
  const grid = D.weeks.map(w => '<span class="w5-cw">' + Array.from({ length: 7 }, (_, i) => { const x = addDays(w.s, i), on = N4DAY[x] && N4DAY[x].s > 0, fut = x > N4TODAY || x < D.first; return '<i class="' + (fut ? "w5-cf" : on ? "w5-con" : "") + '"></i>'; }).join("") + "</span>").join("");
  h += '<div class="w5-sh"><b>Consistency</b></div><div class="n4-card w5-con2"><div class="w5-ck"><b class="n">' + D.streak + '</b><span>week streak</span><em>' + D.total + " workouts since " + +D.first.slice(8) + " " + MONTHS[+D.first.slice(5, 7) - 1] + '</em></div><div class="w5-cg">' + grid + "</div></div>";
  return '<div class="n4 w5x" data-w5="progress">' + h + "</div></div>";
}
ACT.w5half = el => { W5HALF = el.dataset.v; haptic(); $$(".w5-seg2 button").forEach(b => b.classList.toggle("on", b.dataset.v === W5HALF)); w5paint(false); };

// paint the bodies, the count, the list and the scrubber for the picked week
function w5paint(first) {
  const root = document.querySelector('[data-w5="progress"]'); if (!root) return;
  const D = w5data(), W = D.weeks[W5SEL], m = W.m;
  const lv = v => v >= 1 ? 0.1 + 0.9 * Math.pow(Math.min(1, v / 16), 1.4) : 0;
  root.querySelectorAll(".w5-ml").forEach((el, i) => { const o = lv(m[el.dataset.m] || 0); if (first) { el.style.transitionDelay = (120 + i * 28) + "ms"; } else el.style.transitionDelay = "0ms"; el.style.opacity = o.toFixed(3); });
  const trained = W5MUS.filter(x => (m[x] || 0) >= 2).length;   // 2 or more sets in the week counts as trained
  $("#w5cnt").textContent = trained; $("#w5cntl").textContent = (trained === 1 ? "muscle" : "muscles") + " trained";
  $("#w5wk").textContent = (W5SEL === D.weeks.length - 1 ? "This week, " : "") + w5range(W) + " · " + W.n + (W.n === 1 ? " workout" : " workouts");
  root.querySelectorAll("#w5scrub i").forEach(b => b.classList.toggle("on", +b.dataset.i === W5SEL));
  const list = MUSCLE_GROUPS[W5HALF], on = list.filter(x => (m[x] || 0) >= 2).sort((a, b) => m[b] - m[a]), off = list.filter(x => !((m[x] || 0) >= 2));
  const MAXS = 24;
  $("#w5spm").innerHTML = on.map(x => { const v = m[x]; return '<button class="w5-sm press" data-a="muscle" data-m="' + esc(x) + '"><span class="w5-smn">' + esc(x) + '</span><span class="w5-smt"><i class="w5-smz" style="left:' + (10 / MAXS * 100) + "%;width:" + (10 / MAXS * 100) + '%"></i><i class="w5-smb" style="width:' + Math.min(100, v / MAXS * 100).toFixed(1) + '%"></i></span><b class="n w5-smv">' + Math.round(v) + "</b></button>"; }).join("")
    + (off.length ? '<div class="w5-off">Not trained: ' + off.map(esc).join(", ") + "</div>" : "");
}
function w5attach() {
  const root = document.querySelector('[data-w5="progress"]'); if (!root) return;
  root.querySelectorAll(".w5-ml").forEach(el => { el.style.transition = "none"; el.style.opacity = 0; });
  void root.offsetWidth;
  root.querySelectorAll(".w5-ml").forEach(el => { el.style.transition = ""; });
  requestAnimationFrame(() => w5paint(true));
  const sc = $("#w5scrub"); if (!sc) return;
  const pick = x => { const r = sc.getBoundingClientRect(), n = w5data().weeks.length, i = Math.max(0, Math.min(n - 1, Math.floor((x - r.left) / r.width * n))); if (i !== W5SEL) { W5SEL = i; haptic(); w5paint(false); } };
  let on = false;
  sc.addEventListener("pointerdown", e => { on = true; sc.setPointerCapture && sc.setPointerCapture(e.pointerId); pick(e.clientX); });
  sc.addEventListener("pointermove", e => { if (on) pick(e.clientX); });
  const up = () => { on = false; }; sc.addEventListener("pointerup", up); sc.addEventListener("pointercancel", up);
  sc.addEventListener("touchmove", e => { e.stopPropagation(); }, { passive: true });
}

// picture-only: the muscle each exercise mainly works (scoring still uses TAGS)
const FOCUS = {"squat":["Quads","Glutes"],"smith_squat":["Quads","Glutes"],"leg_press":["Quads"],"leg_press_high":["Glutes","Hamstrings"],"bulgarian":["Quads","Glutes"],"leg_ext":["Quads"],"leg_curl":["Hamstrings"],"rdl":["Hamstrings","Glutes"],"good_morning":["Hamstrings","Lower Back"],"hip_thrust":["Glutes"],"abductor":["Glutes"],"calf_standing":["Calves"],"calf_seated":["Calves"],"back_ext":["Lower Back"],"lunge":["Quads","Glutes"],"neck_flex":["Neck"],"neck_side":["Neck"],"neck_ext":["Neck"],"inc_smith_press":["Upper Chest"],"inc_db_press":["Upper Chest"],"mach_inc_press":["Upper Chest"],"mach_inc_fly":["Upper Chest"],"cable_fly_low":["Upper Chest"],"inc_bb_bench":["Upper Chest"],"landmine_press":["Upper Chest"],"flat_db_press":["Mid Chest"],"flat_smith":["Mid Chest"],"bb_bench":["Mid Chest"],"mach_chest_press":["Mid Chest"],"pec_deck":["Mid Chest"],"cable_fly_mid":["Mid Chest"],"pushup":["Mid Chest"],"cable_fly_high":["Lower Chest","Mid Chest"],"dip":["Lower Chest","Triceps"],"preacher_curl":["Biceps"],"incline_curl":["Biceps"],"db_curl":["Biceps"],"cable_curl":["Biceps"],"ez_curl":["Biceps"],"bayesian_curl":["Biceps"],"spider_curl":["Biceps"],"conc_curl":["Biceps"],"rope_hammer":["Biceps","Forearms"],"hammer_curl":["Biceps","Forearms"],"tri_overhead":["Triceps"],"tri_pushdown":["Triceps"],"rope_pushdown":["Triceps"],"skullcrusher":["Triceps"],"ez_skull":["Triceps"],"jm_press":["Triceps"],"cg_bench":["Triceps"],"db_oh_ext":["Triceps"],"cable_kickback":["Triceps"],"reverse_curl":["Forearms"],"wrist_curl":["Forearms"],"rev_wrist_curl":["Forearms"],"pullup":["Lats"],"chinup":["Lats"],"pulldown":["Lats"],"pulldown_close":["Lats"],"sa_pulldown":["Lats"],"rope_pullover":["Lats"],"straight_arm":["Lats"],"db_row":["Lats"],"meadows_row":["Lats"],"chest_sup_row":["Upper Back","Lats"],"cable_row":["Upper Back","Lats"],"mach_row":["Upper Back","Lats"],"tbar_row":["Upper Back","Lats"],"bb_row":["Upper Back","Lats"],"seal_row":["Upper Back","Lats"],"wide_cable_row":["Upper Back","Rear Delts"],"y_raise":["Upper Back","Traps"],"shrug":["Traps"],"bb_shrug":["Traps"],"deadlift":["Hamstrings","Glutes","Lower Back"],"cable_ohp_1arm":["Front Delts","Side Delts"],"bb_ohp":["Front Delts","Side Delts"],"db_ohp":["Front Delts","Side Delts"],"mach_shoulder_press":["Front Delts","Side Delts"],"arnold_press":["Front Delts","Side Delts"],"landmine_ohp":["Front Delts","Side Delts"],"cable_lat_raise":["Side Delts"],"db_lat_raise":["Side Delts"],"mach_lat_raise":["Side Delts"],"upright_row":["Side Delts","Traps"],"rev_pec_deck":["Rear Delts"],"db_rear_fly":["Rear Delts"],"face_pull":["Rear Delts"],"plank":["Abs"],"hang_leg_raise":["Lower Abs"],"cable_crunch":["Upper Abs"],"ab_wheel":["Abs"],"pallof":["Obliques"],"woodchop":["Obliques"],"copenhagen":["Adductors"],"hack_squat":["Quads"],"pendulum_squat":["Quads"],"front_squat":["Quads"],"goblet_squat":["Quads","Glutes"],"seated_leg_curl":["Hamstrings"],"lying_leg_curl":["Hamstrings"],"nordic_curl":["Hamstrings"],"db_rdl":["Hamstrings","Glutes"],"bb_hip_thrust":["Glutes"],"glute_kickback":["Glutes"],"cable_abduction":["Glutes"],"adductor":["Adductors"],"calf_leg_press":["Calves"],"smith_calf":["Calves"]};
// day pictograms, 48 x 48, one solid colour
const DAYPIC = {"chestA": "<rect x=\"3\" y=\"33.2\" width=\"42\" height=\"3.4\" rx=\"1.7\" stroke=\"none\" fill=\"currentColor\"/><rect x=\"8\" y=\"36\" width=\"3.2\" height=\"8.5\" rx=\"1.4\" stroke=\"none\" fill=\"currentColor\"/><rect x=\"37\" y=\"36\" width=\"3.2\" height=\"8.5\" rx=\"1.4\" stroke=\"none\" fill=\"currentColor\"/><circle cx=\"8.6\" cy=\"27.4\" r=\"4.6\" stroke=\"none\" fill=\"currentColor\"/><path d=\"M14.5 29.2 L29 29.2\" stroke-width=\"8.6\"/><path d=\"M29 29.6 L36.5 24.5 L39.5 33\" stroke-width=\"5.2\"/><path d=\"M19 28 L20 20 L20 15\" stroke-width=\"5.2\"/><circle cx=\"20\" cy=\"10.2\" r=\"6.2\" stroke=\"none\" fill=\"currentColor\"/>", "chestB": "<circle cx=\"24\" cy=\"7.6\" r=\"4.6\" stroke=\"none\" fill=\"currentColor\"/><path d=\"M24 14.6 L24 28.4\" stroke-width=\"9.799999999999999\"/><path d=\"M22 29 L20.6 36.5 L21 44\" stroke-width=\"5.2\"/><path d=\"M26 29 L27.4 36.5 L27 44\" stroke-width=\"5.2\"/><path d=\"M17 16.6 L15.2 25 L15.2 31.5\" stroke-width=\"5.2\"/><rect x=\"12.899999999999999\" y=\"30.1\" width=\"4.6\" height=\"9\" rx=\"2.0909090909090904\" stroke=\"none\" fill=\"currentColor\"/><path d=\"M31 16.6 L33.6 25.4 L36.6 17.6\" stroke-width=\"5.2\"/><rect x=\"32.2\" y=\"12.399999999999999\" width=\"10\" height=\"4.4\" rx=\"2.0\" stroke=\"none\" fill=\"currentColor\"/>", "backA": "<rect x=\"4\" y=\"3.4\" width=\"40\" height=\"3.8\" rx=\"1.9\" stroke=\"none\" fill=\"currentColor\"/><path d=\"M13.4 6 L13 13.5 L19 18.6\" stroke-width=\"5.2\"/><path d=\"M34.6 6 L35 13.5 L29 18.6\" stroke-width=\"5.2\"/><circle cx=\"24\" cy=\"11.6\" r=\"4.6\" stroke=\"none\" fill=\"currentColor\"/><path d=\"M24 18 L24 30\" stroke-width=\"9.799999999999999\"/><path d=\"M22 30.5 L21 37.5 L22.6 44\" stroke-width=\"5.2\"/><path d=\"M26 30.5 L27 37.5 L25.4 44\" stroke-width=\"5.2\"/>", "backB": "<rect x=\"3\" y=\"7.6\" width=\"42\" height=\"3.2\" rx=\"1.6\" stroke=\"none\" fill=\"currentColor\"/><rect x=\"3.9000000000000004\" y=\"3.1999999999999993\" width=\"4.6\" height=\"12\" rx=\"2.0909090909090904\" stroke=\"none\" fill=\"currentColor\"/><rect x=\"39.5\" y=\"3.1999999999999993\" width=\"4.6\" height=\"12\" rx=\"2.0909090909090904\" stroke=\"none\" fill=\"currentColor\"/><path d=\"M18.6 20.6 L14.6 15.4 L14.6 10\" stroke-width=\"5.2\"/><path d=\"M29.4 20.6 L33.4 15.4 L33.4 10\" stroke-width=\"5.2\"/><circle cx=\"24\" cy=\"15.4\" r=\"4.6\" stroke=\"none\" fill=\"currentColor\"/><path d=\"M24 21.6 L24 31.6\" stroke-width=\"9.799999999999999\"/><path d=\"M22 32 L18.8 43.8\" stroke-width=\"5.2\"/><path d=\"M26 32 L29.2 43.8\" stroke-width=\"5.2\"/>", "legsA": "<rect x=\"3\" y=\"13.4\" width=\"42\" height=\"3.2\" rx=\"1.6\" stroke=\"none\" fill=\"currentColor\"/><rect x=\"4.1000000000000005\" y=\"9.0\" width=\"4.6\" height=\"12\" rx=\"2.0909090909090904\" stroke=\"none\" fill=\"currentColor\"/><rect x=\"39.300000000000004\" y=\"9.0\" width=\"4.6\" height=\"12\" rx=\"2.0909090909090904\" stroke=\"none\" fill=\"currentColor\"/><circle cx=\"24\" cy=\"8\" r=\"4.6\" stroke=\"none\" fill=\"currentColor\"/><path d=\"M18.6 19.4 L15.6 15.6\" stroke-width=\"4.6\"/><path d=\"M29.4 19.4 L32.4 15.6\" stroke-width=\"4.6\"/><path d=\"M24 18.6 L24 28\" stroke-width=\"9.799999999999999\"/><path d=\"M21.4 28.6 L14.4 35 L16.6 44\" stroke-width=\"5.2\"/><path d=\"M26.6 28.6 L33.6 35 L31.4 44\" stroke-width=\"5.2\"/>", "legsB": "<circle cx=\"11\" cy=\"15.4\" r=\"4.2\" stroke=\"none\" fill=\"currentColor\"/><path d=\"M15.8 18 L30.4 24.4\" stroke-width=\"8.6\"/><path d=\"M30.4 24.6 L27.8 33.4 L28.4 43.4\" stroke-width=\"5.2\"/><path d=\"M17.8 19.6 L18.4 30.2\" stroke-width=\"4.4\"/><rect x=\"15.399999999999999\" y=\"28.1\" width=\"6\" height=\"13\" rx=\"2.727272727272727\" stroke=\"none\" fill=\"currentColor\"/><path d=\"M25.4 43.6 L32.8 43.6\" stroke-width=\"4\"/>"};

// 15.12: how to do every exercise, two short paragraphs each (Info sheet)
const HOWTO = {"squat":{"how":"Set the bar in the rack at about chest height. Step under it and rest it on the meaty part of your upper back, not on your neck. Grip the bar a bit wider than your shoulders. Stand up, take two steps back, and set your feet about shoulder width apart with your toes turned out a little. Take a big breath into your belly and brace. Sit down and back, knees moving out over your toes, until your thighs are at least level with your knees. Drive up through your whole foot and breathe out near the top.","tips":"You should feel this mostly in the front of your thighs, with your glutes working hard out of the bottom. Think chest up, knees out, and push the floor away. A common mistake is letting your knees cave in, so push them out in line with your toes. Another is your heels lifting, so keep your weight in the middle of your foot. Do not let your lower back round at the bottom. Start light, and always squat inside a rack with the safety bars set just below your lowest point."},"smith_squat":{"how":"Set the bar at shoulder height and step under it so it rests on your upper back. Place your feet about shoulder width apart and a small step in front of the bar. Grip the bar just wider than your shoulders. Stand up and twist the bar to unhook it. Breathe in and brace your stomach. Bend your knees and sit down until your thighs are level with the floor or a little lower. Push up through your whole foot and breathe out as you stand. Twist the bar back onto the hooks when you finish.","tips":"You should feel this in the front of your thighs, with less work for your lower back than a free squat. Keep your chest up and push your knees out over your toes. If your heels lift, your feet are too close to the bar, so move them a little forward. If your lower back hurts, you may be going too deep or leaning too far back. Do not lock your knees hard at the top. Before you start, set the safety stops just below your lowest point so the bar cannot trap you."},"leg_press":{"how":"Sit in the machine with your back and hips flat against the pad. Place your feet in the middle of the plate, about shoulder width apart, toes pointing slightly out. Hold the side handles. Push the plate up and unlock the safety handles. Breathe in and slowly lower the plate by bending your knees toward your chest. Go down until your knees are at about a right angle or a bit deeper, as long as your lower back stays on the pad. Push the plate back up through your whole foot and breathe out.","tips":"You should feel this in the front of your thighs, with some glute work at the bottom. Think slow on the way down and strong on the way up. The most common mistake is going so deep that your hips curl up and your lower back peels off the pad, so stop just before that happens. Another mistake is letting your knees fall inward, so keep them in line with your toes. Never lock your knees straight at the top. Always lock the safety handles back in place before you get out."},"leg_press_high":{"how":"Sit in the machine with your back and hips flat against the pad. Place your feet high on the plate, wider than your shoulders, with your toes turned out a little. Hold the side handles, push the plate up and unlock the safety handles. Breathe in and lower the plate slowly, letting your knees move out and toward your chest. Go as deep as you can while your lower back stays on the pad. Drive the plate back up through your heels and breathe out as you push.","tips":"You should feel this in your glutes and the back of your thighs much more than in the front. Think push through the heels and squeeze your glutes as you press. If you feel it mostly in your quads, move your feet a little higher. If your toes lift or your heels come off, slow down and press through the heels. Do not let your lower back round off the pad at the bottom. Never lock your knees at the top, and always lock the safety handles before you get out."},"bulgarian":{"how":"Stand about two steps in front of a flat bench, facing away from it. Hold a dumbbell in each hand at your sides. Reach one foot back and rest the top of it on the bench. Your front foot should be far enough forward that your knee stays roughly over your foot at the bottom. Breathe in and lower straight down until your back knee is just above the floor. Push up through your front heel and breathe out. Do all your reps on one leg, then switch.","tips":"You should feel this mostly in the front thigh and glute of your front leg. Think straight down and straight up, like an elevator. If you wobble, start with lighter dumbbells and fix your eyes on one spot ahead. If your front heel lifts, step your front foot further out. If the back leg does the work, keep most of your weight on the front foot. Remember the weight logged is per dumbbell and the reps are per leg. Use a weight you can control, because falling sideways is the main risk."},"leg_ext":{"how":"Sit in the machine and adjust the back pad so your knees line up with the machine's pivot point. Set the lower pad so it rests on the front of your ankles, just above your feet. Hold the side handles and sit tall with your back against the pad. Breathe out and straighten your legs by lifting the pad up until your knees are almost fully straight. Pause and squeeze at the top for one second. Breathe in and lower the pad slowly back down until your knees are bent at about a right angle.","tips":"You should feel this only in the front of your thighs, with a strong squeeze at the top. Think lift with your thighs, not your hips. A common mistake is swinging the weight up fast, so use a weight you can pause with at the top. Another is your hips lifting off the seat, so hold the handles and stay seated. Lower slowly, taking about two to three seconds. Do not let the weight stack slam between reps. If your knees ache, check that they line up with the pivot point."},"leg_curl":{"how":"Lie face down on the machine, or sit in it if it is a seated version. Line your knees up with the machine's pivot point. Set the pad so it sits on the back of your lower legs, just above your heels. Hold the handles and press your hips into the pad. Breathe out and curl your heels toward your glutes as far as you can. Squeeze for a moment at the top. Breathe in and slowly lower the pad until your legs are almost straight.","tips":"You should feel this in the back of your thighs, with a strong squeeze near the top. Think heels to glutes and hips glued down. The most common mistake is your hips lifting off the pad to help the weight up, so lower the weight and press your hips down. Another is dropping the weight fast, so take about three seconds on the way back. Point your toes up toward your shins to get a stronger curl. Do not let your legs lock out hard at the bottom, keep a tiny bend."},"rdl":{"how":"Hold the bar with both hands just outside your thighs, palms facing you. Stand tall with your feet about hip width apart and a soft bend in your knees. Pull your shoulders back and brace your stomach. Breathe in and push your hips straight back, letting the bar slide down close to your thighs and shins. Keep your back flat. Go down until you feel a strong stretch in the back of your thighs, usually around knee height or a little lower. Drive your hips forward to stand tall and breathe out.","tips":"You should feel a deep stretch and pull in the back of your thighs, and your glutes squeezing as you stand. Think hips back, bar close, and keep your back flat. The biggest mistake is rounding your back to reach lower, so stop as soon as your back wants to round. Another is bending your knees too much, which turns it into a squat. Do not let the bar drift away from your legs. Keep your neck in line with your back by looking at the floor a little ahead of you."},"good_morning":{"how":"Sit on the end of a flat bench with your feet flat on the floor, a little wider than your hips. Rest a light bar on your upper back, the same spot as a squat, and hold it with both hands. Sit tall and brace your stomach. Breathe in and lean your upper body forward from your hips, keeping your back flat. Go down as far as you can without your back rounding, often until your chest is close to your thighs. Breathe out and sit back up tall.","tips":"You should feel this in your lower back muscles, with a light stretch through the glutes. Think long, flat back and hinge from your hips. The biggest mistake is rounding your back as you lean, so only go as low as you can stay flat. Another is using too much weight, so start with an empty bar or even a broomstick. Keep your chest proud and your eyes looking a little ahead. Move slowly both ways, no bouncing at the bottom. This is a light exercise, never chase heavy weight here."},"hip_thrust":{"how":"Sit on the machine with your upper back against the pad, just below your shoulder blades. Place your feet flat on the platform, about hip width apart. At the top, your shins should be close to straight up and down. Set the hip pad or belt across the crease of your hips. Tuck your chin and keep your ribs down. Breathe out and drive your hips up through your heels until your body is flat from knees to shoulders. Squeeze hard at the top for one second. Breathe in and lower slowly.","tips":"You should feel this mainly in your glutes, with the hardest squeeze at the top. Think push through your heels and squeeze your glutes together. A common mistake is arching your lower back at the top, so keep your chin tucked and ribs down. If you feel it in the front of your thighs, move your feet a little further out. If you feel it in your hamstrings, move them a little closer. Do not bounce off the bottom. Keep the movement smooth so your lower back stays safe."},"abductor":{"how":"Sit in the machine with your back against the pad. Place the outside of your knees against the pads and your feet on the foot rests. Set the start width so your legs begin close together. Hold the side handles and lean your upper body forward a little. Breathe out and push your knees out to the sides as far as you can. Pause for a moment at the widest point. Breathe in and let your legs come back in slowly until the weights almost touch.","tips":"You should feel this on the side and top of your hips, in the upper glute area. Think knees out and squeeze the side of your hips. Leaning forward a little helps the glutes do more of the work. A common mistake is letting the legs snap back in fast, so take two or three seconds on the way in. Another is using so much weight that you only move a few centimetres, so pick a weight you can push wide. Do not let the stack slam between reps."},"calf_standing":{"how":"Step onto the machine with the balls of your feet on the edge of the platform and your heels hanging off. Place your shoulders under the pads and stand tall with your knees straight but not locked. Feet should be about hip width apart, toes pointing forward. Breathe in and lower your heels slowly as far down as you can for a full stretch. Breathe out and push up onto your toes as high as you can. Hold at the top for two seconds, then lower slowly.","tips":"You should feel this in the back of your lower legs, burning near the top of each rep. Think full stretch at the bottom and a tall, hard squeeze at the top. The most common mistake is bouncing quickly through short reps, so slow down and pause at both ends. Another is bending your knees to help push, so keep your legs straight. Push through your big toe, not the outside of your foot. Keep a firm grip on the handles so you do not slip off the platform."},"calf_seated":{"how":"Sit on the machine with the balls of your feet on the foot plate and your heels hanging off. Set the knee pad so it rests firmly on top of your thighs, just above your knees. Release the safety lever. Breathe in and lower your heels slowly as far as they will go. Breathe out and push up onto your toes as high as you can. Pause at the top for a second. Lower back down slowly all the way on every rep.","tips":"You should feel this low in your calves, closer to your ankles than standing raises. Because your knees are bent, this works the lower calf muscle more. Think all the way down, all the way up. A common mistake is doing fast, short bounces, so slow down and use the full range. Another is lifting your heels only halfway, so push until you are high on your toes. Keep your feet pointing straight ahead. Always put the safety lever back on before you take your feet off the plate."},"back_ext":{"how":"Set the hip pad so the top of it sits just below your hip bones, letting you bend freely at the hips. Hook your heels under the foot pads. Cross your arms over your chest or lightly behind your head. Start with your body in a straight line. Breathe in and lower your upper body forward slowly by bending at the hips. Go down until you feel a stretch in your lower back and hamstrings. Breathe out and rise back up until your body is straight again.","tips":"You should feel this in your lower back, glutes and the back of your thighs. Think rise up until straight, then stop. The most common mistake is swinging up past straight and arching your back, which squeezes your spine, so stop when your body forms a line. Another is moving fast with momentum, so go slow both ways. Keep your chin tucked and your neck in line with your back. When body weight gets easy, hold a light plate against your chest instead of going faster."},"lunge":{"how":"Stand tall with a dumbbell in each hand at your sides and your feet about hip width apart. Take a long step forward with one leg. Breathe in and lower your body until both knees are bent at about a right angle and your back knee is just above the floor. Keep your chest up. Breathe out and push through your front heel to stand, bringing your back foot forward into the next step. Keep walking, switching legs each step, until you finish the reps for each leg.","tips":"You should feel this in the front of your thighs and your glutes, on the front leg. Think long step, chest up, drop straight down. If you lean forward a lot or your front heel lifts, take a longer step. If you feel wobbly, slow down and keep your feet a little wider apart, like walking on train tracks, not a tightrope. Do not let your front knee cave inward. Reps are per leg. Make sure you have a clear path with nothing to trip over."},"neck_flex":{"how":"Lie face up on a flat bench with your head and neck just off the end. Fold a towel and place it on your forehead, then rest a light plate on the towel. Hold the plate gently with both hands to keep it in place. Let your head lower back slowly a short way, only as far as feels comfortable. Breathe out and bring your chin up toward your chest by curling your neck forward. Breathe in and lower back slowly. Keep the movement small and smooth.","tips":"You should feel this in the front of your neck. Think slow, small nods, chin toward chest. The biggest mistake is using a heavy plate or jerking your head, so start very light, even just a towel or no weight at all. Another is dropping your head back too far, so only go a short way past level. Keep your shoulders flat on the bench so your neck does the work. Your neck is delicate, so stop right away if you feel sharp pain or dizziness."},"neck_side":{"how":"Lie on your side on a flat bench with your head and neck just off the end. Fold a towel and place it on the side of your head, then rest a light plate on the towel. Hold the plate gently with your top hand. Let your head lower slowly toward the floor a short way. Breathe out and lift your ear up toward your top shoulder. Breathe in and lower back slowly. Finish your reps, then turn over and do the other side.","tips":"You should feel this along the side of your neck. Think slow, small lifts, ear toward shoulder. The most common mistake is using too much weight or moving fast, so start with a very light plate or just a towel. Another is rolling your body to help, so keep your shoulders still and stacked. Do the same reps on each side. Your neck is delicate, so move gently and stop right away if you feel sharp pain, tingling or dizziness."},"inc_smith_press":{"how":"Set an adjustable bench to about 30 degrees and place it under the Smith bar. Lie back so the bar is above your upper chest, just below your collarbone. Plant your feet flat on the floor. Grip the bar a little wider than your shoulders and pull your shoulder blades back and down. Twist the bar to unhook it. Breathe in and lower the bar slowly until it lightly touches just below your collarbone. Breathe out and press the bar back up until your arms are almost straight.","tips":"You should feel this in the upper part of your chest, with some front shoulder and triceps help. Think shoulder blades pinned back, chest up, and press up. A common mistake is bouncing the bar off your chest, so touch lightly and pause. Another is letting your elbows flare straight out to the sides, so keep them about 45 degrees from your body. If you feel it mostly in your shoulders, lower the bench angle a little. Set the safety stops just above your chest before you start."},"inc_db_press":{"how":"Set an adjustable bench to about 30 degrees. Sit down with a dumbbell resting on each thigh. Lie back and use your knees to help lift the dumbbells up beside your chest. Plant your feet flat on the floor and pull your shoulder blades back and down. Start with your arms pressed up above your upper chest. Breathe in and lower the dumbbells slowly, elbows about 45 degrees from your body, until they are level with your chest. Breathe out and press them back up.","tips":"You should feel this in your upper chest, with some help from your front shoulders and triceps. Think lower slowly, deep stretch, then press up and slightly in. A common mistake is flaring your elbows straight out, which strains the shoulders, so keep them tucked at about 45 degrees. Another is cutting the range short, so lower until you feel a good stretch. Do not clank the dumbbells together at the top. The weight logged is per dumbbell. When done, bring them to your chest and sit up with them on your thighs."},"flat_db_press":{"how":"Sit on a flat bench with a dumbbell resting on each thigh. Lie back and use your knees to help lift the dumbbells beside your chest. Plant your feet flat on the floor. Pull your shoulder blades back and down into the bench, and keep them there the whole set. Press the dumbbells up above your chest. Breathe in and lower them slowly, elbows about 45 degrees from your body, until they are level with your chest. Breathe out and press them back up.","tips":"You should feel this across the middle of your chest, with your triceps helping. Think shoulder blades squeezed down into the bench, then push the dumbbells up and slightly together. A common mistake is letting your shoulders roll forward at the top, so keep your shoulder blades pinned. Another is flaring your elbows wide, so keep them at about 45 degrees. Lower slowly, taking about two seconds. Do not drop the dumbbells to the sides at the end. Bring them to your chest and sit up with them."},"mach_inc_press":{"how":"Adjust the seat so the handles start level with your upper chest. Sit with your back flat against the pad and your feet flat on the floor. Grip the handles with your palms facing down or in, depending on the machine. Pull your shoulder blades back and down. Breathe out and press the handles forward until your arms are almost straight. Breathe in and let the handles come back slowly until you feel a stretch across your chest.","tips":"You should feel this in your upper chest, with your front shoulders and triceps helping. Think chest up, shoulders down, and push through your palms. If you feel it mostly in your shoulders, the seat is likely too low, so raise it so the handles start at upper chest height. A common mistake is letting your shoulders lift off the pad, so keep your back flat. Another is letting the weight snap back, so control the return for about two seconds. Do not lock your elbows hard at the end."},"mach_inc_fly":{"how":"Adjust the seat so the handles line up with your upper chest. Sit with your back flat against the pad and your feet on the floor. Grab the handles with a slight bend in your elbows, and keep that same bend the whole time. Pull your shoulder blades back. Breathe out and bring your hands together in a wide hugging motion, moving them up and in. Squeeze for one second where your hands meet. Breathe in and let your arms open back out slowly until you feel a stretch.","tips":"You should feel this in your upper chest, with a strong squeeze when your hands come together. Think hug a big tree and squeeze your chest. Keep soft elbows, but do not let them bend more and more, or it turns into a press. A common mistake is opening too far back at the stretch, which strains the front of the shoulder, so stop when your hands are level with your body. Another is rushing, so take two seconds on the way back. Keep your back on the pad."},"cable_fly_low":{"how":"Set both cable pulleys to the lowest position and attach a handle to each. Grab one handle in each hand and step forward into the middle so there is tension on the cables. Stand with one foot slightly in front of the other and lean forward just a little. Start with your arms down and out to the sides, palms facing forward, elbows slightly bent. Breathe out and sweep your hands up and in until they meet in front of you at about chin height. Breathe in and lower slowly.","tips":"You should feel this in the upper part of your chest, near your collarbones. Think scoop up and in, hands finishing at chin height. Keep a slight bend in your elbows the whole time. A common mistake is pulling with your arms and turning it into a curl, so keep the elbow angle fixed. Another is shrugging your shoulders up as your hands rise, so keep your shoulders down and back. Lower slowly and feel the stretch. Stand steady with a split stance so the cables do not pull you off balance."},"pec_deck":{"how":"Adjust the seat so the handles are level with the middle of your chest. Sit with your back flat against the pad and feet on the floor. Grab the handles, or place your forearms on the pads, with a slight bend in your elbows. Pull your shoulder blades back. Breathe out and bring the handles together in front of your chest in a hugging motion. Squeeze for a full second in the middle. Breathe in and let your arms open back out slowly until you feel a stretch.","tips":"You should feel this across your chest, strongest when your hands meet. Think squeeze your chest together, not push with your arms. A common mistake is slamming the pads together, so bring them in under control and pause. Another is letting your shoulders roll forward, so keep your back on the pad and chest up. Do not let your arms swing too far back at the stretch, stop when your hands are level with your body. Control the return for about two seconds so the weight stack does not crash."},"flat_smith":{"how":"Place a flat bench under the Smith bar. Lie back so the bar is right above the nipple line of your chest. Plant your feet flat on the floor. Grip the bar a little wider than your shoulders. Squeeze your shoulder blades back and down into the bench. Twist the bar to unhook it. Breathe in and lower the bar slowly until it lightly touches your chest at the nipple line. Breathe out and press it back up until your arms are almost straight.","tips":"You should feel this across the middle of your chest, with your triceps and front shoulders helping. Think shoulder blades squeezed back, chest up, and press the bar away. A common mistake is letting the bar touch too high near your neck, so check the bench position before you start. Another is flaring your elbows straight out, so keep them about 45 degrees from your body. Do not bounce the bar off your chest. Always set the safety stops just above your chest so the bar cannot pin you."},"dip":{"how":"Grab the parallel bars and jump or step up so your arms are straight and holding your body up. Bend your knees and cross your ankles behind you. Lean your upper body forward a little to put the work on your chest. Breathe in and lower yourself slowly by bending your elbows, letting them go back and slightly out. Stop when your upper arms are level with the floor. Breathe out and push yourself back up until your arms are straight again.","tips":"You should feel this in your lower chest, with your triceps and front shoulders helping. Think lean forward, lower slowly, then push the bars down and away. The most common mistake is going too deep, which can strain the front of your shoulders, so stop when your upper arms are level. Another is swinging or kicking, so keep your body still. If you cannot do clean reps yet, use an assisted dip machine. Keep your shoulders down away from your ears, not shrugged up."},"pushup":{"how":"Place your hands on the floor a little wider than your shoulders, fingers pointing forward. Step your feet back so your body forms one straight line from your head to your heels. Squeeze your glutes and brace your stomach. Breathe in and lower your chest toward the floor, elbows going back at about 45 degrees from your body. Go down until your chest is just above the floor. Breathe out and push the floor away until your arms are straight again.","tips":"You should feel this in your chest, with your triceps and front shoulders helping. Think one straight plank, chest to the floor, then push the floor away. The most common mistake is letting your hips sag, so squeeze your glutes and stomach the whole time. Another is sticking your hips up high, so keep a straight line. Do not flare your elbows straight out to the sides. If full reps are too hard, put your hands on a bench. Keep your neck in line, looking at the floor."},"preacher_curl":{"how":"Adjust the seat so your armpits rest on the top of the angled pad. Sit down and lay the back of your upper arm flat on the pad. Hold a dumbbell with your palm facing up. Start with your arm almost straight but not fully locked. Breathe out and curl the dumbbell up toward your shoulder, keeping your upper arm flat on the pad. Squeeze at the top. Breathe in and lower the dumbbell slowly until your arm is almost straight again.","tips":"You should feel this in the front of your upper arm, especially near the bottom of each rep. Think upper arm glued to the pad, only the forearm moves. The most common mistake is lifting your elbow or shoulders off the pad to swing the weight, so pick a lighter dumbbell. Another is dropping fast at the bottom, so lower slowly for about three seconds. Do not fully lock out at the bottom, because the stretched position puts strain on the elbow. Stop just before your arm goes straight."},"incline_curl":{"how":"Set an incline bench to about 45 degrees. Sit back with your head and upper back on the pad and a dumbbell in each hand. Let your arms hang straight down behind your body, palms facing forward. Keep your upper arms still. Breathe out and curl both weights up by bending only at the elbows. Stop when your forearms are close to straight up and down. Breathe in and lower slowly until your arms are fully straight again, with a deep stretch at the bottom.","tips":"You should feel a big stretch in the front of your upper arm at the bottom and a hard squeeze in your biceps at the top. Think elbows stay behind you, curl with your pinkies slightly higher, and take three seconds on the way down. A common mistake is letting your elbows swing forward to finish the rep. Fix it by going lighter. Another mistake is lifting your head and shoulders off the pad. Start light, because the stretch puts a lot of load on the elbow and shoulder."},"db_curl":{"how":"Stand tall with your feet about hip-width apart and a dumbbell in each hand. Let your arms hang by your sides with your palms facing forward. Pin your elbows to your sides and brace your stomach. Breathe out and curl the weights up toward your shoulders, bending only at the elbows. Squeeze at the top for a moment. Breathe in and lower the weights slowly until your arms are fully straight. You can curl both arms together or one at a time.","tips":"You should feel your biceps working hard, not your shoulders or lower back. Keep your elbows still at your sides, turn your little finger up a little at the top, and lower slowly, because the lowering half builds the arm. The most common mistake is swinging your body to get the weight up. Fix it by standing against a wall or using lighter dumbbells. Another mistake is cutting the bottom short, so straighten your arms fully. Keep your wrists straight to protect them."},"rope_hammer":{"how":"Attach a rope to the low pulley of a cable machine. Stand facing the machine, about half a step back, feet hip-width apart. Hold one end of the rope in each hand with your thumbs pointing up and your palms facing each other. Pin your elbows to your sides. Breathe out and curl the rope up toward your shoulders, keeping your thumbs up the whole way. Squeeze at the top. Breathe in and lower slowly until your arms are straight.","tips":"You should feel the outer side of your upper arm and the top of your forearm working, which builds arm thickness. Keep your thumbs pointing up, elbows glued to your sides, and pull the rope ends apart slightly at the top. A common mistake is leaning back to lift more weight. Fix it by standing tall and choosing a lighter weight. Another mistake is letting the weight stack slam at the bottom, so control the lowering. Keep your wrists straight so they do not bend back."},"cable_curl":{"how":"Attach a straight or EZ bar to the low pulley of a cable machine. Stand facing the machine, feet hip-width apart, and hold the bar with your palms facing up, hands about shoulder-width apart. Step back slightly so the cable is tight. Pin your elbows to your sides. Breathe out and curl the bar up toward your chest. Stop just short of the top, where the pull is still on. Breathe in and lower slowly until your arms are straight.","tips":"You should feel steady pull on your biceps the whole set, because the cable never lets the tension drop. Keep your elbows still, stop just before the top so the muscle keeps working, and lower slowly for two to three seconds. A common mistake is letting your elbows drift forward at the top, which takes work off the biceps. Fix it by keeping your upper arms by your sides. Another mistake is rocking your hips. Brace your stomach and keep your wrists straight to protect them."},"hammer_curl":{"how":"Stand tall with your feet hip-width apart and a dumbbell in each hand. Let your arms hang by your sides with your palms facing your legs and your thumbs pointing forward. Pin your elbows to your sides and brace your stomach. Breathe out and curl the weights up toward your shoulders, keeping your thumbs up the whole way. Squeeze at the top. Breathe in and lower slowly until your arms are fully straight. You can lift both arms together or one at a time.","tips":"You should feel the outer part of your upper arm and the top of your forearm working. Keep your thumbs pointing up the whole time, elbows still, and lower slowly. A common mistake is swinging the weights up with your body. Fix it by standing tall and going a little lighter. Another mistake is letting the dumbbells cross over your body, so curl them straight up beside you. Keep your wrists in line with your forearms so they do not bend."},"tri_overhead":{"how":"Attach a rope to a cable set at about head height or lower. Hold the rope ends, turn around so you face away from the machine, and step forward into a split stance. Lean forward slightly. Bring your hands behind your head with your elbows bent and pointing forward. Breathe out and straighten your arms forward and up until they are almost locked. Breathe in and bend your elbows slowly, letting your hands go back behind your head for a full stretch.","tips":"You should feel a deep stretch along the back of your upper arm at the bottom, which is what makes this move so good. Keep your elbows pointing forward and close to your head, move only at the elbow, and pause in the stretch. A common mistake is letting your elbows flare out wide. Fix it by using a lighter weight. Another mistake is arching your lower back, so brace your stomach and keep your ribs down. Ease into the stretch to protect your elbows."},"tri_pushdown":{"how":"Attach a straight or V-shaped bar to the high pulley of a cable machine. Stand facing the machine, feet hip-width apart, and hold the bar with your palms facing down. Lean forward just a little. Pin your elbows to your sides with your forearms about level with the floor. Breathe out and push the bar down until your arms are fully straight. Squeeze for a moment. Breathe in and let the bar come back up slowly until your forearms are level again.","tips":"You should feel the back of your upper arms doing all the work. Keep your elbows pinned to your sides, move only your forearms, and lock your arms out fully at the bottom. The most common mistake is letting your elbows move forward and back, which turns it into a shoulder move. Fix it by using less weight. Another mistake is leaning over the bar and pushing with your body. Stand tall with your stomach braced. Keep your wrists straight so they stay safe."},"rope_pushdown":{"how":"Attach a rope to the high pulley of a cable machine. Stand facing the machine, feet hip-width apart, and hold the rope ends with your thumbs on top. Lean forward slightly. Pin your elbows to your sides with your forearms about level with the floor. Breathe out and push the rope down, spreading the two ends apart at the bottom as your arms straighten fully. Squeeze hard. Breathe in and let the rope rise slowly until your forearms are level again.","tips":"You should feel a strong squeeze on the outer back of your upper arms at the bottom. Keep your elbows pinned, push down then out, and hold the squeeze for a second. A common mistake is letting your elbows drift forward or flare as you push. Fix it by going lighter and keeping your upper arms still. Another mistake is cutting the bottom short, so straighten your arms fully every rep. Control the way up so the stack does not yank your arms."},"skullcrusher":{"how":"Lie on a flat bench with your feet flat on the floor and a dumbbell in each hand. Press the weights straight up over your chest with your palms facing each other. Now tilt your upper arms back a little so your elbows point up and slightly back. Breathe in and bend your elbows slowly, lowering the dumbbells down beside and behind your head. Stop when you feel a good stretch. Breathe out and straighten your arms back to the start.","tips":"You should feel the back of your upper arms stretching at the bottom and working hard on the way up. Lower behind your head, not to your face, keep your elbows pointing up, and move only at the elbow. A common mistake is letting your elbows flare out to the sides. Fix it by keeping them shoulder-width apart and using lighter weights. Another mistake is moving your upper arms back and forth. Lower slowly and stay in control so the weights stay well away from your face."},"reverse_curl":{"how":"Stand tall with your feet hip-width apart and a dumbbell in each hand. Let your arms hang by your sides with your palms facing behind you, so your grip is palms down. Pin your elbows to your sides. Breathe out and curl the weights up toward your shoulders, keeping your palms facing down and your wrists straight. Squeeze at the top. Breathe in and lower slowly until your arms are fully straight.","tips":"You should feel the top of your forearms and the outer part of your upper arm working. Go lighter than you think, keep your wrists flat and in line with your forearms, and keep your elbows still. A common mistake is letting your wrists bend down as you lift. Fix it by using less weight and squeezing the handle firmly. Another mistake is swinging your body. Stand tall and move slowly. Stop if you feel sharp pain in your wrist or elbow."},"wrist_curl":{"how":"Sit on the end of a bench with your feet flat. Hold a dumbbell in each hand with your palms facing up. Rest your forearms on your thighs so your wrists hang just past your knees. Breathe in and let the weights roll down slowly as your wrists bend toward the floor. Breathe out and curl your wrists up as high as you can, keeping your forearms flat on your legs. Squeeze at the top, then lower again. This is a small movement.","tips":"You should feel a burn in the inside of your forearms. Keep your forearms glued to your thighs, move only at the wrist, and use the full small range from fully down to fully up. A common mistake is lifting your forearms off your legs to help the weight up. Fix it by going lighter. Another mistake is moving too fast. Use slow, smooth reps. Start light, because wrists are small joints and do not like heavy jerks."},"pullup":{"how":"Grab the bar with your palms facing away from you, hands a bit wider than your shoulders. Hang with your arms fully straight in a dead hang. Squeeze your stomach and keep your legs still, crossed or straight. Breathe out and pull yourself up by driving your elbows down toward your ribs. Keep going until your chin is clearly over the bar. Breathe in and lower yourself slowly all the way back to a full dead hang before the next rep.","tips":"You should feel your lats, the big muscles down the sides of your back, doing most of the work. Start each rep by pulling your shoulders down, think elbows to your back pockets, and lower slowly. A common mistake is half reps that stop short of the bar or the bottom. Fix it by doing fewer full reps. Another mistake is kicking or swinging. If you swung to get up, count that set as a cheat set. Never drop fast into the bottom, so your shoulders stay safe."},"chinup":{"how":"Grab the bar with your palms facing you, hands about shoulder-width apart. Hang with your arms fully straight in a dead hang. Squeeze your stomach and keep your legs still. Breathe out and pull yourself up by driving your elbows down toward your sides. Keep going until your chin is clearly over the bar. Breathe in and lower yourself slowly back down to a full dead hang before the next rep.","tips":"You should feel your lats along the sides of your back and your biceps working together. Pull your shoulders down before you bend your arms, keep your chest up toward the bar, and lower slowly for two to three seconds. A common mistake is stopping halfway down. Fix it by returning to a full dead hang each rep. Another mistake is swinging your legs to get up. Keep your body still and do fewer clean reps. Avoid dropping fast at the bottom to protect your elbows and shoulders."},"pulldown":{"how":"Sit at the lat pulldown machine and set the thigh pad so your legs are locked in snugly. Grab the bar with your palms facing away, hands a bit wider than your shoulders. Sit tall with your chest up and lean back just slightly. Breathe out and pull the bar down to the top of your chest by driving your elbows down toward your sides. Squeeze for a moment. Breathe in and let the bar rise slowly until your arms are fully straight.","tips":"You should feel your lats, along the sides of your back, pulling the weight. Think about driving your elbows down, not back, keep your chest up, and let your arms stretch fully at the top. A common mistake is leaning way back and turning it into a row. Fix it by staying almost upright. Another mistake is pulling the bar behind your neck, so always pull to the front. Do not let the weight yank you up, so control every rep on the way up."},"pulldown_close":{"how":"Attach a close neutral-grip handle, where your palms face each other, to the lat pulldown. Sit down and set the thigh pad so your legs are held snugly. Grab the handle and sit tall with your chest up. Lean back just a touch. Breathe out and pull the handle down to the bottom of your chest, driving your elbows down and close to your sides. Squeeze. Breathe in and let it rise slowly until your arms are fully straight and you feel a stretch.","tips":"You should feel your lats working low down near your waist and a stretch under your armpits at the top. Lead with your elbows, keep your chest up to meet the handle, and pause for a second at the bottom. A common mistake is rocking your body back and forth to move the weight. Fix it by using less weight and staying still. Another mistake is shrugging your shoulders up at the top. Keep them down and away from your ears to protect your shoulders."},"rope_pullover":{"how":"Attach a rope to the high pulley of a cable machine. Hold the rope ends, step back a couple of steps and hinge forward at your hips with a flat back. Start with your arms out in front of you at about head height, almost straight with a soft bend in your elbows. Breathe out and sweep the rope down in an arc until your hands reach your thighs. Squeeze. Breathe in and let your arms rise back up slowly until you feel a stretch.","tips":"You should feel your lats doing the work, not your triceps or chest. Keep your elbows soft but fixed, sweep in a big arc, and control the way up. This is not a heavy move, so pick a weight you can move smoothly. A common mistake is bending your elbows and turning it into a pushdown. Fix it by using less weight. Another mistake is rounding your back. Keep your back flat and your stomach braced so your lower back stays safe."},"chest_sup_row":{"how":"Set an incline bench to about 30 to 45 degrees. Lie face down with your chest on the pad and your feet on the floor. Hold a dumbbell in each hand with your arms hanging straight down. Breathe out and row the weights up by pulling your elbows back past your body. Squeeze your shoulder blades together at the top. Breathe in and lower slowly until your arms are straight and your shoulders stretch forward.","tips":"You should feel your upper and middle back working, between and around your shoulder blades. Keep your chest on the pad, pull with your elbows, and pause for a second at the top. Because the bench holds you, there is zero strain on your lower back. A common mistake is lifting your chest off the pad to jerk the weight up. Fix it by going lighter. Another mistake is shrugging your shoulders up. Keep your neck relaxed and your shoulders down."},"cable_row":{"how":"Sit at the seated cable row machine with your feet on the footplate and your knees slightly bent. Hold the neutral-grip handle, palms facing each other. Sit tall with your chest up and your arms straight in front of you. Breathe out and pull the handle to your belly button, driving your elbows back close to your body. Squeeze your shoulder blades together. Breathe in and let your arms straighten slowly, letting your shoulders reach forward a little for a stretch.","tips":"You should feel your middle and upper back squeezing at the end of each pull. Keep your chest up, pull with your elbows, and pause for a second when the handle touches your stomach. A common mistake is rocking your whole body back and forth. Fix it by using less weight and keeping your body still. Another mistake is rounding your lower back at the front. Stay tall from your hips. Keep your stomach braced so your lower back stays safe."},"db_row":{"how":"Put your left knee and left hand on a flat bench. Plant your right foot on the floor beside the bench. Keep your back flat, about level with the floor. Hold a dumbbell in your right hand with your arm hanging straight down. Breathe out and pull the dumbbell up toward your hip, keeping your elbow close to your body. Squeeze at the top. Breathe in and lower it slowly until your arm is straight. Finish all reps, then switch sides.","tips":"You should feel your upper back and the side of your back working. Pull toward your hip, not your chest, think elbow to back pocket, and keep your shoulders level. A common mistake is twisting your body open to heave the weight up. Fix it by going lighter and keeping your hips and shoulders square to the floor. Another mistake is rounding your back. Keep it flat with your stomach braced. Let the bench take your weight so your lower back stays safe."},"straight_arm":{"how":"Attach a straight bar or rope to the high pulley of a cable machine. Stand facing it, step back, and hinge forward a little at your hips. Hold the bar with your palms facing down and your arms almost locked out in front of you at head height. Breathe out and sweep the bar down in an arc until it touches your thighs. Squeeze. Breathe in and let the bar rise slowly back up until you feel a stretch under your arms.","tips":"You should feel your lats, along the sides of your back, doing all the work. Keep your arms almost locked, push down with your palms, and squeeze hard when the bar reaches your thighs. A common mistake is bending your elbows, which turns it into a triceps pushdown. Fix it by going lighter. Another mistake is bending far forward and using your body weight. Keep your torso still and your stomach braced. Control the way up so your shoulders stay safe."},"y_raise":{"how":"Set an incline bench to about 30 to 45 degrees. Lie face down with your chest on the pad. Hold a light dumbbell in each hand with your arms hanging straight down and your thumbs pointing up. Breathe out and raise your arms up and out in front of you in a Y shape, until they are in line with your body. Hold for a moment. Breathe in and lower them slowly back down.","tips":"You should feel the middle of your back and the lower part of your traps working, not the top of your shoulders. Keep your thumbs up, pull your shoulder blades down and back, and pause at the top. Use light dumbbells, even 2 to 5 kg is plenty. A common mistake is shrugging your shoulders up to your ears. Fix it by going lighter and thinking shoulders down. Another mistake is swinging. Move slowly so your shoulders stay healthy."},"shrug":{"how":"Stand tall with your feet hip-width apart and a heavy dumbbell in each hand. Let your arms hang straight by your sides with your palms facing your legs. Keep your chest up and your arms straight. Breathe out and lift your shoulders straight up toward your ears as high as you can. Hold the squeeze for a second. Breathe in and lower your shoulders slowly all the way down for a full stretch.","tips":"You should feel the traps, the muscles between your neck and shoulders, squeezing hard at the top. Go straight up and down, hold each rep at the top, and let your shoulders drop fully at the bottom. A common mistake is rolling your shoulders in circles. Fix it by moving only up and down. Another mistake is bending your elbows to pull the weight. Keep your arms straight like hooks. Keep your head still and looking forward to protect your neck."},"cable_ohp_1arm":{"how":"Set a cable to the low pulley and attach a single handle. Stand side-on or facing away, feet about shoulder-width apart, and bring the handle up to your shoulder with your palm facing forward or in. Brace your stomach and squeeze your bum. Breathe out and press the handle straight up until your arm is straight above you. Breathe in and lower it slowly back to your shoulder. Finish all reps, then switch arms.","tips":"You should feel the front and side of your shoulder working, with your stomach working to keep you steady. Press straight up, keep your wrist stacked over your elbow, and stand tall without leaning. A common mistake is leaning your body away from the working arm. Fix it by using less weight and bracing harder. Another mistake is arching your lower back. Keep your ribs down and your bum squeezed. Do the same reps on both arms so they stay even."},"bb_ohp":{"how":"Set the bar in a rack at about shoulder height. Grab it with your hands just outside your shoulders, palms facing forward. Unrack it so it rests on the front of your shoulders, elbows slightly in front of the bar. Stand with your feet hip-width apart. Squeeze your bum, brace your stomach, and keep your ribs down. Take a big breath, then press the bar straight up, moving your head back slightly so the bar passes your face. Lock out overhead and breathe out. Lower it slowly back to your shoulders.","tips":"You should feel your shoulders and triceps pushing, with your whole body tight. Squeeze your bum and keep your ribs down so your lower back does not arch, push your head through once the bar passes your face, and keep the bar path straight. A common mistake is leaning back to push. Fix it by using less weight. Another mistake is pressing the bar out in front of you. Keep it over your middle foot. Always use a rack so you never have to lift the bar from the floor."},"db_ohp":{"how":"Set a bench upright, at or just below straight up. Sit with your back flat against the pad and your feet flat on the floor. Hold a dumbbell in each hand at shoulder height, palms facing forward, elbows slightly in front of your body. Breathe out and press the weights straight up until your arms are almost locked above your head. Breathe in and lower them slowly back down to shoulder height. The weight you log is per dumbbell.","tips":"You should feel your shoulders working, mostly the front and sides, with your triceps helping. Keep your back flat on the bench, press up and slightly in, and lower to about chin height for a full range. A common mistake is arching your back off the pad to push more weight. Fix it by going lighter. Another mistake is flaring your elbows straight out to the sides. Keep them a little forward. Get the weights to your shoulders carefully before you start."},"cable_lat_raise":{"how":"Attach an ankle cuff to the low pulley and wrap it around your wrist. Stand side-on to the machine with the cable running behind your body. Step away so the cable is tight. Hold the machine with your free hand for balance. With a slight bend in your elbow, breathe out and raise your arm out to the side, leading with your elbow, until it reaches shoulder height. Breathe in and lower it slowly. Finish all reps, then switch arms.","tips":"You should feel the side of your shoulder burning, not your traps or neck. Lead with your elbow, think about reaching out wide, not up, and stop at shoulder height. The cuff takes your grip out of it so your shoulder does all the work. A common mistake is shrugging as you lift. Fix it by keeping your shoulder down and using less weight. Another mistake is leaning away to swing it up. Stay still and move slowly to keep your shoulder joint safe."},"db_lat_raise":{"how":"Stand tall with your feet hip-width apart and a light dumbbell in each hand. Let your arms hang by your sides with a slight bend in your elbows. Lean forward just a little. Breathe out and raise your arms out to the sides, leading with your elbows, until they reach shoulder height. Pause for a moment. Breathe in and lower the weights slowly back down to your sides.","tips":"You should feel the side of your shoulders burning. Lead with your elbows, keep your little finger level with your thumb or a touch higher, and stop at shoulder height. The most common mistake is swinging the weights up with your body. Fix it by picking lighter dumbbells and moving slowly. Another mistake is shrugging your shoulders up to your ears. Keep them down. Lifting much higher than shoulder height or swinging hard can strain your shoulder, so stay controlled."},"rev_pec_deck":{"how":"Sit facing the pec deck machine with your chest against the pad. Set the seat so the handles are at shoulder height. Set the arms to the reverse position. Grab the handles with your palms facing in or down and your arms almost straight in front of you. Breathe out and push your arms out and back in a wide arc until they are in line with your body. Pause. Breathe in and let your arms return slowly to the front.","tips":"You should feel the back of your shoulders working, not the middle of your back. Push out with the back of your shoulder, not by squeezing your shoulder blades together, keep your arms almost straight, and pause at the end. A common mistake is pinching your shoulder blades, which moves the work to your upper back. Fix it by using less weight and thinking about reaching wide. Another mistake is jerking the handles. Keep your chest on the pad and move slowly to protect your shoulders."},"face_pull":{"how":"Set a cable pulley at about head height and clip on a rope. Grab the rope ends with your palms facing down. Step back until your arms are straight and the weight lifts off the stack. Stand tall with a soft bend in your knees. Breathe out as you pull the rope toward your forehead, splitting the ends apart and driving your elbows high and wide. Finish with your knuckles pointing up at the ceiling. Hold for one second, then breathe in as you let your arms go straight again.","tips":"You should feel this in the back of your shoulders and between your shoulder blades. Think about pulling the rope apart, not just back. Keep your elbows at least as high as your hands. Turn your knuckles to the ceiling at the end, which keeps your shoulders back. A common mistake is leaning back and using your body to yank the weight. Fix it by going lighter and standing still. Another mistake is shrugging up to your ears, so keep your neck long. Use a light weight and smooth reps to protect your shoulders."},"plank":{"how":"Lie face down on the floor. Put your forearms on the ground with your elbows right under your shoulders. Stretch your legs back and rest on your toes, feet about hip width apart. Lift your body off the floor so you make one straight line from your head to your heels. Squeeze your glutes and pull your ribs down toward your hips. Look at the floor just in front of your hands. Breathe slowly and steadily the whole time. Hold for the full time, then lower your knees to rest.","tips":"You should feel your stomach working hard, with some work in your glutes and shoulders too. Squeeze your glutes like you are holding a coin. Tuck your ribs down so your lower back stays flat. Push the floor away with your forearms. The most common mistake is letting your hips sag, which puts stress on your lower back. Another is pushing your hips up high, which makes it too easy. Use a mirror or a video to check your line. Stop the set if your lower back starts to ache."},"hang_leg_raise":{"how":"Grab a pull-up bar with an overhand grip, hands about shoulder width apart. Hang with your arms straight and your feet off the floor. Pull your shoulders down a little so you are not hanging loose. Breathe out and curl your hips up as you lift your legs. Bend your knees if straight legs are too hard. Bring your knees or feet up until your hips roll forward and your lower back rounds. Pause for a second. Breathe in as you lower your legs slowly until they hang straight again, without swinging.","tips":"You should feel this deep in your lower stomach, not mostly in the front of your hips. Think about curling your hips up toward your chest, not just lifting your legs. Lower your legs slowly, taking two to three seconds. The most common mistake is swinging. Fix it by pausing at the bottom of each rep until your body is still. Another mistake is only lifting your legs to hip height, which works the hip muscles more than the abs. Use straps if your grip gives out first. Get down from the bar carefully."},"cable_crunch":{"how":"Set a cable pulley up high and clip on a rope. Kneel facing the machine, about a step away. Hold the rope ends beside your head. Sit your hips back a little so they stay above your knees. Breathe out hard as you round your spine and bring your elbows down toward your knees. Keep your hips still the whole time. Squeeze your stomach at the bottom for one second. Breathe in as you slowly uncurl and let the cable pull you back up to the start.","tips":"You should feel a strong squeeze in your stomach, from just under your chest down to your belly button. Think about bringing your ribs toward your hips. Keep your hands locked by your head so your arms do not pull the weight. The most common mistake is rocking your hips back and forth, which turns it into a hip move. Fix it by keeping your hips frozen in place. Another mistake is going too heavy and pulling with your arms. Pick a weight you can control. Put a mat under your knees for comfort."},"bb_bench":{"how":"Lie on a flat bench with your eyes under the bar. Plant your feet flat on the floor. Grab the bar a bit wider than shoulder width. Pinch your shoulder blades together and down, and keep a small arch in your upper back. Lift the bar off the rack and hold it over your shoulders with straight arms. Breathe in and lower the bar slowly until it touches your mid chest. Keep your elbows angled slightly in toward your body. Breathe out as you press the bar back up to straight arms.","tips":"You should feel this in your chest, with help from the front of your shoulders and your triceps. Push your feet into the floor to stay tight. Keep your shoulder blades pinched the whole set. Press the bar up and slightly back over your shoulders. A common mistake is flaring your elbows straight out to the sides, which can hurt your shoulders. Tuck them in a little. Another is bouncing the bar off your chest, so touch softly. Always use a spotter or set the safety bars just under chest height."},"inc_bb_bench":{"how":"Set the bench at about 30 degrees. Lie back with your eyes under the bar and plant your feet flat on the floor. Grab the bar a bit wider than shoulder width. Pinch your shoulder blades back and down. Lift the bar off the rack and hold it over your upper chest with straight arms. Breathe in and lower the bar slowly until it touches just under your collarbone. Keep your forearms straight up and down. Breathe out as you press the bar back up to straight arms.","tips":"You should feel this in your upper chest, near your collarbone, with some front shoulder and triceps. Keep the bench low, about 30 degrees, since a steeper bench turns it into a shoulder press. Keep your shoulder blades pinched and your chest up. The most common mistake is lowering the bar too low on your chest. Fix it by aiming just under the collarbone. Another mistake is lifting your hips off the bench to push more weight. Keep your glutes down. Use a spotter or safety bars on every heavy set."},"mach_chest_press":{"how":"Set the seat so the handles line up with your mid chest. Sit with your back flat on the pad and your feet flat on the floor. Grab the handles with the grip the machine gives you. Pinch your shoulder blades back. Breathe out as you push the handles forward until your arms are almost straight. Do not lock your elbows hard. Breathe in as you let the handles come all the way back slowly, until you feel a full stretch across your chest. Then press again.","tips":"You should feel your chest working, especially the stretch at the back of each rep. Keep your back and head on the pad the whole time. Think about squeezing your arms together as you push. Let the handles come all the way back for a full stretch, but stay in control. A common mistake is cutting the reps short. Another is letting your shoulders roll forward at the front. Keep them pinned back. Set the seat height right before your first set, since a bad height can strain your shoulders."},"cable_fly_mid":{"how":"Set both cable pulleys at shoulder height and attach single handles. Grab one handle in each hand and take a step forward so the cables pull your arms back. Stand with one foot in front of the other for balance. Keep a soft bend in your elbows. Breathe out as you bring your hands together in front of your chest in a wide hugging arc. Squeeze where your hands meet for one second. Breathe in as you open your arms slowly until you feel a stretch across your chest.","tips":"You should feel your chest squeezing as your hands come together and stretching as they open. Picture hugging a big tree. Keep the bend in your elbows the same the whole rep, so your arms move like one piece. Squeeze hard where your hands meet. A common mistake is bending and straightening your elbows, which turns it into a press. Another is going so heavy that your shoulders roll forward. Use a weight you can hold for a pause. Do not let the cables yank your arms back too far."},"cable_fly_high":{"how":"Set both cable pulleys up high and attach single handles. Grab one in each hand and step forward so your arms are pulled up and back. Stand with one foot in front of the other and lean forward a little. Keep a soft bend in your elbows. Breathe out as you sweep your hands down and together in a wide arc. Finish with your hands in front of your belly button. Squeeze for one second. Breathe in as you let your arms rise back up slowly until you feel a stretch.","tips":"You should feel this in the lower part of your chest. Think about pulling your hands down and in, toward your belly button. Keep the bend in your elbows the same from start to finish. Keep your chest up and proud. A common mistake is letting your shoulders round forward, which takes the work off your chest. Another is using your body weight to pull the cables down. Stand steady and use a weight you can control. Do not let the cables pull your arms too far back at the top."},"landmine_press":{"how":"Put one end of a barbell in a landmine holder or a corner. Stand facing the other end in a split stance, feet about hip width apart. Hold the bar end in one hand at the front of your chest, with your elbow tucked in. Brace your stomach. Breathe out as you press the bar up and across toward the middle of your body, until your arm is almost straight. Breathe in as you lower it back to your chest slowly. Do all your reps on one arm, then switch.","tips":"You should feel this in your upper chest and the front of your shoulder. Press up and across, so your hand ends near the middle of your body. Reach a little at the top to squeeze your chest. Keep your body still and your stomach braced. A common mistake is twisting your hips to move the bar. Fix it by squeezing your glutes and staying square. Another is pressing straight up instead of across, which works your shoulder more. Make sure the bar end is locked in place so it cannot slide."},"tbar_row":{"how":"Load the T-bar or a landmine bar and stand over it with your feet about shoulder width apart. Hinge at your hips with a slight bend in your knees until your chest leans forward. Grab the handle with both hands. Keep your chest up and your back flat. Let your arms hang straight. Breathe out as you pull the handle up to your stomach, squeezing your shoulder blades together. Pause for a second. Breathe in as you lower the weight slowly until your arms are straight again.","tips":"You should feel this in the middle of your back, between your shoulder blades, and in your lats. Think about pulling with your elbows, not your hands. Squeeze your shoulder blades together at the top. Keep your chest up so your back stays flat. A common mistake is standing up more and more as you pull, which turns it into a shrug. Stay in the same hinge. Another is rounding your lower back. Use less weight and keep a flat back. Stop if you feel any pain in your lower back."},"bb_row":{"how":"Stand with your feet about hip width apart and the bar over your mid foot. Grab it with an overhand grip, a bit wider than shoulder width. Hinge at your hips with soft knees until your body leans forward to about 45 degrees. Keep your back flat and let the bar hang at arm's length. Brace your stomach. Breathe out as you pull the bar to your belly button, driving your elbows back. Pause for a second. Breathe in as you lower the bar slowly until your arms are straight.","tips":"You should feel this across your upper back and lats, with some work in your biceps. Lead with your elbows and squeeze your shoulder blades at the top. Keep your body angle the same on every rep. The most common mistake is jerking the bar up with your hips and back. Fix it by lowering the weight and using a smooth pull. Another is rounding your back. Keep your chest up and your stomach tight. If your lower back gets tired before your upper back, rest or switch to a supported row."},"seal_row":{"how":"Set a flat bench up high on blocks, or use a seal row bench. Put a barbell under it. Lie face down on the bench with your chin just past the end. Reach down and grab the bar with an overhand grip, a bit wider than shoulder width. Let your arms hang straight. Breathe out as you pull the bar up toward the bench, driving your elbows back. Squeeze your shoulder blades together at the top. Breathe in as you lower the bar slowly until your arms are straight again.","tips":"You should feel this in your upper back, between your shoulder blades, and in your rear shoulders. Since your chest is on the bench, all the work goes into your back. Keep your chest pressed into the pad the whole time. Think about pulling your elbows up to the ceiling. A common mistake is lifting your chest off the bench to get the bar higher. Fix it by using less weight. Another is cutting the reps short at the bottom. Let your arms go fully straight. Get on and off the high bench carefully."},"meadows_row":{"how":"Put one end of a barbell in a landmine holder or a corner and load the other end. Stand side on to the bar in a split stance, with your front foot near the plates. Hinge forward and rest your free forearm on your front knee. Grab the fat end of the bar with an overhand grip. Keep your back flat. Breathe out as you pull your elbow high and back, past your body. Breathe in as you lower the bar slowly until your arm is straight. Finish one arm, then switch.","tips":"You should feel this in your lats and upper back on the side that is pulling. Let the weight stretch your back at the bottom of each rep. Drive your elbow up and back, toward the ceiling. Keep your hips and shoulders square to the floor. A common mistake is twisting your body to swing the bar up. Fix it by bracing on your knee and using less weight. Another is gripping hard with a bent wrist. Use straps if your grip fails. Keep your back flat to protect it."},"mach_row":{"how":"Set the seat so the handles are at about chest height when your arms are straight. Sit down and press your chest firmly against the pad. Plant your feet. Grab the handles and let your arms reach out fully. Breathe out as you pull your elbows back, squeezing your shoulder blades together. Hold the squeeze for one second. Breathe in as you let the handles go forward slowly, until your arms are straight and you feel a stretch across your back.","tips":"You should feel this in the middle of your back and your lats. Keep your chest on the pad the whole time. Think about pulling with your elbows and squeezing your shoulder blades. Go slow on the way out, about two to three seconds. A common mistake is leaning back off the pad to move more weight. Fix it by lowering the weight. Another is shrugging your shoulders up to your ears. Keep your neck long and your shoulders down. Adjust the seat and chest pad before your first set so you fit the machine."},"wide_cable_row":{"how":"Clip a wide straight bar to a seated cable row. Sit down and put your feet on the footplate with your knees slightly bent. Grab the bar with an overhand grip, hands wider than your shoulders. Sit tall with your chest up and your arms straight. Breathe out as you pull the bar to the bottom of your chest, keeping your elbows out wide. Squeeze your shoulder blades together for one second. Breathe in as you let the bar go forward slowly until your arms are straight again.","tips":"You should feel this across your upper back and in the back of your shoulders. Keep your elbows out to the sides, about level with your chest. Think about pulling your elbows back and apart. Sit tall and keep your body still. A common mistake is rocking your body back and forth to move the weight. Fix it by locking your upper body in place. Another is pulling the bar to your belly, which works your lats more. Aim for the bottom of your chest. Keep your lower back flat, not rounded."},"sa_pulldown":{"how":"Clip a single handle to a high cable. Sit at the pulldown seat with the knee pad snug on your legs, or kneel facing the cable. Grab the handle with one hand and let your arm reach up fully, so you feel a big stretch along your side. Breathe out as you pull your elbow down toward your hip. Keep your chest up. Squeeze for one second at the bottom. Breathe in as you let the handle rise slowly until your arm is straight. Finish one side, then switch.","tips":"You should feel this along the side of your back, from your armpit down toward your waist. Think about pulling your elbow down to your back pocket. Let your shoulder rise at the top to get a big stretch. Keep your chest up and your body still. A common mistake is leaning to the side to pull the weight. Fix it by sitting tall and using less weight. Another is pulling with your biceps. Hold the handle loosely, like a hook. Control the weight on the way up."},"deadlift":{"how":"Stand with your feet about hip width apart and the bar over your mid foot. Hinge at your hips and bend your knees to grab the bar just outside your legs. Drop your hips until your shins touch the bar. Flatten your back and lift your chest. Take a big breath into your stomach and brace hard. Push the floor away with your legs and stand up tall, keeping the bar close. Breathe out at the top. Then push your hips back and lower the bar along your legs to the floor.","tips":"You should feel this in your glutes, hamstrings and the muscles along your spine. Keep the bar touching or close to your legs the whole way. Think about pushing the floor away, not pulling with your back. Squeeze your glutes at the top. The biggest mistake is rounding your lower back. Fix it by bracing harder and lowering the weight. Another is leaning back at the top, so just stand up straight. Start light and build up over many weeks. Stop if you feel sharp pain."},"bb_shrug":{"how":"Set a barbell in a rack at about thigh height. Stand close and grab it with an overhand grip, just outside your thighs. Lift it out and stand tall with your arms straight and your feet about hip width apart. Breathe out as you shrug your shoulders straight up toward your ears. Hold at the top for one second. Breathe in as you lower your shoulders slowly until you feel a stretch in your neck and upper back. Keep your arms straight the whole time.","tips":"You should feel this in your traps, the muscles between your neck and shoulders. Think about lifting your shoulders straight up to your ears. Hold the squeeze for a full second at the top. Keep your arms long, like ropes. A common mistake is rolling your shoulders in a circle, which adds risk and no benefit. Just go up and down. Another is bending your elbows to help lift. Keep them straight. Use straps if your grip fails first. Keep your chin level, not pushed forward."},"mach_shoulder_press":{"how":"Set the seat so the handles sit just under your shoulder height. Sit with your back flat on the pad and your feet flat on the floor. Grab the handles with your palms facing forward or facing in. Brace your stomach. Breathe out as you press the handles up until your arms are almost straight. Do not lock your elbows hard. Breathe in as you lower the handles slowly back to just under shoulder height. Keep your back on the pad the whole time.","tips":"You should feel this mainly in the front and sides of your shoulders, with some triceps. Press straight up and keep your wrists over your elbows. Lower slowly, taking about two to three seconds. Keep your head and back against the pad. A common mistake is arching your lower back off the pad to push more weight. Fix it by bracing your stomach and lowering the weight. Another is cutting the reps short. Bring the handles all the way down to shoulder height. Set the seat height right to protect your shoulders."},"arnold_press":{"how":"Sit on a bench with the back set upright. Hold a dumbbell in each hand at shoulder height, with your palms facing you and your elbows in front. Plant your feet flat on the floor. Brace your stomach. Breathe out as you press the dumbbells up, turning your palms out to face forward as you go. Finish with your arms almost straight over your head. Breathe in as you lower the dumbbells slowly, turning your palms back to face you at the bottom.","tips":"You should feel this all around your shoulders, front and sides, with some triceps. Make the turn smooth and do it during the press, not before or after. Press up in a straight line over your shoulders. Keep your back against the bench. A common mistake is turning your palms first and then pressing, which turns it into a normal press. Another is arching your lower back. Brace your stomach and use lighter dumbbells. Lower the dumbbells under control, and do not drop them at the end of the set."},"landmine_ohp":{"how":"Put one end of a barbell in a landmine holder or a corner. Kneel on one knee facing the bar. If you press with your right arm, put your right knee down. Hold the bar end in one hand at your shoulder. Squeeze your glutes and brace your stomach. Breathe out as you press the bar up and forward until your arm is straight. Breathe in as you lower it back to your shoulder slowly. Do all your reps on one arm, then switch sides and knees.","tips":"You should feel this in the front of your shoulder and your upper chest, with your core keeping you steady. The angled path is easy on your shoulders. Press up and forward, reaching at the top. Keep your body tall and still. A common mistake is leaning back to push the bar. Fix it by squeezing the glute on your down knee. Another is letting your elbow flare out wide. Keep it a little in front of your body. Put a pad under your knee and make sure the bar end cannot slide."},"mach_lat_raise":{"how":"Set the seat so your shoulders line up with the machine's pivot point. Sit down with your chest against the pad if it has one. Put the pads on the outside of your upper arms, just above your elbows. Grab the handles lightly. Breathe out as you lift your elbows out to the sides until your arms are level with your shoulders. Pause for a second. Breathe in as you lower your arms slowly, taking two to three seconds, until the weight almost touches the stack.","tips":"You should feel this in the side of your shoulders. Think about pushing your elbows out to the walls, not lifting with your hands. Lower the weight slowly, since that is where a lot of the work happens. Keep your shoulders down, away from your ears. A common mistake is shrugging up to move the weight, which works your traps. Fix it by using less weight. Another is lifting too high above your shoulders. Stop at shoulder level. Line the seat up with the pivot so your shoulders move freely."},"db_rear_fly":{"how":"Set a bench to a low incline. Lie face down with your chest on the pad and your feet on the floor. Hold a light dumbbell in each hand with your arms hanging straight down and your palms facing each other. Keep a soft bend in your elbows. Breathe out as you sweep your arms out wide to the sides, until they are about level with your body. Pause for a second. Breathe in as you lower the dumbbells slowly back down until your arms hang straight again.","tips":"You should feel this in the back of your shoulders. Think about pushing the dumbbells out to the walls, not up to the ceiling. Keep the same small bend in your elbows the whole time. Use light weights, since this is a small muscle. A common mistake is squeezing your shoulder blades hard together, which turns it into an upper back move. Keep them still. Another is going too heavy and swinging. Keep your chest on the pad. Lower slowly and do not let the dumbbells crash together."},"upright_row":{"how":"Clip a straight bar to a low cable. Stand facing the machine with your feet about hip width apart. Grab the bar with an overhand grip, hands wider than your shoulders. Stand tall with your arms hanging straight. Breathe out as you pull your elbows up and out to the sides, leading with your elbows. Stop when your elbows reach shoulder height. Pause for a second. Breathe in as you lower the bar slowly until your arms are straight again.","tips":"You should feel this in the side of your shoulders, with some work in your traps. Lead with your elbows and keep them higher than your hands. Use a wide grip, which is kinder on your shoulders. Stand tall and keep your body still. A common mistake is pulling your elbows higher than your shoulders, which can pinch your shoulder joint. Stop at shoulder height. Another is using a narrow grip. Keep your hands wide. If you feel pinching in your shoulder, pull lower or skip it that day."},"ez_curl":{"how":"Grab an EZ bar on the angled parts of the handle, about shoulder width apart, with your palms facing up. Stand tall with your feet about hip width apart and your arms straight. Keep your elbows at your sides. Breathe out as you curl the bar up toward your shoulders, bending only at your elbows. Squeeze your biceps at the top. Breathe in as you lower the bar slowly until your arms are fully straight again. Keep your upper body still on every rep.","tips":"You should feel this in the front of your upper arms. Keep your elbows still at your sides, like they are pinned there. Lower the bar slowly, taking about two to three seconds. Squeeze hard at the top. The bent bar is easier on your wrists than a straight bar. A common mistake is swinging your body to lift the weight. Fix it by standing tall and using less weight. Another is not straightening your arms at the bottom. Go all the way down. Keep your wrists straight, not bent back."},"bayesian_curl":{"how":"Set a cable pulley at the lowest point and clip on a single handle. Grab it with one hand, palm facing forward. Turn away from the machine and step forward until your arm is pulled behind your body. Stand in a split stance. Keep your elbow pointing down and a little behind you. Breathe out as you curl the handle up toward your shoulder, keeping your elbow still. Squeeze at the top. Breathe in as you lower it slowly until your arm is straight and stretched behind you. Finish one arm, then switch.","tips":"You should feel this in the front of your upper arm, with a big stretch at the bottom. Let your arm go fully straight behind you on every rep. Keep your elbow pinned in place, a little behind your body. Squeeze hard at the top. A common mistake is letting your elbow swing forward as you curl, which takes away the stretch. Fix it by using less weight. Another is leaning forward to help. Stand tall and steady. Control the weight on the way down so it does not yank your arm."},"spider_curl":{"how":"Set a bench to about 45 degrees. Lie face down with your chest on the top of the pad and your feet on the floor. Hold a dumbbell in each hand with your arms hanging straight down and your palms facing forward. Breathe out as you curl the dumbbells up toward your shoulders, keeping your upper arms still and pointing at the floor. Squeeze hard at the top. Breathe in as you lower the dumbbells slowly until your arms are fully straight again.","tips":"You should feel a strong squeeze in your biceps, mostly at the top. Your arms hang in front of your body, so you cannot swing. Keep your upper arms still and pointing straight down. Squeeze hard at the top for one second. A common mistake is moving your elbows forward or back to help lift. Fix it by using lighter dumbbells. Another is cutting the reps short at the bottom. Let your arms go fully straight. Keep your chest on the pad and your wrists straight."},"conc_curl":{"how":"Sit on the end of a bench with your feet wide and flat on the floor. Hold one dumbbell with your palm facing up. Rest the back of your upper arm on your inner thigh, just above the knee. Let the arm hang almost straight. Breathe out as you curl the dumbbell up toward your shoulder. Squeeze at the top for a second. Breathe in as you lower it slowly until your arm is nearly straight again. Do all your reps, then switch arms.","tips":"You should feel a strong squeeze in the front of your upper arm, and nothing in your back. Keep your elbow pinned to your thigh the whole time. Turn your little finger up a bit at the top for a harder squeeze. A common mistake is swinging your body or lifting the elbow off the leg. Pick a lighter dumbbell and slow down. Another mistake is cutting the bottom short, so let the arm open up fully. Do not let the weight drop fast and jerk your elbow straight."},"ez_skull":{"how":"Lie flat on a bench with your feet on the floor. Hold the EZ bar on the angled parts with a close grip, palms facing away. Press the bar straight up over your chest. Tip your arms back a little so they point toward your head. Breathe in as you bend only your elbows and lower the bar slowly behind your head. Stop when you feel a deep stretch in the back of your arms. Breathe out and straighten your arms to bring the bar back up.","tips":"You should feel this in the back of your upper arms. Keep your elbows pointing up and close together. Think of moving only at the elbow, like a hinge. A common mistake is letting the elbows flare out wide. Fix it by using a lighter weight and squeezing them in. Another mistake is moving the upper arms forward and back, which turns it into a press. Keep them still. Lower the bar with control every rep, and ask for a spotter or use light weight if you are new to it."},"jm_press":{"how":"Set a flat bench under the Smith machine so the bar lines up over your lower chest. Lie down with your feet flat. Grip the bar with your hands a bit closer than shoulder width. Unrack it and hold it with straight arms. Breathe in as you lower the bar toward your chin, letting your elbows bend and travel forward toward your feet. Stop a few centimetres above your chin and throat. Breathe out and press the bar back up to straight arms.","tips":"You should feel this mostly in the back of your arms, with a little chest. Keep your elbows pointing toward your feet, not out to the sides. Let the bar come down in a slight curve, half press and half skullcrusher. A common mistake is going too heavy too soon, which hurts the elbows. Start light and add weight slowly. Another mistake is letting the elbows flare, so keep them tucked. Always set the Smith safety stops just above your face height before you start."},"cg_bench":{"how":"Lie on a flat bench with your eyes under the bar and your feet flat on the floor. Grip the bar with your hands about shoulder width apart. Pull your shoulder blades back and down. Unrack the bar and hold it over your chest with straight arms. Breathe in as you lower the bar slowly to your lower chest, keeping your elbows close to your sides. Touch lightly, then breathe out and press the bar straight back up until your arms are locked.","tips":"You should feel the back of your arms working hard, plus some chest and front shoulder. Keep your elbows tucked in at about 30 to 45 degrees from your body. Push your feet into the floor and keep your upper back tight. A common mistake is gripping too narrow, which hurts the wrists. Shoulder width is enough. Another mistake is bouncing the bar off your chest, so pause lightly instead. Use a spotter or safety pins when you lift heavy, because this lift can pin you."},"db_oh_ext":{"how":"Sit on a bench with back support, or stand tall. Hold one dumbbell with both hands under the top plate, palms facing up. Press it straight up over your head. Keep your upper arms close to your ears. Breathe in as you bend your elbows and lower the dumbbell slowly behind your head. Go as low as you can for a full stretch. Breathe out and straighten your arms to push the dumbbell back up, stopping just before your elbows lock hard.","tips":"You should feel a big stretch and then a squeeze in the back of your upper arms. Keep your elbows pointing up at the ceiling and close together. Keep your ribs down so your lower back does not arch. A common mistake is letting the elbows drift out wide, so think of squeezing them in. Another mistake is only going half way down. The deep stretch is the best part, so use a weight you can control there. Hold the dumbbell firmly so it can never slip near your head."},"cable_kickback":{"how":"Set a single pulley at about knee height or lower. Hold the cable end or handle in one hand. Step back and lean forward from your hips, with a flat back and soft knees. Lift your upper arm until it is in line with your body, close to your side. Start with your elbow bent. Breathe out as you straighten your arm fully behind you. Squeeze for a second. Breathe in as you bend the elbow slowly back. Finish your reps, then switch arms.","tips":"You should feel this in the back of your upper arm, mostly at the top of each rep. Keep your upper arm totally still, only your forearm moves. Lock the arm all the way straight and squeeze hard. A common mistake is swinging the whole arm to move the weight. Lower the weight until only the elbow moves. Another mistake is rounding your back, so keep your chest proud and use your free hand for support. Stand steady so the cable cannot pull you off balance."},"rev_wrist_curl":{"how":"Sit on a bench and hold a light dumbbell in each hand with your palms facing down. Rest your forearms on your thighs so your wrists hang just past your knees. Let the backs of your hands drop down toward the floor. Breathe out as you lift the backs of your hands up as high as you can, moving only at the wrist. Hold for a second at the top. Breathe in and lower them slowly back down.","tips":"You should feel a burn on the top of your forearms. Keep your forearms flat and still on your thighs. Move slowly, the range is small. A common mistake is using too much weight and lifting with the elbows or shoulders. Go light, this muscle is small. Another mistake is rushing, so count two seconds down every rep. Grip the dumbbell firmly but do not squeeze so hard your fingers ache. Stop if you feel sharp pain in the wrist, not just a burn."},"hack_squat":{"how":"Step into the hack squat machine with your back and shoulders flat against the pads. Place your feet low on the platform, about shoulder width apart, toes turned out a little. Stand up and release the safety handles. Breathe in and bend your knees, sitting down slowly. Let your knees travel forward over your toes. Go as deep as you can while your back stays on the pad. Breathe out and push through your whole foot to stand back up, without locking your knees hard.","tips":"You should feel this mostly in the front of your thighs. Keep your back and hips pressed into the pad the whole time. Push the floor away through your whole foot, not just your toes. A common mistake is cutting the depth short, so lower the weight and go deeper. Another mistake is letting your knees cave in, so push them out in line with your toes. Do not bounce at the bottom. Always lock the safety handles back in place when you finish your set."},"pendulum_squat":{"how":"Step into the pendulum squat machine and place your shoulders under the pads with your back against the back pad. Put your feet in the middle of the platform, about hip width apart. Stand up and release the safety. Breathe in and lower yourself slowly by bending your knees. Take about two or three seconds to go down. Go as deep as you can with your heels still flat. Breathe out and push through your whole foot to stand back up.","tips":"You should feel a deep stretch and a hard push in the front of your thighs. Go down slow and in control, then drive up strong. Keep your heels flat and push through the middle of your foot. A common mistake is going too heavy and only doing half reps. Lower the weight so you can hit full depth. Another mistake is letting your hips lift off the pad, so keep them pressed back. Do not lock your knees hard at the top, and put the safety back on after your set."},"front_squat":{"how":"Set the bar in a rack at about chest height. Step under it and rest it on the front of your shoulders, close to your neck. Hold it with your fingertips just outside your shoulders and lift your elbows high. Unrack it and step back. Stand with feet about shoulder width apart. Breathe in and brace your stomach. Sit down between your knees, keeping your chest up. Go as deep as you can while staying upright. Breathe out and stand back up.","tips":"You should feel this in the front of your thighs and in your upper back and core. Keep your elbows high the whole time, this stops the bar rolling forward. Stay tall, like your back is against a wall. A common mistake is the elbows dropping, which tips you forward. Push them up as you stand. Another mistake is the knees caving in, so push them out over your toes. Squat inside a rack with safety bars set just below your lowest point, so you can drop the bar safely."},"goblet_squat":{"how":"Hold one dumbbell upright at your chest, with both hands cupping the top end. Keep your elbows pointing down. Stand with your feet a bit wider than shoulder width, toes turned out a little. Breathe in and brace your stomach. Sit down slowly between your knees, keeping your chest up. Go as deep as you can with your heels flat, until your elbows come near your knees. Breathe out and push through your whole foot to stand back up.","tips":"You should feel this in your front thighs and glutes. Keep the dumbbell close to your chest so you stay upright. Push your knees out so they follow your toes. A common mistake is leaning forward and letting the dumbbell drift away from the body. Hug it in tighter. Another mistake is lifting your heels, so keep them flat and do not go deeper than your ankles allow. Move slowly at the bottom. Do not round your lower back at the deepest point."},"seated_leg_curl":{"how":"Sit in the seated leg curl machine. Line up your knees with the machine's pivot point. Put the lower pad on the back of your legs just above your heels. Lower the thigh pad so it holds your legs down firmly. Hold the handles. Lean your chest forward a little. Breathe out as you curl your heels down and back under the seat as far as you can. Squeeze for a second. Breathe in as you let your legs come back up slowly to almost straight.","tips":"You should feel this in the back of your thighs. Leaning forward a little stretches the hamstrings more and makes them work harder. Squeeze hard when your heels are tucked under you. A common mistake is letting the weight snap back up fast. Take two to three seconds on the way back. Another mistake is lifting your hips off the seat, so keep the thigh pad tight. Set the pads right before your first rep, so your knees line up with the pivot and do not get strained."},"lying_leg_curl":{"how":"Lie face down on the lying leg curl machine. Line up your knees just past the edge of the bench. Put the pad on the back of your legs just above your heels. Hold the handles. Press your hips flat into the pad. Breathe out as you curl your heels up toward your bottom as far as you can. Squeeze at the top for a second. Breathe in as you lower your legs slowly until they are almost straight.","tips":"You should feel the back of your thighs working, with a hard squeeze at the top. Keep your hips pressed into the pad the whole time. Point your toes up toward your shins to help the hamstrings work. A common mistake is lifting your hips to swing the weight up. Lower the weight so your hips stay down. Another mistake is dropping the weight fast, so control it on the way down. Line your knees up with the pivot so the movement feels smooth and safe."},"nordic_curl":{"how":"Kneel on a soft mat or pad. Have a partner hold your ankles down, or hook them under a fixed bar or bench. Keep your body straight from your knees to your head, with your hips pushed forward. Cross your arms or hold your hands up in front of your chest. Breathe in and slowly lean forward, lowering your body toward the floor as slowly as you can. When you cannot hold it, catch yourself with your hands. Push off lightly and pull yourself back up.","tips":"You should feel a very strong pull in the back of your thighs. This is hard, so few reps are normal. Keep your hips straight, do not bend at the waist. Fight the fall for as long as you can. A common mistake is bending at the hips to make it easier. Squeeze your glutes to stay straight. Another mistake is dropping fast at the end, so keep your hands ready. Start with only a few reps, this exercise can leave you very sore for days."},"db_rdl":{"how":"Stand with your feet about hip width apart and a dumbbell in each hand in front of your thighs. Bend your knees a little and keep them that way. Breathe in and push your hips back. Let the dumbbells slide down close to your legs. Keep your back flat and your chest proud. Lower until you feel a big stretch in the back of your legs, usually around mid-shin. Breathe out and push your hips forward to stand back up tall.","tips":"You should feel a deep stretch in the back of your thighs and then your glutes working as you stand. Think of pushing your hips back to touch a wall behind you. Keep the dumbbells touching or close to your legs. A common mistake is rounding your back to reach lower. Only go as low as your back stays flat. Another mistake is bending the knees too much and turning it into a squat. Keep a slight bend only. Keep your neck in line with your back."},"bb_hip_thrust":{"how":"Sit on the floor with your upper back against the side of a bench. Roll a padded barbell over your legs until it sits on your hips. Plant your feet flat, about shoulder width apart. Hold the bar with both hands. Breathe in, then breathe out as you drive through your heels and lift your hips up. Stop when your body is flat like a table from knees to shoulders. Squeeze your glutes hard for a second. Lower your hips slowly back down.","tips":"You should feel this mostly in your glutes. Tuck your chin and look forward, not up at the ceiling. Push through your heels and squeeze hard at the top. A common mistake is arching the lower back at the top. Tuck your ribs down and stop when your hips are level. Another mistake is feet too close or too far. At the top, your shins should be straight up and down. Always use a thick pad on the bar so it does not dig into your hip bones."},"glute_kickback":{"how":"Put an ankle cuff on one ankle and clip it to a low pulley. Face the machine and hold the frame for support. Lean forward a little from your hips with a slight bend in your standing knee. Breathe out as you kick the cuffed leg back and up, keeping it fairly straight. Squeeze your glute hard at the top. Breathe in as you bring the leg slowly back forward. Do all your reps, then switch legs.","tips":"You should feel a squeeze in the glute of the leg that moves. Keep your hips square to the machine, do not twist open. Move from the hip, not the lower back. A common mistake is arching your back to kick higher. Kick only as high as your back stays flat. Another mistake is swinging the leg fast. Slow down and pause at the top. Hold the machine firmly and keep your standing knee soft so you stay balanced."},"cable_abduction":{"how":"Put an ankle cuff on your outside ankle and clip it to a low pulley. Stand side on to the machine, with the cuffed leg furthest from it. Hold the frame with your near hand. Stand tall with a slight bend in your standing knee. Breathe out as you lift the cuffed leg out to the side, away from the machine. Keep your toes pointing forward. Pause at the top. Breathe in and bring the leg slowly back. Finish your reps, then switch sides.","tips":"You should feel this on the outer side of your hip and upper glute. Keep your body upright and lead with your heel. Move slowly and pause at the top. A common mistake is leaning your body away to lift the leg higher. Stay tall and lift only as far as you can without leaning. Another mistake is turning your toes up, which uses the wrong muscle. Keep them pointing forward. Hold on to the machine firmly so you do not lose your balance."},"adductor":{"how":"Sit in the hip adductor machine with your back flat against the pad. Place your legs on the outside of the pads so the pads press on your inner knees or thighs. Set the start so your legs are spread wide, with a gentle stretch. Hold the handles. Breathe out as you squeeze your legs together until the pads meet. Hold for a second. Breathe in as you let your legs open back out slowly.","tips":"You should feel this along your inner thighs. Squeeze the pads together firmly and pause. Control the weight as your legs open. A common mistake is letting the weight snap your legs open fast. Take two to three seconds on the way out. Another mistake is setting the start too wide, which can strain the groin. Start with a smaller stretch and widen it over time. Keep your back against the pad and your hips still the whole time."},"copenhagen":{"how":"Lie on your side next to a flat bench. Rest your top leg on the bench, with the inside of your knee or foot on it. Prop yourself up on your bottom forearm, elbow under your shoulder. Your bottom leg can hang under the bench or rest on the floor. Breathe out and lift your hips up until your body is in a straight line. Hold this position, breathing slowly and steadily. Lower down with control, then switch sides.","tips":"You should feel this along the inner thigh of your top leg and in the side of your stomach. Keep your hips high and your body straight like a plank. Push down into the bench with your top leg. A common mistake is letting the hips sag toward the floor. Squeeze up and hold a shorter time if needed. Another mistake is holding your breath, so breathe slowly. Start with your knee on the bench, which is easier, before you move to your foot."},"calf_leg_press":{"how":"Sit in the leg press machine with your back flat against the pad. Place only the balls of your feet on the bottom edge of the plate, about hip width apart. Press the plate up until your legs are straight but not locked hard. Release the safety. Breathe in and let your heels drop back toward you for a full stretch in your calves. Breathe out and push through the balls of your feet to point your toes as far as you can. Pause at the top.","tips":"You should feel this in your calves, with a deep stretch at the bottom. Pause at the top for a second and squeeze. Go slow, calves love a full range. A common mistake is bouncing quick, short reps. Slow down and use the whole range. Another mistake is bending your knees to help, so keep the legs straight. Keep your feet firmly on the plate so they cannot slip off. Put the safety back on before you take your feet off the plate."},"smith_calf":{"how":"Put a weight plate on the floor under the Smith bar. Set the bar at shoulder height. Step under it and rest it on your upper back. Place the balls of your feet on the edge of the plate, heels hanging off. Stand tall and unrack the bar. Breathe in and lower your heels as far as you can for a deep stretch. Breathe out and rise up onto your toes as high as you can. Hold for one second at the top, then lower slowly.","tips":"You should feel a deep stretch at the bottom and a strong squeeze in your calves at the top. Keep your legs straight and your body tall. Hold the top for a full second every rep. A common mistake is going quick and short. Use the full range from deep stretch to high toes. Another mistake is letting your feet slide on the plate, so use a plate with a solid edge and check your footing. Set the Smith safety stops just below your lowest point."},"ab_wheel":{"how":"Kneel on a soft mat with the ab wheel on the floor in front of your knees. Hold the handles with both hands, arms straight. Tuck your ribs down and squeeze your stomach, so your back is flat. Breathe in and slowly roll the wheel forward, letting your body stretch out. Go only as far as you can keep your back flat. Breathe out and pull the wheel back toward your knees using your stomach.","tips":"You should feel your whole stomach working hard, like a moving plank. Keep your ribs tucked and your bottom squeezed. Roll out slowly and pull back with control. A common mistake is letting the lower back sag and arch. Only roll as far as you can keep it flat, even if that is short. Another mistake is pushing your hips back first on the way in. Keep the body moving as one. If your lower back hurts, shorten the range and build up slowly."},"pallof":{"how":"Set a cable handle at about chest height. Stand side on to the machine and step out until the cable is tight. Hold the handle with both hands at the middle of your chest. Stand tall with your feet about shoulder width apart and knees soft. Brace your stomach. Breathe out as you press the handle straight out in front of you. Hold for a second without letting it turn you. Breathe in as you bring it back to your chest. Finish your reps, then face the other way.","tips":"You should feel your stomach and the sides of your waist working to stop you twisting. Keep your hips and shoulders facing forward the whole time. Press the handle straight out from the middle of your chest. A common mistake is letting the cable pull you around. Step closer to the machine or use less weight. Another mistake is leaning away from the cable, so stand tall. Move slowly. Keep a solid grip so the handle cannot snap back toward you."},"woodchop":{"how":"Set a cable handle at the top of the machine. Stand side on, a big step away, with your feet a bit wider than shoulder width. Hold the handle with both hands above your shoulder nearest the machine. Brace your stomach. Breathe out as you pull the handle down and across your body toward your opposite hip. Turn your hips and pivot your back foot as you go. Breathe in and let the handle return slowly up. Finish your reps, then switch sides.","tips":"You should feel this in the sides of your waist and your stomach. Turn from your hips and let your back foot pivot. Keep your arms fairly straight, they just guide the handle. A common mistake is pulling with your arms only. Think of turning your chest and hips together. Another mistake is twisting only at the lower back, so let the hips and feet turn too. Move with control both ways. Start light, because fast twisting with heavy weight can strain your back."},"neck_ext":{"how":"Lie face down on a flat bench with your head and neck past the end. Place a folded towel on the back of your head and put a light plate on top of it. Hold the plate in place with both hands. Let your chin drop slowly toward your chest. Breathe out as you lift your head up, looking forward. Stop when your head is in line with your body, or just a little above. Breathe in and lower your head slowly back down.","tips":"You should feel this in the back of your neck and upper back. Use a very light plate, the neck is easy to strain. Move slowly with a small, smooth range. A common mistake is going too heavy or jerking the head up. Drop the weight and slow down. Another mistake is tilting the head far back at the top, so stop when it is level with your body. Hold the plate firmly. Stop right away if you feel sharp pain, tingling or dizziness."}};

// ===== 15.7: the inside of a workout, Apple Fitness style =====
// Muscle card with only the main muscle lit, sets with kg, reps and reps in reserve, drop sets joined
// by a line, a strength page you swipe to, a training score ring, a floating bar at the bottom, and a
// tap-to-load bar and plates for chest exercises. All saving still goes through the same events.
const IWC = { chest: ["#FF7A9A", "#FF2D5A", "#5C1024"], back: ["#A99BFF", "#6A58FF", "#2A2366"], legs: ["#FFC75A", "#FF9500", "#5E3606"] };
const IWI = {
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="5.5" y="4" width="4.6" height="16" rx="1.4"/><rect x="13.9" y="4" width="4.6" height="16" rx="1.4"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.9v14.2c0 .9 1 1.4 1.7.9l10.6-7.1c.6-.4.6-1.4 0-1.8L8.7 4C8 3.5 7 4 7 4.9z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.6l4.4 4.4L19 7.4"/></svg>',
  skip: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 6.2v11.6c0 .8.9 1.3 1.6.8l8.2-5.8c.6-.4.6-1.2 0-1.6L5.6 5.4C4.9 4.9 4 5.4 4 6.2z"/><rect x="16.2" y="5" width="3.6" height="14" rx="1.2"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  resume: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5A7 7 0 1 0 18.75 10.2"/><path d="M9.6 2.4L12.3 5L9.6 7.6"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  drop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v15M6.5 13.5L12 19l5.5-5.5"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 9.5A8 8 0 0118 6.2L20 8M19.5 14.5A8 8 0 016 17.8L4 16"/><path d="M20 3.5V8h-4.5M4 20.5V16h4.5"/></svg>',
  target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 10.8v6" stroke-linecap="round" stroke-width="2.3"/><circle cx="12" cy="7.4" r="1.3" fill="currentColor" stroke="none"/></svg>',
  dup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V7a3 3 0 00-3-3H7a3 3 0 00-3 3v6a3 3 0 003 3h1"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6.5h16M9.5 6.5V4.8c0-.7.5-1.3 1.3-1.3h2.4c.8 0 1.3.6 1.3 1.3v1.7M6.5 6.5l.9 12.6c.1 1 .9 1.9 2 1.9h5.2c1.1 0 1.9-.9 2-1.9l.9-12.6"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.6" cy="6.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="4.6" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="4.6" cy="17.5" r="1.3" fill="currentColor" stroke="none"/></svg>',
  flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 21V4.5M5.5 4.5h11l-2.2 4 2.2 4h-11"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3L5.5 5.5" stroke-linecap="round"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M4.5 7h15M4.5 12h15M4.5 17h15"/></svg>',
  fire: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.6 2.6c.4 2.9-1 4.6-2.5 6.3C8.6 10.6 7 12.4 7 15.1A5 5 0 0012 20a5 5 0 005-5c0-2-1-3.6-2-4.7.1 1.6-.5 2.7-1.5 3.1.6-3.4-.2-7.3-.9-9.8z"/></svg>',
  ss: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14l4-4"/><path d="M8.5 11.5l-2 2a3.5 3.5 0 005 5l2-2M15.5 12.5l2-2a3.5 3.5 0 00-5-5l-2 2"/></svg>',
  mini: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9.5l6 6 6-6"/></svg>'
};
const iwKind = (s, i) => {
  const dk = s.dayKey || "";
  if (dk.startsWith("chest")) return "chest"; if (dk.startsWith("back")) return "back"; if (dk.startsWith("legs")) return "legs";
  const it = s.items[Math.max(0, Math.min(s.items.length - 1, i))], m = it ? tagsOf(it.ex)[0] : "Chest";
  return ["Quads", "Hamstrings", "Glutes", "Calves", "Adductors", "Abductors"].includes(m) ? "legs" : ["Chest", "Biceps", "Triceps", "Abs", "Obliques"].includes(m) ? "chest" : "back";
};
const iwPic = (dk, kind) => { const p = DAYPIC[dk] || DAYPIC[kind === "back" ? "backA" : kind === "legs" ? "legsA" : "chestA"]; return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>"; };
const iwHero = id => FOCUS[id] ? "f1/e-" + id + ".webp" : exThumbSrc(id);
const iwRir = v => v == null ? "" : v <= 0 ? "F" : v >= 6 ? "6+" : String(v);
const iwRirC = v => v == null ? "" : v <= 1 ? "rr" : v <= 4 ? "ry" : "rg";
const iwE1 = (kg, reps) => (kg || 0) * (1 + reps / 30);
function iwRing(sz, w, fr, C) {
  const r = (sz - w) / 2, L = 2 * Math.PI * r, c = sz / 2;
  return '<svg viewBox="0 0 ' + sz + " " + sz + '"><circle cx="' + c + '" cy="' + c + '" r="' + r + '" fill="none" stroke="' + C[2] + '" stroke-width="' + w + '"/>'
    + '<circle class="iw-arc" cx="' + c + '" cy="' + c + '" r="' + r + '" fill="none" stroke="' + C[1] + '" stroke-width="' + w + '" stroke-linecap="round" stroke-dasharray="' + L.toFixed(2) + '" stroke-dashoffset="' + (L * (1 - Math.max(0, Math.min(1, fr)))).toFixed(2) + '" transform="rotate(-90 ' + c + " " + c + ')"/></svg>';
}
function iwScore(s) {
  const plan = s.items.reduce((a, it) => a + (it.n || 0), 0), done = sessionSets(s.id).length;
  return plan ? Math.min(1, done / plan) : 0;
}
let IWPG = 0, IWTAP = { k: null, t: 0 }, IWDIR = 0;
const IWDROP = {};      // planned drop sets not logged yet, by session:item:set

// ----- the screen -----
function vLog() {
  const s = activeSession(); LOGI = pickLogi(s);
  const kind = iwKind(s, LOGI), C = IWC[kind], P = pauseOf(s), sc = iwScore(s);
  let h = '<div class="iw" style="--d1:' + C[0] + ";--d2:" + C[1] + ";--d3:" + C[2] + '">';
  h += '<div class="iw-top"><span class="iw-ring" role="img" aria-label="Training score today ' + Math.round(sc * 100) + '">' + iwRing(44, 8, sc, C) + "</span>"
    + '<button class="iw-mn" data-a="iwMenu" aria-label="More">' + IWI.menu + "</button></div>";
  if (LOGI === s.items.length || LOGI === -1) h += iwPhase(s, LOGI === -1 ? "w" : "c", kind);
  else h += vExPage(s, LOGI, kind);
  const cur = LOGI >= 0 && LOGI < s.items.length ? iwCur(s, LOGI) : null, allDone = LOGI >= 0 && LOGI < s.items.length && exDone(s, LOGI) && !cur;
  const endP = LOGI >= s.items.length;
  h += '<div class="iw-bar v8' + (P.at ? " paused" : "") + '" id="iwbar"><button class="iwb" data-a="iwPause" aria-label="' + (P.at ? "Resume" : "Pause") + '">' + (P.at ? IWI.play : IWI.pause) + "</button>"
    + '<div class="tm"><span class="clk"><span id="clock">' + fmtClock(elapsed(s)) + '</span></span><span class="rst"><small>REST</small><b id="restt">0:00</b></span></div>'
    + '<div class="rt"><button class="iwb sx" data-a="' + (endP ? "finish" : "iwSkip") + '" aria-label="' + (endP ? "Finish workout" : "Skip exercise") + '">' + (endP ? IWI.flag : IWI.skip) + "</button>"
    + '<button class="iwb sk" data-a="restSkip" aria-label="Skip rest">' + IWI.skip + "</button></div></div>";
  setTimeout(() => { paintRest(); iwBind(); }, 0);
  return h + "</div>";
}
// the set to log next: a planned drop after a logged set comes first, then the first set not logged
function iwCur(s, i) {
  const it = s.items[i], R = rowsFor(s, i); if (!R) return null;
  for (let k = 0; k < R.rows.length; k++) { const pl = IWDROP[s.id + ":" + i + ":" + k]; if (R.logged[k] && pl && pl.length) return { k, d: iwDropsLogged(s, i, k).length }; }
  for (let k = 0; k < R.rows.length; k++) if (!R.logged[k]) return { k, d: -1 };
  return null;
}
function iwDropsLogged(s, i, k) {
  const it = s.items[i], w = warmLogged(s, it.ex), out = [];
  Object.keys(w).forEach(x => { const n = +x; if (n >= 100 && Math.floor((n - 100) / 10) === k) out.push(w[x]); });
  return out.sort((a, b) => a.idx - b.idx);
}
// one mark on the number that matters most: beat last time's weight or reps
function iwAst(s, i, R) {
  const h = histFor(s.items[i].ex, s.id), last = h[h.length - 1]; if (!last) return null;
  for (let k = 0; k < R.rows.length; k++) {
    const r = R.rows[k], p = last.sets[k]; if (!p || R.logged[k]) continue;
    if (r.kg != null && p.kg != null && r.kg > p.kg) return { k, f: "kg", why: "More weight than last time (" + fmtKg(p.kg) + " kg). This is the one that matters." };
    if (r.reps != null && r.reps > p.reps && (r.kg == null || r.kg >= (p.kg || 0))) return { k, f: "reps", why: "Beat last time: " + p.reps + " reps" + (p.kg ? " at " + fmtKg(p.kg) + " kg" : "") + ". This is the one that matters." };
  }
  return null;
}
function vExPage(s, i, kind) {
  kind = kind || iwKind(s, i);
  const it = s.items[i], R = rowsFor(s, i); if (!R) return "";
  const ex = R.ex, bw = ex.eq === "bw", lab = ssLabels(s.items)[i], rirOn = setOn("rirTrack"), cur = iwCur(s, i), ast = iwAst(s, i, R);
  if (0) { const L = IWLOAD[it.ex], kind = iwLoadKind(ex); if (L && L.sid === s.id && kind) { const tot = kind === "db" ? L.db : kind === "stack" ? L.st : (L.bar || 0) + iwSum(L.L) + iwSum(L.R);
    if (tot != null) R.rows.forEach((r, k) => { const key = s.id + ":" + i + ":" + k; if (R.logged[k] || (DRAFT[key] && DRAFT[key].kg != null && DRAFT[key].kg !== "")) return; (DRAFT[key] = DRAFT[key] || {}).kg = String(tot); }); } }
  const wk = s.id + ":" + i, warm = !!WARM[wk], wsets = (!bw && R.rows[0] && R.rows[0].kg) ? warmupSets(ex, R.rows[0].kg) : [], wl = warmLogged(s, it.ex);
  let h = '<div class="iw-mc kd-' + kind + (IWDIR ? " in" + (IWDIR > 0 ? "r" : "l") : "") + '"><img src="' + iwHero(it.ex) + '" alt="" loading="eager" decoding="sync" fetchpriority="high" onerror="this.onerror=null;this.src=\'' + exThumbSrc(it.ex) + '\'"><div class="tx">'
    + '<button class="no" data-a="iwList">' + (lab ? "<b>" + lab + "</b>Superset" : (i + 1) + " of " + s.items.length) + "</button>"
    + "<h2>" + esc(ex.n) + '</h2><span class="ps">' + it.n + " set" + (it.n === 1 ? "" : "s") + "</span></div></div>";
  h += '<div class="iw-chips8"><button data-a="infoSheet" data-ex="' + it.ex + '">' + IWI.info + "Info</button>"
    + (wsets.length && i < 3 ? '<button class="' + (warm ? "on" : "") + '" data-a="warm" data-i="' + i + '">' + IWI.fire + "Warm Up</button>" : "")
    + iwChipsMore(s, i, it) + "</div>";
  h += '<div class="iw-pages" id="iwpages"><section class="iw-page" aria-label="Sets"><div class="iw-list">';
  if (warm && wsets.length) h += '<div class="iw-wsep top"><span>Warm-up</span></div>';
  if (warm) wsets.forEach((w, k) => {
    const st = wl[k];
    h += '<div class="iw-row warm' + (st ? " iwd" : "") + (k ? " sep" : "") + '"><span class="no">W</span><span class="fd ro"><span class="nv">' + fmtKg(w[0]) + "</span><small>kg</small></span><span class=\"x\">×</span><span class=\"fd ro\"><span class=\"nv\">" + w[1] + "</span></span>"
      + '<button class="ck" data-a="warmTick" data-i="' + i + '" data-k="' + k + '" data-kg="' + w[0] + '" data-r="' + w[1] + '"><span>' + IWI.check + "</span></button></div>";
  });
  if (warm && wsets.length) h += '<div class="iw-wsep"><span>Work sets</span></div>';
  R.rows.forEach((r, k) => {
    const st = R.logged[k], dk = s.id + ":" + i + ":" + k, dr = DRAFT[dk] || {}, pr = PENDRIR[dk], rirShow = st ? (st.rir != null ? st.rir : r.rir) : (pr !== undefined ? pr : r.rir);
    const isCur = cur && cur.k === k && cur.d < 0, A = f => ast && ast.k === k && ast.f === f ? '<i class="ast" data-a="iwWhy" data-w="' + esc(ast.why) + '">*</i>' : "";
    const kgV = st ? fmtKg(st.kg) : (dr.kg != null && dr.kg !== "" ? dr.kg : (r.kg != null ? fmtKg(r.kg) : "")), kgPh = !(st || (dr.kg != null && dr.kg !== ""));
    const rpV = st ? st.reps + (st.p ? "+" + st.p : "") : (dr.reps != null && dr.reps !== "" ? dr.reps + (dr.p ? "+" + dr.p : "") : String(r.reps != null ? r.reps : r.lo)), rpPh = !(st || (dr.reps != null && dr.reps !== ""));
    h += '<div class="tr iw-row' + (st ? " iwd done" : "") + (isCur ? " cur" : "") + (k ? " sep" : "") + '" data-i="' + i + '" data-k="' + k + '"><span class="no">' + (k + 1) + "</span>"
      + (bw ? '<span class="fd ro"><span class="nv">BW</span></span>' : '<button class="cellb fd' + (kgPh ? " ph" : "") + '" data-a="kpOpen" data-i="' + i + '" data-k="' + k + '" data-f="kg"><span class="nv">' + esc(String(kgV)) + A("kg") + "</span><small>kg</small></button>")
      + '<span class="x">×</span><button class="cellb fd' + (rpPh ? " ph" : "") + '" data-a="kpOpen" data-i="' + i + '" data-k="' + k + '" data-f="reps"><span class="nv">' + esc(String(rpV)) + A("reps") + "</span>"
      + (rirOn && rirShow != null ? '<span class="rir ' + iwRirC(rirShow) + '">' + iwRir(rirShow) + "</span>" : "") + "</button>"
      + '<button class="ck" data-a="tick" data-i="' + i + '" data-k="' + k + '" aria-label="' + (st ? "Logged" : "Log set " + (k + 1)) + '"><span>' + IWI.check + "</span></button></div>";
    { const nt = st ? st.note : dr.note; if (nt) h += '<div class="iw-note" data-a="kpOpen" data-i="' + i + '" data-k="' + k + '" data-f="reps">' + esc(nt) + "</div>"; }
    // drop sets: logged ones, then planned ones
    const dl = iwDropsLogged(s, i, k), pl = IWDROP[dk] || [];
    dl.concat(pl.map(x => Object.assign({ plan: 1 }, x))).forEach((x, d) => {
      const done = !x.plan, on = !done && st && d === dl.length, key = "dr:" + dk + ":" + (d - dl.length);
      const kv = done ? fmtKg(x.kg) : (GV[key + ":kg"] != null && GV[key + ":kg"] !== "" ? GV[key + ":kg"] : fmtKg(x.kg)), rv = done ? x.reps : (GV[key + ":r"] != null && GV[key + ":r"] !== "" ? GV[key + ":r"] : x.reps);
      h += '<div class="iw-row drop' + (done ? " iwd" : "") + (on ? " cur" : "") + '"><span class="lk"></span><span class="dk"></span>'
        + (done ? '<span class="fd ro"><span class="nv">' + kv + '</span><small>kg</small></span><span class="x">×</span><span class="fd ro"><span class="nv">' + rv + '</span><span class="rir rr">F</span></span>'
          : '<button class="gfield fd" data-a="gpOpen" data-k="' + key + ':kg" data-unit="" data-label="Drop set kg" data-step="2.5" data-ph="' + fmtKg(x.kg) + '"><span class="gv nv">' + esc(String(kv)) + '</span><small>kg</small></button><span class="x">×</span>'
          + '<button class="gfield fd" data-a="gpOpen" data-k="' + key + ':r" data-int="1" data-unit="" data-label="Drop set reps" data-ph="' + x.reps + '"><span class="gv nv">' + esc(String(rv)) + '</span><span class="rir rr">F</span></button>')
        + '<button class="ck" data-a="iwDropTick" data-i="' + i + '" data-k="' + k + '" data-d="' + d + '" aria-label="' + (done ? "Logged drop set" : "Log drop set") + '"><span>' + IWI.check + "</span></button></div>";
    });
  });
  h += '<button class="iw-add" data-a="addSet" data-i="' + i + '">' + IWI.plus + "Add Set</button>";
  h += "</div>";
  h += '</section><section class="iw-page" aria-label="Strength">' + iwStrength(s, it, ex) + "</section></div>";
  h += '<div class="iw-dots" id="iwdots">' + [0, 1].map(k => '<button data-a="iwPg" data-pg="' + k + '" class="' + (k === IWPG ? "on" : "") + '" aria-label="' + (k ? "Strength" : "Sets") + '"><i></i></button>').join("") + "</div>";
  return h;
}
function iwBind() {
  document.body.classList.remove("iwhide"); IWDIR = 0; iwSwipe();
  const p = $("#iwpages"); if (!p) return;
  p.scrollLeft = IWPG * p.clientWidth;
  p.onscroll = () => { const k = Math.round(p.scrollLeft / p.clientWidth); if (k !== IWPG) { IWPG = k; $$("#iwdots [data-pg]").forEach(b => b.classList.toggle("on", +b.dataset.pg === k)); } };
}
// swipe left or right anywhere outside the sets to flip to the next or the last exercise, any time
function iwSwipe() {
  const w = $(".iw"); if (!w || w.dataset.sw) return; w.dataset.sw = "1";
  let x0 = null, y0 = 0, mv = false;
  w.addEventListener("touchstart", e => { const t = e.target; if (t.closest("#iwpages,.iw-bar,.iw-dots") || e.touches.length > 1) { x0 = null; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; mv = false; }, { passive: true });
  w.addEventListener("touchmove", e => { if (x0 == null) return; const dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0, c = $(".iw-mc");
    if (!mv && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.1) mv = true;
    if (mv && c) { c.style.transition = "none"; c.style.transform = "translateX(" + dx * 0.9 + "px) rotate(" + (dx / 60).toFixed(2) + "deg)"; c.style.opacity = String(1 - Math.min(.5, Math.abs(dx) / 500)); } }, { passive: true });
  w.addEventListener("touchend", e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0, c = $(".iw-mc"); x0 = null;
    if (mv && Math.abs(dx) > 44) return iwFlip(dx < 0 ? 1 : -1);
    if (c) { c.style.transition = "transform .3s cubic-bezier(.25,.46,.2,1),opacity .3s"; c.style.transform = ""; c.style.opacity = ""; } });
}
function iwFlip(dir) {
  const s = activeSession(); if (!s) return; const n = Math.max(-1, Math.min(s.items.length, LOGI + dir));
  const c = $(".iw-mc"); if (n === LOGI) { if (c) { c.style.transition = "transform .3s"; c.style.transform = ""; c.style.opacity = ""; } return; }
  iwResume(s); IWPG = 0; IWDIR = dir; ACT.goEx({ dataset: { i: String(n) } }); IWDIR = 0;
}
ACT.iwSkip = () => { const s = activeSession(); if (!s) return; closeSheet(); if (REST) stopRest(); iwFlip(1); };
// the bar gets out of the way while you scroll down, and comes back when you scroll up or reach the end
(() => { let last = 0; document.addEventListener("scroll", e => { const p = e.target; if (!p || p.id !== "page" || !PAGE || PAGE.kind !== "log") return;
  const y = p.scrollTop, end = p.scrollHeight - p.clientHeight - y < 6;
  if (end || y < 30 || y < last - 6) document.body.classList.remove("iwhide"); else if (y > last + 6) document.body.classList.add("iwhide");
  last = y; }, true); })();
ACT.iwPg = el => { IWPG = +el.dataset.pg; const p = $("#iwpages"); if (p) p.scrollTo({ left: p.clientWidth * IWPG, behavior: "smooth" }); $$("#iwdots [data-pg]").forEach(b => b.classList.toggle("on", +b.dataset.pg === IWPG)); };
ACT.iwWhy = el => { haptic(); toast(el.dataset.w); };

// ----- strength page: best set of each workout, as an estimated max -----
function iwStrength(s, it, ex) {
  let H = histFor(it.ex, s.id).slice(-8), demo = false;
  if (H.length < 2 && ex.eq !== "bw" && /Chest/.test(tagsOf(it.ex)[0] || "")) { H = iwSample(s, it, ex); demo = true; }
  if (ex.eq === "bw" || H.length < 2) return '<div class="iw-card"><span class="ct">Strength</span><span class="cs">Best set each workout</span><p class="iw-empty">' + (H.length ? "One workout so far. Your line starts after the next one." : "Your strength line starts after this workout.") + "</p></div>";
  const best = x => x.sets.reduce((a, b) => iwE1(b.kg, b.reps) > iwE1(a.kg, a.reps) ? b : a);
  const STR = H.map(x => Math.round(iwE1(best(x).kg, best(x).reps) * 2) / 2), DT = H.map(x => { const d = new Date(x.d + "T12:00:00"); return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }); });
  const avg = STR.reduce((a, b) => a + b) / STR.length;
  let h = '<div class="iw-card"><span class="ct">Strength' + (demo ? '<em class="iw-demo">Sample</em>' : "") + '</span><span class="cs">Best set each workout</span><div class="scs"><div><span><i></i>Last time</span><b class="pk">' + fmtKg(STR[STR.length - 1]) + '<small>kg</small></b></div><div><span><i class="g"></i>Average</span><b>' + fmtKg(Math.round(avg * 10) / 10) + "<small>kg</small></b></div></div>" + iwChart(STR, DT) + "</div>";
  h += '<div class="iw-tiles">' + H.slice(-3).reverse().map((x, k) => { const b = best(x); return '<div class="tile' + (k ? "" : " now") + '"><div class="d">' + DT[DT.length - 1 - k] + '</div><div class="w">' + fmtKg(b.kg) + "<small> × " + b.reps + '</small></div><div class="pp">' + x.sets.map(y => '<i class="' + (y === b ? "b" : "") + '"></i>').join("") + "</div></div>"; }).join("") + "</div>";
  return h;
}
// made-up history so the strength page can be seen before real workouts exist; never saved
function iwSample(s, it, ex) {
  const R = rowsFor(s, s.items.indexOf(it)), top = (R && R.rows[0] && R.rows[0].kg) || 20, st = ex.step || 2.5, out = [], d0 = new Date();
  const steps = [-4, -3.5, -3, -3, -2, -1.5, -1, 0].map(x => x / 2);
  steps.forEach((k, q) => { const dt = new Date(d0); dt.setDate(d0.getDate() - (8 - q) * 7);
    const kg = Math.max(st, Math.round((top + k * st * 0.6) / st) * st), reps = [8, 9, 8, 9, 8, 10, 9, 9][q];
    out.push({ d: dt.toISOString().slice(0, 10), sets: [{ kg, reps }, { kg, reps: reps - 1 }, { kg, reps: reps - 2 }] }); });
  return out;
}
function iwChart(STR, DT) {
  const W = 330, T = 10, B = 150, Lx = 6, Rx = W - 6, mn = Math.min(...STR) - 2, mx = Math.max(...STR) + 2, n = STR.length;
  const X = k => Lx + k * (Rx - Lx) / (n - 1), Y = v => T + (1 - (v - mn) / (mx - mn)) * (B - T), P = STR.map((v, k) => [X(k), Y(v)]);
  let d = "M" + P[0][0].toFixed(1) + " " + P[0][1].toFixed(1);
  for (let k = 0; k < n - 1; k++) { const a = P[k - 1] || P[k], b = P[k], c = P[k + 1], e = P[k + 2] || c; d += " C" + (b[0] + (c[0] - a[0]) / 6).toFixed(1) + " " + (b[1] + (c[1] - a[1]) / 6).toFixed(1) + " " + (c[0] - (e[0] - b[0]) / 6).toFixed(1) + " " + (c[1] - (e[1] - b[1]) / 6).toFixed(1) + " " + c[0].toFixed(1) + " " + c[1].toFixed(1); }
  const xm = (n - 1) / 2, ym = STR.reduce((a, b) => a + b) / n, den = STR.reduce((a, v, k) => a + (k - xm) ** 2, 0), sl = den ? STR.reduce((a, v, k) => a + (k - xm) * (v - ym), 0) / den : 0, mid = Math.round(xm);
  let ticks = ""; for (let k = 0; k < n; k++) ticks += '<line x1="' + X(k) + '" x2="' + X(k) + '" y1="' + (B + 4) + '" y2="' + (B + 10) + '" stroke="rgba(235,235,245,' + (k === 0 || k === n - 1 || k === mid ? ".45" : ".22") + ')" stroke-width="1.6" stroke-linecap="round"/>';
  return '<svg viewBox="0 0 ' + W + " " + (B + 30) + '" width="100%" style="margin-top:10px;overflow:visible"><path d="' + d + " L" + Rx + " " + B + " L" + Lx + " " + B + ' Z" fill="#FF6482" fill-opacity=".14"/>'
    + '<path d="M' + Lx + " " + Y(ym - sl * xm).toFixed(1) + " L" + Rx + " " + Y(ym + sl * xm).toFixed(1) + '" stroke="rgba(235,235,245,.42)" stroke-width="2" stroke-linecap="round"/>'
    + '<path d="' + d + '" fill="none" stroke="#FF6482" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="' + P[n - 1][0] + '" cy="' + P[n - 1][1] + '" r="5" fill="#FF6482" stroke="#1C1C1E" stroke-width="2.5"/>' + ticks
    + '<text x="' + (Lx - 2) + '" y="' + (B + 26) + '" class="sct">' + DT[0] + '</text><text x="' + X(mid) + '" y="' + (B + 26) + '" class="sct" text-anchor="middle">' + DT[mid] + '</text><text x="' + (Rx + 2) + '" y="' + (B + 26) + '" class="sct" text-anchor="end">' + DT[n - 1] + "</text></svg>";
}

// ----- logging from the bar, drop sets, moving on -----
ACT.iwLog = () => {
  const s = activeSession(); if (!s || LOGI < 0 || LOGI >= s.items.length) return; const c = iwCur(s, LOGI);
  if (!c) return ACT.iwNext();
  if (c.d >= 0) return ACT.iwDropTick({ dataset: { i: String(LOGI), k: String(c.k), d: String(c.d) } });
  ACT.tick({ dataset: { i: String(LOGI), k: String(c.k) }, closest: () => null });
};
function iwResume(s) { const P = pauseOf(s); if (!P.at) return; P.total = (P.total || 0) + Date.now() - P.at; P.at = null; try { localStorage.setItem(pauseKey(s), JSON.stringify(P)); } catch (_) {} }
ACT.iwNext = () => {
  const s = activeSession(); if (!s) return; closeSheet(); iwResume(s);
  let n = -1; for (let j = LOGI + 1; j < s.items.length; j++) if (!exDone(s, j)) { n = j; break; }
  if (n < 0) for (let j = 0; j < s.items.length; j++) if (!exDone(s, j)) { n = j; break; }
  IWPG = 0; ACT.goEx({ dataset: { i: String(n < 0 ? s.items.length : n) } });
};
ACT.iwFixNext = () => { IWPG = 0; ACT.goEx({ dataset: { i: "0" } }); };
function iwAddDrop(s, i, k) {
  const it = s.items[i], R = rowsFor(s, i), ex = R.ex, key = s.id + ":" + i + ":" + k, pl = (IWDROP[key] = IWDROP[key] || []), dl = iwDropsLogged(s, i, k);
  const st = R.logged[k], D = DRAFT[key] || {}, prev = pl.length ? pl[pl.length - 1] : dl.length ? dl[dl.length - 1] : { kg: st ? st.kg : (numIn(D.kg) != null ? numIn(D.kg) : R.rows[k].kg), reps: st ? st.reps : R.rows[k].reps };
  if (!prev.kg) return toast("Type the weight first");
  const step = ex.step || 2.5;
  pl.push({ kg: Math.max(step, Math.round(prev.kg * 0.8 / step) * step), reps: prev.reps || R.rows[k].lo });
  if (st && REST) stopRest();
  haptic(); renderPage(true); toast("Drop set added. Go straight away.");
}
ACT.iwDropTick = el => {
  const s = activeSession(); if (!s) return; if (GP) gpClose();
  const i = +el.dataset.i, k = +el.dataset.k, d = +el.dataset.d, it = s.items[i], dk = s.id + ":" + i + ":" + k, dl = iwDropsLogged(s, i, k);
  if (d < dl.length) { addEvent("entity.deleted", { ref: dl[d].id }); rebuild(); haptic(); renderPage(true); return; }
  const R = rowsFor(s, i); if (!R.logged[k]) return toast("Log set " + (k + 1) + " first, then the drop");
  const pl = IWDROP[dk] || [], j = d - dl.length, x = pl[j]; if (!x) return;
  const key = "dr:" + dk + ":" + j, kg = numIn(GV[key + ":kg"]) != null ? numIn(GV[key + ":kg"]) : x.kg, reps = numIn(GV[key + ":r"]) != null ? Math.round(numIn(GV[key + ":r"])) : x.reps;
  if (!reps) return toast("Type your reps");
  // drop sets are saved like warm-up sets (their own numbers, kept out of scores and history for now)
  addEvent("set.logged", { sessionId: s.id, exId: it.ex, idx: 100 + k * 10 + dl.length, kg, reps, rir: 0, w: true, note: "drop" });
  pl.splice(j, 1); delete GV[key + ":kg"]; delete GV[key + ":r"];
  // the planned drops after this one shift up a slot
  pl.forEach((p, q) => { const a = "dr:" + dk + ":" + (q + j + 1), b = "dr:" + dk + ":" + (q + j); ["kg", "r"].forEach(f => { if (GV[a + ":" + f] != null) { GV[b + ":" + f] = GV[a + ":" + f]; delete GV[a + ":" + f]; } }); });
  rebuild(); haptic();
  if (!pl.length && setOn("restOn")) startRest(it.rest || R.ex.rest || 90);
  renderPage(true);
};
// double tap a set (not its tick) = a drop set after it
document.addEventListener("click", e => {
  if (!PAGE || PAGE.kind !== "log") return;
  const row = e.target.closest(".iw-row.tr"); if (!row || e.target.closest(".ck,.ast")) { IWTAP = { k: null, t: 0 }; return; }
  const key = row.dataset.i + ":" + row.dataset.k, now = Date.now();
  if (IWTAP.k === key && now - IWTAP.t < 330) {
    e.stopPropagation(); e.preventDefault(); IWTAP = { k: null, t: 0 };
    if (KP) kpClose(true); if (GP) gpClose();
    iwAddDrop(activeSession(), +row.dataset.i, +row.dataset.k); return;
  }
  IWTAP = { k: key, t: now };
}, true);

// ----- the pause sheet, the score, the list of exercises -----
ACT.iwPause = () => {
  const s = activeSession(); if (!s) return; const P = pauseOf(s);
  if (P.at) return ACT.pauseToggle();
  P.at = Date.now(); try { localStorage.setItem(pauseKey(s), JSON.stringify(P)); } catch (_) {}
  haptic(); renderPage(true); iwPauseSheet();
};
function iwPauseSheet() {
  const s = activeSession(), i = LOGI, inEx = i >= 0 && i < s.items.length, d = ' data-i="' + i + '"';
  let h = '<div class="iw-srow"><button class="iwb y" data-a="pauseToggle" aria-label="Resume">' + IWI.resume + '</button><div class="tm" id="mclock">Paused</div><span></span></div>';
  h += '<button class="iw-sb red" data-a="finish">' + IWI.flag + "End Workout</button>";
  if (inEx) h += '<div class="iw-half"><button class="iw-sb" data-a="iwDropMenu">' + IWI.drop + 'Drop Set</button><button class="iw-sb" data-a="ssPick"' + d + ">" + IWI.ss + "Superset</button></div>";
  h += '<div class="iw-half">' + (inEx ? '<button class="iw-sb red2" data-a="removeEx"' + d + ">" + IWI.trash + "Remove</button>" : "") + '<button class="iw-sb" data-a="iwSettings">' + IWI.gear + "Settings</button></div>";
  openSheet("", "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + h + "</div>", { ios: true, name: "iwpause" });
}
// the three-line menu: everything else
ACT.iwMenu = () => {
  const s = activeSession(); if (!s) return; const i = LOGI, inEx = i >= 0 && i < s.items.length, d = ' data-i="' + i + '"';
  const row = (ic, t, a, x, c) => '<button class="iw-mr' + (c ? " " + c : "") + '" data-a="' + a + '"' + (x || "") + ">" + ic + "<b>" + t + "</b></button>";
  let h = '<div class="iw-mg">' + row(IWI.list, "All Exercises", "iwList") + row(IWI.plus, "Add Exercise", "addEx")
    + (inEx ? row(IWI.swap, "Swap Exercise", "swapEx", d) + row(IWI.skip, "Skip Exercise", "iwSkip") : "") + "</div>";
  openSheet("", "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + h + "</div>", { ios: true, name: "iwmenu" });
};
const iwVars = s => { const C = IWC[iwKind(s, LOGI)]; return "--d1:" + C[0] + ";--d2:" + C[1] + ";--d3:" + C[2]; };
// settings, in the same Apple style as the rest of the workout
const IWSET = [["restOn", "Rest Timer", "Counts down after every set", true], ["rirTrack", "Reps in Reserve", "Show the colour badge on each set", true],
  ["ssScroll", "Superset Auto-Scroll", "Go to the paired exercise after each set", true], ["autoNext", "Auto Next", "Move on when every set is done", true],
  ["keepAlive", "Keep Screen On", "During a workout", true]];
ACT.iwSettings = () => {
  const s = activeSession(), vol = S.settings.vol == null ? 0.6 : S.settings.vol;
  let h = '<div class="iw-mg">' + IWSET.map(r => { const on = setOn(r[0], r[3]); return '<button class="iw-mr sw8" data-a="iwSetTog" data-k="' + r[0] + '" data-def="' + (r[3] ? 1 : 0) + '"><span class="m"><b>' + r[1] + "</b><span>" + r[2] + '</span></span><i class="tg8' + (on ? " on" : "") + '"><i></i></i></button>'; }).join("") + "</div>";
  h += '<div class="iw-seg">' + [["0", "Off"], ["0.35", "Soft"], ["0.6", "Normal"], ["1", "Loud"]].map(([v, n]) => '<button class="' + (Math.abs(vol - +v) < 0.01 ? "on" : "") + '" data-a="iwSetVol" data-v="' + v + '">' + n + "</button>").join("") + '</div><p class="iw-cap">Rest chime</p>';
  openSheet("Settings", "", '<div class="iw-sheet iw8" style="' + (s ? iwVars(s) : "") + '">' + h + "</div>", { ios: true, name: "iwset" });
};
ACT.iwSetTog = el => { const k = el.dataset.k, cur = setOn(k, el.dataset.def === "1"); addEvent("settings.upserted", { [k]: !cur }); haptic(); if (k === "keepAlive" && cur) wakeOff(); ACT.iwSettings(); };
ACT.iwSetVol = el => { addEvent("settings.upserted", { vol: +el.dataset.v }); if (+el.dataset.v) beep(); ACT.iwSettings(); };
ACT.iwPauseLog = () => { iwResume(activeSession()); closeSheet(); ACT.iwLog(); };
ACT.iwDropMenu = () => {
  const s = activeSession(), i = LOGI, R = rowsFor(s, i); closeSheet(); iwResume(s);
  let k = -1; for (let q = R.rows.length - 1; q >= 0; q--) if (R.logged[q]) { k = q; break; }
  if (k < 0) k = (iwCur(s, i) || { k: 0 }).k;
  iwAddDrop(s, i, k);
};
ACT.iwScoreSheet = () => {
  const s = activeSession(); if (!s) return; const C = IWC[iwKind(s, LOGI)], sc = iwScore(s), sets = sessionSets(s.id), vol = sets.reduce((a, x) => a + (x.kg || 0) * x.reps, 0);
  openSheet("Training score today", "", '<div class="iw-sheet"><div class="iw-big">' + iwRing(190, 22, sc, C) + '<div class="v"><div><b>' + Math.round(sc * 100) + '</b><span>of 100</span></div></div></div>'
    + '<div class="iw-three"><div><b>' + sets.length + '</b><span>Sets</span></div><div><b>' + Math.round(vol).toLocaleString() + '</b><span>kg lifted</span></div><div><b>' + Math.round(elapsed(s) / 60000) + '</b><span>Minutes</span></div></div>'
    + '<p class="iw-foot">Goes up with every set you log today. It feeds the training score on your dashboard.</p></div>', { ios: true, name: "iwscore" });
};
ACT.iwHow = () => { const s = activeSession(); if (!s) return; const it = s.items[Math.max(0, Math.min(s.items.length - 1, LOGI))]; if (it) ACT.infoSheet({ dataset: { ex: it.ex } }); };
ACT.iwList = () => {
  const s = activeSession(); if (!s) return; const lab = ssLabels(s.items), fixAll = fixDone(s, "f", BACK_FIX.length).every(Boolean);
  const row = (i, img, name, sub, on, done) => '<button class="iw-lr' + (on ? " on" : "") + '" data-a="iwGo" data-i="' + i + '">' + img + '<span class="m"><b>' + esc(name) + "</b><span>" + sub + "</span></span>" + (done ? '<span class="okc">' + IWI.check + "</span>" : "") + "</button>";
  let h = row(-1, '<span class="iw-lt w">' + IWI.fire + "</span>", "Warm-up", IWPH.w.sub, LOGI === -1, iwPhDone(s, "w"));
  s.items.forEach((it, i) => { const n = Object.keys(loggedByIdx(s, it.ex)).length; h += row(i, '<img class="iw-lt" alt="" src="' + iwHero(it.ex) + '">', (getEx(it.ex) || {}).n || it.ex, (lab[i] ? lab[i] + " · " : "") + n + " of " + it.n + " sets", LOGI === i, exDone(s, i)); });
  h += row(s.items.length, '<span class="iw-lt w">' + IWI.flag + "</span>", "Cool-down", IWPH.c.sub, LOGI === s.items.length, iwPhDone(s, "c"));
  openSheet("Exercises", s.name || "", '<div class="iw-sheet">' + h + '<button class="iw-sb" data-a="addEx" style="margin-top:10px">' + IWI.plus + "Add Exercise</button></div>", { ios: true, tall: true, name: "iwlist" });
};
ACT.iwGo = el => { closeSheet(); iwResume(activeSession()); IWPG = 0; ACT.goEx(el); };

// ----- rest and clock in the floating bar -----
function paintRest() {
  const bar = $("#iwbar"), t = $("#restt");
  if (!REST) { if (bar) bar.classList.remove("rest", "go"); return; }
  const left = REST.end - Date.now();
  if (left <= 0 && !REST.rang) { REST.rang = true; beep(); haptic(); setTimeout(() => { if (REST && REST.rang) { stopRest(); toast("Rest done. Next set."); } }, 5000); }
  if (bar) { bar.classList.add("rest"); bar.classList.toggle("go", !!REST.rang); }
  if (t) t.textContent = REST.rang ? "Go" : restLeft();
  if (SHEET === "rest") { const x = $("#restBig"); if (x) x.textContent = REST.rang ? "0:00" : restLeft(); }
}
// keypad typing shows in the number only, so "kg" and the reps-in-reserve badge stay put
function kpShow() {
  const cell = $('.tr[data-i="' + KP.i + '"][data-k="' + KP.k + '"] .cellb[data-f="' + (KP.f === "kg" ? "kg" : "reps") + '"]'); if (!cell) return;
  const t = $(".nv", cell) || cell, c = kpCtx(), D = DRAFT[kpKey()] || {};
  $$(".cellb.act").forEach(x => x.classList.remove("act"));
  if (!KP.typed && KP.f !== "p") { t.textContent = kpCur(); cell.classList.add("ph", "act"); return; }
  if (KP.f === "kg") { t.textContent = KP.buf; cell.classList.remove("ph"); }
  else { const full = KP.f === "reps" ? (KP.typed ? KP.buf : "") : (c.st ? c.st.reps : (D.reps || (c.r.reps != null ? c.r.reps : c.r.lo))), pp = KP.f === "p" ? (KP.typed ? KP.buf : "") : (c.st ? c.st.p : D.p); t.innerHTML = esc(String(full)) + (KP.f === "p" || +pp ? '<em class="pp">+' + esc(String(pp || "")) + "</em>" : ""); cell.classList.remove("ph"); }
  cell.classList.add("act");
}

// ----- tap-to-load: bar and plates, or a pair of dumbbells (chest exercises for now) -----
const IWLOAD = (() => { try { return JSON.parse(localStorage.getItem("nitfit:load") || "{}"); } catch (_) { return {}; } })();
const iwLoadSave = () => { try { localStorage.setItem("nitfit:load", JSON.stringify(IWLOAD)); } catch (_) {} };
const IWPLATES = [25, 20, 15, 10, 5, 2.5, 1.25];
const IWPRESS = ["mach_inc_press", "mach_chest_press"];
function iwLoadKind(ex) {
  if (tagsOf(ex.id)[0] !== "Chest") return null;
  if (ex.eq === "db") return "db";
  if (ex.eq === "bb" || ex.eq === "smith") return ex.eq;
  if (ex.eq === "plate" || IWPRESS.includes(ex.id)) return "machine";
  if (ex.eq === "machine" || ex.eq === "cable") return "stack";
  return null;
}
const iwSum = a => (a || []).reduce((x, y) => x + y, 0);
function iwPlateSvg(list, side, lit) {
  // plates from the inside out; height by weight
  const Hh = { 25: 92, 20: 92, 15: 80, 10: 68, 5: 50, 2.5: 40, 1.25: 32 }, Ww = { 25: 13, 20: 12, 15: 11, 10: 10, 5: 8, 2.5: 7, 1.25: 6 };
  let x = 5, out = "";
  list.forEach((p, q) => { const h = Hh[p] || 40, w = Ww[p] || 8, px = side < 0 ? -x - w : x; out += '<rect class="pt' + (lit ? " on" : "") + '" style="--o:' + (0.55 + 0.45 * (h / 92)).toFixed(2) + '" x="' + px + '" y="' + (-h / 2) + '" width="' + w + '" height="' + h + '" rx="2.6"/>'; x += w + 1.6; });
  return out;
}
function iwLoader(s, i, ex) {
  const kind = iwLoadKind(ex); if (!kind) return "";
  const L = IWLOAD[ex.id] || {}, lit = L.bar != null && L.sid === s.id;
  if (kind === "db") {
    const w = L.db; const on = w != null && L.sid === s.id;
    const c = on ? " on" : "", bell = x => '<g transform="translate(' + x + ',46)"><rect class="hd' + c + '" x="-26" y="-3.5" width="52" height="7" rx="3.5"/>'
      + [-1, 1].map(sd => '<rect class="pt' + c + '" style="--o:1" x="' + (sd < 0 ? -40 : 26) + '" y="-21" width="14" height="42" rx="4"/><rect class="pt' + c + '" style="--o:.8" x="' + (sd < 0 ? -50 : 41) + '" y="-15" width="9" height="30" rx="3.5"/><rect class="col' + c + '" x="' + (sd < 0 ? -28 : 24) + '" y="-8" width="4" height="16" rx="1.5"/>').join("") + "</g>";
    return '<div class="iw-load' + (on ? " lit" : "") + '"><button class="iw-eq" data-a="iwDb" aria-label="Set the dumbbell weight"><svg viewBox="0 0 320 92">' + bell(92) + bell(228) + "</svg></button>"
      + '<div class="iw-tot">' + (on ? '<b>' + fmtKg(w) + '<small> kg each hand</small></b><span>' + fmtKg(w * 2) + " kg in total</span>" : "<b class=\"q\">Tap the dumbbells</b><span>Pick the weight you grabbed</span>") + "</div></div>";
  }
  if (kind === "stack") {
    const w = L.st, on = w != null && L.sid === s.id, N = 12, top = ex.eq === "cable" ? 60 : 120, n = on ? Math.max(1, Math.min(N, Math.round(w / top * N))) : 0;
    let pl = ""; for (let q = 0; q < N; q++) pl += '<rect class="pt' + (q < n ? " on" : "") + '" style="--o:1" x="116" y="' + (14 + q * 8.6) + '" width="88" height="6.8" rx="2.2"/>';
    const svg = '<svg viewBox="0 0 320 130"><rect class="fr" x="100" y="4" width="7" height="122" rx="3"/><rect class="fr" x="213" y="4" width="7" height="122" rx="3"/><rect class="fr" x="96" y="2" width="128" height="7" rx="3.5"/>'
      + '<rect class="col' + (on ? " on" : "") + '" x="158" y="9" width="4" height="' + (on ? 8 + n * 8.6 : 112) + '" rx="2"/>' + pl
      + (on ? '<rect class="hd on" x="204" y="' + (11 + (n - 1) * 8.6 + 3.4) + '" width="26" height="6" rx="3"/>' : "") + "</svg>";
    return '<div class="iw-load' + (on ? " lit" : "") + '"><button class="iw-eq" data-a="iwStack" aria-label="Set the weight on the stack">' + svg + "</button>"
      + '<div class="iw-tot">' + (on ? "<b>" + fmtKg(w) + '<small> kg</small></b><span>On the stack</span>' : '<b class="q">Tap the stack</b><span>Pick where you put the pin</span>') + "</div></div>";
  }
  const Lp = L.L || [], Rp = L.R || [], bar = L.bar || 0, tot = bar + iwSum(Lp) + iwSum(Rp);
  // the picture: a bar with two sleeves; a Smith bar sits in its rails; a plate machine has its frame in the middle
  let mid = "";
  if (kind === "smith") mid = '<rect class="fr" x="70" y="6" width="7" height="118" rx="3"/><rect class="fr" x="243" y="6" width="7" height="118" rx="3"/>';
  if (kind === "machine") mid = '<rect class="fr" x="96" y="114" width="128" height="10" rx="5"/><rect class="fr" x="118" y="18" width="8" height="100" rx="4"/><rect class="fr" x="194" y="18" width="8" height="100" rx="4"/>'
    + '<rect class="fr2" x="136" y="26" width="48" height="66" rx="12"/><rect class="fr2" x="130" y="95" width="60" height="13" rx="6.5"/>'
    + '<path class="arm' + (lit ? " on" : "") + '" d="M122 24 L78 58 M198 24 L242 58" stroke-width="9" stroke-linecap="round" fill="none"/>'
    + '<path class="arm' + (lit ? " on" : "") + '" d="M100 41 L112 64 M220 41 L208 64" stroke-width="6" stroke-linecap="round" fill="none"/>';
  const svg = '<svg viewBox="0 0 320 130">' + mid
    + (kind === "machine" ? "" : '<rect class="bar' + (lit ? " on" : "") + '" x="52" y="61" width="216" height="8" rx="4"/>')
    + '<g transform="translate(' + (kind === "machine" ? 80 : 48) + ',' + (kind === "machine" ? 62 : 65) + ')"><rect class="sl' + (lit ? " on" : "") + '" x="-44" y="-5" width="44" height="10" rx="4"/><rect class="col' + (lit ? " on" : "") + '" x="-2" y="-13" width="6" height="26" rx="2"/>' + iwPlateSvg(Lp, -1, lit) + "</g>"
    + '<g transform="translate(' + (kind === "machine" ? 240 : 272) + ',' + (kind === "machine" ? 62 : 65) + ')"><rect class="sl' + (lit ? " on" : "") + '" x="0" y="-5" width="44" height="10" rx="4"/><rect class="col' + (lit ? " on" : "") + '" x="-4" y="-13" width="6" height="26" rx="2"/>' + iwPlateSvg(Rp, 1, lit) + "</g></svg>";
  return '<div class="iw-load' + (lit ? " lit" : "") + '"><div class="iw-eq">' + svg
    + '<button class="hit l" data-a="iwSide" data-s="L" aria-label="Load the left side"></button><button class="hit m" data-a="iwBar" aria-label="Set the ' + (kind === "machine" ? "machine" : "bar") + ' weight"></button><button class="hit r" data-a="iwSide" data-s="R" aria-label="Load the right side"></button></div>'
    + '<div class="iw-tot">' + (lit ? "<b>" + fmtKg(tot) + '<small> kg</small></b><span>' + (kind === "machine" ? "Machine " : "Bar ") + fmtKg(bar) + " kg + plates " + fmtKg(iwSum(Lp) + iwSum(Rp)) + " kg" + (iwSum(Lp) !== iwSum(Rp) ? " · sides differ" : "") + "</span>"
      : '<b class="q">Tap the ' + (kind === "machine" ? "machine" : "bar") + "</b><span>Then tap each side to load plates</span>") + "</div></div>";
}
function iwApplyLoad(total) {
  const s = activeSession(); if (!s || LOGI < 0 || LOGI >= s.items.length) return;
  const i = LOGI, R = rowsFor(s, i); let first = null;
  R.rows.forEach((r, k) => { if (R.logged[k]) return; const key = s.id + ":" + i + ":" + k, D = (DRAFT[key] = DRAFT[key] || {}); D.kg = String(total); D.prop = false; if (first == null) first = k; });
}
ACT.iwBar = () => {
  const s = activeSession(), ex = getEx(s.items[LOGI].ex), kind = iwLoadKind(ex), L = IWLOAD[ex.id] || {};
  const opts = kind === "machine" ? [0, 5, 10, 15, 20, 25, 30] : kind === "smith" ? [0, 5, 7.5, 10, 15, 20] : [10, 15, 20];
  openSheet(kind === "machine" ? "How much does the machine weigh?" : "How much does the bar weigh?", kind === "machine" ? "With no plates on. Pick 0 if you only count plates." : "Most gym bars are 20 kg", '<div class="iw-sheet"><div class="iw-chips">' + opts.map(v => '<button class="' + (L.bar === v ? "on" : "") + '" data-a="iwBarSet" data-v="' + v + '"><b>' + fmtKg(v) + "</b><small>kg</small></button>").join("") + "</div></div>", { ios: true, name: "iwbar" });
};
ACT.iwBarSet = el => {
  const s = activeSession(), ex = getEx(s.items[LOGI].ex), L = (IWLOAD[ex.id] = IWLOAD[ex.id] || { L: [], R: [] });
  L.bar = +el.dataset.v; L.sid = s.id; iwLoadSave(); haptic(); closeSheet(); iwApplyLoad(L.bar + iwSum(L.L) + iwSum(L.R)); renderPage(true);
};
ACT.iwSide = el => {
  const s = activeSession(), ex = getEx(s.items[LOGI].ex), L = IWLOAD[ex.id] || {}, side = el.dataset.s;
  if (L.bar == null || L.sid !== s.id) return ACT.iwBar();
  const list = L[side] || [];
  openSheet(side === "L" ? "Left side" : "Right side", list.length ? "On it: " + list.map(fmtKg).join(" + ") + " kg" : "Tap a plate to put it on",
    '<div class="iw-sheet"><div class="iw-chips plt">' + IWPLATES.map(v => '<button data-a="iwPlate" data-s="' + side + '" data-v="' + v + '"><b>' + fmtKg(v) + "</b><small>kg</small></button>").join("") + "</div>"
    + '<div class="iw-half"><button class="iw-sb" data-a="iwPlate" data-s="' + side + '" data-v="undo">Take one off</button><button class="iw-sb" data-a="iwPlate" data-s="' + side + '" data-v="same">Same as other side</button></div>'
    + '<button class="iw-sb wt" data-a="closeSheet">Done</button></div>', { ios: true, name: "iwside" });
  iwShowLoad();
};
function iwShowLoad() {
  document.body.classList.add("iwlift");
  requestAnimationFrame(() => { const l = $(".iw-load"), pg = $("#page"), sh = $("#sheet .sbody"); if (!l || !pg) return;
    const top = l.getBoundingClientRect().top, room = window.innerHeight - ($("#sheet").offsetHeight || 380) - l.offsetHeight - 8;
    pg.scrollTo({ top: pg.scrollTop + top - Math.max(8, room), behavior: "smooth" }); });
}
ACT.iwPlate = el => {
  const s = activeSession(), ex = getEx(s.items[LOGI].ex), L = (IWLOAD[ex.id] = IWLOAD[ex.id] || { L: [], R: [] }), side = el.dataset.s, o = side === "L" ? "R" : "L", v = el.dataset.v;
  L[side] = L[side] || []; L[o] = L[o] || [];
  L.sid = s.id; if (v === "undo") L[side].pop(); else if (v === "same") L[side] = L[o].slice(); else if (L[side].length < 8) L[side].push(+v);
  iwLoadSave(); haptic(); iwApplyLoad((L.bar || 0) + iwSum(L.L) + iwSum(L.R)); renderPage(true);
  if (v === "same") closeSheet(); else ACT.iwSide({ dataset: { s: side } });
};
ACT.iwStack = () => {
  const s = activeSession(), ex = getEx(s.items[LOGI].ex), L = IWLOAD[ex.id] || {}, opts = [], st = ex.eq === "cable" ? 2.5 : 5, top = ex.eq === "cable" ? 60 : 120;
  for (let v = st; v <= top; v += st) opts.push(v);
  openSheet("Weight on the stack", "Where you put the pin", '<div class="iw-sheet"><div class="iw-chips db">' + opts.map(v => '<button class="' + (L.st === v ? "on" : "") + '" data-a="iwStackSet" data-v="' + v + '"><b>' + fmtKg(v) + "</b></button>").join("") + "</div></div>", { ios: true, name: "iwdb" });
};
ACT.iwStackSet = el => {
  const s = activeSession(), ex = getEx(s.items[LOGI].ex), L = (IWLOAD[ex.id] = IWLOAD[ex.id] || {});
  L.st = +el.dataset.v; L.sid = s.id; iwLoadSave(); haptic(); closeSheet(); iwApplyLoad(L.st); renderPage(true);
};
ACT.iwDb = () => {
  const s = activeSession(), ex = getEx(s.items[LOGI].ex), L = IWLOAD[ex.id] || {}, opts = [];
  for (let v = 2.5; v <= 50; v += 2.5) opts.push(v);
  openSheet("Dumbbell weight", "Weight of one dumbbell", '<div class="iw-sheet"><div class="iw-chips db">' + opts.map(v => '<button class="' + (L.db === v ? "on" : "") + '" data-a="iwDbSet" data-v="' + v + '"><b>' + fmtKg(v) + "</b></button>").join("") + "</div></div>", { ios: true, name: "iwdb" });
};
ACT.iwDbSet = el => {
  const s = activeSession(), ex = getEx(s.items[LOGI].ex), L = (IWLOAD[ex.id] = IWLOAD[ex.id] || {});
  L.db = +el.dataset.v; L.sid = s.id; iwLoadSave(); haptic(); closeSheet(); iwApplyLoad(L.db); renderPage(true);
};
// the extra room under the picture goes once the plate sheet is closed
["click", "touchend"].forEach(t => document.addEventListener(t, () => setTimeout(() => { if (document.body.classList.contains("iwlift") && !$("#sheet").classList.contains("on")) document.body.classList.remove("iwlift"); }, 450)));

// 15.8: no back fix page; the workout opens on the first exercise not done
function pickLogi(s) {
  if (LOGI != null && LOGI >= 0 && LOGI <= s.items.length) return LOGI;
  for (let i = 0; i < s.items.length; i++) if (!exDone(s, i)) return i;
  return s.items.length;
}
// 15.8: finishing goes straight home with a short note, no summary page
function finishNow() {
  const s = activeSession(); if (!s) return;
  addEvent("session.finished", { sessionId: s.id }); stopRest(); wakeOff(); haptic(); syncNow();
  try { localStorage.removeItem(pauseKey(s)); } catch (_) {}
  PAGE = null; STACK = []; LOGI = null; TAB = "dashboard"; render(); toast("Workout saved");
}
// 15.8 swipe down to minimize: replaced in 15.10 (the page follows the finger and falls into the mini bar)
// 15.8: the old Workout settings page is gone; every way in opens the new settings sheet
ACT.wsettings = () => ACT.iwSettings();

// ===== 15.9 =====
// End Workout ends it at once and keeps only the sets that were ticked
ACT.finish = () => {
  const s = activeSession(); if (!s) return; if (KP) kpClose(); closeSheet(); closeDialog();
  if (!sessionSets(s.id).length) { addEvent("entity.deleted", { ref: s.id }); try { localStorage.removeItem(pauseKey(s)); } catch (_) {} rebuild(); stopRest(); wakeOff(); PAGE = null; STACK = []; LOGI = null; render(); toast("Nothing was logged, so the workout was removed"); return; }
  finishNow();
};
// the bar and its dots live outside the page, so nothing on the page can move them off the bottom
function iwPortal() {
  let f = document.getElementById("iwfix");
  const pg = document.getElementById("page"), w = PAGE && PAGE.kind === "log" && pg ? pg.querySelector(".iw") : null;
  if (!w) { if (f) f.remove(); document.body.classList.remove("iwhide"); return; }
  if (!f) { f = document.createElement("div"); f.id = "iwfix"; document.body.appendChild(f); }
  f.setAttribute("style", w.getAttribute("style") || "");
  const bar = pg.querySelector("#iwbar"), dots = pg.querySelector("#iwdots");
  if (bar || dots) { f.innerHTML = ""; if (bar) f.appendChild(bar); if (dots) f.appendChild(dots); }
}
{ const _rp = renderPage; renderPage = function () { const r = _rp.apply(this, arguments); iwPortal(); return r; }; }
{ const _r = render; render = function () { const r = _r.apply(this, arguments); iwPortal(); return r; }; }
// the big muscle pictures of today's workout load once, up front
let IWPRE = "";
function iwPreload(s) { if (!s || IWPRE === s.id) return; IWPRE = s.id; s.items.forEach(it => { const im = new Image(); im.decoding = "async"; im.src = iwHero(it.ex); }); }
{ const _v = vLog; vLog = function () { const h = _v.apply(this, arguments); try { iwPreload(activeSession()); } catch (_) {} return h; }; }
// press and hold a set to delete it
(() => { let t = null, x0 = 0, y0 = 0, eat = false;
  const stop = () => { if (t) { clearTimeout(t); t = null; } };
  document.addEventListener("pointerdown", e => {
    if (!PAGE || PAGE.kind !== "log") return; const row = e.target.closest(".iw-row.tr"); if (!row || e.target.closest(".ck")) return;
    x0 = e.clientX; y0 = e.clientY; stop();
    t = setTimeout(() => { t = null; eat = true; haptic(); row.classList.add("held"); if (KP) kpClose(true); iwDelAsk(+row.dataset.i, +row.dataset.k); setTimeout(() => row.classList.remove("held"), 400); }, 480);
  }, true);
  document.addEventListener("pointermove", e => { if (t && (Math.abs(e.clientX - x0) > 10 || Math.abs(e.clientY - y0) > 10)) stop(); }, true);
  ["pointerup", "pointercancel", "scroll"].forEach(ev => document.addEventListener(ev, stop, true));
  document.addEventListener("click", e => { if (eat) { eat = false; e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener("contextmenu", e => { if (PAGE && PAGE.kind === "log" && e.target.closest(".iw-row")) e.preventDefault(); }, true);
})();
function iwDelAsk(i, k) {
  const s = activeSession(); if (!s) return;
  openSheet("", "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '"><button class="iw-sb red" data-a="iwDelSet" data-i="' + i + '" data-k="' + k + '">' + IWI.trash + "Delete Set " + (k + 1) + '</button><button class="iw-sb" data-a="closeSheet" style="margin-top:10px">Cancel</button></div>', { ios: true, name: "iwdel" });
}
ACT.iwDelSet = el => {
  const s = activeSession(); if (!s) return; closeSheet();
  const i = +el.dataset.i, k = +el.dataset.k, it = s.items[i], L = loggedByIdx(s, it.ex);
  if (L[k]) addEvent("entity.deleted", { ref: L[k].id });
  // the sets after it move up one place
  Object.keys(L).map(Number).filter(n => n > k && n < 100).sort((a, b) => a - b).forEach(n => {
    const x = L[n]; addEvent("entity.deleted", { ref: x.id });
    const e = { sessionId: s.id, exId: it.ex, idx: n - 1, kg: x.kg, reps: x.reps }; ["rir", "p", "note", "q"].forEach(f => { if (x[f] != null) e[f] = x[f]; });
    addEvent("set.logged", e);
  });
  for (let q = k; q < it.n; q++) { const a = s.id + ":" + i + ":" + q, b = s.id + ":" + i + ":" + (q + 1); if (DRAFT[b]) DRAFT[a] = DRAFT[b]; else delete DRAFT[a]; }
  rebuild();
  if (it.n > 1) editItems(items => { items[i].n -= 1; });
  haptic(); renderPage(true); toast("Set deleted");
};

// ===== 15.10 =====
// Deleting a set also takes its drop sets with it, and the sets after it carry their drops up one place.
// Before, a planned drop stayed parked on the old set number, so Add Set brought the deleted set back.
function iwShiftSet(s, i, k) {
  const it = s.items[i], pre = s.id + ":" + i + ":";
  for (let q = k; q < it.n + 1; q++) {
    const a = pre + q, b = pre + (q + 1);
    if (IWDROP[b]) IWDROP[a] = IWDROP[b]; else delete IWDROP[a];
    if (PENDRIR[b] !== undefined) PENDRIR[a] = PENDRIR[b]; else delete PENDRIR[a];
    Object.keys(GV).forEach(g => { if (g.indexOf("dr:" + a + ":") === 0) delete GV[g]; });
    Object.keys(GV).forEach(g => { if (g.indexOf("dr:" + b + ":") === 0) { GV["dr:" + a + ":" + g.slice(("dr:" + b + ":").length)] = GV[g]; delete GV[g]; } });
  }
  // logged drop sets: the deleted set's go, later ones move up
  const w = warmLogged(s, it.ex);
  Object.keys(w).map(Number).filter(n => n >= 100).sort((x, y) => x - y).forEach(n => {
    const sk = Math.floor((n - 100) / 10), x = w[n];
    if (sk < k) return;
    addEvent("entity.deleted", { ref: x.id });
    if (sk === k) return;
    const e = { sessionId: s.id, exId: it.ex, idx: n - 10, kg: x.kg, reps: x.reps, rir: x.rir != null ? x.rir : 0, w: true, note: x.note || "drop" };
    addEvent("set.logged", e);
  });
}
{ const _del = ACT.iwDelSet; ACT.iwDelSet = el => { const s = activeSession(); if (s) { const i = +el.dataset.i, k = +el.dataset.k; iwShiftSet(s, i, k); } return _del(el); }; }
// Add Set always adds a fresh set: nothing left over from a set that was deleted
{ const _add = ACT.addSet; ACT.addSet = el => {
  const s = activeSession(); if (s) { const i = +el.dataset.i, it = s.items[i], key = s.id + ":" + i + ":" + it.n;
    delete IWDROP[key]; delete PENDRIR[key]; delete DRAFT[key]; Object.keys(GV).forEach(g => { if (g.indexOf("dr:" + key + ":") === 0) delete GV[g]; });
  }
  return _add(el); }; }
// press and hold a drop set to delete it
(() => { let t = null, x0 = 0, y0 = 0, eat = false;
  const stop = () => { if (t) { clearTimeout(t); t = null; } };
  document.addEventListener("pointerdown", e => {
    if (!PAGE || PAGE.kind !== "log") return; const row = e.target.closest(".iw-row.drop"); if (!row || e.target.closest(".ck")) return;
    const ck = row.querySelector(".ck"); if (!ck) return; x0 = e.clientX; y0 = e.clientY; stop();
    t = setTimeout(() => { t = null; eat = true; haptic(); row.classList.add("held"); if (GP) gpClose(); if (KP) kpClose(true);
      const s = activeSession(); if (s) openSheet("", "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '"><button class="iw-sb red" data-a="iwDelDrop" data-i="' + ck.dataset.i + '" data-k="' + ck.dataset.k + '" data-d="' + ck.dataset.d + '">' + IWI.trash + 'Delete Drop Set</button><button class="iw-sb" data-a="closeSheet" style="margin-top:10px">Cancel</button></div>', { ios: true, name: "iwdel" });
      setTimeout(() => row.classList.remove("held"), 400); }, 480);
  }, true);
  document.addEventListener("pointermove", e => { if (t && (Math.abs(e.clientX - x0) > 10 || Math.abs(e.clientY - y0) > 10)) stop(); }, true);
  ["pointerup", "pointercancel", "scroll"].forEach(ev => document.addEventListener(ev, stop, true));
  document.addEventListener("click", e => { if (eat) { eat = false; e.stopPropagation(); e.preventDefault(); } }, true);
})();
ACT.iwDelDrop = el => {
  const s = activeSession(); if (!s) return; closeSheet();
  const i = +el.dataset.i, k = +el.dataset.k, d = +el.dataset.d, it = s.items[i], dk = s.id + ":" + i + ":" + k, dl = iwDropsLogged(s, i, k), pl = IWDROP[dk] || [];
  if (d < dl.length) {
    // logged drops after it move up so the numbers stay in a row
    dl.forEach((x, q) => { if (q < d) return; addEvent("entity.deleted", { ref: x.id });
      if (q > d) addEvent("set.logged", { sessionId: s.id, exId: it.ex, idx: 100 + k * 10 + q - 1, kg: x.kg, reps: x.reps, rir: x.rir != null ? x.rir : 0, w: true, note: x.note || "drop" }); });
  } else {
    const j = d - dl.length; if (j < pl.length) pl.splice(j, 1);
    for (let q = j; q <= pl.length; q++) { const a = "dr:" + dk + ":" + q, b = "dr:" + dk + ":" + (q + 1); ["kg", "r"].forEach(f => { if (GV[b + ":" + f] != null) GV[a + ":" + f] = GV[b + ":" + f]; else delete GV[a + ":" + f]; }); }
  }
  rebuild(); haptic(); renderPage(true); toast("Drop set deleted");
};

// ----- Apple Music style motion -----
const IWE = "cubic-bezier(.32,.72,0,1)", IWSP = "cubic-bezier(.3,1.25,.5,1)";
function iwRectOf(el) { if (!el || el.hidden) return null; const r = el.getBoundingClientRect(); return r.width ? r : null; }
function iwMiniBox() { return iwRectOf($("#mini")) || { left: innerWidth / 2 - 140, width: 280, top: innerHeight - 150, height: 56 }; }
function iwInto(R) { // the transform that puts the full page into the mini bar's box
  const s = R.width / innerWidth, tx = R.left + R.width / 2 - innerWidth / 2;
  return { s, t: "translate(" + tx.toFixed(1) + "px," + R.top.toFixed(1) + "px) scale(" + s.toFixed(4) + ")", r: (28 / s).toFixed(1) + "px", tx };
}
const iwReduce = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
// open: the workout grows up out of the mini bar; its edges open out from the bar's box (15.12)
const iwClip = (R, r) => "inset(" + R.top.toFixed(1) + "px " + (innerWidth - R.left - R.width).toFixed(1) + "px " + (innerHeight - R.top - R.height).toFixed(1) + "px " + R.left.toFixed(1) + "px round " + r + "px)";
const IWFULL = "inset(0px 0px 0px 0px round 0px)";
function iwBarFly(F, R, out) { // the floating bar and the mini bar are the same glass: one turns into the other
  if (!F) return; const bar = F.querySelector("#iwbar"), B = iwRectOf(bar); if (!B) return;
  const sx = R.width / B.width, sy = R.height / B.height, tx = R.left + R.width / 2 - (B.left + B.width / 2), ty = R.top + R.height / 2 - (B.top + B.height / 2);
  const cs = getComputedStyle(bar).transform, base = cs && cs !== "none" ? cs : "";
  const away = "translate(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px) " + base + " scale(" + sx.toFixed(3) + "," + sy.toFixed(3) + ")", home = base || "none";
  bar.style.transformOrigin = "50% 50%";
  return bar.animate(out ? [{ transform: home, opacity: 1 }, { opacity: 1, offset: .7 }, { transform: away, opacity: 0 }] : [{ transform: away, opacity: 0 }, { opacity: 1, offset: .35 }, { transform: home, opacity: 1 }], { duration: out ? 470 : 540, easing: IWE, fill: out ? "forwards" : "none" });
}
function iwRise(R, mini) {
  const pg = $("#page"), M = $("#main"), F = $("#iwfix"), w = pg.querySelector(".iw");
  pg.style.transformOrigin = "";
  pg.animate([{ clipPath: iwClip(R, 28), webkitClipPath: iwClip(R, 28), backgroundColor: "#3A3A3E" }, { backgroundColor: "#1C1C1E", offset: .4 }, { clipPath: IWFULL, webkitClipPath: IWFULL, backgroundColor: "#000" }], { duration: 560, easing: IWE });
  if (w) w.animate([{ transform: "translateY(" + Math.round((R.top - innerHeight * .5) * .35) + "px) scale(.94)", opacity: 0 }, { opacity: 1, offset: .45 }, { transform: "none", opacity: 1 }], { duration: 560, easing: IWE });
  if (M) M.animate([{ transform: "none", opacity: 1 }, { transform: "scale(.93)", opacity: .4 }], { duration: 560, easing: IWE });
  iwBarFly(F, R, false);
  if (mini) { const g = mini.cloneNode(true); g.removeAttribute("id"); g.className = "iwghost"; g.hidden = false;
    g.setAttribute("style", "left:" + R.left + "px;top:" + R.top + "px;width:" + R.width + "px;height:" + R.height + "px");
    document.body.appendChild(g);
    g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: "ease-out" }).onfinish = () => g.remove(); }
}
let IWFALL = 0;
{ const _res = ACT.resume; ACT.resume = function () {
  const m = $("#mini"), R = !PAGE && !iwReduce() ? iwRectOf(m) : null;
  if (R) $("#page").classList.add("vup");
  const out = _res.apply(this, arguments);
  if (R && PAGE && PAGE.kind === "log") iwRise(R, m);
  return out; }; }
// close, like Apple Music: the whole page slides down off the screen, the app behind comes forward,
// and the floating bar flies into the mini bar. The pull-down and the minimize button do the same thing.
function iwSlideDown(_min, y0, v) {
  const pg = $("#page"), M = $("#main"), F = $("#iwfix"), Hh = innerHeight;
  const mt = M ? (M.style.transform || "scale(.93)") : "", mo = M ? (M.style.opacity || ".4") : "", r0 = y0 > 0 ? (pg.style.borderRadius || "38px") : "0px";
  const Fc = F ? F.cloneNode(true) : null;
  pg.classList.add("vup"); IWFALL = Date.now();
  const out = _min.call(ACT);
  pg.style.transform = ""; pg.style.borderRadius = ""; pg.style.transformOrigin = ""; if (M) { M.style.transform = ""; M.style.opacity = ""; M.style.transition = ""; }
  const R = iwMiniBox(), left = Math.max(80, Hh - y0);
  const dur = Math.round(Math.max(280, Math.min(480, v > .35 ? left / v * 1.3 : 330 + 150 * left / Hh)));
  const a = pg.animate([{ transform: "translate3d(0," + y0.toFixed(1) + "px,0)", borderRadius: r0 }, { borderRadius: "38px", offset: .2 }, { transform: "translate3d(0," + (Hh + 30) + "px,0)", borderRadius: "38px" }],
    { duration: dur, easing: "cubic-bezier(.25,.75,.3,1)", fill: "forwards" });
  a.onfinish = () => { a.cancel(); IWFALL = 0; requestAnimationFrame(() => { if (!PAGE || PAGE.kind !== "log") pg.classList.remove("vup"); }); };
  if (M) M.animate([{ transform: mt, opacity: mo }, { transform: "none", opacity: 1 }], { duration: dur, easing: "cubic-bezier(.25,.75,.3,1)" });
  if (Fc) { Fc.id = "iwfixg"; Fc.style.pointerEvents = "none"; Fc.style.zIndex = "46"; document.body.appendChild(Fc); const fa = iwBarFly(Fc, R, true); if (fa) fa.onfinish = () => Fc.remove(); else Fc.remove(); }
  const m = $("#mini"); if (m && !m.hidden) m.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 0, transform: "translateY(10px)", offset: .35 }, { opacity: 1, transform: "none" }], { duration: dur + 60, easing: "ease-out", fill: "backwards" });
  const T = $("#tabs"); if (T && !T.hidden) T.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: Math.round(dur * .4), fill: "backwards" });
  return out;
}
{ const _min = ACT.minimize; ACT.minimize = function (y0, v) {
  if (!(PAGE && PAGE.kind === "log") || iwReduce()) return _min.apply(this, arguments);
  return iwSlideDown(_min, typeof y0 === "number" ? y0 : 0, typeof v === "number" ? v : 0); }; }
{ const _rp2 = renderPage; renderPage = function () { const r = _rp2.apply(this, arguments); if (!PAGE && !IWFALL) $("#page").classList.remove("vup"); return r; }; }
// pull down anywhere on the workout when it is scrolled to the top: the page follows your finger one to one,
// its corners round, and the app behind comes forward. Let go past a quarter of the screen, or flick, and it closes.
(() => { let y0 = null, x0 = 0, on = false, dy = 0, lt = 0, ly = 0, v = 0;
  const rad = d => Math.min(38, d * .6);
  const paint = d => { const pg = $("#page"), M = $("#main"), F = $("#iwfix"), p = Math.min(1, d / (innerHeight * .8));
    pg.style.transformOrigin = ""; pg.style.transform = "translate3d(0," + d.toFixed(1) + "px,0)"; pg.style.borderRadius = rad(d).toFixed(1) + "px";
    if (M) { M.style.transition = "none"; M.style.transform = "scale(" + (.93 + .07 * p).toFixed(4) + ")"; M.style.opacity = (.4 + .6 * p).toFixed(3); }
    if (F) F.style.transform = "translate3d(0," + d.toFixed(1) + "px,0)"; };
  const clear = () => { const pg = $("#page"), M = $("#main"), F = $("#iwfix"); pg.style.transform = ""; pg.style.borderRadius = ""; if (M) { M.style.transform = ""; M.style.opacity = ""; M.style.transition = ""; } if (F) F.style.transform = ""; };
  document.addEventListener("touchstart", e => { const pg = $("#page"); y0 = null; on = false;
    if (!PAGE || PAGE.kind !== "log" || !pg || pg.scrollTop > 1 || SHEET || KP || e.touches.length > 1 || e.target.closest(".iw-chips8,#sch,.iw-bar,#iwfix,input,textarea")) return;
    y0 = ly = e.touches[0].clientY; x0 = e.touches[0].clientX; lt = Date.now(); v = 0; dy = 0; }, { passive: true });
  document.addEventListener("touchmove", e => { if (y0 == null) return; const y = e.touches[0].clientY, d = y - y0, dx = Math.abs(e.touches[0].clientX - x0), pg = $("#page");
    if (!on) { if (d < 0 || dx > Math.max(d, 4) || pg.scrollTop > 1) { if (d < 0 || dx > 8) y0 = null; return; } if (d < 2) { if (e.cancelable) e.preventDefault(); return; } on = true; }
    if (e.cancelable) e.preventDefault(); const now = Date.now(); v = (y - ly) / Math.max(1, now - lt); ly = y; lt = now; dy = Math.max(0, d); paint(dy); }, { passive: false });
  const end = () => { if (y0 == null) return; y0 = null; if (!on) return; on = false;
    if (dy > innerHeight * .25 || (dy > 50 && v > .45)) { haptic(); ACT.minimize(dy, Math.max(0, v)); return; }
    const pg = $("#page"), M = $("#main"), F = $("#iwfix"), t0 = pg.style.transform, r0 = pg.style.borderRadius, mt = M ? M.style.transform : "", mo = M ? M.style.opacity : "", ft = F ? F.style.transform : "";
    clear();
    pg.animate([{ transform: t0, borderRadius: r0 }, { transform: "none", borderRadius: "0px" }], { duration: 440, easing: IWE });
    if (M && mt) M.animate([{ transform: mt, opacity: mo }, { transform: "scale(.93)", opacity: .4 }], { duration: 440, easing: IWE });
    if (F && ft) F.animate([{ transform: ft }, { transform: "none" }], { duration: 440, easing: IWE }); };
  document.addEventListener("touchend", end, { passive: true }); document.addEventListener("touchcancel", end, { passive: true }); })();
// scroll down with a workout running: the tab bar folds into one row, round Home on the left,
// the workout in the middle, round Progress on the right. Scroll up and it springs back.
function iwFold() {
  let f = document.getElementById("fold"); const T = $("#tabs"); if (!T) return;
  if (!f) { const ico = t => { const b = T.querySelector('[data-tab="' + t + '"] .tic svg.f') || T.querySelector('[data-tab="' + t + '"] .tic svg'); return b ? b.outerHTML : ""; };
    f = document.createElement("div"); f.id = "fold";
    f.innerHTML = '<button class="fb" data-a="tab" data-tab="dashboard" aria-label="Home">' + ico("dashboard") + '</button><button class="fb r" data-a="tab" data-tab="levels" aria-label="Progress">' + ico("levels") + "</button>";
    document.body.appendChild(f); }
  f.dataset.tab = TAB;
}
{ const _r2 = render; render = function () { const r = _r2.apply(this, arguments); try { iwFold(); } catch (_) {} return r; }; }

// ----- Strength, 15.10: one page under the sets, three numbers, a soft line you can slide along -----
function iwSeed(str) { let h = 2166136261; for (let k = 0; k < str.length; k++) { h ^= str.charCodeAt(k); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; }; }
// made-up history so every exercise shows a line before real workouts exist; never saved
function iwSample(s, it, ex) {
  const R = rowsFor(s, s.items.indexOf(it)), bw = ex.eq === "bw", top = bw ? 0 : ((R && R.rows[0] && R.rows[0].kg) || 20), st = ex.step || 2.5, rnd = iwSeed(it.ex), out = [], d0 = new Date(), n = 10;
  for (let q = 0; q < n; q++) {
    // a steady climb to about one step under today's weight, with real-looking ups and downs
    const trend = (q - (n - 1)) * .42 - 1, wob = Math.sin(q * 1.7 + rnd() * 2) * .7 + (rnd() - .5) * .8, lv = Math.min(0, trend + wob);
    const dt = new Date(d0); dt.setDate(d0.getDate() - (n - q) * 7 + Math.round(rnd() * 2));
    const reps = 8 + Math.round(rnd() * 3), kg = bw ? null : Math.max(st, Math.round((top + lv * st) / st) * st);
    out.push({ d: dt.toISOString().slice(0, 10), sets: [{ kg, reps: bw ? Math.max(4, 12 + Math.round(trend + wob * 2)) : reps }, { kg, reps: Math.max(1, reps - 1) }, { kg, reps: Math.max(1, reps - 2) }] });
  }
  return out;
}
function iwStrength(s, it, ex) {
  let H = histFor(it.ex, s.id).slice(-12), demo = false; const bw = ex.eq === "bw";
  if (H.length < 2) { H = iwSample(s, it, ex); demo = true; }
  const best = x => x.sets.reduce((a, b) => (bw ? b.reps > a.reps : ((b.kg || 0) > (a.kg || 0) || ((b.kg || 0) === (a.kg || 0) && b.reps > a.reps))) ? b : a);
  const B = H.map(best), V = B.map(b => bw ? b.reps : b.kg), U = bw ? "reps" : "kg";
  const DT = H.map(x => new Date(x.d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }));
  // a rolling average that follows the line, not a straight ruler
  const AV = V.map((v, k) => { const w = V.slice(Math.max(0, k - 2), k + 1); return w.reduce((a, b) => a + b) / w.length; });
  const pr = Math.max(...V), f = v => bw ? String(Math.round(v)) : fmtKg(Math.round(v * 10) / 10);
  IWSTR = { V, AV, DT, B, U, bw, f, pr };
  const n = V.length, last = n - 1;
  return '<div class="iw-card iw-str"><span class="ct">Strength' + (demo ? '<em class="iw-demo">Sample</em>' : "") + '</span><span class="cs">' + (bw ? "Most reps each workout" : "Heaviest set each workout") + "</span>"
    + '<div class="sc3"><div><span><i></i><em id="s3l">Last time</em></span><b class="pk" id="s3a">' + f(V[last]) + "<small>" + U + '</small></b></div>'
    + '<div><span><i class="g"></i>Average</span><b id="s3b">' + f(AV[last]) + "<small>" + U + "</small></b></div>"
    + '<div><span><i class="y"></i>PR</span><b id="s3c">' + f(pr) + "<small>" + U + "</small></b></div></div>"
    + '<div class="sch" id="sch">' + iwChart(V, DT, AV) + "</div></div>";
}
let IWSTR = null;
function iwChart(V, DT, AV) {
  const W = 330, T = 12, Bm = 132, Lx = 8, Rx = W - 8, n = V.length, all = V.concat(AV || []), lo = Math.min(...all), hi = Math.max(...all), pad = Math.max(1, (hi - lo) * .18), mn = lo - pad, mx = hi + pad;
  const X = k => Lx + k * (Rx - Lx) / Math.max(1, n - 1), Y = v => T + (1 - (v - mn) / (mx - mn)) * (Bm - T);
  const curve = arr => { const P = arr.map((v, k) => [X(k), Y(v)]); let d = "M" + P[0][0].toFixed(1) + " " + P[0][1].toFixed(1);
    for (let k = 0; k < P.length - 1; k++) { const a = P[k - 1] || P[k], b = P[k], c = P[k + 1], e = P[k + 2] || c;
      d += " C" + (b[0] + (c[0] - a[0]) / 6).toFixed(1) + " " + (b[1] + (c[1] - a[1]) / 6).toFixed(1) + " " + (c[0] - (e[0] - b[0]) / 6).toFixed(1) + " " + (c[1] - (e[1] - b[1]) / 6).toFixed(1) + " " + c[0].toFixed(1) + " " + c[1].toFixed(1); }
    return d; };
  const d = curve(V), da = AV ? curve(AV) : "";
  // dates: never two on top of each other
  const lab = []; const add = (k, anc) => { if (k < 0 || k >= n) return; if (lab.some(l => DT[l.k] === DT[k] || Math.abs(X(l.k) - X(k)) < 70)) return; lab.push({ k, anc }); };
  add(0, "start"); add(n - 1, "end"); if (n >= 5) add(Math.round((n - 1) / 2), "middle");
  const tx = l => l.anc === "start" ? Lx - 2 : l.anc === "end" ? Rx + 2 : X(l.k);
  return '<svg viewBox="0 0 ' + W + " " + (Bm + 26) + '" width="100%" style="display:block;margin-top:6px;overflow:visible">'
    + '<defs><linearGradient id="sfv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF6482" stop-opacity=".26"/><stop offset="1" stop-color="#FF6482" stop-opacity="0"/></linearGradient>'
    + '<linearGradient id="sfh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".12" stop-color="#fff"/><stop offset=".88" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
    + '<mask id="sfm" maskContentUnits="userSpaceOnUse"><rect x="0" y="0" width="' + W + '" height="' + (Bm + 26) + '" fill="url(#sfh)"/></mask></defs>'
    + '<path d="' + d + " L" + Rx + " " + Bm + " L" + Lx + " " + Bm + ' Z" fill="url(#sfv)" mask="url(#sfm)"/>'
    + (da ? '<path d="' + da + '" fill="none" stroke="rgba(235,235,245,.5)" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 5"/>' : "")
    + '<path d="' + d + '" fill="none" stroke="#FF6482" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
    + '<circle class="sdot" cx="' + X(n - 1).toFixed(1) + '" cy="' + Y(V[n - 1]).toFixed(1) + '" r="4.5" fill="#FF6482" stroke="#1C1C1E" stroke-width="2.5"/>'
    + '<g class="scrub" style="opacity:0"><line class="sl" x1="0" x2="0" y1="' + (T - 6) + '" y2="' + Bm + '" stroke="rgba(235,235,245,.45)" stroke-width="1"/>'
    + (da ? '<circle class="sa" r="4" fill="#8E8E93" stroke="#1C1C1E" stroke-width="2"/>' : "") + '<circle class="sp" r="5" fill="#FF6482" stroke="#1C1C1E" stroke-width="2.5"/></g>'
    + lab.map(l => '<text x="' + tx(l).toFixed(1) + '" y="' + (Bm + 20) + '" class="sct" text-anchor="' + l.anc + '">' + DT[l.k] + "</text>").join("")
    + "</svg>";
}
// slide a finger along the graph: the three numbers show that day
function iwScrubBind() {
  const box = document.getElementById("sch"); if (!box || box._sb || !IWSTR) return; box._sb = 1;
  const S = IWSTR, n = S.V.length, svg = box.querySelector("svg"), g = svg.querySelector(".scrub"), dot = svg.querySelector(".sdot");
  const W = 330, T = 12, Bm = 132, Lx = 8, Rx = W - 8, all = S.V.concat(S.AV), lo = Math.min(...all), hi = Math.max(...all), pad = Math.max(1, (hi - lo) * .18), mn = lo - pad, mx = hi + pad;
  const X = k => Lx + k * (Rx - Lx) / Math.max(1, n - 1), Y = v => T + (1 - (v - mn) / (mx - mn)) * (Bm - T);
  const l = $("#s3l"), a = $("#s3a"), b = $("#s3b"), u = "<small>" + S.U + "</small>";
  let on = false, lastK = -1;
  const show = e => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, k = Math.max(0, Math.min(n - 1, Math.round((x - Lx) / ((Rx - Lx) / Math.max(1, n - 1)))));
    if (k === lastK) return; lastK = k;
    g.style.opacity = "1"; dot.style.opacity = "0"; g.querySelector(".sl").setAttribute("x1", X(k)); g.querySelector(".sl").setAttribute("x2", X(k));
    const sp = g.querySelector(".sp"); sp.setAttribute("cx", X(k)); sp.setAttribute("cy", Y(S.V[k]));
    const sa = g.querySelector(".sa"); if (sa) { sa.setAttribute("cx", X(k)); sa.setAttribute("cy", Y(S.AV[k])); }
    const bs = S.B[k]; l.textContent = S.DT[k]; a.innerHTML = S.f(S.V[k]) + u + (S.bw ? "" : '<small class="rp">× ' + bs.reps + "</small>"); b.innerHTML = S.f(S.AV[k]) + u; };
  const done = () => { on = false; lastK = -1; g.style.opacity = "0"; dot.style.opacity = "1"; l.textContent = "Last time"; a.innerHTML = S.f(S.V[n - 1]) + u; b.innerHTML = S.f(S.AV[n - 1]) + u; };
  box.addEventListener("pointerdown", e => { on = true; lastK = -1; show(e); });
  box.addEventListener("pointermove", e => { if (on || e.pointerType === "mouse") show(e); });
  ["pointerup", "pointercancel", "pointerleave"].forEach(ev => box.addEventListener(ev, done));
}
{ const _ib = iwBind; iwBind = function () { const r = _ib.apply(this, arguments); try { iwScrubBind(); } catch (_) {} return r; }; }
// on a computer keyboard, Escape minimizes the workout the same way a swipe down does
document.addEventListener("keydown", e => { if (e.key === "Escape" && PAGE && PAGE.kind === "log" && !SHEET && !KP && !GP) ACT.minimize(); });

// ===== 15.11 =====
// No pop-up messages anywhere in the app
function toast() {}
const IWI2 = {
  hist: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3.5 4.5v4h4"/><path d="M12 7.5V12l3 2"/></svg>',
  note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4.5l5 5L9 20H4v-5z"/><path d="M12.5 6.5l5 5"/></svg>',
  rest: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.5M9.5 3h5"/></svg>',
  rec: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4.5v1.5A3.5 3.5 0 0 0 8 11M17 6h2.5v1.5A3.5 3.5 0 0 1 16 11M12 14v3.5M8.5 20.5h7"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  wave: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 8c2.2-2 4.3-2 6.5 0s4.3 2 6.5 0 3.9-1.6 5-.8"/><path d="M3 13c2.2-2 4.3-2 6.5 0s4.3 2 6.5 0 3.9-1.6 5-.8"/><path d="M3 18c2.2-2 4.3-2 6.5 0s4.3 2 6.5 0 3.9-1.6 5-.8"/></svg>'
};
// ----- the extra chips: History, Notes, Rest, Swap, Records -----
const iwNoteKey = ex => "nitfit:exnote:" + ex;
const iwNoteOf = ex => { try { return localStorage.getItem(iwNoteKey(ex)) || ""; } catch (_) { return ""; } };
function iwChipsMore(s, i, it) {
  const d = ' data-i="' + i + '"', nt = iwNoteOf(it.ex);
  return '<button data-a="iwHist"' + d + ">" + IWI2.hist + "History</button>"
    + '<button class="' + (nt ? "has" : "") + '" data-a="iwNote"' + d + ">" + IWI2.note + "Notes</button>"
    + '<button data-a="iwRest"' + d + ">" + IWI2.rest + "Rest " + iwRestTxt(iwRestOf(s, i)) + "</button>"
    + '<button data-a="swapEx"' + d + ">" + IWI.swap + "Swap</button>"
    + '<button data-a="iwRec"' + d + ">" + IWI2.rec + "Records</button>";
}
const iwRestOf = (s, i) => { const it = s.items[i], ex = getEx(it.ex) || {}; return it.rest || ex.rest || 90; };
const iwRestTxt = v => v < 60 ? v + "s" : Math.floor(v / 60) + ":" + String(v % 60).padStart(2, "0");
const iwDate = d => new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
ACT.iwHist = el => {
  const s = activeSession(); if (!s) return; const it = s.items[+el.dataset.i], ex = getEx(it.ex) || {}, H = histFor(it.ex, s.id).slice(-12).reverse();
  const body = H.length ? '<div class="iw-mg">' + H.map(x => '<div class="iw-mr iw-hr"><span class="m"><b>' + iwDate(x.d) + "</b><span>" + x.sets.map(y => (y.kg != null ? fmtKg(y.kg) + " × " : "") + y.reps).join("  ·  ") + "</span></span></div>").join("") + "</div>"
    : '<p class="iw-empty8">No past workouts for this exercise yet. They show here after you log one.</p>';
  openSheet("History", ex.n || "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + body + "</div>", { ios: true, tall: H.length > 5, name: "iwhist" });
};
ACT.iwNote = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i], ex = getEx(it.ex) || {};
  openSheet("Notes", ex.n || "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '"><textarea class="iw-ta" id="iwNoteIn" rows="5" placeholder="Seat height, grip, machine number, anything to remember next time">' + esc(iwNoteOf(it.ex)) + '</textarea><button class="iw-sb pri" data-a="iwNoteSave" data-i="' + i + '">Save</button></div>', { ios: true, name: "iwnote" });
};
ACT.iwNoteSave = el => {
  const s = activeSession(); if (!s) return; const it = s.items[+el.dataset.i], v = ($("#iwNoteIn").value || "").trim();
  try { if (v) localStorage.setItem(iwNoteKey(it.ex), v); else localStorage.removeItem(iwNoteKey(it.ex)); } catch (_) {}
  $("#iwNoteIn").blur(); closeSheet(); haptic(); renderPage(true);
};
ACT.iwRest = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, cur = iwRestOf(s, i), ex = getEx(s.items[i].ex) || {};
  const opts = [45, 60, 90, 120, 150, 180, 240, 300];
  openSheet("Rest time", ex.n || "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '"><div class="iw-rgrid">' + opts.map(v => '<button class="' + (v === cur ? "on" : "") + '" data-a="iwRestSet" data-i="' + i + '" data-v="' + v + '">' + iwRestTxt(v) + "</button>").join("") + '</div><p class="iw-cap">The timer starts by itself after every set of this exercise.</p></div>', { ios: true, name: "iwrest" });
};
ACT.iwRestSet = el => { const i = +el.dataset.i, v = +el.dataset.v; editItems(items => { items[i].rest = v; }); haptic(); ACT.iwRest(el); renderPage(true); };
ACT.iwRec = el => {
  const s = activeSession(); if (!s) return; const it = s.items[+el.dataset.i], ex = getEx(it.ex) || {}, bw = ex.eq === "bw", H = histFor(it.ex, s.id);
  const now = sessionSets(s.id).filter(x => x.exId === it.ex); if (now.length) H.push({ d: s.d || new Date().toISOString().slice(0, 10), sets: now });
  let body;
  if (!H.length) body = '<p class="iw-empty8">No records yet. Your first workout of ' + esc(ex.n || "this exercise") + " sets them.</p>";
  else {
    let hv = null, mr = null, e1 = null, vol = null;
    H.forEach(x => { let v = 0; x.sets.forEach(y => { const kg = y.kg || 0;
      if (!hv || kg > hv.kg || (kg === hv.kg && y.reps > hv.reps)) hv = { kg, reps: y.reps, d: x.d };
      if (!mr || y.reps > mr.reps) mr = { kg, reps: y.reps, d: x.d };
      const e = iwE1(kg, y.reps); if (!e1 || e > e1.v) e1 = { v: e, d: x.d }; v += kg * y.reps; });
      if (!vol || v > vol.v) vol = { v, d: x.d }; });
    const r = (t, v, d) => '<div class="iw-mr iw-rr"><span class="m"><b>' + t + "</b><span>" + iwDate(d) + '</span></span><em>' + v + "</em></div>";
    body = '<div class="iw-mg">' + (bw ? "" : r("Heaviest weight", fmtKg(hv.kg) + " kg × " + hv.reps, hv.d)) + r("Most reps", (bw ? "" : fmtKg(mr.kg) + " kg × ") + mr.reps, mr.d)
      + (bw ? "" : r("Best estimated max", fmtKg(Math.round(e1.v * 2) / 2) + " kg", e1.d) + r("Most weight in one workout", Math.round(vol.v).toLocaleString() + " kg", vol.d)) + "</div>";
  }
  openSheet("Records", ex.n || "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + body + "</div>", { ios: true, name: "iwrec" });
};
// ----- Warm-up page before the first exercise, Cool-down page after the last -----
const IWPH = {
  w: { title: "Warm-up", eyebrow: "Before you lift", sub: "4 moves · about 5 min", pre: "w",
    list: { chest: [["Arm circles", "30 sec each way"], ["Band pull-aparts", "15 reps"], ["Scap push-ups", "10 reps"], ["Push-ups", "10 easy reps"]],
      back: [["Arm circles", "30 sec each way"], ["Cat-cow", "8 slow reps"], ["Band pull-aparts", "15 reps"], ["Dead hang", "20 sec"]],
      legs: [["Bodyweight squats", "15 reps"], ["Leg swings", "10 each side"], ["Hip circles", "10 each way"], ["Walking lunges", "8 each side"]] } },
  c: { title: "Cool-down", eyebrow: "After you lift", sub: "4 moves · about 5 min", pre: "c",
    list: { chest: [["Doorway chest stretch", "45 sec each side"], ["Overhead triceps stretch", "30 sec each side"], ["Cross-body shoulder stretch", "30 sec each side"], ["Child's pose", "45 sec"]],
      back: [["Lat stretch", "45 sec each side"], ["Cross-body shoulder stretch", "30 sec each side"], ["Biceps wall stretch", "30 sec each side"], ["Child's pose", "45 sec"]],
      legs: [["Hip flexor stretch", "45 sec each side"], ["Hamstring stretch", "45 sec each side"], ["Quad stretch", "30 sec each side"], ["Child's pose", "45 sec"]] } }
};
const iwPhList = (s, w) => IWPH[w].list[iwKind(s, w === "w" ? 0 : s.items.length - 1)] || IWPH[w].list.legs;
const iwPhDone = (s, w) => { const L = iwPhList(s, w); return fixDone(s, w, L.length).every(Boolean); };
function iwPhase(s, w, kind) {
  const P = IWPH[w], L = iwPhList(s, w), done = fixDone(s, w, L.length), n = done.filter(Boolean).length;
  let h = '<div class="iw-mc kd-' + (kind || iwKind(s, 0)) + " iw-ph" + (IWDIR ? " in" + (IWDIR > 0 ? "r" : "l") : "") + '"><div class="phic">' + (w === "w" ? IWI.fire : IWI2.wave) + '</div><div class="tx">'
    + '<button class="no" data-a="iwList">' + P.eyebrow + "</button><h2>" + P.title + '</h2><span class="ps">' + (n ? n + " of " + L.length + " done" : P.sub) + "</span></div></div>";
  h += '<div class="iw-pages one" id="iwpages"><section class="iw-page"><div class="iw-list">';
  L.forEach((m, k) => { h += '<div class="iw-row ph' + (done[k] ? " iwd done" : "") + (k ? " sep" : "") + '"><span class="no">' + (k + 1) + '</span><span class="m"><b>' + esc(m[0]) + "</b><span>" + esc(m[1]) + '</span></span><button class="ck" data-a="fix" data-k="' + w + k + '" aria-label="' + (done[k] ? "Done" : "Mark done") + '"><span>' + IWI.check + "</span></button></div>"; });
  h += "</div></section></div>";
  return h;
}
// open on the warm-up until a set is logged or the warm-up is done
function pickLogi(s) {
  if (LOGI != null && LOGI >= -1 && LOGI <= s.items.length) return LOGI;
  if (!sessionSets(s.id).length && !iwPhDone(s, "w")) return -1;
  for (let i = 0; i < s.items.length; i++) if (!exDone(s, i)) return i;
  return s.items.length;
}
{ const _fix = ACT.fix; ACT.fix = el => { _fix(el); const s = activeSession(); if (!s) return;
  const b = document.querySelector('.iw-row.ph .ck[data-k="' + el.dataset.k + '"]'); if (b && b.closest(".iw-row").classList.contains("done")) iwPop(b);
  if (el.dataset.k[0] === "w" && LOGI === -1 && iwPhDone(s, "w")) setTimeout(() => { if (LOGI === -1 && PAGE && PAGE.kind === "log") iwFlip(1); }, 650); }; }
// ----- a set ticked: the circle pops and a ring of the day colour ripples out -----
function iwPop(b) { if (!b) return; b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); }
{ const _tick = ACT.tick; ACT.tick = function (el) { const i = el.dataset.i, k = el.dataset.k; const r = _tick.apply(this, arguments);
  try { iwUnlockAudio(); const b = document.querySelector('.iw-row.tr[data-i="' + i + '"][data-k="' + k + '"] .ck'); if (b && b.closest(".iw-row").classList.contains("done")) iwPop(b); } catch (_) {}
  return r; }; }
// ----- rest timer: a draining day-colour line in the bar, a loud chime when it ends -----
let IWAU = false;
function iwUnlockAudio() { if (IWAU) return; IWAU = true; try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (_) {}
  try { ensureAudio(); if (!AC) return; const b = AC.createBuffer(1, 1, 22050), src = AC.createBufferSource(); src.buffer = b; src.connect(AC.destination); src.start(0); } catch (_) {} }
document.addEventListener("touchend", iwUnlockAudio, { once: true, passive: true });
document.addEventListener("click", iwUnlockAudio, { once: true });
function beep() {
  try { iwUnlockAudio(); ensureAudio(); if (!AC) return; const now = AC.currentTime, vol = S.settings.vol == null ? 1 : S.settings.vol; if (!vol) return;
    // three bright notes, loud enough to hear in earbuds over gym music
    [[0, 1318.5], [0.12, 1760], [0.24, 2093]].forEach(([dt, f]) => { [1, 2].forEach(h => { const o = AC.createOscillator(), g = AC.createGain(); o.type = "sine"; o.frequency.value = f * h;
      const pk = (h === 1 ? 0.55 : 0.12) * vol; g.gain.setValueAtTime(0.0001, now + dt); g.gain.exponentialRampToValueAtTime(pk, now + dt + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, now + dt + 0.55);
      o.connect(g).connect(AC.destination); o.start(now + dt); o.stop(now + dt + 0.6); }); }); } catch (_) {}
}
function paintRest() {
  const bar = $("#iwbar"), t = $("#restt");
  if (!REST) { if (bar) { bar.classList.remove("rest", "go"); bar.style.removeProperty("--rp"); } return; }
  const left = REST.end - Date.now();
  if (left <= 0 && !REST.rang) { REST.rang = true; beep(); haptic(); setTimeout(() => { if (REST && REST.rang) stopRest(); }, 4000); }
  if (bar) { bar.classList.add("rest"); bar.classList.toggle("go", !!REST.rang); bar.style.setProperty("--rp", REST.rang ? "0" : String(Math.max(0, Math.min(1, left / REST.total)))); }
  if (t) t.textContent = REST.rang ? "Go" : restLeft();
}
// ----- the mini bar: pause and skip, like Apple Music -----
function paintMini() {
  const m = $("#mini"), s = activeSession(), show = !!(s && !PAGE && (isStandalone() || /dev/.test(location.search)));
  m.hidden = !show; document.body.classList.toggle("hasmini", show);
  if (!show) return;
  const ci = pickLogi(s), P = pauseOf(s), th = [];
  [ci, ci + 1].forEach(i => { if (i >= 0 && i < s.items.length) th.push('<span class="thumb">' + tallThumb(s.items[i].ex) + "</span>"); });
  m.innerHTML = '<button class="mm" data-a="resume"><span class="clock" id="mclock">' + fmtClock(elapsed(s)) + '</span><span class="mth">' + th.join("") + "</span></button>"
    + '<button class="mb" data-a="pauseToggle" aria-label="' + (P.at ? "Resume" : "Pause") + '">' + (P.at ? I.play : I.pause) + '</button><button class="mb" data-a="miniSkip" aria-label="Next exercise">' + IWI.skip + "</button>";
}
ACT.miniSkip = () => { const s = activeSession(); if (!s) return; const cur = pickLogi(s); let n = s.items.length;
  for (let j = cur + 1; j < s.items.length; j++) if (!exDone(s, j)) { n = j; break; }
  LOGI = Math.min(s.items.length, n); haptic(); paintMini(); };
// ----- Apple-style number pad, with Notes and Full / Partial reps -----
function padGrid(act, hideAct, extra, corner, go, note) {
  const L = { 2: "ABC", 3: "DEF", 4: "GHI", 5: "JKL", 6: "MNO", 7: "PQRS", 8: "TUV", 9: "WXYZ" };
  const k = v => '<button class="kk" data-a="' + act + '" data-v="' + v + '"><b>' + v + "</b>" + (L[v] ? "<small>" + L[v] + "</small>" : "") + "</button>";
  const del = '<button class="kk fn del" data-a="' + act + '" data-v="del" aria-label="Delete"><svg viewBox="0 0 28 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 1.5h15a2.5 2.5 0 0 1 2.5 2.5v12a2.5 2.5 0 0 1-2.5 2.5H9L1.5 10z"/><path d="M13 6.5l7 7M20 6.5l-7 7"/></svg></button>';
  const dot = /data-v="\."/.test(corner || "") ? '<button class="kk fn" data-a="' + act + '" data-v="."><b>.</b></button>' : '<span class="kk fn nil"></span>';
  const fp = /data-a="kpMode"/.test(extra || "") ? '<div class="kp-fp">' + extra.replace(/^<div class="ks pm fp">|<\/div>$/g, "").replace(">F<", ">Full<").replace(">P<", ">Partial<") + "</div>" : "";
  const nt = /kpNote/.test(note || "") ? '<button class="kp-ac" data-a="kpNote">' + IWI2.note + "Notes</button>" : "";
  const nx = go ? go.replace('class="ks go"', 'class="kp-go"') : "";
  const acc = '<div class="kp-acc">' + nt + fp + '<span class="sp"></span><button class="kp-hide" data-a="' + hideAct + '" aria-label="Hide keypad"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button>' + nx + "</div>";
  return acc + '<div class="kp-grid ap">' + k(1) + k(2) + k(3) + k(4) + k(5) + k(6) + k(7) + k(8) + k(9) + dot + k(0) + del + "</div>";
}
// ----- Strength: day colour, the true average, a gold PR dot on the graph -----
function iwSample(s, it, ex) {
  const R = rowsFor(s, s.items.indexOf(it)), bw = ex.eq === "bw", top = bw ? 0 : ((R && R.rows[0] && R.rows[0].kg) || 20), st = top && top < 30 ? 0.5 : (ex.step || 2.5), rnd = iwSeed(it.ex), out = [], d0 = new Date(), n = 10;
  for (let q = 0; q < n; q++) {
    const wob = Math.sin(q * 1.9 + rnd() * 2) * .6 + (rnd() - .5) * .7, fr = Math.min(1, .82 + .15 * q / (n - 1) + wob * .035);
    const dt = new Date(d0); dt.setDate(d0.getDate() - (n - q) * 7 + Math.round(rnd() * 2));
    const reps = 8 + Math.round(rnd() * 3), kg = bw ? null : Math.max(st, Math.round(top * fr / st) * st);
    out.push({ d: dt.toISOString().slice(0, 10), sets: [{ kg, reps: bw ? Math.max(4, Math.round(8 + q * .6 + wob * 2)) : reps }, { kg, reps: Math.max(1, reps - 1) }, { kg, reps: Math.max(1, reps - 2) }] });
  }
  return out;
}
function iwStrength(s, it, ex) {
  let H = histFor(it.ex, s.id).slice(-12), demo = false; const bw = ex.eq === "bw", C = IWC[iwKind(s, s.items.indexOf(it))];
  if (H.length < 2) { H = iwSample(s, it, ex); demo = true; }
  const best = x => x.sets.reduce((a, b) => (bw ? b.reps > a.reps : ((b.kg || 0) > (a.kg || 0) || ((b.kg || 0) === (a.kg || 0) && b.reps > a.reps))) ? b : a);
  const B = H.map(best), V = B.map(b => bw ? b.reps : b.kg), U = bw ? "reps" : "kg";
  const DT = H.map(x => new Date(x.d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }));
  const AV = V.map((v, k) => { const w = V.slice(Math.max(0, k - 2), k + 1); return w.reduce((a, b) => a + b) / w.length; });
  const mean = V.reduce((a, b) => a + b) / V.length, pr = Math.max(...V), pk = V.lastIndexOf(pr), f = v => bw ? String(Math.round(v)) : fmtKg(Math.round(v * 10) / 10);
  IWSTR = { V, AV, DT, B, U, bw, f, pr, mean, C };
  const n = V.length, last = n - 1;
  return '<div class="iw-card iw-str" style="--sc:' + C[0] + '"><span class="ct">Strength' + (demo ? '<em class="iw-demo">Sample</em>' : "") + '</span><span class="cs">' + (bw ? "Most reps each workout" : "Heaviest set each workout") + "</span>"
    + '<div class="sc3"><div><span><i></i><em id="s3l">Last time</em></span><b class="pk" id="s3a">' + f(V[last]) + "<small>" + U + '</small></b></div>'
    + '<div><span><i class="g"></i>Average</span><b id="s3b">' + f(mean) + "<small>" + U + "</small></b></div>"
    + '<div><span><i class="y"></i>PR</span><b id="s3c">' + f(pr) + "<small>" + U + "</small></b></div></div>"
    + '<div class="sch" id="sch">' + iwChart(V, DT, AV, C, pk) + "</div></div>";
}
const IWCH = { W: 330, T: 22, Bm: 136, Lx: 8, Rx: 322 };
function iwChart(V, DT, AV, C, pk) {
  C = C || IWC.chest; const { W, T, Bm, Lx, Rx } = IWCH, n = V.length, all = V.concat(AV || []), lo = Math.min(...all), hi = Math.max(...all), pad = Math.max(1, (hi - lo) * .18), mn = lo - pad, mx = hi + pad;
  const X = k => Lx + k * (Rx - Lx) / Math.max(1, n - 1), Y = v => T + (1 - (v - mn) / (mx - mn)) * (Bm - T);
  const curve = arr => { const P = arr.map((v, k) => [X(k), Y(v)]); let d = "M" + P[0][0].toFixed(1) + " " + P[0][1].toFixed(1);
    for (let k = 0; k < P.length - 1; k++) { const a = P[k - 1] || P[k], b = P[k], c = P[k + 1], e = P[k + 2] || c;
      d += " C" + (b[0] + (c[0] - a[0]) / 6).toFixed(1) + " " + (b[1] + (c[1] - a[1]) / 6).toFixed(1) + " " + (c[0] - (e[0] - b[0]) / 6).toFixed(1) + " " + (c[1] - (e[1] - b[1]) / 6).toFixed(1) + " " + c[0].toFixed(1) + " " + c[1].toFixed(1); }
    return d; };
  const d = curve(V), da = AV ? curve(AV) : "";
  const lab = []; const add = (k, anc) => { if (k < 0 || k >= n) return; if (lab.some(l => DT[l.k] === DT[k] || Math.abs(X(l.k) - X(k)) < 70)) return; lab.push({ k, anc }); };
  add(0, "start"); add(n - 1, "end"); if (n >= 5) add(Math.round((n - 1) / 2), "middle");
  const tx = l => l.anc === "start" ? Lx - 2 : l.anc === "end" ? Rx + 2 : X(l.k);
  const px = pk >= 0 ? X(pk) : -99, py = pk >= 0 ? Y(V[pk]) : -99, pa = px > Rx - 14 ? "end" : px < Lx + 14 ? "start" : "middle";
  return '<svg viewBox="0 0 ' + W + " " + (Bm + 26) + '" width="100%" style="display:block;margin-top:4px;overflow:visible">'
    + '<defs><linearGradient id="sfv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C[1] + '" stop-opacity=".34"/><stop offset="1" stop-color="' + C[1] + '" stop-opacity="0"/></linearGradient>'
    + '<linearGradient id="sfh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".12" stop-color="#fff"/><stop offset=".88" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
    + '<mask id="sfm" maskContentUnits="userSpaceOnUse"><rect x="0" y="0" width="' + W + '" height="' + (Bm + 26) + '" fill="url(#sfh)"/></mask></defs>'
    + '<path d="' + d + " L" + Rx + " " + Bm + " L" + Lx + " " + Bm + ' Z" fill="url(#sfv)" mask="url(#sfm)"/>'
    + (da ? '<path d="' + da + '" fill="none" stroke="rgba(235,235,245,.5)" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 5"/>' : "")
    + '<path d="' + d + '" fill="none" stroke="' + C[0] + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
    + '<circle class="sdot" cx="' + X(n - 1).toFixed(1) + '" cy="' + Y(V[n - 1]).toFixed(1) + '" r="4.5" fill="' + C[0] + '" stroke="#1C1C1E" stroke-width="2.5"/>'
    + (pk >= 0 ? '<g class="sprg"><circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="5.5" fill="#FFD60A" stroke="#1C1C1E" stroke-width="2.5"/><text x="' + px.toFixed(1) + '" y="' + (py - 10).toFixed(1) + '" text-anchor="' + pa + '" class="sprt">PR</text></g>' : "")
    + '<g class="scrub" style="opacity:0"><line class="sl" x1="0" x2="0" y1="' + (T - 10) + '" y2="' + Bm + '" stroke="rgba(235,235,245,.45)" stroke-width="1"/>'
    + '<circle class="sp" r="5" fill="' + C[0] + '" stroke="#1C1C1E" stroke-width="2.5"/></g>'
    + lab.map(l => '<text x="' + tx(l).toFixed(1) + '" y="' + (Bm + 20) + '" class="sct" text-anchor="' + l.anc + '">' + DT[l.k] + "</text>").join("")
    + "</svg>";
}
function iwScrubBind() {
  const box = document.getElementById("sch"); if (!box || box._sb || !IWSTR) return; box._sb = 1;
  const S2 = IWSTR, n = S2.V.length, svg = box.querySelector("svg"), g = svg.querySelector(".scrub"), dot = svg.querySelector(".sdot");
  const { W, T, Bm, Lx, Rx } = IWCH, all = S2.V.concat(S2.AV), lo = Math.min(...all), hi = Math.max(...all), pad = Math.max(1, (hi - lo) * .18), mn = lo - pad, mx = hi + pad;
  const X = k => Lx + k * (Rx - Lx) / Math.max(1, n - 1), Y = v => T + (1 - (v - mn) / (mx - mn)) * (Bm - T);
  const l = $("#s3l"), a = $("#s3a"), u = "<small>" + S2.U + "</small>";
  let on = false, lastK = -1;
  const show = e => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, k = Math.max(0, Math.min(n - 1, Math.round((x - Lx) / ((Rx - Lx) / Math.max(1, n - 1)))));
    if (k === lastK) return; lastK = k;
    g.style.opacity = "1"; dot.style.opacity = "0"; g.querySelector(".sl").setAttribute("x1", X(k)); g.querySelector(".sl").setAttribute("x2", X(k));
    const sp = g.querySelector(".sp"); sp.setAttribute("cx", X(k)); sp.setAttribute("cy", Y(S2.V[k]));
    const bs = S2.B[k]; l.textContent = S2.DT[k]; a.innerHTML = S2.f(S2.V[k]) + u + (S2.bw ? "" : '<small class="rp">× ' + bs.reps + "</small>"); };
  const done = () => { on = false; lastK = -1; g.style.opacity = "0"; dot.style.opacity = "1"; l.textContent = "Last time"; a.innerHTML = S2.f(S2.V[n - 1]) + u; };
  box.addEventListener("pointerdown", e => { on = true; lastK = -1; show(e); });
  box.addEventListener("pointermove", e => { if (on || e.pointerType === "mouse") show(e); });
  ["pointerup", "pointercancel", "pointerleave"].forEach(ev => box.addEventListener(ev, done));
}
// ----- sheets: a back arrow instead of X; back goes to the sheet you came from -----
let SHSTK = [], SHCUR = null, SHBACK = false;
{ const _os = openSheet; openSheet = function (title, sub, html, opts) {
  const nm = (opts && opts.name) || title, open = $("#sheet").classList.contains("on");
  if (!SHBACK && open && SHCUR && SHEET && nm !== SHEET) SHSTK.push(SHCUR); if (!open) SHSTK = [];
  SHCUR = [title, sub, html, opts];
  const r = _os.apply(this, arguments);
  const sh = $("#sheet"); sh.classList.toggle("lst", nm === "iwlist" && !SHBACK && !open);
  if (nm === "iwlist") $$("#sheet .iw-lr").forEach((b, k) => b.style.setProperty("--k", k));
  return r; }; }
{ const _cs = closeSheet; closeSheet = function () { SHSTK = []; SHCUR = null; return _cs.apply(this, arguments); }; }
ACT.closeSheet = closeSheet;
ACT.sheetBack = () => { const p = SHSTK.pop(); if (!p) return closeSheet(); SHBACK = true; try { openSheet.apply(null, p); } finally { SHBACK = false; } haptic(); };
(() => { const b = document.querySelector("#sheet .shd .ib"); if (b) { b.dataset.a = "sheetBack"; b.setAttribute("aria-label", "Back"); b.innerHTML = IWI2.back; } })();

// =====================================================================================
// 15.12 (Nit, 18 Dec 06:01): Apple pause sheet, round glass buttons, swipe anywhere,
// History page, more chips, cool-down pictures, full how-to, smoother sheets and minimize,
// and a new day overview page.
// =====================================================================================
const IWTEAL = ["#5DE0E6", "#00BFCE", "#00474D"];
const iwKindDk = dk => (dk || "").startsWith("chest") ? "chest" : (dk || "").startsWith("back") ? "back" : (dk || "").startsWith("legs") ? "legs" : null;
const IWI3 = {
  resume: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M19.2 12.6A7.3 7.3 0 1 1 16.6 6.4"/><path d="M17.4 2.9v4.2h-4.2"/></svg>',
  all: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.5" cy="6.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="4.5" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="4.5" cy="17.5" r="1.3" fill="currentColor" stroke="none"/></svg>',
  end: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  last: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4M8.5 14h3"/></svg>',
  plates: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12h19"/><rect x="5.5" y="5" width="3.2" height="14" rx="1.2"/><rect x="15.3" y="5" width="3.2" height="14" rx="1.2"/><rect x="9.4" y="7.5" width="1.8" height="9" rx=".9"/><rect x="12.8" y="7.5" width="1.8" height="9" rx=".9"/></svg>',
  goal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>',
  chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  dots: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5.5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="18.5" cy="12" r="1.9"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5.5v13M5.5 12h13"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  stack: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5l8.5 4.5L12 12.5 3.5 8z"/><path d="M3.5 12.2L12 16.7l8.5-4.5M3.5 16.2L12 20.7l8.5-4.5"/></svg>'
};
// the workout time with hundredths, like Apple: 00:32.29, and 1:01:05.23 past an hour
const iwHund = ms => { const t = Math.max(0, ms), cs = Math.floor(t / 10) % 100, sec = Math.floor(t / 1000), h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60;
  return (h ? h + ":" + pad2(m) : pad2(m)) + ":" + pad2(sec % 60) + "." + pad2(cs); };
function iwPauseSheet() {
  const s = activeSession(); if (!s) return; const i = LOGI, inEx = i >= 0 && i < s.items.length, d = ' data-i="' + i + '"', t = iwHund(elapsed(s));
  let h = '<div class="pz-top"><button class="gl8 pz-go" data-a="pauseToggle" aria-label="Resume">' + IWI3.resume + '</button><div class="pz-t' + (t.length > 8 ? " lg" : "") + '" id="pzclock">' + t + '</div>'
    + '<button class="gl8" data-a="iwPzAll" aria-label="All exercises">' + IWI3.all + "</button></div>";
  h += '<button class="iw-sb red" data-a="finish">' + IWI3.end + "End Workout</button>";
  if (inEx) h += '<div class="iw-half"><button class="iw-sb" data-a="iwDropMenu">' + IWI.drop + 'Drop Set</button><button class="iw-sb" data-a="ssPick"' + d + ">" + IWI.ss + "Superset</button></div>";
  h += '<div class="iw-half">' + (inEx ? '<button class="iw-sb red2" data-a="removeEx"' + d + ">" + IWI.trash + "Remove</button>" : "") + '<button class="iw-sb" data-a="iwSettings">' + IWI.gear + "Settings</button></div>";
  openSheet("", "", '<div class="iw-sheet iw8 pz" style="' + iwVars(s) + '">' + h + "</div>", { ios: true, name: "iwpause" });
  iwPzTick();
}
function iwPzTick() {
  const el = document.getElementById("pzclock"), s = activeSession(); if (!el || !s || SHEET !== "iwpause") return;
  const t = iwHund(elapsed(s)); if (el.textContent !== t) { el.textContent = t; el.classList.toggle("lg", t.length > 8); }
  requestAnimationFrame(iwPzTick);
}
ACT.iwPzAll = () => { haptic(); ACT.iwList(); };
// the floating sheet and the pause sheet get the glass look; the pause sheet has no header
{ const _os3 = openSheet; openSheet = function (title, sub, html, opts) {
  const nm = (opts && opts.name) || title, sh = $("#sheet"), was = sh.classList.contains("on");
  sh.classList.toggle("pz", nm === "iwpause");
  const r = _os3.apply(this, arguments);
  // big lists: let the sheet slide up first, then the rows ease in
  if (!was && !SHBACK && (opts && opts.tall)) { sh.classList.remove("rise"); void sh.offsetWidth; sh.classList.add("rise"); $$(".sbody .iw-lr, .sbody .xp-r", sh).slice(0, 14).forEach((b, k) => b.style.setProperty("--k", k)); }
  return r; }; }

// the whole exercise page (card, chips, sets and graph) moves as one when you swipe anywhere on it
function vLog() {
  const s = activeSession(); LOGI = pickLogi(s);
  const kind = iwKind(s, LOGI), C = IWC[kind], P = pauseOf(s), sc = iwScore(s);
  let h = '<div class="iw" style="--d1:' + C[0] + ";--d2:" + C[1] + ";--d3:" + C[2] + '">';
  h += '<div class="iw-top"><span class="iw-ring" role="img" aria-label="Training score today ' + Math.round(sc * 100) + '">' + iwRing(44, 8, sc, C) + "</span>"
    + '<button class="iw-mn" data-a="iwMenu" aria-label="More">' + IWI.menu + "</button></div>";
  const dir = IWDIR; IWDIR = 0;
  h += '<div class="iw-sw' + (dir ? " in" + (dir > 0 ? "r" : "l") : "") + '" id="iwsw">';
  if (LOGI === s.items.length || LOGI === -1) h += iwPhase(s, LOGI === -1 ? "w" : "c", kind);
  else h += vExPage(s, LOGI, kind);
  h += "</div>";
  const endP = LOGI >= s.items.length;
  h += '<div class="iw-bar v8' + (P.at ? " paused" : "") + '" id="iwbar"><button class="iwb" data-a="iwPause" aria-label="' + (P.at ? "Resume" : "Pause") + '">' + (P.at ? IWI.play : IWI.pause) + "</button>"
    + '<div class="tm"><span class="clk"><span id="clock">' + fmtClock(elapsed(s)) + '</span></span><span class="rst"><small>REST</small><b id="restt">0:00</b></span></div>'
    + '<div class="rt"><button class="iwb sx" data-a="' + (endP ? "finish" : "iwSkip") + '" aria-label="' + (endP ? "Finish workout" : "Skip exercise") + '">' + (endP ? IWI.flag : IWI.skip) + "</button>"
    + '<button class="iwb sk" data-a="restSkip" aria-label="Skip rest">' + IWI.skip + "</button></div></div>";
  setTimeout(() => { paintRest(); iwBind(); }, 0);
  return h + "</div>";
}
function iwSwipe() {
  const w = $(".iw"); if (!w || w.dataset.sw) return; w.dataset.sw = "1";
  let x0 = null, y0 = 0, t0 = 0, lx = 0, lt = 0, v = 0, mv = false, dead = false;
  const sw = () => $("#iwsw"), W = () => innerWidth;
  const edge = dx => { const s = activeSession(); if (!s) return false; return (dx > 0 && LOGI <= -1) || (dx < 0 && LOGI >= s.items.length); };
  const put = dx => { const el = sw(); if (!el) return; const e = edge(dx) ? dx * .28 : dx;
    el.style.transition = "none"; el.style.transform = "translate3d(" + e.toFixed(1) + "px,0,0)"; el.style.opacity = String(1 - Math.min(.35, Math.abs(e) / W() * .6)); };
  w.addEventListener("touchstart", e => {
    const t = e.target; x0 = null; mv = false; dead = false;
    if (e.touches.length > 1 || SHEET || KP || t.closest(".iw-chips8,#sch,.iw-bar,#iwfix,input,textarea")) return;
    x0 = lx = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = lt = Date.now(); v = 0;
  }, { passive: true });
  w.addEventListener("touchmove", e => {
    if (x0 == null || dead) return; const x = e.touches[0].clientX, dx = x - x0, dy = e.touches[0].clientY - y0;
    if (!mv) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { dead = true; return; } if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15) mv = true; else return; }
    e.preventDefault(); const now = Date.now(); v = (x - lx) / Math.max(1, now - lt); lx = x; lt = now; put(dx);
  }, { passive: false });
  const end = e => {
    if (x0 == null) return; const dx = (e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientX : lx) - x0; x0 = null; if (!mv) return; mv = false;
    const el = sw(), go = !edge(dx) && (Math.abs(dx) > W() * .22 || (Math.abs(dx) > 30 && Math.abs(v) > .45 && Math.sign(v) === Math.sign(dx)));
    if (!el) return;
    if (!go) { el.style.transition = "transform .42s cubic-bezier(.32,.72,0,1),opacity .3s"; el.style.transform = ""; el.style.opacity = ""; return; }
    haptic(); el.style.transition = "transform .2s cubic-bezier(.4,0,1,1),opacity .2s"; el.style.transform = "translate3d(" + (dx < 0 ? -W() : W()) + "px,0,0)"; el.style.opacity = "0";
    setTimeout(() => iwFlip(dx < 0 ? 1 : -1), 170);
  };
  w.addEventListener("touchend", end, { passive: true }); w.addEventListener("touchcancel", end, { passive: true });
}
function iwFlip(dir) {
  const s = activeSession(); if (!s) return; const n = Math.max(-1, Math.min(s.items.length, LOGI + dir));
  const el = $("#iwsw"); if (n === LOGI) { if (el) { el.style.transition = "transform .35s cubic-bezier(.32,.72,0,1)"; el.style.transform = ""; el.style.opacity = ""; } return; }
  iwResume(s); IWPG = 0; IWDIR = dir; $("#page").scrollTop = 0; ACT.goEx({ dataset: { i: String(n) } }); IWDIR = 0;
}

// ----- history: real workouts, or a made-up sample (about 2.5 years) until there are two real ones -----
const iwISO = dt => dt.getFullYear() + "-" + pad2(dt.getMonth() + 1) + "-" + pad2(dt.getDate());
const iwDT = d => new Date(d + "T12:00:00");
const iwStepOf = (ex, top) => ex.eq === "bw" ? 1 : top && top < 30 ? (ex.eq === "db" ? 1 : 1.25) : (ex.step || 2.5);
// today's planned weight for this exercise, so the sample ends where you are now
function iwTopFor(exId) {
  const ex = getEx(exId) || {}; if (ex.eq === "bw") return 0;
  const s = activeSession();
  if (s) { const i = s.items.findIndex(it => it.ex === exId); if (i >= 0) { const R = rowsFor(s, i); if (R && R.rows[0] && R.rows[0].kg) return R.rows[0].kg; } }
  const H = histFor(exId); for (let k = H.length - 1; k >= 0; k--) { const m = Math.max(...H[k].sets.map(x => x.kg || 0)); if (m) return m; }
  return { bb: 60, smith: 50, db: 20, machine: 50, plate: 80, cable: 30 }[ex.eq] || 30;
}
const IWLONG = {};
function iwLong(exId) {
  const ex = getEx(exId) || {}, bw = ex.eq === "bw", top = iwTopFor(exId), key = exId + ":" + top;
  if (IWLONG[key]) return IWLONG[key];
  const rnd = iwSeed("long:" + exId), st = iwStepOf(ex, top), r = ex.r || [8, 12], out = [];
  const end = iwDT(iwISO(new Date())), start = new Date(end); start.setDate(end.getDate() - 7 * 130);
  const wd = Math.floor(rnd() * 6); let q = 0, brk = -1;
  for (let wk = 0; wk < 130; wk++) {
    if (brk < 0 && wk > 30 && wk < 90 && rnd() < .025) brk = wk + 2 + Math.floor(rnd() * 2);
    if (brk >= wk || (wk < 128 && rnd() < .12)) continue;
    const dt = new Date(start); dt.setDate(start.getDate() + wk * 7 + wd + (rnd() < .3 ? 1 : 0)); if (dt > end) continue;
    const p = wk / 129, wob = Math.sin(wk * .7 + rnd()) * .012 + (rnd() - .5) * .014, fr = Math.min(.975, (wk >= 117 ? .86 + .11 * (wk - 117) / 12 : .5 + .36 * wk / 117) + wob * 1.4);
    const kg = bw ? null : Math.max(st, Math.round(top * fr / st) * st), n = 3 + (rnd() < .35 ? 1 : 0), base = r[0] + Math.round(rnd() * (r[1] - r[0]));
    const sets = []; for (let k = 0; k < n; k++) sets.push({ kg, reps: bw ? Math.max(3, Math.round(5 + 9 * p + wob * 20) - k) : Math.max(r[0] - 1, base - Math.floor(k * .7) + (rnd() < .2 ? 1 : 0)), rir: Math.max(0, 3 - k) });
    out.push({ d: iwISO(dt), sets, sample: 1 }); q++;
  }
  return (IWLONG[key] = out);
}
// real history (today's sets too) or the sample
function iwHistAll(exId) {
  const s = activeSession(), H = histFor(exId, s ? s.id : undefined).map(x => ({ d: x.d, sets: x.sets }));
  if (s) { const now = sessionSets(s.id).filter(x => x.exId === exId); if (now.length) H.push({ d: s.d || iwISO(new Date()), sets: now, today: 1 }); }
  const past = H.filter(x => !x.today).length;
  if (past >= 2) return { H, demo: false };
  const t = H.find(x => x.today), L = iwLong(exId).filter(x => !t || x.d < t.d);
  return { H: t ? L.concat([t]) : L, demo: true };
}
// Strength card: the last 3 months
function iwSample(s, it, ex) { const L = iwLong(it.ex), from = new Date(); from.setDate(from.getDate() - 92); const f = iwISO(from); return L.filter(x => x.d >= f); }
function iwStrength(s, it, ex) {
  let H = histFor(it.ex, s.id), demo = false; const bw = ex.eq === "bw", C = IWC[iwKind(s, s.items.indexOf(it))];
  const from = new Date(); from.setDate(from.getDate() - 92); const f = iwISO(from), recent = H.filter(x => x.d >= f);
  H = recent.length >= 2 ? recent : H.slice(-12);
  if (H.length < 2) { H = iwSample(s, it, ex); demo = true; }
  const best = x => x.sets.reduce((a, b) => (bw ? b.reps > a.reps : ((b.kg || 0) > (a.kg || 0) || ((b.kg || 0) === (a.kg || 0) && b.reps > a.reps))) ? b : a);
  const B = H.map(best), V = B.map(b => bw ? b.reps : b.kg), U = bw ? "reps" : "kg";
  const DT = H.map(x => iwDT(x.d).toLocaleDateString("en-US", { month: "short", day: "numeric" }));
  const AV = V.map((v, k) => { const w = V.slice(Math.max(0, k - 2), k + 1); return w.reduce((a, b) => a + b) / w.length; });
  const mean = V.reduce((a, b) => a + b) / V.length, pr = Math.max(...V), pk = V.lastIndexOf(pr), fm = v => bw ? String(Math.round(v)) : fmtKg(Math.round(v * 10) / 10);
  IWSTR = { V, AV, DT, B, U, bw, f: fm, pr, mean, C };
  const n = V.length, last = n - 1;
  return '<div class="iw-card iw-str" style="--sc:' + C[0] + '"><span class="ct">Strength' + (demo ? '<em class="iw-demo">Sample</em>' : "") + '</span><span class="cs">' + (bw ? "Most reps each workout" : "Heaviest set each workout") + ", last 3 months</span>"
    + '<div class="sc3"><div><span><i></i><em id="s3l">Last time</em></span><b class="pk" id="s3a">' + fm(V[last]) + "<small>" + U + '</small></b></div>'
    + '<div><span><i class="g"></i>Average</span><b id="s3b">' + fm(mean) + "<small>" + U + "</small></b></div>"
    + '<div><span><i class="y"></i>PR</span><b id="s3c">' + fm(pr) + "<small>" + U + "</small></b></div></div>"
    + '<div class="sch" id="sch">' + iwChart(V, DT, AV, C, pk) + "</div></div>";
}

// ----- History page: every workout of one exercise, D W M 6M Y All, in the day colour from a workout,
// teal from the Exercises page -----
const IWHXR = ["D", "W", "M", "6M", "Y", "All"];
let IWHX = null;
const iwLong2 = d => iwDT(d).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
const iwShort = d => iwDT(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
const iwNum = v => Math.round(v).toLocaleString("en-US");
function iwNice(lo, hi, bw) {
  if (lo === hi) { lo -= bw ? 2 : 5; hi += bw ? 2 : 5; }
  const span = hi - lo, raw = span / 2, mag = Math.pow(10, Math.floor(Math.log10(raw))), st = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= raw) || raw;
  let a = Math.floor(lo / st) * st, b = Math.ceil(hi / st) * st; if (b - a < 2 * st) b = a + 2 * st; if (a < 0) a = 0;
  return [a, (a + b) / 2, b];
}
function iwHxChart(list, R, from, C, avgOn, bw) {
  const W = 340, T = 14, Bm = 172, Lx = 4, Rx = 300, Hh = 196;
  if (!list.length) return '<div class="hx-empty">No workouts in this time.</div>';
  const top = x => bw ? Math.max(...x.sets.map(z => z.reps)) : Math.max(...x.sets.map(z => z.kg || 0));
  // D: one bar per set of the last workout, its reps
  if (R === "D") {
    const ss = list[0].sets, mx = Math.max(8, ...ss.map(z => z.reps)), [, , hi] = iwNice(0, mx, true), bwid = Math.min(46, (Rx - Lx) / ss.length * .56);
    let g = ""; [0, hi / 2, hi].forEach(v => { const y = Bm - v / hi * (Bm - T); g += '<line x1="' + Lx + '" x2="' + Rx + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" class="hx-gl"/><text x="' + (Rx + 8) + '" y="' + (y + 4).toFixed(1) + '" class="hx-yt">' + v + "</text>"; });
    ss.forEach((z, k) => { const cx = Lx + (k + .5) * (Rx - Lx) / ss.length, y = Bm - z.reps / hi * (Bm - T);
      g += '<rect x="' + (cx - bwid / 2).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bwid.toFixed(1) + '" height="' + (Bm - y).toFixed(1) + '" rx="7" fill="url(#hxb)"/>'
        + '<text x="' + cx.toFixed(1) + '" y="' + (y - 8).toFixed(1) + '" class="hx-bt" text-anchor="middle">' + (bw ? z.reps : fmtKg(z.kg || 0) + " kg") + "</text>"
        + '<text x="' + cx.toFixed(1) + '" y="' + (Bm + 20) + '" class="hx-xt" text-anchor="middle">Set ' + (k + 1) + "</text>"; });
    IWHX = null;
    return '<svg class="hx-svg" viewBox="0 0 ' + W + " " + Hh + '"><defs><linearGradient id="hxb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C[0] + '"/><stop offset="1" stop-color="' + C[1] + '"/></linearGradient></defs>' + g + "</svg>";
  }
  const t0 = iwDT(R === "All" ? list[0].d : from).getTime(), t1 = iwDT(iwISO(new Date())).getTime() + (R === "W" ? 864e5 : 0), span = Math.max(864e5, t1 - t0);
  const V = list.map(top), [lo, md, hi] = iwNice(Math.min(...V), Math.max(...V), bw);
  const X = d => Lx + (iwDT(d).getTime() - t0) / span * (Rx - Lx), Y = v => T + (1 - (v - lo) / (hi - lo)) * (Bm - T);
  let g = "";
  [lo, md, hi].forEach(v => { const y = Y(v); g += '<line x1="' + Lx + '" x2="' + Rx + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" class="hx-gl"/><text x="' + (Rx + 8) + '" y="' + (y + 4).toFixed(1) + '" class="hx-yt">' + (bw ? v : fmtKg(v)) + "</text>"; });
  // the dates along the bottom
  const ticks = []; const s0 = new Date(t0), s1 = new Date(t1);
  if (R === "W") { for (let k = 0; k < 7; k++) { const dt = new Date(t0 + k * 864e5); ticks.push([dt.getTime() + 432e5, "SMTWTFS"[dt.getDay()]]); } }
  else if (R === "M") { for (let k = 0; k < 30; k += 7) { const dt = new Date(t0 + k * 864e5); ticks.push([dt.getTime(), iwShort(iwISO(dt))]); } }
  else if (R === "All" && span > 400 * 864e5) { for (let y = s0.getFullYear() + 1; y <= s1.getFullYear(); y++) ticks.push([new Date(y, 0, 1, 12).getTime(), String(y)]); }
  else { const dt = new Date(s0.getFullYear(), s0.getMonth() + 1, 1, 12); const step = R === "Y" || R === "All" ? 1 : 1;
    while (dt.getTime() < t1) { ticks.push([dt.getTime(), R === "6M" ? dt.toLocaleDateString("en-US", { month: "short" }) : dt.toLocaleDateString("en-US", { month: "short" })[0]]); dt.setMonth(dt.getMonth() + step); } }
  ticks.forEach(([t, lab]) => { const x = Lx + (t - t0) / span * (Rx - Lx); if (x < Lx - 1 || x > Rx + 1) return;
    g += '<line x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="' + T + '" y2="' + (Bm + 6) + '" class="hx-vl"/><text x="' + (x + (R === "W" ? 0 : 3)).toFixed(1) + '" y="' + (Bm + 20) + '" class="hx-xt"' + (R === "W" ? ' text-anchor="middle"' : "") + ">" + lab + "</text>"; });
  const P = list.map((x, k) => [X(x.d), Y(V[k])]);
  let d = "M" + P[0][0].toFixed(1) + " " + P[0][1].toFixed(1);
  if (P.length > 2) for (let k = 0; k < P.length - 1; k++) { const a = P[k - 1] || P[k], b = P[k], c = P[k + 1], e = P[k + 2] || c;
    d += " C" + (b[0] + (c[0] - a[0]) / 6).toFixed(1) + " " + (b[1] + (c[1] - a[1]) / 6).toFixed(1) + " " + (c[0] - (e[0] - b[0]) / 6).toFixed(1) + " " + (c[1] - (e[1] - b[1]) / 6).toFixed(1) + " " + c[0].toFixed(1) + " " + c[1].toFixed(1); }
  else for (let k = 1; k < P.length; k++) d += " L" + P[k][0].toFixed(1) + " " + P[k][1].toFixed(1);
  const pr = Math.max(...V), pk = V.lastIndexOf(pr), mean = V.reduce((a, b) => a + b, 0) / V.length;
  g += (P.length > 1 ? '<path d="' + d + " L" + P[P.length - 1][0].toFixed(1) + " " + Bm + " L" + P[0][0].toFixed(1) + " " + Bm + ' Z" fill="url(#hxf)"/>' : "")
    + '<path d="' + d + '" fill="none" stroke="' + C[0] + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
  if (P.length <= 18) P.forEach((p, k) => { if (k !== pk && k !== P.length - 1) g += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.2" fill="' + C[0] + '" stroke="#000" stroke-width="1.6"/>'; });
  if (avgOn) { const y = Y(mean); g += '<line x1="' + Lx + '" x2="' + Rx + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="rgba(235,235,245,.75)" stroke-width="1.6" stroke-dasharray="2 5" stroke-linecap="round"/>'; }
  const L = P[P.length - 1];
  g += '<circle cx="' + L[0].toFixed(1) + '" cy="' + L[1].toFixed(1) + '" r="4.8" fill="' + C[0] + '" stroke="#000" stroke-width="2.2"/>';
  { const p = P[pk]; g += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="5" fill="#FFD60A" stroke="#000" stroke-width="2.2"/>'; }
  g += '<g class="hx-scrub" style="opacity:0"><line class="hx-sl" y1="' + (T - 6) + '" y2="' + Bm + '" stroke="rgba(235,235,245,.5)" stroke-width="1"/><circle class="hx-sp" r="5.5" fill="' + C[0] + '" stroke="#000" stroke-width="2.2"/></g>';
  IWHX = { P, list, V, bw, W };
  return '<svg class="hx-svg" id="hxsvg" viewBox="0 0 ' + W + " " + Hh + '"><defs><linearGradient id="hxf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C[1] + '" stop-opacity=".38"/><stop offset="1" stop-color="' + C[1] + '" stop-opacity="0"/></linearGradient></defs>' + g + "</svg>";
}
function vIwHist() {
  const P = PAGE, ex = getEx(P.ex) || { n: P.ex }, bw = ex.eq === "bw", C = P.k ? IWC[P.k] : IWTEAL, R = P.r || "M";
  const { H, demo } = iwHistAll(P.ex), U = bw ? "reps" : "kg", f = v => bw ? String(Math.round(v)) : fmtKg(Math.round(v * 100) / 100);
  const top = x => bw ? Math.max(...x.sets.map(z => z.reps)) : Math.max(...x.sets.map(z => z.kg || 0));
  const better = (z, b) => bw ? z.reps > b.reps : (z.kg || 0) > (b.kg || 0) || ((z.kg || 0) === (b.kg || 0) && z.reps > b.reps);
  const best = x => x.sets.reduce((a, z) => better(z, a) ? z : a);
  const today = iwDT(iwISO(new Date())), days = { W: 7, M: 30, "6M": 182, Y: 365 }[R];
  let list, from = null;
  if (R === "D") list = H.slice(-1);
  else if (R === "All") list = H.slice();
  else { const fd = new Date(today); fd.setDate(fd.getDate() - days + 1); from = iwISO(fd); list = H.filter(x => x.d >= from); }
  // personal bests across all time, for the "New best" mark
  let run = -1; const isPB = {}; H.forEach(x => { const t = top(x); if (t > run && run >= 0) isPB[x.d] = 1; run = Math.max(run, t); });
  const back = '<button class="gl8 sm" data-a="pageBack" aria-label="Back">' + IWI2.back + "</button>";
  let h = '<div class="hx" style="--h1:' + C[0] + ";--h2:" + C[1] + ";--h3:" + C[2] + '"><div class="hx-nav">' + back + "<h1>" + esc(ex.n) + "</h1><span></span></div>";
  h += '<div class="hx-seg">' + IWHXR.map(r => '<button class="' + (r === R ? "on" : "") + '" data-a="iwHxR" data-r="' + r + '">' + r + "</button>").join("") + "</div>";
  const vals = list.map(top), mx = vals.length ? Math.max(...vals) : 0;
  const lab = R === "D" ? (list[0] ? (list[0].today ? "Today" : "Last workout") : "Last workout") : bw ? "Most reps" : "Top weight";
  const sub = !list.length ? "No workouts in this time" : R === "D" ? iwLong2(list[0].d) : (R === "All" ? iwShort(list[0].d) + ", " + list[0].d.slice(0, 4) : iwShort(from)) + " to today";
  h += '<div class="hx-hd"><span>' + lab + (demo ? '<em class="hx-demo">Sample</em>' : "") + "</span><b>" + (list.length ? f(mx) : "0") + "<small>" + U + "</small></b><i>" + sub + "</i></div>";
  h += '<div class="hx-ch" id="hxch">' + iwHxChart(list, R, from, C, !!P.avg, bw) + '<div class="hx-tip" id="hxtip" hidden></div></div>';
  if (R !== "D" && list.length) {
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    h += '<button class="hx-avg' + (P.avg ? " on" : "") + '" data-a="iwHxAvg"><span>Average</span>' + (P.avg ? "<b>" + f(mean) + " " + U + "</b>" : "<em>Show</em>") + "</button>";
  }
  if (list.length) {
    const all = list.flatMap(x => x.sets), bs = all.reduce((a, z) => better(z, a) ? z : a), e1 = bw ? 0 : Math.max(...all.map(z => iwE1(z.kg || 0, z.reps)));
    const sets = all.length, reps = all.reduce((a, z) => a + z.reps, 0), vol = all.reduce((a, z) => a + (z.kg || 0) * z.reps, 0);
    const spanD = R === "All" ? Math.max(7, (today - iwDT(list[0].d)) / 864e5) : R === "D" ? 7 : days, perW = list.length / (spanD / 7);
    const ch = list.length > 1 ? top(list[list.length - 1]) - top(list[0]) : 0;
    const tile = (t, v, c, s2) => '<div class="hx-t' + (c ? " c" : "") + '"><span>' + t + "</span><b>" + v + "</b>" + (s2 ? "<i>" + s2 + "</i>" : "") + "</div>";
    h += '<div class="hx-tiles">'
      + tile("Best set", (bw ? "" : f(bs.kg || 0) + " kg × ") + bs.reps + (bw ? " reps" : ""), 1)
      + (bw ? tile("Total reps", iwNum(reps), 1) : tile("Strongest 1 rep", "≈ " + fmtKg(Math.round(e1 * 2) / 2) + " kg", 1, "Worked out from your best set"))
      + tile("Workouts", String(list.length), 0, R === "D" ? "" : (perW >= .95 ? perW.toFixed(1) + " a week" : "About " + Math.max(1, Math.round(perW * 4.3)) + " a month"))
      + tile("Sets", String(sets), 0, (sets / list.length).toFixed(1) + " per workout")
      + (bw ? tile("Reps per set", (reps / sets).toFixed(1), 0) : tile("Weight lifted", iwNum(vol) + " kg", 0, iwNum(vol / list.length) + " kg per workout"))
      + tile(R === "D" ? "Reps" : "Change", R === "D" ? String(reps) : (list.length < 2 ? "First workout" : (ch ? (ch > 0 ? "+" : "−") + f(Math.abs(ch)) + " " + U : "No change")), 0, R === "D" || list.length < 2 ? "" : "Top set, first to last")
      + "</div>";
    if (!bw) {
      const B = [[1, 3, "1 to 3 reps"], [4, 6, "4 to 6 reps"], [7, 9, "7 to 9 reps"], [10, 12, "10 to 12 reps"], [13, 999, "13 reps or more"]];
      const rows = B.map(([a, b, t]) => { let m = null, dd = null; list.forEach(x => x.sets.forEach(z => { if (z.reps >= a && z.reps <= b && (!m || (z.kg || 0) > (m.kg || 0) || ((z.kg || 0) === (m.kg || 0) && z.reps > m.reps))) { m = z; dd = x.d; } })); return m ? '<div class="hx-rr"><span>' + t + "</span><b>" + f(m.kg || 0) + " kg × " + m.reps + "</b><i>" + iwShort(dd) + (dd.slice(0, 4) !== String(new Date().getFullYear()) ? ", " + dd.slice(0, 4) : "") + "</i></div>" : ""; }).join("");
      if (rows) h += '<h2 class="hx-h">Heaviest for each rep range</h2><div class="hx-box">' + rows + "</div>";
    }
    const shown = (P.more || 1) * 12, L = list.slice().reverse();
    h += '<h2 class="hx-h">Workouts<span>' + list.length + "</span></h2>";
    h += L.slice(0, shown).map(x => {
      const v = x.sets.reduce((a, z) => a + (z.kg || 0) * z.reps, 0), b = best(x);
      return '<div class="hx-s"><div class="hx-sh"><b>' + iwLong2(x.d) + "</b>" + (isPB[x.d] ? "<em>New best</em>" : "") + "<span>" + x.sets.length + (x.sets.length === 1 ? " set" : " sets") + (bw ? "" : " · " + iwNum(v) + " kg") + "</span></div>"
        + x.sets.map((z, k) => '<div class="hx-sr' + (z === b ? " top" : "") + '"><i>' + (k + 1) + "</i><b>" + (bw ? "Body weight" : f(z.kg || 0) + "<small>kg</small>") + "</b><span>" + z.reps + (z.p ? " + " + z.p + " partial" : "") + " reps</span>"
          + (z.rir != null && !x.sample ? '<em class="rir ' + iwRirC(z.rir) + '">' + iwRir(z.rir) + "</em>" : "") + "</div>").join("") + "</div>";
    }).join("");
    if (L.length > shown) h += '<button class="hx-more" data-a="iwHxMore">Show ' + Math.min(12, L.length - shown) + " more</button>";
  }
  return h + '<div style="height:calc(var(--sab) + 40px)"></div></div>';
}
function iwHxBind() {
  const svg = document.getElementById("hxsvg"), tip = document.getElementById("hxtip"); if (!svg || !IWHX || svg._b) return; svg._b = 1;
  const D = IWHX, g = svg.querySelector(".hx-scrub"), u = D.bw ? " reps" : " kg";
  const show = e => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * D.W; let k = 0, bd = 1e9;
    D.P.forEach((p, q) => { const dd = Math.abs(p[0] - x); if (dd < bd) { bd = dd; k = q; } });
    const p = D.P[k]; g.style.opacity = "1"; g.querySelector(".hx-sl").setAttribute("x1", p[0]); g.querySelector(".hx-sl").setAttribute("x2", p[0]);
    const sp = g.querySelector(".hx-sp"); sp.setAttribute("cx", p[0]); sp.setAttribute("cy", p[1]);
    const x0 = D.list[k], b = x0.sets.reduce((a, z) => (D.bw ? z.reps > a.reps : (z.kg || 0) > (a.kg || 0) || ((z.kg || 0) === (a.kg || 0) && z.reps > a.reps)) ? z : a);
    tip.innerHTML = "<span>" + iwLong2(x0.d) + "</span><b>" + (D.bw ? b.reps + " reps" : fmtKg(b.kg || 0) + " kg × " + b.reps) + "</b>"; tip.hidden = false;
    const px = p[0] / D.W * r.width; tip.style.left = Math.max(6, Math.min(r.width - tip.offsetWidth - 6, px - tip.offsetWidth / 2)) + "px"; };
  const done = () => { g.style.opacity = "0"; tip.hidden = true; };
  svg.addEventListener("pointerdown", show); svg.addEventListener("pointermove", e => { if (e.buttons || e.pointerType !== "mouse") show(e); });
  ["pointerup", "pointercancel", "pointerleave"].forEach(ev => svg.addEventListener(ev, done));
}
{ const _rp12 = renderPage; renderPage = function () {
  const r = _rp12.apply(this, arguments);
  if (PAGE && PAGE.kind === "iwhx") { const pg = $("#page"), y = pg.scrollTop; pg.innerHTML = vIwHist(); pg.dataset.c = ""; if (arguments[0]) pg.scrollTop = y; iwHxBind(); }
  return r; }; }
ACT.iwHxR = el => { if (!PAGE || PAGE.kind !== "iwhx") return; PAGE.r = el.dataset.r; PAGE.more = 1; haptic(); renderPage(true); };
ACT.iwHxAvg = () => { if (!PAGE || PAGE.kind !== "iwhx") return; PAGE.avg = !PAGE.avg; haptic(); renderPage(true); };
ACT.iwHxMore = () => { if (!PAGE || PAGE.kind !== "iwhx") return; PAGE.more = (PAGE.more || 1) + 1; renderPage(true); };
ACT.iwHist = el => { const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i]; closeSheet(); haptic(); openPage({ kind: "iwhx", ex: it.ex, k: iwKind(s, i), r: "M" }); };
// the Exercises page opens the same page in teal
ACT.n4exd = el => { const nm = el.dataset.x, e = allExercises().find(x => x.n === nm) || EXERCISES.find(x => x.n.toLowerCase() === String(nm).toLowerCase()); if (!e) return; haptic(); openPage({ kind: "iwhx", ex: e.id, k: null, r: "M" }); };

// ----- three more chips: Last Time, Goal, Plates (barbell and plate machines only) -----
const IWPLATE_EQ = ["bb", "smith", "plate"];
function iwChipsMore(s, i, it) {
  const d = ' data-i="' + i + '"', nt = iwNoteOf(it.ex), ex = getEx(it.ex) || {};
  return '<button data-a="iwHist"' + d + ">" + IWI2.hist + "History</button>"
    + '<button data-a="iwLast"' + d + ">" + IWI3.last + "Last Time</button>"
    + '<button data-a="iwGoal"' + d + ">" + IWI3.goal + "Goal</button>"
    + '<button class="' + (nt ? "has" : "") + '" data-a="iwNote"' + d + ">" + IWI2.note + "Notes</button>"
    + '<button data-a="iwRest"' + d + ">" + IWI2.rest + "Rest " + iwRestTxt(iwRestOf(s, i)) + "</button>"
    + (IWPLATE_EQ.includes(ex.eq) ? '<button data-a="iwPlates"' + d + ">" + IWI3.plates + "Plates</button>" : "")
    + '<button data-a="swapEx"' + d + ">" + IWI.swap + "Swap</button>"
    + '<button data-a="iwRec"' + d + ">" + IWI2.rec + "Records</button>";
}
const iwAgo = d => { const n = Math.round((iwDT(iwISO(new Date())) - iwDT(d)) / 864e5); return n <= 0 ? "today" : n === 1 ? "yesterday" : n < 14 ? n + " days ago" : n < 60 ? Math.round(n / 7) + " weeks ago" : Math.round(n / 30) + " months ago"; };
const iwSetTxt = (z, bw) => (bw ? "" : fmtKg(z.kg || 0) + " kg × ") + z.reps + (bw ? " reps" : "");
ACT.iwLast = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i], ex = getEx(it.ex) || {}, bw = ex.eq === "bw", H = histFor(it.ex, s.id), L = H[H.length - 1];
  let body;
  if (!L) body = '<p class="iw-empty8">This is your first time doing ' + esc(ex.n || "this exercise") + ". Next time, this shows what you did today.</p>";
  else {
    const now = sessionSets(s.id).filter(x => x.exId === it.ex).sort((a, b) => a.idx - b.idx);
    body = '<div class="lt-hd"><b>' + iwLong2(L.d) + "</b><span>" + iwAgo(L.d) + "</span></div><div class=\"iw-mg\">"
      + L.sets.map((z, k) => { const t = now[k]; let tag = "";
        if (t) { const up = bw ? t.reps - z.reps : ((t.kg || 0) - (z.kg || 0)) || (t.reps - z.reps) / 100; tag = up > 0 ? '<em class="up">Beat it</em>' : up < 0 ? '<em class="dn">Lower today</em>' : '<em>Matched</em>'; }
        return '<div class="iw-mr lt-r"><i>' + (k + 1) + "</i><b>" + iwSetTxt(z, bw) + "</b>" + (z.rir != null ? '<span class="rir ' + iwRirC(z.rir) + '">' + iwRir(z.rir) + "</span>" : "<span></span>") + tag + "</div>"; }).join("") + "</div>"
      + '<p class="iw-cap">Each set you log today is marked against the same set last time.</p>';
  }
  openSheet("Last Time", ex.n || "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + body + "</div>", { ios: true, name: "iwlast" });
};
// what to aim for today, from last time and the rep range: more reps first, then more weight
function iwGoalOf(s, i) {
  const it = s.items[i], ex = getEx(it.ex) || {}, bw = ex.eq === "bw", r = (it.rr && it.rr[0]) || ex.r || [8, 12], H = histFor(it.ex, s.id), L = H[H.length - 1];
  const R = rowsFor(s, i), plan = R && R.rows[0] ? { kg: R.rows[0].kg || 0, reps: R.rows[0].reps || r[0] } : { kg: 0, reps: r[0] };
  if (!L) return { from: null, a: plan, why: "No workout to beat yet. Start with today's plan and make every rep clean." };
  const b = L.sets.reduce((a, z) => (bw ? z.reps > a.reps : (z.kg || 0) > (a.kg || 0) || ((z.kg || 0) === (a.kg || 0) && z.reps > a.reps)) ? z : a);
  const st = iwStepOf(ex, b.kg);
  if (bw) return { from: b, a: { kg: 0, reps: b.reps + 1 }, why: "Last time your best set was " + b.reps + " reps. Get one more rep with the same clean form." };
  if (b.reps >= r[1]) return { from: b, a: { kg: (b.kg || 0) + st, reps: r[0] }, alt: { kg: b.kg || 0, reps: b.reps + 1 },
    why: "You hit " + b.reps + " reps last time, the top of your " + r[0] + " to " + r[1] + " range. Time to add " + fmtKg(st) + " kg and start again at " + r[0] + " reps." };
  return { from: b, a: { kg: b.kg || 0, reps: b.reps + 1 }, alt: { kg: (b.kg || 0) + st, reps: r[0] },
    why: "Stay at " + fmtKg(b.kg || 0) + " kg and get one more rep than last time. When you reach " + r[1] + " reps, add weight." };
}
ACT.iwGoal = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i], ex = getEx(it.ex) || {}, bw = ex.eq === "bw", G = iwGoalOf(s, i);
  let h = '<div class="gl-card"><span>Aim for today</span><b>' + (bw ? G.a.reps + "<small>reps</small>" : fmtKg(G.a.kg) + "<small>kg</small> × " + G.a.reps) + "</b>"
    + (G.from ? "<i>Last time: " + iwSetTxt(G.from, bw) + "</i>" : "") + "</div>";
  h += '<p class="gl-why">' + esc(G.why) + "</p>";
  if (G.alt) h += '<div class="iw-mg"><div class="iw-mr iw-rr"><span class="m"><b>Other way to beat it</b><span>If the jump feels too big or too small</span></span><em>' + iwSetTxt(G.alt, bw) + "</em></div></div>";
  h += '<button class="iw-sb pri" data-a="iwGoalUse" data-i="' + i + '" data-kg="' + G.a.kg + '" data-r="' + G.a.reps + '">Use for my next set</button>';
  openSheet("Goal", ex.n || "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + h + "</div>", { ios: true, name: "iwgoal" });
};
ACT.iwGoalUse = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, R = rowsFor(s, i); if (!R) return;
  let k = R.rows.findIndex((r, q) => !R.logged[q]); if (k < 0) k = R.rows.length - 1;
  const key = s.id + ":" + i + ":" + k, ex = getEx(s.items[i].ex) || {};
  DRAFT[key] = Object.assign({}, DRAFT[key] || {}, ex.eq === "bw" ? {} : { kg: String(fmtKg(+el.dataset.kg)) }, { reps: String(el.dataset.r) });
  haptic(); closeSheet(); renderPage(true);
};
// plate maths: what to put on each side
const IWPC = { 25: "#FF453A", 20: "#0A84FF", 15: "#FFD60A", 10: "#30D158", 5: "#F2F2F7", 2.5: "#FF9F0A", 1.25: "#8E8E93" };
const iwBarKey = ex => "nitfit:bar:" + ex;
function iwPlateTarget(s, i) {
  const R = rowsFor(s, i); if (!R) return 0; let k = R.rows.findIndex((r, q) => !R.logged[q]); if (k < 0) k = R.rows.length - 1;
  const D = DRAFT[s.id + ":" + i + ":" + k] || {}; return +(D.kg != null && D.kg !== "" ? D.kg : (R.rows[k] && R.rows[k].kg) || 0);
}
ACT.iwPlates = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i], ex = getEx(it.ex) || {};
  let bar; try { bar = localStorage.getItem(iwBarKey(it.ex)); } catch (_) {} bar = bar != null ? +bar : ex.eq === "bb" ? 20 : ex.eq === "smith" ? 15 : 0;
  const tg = el.dataset.t != null ? +el.dataset.t : iwPlateTarget(s, i), per = Math.max(0, (tg - bar) / 2);
  let left = per; const P = []; [25, 20, 15, 10, 5, 2.5, 1.25].forEach(p => { while (left >= p - 1e-6) { P.push(p); left = Math.round((left - p) * 100) / 100; } });
  const H = { 25: 96, 20: 96, 15: 84, 10: 70, 5: 52, 2.5: 42, 1.25: 34 }, Wd = { 25: 14, 20: 13, 15: 12, 10: 11, 5: 9, 2.5: 8, 1.25: 7 };
  let x = 0, sv = ""; P.forEach(p => { const w = Wd[p], h2 = H[p];
    sv += '<rect x="' + (172 + x) + '" y="' + (60 - h2 / 2) + '" width="' + w + '" height="' + h2 + '" rx="3" fill="' + IWPC[p] + '"/><rect x="' + (148 - x - w) + '" y="' + (60 - h2 / 2) + '" width="' + w + '" height="' + h2 + '" rx="3" fill="' + IWPC[p] + '"/>'; x += w + 2; });
  const svg = '<svg viewBox="0 0 320 120" class="pl-svg"><rect x="8" y="56" width="304" height="8" rx="4" fill="#636366"/><rect x="140" y="48" width="8" height="24" rx="2" fill="#8E8E93"/><rect x="172" y="48" width="8" height="24" rx="2" fill="#8E8E93" opacity="0"/>'
    + '<rect x="148" y="54" width="24" height="12" rx="3" fill="#AEAEB2"/>' + sv + "</svg>";
  const cnt = {}; P.forEach(p => cnt[p] = (cnt[p] || 0) + 1);
  let h = '<div class="pl-top"><button class="gl8 sm" data-a="iwPlates" data-i="' + i + '" data-t="' + Math.max(bar, tg - 2.5) + '" aria-label="Less">−</button><div class="pl-t"><b>' + fmtKg(tg) + "<small>kg</small></b><span>total on the bar</span></div>"
    + '<button class="gl8 sm" data-a="iwPlates" data-i="' + i + '" data-t="' + (tg + 2.5) + '" aria-label="More">+</button></div>' + svg;
  h += '<div class="iw-mg">' + (P.length ? Object.keys(cnt).map(Number).sort((a, b) => b - a).map(p => '<div class="iw-mr pl-r"><i style="background:' + IWPC[p] + '"></i><b>' + fmtKg(p) + " kg plate</b><em>" + cnt[p] + " each side</em></div>").join("") : '<div class="iw-mr pl-r"><b>No plates, just the bar</b></div>')
    + (left > 0 ? '<div class="iw-mr pl-r"><b>Closest you can load</b><em>' + fmtKg(tg - left * 2) + " kg</em></div>" : "") + "</div>";
  h += '<p class="iw-cap">Bar weight</p><div class="iw-seg">' + [[20, "20 kg"], [15, "15 kg"], [10, "10 kg"], [0, "None"]].map(([v, n]) => '<button class="' + (v === bar ? "on" : "") + '" data-a="iwPlBar" data-i="' + i + '" data-v="' + v + '" data-t="' + tg + '">' + n + "</button>").join("") + "</div>";
  openSheet("Plates", ex.n || "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + h + "</div>", { ios: true, name: "iwplates", keep: true });
};
ACT.iwPlBar = el => { const s = activeSession(); if (!s) return; const it = s.items[+el.dataset.i]; try { localStorage.setItem(iwBarKey(it.ex), el.dataset.v); } catch (_) {} haptic(); ACT.iwPlates(el); };

// ----- Info: two tabs (History has its own page now), a full how-to for every exercise -----
ACT.infoSheet = el => {
  if (el.dataset.ex) INFO_ID = el.dataset.ex; INFOTAB = el.dataset.tab === "Details" ? "Details" : "Instructions";
  const id = INFO_ID, e = getEx(id) || { n: id, r: [8, 12], rest: 90 }, tags = tagsOf(id), T = HOWTO[id];
  let h = '<div class="ptabs sheet-tabs">' + ["Instructions", "Details"].map(t => '<button class="' + (t === INFOTAB ? "on" : "") + '" data-a="infoSheet" data-tab="' + t + '">' + t + "</button>").join("") + "</div>";
  if (INFOTAB === "Instructions") {
    h += '<div class="if-pic"><img alt="" src="' + iwHero(id) + '" onerror="this.onerror=null;this.src=\'' + exThumbSrc(id) + '\'"></div>';
    if (T) h += '<h4 class="if-h">How to do it</h4><p class="if-p">' + esc(T.how) + '</p><h4 class="if-h">Do it better</h4><p class="if-p">' + esc(T.tips) + "</p>";
    else h += '<h4 class="if-h">How to do it</h4><p class="if-p">' + esc(e.cue || "Move slowly and with control through the full range. Stop the set when your form starts to slip.") + "</p>";
    h += '<div class="if-kv"><div><span>Reps</span><b>' + e.r[0] + " to " + e.r[1] + (e.t ? " seconds" : "") + (e.each ? ", each side" : "") + '</b></div><div><span>Rest</span><b>' + fmtRest(e.rest || 90) + "</b></div></div>";
  } else {
    h += '<div class="tm" style="margin-top:12px">' + tags.map((m, k) => '<button class="tmc press" data-a="muscle" data-m="' + esc(m) + '"><div class="thumb">' + muscleThumb(m) + "</div><div><b>" + esc(m) + "</b><span>" + (k ? "Helps" : "Main muscle") + "</span></div></button>").join("") + "</div>";
    const row = (a, b) => '<div class="kv"><span>' + a + "</span><b>" + b + "</b></div>";
    h += '<div class="sl">About this exercise</div>'
      + row("Type", e.kind === "c" ? "Big lift (many muscles)" : e.kind === "core" ? "Core" : "Single muscle")
      + row("Equipment", EQ_NAME[e.eq] || e.eq || "None")
      + row("Sides", e.each ? "One side at a time" : "Both sides at once")
      + row("You log", e.t ? "Time" : e.eq === "bw" ? "Reps" : "Weight and reps")
      + row("Weight jumps", e.eq === "bw" ? "Body weight only" : fmtKg(e.step || 2.5) + " kg")
      + row("Rep range", e.r[0] + " to " + e.r[1] + (e.t ? " seconds" : " reps"))
      + row("Rest between sets", fmtRest(e.rest || 90));
  }
  openSheet(e.n, "", h, { tall: true, name: "info" });
};
// ----- Cool-down: a picture for every stretch, drawn like Apple's workout figures -----
const IWFIG = b => '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + b + "</svg>";
const IWHEAD = (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="4.3" fill="currentColor" stroke="none"/>';
const IWCOOL = {}; // 15.13: the stick figures are gone; rows show numbers like the warm-up
const IWCOOLHD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 12L12.00 2.50M12.00 6.30L14.14 3.92M12.00 6.30L9.86 3.92M12 12L3.77 7.25M7.06 9.15L6.07 6.11M7.06 9.15L3.93 9.82M12 12L3.77 16.75M7.06 14.85L3.93 14.18M7.06 14.85L6.07 17.89M12 12L12.00 21.50M12.00 17.70L9.86 20.08M12.00 17.70L14.14 20.08M12 12L20.23 16.75M16.94 14.85L17.93 17.89M16.94 14.85L20.07 14.18M12 12L20.23 7.25M16.94 9.15L20.07 9.82M16.94 9.15L17.93 6.11"/></svg>';
function iwPhase(s, w, kind) {
  const P = IWPH[w], L = iwPhList(s, w), done = fixDone(s, w, L.length), n = done.filter(Boolean).length, cool = w === "c";
  let h = '<div class="iw-mc kd-' + (kind || iwKind(s, 0)) + " iw-ph" + (cool ? " cool" : "") + '"><div class="phic">' + (cool ? IWCOOLHD : IWI.fire) + '</div><div class="tx">'
    + '<button class="no" data-a="iwList">' + P.eyebrow + "</button><h2>" + P.title + '</h2><span class="ps">' + (n ? n + " of " + L.length + " done" : P.sub) + "</span></div></div>";
  h += '<div class="iw-pages one" id="iwpages"><section class="iw-page"><div class="iw-list">';
  L.forEach((m, k) => { h += '<div class="iw-row ph' + (cool ? " fig" : "") + (done[k] ? " iwd done" : "") + (k ? " sep" : "") + '">' + (cool && IWCOOL[m[0]] ? '<span class="pf">' + IWCOOL[m[0]] + "</span>" : '<span class="no">' + (k + 1) + "</span>")
    + '<span class="m"><b>' + esc(m[0]) + "</b><span>" + esc(m[1]) + '</span></span><button class="ck" data-a="fix" data-k="' + w + k + '" aria-label="' + (done[k] ? "Done" : "Mark done") + '"><span>' + IWI.check + "</span></button></div>"; });
  h += "</div></section></div>";
  return h;
}
// the exercise list: the cool-down row gets its own picture too
{ const _il = ACT.iwList; ACT.iwList = function () { const r = _il.apply(this, arguments); const rows = $$("#sheet .iw-lr"); const last = rows[rows.length - 1]; if (last) { const t = last.querySelector(".iw-lt.w"); if (t) t.innerHTML = IWCOOLHD; } return r; }; }

// ----- the day page (tap today's card once): our own page, in the day colour -----
function vPreview(dk) {
  const d = today(), items = itemsForDay(dk, d), lab = ssLabels(items), wk = programWeek(d), kind = iwKindDk(dk) || "chest", C = IWC[kind];
  const mus = {}; let sets = 0;
  items.forEach(it => { const m = tagsOf(it.ex)[0]; mus[m] = mus[m] || { ex: 0, sets: 0 }; mus[m].ex++; mus[m].sets += it.n; sets += it.n; });
  const mins = 10 + Math.round(items.reduce((a, it) => a + it.n * (((getEx(it.ex) || {}).rest || 90) + 45), 0) / 60) + 5;
  const act = activeSession(), mine = act && act.dayKey === dk, art = typeof w7img === "function" ? w7img(dk) : "";
  const wd = new Date().toLocaleDateString("en-US", { weekday: "long" });
  let h = '<div class="dv" style="--d1:' + C[0] + ";--d2:" + C[1] + ";--d3:" + C[2] + '">';
  h += '<div class="dv-nav"><button class="gl8 sm" data-a="pageBack" aria-label="Back">' + IWI2.back + '</button><span class="dv-nt">' + esc(DAYS[dk].name) + '</span><button class="gl8 sm" data-a="prevMenu" data-day="' + dk + '" aria-label="Options">' + IWI3.dots + "</button></div>";
  // the big card
  h += '<div class="dv-hero kd-' + kind + '">' + (art ? '<img class="dv-art' + (kind === "legs" ? " l" : "") + '" alt="" src="' + art + '">' : "") + '<div class="dv-tx"><span class="dv-ey">' + (mine ? "In progress" : wd + " · Week " + wk) + "</span><h1>" + esc(DAYS[dk].name) + "</h1>"
    + '<div class="dv-st"><div><b>' + items.length + "</b><span>Exercises</span></div><div><b>" + sets + "</b><span>Sets</span></div><div><b>" + mins + "</b><span>Minutes</span></div></div></div></div>";
  // muscles, biggest first, with a bar for how much of the day each one gets
  const ms = Object.keys(mus).sort((a, b) => mus[b].sets - mus[a].sets), top = Math.max(1, ...ms.map(m => mus[m].sets));
  h += '<h2 class="dv-h">Muscles today</h2><div class="dv-mus">' + ms.map(m => '<button class="dv-m" data-a="muscle" data-m="' + esc(m) + '"><span class="dv-mt">' + muscleThumb(m) + '</span><span class="dv-mm"><b>' + esc(m) + "</b><span>" + mus[m].sets + " sets" + '</span><i><em style="width:' + Math.round(mus[m].sets / top * 100) + '%"></em></i></span></button>').join("") + "</div>";
  // the plan
  h += '<div class="dv-eh"><h2 class="dv-h">Plan</h2><button class="gl8 sm" data-a="addExDay" data-day="' + dk + '" aria-label="Add exercise">' + IWI3.plus + "</button></div>";
  h += '<div class="dv-list"><div class="dv-r ph"><span class="dv-ic">' + IWI.fire + '</span><span class="dv-m2"><b>Warm-up</b><span>4 moves · about 5 min</span></span></div>';
  items.forEach((it, i) => {
    const ex = exFor(it); if (!ex) return;
    const rt = rirFor(ex, it, wk, it.n), rr = k => { const x = it.rr && it.rr[k] ? it.rr[k] : ex.r; return x[0] === x[1] ? String(x[0]) : x[0] + "-" + x[1]; };
    h += '<div class="dv-r' + (lab[i] ? " ss" : "") + '"><span class="dv-th">' + thumbFor(it.ex) + '</span><span class="dv-m2">' + (lab[i] ? '<em class="dv-ss">Superset ' + lab[i] + "</em>" : "")
      + "<b>" + esc(ex.n) + "</b><span class=\"dv-sub\">" + it.n + " sets · " + rr(0) + (ex.t ? " sec" : " reps") + (ex.each ? " each side" : "") + " · " + esc(tagsOf(it.ex).slice(0, 3).join(", ")) + "</span>"
      + '<span class="dv-sets">' + rt.map((r, k) => '<i class="' + iwRirC(r) + '"><small>' + (k + 1) + "</small>" + rr(k) + "<u>" + iwRir(r) + "</u></i>").join("") + "</span></span>"
      + '<button class="dv-k" data-a="exOpts" data-i="' + i + '" data-day="' + dk + '" aria-label="Options">' + IWI3.dots + "</button></div>";
  });
  h += '<div class="dv-r ph"><span class="dv-ic">' + IWCOOLHD + '</span><span class="dv-m2"><b>Cool-down</b><span>4 stretches · about 5 min</span></span></div></div>';
  h += '<p class="dv-key"><i class="rr"></i>Close to failure <i class="ry"></i>2 to 4 reps left <i class="rg"></i>Easy</p>';
  h += '<div style="height:calc(var(--sab) + 110px)"></div></div>';
  h += '<div class="dv-go kd-' + kind + '" style="--d1:' + C[0] + ";--d2:" + C[1] + '">' + (act ? (mine ? '<button class="dv-btn" data-a="resume">Resume Workout</button>' : '<button class="dv-btn soft" data-a="resume">Resume ' + esc(act.name) + "</button>")
    : '<button class="dv-btn" data-a="start" data-day="' + dk + '">Start Workout</button>') + "</div>";
  return h;
}
// test aid: ?slowmo plays the open and close moves slowly, to check them frame by frame
if (/slowmo/.test(location.search)) { const _an = Element.prototype.animate; Element.prototype.animate = function () { const a = _an.apply(this, arguments); try { a.playbackRate = .12; } catch (_) {} return a; }; }

// =====================================================================================
// 15.13 (Nit, 18 Dec 11:30): Apple-style figures for every warm-up and cool-down move, real glass pause card,
// real 3D plates with last time, Strength show/hide, graph like Scale weight, Records page, sample data in
// every chip, superset with any exercise, Apple Music pull-down
// =====================================================================================
// Apple Workout style figures: a solid round head, a thick torso and rounded limbs. Where a limb passes over
// another part there is a thin gap, like Apple's pictograms; where it joins the body it flows in with no gap.
let IWFIGN = 0;
function iwFig(F) {
  const id = "ifg" + (++IWFIGN), G = 1.6, LW = F.lw || 4.8, TW = F.tw || 8.6, HR = F.hr || 4.7;
  const pd = L => typeof L === "string" ? L : "M" + L.map(p => (+p[0]).toFixed(2) + " " + (+p[1]).toFixed(2)).join("L");
  const pts = L => L.p || L;
  // the part of a limb that can cross other parts: everything past its first few units
  const trim = (L, t) => { const P = pts(L); if (typeof P === "string") return P; const a = P[0], b = P[1], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= t + .5) return P.slice(1).length > 1 ? P.slice(1) : [b, b]; const f = t / d; return [[a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]].concat(P.slice(1)); };
  const seg = (L, w) => '<path d="' + pd(pts(L)) + '" stroke-width="' + (L.w || w) + '"/>';
  const ko = (L, w, t) => '<path d="' + pd(t ? trim(L, L.t != null ? L.t : t) : pts(L)) + '" stroke-width="' + ((L.w || w) + 2 * G) + '"/>';
  const head = (r, k) => '<circle cx="' + F.head[0] + '" cy="' + F.head[1] + '" r="' + r + '"' + (k ? "" : ' fill="currentColor"') + ' stroke="none"/>';
  const fr = F.front || [], bk = F.back || [], pb = F.pb || [], pf = F.pf || [], torso = F.torso ? [F.torso] : [];
  const kF = fr.map(L => ko(L, LW, 5.5)).join("") + pf.map(L => ko(L, 2.2, 0)).join("");
  const kB = head(HR + G, 1) + (F.tk ? torso.map(L => tor(L, G)).join("") : "") + kF;
  const mask = (k, inner) => '<mask id="' + id + k + '" maskUnits="userSpaceOnUse" x="-6" y="-6" width="60" height="60"><rect x="-6" y="-6" width="60" height="60" fill="#fff"/><g fill="#000" stroke="#000" stroke-linecap="round" stroke-linejoin="round">' + inner + "</g></mask>";
  const quad = (L, w, g) => { const P = pts(L); if (typeof P === "string") return null; const a = P[0], b = P[P.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, ws = (w * 1.14) / 2 - 2 + g, wh = (w * .84) / 2 - 2 + g, ux = dx / d * 2.2, uy = dy / d * 2.2;
    const A = [a[0] - ux, a[1] - uy], B = [b[0] + ux, b[1] + uy], q = [[A[0] + nx * ws, A[1] + ny * ws], [B[0] + nx * wh, B[1] + ny * wh], [B[0] - nx * wh, B[1] - ny * wh], [A[0] - nx * ws, A[1] - ny * ws]];
    return '<path d="M' + q.map(p => p[0].toFixed(2) + " " + p[1].toFixed(2)).join("L") + 'Z" fill="currentColor" stroke-width="4"/>'; };
  const tor = (L, g) => quad(L, TW, g) || (g ? ko(L, TW, 0) : seg(L, TW));
  const backG = pb.map(L => seg(L, 2.2)).join("") + bk.map(L => seg(L, LW)).join(""), bodyG = torso.map(L => tor(L, 0)).join("") + head(HR), frontG = fr.map(L => seg(L, LW)).join("") + pf.map(L => seg(L, 2.2)).join("");
  const open = '<svg viewBox="0 0 48 48" aria-hidden="true" class="ifig"', g0 = '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">';
  return open + "><defs>" + mask("a", kB) + mask("b", kF) + "</defs>" + g0 + '<g mask="url(#' + id + 'a)">' + backG + '</g><g mask="url(#' + id + 'b)">' + bodyG + "</g>" + frontG + "</g></svg>";
}
const IWFIGS = {
  "Arm circles": { head: [24, 7.5], torso: [[24, 15.5], [24, 28]], back: [[[21.5, 17], [15, 22.5], [10, 28.5]], [[22.5, 29], [20, 36.5], [19.5, 44.5]]], front: [[[26.5, 17], [32.5, 11.5], [37.5, 5.5]], [[25.5, 29], [28, 36.5], [28.5, 44.5]]] },
  "Band pull-aparts": { head: [24, 7.5], torso: [[24, 15.5], [24, 28]], back: [[[22.5, 29], [20.5, 36.5], [20, 44.5]]], front: [[[21.5, 17.5], [13.5, 20], [6.5, 22.5]], [[26.5, 17.5], [34.5, 20], [41.5, 22.5]], [[25.5, 29], [28, 36.5], [28.5, 44.5]]], pf: [{ p: [[6.5, 22.5], [41.5, 22.5]], w: 1.8 }] },
  "Scap push-ups": { head: [40, 22], hr: 4.4, torso: [[34.5, 27.5], [20, 32.5]], back: [[[20, 33], [5.5, 38]]], front: [[[34.5, 28.5], [34.5, 41.5]]], pb: [] },
  "Push-ups": { head: [40, 32.5], hr: 4.3, torso: [[32.5, 36], [17, 39]], back: [[[17, 39.5], [4.5, 42.5]]], front: [{ p: [[31, 35], [24.5, 30.5], [30, 43]], t: 7.5 }] },
  "Cat-cow": { head: [38.5, 30.5], hr: 4.4, torso: { p: "M33 26.5Q24 16 15 26.5" }, back: [[[15.5, 27], [15.5, 40.5], [5, 40.5]], [[32.5, 27], [33, 41]]], front: [], tw: 8.2 },
  "Dead hang": { head: [24, 12], torso: [[24, 20], [24, 32]], back: [[[20.5, 18.5], [14, 5]], [[27.5, 18.5], [34, 5]], [[22.5, 33], [21.5, 39], [22, 45.5]]], front: [[[25.5, 33], [26.5, 39], [26, 45.5]]], pb: [{ p: [[6, 4], [42, 4]], w: 2.4 }] },
  "Bodyweight squats": { head: [24.5, 10.5], torso: [[22.5, 18], [17.5, 30]], back: [], front: [[[22.5, 19.5], [39, 19.5]], { p: [[18, 30.5], [29.5, 33.5], [27.5, 44.5], [32, 44.5]], t: 4 }] },
  "Leg swings": { head: [22, 7.5], torso: [[21.5, 15.5], [21.5, 28.5]], back: [[[20.5, 17], [14, 21], [9, 20]], [[21.5, 29.5], [22, 44.5]]], front: [{ p: [[22, 29.5], [37, 22]], t: 3 }], pb: [{ p: [[6.5, 4], [6.5, 46]], w: 2.4 }] },
  "Hip circles": { head: [23, 7.5], torso: [[23.5, 15.5], [25.5, 28]], back: [[[21, 17], [15.5, 22], [21, 26.5]], [[24, 29], [18.5, 36.5], [17, 44.5]]], front: [[[27.5, 17], [33, 21.5], [28.5, 26.5]], [[27, 29], [31.5, 36.5], [34, 44.5]]] },
  "Walking lunges": { head: [22.5, 7.5], torso: [[22, 15.5], [21.5, 28]], back: [[[21, 17], [15.5, 23]], [[20.5, 29], [15, 40.5], [5.5, 40]]], front: [[[22.5, 17.5], [27.5, 23.5], [32, 19.5]], { p: [[22.5, 29], [33, 31], [33, 44.5]], t: 4 }] },
  "Doorway chest stretch": { head: [28, 8.5], torso: [[27, 16.5], [24.5, 29]], back: [[[25, 17.5], [15, 17.5], [14.5, 8.5]], [[23.5, 30], [18.5, 37.5], [17.5, 44.5]]], front: [[[25.5, 30], [30.5, 37.5], [31.5, 44.5]], [[28.5, 18.5], [32, 25.5]]], pb: [{ p: [[11, 3], [11, 46]], w: 2.4 }] },
  "Overhead triceps stretch": { head: [22.5, 13.5], torso: [[23.5, 21.5], [23.5, 33.5]], back: [[[22, 34.5], [20.5, 45.5]], [[27, 21], [29.5, 5], [21, 9.5]]], front: [[[20.5, 22.5], [18.5, 33]], [[25, 34.5], [27, 45.5]]] },
  "Cross-body shoulder stretch": { head: [24, 7.5], torso: [[24, 15.5], [24, 28]], back: [[[22.5, 29], [20.5, 36.5], [19.5, 44.5]]], front: [{ p: [[27, 17.5], [9.5, 19]], t: 4 }, [[21.5, 17.5], [15.5, 26], [18, 19.5]], [[25.5, 29], [27.5, 36.5], [28.5, 44.5]]] },
  "Child's pose": { head: [35, 37.5], hr: 4.3, torso: [[29, 34.5], [13.5, 33.5]], back: [[[13, 34], [26.5, 42.5], [6.5, 42.5]], [[29.5, 36], [30.5, 43.5], [45, 43.5]]], front: [] },
  "Lat stretch": { head: [33.5, 12.5], torso: { p: "M22.5 31Q22.5 23.5 28.5 20" }, back: [[[21.5, 32], [18.5, 38.5], [18, 45]], { p: "M24.5 21C20.5 11 24 3 38.5 4" }], front: [[[28.5, 21.5], [32.5, 29.5]], [[24, 32], [27, 38.5], [28.5, 45]]] },
  "Biceps wall stretch": { head: [29, 7.5], torso: [[28.5, 15.5], [28.5, 28.5]], back: [[[27.5, 29.5], [26, 37], [26.5, 44.5]]], front: [[[27, 17.5], [9, 18.5]], [[29.5, 29.5], [31.5, 37], [32, 44.5]]], pb: [{ p: [[6.5, 4], [6.5, 46]], w: 2.4 }] },
  "Hip flexor stretch": { head: [21.5, 9], torso: [[21.5, 16.5], [21.5, 29]], back: [[[20.5, 30], [15, 43], [5, 43]], [[19, 17.5], [13.5, 4.5]]], front: [{ p: [[22.5, 30], [33, 31.5], [33, 44]], t: 4 }, [[24, 17.5], [29.5, 4.5]]] },
  "Hamstring stretch": { head: [28, 25.5], hr: 4.4, torso: [[23, 30.5], [12.5, 38]], back: [[[11.5, 39], [43.5, 41.5]]], front: [{ p: [[23.5, 31], [32, 36], [40.5, 38]], t: 4 }] },
  "Quad stretch": { head: [24.5, 7.5], torso: [[24, 15.5], [24, 28.5]], back: [[[23.5, 29.5], [23.5, 38.5], [16.5, 31.5]], [[23, 17], [17.5, 24.5], [16, 31]]], front: [[[24.5, 29.5], [25, 44.5]], [[25, 17], [37.5, 14]]] }
};
const iwFigOf = n => IWFIGS[n] ? iwFig(IWFIGS[n]) : "";
const iwCoolHd = () => iwFig(IWFIGS["Lat stretch"]);
// warm-up and cool-down pages: every move has its own figure, in the day colour
function iwPhase(s, w, kind) {
  const P = IWPH[w], L = iwPhList(s, w), done = fixDone(s, w, L.length), n = done.filter(Boolean).length, cool = w === "c";
  let h = '<div class="iw-mc kd-' + (kind || iwKind(s, 0)) + " iw-ph" + (cool ? " cool" : "") + '"><div class="phic">' + (cool ? iwCoolHd() : IWI.fire) + '</div><div class="tx">'
    + '<button class="no" data-a="iwList">' + P.eyebrow + "</button><h2>" + P.title + '</h2><span class="ps">' + (n ? n + " of " + L.length + " done" : P.sub) + "</span></div></div>";
  h += '<div class="iw-pages one" id="iwpages"><section class="iw-page"><div class="iw-list">';
  L.forEach((m, k) => { const f = iwFigOf(m[0]); h += '<div class="iw-row ph' + (f ? " fig" : "") + (done[k] ? " iwd done" : "") + (k ? " sep" : "") + '">' + (f ? '<span class="pf">' + f + "</span>" : '<span class="no">' + (k + 1) + "</span>")
    + '<span class="m"><b>' + esc(m[0]) + "</b><span>" + esc(m[1]) + '</span></span><button class="ck" data-a="fix" data-k="' + w + k + '" aria-label="' + (done[k] ? "Done" : "Mark done") + '"><span>' + IWI.check + "</span></button></div>"; });
  h += "</div></section></div>";
  return h;
}
{ const _il2 = ACT.iwList; ACT.iwList = function () { const r = _il2.apply(this, arguments); const rows = $$("#sheet .iw-lr"); const last = rows[rows.length - 1]; if (last) { const t = last.querySelector(".iw-lt.w"); if (t) t.innerHTML = iwCoolHd(); } return r; }; }
{ const _vp = vPreview; vPreview = function () { return _vp.apply(this, arguments).split(IWCOOLHD).join(iwCoolHd()); }; }

// ----- sample data in every chip until 2 real workouts exist -----
function iwLastOf(exId) { const { H, demo } = iwHistAll(exId), P = H.filter(x => !x.today); return { L: P[P.length - 1] || null, demo }; }
const IWSAMP = '<em class="hx-demo">Sample</em>';
ACT.iwLast = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i], ex = getEx(it.ex) || {}, bw = ex.eq === "bw", { L, demo } = iwLastOf(it.ex);
  let body;
  if (!L) body = '<p class="iw-empty8">This is your first time doing ' + esc(ex.n || "this exercise") + ". Next time, this shows what you did today.</p>";
  else {
    const now = sessionSets(s.id).filter(x => x.exId === it.ex).sort((a, b) => a.idx - b.idx);
    body = '<div class="lt-hd"><b>' + iwLong2(L.d) + (demo ? IWSAMP : "") + "</b><span>" + iwAgo(L.d) + '</span></div><div class="iw-mg">'
      + L.sets.map((z, k) => { const t = now[k]; let tag = "";
        if (t) { const up = bw ? t.reps - z.reps : ((t.kg || 0) - (z.kg || 0)) || (t.reps - z.reps) / 100; tag = up > 0 ? '<em class="up">Beat it</em>' : up < 0 ? '<em class="dn">Lower today</em>' : "<em>Matched</em>"; }
        return '<div class="iw-mr lt-r"><i>' + (k + 1) + "</i><b>" + iwSetTxt(z, bw) + "</b>" + (z.rir != null ? '<span class="rir ' + iwRirC(z.rir) + '">' + iwRir(z.rir) + "</span>" : "<span></span>") + tag + "</div>"; }).join("") + "</div>"
      + '<p class="iw-cap">' + (demo ? "Sample workout until you log this exercise twice. " : "") + "Each set you log today is marked against the same set last time.</p>";
  }
  openSheet("Last Time", ex.n || "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + body + "</div>", { ios: true, name: "iwlast" });
};
function iwGoalOf(s, i) {
  const it = s.items[i], ex = getEx(it.ex) || {}, bw = ex.eq === "bw", r = (it.rr && it.rr[0]) || ex.r || [8, 12], { L, demo } = iwLastOf(it.ex);
  const R = rowsFor(s, i), plan = R && R.rows[0] ? { kg: R.rows[0].kg || 0, reps: R.rows[0].reps || r[0] } : { kg: 0, reps: r[0] };
  if (!L) return { from: null, a: plan, why: "No workout to beat yet. Start with today's plan and make every rep clean." };
  const b = L.sets.reduce((a, z) => (bw ? z.reps > a.reps : (z.kg || 0) > (a.kg || 0) || ((z.kg || 0) === (a.kg || 0) && z.reps > a.reps)) ? z : a);
  const st = iwStepOf(ex, b.kg);
  if (bw) return { demo, from: b, a: { kg: 0, reps: b.reps + 1 }, why: "Last time your best set was " + b.reps + " reps. Get one more rep with the same clean form." };
  if (b.reps >= r[1]) return { demo, from: b, a: { kg: (b.kg || 0) + st, reps: r[0] }, alt: { kg: b.kg || 0, reps: b.reps + 1 },
    why: "You hit " + b.reps + " reps last time, the top of your " + r[0] + " to " + r[1] + " range. Time to add " + fmtKg(st) + " kg and start again at " + r[0] + " reps." };
  return { demo, from: b, a: { kg: b.kg || 0, reps: b.reps + 1 }, alt: { kg: (b.kg || 0) + st, reps: r[0] },
    why: "Stay at " + fmtKg(b.kg || 0) + " kg and get one more rep than last time. When you reach " + r[1] + " reps, add weight." };
}
ACT.iwGoal = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i], ex = getEx(it.ex) || {}, bw = ex.eq === "bw", G = iwGoalOf(s, i);
  let h = '<div class="gl-card"><span>Aim for today' + (G.demo ? IWSAMP : "") + "</span><b>" + (bw ? G.a.reps + "<small>reps</small>" : fmtKg(G.a.kg) + "<small>kg</small> × " + G.a.reps) + "</b>"
    + (G.from ? "<i>Last time: " + iwSetTxt(G.from, bw) + "</i>" : "") + "</div>";
  h += '<p class="gl-why">' + esc(G.why) + "</p>";
  if (G.alt) h += '<div class="iw-mg"><div class="iw-mr iw-rr"><span class="m"><b>Other way to beat it</b><span>If the jump feels too big or too small</span></span><em>' + iwSetTxt(G.alt, bw) + "</em></div></div>";
  h += '<button class="iw-sb pri" data-a="iwGoalUse" data-i="' + i + '" data-kg="' + G.a.kg + '" data-r="' + G.a.reps + '">Use for my next set</button>';
  openSheet("Goal", ex.n || "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + h + "</div>", { ios: true, name: "iwgoal" });
};

// ----- Records: its own page, in the day colour (teal from the Exercises page) -----
function iwRecStats(H, bw) {
  let hv = null, mr = null, e1 = null, vol = null, ms = null, mrw = null, run = -1; const byR = {}, tl = [];
  H.forEach(x => { let v = 0, rw = 0;
    x.sets.forEach(y => { const kg = y.kg || 0, r = y.reps || 0;
      if (!hv || kg > hv.kg || (kg === hv.kg && r > hv.reps)) hv = { kg, reps: r, d: x.d };
      if (!mr || r > mr.reps || (r === mr.reps && kg > mr.kg)) mr = { kg, reps: r, d: x.d };
      const e = bw ? r : iwE1(kg, r); if (!e1 || e > e1.v) e1 = { v: e, kg, reps: r, d: x.d };
      v += kg * r; rw += r;
      if (r >= 1 && r <= 20 && (!byR[r] || kg > byR[r].kg)) byR[r] = { kg, d: x.d }; });
    if (!vol || v > vol.v) vol = { v, d: x.d };
    if (!ms || x.sets.length > ms.v) ms = { v: x.sets.length, d: x.d };
    if (!mrw || rw > mrw.v) mrw = { v: rw, d: x.d };
    const t = bw ? Math.max(...x.sets.map(z => z.reps)) : Math.max(...x.sets.map(z => z.kg || 0));
    if (t > run) { tl.push({ d: x.d, v: t, up: run < 0 ? null : t - run }); run = t; } });
  return { hv, mr, e1, vol, ms, mrw, byR, tl };
}
const iwYD = d => { const t = iwDT(d); return t.toLocaleDateString("en-US", t.getFullYear() !== new Date().getFullYear() ? { month: "short", day: "numeric", year: "numeric" } : { month: "short", day: "numeric" }); };
function iwRecChart(tl, H, C, bw) { // the best you have ever done, as a staircase over time
  const W = 340, T = 16, Bm = 128, Lx = 4, Rx = 336;
  if (tl.length < 2) return "";
  const t0 = iwDT(H[0].d).getTime(), t1 = Math.max(iwDT(iwISO(new Date())).getTime(), iwDT(H[H.length - 1].d).getTime()), lo = tl[0].v, hi = tl[tl.length - 1].v, pad = Math.max(bw ? 1 : 2.5, (hi - lo) * .12);
  const X = d => Lx + (iwDT(d).getTime() - t0) / Math.max(1, t1 - t0) * (Rx - Lx), Y = v => T + (1 - (v - lo + pad) / (hi - lo + 2 * pad)) * (Bm - T);
  let d = "M" + X(tl[0].d).toFixed(1) + " " + Y(tl[0].v).toFixed(1);
  tl.forEach((p, k) => { if (k) d += "H" + X(p.d).toFixed(1) + "V" + Y(p.v).toFixed(1); }); d += "H" + Rx;
  const area = d + "V" + Bm + "H" + X(tl[0].d).toFixed(1) + "Z";
  const dots = tl.map(p => '<circle cx="' + X(p.d).toFixed(1) + '" cy="' + Y(p.v).toFixed(1) + '" r="3.2" fill="' + C[0] + '" stroke="#1C1C1E" stroke-width="2"/>').join("");
  const lab = [[H[0].d, "start"], [iwISO(new Date()), "end"]];
  return '<svg class="rc-ch" viewBox="0 0 ' + W + " " + (Bm + 26) + '"><defs><linearGradient id="rcf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C[1] + '" stop-opacity=".38"/><stop offset="1" stop-color="' + C[1] + '" stop-opacity="0"/></linearGradient></defs>'
    + '<path d="' + area + '" fill="url(#rcf)"/><path d="' + d + '" fill="none" stroke="' + C[0] + '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>' + dots
    + '<line x1="' + Lx + '" x2="' + Rx + '" y1="' + Bm + '" y2="' + Bm + '" stroke="rgba(84,84,88,.6)"/>'
    + lab.map(([dd, a]) => '<text x="' + (a === "start" ? Lx : Rx) + '" y="' + (Bm + 20) + '" text-anchor="' + a + '" class="hx-xt">' + (a === "end" ? "Today" : iwYD(dd)) + "</text>").join("") + "</svg>";
}
function vIwRec() {
  const P = PAGE, ex = getEx(P.ex) || { n: P.ex }, bw = ex.eq === "bw", C = P.k ? IWC[P.k] : IWTEAL, { H, demo } = iwHistAll(P.ex), back = '<button class="gl8 sm" data-a="pageBack" aria-label="Back">' + IWI2.back + "</button>";
  let h = '<div class="hx rc" style="--h1:' + C[0] + ";--h2:" + C[1] + ";--h3:" + C[2] + '"><div class="hx-nav">' + back + "<h1>Records</h1><span></span></div>";
  if (!H.length) return h + '<div class="hx-empty">No records yet. Your first workout sets them.</div></div>';
  const S = iwRecStats(H, bw), f = v => fmtKg(Math.round(v * 2) / 2);
  h += '<div class="rc-hero"><div class="rc-tx"><span class="rc-ey">' + esc(ex.n) + (demo ? IWSAMP : "") + '</span><span class="rc-l">Best set</span>'
    + '<b class="rc-big">' + (bw ? S.mr.reps + "<small>reps</small>" : fmtKg(S.hv.kg) + "<small>kg</small><i>× " + S.hv.reps + "</i>") + '</b><span class="rc-d">' + iwLong2(bw ? S.mr.d : S.hv.d) + "</span></div>"
    + '<span class="rc-cup">' + IWI2.rec + "</span>"
    + (bw ? "" : '<div class="rc-e1"><span>Strongest single rep, estimated</span><b>' + f(S.e1.v) + " kg</b><i>from " + fmtKg(S.e1.kg) + " kg × " + S.e1.reps + "</i></div>") + "</div>";
  const tile = (l, v, d, c) => '<div class="hx-t' + (c ? " c" : "") + '"><span>' + l + "</span><b>" + v + "</b><i>" + d + "</i></div>";
  h += '<div class="hx-tiles">' + (bw ? tile("Most reps in a set", S.mr.reps, iwYD(S.mr.d), 1)
      : tile("Heaviest weight", fmtKg(S.hv.kg) + " kg", "× " + S.hv.reps + " · " + iwYD(S.hv.d), 1) + tile("Most reps in a set", S.mr.reps, "at " + fmtKg(S.mr.kg) + " kg · " + iwYD(S.mr.d)))
    + (bw ? "" : tile("Most weight in a workout", iwNum(S.vol.v) + " kg", iwYD(S.vol.d)))
    + tile("Most reps in a workout", S.mrw.v, iwYD(S.mrw.d)) + tile("Most sets in a workout", S.ms.v, iwYD(S.ms.d))
    + tile("Workouts", H.length, "since " + iwYD(H[0].d)) + "</div>";
  const ch = iwRecChart(S.tl, H, C, bw);
  if (ch) h += '<h2 class="hx-h">Your best over time</h2><div class="hx-box rc-cb">' + ch + "</div>";
  if (!bw) { const R = Object.keys(S.byR).map(Number).sort((a, b) => a - b);
    // keep a rep count only when it beats every higher rep count, so the list reads as real records
    const keep = R.filter(r => !R.some(q => q > r && S.byR[q].kg >= S.byR[r].kg));
    h += '<h2 class="hx-h">Best weight for each rep count</h2><div class="hx-box">' + keep.map(r => '<div class="hx-rr"><span>' + r + (r === 1 ? " rep" : " reps") + "</span><b>" + fmtKg(S.byR[r].kg) + " kg</b><i>" + iwYD(S.byR[r].d) + "</i></div>").join("") + "</div>"; }
  const U = bw ? " reps" : " kg";
  h += '<h2 class="hx-h">Every new best<span>' + S.tl.length + "</span></h2><div class=\"hx-box\">" + S.tl.slice().reverse().slice(0, 12).map(p => '<div class="hx-rr rc-r"><span>' + iwYD(p.d) + "</span><b>" + (bw ? p.v : fmtKg(p.v)) + U + "</b><i>" + (p.up == null ? '<em class="rc-up f">First</em>' : '<em class="rc-up">+' + (bw ? p.up : fmtKg(p.up)) + U + "</em>") + "</i></div>").join("") + "</div>";
  if (demo) h += '<p class="rc-cap">These are sample numbers so you can see how Records looks. Your real records replace them after you log this exercise twice.</p>';
  h += '<div style="height:calc(var(--sab) + 40px)"></div></div>';
  return h;
}
{ const _rp13 = renderPage; renderPage = function () {
  const r = _rp13.apply(this, arguments);
  if (PAGE && PAGE.kind === "iwrec") { const pg = $("#page"), y = pg.scrollTop; pg.innerHTML = vIwRec(); pg.dataset.c = ""; if (arguments[0]) pg.scrollTop = y; }
  return r; }; }
ACT.iwRec = el => { const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i]; closeSheet(); haptic(); openPage({ kind: "iwrec", ex: it.ex, k: iwKind(s, i) }); };

// ----- Plates: a real bar with real plates, and what you loaded last time -----
const IWPL = { 25: ["#D3302D", 122, 15], 20: ["#2463CC", 122, 13.5], 15: ["#EBC023", 109, 12], 10: ["#2E9350", 90, 10.5], 5: ["#EDEDEF", 64, 8.5], 2.5: ["#C9372F", 53, 7.5], 1.25: ["#C3C4CA", 45, 6.5] };
const IWPLS = [25, 20, 15, 10, 5, 2.5, 1.25];
function iwShade(hex, f) { const n = parseInt(hex.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255], t = f < 0 ? 0 : 255, a = Math.abs(f); return "#" + c.map(v => Math.round(v + (t - v) * a).toString(16).padStart(2, "0")).join(""); }
function iwPlatesFor(per) { let left = per; const P = []; IWPLS.forEach(p => { while (left >= p - 1e-6) { P.push(p); left = Math.round((left - p) * 100) / 100; } }); return { P, left }; }
function iwBarOf(it, ex) { let b; try { b = localStorage.getItem(iwBarKey(it.ex)); } catch (_) {} if (b != null) return +b; return /ez/i.test(ex.n || "") ? 10 : ex.eq === "bb" ? 20 : ex.eq === "smith" ? 15 : 0; }
function iwPlateSvg(P) {
  const W = 340, cx = 170, cy = 72, tot = P.reduce((a, p) => a + IWPL[p][2] + 1.2, 0), room = cx - 60 - 14, k = tot > room ? room / tot : 1;
  let defs = '<linearGradient id="pqc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4C4E54"/><stop offset=".22" stop-color="#F2F3F5"/><stop offset=".42" stop-color="#B6B9BF"/><stop offset=".7" stop-color="#6A6D73"/><stop offset="1" stop-color="#26272B"/></linearGradient>'
    + '<linearGradient id="pqv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".30"/><stop offset=".1" stop-color="#fff" stop-opacity=".06"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset=".86" stop-color="#000" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>'
    + '<pattern id="pqk" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.1" height="2.6" fill="#000" opacity=".35"/></pattern>'
    + '<filter id="pqs" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="4"/></filter>';
  IWPLS.forEach(p => { const c = IWPL[p][0], id = "pq" + String(p).replace(".", "_");
    defs += '<linearGradient id="' + id + '" x1="0" x2="1"><stop offset="0" stop-color="' + iwShade(c, -.6) + '"/><stop offset=".16" stop-color="' + iwShade(c, -.12) + '"/><stop offset=".42" stop-color="' + iwShade(c, .26) + '"/><stop offset=".7" stop-color="' + c + '"/><stop offset="1" stop-color="' + iwShade(c, -.62) + '"/></linearGradient>'; });
  const chrome = (x, y, w, h, r) => '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + w.toFixed(1) + '" height="' + h + '" rx="' + r + '" fill="url(#pqc)"/>';
  let g = '<ellipse cx="' + cx + '" cy="' + (cy + 63) + '" rx="150" ry="5" fill="#000" opacity=".7" filter="url(#pqs)"/>';
  g += chrome(4, cy - 7, 332, 14, 3);                                       // sleeves, end to end
  g += chrome(cx - 46, cy - 4, 92, 8, 2) + '<rect x="' + (cx - 32) + '" y="' + (cy - 4) + '" width="64" height="8" fill="url(#pqk)"/>'; // the grip, knurled
  g += chrome(cx - 54, cy - 15, 8, 30, 2) + chrome(cx + 46, cy - 15, 8, 30, 2); // collars
  const side = dir => { let x = cx + dir * 55, s = ""; const parts = [];
    P.forEach(p => { const [c, h, w0] = IWPL[p], w = w0 * k, x0 = dir > 0 ? x : x - w, id = "pq" + String(p).replace(".", "_"), y = cy - h / 2, r = Math.min(3, w / 3);
      parts.push('<g><rect x="' + x0.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h + '" rx="' + r.toFixed(1) + '" fill="url(#' + id + ')"/>'
        + '<rect x="' + x0.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h + '" rx="' + r.toFixed(1) + '" fill="url(#pqv)"/>'
        + '<rect x="' + (x0 + w * .3).toFixed(1) + '" y="' + (y + 3).toFixed(1) + '" width="' + Math.max(.8, w * .1).toFixed(1) + '" height="' + (h - 6) + '" rx=".5" fill="#fff" opacity=".28"/>'
        + '<rect x="' + x0.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h + '" rx="' + r.toFixed(1) + '" fill="none" stroke="#000" stroke-opacity=".5" stroke-width=".7"/></g>');
      x += dir * (w + 1.2); });
    if (P.length) s += chrome(dir > 0 ? x + 1 : x - 7, cy - 11, 6, 22, 2);  // the clip
    return parts.join("") + s; };
  g += side(1) + side(-1);
  // what each plate is, under the right side
  let lx = cx + 55; const seen = [];
  P.forEach(p => { const w = IWPL[p][2] * k; if (w >= 8) seen.push('<text x="' + (lx + w / 2).toFixed(1) + '" y="' + (cy + 75) + '" text-anchor="middle" class="pl-lb">' + fmtKg(p) + "</text>"); lx += w + 1.2; });
  return '<div class="pl-stage"><svg viewBox="0 0 ' + W + ' 156" class="pl-svg"><defs>' + defs + "</defs>" + g + seen.join("") + "</svg></div>";
}
const iwPerSide = (kg, bar) => { const per = Math.max(0, (kg - bar) / 2), { P } = iwPlatesFor(per); if (!P.length) return bar ? "just the bar" : "no plates";
  const c = {}; P.forEach(p => c[p] = (c[p] || 0) + 1); return Object.keys(c).map(Number).sort((a, b) => b - a).map(p => (c[p] > 1 ? c[p] + " × " : "") + fmtKg(p)).join(" + ") + " each side"; };
ACT.iwPlates = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i], ex = getEx(it.ex) || {}, bar = iwBarOf(it, ex);
  const tg = el.dataset.t != null ? +el.dataset.t : iwPlateTarget(s, i), { P, left } = iwPlatesFor(Math.max(0, (tg - bar) / 2));
  let h = '<div class="pl-top"><button class="gl8 sm" data-a="iwPlates" data-i="' + i + '" data-t="' + Math.max(bar, tg - 2.5) + '" aria-label="Less">−</button><div class="pl-t"><b>' + fmtKg(tg) + "<small>kg</small></b><span>" + (bar ? "on the bar, with the " + fmtKg(bar) + " kg bar" : "on the machine") + "</span></div>"
    + '<button class="gl8 sm" data-a="iwPlates" data-i="' + i + '" data-t="' + (tg + 2.5) + '" aria-label="More">+</button></div>' + iwPlateSvg(P);
  const { L, demo } = iwLastOf(it.ex), lk = L ? Math.max(...L.sets.map(z => z.kg || 0)) : 0;
  if (lk) h += '<div class="pl-last"><div><span>Last time · ' + iwAgo(L.d) + (demo ? IWSAMP : "") + "</span><b>" + fmtKg(lk) + " kg</b><i>" + iwPerSide(lk, bar) + "</i></div>"
    + (lk !== tg ? '<button data-a="iwPlates" data-i="' + i + '" data-t="' + lk + '">Load</button>' : '<em>Loaded</em>') + "</div>";
  const cnt = {}; P.forEach(p => cnt[p] = (cnt[p] || 0) + 1);
  h += '<div class="iw-mg">' + (P.length ? Object.keys(cnt).map(Number).sort((a, b) => b - a).map(p => '<div class="iw-mr pl-r"><i style="background:linear-gradient(90deg,' + iwShade(IWPL[p][0], -.45) + "," + iwShade(IWPL[p][0], .2) + " 45%," + iwShade(IWPL[p][0], -.4) + ')"></i><b>' + fmtKg(p) + " kg plate</b><em>" + cnt[p] + " each side</em></div>").join("") : '<div class="iw-mr pl-r"><b>' + (bar ? "No plates, just the bar" : "No plates") + "</b></div>")
    + (left > 0 ? '<div class="iw-mr pl-r"><b>Closest you can load</b><em>' + fmtKg(tg - left * 2) + " kg</em></div>" : "") + "</div>";
  h += '<p class="iw-cap">Bar weight</p><div class="iw-seg">' + [[20, "20 kg"], [15, "15 kg"], [10, "10 kg"], [0, "None"]].map(([v, n]) => '<button class="' + (v === bar ? "on" : "") + '" data-a="iwPlBar" data-i="' + i + '" data-v="' + v + '" data-t="' + tg + '">' + n + "</button>").join("") + "</div>";
  h += '<button class="iw-sb pri" data-a="iwPlUse" data-i="' + i + '" data-kg="' + tg + '">Use ' + fmtKg(tg) + " kg for my next set</button>";
  openSheet("Plates", ex.n || "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + h + "</div>", { ios: true, tall: true, name: "iwplates", keep: true });
};
ACT.iwPlUse = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, R = rowsFor(s, i); if (!R) return;
  let k = R.rows.findIndex((r, q) => !R.logged[q]); if (k < 0) k = R.rows.length - 1;
  const key = s.id + ":" + i + ":" + k; DRAFT[key] = Object.assign({}, DRAFT[key] || {}, { kg: String(fmtKg(+el.dataset.kg)) });
  haptic(); closeSheet(); renderPage(true);
};

// ----- Superset: pair with any exercise, not only the ones in today's plan -----
ACT.ssPick = el => {
  const c = ctxOf(el), items = c.day ? planFor(c.day) : activeSession().items;
  PENDING = Object.assign({ kind: "ss" }, c);
  openSheet("Superset", (getEx(items[c.i].ex) || {}).n, '<p class="hint">Pick the exercise to pair it with. You go straight from one to the other, then rest.</p>'
    + '<button class="opt ss-add" data-a="ssAddEx"><span class="oi">' + IWI3.plus + '</span><div class="m"><b>Add exercise</b><span>Pair it with one that is not in ' + (c.day ? "this plan" : "today's workout") + "</span></div>" + IWI3.chev + "</button>"
    + '<div class="ss-hd">' + (c.day ? "In this plan" : "In today's workout") + "</div>"
    + items.map((it, j) => j === c.i ? "" : '<button class="opt" data-a="ssWith" data-j="' + j + '"><div class="thumb" style="width:44px;height:44px">' + thumbFor(it.ex) + '</div><div class="m"><b>' + esc((getEx(it.ex) || {}).n) + "</b></div></button>").join("")
    + (items[c.i].ss ? '<button class="opt red" data-a="ssWith" data-j="-1"><span class="oi">' + I.remove + '</span><div class="m"><b>Remove from superset</b></div></button>' : ""), { name: "sspick" });
};
ACT.ssAddEx = () => { if (!PENDING) return; haptic(); openSheet("Add to Superset", "", pickerHtml("ssPicked"), { tall: true, ios: true, name: "ssadd" }); };
ACT.ssPicked = el => { if (!PENDING) return; PENDING.kind = "ssadd"; PENDING.ex = el.dataset.ex; applyOrAsk(); };
{ const _ae = applyEditTo; applyEditTo = function (items, P) {
  if (P && P.kind === "ssadd") { const a = items[P.i]; if (!a || !P.ex) return items;
    const old = a.ss; if (old) items.forEach(x => { if (x.ss === old) x.ss = null; });
    const used = new Set(items.map(x => x.ss).filter(Boolean)), L = "ABCDEFGH".split("").find(c => !used.has(c)) || "A";
    const nw = { ex: P.ex, sets: a.sets || a.n || 3, ss: L }; if (a.n != null) nw.n = a.n; a.ss = L; items.splice(P.i + 1, 0, nw); return items; }
  return _ae.apply(this, arguments); }; }

// ----- Strength: show or hide it, and a graph drawn like the Scale weight card -----
const IWSTK = "nitfit:strOpen";
const iwStrOpen = () => { try { return localStorage.getItem(IWSTK) === "1"; } catch (_) { return false; } };
function iwStrength(s, it, ex) {
  let H = histFor(it.ex, s.id), demo = false; const bw = ex.eq === "bw", C = IWC[iwKind(s, s.items.indexOf(it))];
  const from = new Date(); from.setDate(from.getDate() - 92); const f = iwISO(from), recent = H.filter(x => x.d >= f);
  H = recent.length >= 2 ? recent : H.slice(-12);
  if (H.length < 2) { H = iwSample(s, it, ex); demo = true; }
  const best = x => x.sets.reduce((a, b) => (bw ? b.reps > a.reps : ((b.kg || 0) > (a.kg || 0) || ((b.kg || 0) === (a.kg || 0) && b.reps > a.reps))) ? b : a);
  const B = H.map(best), V = B.map(b => bw ? b.reps : b.kg), U = bw ? "reps" : "kg";
  const DT = H.map(x => iwDT(x.d).toLocaleDateString("en-US", { month: "short", day: "numeric" }));
  let e = V[0]; const AV = V.map(v => (e = e + (v - e) * .35));
  const mean = V.reduce((a, b) => a + b) / V.length, pr = Math.max(...V), pk = V.lastIndexOf(pr), fm = v => bw ? String(Math.round(v)) : fmtKg(Math.round(v * 10) / 10);
  IWSTR = { V, AV, DT, B, U, bw, f: fm, pr, mean, C };
  const n = V.length, last = n - 1, open = iwStrOpen();
  return '<div class="iw-card iw-str' + (open ? "" : " cl") + '" style="--sc:' + C[0] + '"><div class="st-hd"><div class="st-ht"><span class="ct">Strength' + (demo ? '<em class="iw-demo">Sample</em>' : "") + '</span><span class="cs">' + (bw ? "Most reps each workout" : "Heaviest set each workout") + ", last 3 months</span></div>"
    + '<button class="st-tg" data-a="iwStrTg" aria-expanded="' + open + '" aria-label="Show or hide the graph"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 9.5l5.5 5.5 5.5-5.5"/></svg></button></div>'
    + '<div class="st-bd"><div class="st-in"><div class="sc3"><div><span><i></i><em id="s3l">Last time</em></span><b class="pk" id="s3a">' + fm(V[last]) + "<small>" + U + '</small></b></div>'
    + '<div><span><i class="g"></i>Average</span><b id="s3b">' + fm(mean) + "<small>" + U + "</small></b></div>"
    + '<div><span><i class="y"></i>PR</span><b id="s3c">' + fm(pr) + "<small>" + U + "</small></b></div></div>"
    + '<div class="sch" id="sch">' + iwChart(V, DT, AV, C, pk) + "</div></div></div></div>";
}
ACT.iwStrTg = el => {
  const c = el.closest(".iw-str"); if (!c) return; const open = c.classList.contains("cl"); c.classList.toggle("cl", !open);
  el.setAttribute("aria-expanded", String(open)); try { localStorage.setItem(IWSTK, open ? "1" : "0"); } catch (_) {} haptic();
  if (open) setTimeout(() => { const pg = $("#page"), r = c.getBoundingClientRect(), over = r.bottom - (innerHeight - 120); if (pg && over > 0) pg.scrollBy({ top: over, behavior: "smooth" }); }, 380);
};
// a smooth line that never swings past the real numbers
function iwMono(P) {
  const n = P.length; if (n < 2) return "M" + P[0][0].toFixed(1) + " " + P[0][1].toFixed(1);
  const dx = [], m = [], t = [];
  for (let k = 0; k < n - 1; k++) { dx[k] = P[k + 1][0] - P[k][0] || 1e-6; m[k] = (P[k + 1][1] - P[k][1]) / dx[k]; }
  t[0] = m[0]; t[n - 1] = m[n - 2];
  for (let k = 1; k < n - 1; k++) t[k] = m[k - 1] * m[k] <= 0 ? 0 : 3 * (dx[k - 1] + dx[k]) / ((2 * dx[k] + dx[k - 1]) / m[k - 1] + (dx[k] + 2 * dx[k - 1]) / m[k]);
  let d = "M" + P[0][0].toFixed(1) + " " + P[0][1].toFixed(1);
  for (let k = 0; k < n - 1; k++) { const h = dx[k] / 3; d += " C" + (P[k][0] + h).toFixed(1) + " " + (P[k][1] + t[k] * h).toFixed(1) + " " + (P[k + 1][0] - h).toFixed(1) + " " + (P[k + 1][1] - t[k + 1] * h).toFixed(1) + " " + P[k + 1][0].toFixed(1) + " " + P[k + 1][1].toFixed(1); }
  return d;
}
function iwChart(V, DT, AV, C, pk) {
  C = C || IWC.chest; const { W, T, Bm, Lx, Rx } = IWCH, n = V.length, all = V.concat(AV || []), lo = Math.min(...all), hi = Math.max(...all), pad = Math.max(1, (hi - lo) * .18), mn = lo - pad, mx = hi + pad;
  const X = k => Lx + k * (Rx - Lx) / Math.max(1, n - 1), Y = v => T + (1 - (v - mn) / (mx - mn)) * (Bm - T);
  const d = iwMono(V.map((v, k) => [X(k), Y(v)])), da = AV ? iwMono(AV.map((v, k) => [X(k), Y(v)])) : "";
  const lab = []; const add = (k, anc) => { if (k < 0 || k >= n) return; if (lab.some(l => DT[l.k] === DT[k] || Math.abs(X(l.k) - X(k)) < 70)) return; lab.push({ k, anc }); };
  add(0, "start"); add(n - 1, "end"); if (n >= 5) add(Math.round((n - 1) / 2), "middle");
  const ty = Bm + 11, tx = l => l.anc === "start" ? Lx - 1 : l.anc === "end" ? Rx + 1 : X(l.k);
  // the timeline under the graph: a tall tick at each date, small dots in between, like Scale weight
  let tl = lab.map(l => '<line x1="' + X(l.k).toFixed(1) + '" x2="' + X(l.k).toFixed(1) + '" y1="' + (ty - 5) + '" y2="' + (ty + 5) + '" stroke="rgba(235,235,245,.6)" stroke-width="1.6" stroke-linecap="round"/>').join("");
  const step = (Rx - Lx) / Math.max(8, Math.round((Rx - Lx) / 12));
  for (let x = Lx; x <= Rx + .5; x += step) if (!lab.some(l => Math.abs(X(l.k) - x) < 5)) tl += '<circle cx="' + x.toFixed(1) + '" cy="' + ty + '" r="1.15" fill="rgba(235,235,245,.38)"/>';
  const px = pk >= 0 ? X(pk) : -99, py = pk >= 0 ? Y(V[pk]) : -99, pa = px > Rx - 14 ? "end" : px < Lx + 14 ? "start" : "middle";
  return '<svg viewBox="0 0 ' + W + " " + (Bm + 36) + '" width="100%" style="display:block;margin-top:6px;overflow:visible">'
    + '<defs><linearGradient id="sfv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C[1] + '" stop-opacity=".36"/><stop offset=".75" stop-color="' + C[1] + '" stop-opacity=".08"/><stop offset="1" stop-color="' + C[1] + '" stop-opacity="0"/></linearGradient></defs>'
    + '<path d="' + d + " L" + X(n - 1).toFixed(1) + " " + Bm + " L" + Lx + " " + Bm + ' Z" fill="url(#sfv)"/>'
    + (da ? '<path d="' + da + '" fill="none" stroke="rgba(235,235,245,.42)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' : "")
    + '<path d="' + d + '" fill="none" stroke="' + C[0] + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
    + (da ? '<circle cx="' + X(n - 1).toFixed(1) + '" cy="' + Y(AV[n - 1]).toFixed(1) + '" r="3.6" fill="#8E8E93" stroke="#1C1C1E" stroke-width="2"/>' : "")
    + '<circle class="sdot" cx="' + X(n - 1).toFixed(1) + '" cy="' + Y(V[n - 1]).toFixed(1) + '" r="4.5" fill="' + C[0] + '" stroke="#1C1C1E" stroke-width="2.5"/>'
    + (pk >= 0 && pk !== n - 1 ? '<g class="sprg"><circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="4" fill="#FFD60A" stroke="#1C1C1E" stroke-width="2"/><text x="' + px.toFixed(1) + '" y="' + (py - 9).toFixed(1) + '" text-anchor="' + pa + '" class="sprt">PR</text></g>' : "")
    + '<g class="scrub" style="opacity:0"><line class="sl" x1="0" x2="0" y1="' + (T - 10) + '" y2="' + Bm + '" stroke="rgba(235,235,245,.45)" stroke-width="1"/>'
    + '<circle class="sp" r="5" fill="' + C[0] + '" stroke="#1C1C1E" stroke-width="2.5"/></g>'
    + tl + lab.map(l => '<text x="' + tx(l).toFixed(1) + '" y="' + (ty + 21) + '" class="sct" text-anchor="' + l.anc + '">' + DT[l.k] + "</text>").join("")
    + "</svg>";
}

// =====================================================================================
// 15.14 (Nit, 18 Dec 17:03): bare Apple-style figures with no box, a real barbell with round plates
// in perspective, and a new History page built like the Exercises page
// =====================================================================================
// the warm-up row on the day page and in the exercise list shows the day's first warm-up move
const iwWarmHd = kind => iwFigOf((IWPH.w.list[kind] || IWPH.w.list.legs)[0][0]);
{ const _vp14 = vPreview; vPreview = function (dk) { const k = iwKindDk(dk) || "chest"; return _vp14.apply(this, arguments).replace('<span class="dv-ic">' + IWI.fire + "</span>", '<span class="dv-ic">' + iwWarmHd(k) + "</span>"); }; }
{ const _il3 = ACT.iwList; ACT.iwList = function () { const r = _il3.apply(this, arguments); const s = activeSession(), rows = $$("#sheet .iw-lr"); if (s && rows[0]) { const t = rows[0].querySelector(".iw-lt.w"); if (t) { t.innerHTML = iwWarmHd(iwKind(s, 0)); t.style.color = IWC[iwKind(s, 0)][0]; } }
  const lt = rows.length > 1 && s ? rows[rows.length - 1].querySelector(".iw-lt.w") : null; if (lt) lt.style.color = IWC[iwKind(s, s.items.length - 1)][0];
  return r; }; }
const IWPL3 = { 25: ["#D2302C", 50, 13], 20: ["#2161C9", 50, 11.5], 15: ["#E8BC22", 45, 10], 10: ["#2D924E", 39, 9], 5: ["#E9E9EC", 29, 7.5], 2.5: ["#C8362F", 23, 6.5], 1.25: ["#C9CAD0", 19, 5.5] };
function iwBar3d(P) {
  const k = .34, cy = 74, X0 = 10, X1 = 330, T = [25, 20, 15, 10, 5, 2.5, 1.25];
  const sc = x => .74 + .26 * (x - X0) / (X1 - X0);           // far end (left) is smaller
  const sh = (hex, f) => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255], t = f < 0 ? 0 : 255, a = Math.abs(f); return "#" + c.map(v => Math.round(v + (t - v) * a).toString(16).padStart(2, "0")).join(""); };
  const f = v => v.toFixed(1);
  let defs = '<linearGradient id="bkc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3E4046"/><stop offset=".2" stop-color="#F4F5F7"/><stop offset=".38" stop-color="#C2C5CB"/><stop offset=".66" stop-color="#6B6E75"/><stop offset="1" stop-color="#202125"/></linearGradient>'
    + '<radialGradient id="bkf" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".45" stop-color="#C9CCD2"/><stop offset="1" stop-color="#5C5F66"/></radialGradient>'
    + '<pattern id="bkk" width="2.2" height="2.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1" height="2.2" fill="#000" opacity=".4"/></pattern>'
    + '<filter id="bks" x="-20%" y="-300%" width="140%" height="700%"><feGaussianBlur stdDeviation="5"/></filter>'
    + '<radialGradient id="bkr" cx=".5" cy=".5" r=".5"><stop offset=".72" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>'
    + '<linearGradient id="bkl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>';
  T.forEach(p => { const c = IWPL3[p][0], id = "be" + String(p).replace(".", "_");
    defs += '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sh(c, -.55) + '"/><stop offset=".14" stop-color="' + sh(c, .18) + '"/><stop offset=".3" stop-color="' + c + '"/><stop offset=".8" stop-color="' + sh(c, -.25) + '"/><stop offset="1" stop-color="' + sh(c, -.7) + '"/></linearGradient>'; });
  // a cylinder along the bar from x0 to x1 (x1 is the face we see), radius r
  const cyl = (x0, x1, r, fill, stroke) => { const r0 = r * sc(x0), r1 = r * sc(x1), a0 = r0 * k;
    return '<path d="M' + f(x0) + " " + f(cy - r0) + "L" + f(x1) + " " + f(cy - r1) + "L" + f(x1) + " " + f(cy + r1) + "L" + f(x0) + " " + f(cy + r0) + "A" + f(a0) + " " + f(r0) + " 0 0 1 " + f(x0) + " " + f(cy - r0) + 'Z" fill="' + fill + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width=".6"' : "") + "/>"; };
  const ell = (x, r, fill, extra) => { const R = r * sc(x); return '<ellipse cx="' + f(x) + '" cy="' + cy + '" rx="' + f(R * k) + '" ry="' + f(R) + '" fill="' + fill + '"' + (extra || "") + "/>"; };
  // one plate: its rim edge, then the face we see: a rubber face with a raised lip, a groove and a steel hub
  const plate = (x0, x1, p) => { const [c, r] = IWPL3[p], id = "be" + String(p).replace(".", "_"), steel = p === 1.25;
    let s = cyl(x0, x1, r, "url(#" + id + ")", "rgba(0,0,0,.55)");
    s += ell(x1, r, sh(c, steel ? -.05 : -.08)) + ell(x1, r, "url(#bkr)");
    s += ell(x1, r * .93, "none", ' stroke="' + sh(c, .22) + '" stroke-width="1" stroke-opacity=".7"');
    s += ell(x1, r * .8, sh(c, -.2), ' stroke="' + sh(c, -.5) + '" stroke-width=".6"');
    s += ell(x1, r * .8, "url(#bkl)");
    if (r > 30) s += ell(x1, r * .34, "url(#bkf)", ' stroke="rgba(0,0,0,.45)" stroke-width=".6"');
    else s += ell(x1, r * .45, "url(#bkf)", ' stroke="rgba(0,0,0,.45)" stroke-width=".6"');
    s += ell(x1, 7.2, "#1a1b1e");
    return s; };
  // layout along the bar
  const gL = 118, gR = 222, sleeveIn = 18;                         // the grip between the collars
  const tot = P.reduce((a, p) => a + IWPL3[p][2] + .8, 0), room = 96, q = tot > room ? room / tot : 1;
  let g = '<ellipse cx="170" cy="' + (cy + 58) + '" rx="150" ry="6" fill="#000" opacity=".75" filter="url(#bks)"/>';
  // left side, far away: sleeve end, plates (outer first), sleeve stub, collar
  let xl = gL - 10 - sleeveIn; const Lp = []; P.forEach(p => { const w = IWPL3[p][2] * q; Lp.push([xl - w, xl, p]); xl -= w + .8; });
  g += cyl(X0, gL - 10, 7.2, "url(#bkc)") ;
  Lp.slice().reverse().forEach(([a, b, p]) => { g += plate(a, b, p); });
  g += cyl(gL - 10 - sleeveIn + .5, gL - 10, 7.2, "url(#bkc)") + cyl(gL - 10, gL, 13, "url(#bkc)") + ell(gL, 13, "url(#bkf)");
  // the grip, knurled in two bands
  g += cyl(gL, gR, 4.3, "url(#bkc)");
  [[gL + 8, gL + 40], [gR - 40, gR - 8]].forEach(([a, b]) => { g += '<rect x="' + a + '" y="' + f(cy - 4.3 * sc(b)) + '" width="' + (b - a) + '" height="' + f(8.6 * sc(b)) + '" fill="url(#bkk)"/>'; });
  // right side, near: collar, sleeve, plates (inner first), sleeve end with its cap
  g += cyl(gR, gR + 10, 13, "url(#bkc)") + ell(gR + 10, 13, "url(#bkf)");
  let xr = gR + 10 + sleeveIn; const Rp = []; P.forEach(p => { const w = IWPL3[p][2] * q; Rp.push([xr, xr + w, p]); xr += w + .8; });
  g += cyl(gR + 10, xr, 7.2, "url(#bkc)");
  Rp.forEach(([a, b, p]) => { g += plate(a, b, p); });
  if (P.length) g += cyl(xr, xr + 6, 10, "url(#bkc)") + ell(xr + 6, 10, "url(#bkf)");   // the clip
  g += cyl(P.length ? xr + 6 : xr, X1, 7.2, "url(#bkc)") + ell(X1, 7.2, "url(#bkf)", ' stroke="rgba(0,0,0,.4)" stroke-width=".5"') + ell(X1, 3.4, "#7d8087");
  // weight labels under the near plates
  const lab = "";
  return '<svg viewBox="0 0 340 152" class="pl-svg"><defs>' + defs + "</defs>" + g + lab + "</svg>";
}
function iwPlateSvg(P) { return '<div class="pl-stage">' + iwBar3d(P) + "</div>"; }
{ const _pl14 = ACT.iwPlates; ACT.iwPlates = function () { const r = _pl14.apply(this, arguments);
  // the plate list: a small round plate in its colour beside each weight
  $$("#sheet .pl-r i").forEach(i => { const m = (i.parentNode.querySelector("b") || {}).textContent || "", p = parseFloat(m); if (IWPL3[p]) { const c = IWPL3[p][0]; i.className = "pl-disc"; i.removeAttribute("style"); i.style.setProperty("--pc", c); } });
  return r; }; }

// ----- History: built like the Exercises page. D W M 6M Y, a big glowing graph, an Average that
// glows in, and the workouts below. Day colour from a workout, teal from the Exercises page. -----
const iwHxKey = (exId, k) => "n4h_" + exId + "__" + (k || "t");
function iwN4Build(key) {
  const m = key.match(/^n4h_(.+)__(\w+)$/); if (!m) return; const exId = m[1], k = m[2] === "t" ? null : m[2];
  const ex = getEx(exId) || { n: exId }, bw = ex.eq === "bw", unit = bw ? "reps" : "kg", C = k ? IWC[k] : IWTEAL, { H, demo } = iwHistAll(exId), T = iwISO(new Date());
  const hist = H.map(x => ({ d: x.d, sets: x.sets.map(z => ({ kg: z.kg || 0, r: z.reps || 0 })) })).filter(x => x.d <= T && x.sets.length);
  const page = N4P.n4ex.h.replace('class="n4-pg n4-glow n4-k-ex"', 'class="n4-pg n4-glow n4-hxp" style="--c:' + C[0] + ";--c2:" + C[1] + ";--trk:color-mix(in oklab," + C[0] + ' 22%,#1C1C1E)"').replace(/<h1>[^<]*<\/h1>/, "<h1>" + esc(ex.n) + "</h1>");
  if (!hist.length) { N4P[key] = { h: page, c: N4P.n4ex.c, i: { unit, ranges: { D: { kind: "bars", label: "Heaviest", value: "0", bars: [0], max: 10, ticks: [0, 5, 10], bw: .6, empty: "No workouts yet" } }, avgRanges: [], below: {}, def: "D", rk: ["D", "W", "M", "6M", "Y"] } };
    ["W", "M", "6M", "Y"].forEach(r => N4P[key].i.ranges[r] = N4P[key].i.ranges.D); return; }
  const top = x => bw ? Math.max(...x.sets.map(z => z.r)) : Math.max(...x.sets.map(z => z.kg));
  const best = x => x.sets.reduce((b, z) => (bw ? z.r > b.r : z.kg > b.kg || (z.kg === b.kg && z.r > b.r)) ? z : b);
  const step = bw ? 1 : iwStepOf(ex, top(hist[hist.length - 1])) || 2.5;
  const by = {}; hist.forEach(x => { by[x.d] = x; });
  const fmtD = d => { const t = iwDT(d); return N4WD[t.getDay()].slice(0, 3) + " " + t.getDate() + " " + N4MON[t.getMonth()].slice(0, 3) + (t.getFullYear() !== new Date().getFullYear() ? " " + t.getFullYear() : ""); };
  const setTxt = z => bw ? z.r + " reps" : n4fmt(z.kg) + " kg × " + z.r;
  let run = -1; const isPB = {}; hist.forEach(x => { const t = top(x); if (t > run && run >= 0) isPB[x.d] = 1; run = Math.max(run, t); });
  const rows = list => list.slice().reverse().slice(0, 14).map(x => { const b = best(x), vol = x.sets.reduce((a, z) => a + z.kg * z.r, 0);
    return '<div class="n4-li hx2-r"><div class="n4-m"><b>' + fmtD(x.d) + (isPB[x.d] ? '<em class="hx2-pb">New best</em>' : "") + "</b><span>" + x.sets.length + (x.sets.length === 1 ? " set" : " sets") + (bw ? "" : " · " + n4fmt(vol) + " kg lifted") + "</span></div><em>" + setTxt(b) + "</em></div>"; }).join("");
  const below = list => (list.length ? '<h2 class="n4-sh">Workouts' + (list.length > 14 ? '<span class="hx2-n">' + list.length + "</span>" : "") + '</h2><div class="n4-list">' + rows(list) + "</div>" : '<h2 class="n4-sh">Workouts</h2><p class="n4-xno">No workouts in this time.</p>')
    + (demo ? '<p class="hx2-cap">Sample workouts, so you can see how History looks. Yours replace them after you log this exercise twice.</p>' : "") + '<div style="height:calc(var(--sab) + 30px)"></div>';
  const nice = (lo, hi) => { const pad = Math.max(step, (hi - lo) * .25); let a = Math.floor((lo - pad) / step) * step, b = Math.ceil((hi + pad) / step) * step; if (a < 0) a = 0; if (b - a < 2 * step) b = a + 2 * step; if (((b - a) / step) % 2) b += step; return [a, b]; };
  const slot = (days, tips, xl, vl, bwid) => {
    const bars = days.map(g => { let v = 0; g.forEach(d => { if (by[d]) v = Math.max(v, top(by[d])); }); return v; });
    const got = bars.filter(v => v), [lo, hi] = got.length ? nice(Math.min(...got), Math.max(...got)) : [0, 10], first = bars.findIndex(v => v);
    const avg = got.length ? got.reduce((a, b) => a + b) / got.length : 0;
    const list = hist.filter(x => x.d >= days[0][0] && x.d <= days[days.length - 1][days[days.length - 1].length - 1]);
    return { kind: "bars", label: "Heaviest", value: got.length ? n4fmt(Math.max(...got)) : "0", bars, min: lo, max: hi, ticks: [lo, (lo + hi) / 2, hi], bw: bwid, xl, vl, tips,
      avg: got.length > 1 ? { v: avg, label: "Average", text: n4fmt(Math.round(avg * 10) / 10) + " " + unit, from: Math.max(0, first) } : undefined, empty: got.length ? undefined : "No workouts in this time", _list: list };
  };
  const day = d => [d], wk0 = n4mon0(T), R = {};
  const last = hist[hist.length - 1], ls = last.sets, mr = Math.max(...ls.map(z => z.r)), mx = mr <= 8 ? 8 : mr <= 12 ? 12 : mr <= 16 ? 16 : 24;
  R.D = { kind: "bars", label: last.d === T ? "Today" : "Last workout, " + fmtD(last.d), value: bw ? String(mr) : n4fmt(top(last)), bars: ls.map(z => z.r), max: mx, ticks: [0, mx / 2, mx], bw: .5, pu: "reps",
    tips: ls.map((z, i) => "Set " + (i + 1) + (bw ? "" : ", " + n4fmt(z.kg) + " kg")), xl: ls.map((z, i) => ({ x: i / ls.length, t: "Set " + (i + 1) })), vl: ls.map((z, i) => i / ls.length).concat([1]), _list: [last] };
  const wd = [...Array(7)].map((_, i) => n4add(wk0, i)), wdn = wd.map(d => N4WD[n4dt(d).getDay()].slice(0, 3));
  R.W = slot(wd.map(day), wd.map(fmtD), wd.map((d, i) => ({ x: i / 7, t: wdn[i], on: d === T })), [...Array(8)].map((_, i) => i / 7), .62);
  const md = [...Array(30)].map((_, i) => n4add(T, i - 29)), mon = md.map((d, i) => n4dt(d).getDay() === n4wsd() ? i : -1).filter(i => i >= 0);
  R.M = slot(md.map(day), md.map(fmtD), mon.map(i => ({ x: i / 30, t: String(n4dt(md[i]).getDate()) })), mon.map(i => i / 30).concat([1]), .66);
  const weeks = (n, end) => [...Array(n)].map((_, i) => [...Array(7)].map((_, j) => n4add(end, (i - n + 1) * 7 + j)));
  const w6 = weeks(26, wk0), f6 = w6.map((w, i) => i === 0 || n4dt(w[0]).getMonth() !== n4dt(w6[i - 1][0]).getMonth() ? i : -1).filter(i => i >= 0);
  R["6M"] = slot(w6, w6.map(w => "Week of " + fmtD(w[0]).slice(4)), f6.map(i => ({ x: i / 26, t: N4MON[n4dt(w6[i][6]).getMonth()][0] })), f6.map(i => i / 26).concat([1]), .62);
  // Y: one bar a month, the heaviest that month
  const y0 = iwDT(T); const months = [...Array(12)].map((_, i) => { const a = new Date(y0.getFullYear(), y0.getMonth() - 11 + i, 1), b = new Date(a.getFullYear(), a.getMonth() + 1, 0); const out = []; for (let d = new Date(a); d <= b; d.setDate(d.getDate() + 1)) out.push(n4iso(d)); return out; });
  R.Y = slot(months, months.map(g => N4MON[n4dt(g[0]).getMonth()] + " " + n4dt(g[0]).getFullYear()), months.map((g, i) => ({ x: i / 12, t: N4MON[n4dt(g[0]).getMonth()][0] })), [...Array(13)].map((_, i) => i / 12), .6);
  const bl = {}; ["D", "W", "M", "6M", "Y"].forEach(r => { bl[r] = below(R[r]._list); delete R[r]._list; });
  N4P[key] = { h: page, c: N4P.n4ex.c, i: { unit, ranges: R, avgRanges: ["W", "M", "6M", "Y"], below: bl, def: "M", rk: ["D", "W", "M", "6M", "Y"] } };
}
{ const _vp4 = vPage4; vPage4 = function (k) { if (typeof k === "string" && k.startsWith("n4h_")) iwN4Build(k); return _vp4.apply(this, arguments); }; }
ACT.iwHist = el => { const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i]; closeSheet(); haptic(); openPage({ kind: iwHxKey(it.ex, iwKind(s, i)) }); };
ACT.n4exd = el => { const nm = el.dataset.x, e = allExercises().find(x => x.n === nm) || EXERCISES.find(x => x.n.toLowerCase() === String(nm).toLowerCase()); if (!e) return; haptic(); openPage({ kind: iwHxKey(e.id, null) }); };

// =====================================================================================
// 15.15 (Nit, 19 Dec 06:43 and 06:48): Strength opens and closes smoothly, every graph curves like
// Scale weight with an Average button, the delete card is glass, drop sets line up, new ticks,
// a clean History, a visual Last Time, no Goal, no rest timer, Apple Notes, a calmer number pad,
// cleaner Records and Plates, and Plates on every lift you load with plates.
// =====================================================================================
const IWEZ = t => 1 - Math.pow(1 - t, 4);
const iwE1v = z => iwE1(z.kg || 0, z.reps || 0);
const iwHalf = v => fmtKg(Math.round(v * 2) / 2);

// ----- the rest timer is gone everywhere -----
function startRest() { REST = null; try { localStorage.removeItem("nitfit:rest"); } catch (_) {} }
try { localStorage.removeItem("nitfit:rest"); } catch (_) {}
try { if (REST) stopRest(); } catch (_) {}
{ const j = IWSET.findIndex(r => r[0] === "restOn"); if (j >= 0) IWSET.splice(j, 1); }
ACT.iwSettings = () => {
  const s = activeSession();
  const h = '<div class="iw-mg">' + IWSET.map(r => { const on = setOn(r[0], r[3]); return '<button class="iw-mr sw8" data-a="iwSetTog" data-k="' + r[0] + '" data-def="' + (r[3] ? 1 : 0) + '"><span class="m"><b>' + r[1] + "</b><span>" + r[2] + '</span></span><i class="tg8' + (on ? " on" : "") + '"><i></i></i></button>'; }).join("") + "</div>";
  openSheet("Settings", "", '<div class="iw-sheet iw8" style="' + (s ? iwVars(s) : "") + '">' + h + "</div>", { ios: true, name: "iwset" });
};

// ----- chips: no Goal, no Notes (Notes live on the number pad), no Rest; Plates on every plate lift -----
const IWPLMACH = /leg_press|hack|pendulum|calf/;
const iwPlateOK = ex => ["bb", "smith", "plate"].includes(ex.eq) || (ex.eq === "machine" && IWPLMACH.test(ex.id || ""));
function iwChipsMore(s, i, it) {
  const d = ' data-i="' + i + '"', ex = getEx(it.ex) || {};
  return '<button data-a="iwHist"' + d + ">" + IWI2.hist + "History</button>"
    + '<button data-a="iwLast"' + d + ">" + IWI3.last + "Last Time</button>"
    + (iwPlateOK(ex) ? '<button data-a="iwPlates"' + d + ">" + IWI3.plates + "Plates</button>" : "")
    + '<button data-a="swapEx"' + d + ">" + IWI.swap + "Swap</button>"
    + '<button data-a="iwRec"' + d + ">" + IWI2.rec + "Records</button>";
}

// ----- ticks: a bold, rounded Apple check that draws itself in -----
IWI.check = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M6.2 12.7l3.9 3.8 7.7-8.4"/></svg>';

// ----- delete a set: a glass card with no header; tap anywhere else and it slides away -----
{ const _os15 = openSheet; openSheet = function (title, sub, html, opts) {
  const nm = (opts && opts.name) || title, r = _os15.apply(this, arguments), sh = $("#sheet");
  if (nm === "iwdel") sh.classList.add("pz", "pzd"); else sh.classList.remove("pzd");
  sh.classList.toggle("ntn", nm === "note");
  return r; }; }

// ----- Strength: smooth show and hide, a curvy graph like Scale weight, an Average button -----
let IWSTRAV = false;
function iwStrength(s, it, ex) {
  let H = histFor(it.ex, s.id), demo = false; const bw = ex.eq === "bw", C = IWC[iwKind(s, s.items.indexOf(it))];
  const from = new Date(); from.setDate(from.getDate() - 92); const f = iwISO(from), recent = H.filter(x => x.d >= f);
  H = recent.length >= 2 ? recent : H.slice(-12);
  if (H.length < 2) { H = iwSample(s, it, ex); demo = true; }
  const best = x => x.sets.reduce((a, b) => (bw ? b.reps > a.reps : iwE1v(b) > iwE1v(a)) ? b : a);
  const B = H.map(best), V = B.map(b => bw ? b.reps : Math.round(iwE1v(b) * 10) / 10), U = bw ? "reps" : "kg";
  const DT = H.map(x => iwDT(x.d).toLocaleDateString("en-US", { month: "short", day: "numeric" }));
  const AV = V.map((v, k) => { const w = V.slice(Math.max(0, k - 3), k + 1); return w.reduce((a, b) => a + b) / w.length; });
  const mean = V.reduce((a, b) => a + b) / V.length, pr = Math.max(...V), fm = v => bw ? String(Math.round(v)) : iwHalf(v);
  IWSTR = { V, AV, DT, B, U, bw, f: fm, pr, mean, C };
  const n = V.length, last = n - 1, open = iwStrOpen();
  return '<div class="iw-card iw-str s15' + (open ? "" : " cl") + (IWSTRAV ? " av" : "") + '" style="--sc:' + C[0] + '"><div class="st-hd"><div class="st-ht"><span class="ct">Strength' + (demo ? '<em class="iw-demo">Sample</em>' : "") + '</span><span class="cs">' + (bw ? "Most reps each workout" : "Estimated max each workout") + ", last 3 months</span></div>"
    + '<button class="st-tg" data-a="iwStrTg" aria-expanded="' + open + '" aria-label="Show or hide the graph"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 9.5l5.5 5.5 5.5-5.5"/></svg></button></div>'
    + '<div class="st-bd"><div class="st-in"><div class="sc3"><div><span><i></i><em id="s3l">Last time</em></span><b class="pk" id="s3a">' + fm(V[last]) + "<small>" + U + '</small></b></div>'
    + '<div><span><i class="g"></i>Average</span><b id="s3b">' + fm(mean) + "<small>" + U + "</small></b></div>"
    + '<div><span><i class="y"></i>Best</span><b id="s3c">' + fm(pr) + "<small>" + U + "</small></b></div></div>"
    + '<div class="sch" id="sch">' + iwChart(V, DT, AV, C) + '</div><button class="st-av" data-a="iwStrAv">Average</button></div></div></div>';
}
function iwChart(V, DT, AV, C) {
  C = C || IWC.chest; const { W, T, Bm, Lx, Rx } = IWCH, n = V.length, all = V.concat(AV || []), lo = Math.min(...all), hi = Math.max(...all), pad = Math.max(1, (hi - lo) * .18), mn = lo - pad, mx = hi + pad;
  const X = k => Lx + k * (Rx - Lx) / Math.max(1, n - 1), Y = v => T + (1 - (v - mn) / (mx - mn)) * (Bm - T);
  const d = n4smooth(V.map((v, k) => [X(k), Y(v)])), da = n4smooth(AV.map((v, k) => [X(k), Y(v)]));
  const lab = []; const add = (k, anc) => { if (k < 0 || k >= n) return; if (lab.some(l => DT[l.k] === DT[k] || Math.abs(X(l.k) - X(k)) < 70)) return; lab.push({ k, anc }); };
  add(0, "start"); add(n - 1, "end"); if (n >= 5) add(Math.round((n - 1) / 2), "middle");
  const ty = Bm + 11, tx = l => l.anc === "start" ? Lx - 1 : l.anc === "end" ? Rx + 1 : X(l.k);
  let tl = lab.map(l => '<line x1="' + X(l.k).toFixed(1) + '" x2="' + X(l.k).toFixed(1) + '" y1="' + (ty - 5) + '" y2="' + (ty + 5) + '" stroke="rgba(235,235,245,.6)" stroke-width="1.6" stroke-linecap="round"/>').join("");
  const step = (Rx - Lx) / Math.max(8, Math.round((Rx - Lx) / 12));
  for (let x = Lx; x <= Rx + .5; x += step) if (!lab.some(l => Math.abs(X(l.k) - x) < 5)) tl += '<circle cx="' + x.toFixed(1) + '" cy="' + ty + '" r="1.15" fill="rgba(235,235,245,.38)"/>';
  const id = "sfv" + (++IWFIGN);
  return '<svg viewBox="0 0 ' + W + " " + (Bm + 36) + '" width="100%" style="display:block;margin-top:6px;overflow:visible">'
    + '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C[1] + '" stop-opacity=".34"/><stop offset=".75" stop-color="' + C[1] + '" stop-opacity=".07"/><stop offset="1" stop-color="' + C[1] + '" stop-opacity="0"/></linearGradient></defs>'
    + '<path class="sar" d="' + d + " L" + X(n - 1).toFixed(1) + " " + Bm + " L" + Lx + " " + Bm + ' Z" fill="url(#' + id + ')"/>'
    + '<path class="sln" d="' + d + '" fill="none" stroke="' + C[0] + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
    + '<g class="sav"><path pathLength="1" d="' + da + '" fill="none" stroke="rgba(235,235,245,.66)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="' + X(n - 1).toFixed(1) + '" cy="' + Y(AV[n - 1]).toFixed(1) + '" r="3.6" fill="#8E8E93" stroke="#1C1C1E" stroke-width="2"/></g>'
    + '<circle class="sdot" cx="' + X(n - 1).toFixed(1) + '" cy="' + Y(V[n - 1]).toFixed(1) + '" r="4.5" fill="' + C[0] + '" stroke="#1C1C1E" stroke-width="2.5"/>'
    + '<g class="scrub" style="opacity:0"><line class="sl" x1="0" x2="0" y1="' + (T - 10) + '" y2="' + Bm + '" stroke="rgba(235,235,245,.45)" stroke-width="1"/>'
    + '<circle class="sp" r="5" fill="' + C[0] + '" stroke="#1C1C1E" stroke-width="2.5"/></g>'
    + tl + lab.map(l => '<text x="' + tx(l).toFixed(1) + '" y="' + (ty + 21) + '" class="sct" text-anchor="' + l.anc + '">' + DT[l.k] + "</text>").join("")
    + "</svg>";
}
// sliding along the graph shows that workout's real best set
function iwScrubBind() {
  const box = document.getElementById("sch"); if (!box || box._sb || !IWSTR) return; box._sb = 1;
  const S2 = IWSTR, n = S2.V.length, svg = box.querySelector("svg"), g = svg.querySelector(".scrub"), dot = svg.querySelector(".sdot");
  const { W, T, Bm, Lx, Rx } = IWCH, all = S2.V.concat(S2.AV), lo = Math.min(...all), hi = Math.max(...all), pad = Math.max(1, (hi - lo) * .18), mn = lo - pad, mx = hi + pad;
  const X = k => Lx + k * (Rx - Lx) / Math.max(1, n - 1), Y = v => T + (1 - (v - mn) / (mx - mn)) * (Bm - T);
  const l = $("#s3l"), a = $("#s3a"), u = "<small>" + S2.U + "</small>";
  let on = false, lastK = -1;
  const show = e => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, k = Math.max(0, Math.min(n - 1, Math.round((x - Lx) / ((Rx - Lx) / Math.max(1, n - 1)))));
    if (k === lastK) return; lastK = k;
    g.style.opacity = "1"; dot.style.opacity = "0"; g.querySelector(".sl").setAttribute("x1", X(k)); g.querySelector(".sl").setAttribute("x2", X(k));
    const sp = g.querySelector(".sp"); sp.setAttribute("cx", X(k)); sp.setAttribute("cy", Y(S2.V[k]));
    const bs = S2.B[k]; l.textContent = S2.DT[k]; a.innerHTML = S2.bw ? bs.reps + "<small>reps</small>" : fmtKg(bs.kg || 0) + "<small>kg</small>" + '<small class="rp">× ' + bs.reps + "</small>"; };
  const done = () => { on = false; lastK = -1; g.style.opacity = "0"; dot.style.opacity = "1"; l.textContent = "Last time"; a.innerHTML = S2.f(S2.V[n - 1]) + u; };
  box.addEventListener("pointerdown", e => { on = true; lastK = -1; show(e); });
  box.addEventListener("pointermove", e => { if (on || e.pointerType === "mouse") show(e); });
  ["pointerup", "pointercancel", "pointerleave"].forEach(ev => box.addEventListener(ev, done));
}
ACT.iwStrAv = el => { const c = el.closest(".iw-str"); IWSTRAV = !IWSTRAV; if (c) c.classList.toggle("av", IWSTRAV); haptic(); };
// open and close in one smooth move: the card grows or shrinks, the graph fades, and the page follows
ACT.iwStrTg = el => {
  const c = el.closest(".iw-str"); if (!c || c._run) return;
  const opening = c.classList.contains("cl"), pg = $("#page"), inner = c.querySelector(".st-in");
  el.setAttribute("aria-expanded", String(opening)); try { localStorage.setItem(IWSTK, opening ? "1" : "0"); } catch (_) {} haptic();
  const ys = pg ? pg.scrollTop : 0, h0 = c.offsetHeight; c.classList.toggle("cl", !opening); const h1 = c.offsetHeight; c.classList.toggle("cl", opening); if (pg) pg.scrollTop = ys;
  if (iwReduce()) { c.classList.toggle("cl", !opening); return; }
  if (opening) c.classList.remove("cl");
  c.classList.add("anim"); c._run = 1; c.style.height = h0 + "px";
  const y0 = pg ? pg.scrollTop : 0, r = c.getBoundingClientRect(), over = opening ? Math.max(0, r.top + h1 - (innerHeight - 110)) : 0;
  const D = opening ? 520 : 420, t0 = performance.now();
  if (inner) { inner.style.opacity = opening ? "0" : "1"; inner.style.transform = opening ? "translateY(-10px)" : "none"; }
  const tick = now => {
    const t = Math.min(1, (now - t0) / D), e = IWEZ(t);
    c.style.height = (h0 + (h1 - h0) * e).toFixed(1) + "px";
    if (inner) { const o = opening ? Math.min(1, Math.max(0, (t - .12) / .6)) : Math.max(0, 1 - t / .45); inner.style.opacity = o.toFixed(3); inner.style.transform = "translateY(" + ((opening ? 1 - e : e) * -10).toFixed(1) + "px)"; }
    if (over && pg) pg.scrollTop = y0 + over * e;
    if (t < 1) requestAnimationFrame(tick);
    else { c._run = 0; c.classList.remove("anim"); c.style.height = ""; if (!opening) c.classList.add("cl"); if (inner) { inner.style.opacity = ""; inner.style.transform = ""; } }
  };
  requestAnimationFrame(tick);
};

// ----- sample history: reps and weight move a little each week, so the graphs go up and down -----
function iwLong(exId) {
  const ex = getEx(exId) || {}, bw = ex.eq === "bw", top = iwTopFor(exId), key = exId + ":" + top + ":v2";
  if (IWLONG[key]) return IWLONG[key];
  const rnd = iwSeed("long:" + exId), st = iwStepOf(ex, top), r = ex.r || [8, 12], out = [];
  const end = iwDT(iwISO(new Date())), start = new Date(end); start.setDate(end.getDate() - 7 * 130);
  const wd = Math.floor(rnd() * 6); let brk = -1;
  for (let wk = 0; wk < 130; wk++) {
    if (brk < 0 && wk > 30 && wk < 90 && rnd() < .025) brk = wk + 2 + Math.floor(rnd() * 2);
    if (brk >= wk || (wk < 128 && rnd() < .12)) continue;
    const dt = new Date(start); dt.setDate(start.getDate() + wk * 7 + wd + (rnd() < .3 ? 1 : 0)); if (dt > end) continue;
    const p = wk / 129, wob = Math.sin(wk * .7 + rnd()) * .012 + (rnd() - .5) * .014;
    let fr = Math.min(.975, (wk >= 117 ? .86 + .11 * (wk - 117) / 12 : .5 + .36 * wk / 117) + wob * 1.4);
    if (wk < 128 && rnd() < .22) fr -= st / Math.max(top, 1);   // a lighter day now and then
    const kg = bw ? null : Math.max(st, Math.round(top * fr / st) * st), n = 3 + (rnd() < .35 ? 1 : 0);
    const span = Math.max(2, r[1] - r[0] + 2), base = r[0] - 1 + Math.floor(rnd() * span);
    const sets = []; for (let k = 0; k < n; k++) sets.push({ kg, reps: bw ? Math.max(3, Math.round(5 + 9 * p + wob * 20) - k) : Math.max(r[0] - 2, base - Math.floor(k * .8) + (rnd() < .25 ? 1 : 0)), rir: Math.max(0, 3 - k) });
    out.push({ d: iwISO(dt), sets, sample: 1 });
  }
  return (IWLONG[key] = out);
}

// ----- History: clean, a curvy line like Scale weight, Average with no glow, workouts by month -----
function iwN4Build(key) {
  const m = key.match(/^n4h_(.+)__(\w+)$/); if (!m) return; const exId = m[1], k = m[2] === "t" ? null : m[2];
  const ex = getEx(exId) || { n: exId }, bw = ex.eq === "bw", unit = bw ? "reps" : "kg", C = k ? IWC[k] : IWTEAL, { H, demo } = iwHistAll(exId), T = iwISO(new Date());
  const hist = H.map(x => ({ d: x.d, sets: x.sets.map(z => ({ kg: z.kg || 0, reps: z.reps || 0 })) })).filter(x => x.d <= T && x.sets.length);
  const page = N4P.n4ex.h.replace('class="n4-pg n4-glow n4-k-ex"', 'class="n4-pg n4-glow n4-hx3" style="--c:' + C[0] + ";--c2:" + C[1] + '"').replace(/<h1>[^<]*<\/h1>/, "<h1>" + esc(ex.n) + "</h1>");
  const RK = ["D", "W", "M", "6M", "Y"];
  if (!hist.length) { const e = { kind: "bars", line: true, label: bw ? "Most reps" : "Best estimated max", value: "0", bars: [0], max: 10, ticks: [0, 5, 10], bw: .6, empty: "No workouts yet" };
    N4P[key] = { h: page, c: N4P.n4ex.c, i: { unit, ranges: { D: e, W: e, M: e, "6M": e, Y: e }, avgRanges: [], below: {}, def: "M", rk: RK } }; return; }
  const ev = x => bw ? Math.max(...x.sets.map(z => z.reps)) : Math.max(...x.sets.map(iwE1v));
  const best = x => x.sets.reduce((b, z) => (bw ? z.reps > b.reps : iwE1v(z) > iwE1v(b)) ? z : b);
  const by = {}; hist.forEach(x => { by[x.d] = x; });
  const fmtD = d => { const t = iwDT(d); return N4WD[t.getDay()].slice(0, 3) + " " + t.getDate() + " " + N4MON[t.getMonth()].slice(0, 3) + (t.getFullYear() !== new Date().getFullYear() ? " " + t.getFullYear() : ""); };
  const setTxt = z => bw ? z.reps + " reps" : n4fmt(z.kg) + " kg × " + z.reps;
  const fv = v => bw ? String(Math.round(v)) : iwHalf(v);
  let run = -1; const isPB = {}; hist.forEach(x => { const t = ev(x); if (t > run && run >= 0) isPB[x.d] = 1; run = Math.max(run, t); });
  // the workouts under the graph, in month groups
  const rows = list => { const L = list.slice().reverse().slice(0, 14), cnt = {}; L.forEach(x => { const t = iwDT(x.d), k = t.getMonth() + "-" + t.getFullYear(); cnt[k] = (cnt[k] || 0) + 1; });
    let out = "", mon = ""; L.forEach(x => { const t = iwDT(x.d), k = t.getMonth() + "-" + t.getFullYear();
      if (k !== mon) { if (mon) out += "</div>"; out += '<h3 class="dc-mh"><b>' + N4MON[t.getMonth()] + (t.getFullYear() !== new Date().getFullYear() ? " " + t.getFullYear() : "") + "</b><span>" + cnt[k] + (cnt[k] === 1 ? " workout" : " workouts") + '</span></h3><div class="dc-l">'; mon = k; }
      const b = best(x); out += '<div class="dc-c">' + iwDTile(x.d) + '<div class="dc-m"><b>' + iwDName(x.d) + '</b><span>' + setTxt(b) + " · " + x.sets.length + (x.sets.length === 1 ? " set" : " sets") + "</span>" + (isPB[x.d] ? '<em>New best</em>' : "") + '</div><i class="dc-a">' + iwAgoS(x.d) + "</i></div>"; });
    return out + (mon ? "</div>" : ""); };
  const below = list => '<h2 class="n4-sh">Workouts</h2>' + (list.length ? rows(list) : '<p class="hx3-no">No workouts in this time.</p>')
    + (demo ? '<p class="hx3-cap">Sample workouts until you log this exercise twice.</p>' : "") + '<div style="height:calc(var(--sab) + 30px)"></div>';
  const step = bw ? 1 : 2.5;
  const nice = (lo, hi) => { const pad = Math.max(step, (hi - lo) * .3); let a = Math.floor((lo - pad) / step) * step, b = Math.ceil((hi + pad) / step) * step; if (a < 0) a = 0; if (b - a < 2 * step) b = a + 2 * step; if (((b - a) / step) % 2) b += step; return [a, b]; };
  const lineOf = (vals, extra) => {
    const got = vals.filter(v => v), [lo, hi] = got.length ? nice(Math.min(...got), Math.max(...got)) : [0, 10];
    const av = []; let seen = []; vals.forEach(v => { if (v) { seen.push(v); if (seen.length > 4) seen.shift(); } av.push(v ? seen.reduce((a, b) => a + b) / seen.length : 0); });
    return Object.assign({ kind: "bars", line: true, nodots: got.length >= 5, label: bw ? "Most reps" : "Best estimated max", value: got.length ? fv(Math.max(...got)) : "0", bars: vals, av, min: lo, max: hi, ticks: [lo, (lo + hi) / 2, hi], bw: .6,
      avg: got.length > 1 ? { v: 0, label: "Average", text: "" } : undefined, empty: got.length ? undefined : "No workouts in this time" }, extra);
  };
  const slot = (days, xl, vl) => { const vals = days.map(g => { let v = 0; g.forEach(d => { if (by[d]) v = Math.max(v, ev(by[d])); }); return Math.round(v * 10) / 10; });
    const list = hist.filter(x => x.d >= days[0][0] && x.d <= days[days.length - 1][days[days.length - 1].length - 1]);
    return lineOf(vals, { xl, vl, _list: list }); };
  const day = d => [d], wk0 = n4mon0(T), R = {};
  const last = hist[hist.length - 1], ls = last.sets;
  R.D = lineOf(ls.map(z => bw ? z.reps : Math.round(iwE1v(z) * 10) / 10), { nodots: false, label: last.d === T ? "Today" : fmtD(last.d), xl: ls.map((z, i) => ({ x: (i + .5) / ls.length, t: "Set " + (i + 1), c: 1 })), vl: [], avg: undefined, _list: [last] });
  const wd = [...Array(7)].map((_, i) => n4add(wk0, i)), wdn = wd.map(d => N4WD[n4dt(d).getDay()].slice(0, 3));
  R.W = slot(wd.map(day), wd.map((d, i) => ({ x: i / 7, t: wdn[i], on: d === T })), [...Array(8)].map((_, i) => i / 7));
  const md = [...Array(30)].map((_, i) => n4add(T, i - 29)), mon = md.map((d, i) => n4dt(d).getDay() === n4wsd() ? i : -1).filter(i => i >= 0);
  R.M = slot(md.map(day), mon.map(i => ({ x: i / 30, t: String(n4dt(md[i]).getDate()) })), mon.map(i => i / 30).concat([1]));
  const weeks = (n, end) => [...Array(n)].map((_, i) => [...Array(7)].map((_, j) => n4add(end, (i - n + 1) * 7 + j)));
  const w6 = weeks(26, wk0), f6 = w6.map((w, i) => i === 0 || n4dt(w[0]).getMonth() !== n4dt(w6[i - 1][0]).getMonth() ? i : -1).filter(i => i >= 0).filter((v, j, a) => !(j === 0 && a[1] != null && a[1] - v < 2));
  R["6M"] = slot(w6, f6.map(i => ({ x: i / 26, t: N4MON[n4dt(w6[i][6]).getMonth()][0] })), f6.map(i => i / 26).concat([1]));
  const thin = a => a.filter((v, j) => !(j === 0 && a[1] != null && a[1] - v < 3));
  const y0 = iwDT(T), w52 = weeks(52, wk0), fy = thin(w52.map((w, i) => i === 0 || n4dt(w[0]).getMonth() !== n4dt(w52[i - 1][0]).getMonth() ? i : -1).filter(i => i >= 0));
  R.Y = slot(w52, fy.map(i => ({ x: i / 52, t: N4MON[n4dt(w52[i][6]).getMonth()][0] })), fy.map(i => i / 52).concat([1]));
  const bl = {}; RK.forEach(r => { bl[r] = below(R[r]._list); delete R[r]._list; });
  N4P[key] = { h: page, c: N4P.n4ex.c, i: { unit, ranges: R, avgRanges: ["W", "M", "6M", "Y"], below: bl, def: "M", rk: RK } };
}

// ----- Last Time: a picture of what you did, set by set -----
ACT.iwLast = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i], ex = getEx(it.ex) || {}, bw = ex.eq === "bw", { L, demo } = iwLastOf(it.ex);
  let body;
  if (!L) body = '<p class="iw-empty8">This is your first time doing ' + esc(ex.n || "this exercise") + ". Next time, this shows what you did today.</p>";
  else {
    const now = sessionSets(s.id).filter(x => x.exId === it.ex && x.idx < 100).sort((a, b) => a.idx - b.idx);
    const vol = z => bw ? (z.reps || 0) : (z.kg || 0) * (z.reps || 0);
    const reps = L.sets.reduce((a, z) => a + (z.reps || 0), 0), lift = L.sets.reduce((a, z) => a + vol(z), 0);
    const mx = Math.max(1, ...L.sets.map(vol), ...now.map(vol));
    body = '<div class="lt2-hd"><b>' + iwLong2(L.d).replace(/, \d{4}$/, "") + "</b><span>" + iwAgo(L.d) + "</span>" + (demo ? IWSAMP : "") + "</div>"
      + '<div class="lt2-st"><div><b>' + L.sets.length + "</b><span>Sets</span></div><div><b>" + reps + "</b><span>Reps</span></div>" + (bw ? "" : "<div><b>" + iwNum(lift) + "<small>kg</small></b><span>Lifted</span></div>") + "</div>"
      + '<div class="lt2-bars">' + L.sets.map((z, k) => { const t = now[k], w = Math.max(30, vol(z) / mx * 100);
        let td = "";
        if (t) { const up = bw ? t.reps - z.reps : vol(t) - vol(z), tw = Math.max(8, vol(t) / mx * 100);
          td = '<div class="lt2-td"><span style="width:' + tw.toFixed(1) + '%"></span><em class="' + (up > 0 ? "up" : up < 0 ? "dn" : "eq") + '">' + (up > 0 ? "▲" : up < 0 ? "▼" : "=") + "</em></div>"; }
        return '<div class="lt2-r"><i>' + (k + 1) + '</i><div class="lt2-b"><div class="lt2-t"><span style="width:' + w.toFixed(1) + '%"></span><b>' + iwSetTxt(z, bw) + "</b>"
          + (z.rir != null ? '<u class="' + iwRirC(z.rir) + '">' + iwRir(z.rir) + "</u>" : "") + "</div>" + td + "</div></div>"; }).join("") + "</div>"
      + (now.length ? '<p class="lt2-key"><i></i>Today</p>' : "");
  }
  openSheet("Last Time", ex.n || "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + body + "</div>", { ios: true, name: "iwlast" });
};

// ----- Records: big medals and one line, the way Apple shows awards -----
function vIwRec() {
  const P = PAGE, ex = getEx(P.ex) || { n: P.ex }, bw = ex.eq === "bw", C = P.k ? IWC[P.k] : IWTEAL, { H, demo } = iwHistAll(P.ex), back = '<button class="gl8 sm" data-a="pageBack" aria-label="Back">' + IWI2.back + "</button>";
  let h = '<div class="hx rc rc2" style="--h1:' + C[0] + ";--h2:" + C[1] + ";--h3:" + C[2] + '"><div class="hx-nav">' + back + "<h1>Records</h1><span></span></div>";
  if (!H.length) return h + '<div class="hx-empty">No records yet. Your first workout sets them.</div></div>';
  const S = iwRecStats(H, bw), top = bw ? S.mr : S.hv;
  h += '<div class="rc2-hero"><span class="rc2-medal">' + IWI2.rec + '</span><span class="rc2-ex">' + esc(ex.n) + (demo ? IWSAMP : "") + "</span>"
    + '<b class="rc2-big">' + (bw ? top.reps + "<small>reps</small>" : fmtKg(top.kg) + "<small>kg</small><i>× " + top.reps + "</i>") + '</b><span class="rc2-d">Best set · ' + iwYD(top.d) + "</span></div>";
  const md = (v, u, l) => '<div class="rc2-m"><span class="rc2-c"><b>' + v + "</b>" + (u ? "<small>" + u + "</small>" : "") + "</span><i>" + l + "</i></div>";
  const K = v => v >= 10000 ? (Math.round(v / 100) / 10) + "k" : iwNum(v);
  h += '<div class="rc2-g">' + (bw ? md(S.mr.reps, "reps", "Most reps") + md(S.mrw.v, "reps", "Best workout") + md(S.ms.v, "sets", "Most sets")
      : md(fmtKg(S.hv.kg), "kg", "Heaviest") + md(iwHalf(S.e1.v), "kg", "Estimated max") + md(S.mr.reps, "reps", "Most reps")
      + md(K(S.vol.v), "kg", "Best workout") + md(S.ms.v, "sets", "Most sets") + md(H.length, "", "Workouts")) + "</div>";
  // the best you have ever done, as a smooth line through each new best
  if (S.tl.length >= 2) {
    const W = 340, Tp = 18, Bm = 130, Lx = 8, Rx = 332, t0 = iwDT(H[0].d).getTime(), t1 = Math.max(iwDT(iwISO(new Date())).getTime(), iwDT(H[H.length - 1].d).getTime());
    const lo = S.tl[0].v, hi = S.tl[S.tl.length - 1].v, pad = Math.max(bw ? 1 : 2.5, (hi - lo) * .14);
    const X = d => Lx + (iwDT(d).getTime() - t0) / Math.max(1, t1 - t0) * (Rx - Lx), Y = v => Tp + (1 - (v - lo + pad) / (hi - lo + 2 * pad)) * (Bm - Tp);
    const pts = S.tl.map(p => [X(p.d), Y(p.v)]); pts.push([Rx, Y(hi)]);
    const d = n4smooth(pts), id = "rc2f" + (++IWFIGN);
    h += '<h2 class="hx-h">Your best over time</h2><div class="hx-box rc2-cb"><svg viewBox="0 0 ' + W + " " + (Bm + 28) + '" class="rc-ch"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C[1] + '" stop-opacity=".34"/><stop offset="1" stop-color="' + C[1] + '" stop-opacity="0"/></linearGradient></defs>'
      + '<path d="' + d + " L" + Rx + " " + Bm + " L" + pts[0][0].toFixed(1) + " " + Bm + ' Z" fill="url(#' + id + ')"/><path d="' + d + '" fill="none" stroke="' + C[0] + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
      + S.tl.map(p => '<circle cx="' + X(p.d).toFixed(1) + '" cy="' + Y(p.v).toFixed(1) + '" r="3.4" fill="' + C[0] + '" stroke="#1C1C1E" stroke-width="2"/>').join("")
      + '<text x="' + Lx + '" y="' + (Bm + 22) + '" class="hx-xt">' + iwYD(H[0].d) + '</text><text x="' + Rx + '" y="' + (Bm + 22) + '" text-anchor="end" class="hx-xt">Today</text></svg>'
      + '<p class="rc2-n">' + (S.tl.length - 1) + " new best" + (S.tl.length - 1 === 1 ? "" : "s") + "</p></div>";
  }
  if (demo) h += '<p class="rc-cap">Sample numbers until you log this exercise twice.</p>';
  return h + '<div style="height:calc(var(--sab) + 40px)"></div></div>';
}

// ----- Plates: one clean picture, the plates for each side as round plates, the bar, Last time -----
function iwBarOf(it, ex) { let b; try { b = localStorage.getItem(iwBarKey(it.ex)); } catch (_) {} if (b != null) return +b;
  return /ez/i.test(ex.n || "") ? 10 : ex.eq === "bb" ? 20 : ex.eq === "smith" || (ex.id || it.ex) === "calf_standing" ? 15 : 0; }
ACT.iwPlates = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i], ex = getEx(it.ex) || {}, bar = iwBarOf(it, ex);
  const tg = el.dataset.t != null ? Math.max(bar, +el.dataset.t) : Math.max(bar, iwPlateTarget(s, i)), { P, left } = iwPlatesFor(Math.max(0, (tg - bar) / 2));
  let h = '<div class="pl2-top"><button class="gl8 sm" data-a="iwPlates" data-i="' + i + '" data-t="' + Math.max(bar, tg - 2.5) + '" aria-label="Less">−</button><div class="pl2-t"><b>' + fmtKg(tg) + "<small>kg</small></b></div>"
    + '<button class="gl8 sm" data-a="iwPlates" data-i="' + i + '" data-t="' + (tg + 2.5) + '" aria-label="More">+</button></div>' + iwPlateSvg(P);
  const sz = { 25: 46, 20: 46, 15: 42, 10: 38, 5: 32, 2.5: 28, 1.25: 26 };
  h += '<div class="pl2-side">' + (P.length ? P.map(p => '<i class="pl2-p" style="--pc:' + IWPL3[p][0] + ";--ps:" + sz[p] + 'px"><b>' + fmtKg(p) + "</b></i>").join("") + "<span>each side</span>"
      : "<span>" + (bar ? "Just the bar" : "No plates") + "</span>") + "</div>";
  if (left > 0) h += '<p class="pl2-cl">Closest you can load is ' + fmtKg(tg - left * 2) + " kg</p>";
  h += '<div class="pl2-bar"><span>Bar</span><div class="iw-seg">' + [[20, "20 kg"], [15, "15 kg"], [10, "10 kg"], [0, "None"]].map(([v, n]) => '<button class="' + (v === bar ? "on" : "") + '" data-a="iwPlBar" data-i="' + i + '" data-v="' + v + '" data-t="' + tg + '">' + n + "</button>").join("") + "</div></div>";
  const { L, demo } = iwLastOf(it.ex), lk = L ? Math.max(...L.sets.map(z => z.kg || 0)) : 0;
  if (lk) h += '<div class="pl2-last"><span>Last time</span><b>' + fmtKg(lk) + " kg</b>" + (demo ? IWSAMP : "") + (lk !== tg ? '<button data-a="iwPlates" data-i="' + i + '" data-t="' + lk + '">Load</button>' : "<em>Loaded</em>") + "</div>";
  h += '<button class="iw-sb pri" data-a="iwPlUse" data-i="' + i + '" data-kg="' + tg + '">Use ' + fmtKg(tg) + " kg</button>";
  openSheet("Plates", ex.n || "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + h + "</div>", { ios: true, tall: true, name: "iwplates", keep: true });
};

// ----- Notes, the way Apple Notes looks: Done in yellow, the date, a big title, then your words -----
ACT.kpNote = () => {
  if (!KP) return; kpCommit(); const c = kpCtx(), key = kpKey(), cur = c.st ? (c.st.note || "") : ((DRAFT[key] || {}).note || "");
  NOTEK = { key, ref: c.st ? c.st.id : null, i: KP.i, k: KP.k };
  const now = new Date(), dt = now.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) + " at " + now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  kpClose(true);
  openSheet("", "", '<div class="nt15"><div class="nt15-bar"><button data-a="closeSheet">Cancel</button><button class="dn" data-a="noteSave">Done</button></div>'
    + '<p class="nt15-dt">' + dt + '</p><h3 class="nt15-h">' + esc(c.ex.n) + " · Set " + (NOTEK.k + 1) + '</h3><textarea id="noteIn" class="nt15-tx" rows="7" placeholder="How did it feel?">' + esc(cur) + "</textarea></div>", { name: "note", ios: true, tall: true });
  const t = $("#noteIn"); if (t) { try { t.focus({ preventScroll: true }); const n = t.value.length; t.setSelectionRange(n, n); } catch (_) {} }
};
ACT.noteSave = () => {
  const t = $("#noteIn"), v = ((t && t.value) || "").trim(); if (!NOTEK) return closeSheet();
  if (NOTEK.ref) addEvent("set.note", { ref: NOTEK.ref, note: v }); else (DRAFT[NOTEK.key] = DRAFT[NOTEK.key] || {}).note = v;
  NOTEK = null; if (t) t.blur(); haptic(); closeSheet(); renderPage(true);
};

// ----- the number pad: F to 6+ in one even row, F/P under the 7, Notes above, closes when you tap away -----
function padGrid(act, hideAct, extra, corner, go, note) {
  const L = { 2: "ABC", 3: "DEF", 4: "GHI", 5: "JKL", 6: "MNO", 7: "PQRS", 8: "TUV", 9: "WXYZ" };
  const k = v => '<button class="kk" data-a="' + act + '" data-v="' + v + '"><b>' + v + "</b>" + (L[v] ? "<small>" + L[v] + "</small>" : "") + "</button>";
  const del = '<button class="kk fn del" data-a="' + act + '" data-v="del" aria-label="Delete"><svg viewBox="0 0 28 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 1.5h15a2.5 2.5 0 0 1 2.5 2.5v12a2.5 2.5 0 0 1-2.5 2.5H9L1.5 10z"/><path d="M13 6.5l7 7M20 6.5l-7 7"/></svg></button>';
  const cn = /data-v="\."/.test(corner || "") ? '<button class="kk fn" data-a="' + act + '" data-v="."><b>.</b></button>' : /kpFP/.test(corner || "") ? corner : '<span class="kk fn nil"></span>';
  const nt = /kpNote/.test(note || "") ? '<button class="kp-ac nt" data-a="kpNote"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3.5" width="16" height="17" rx="3.5"/><path d="M4 8.5h16" stroke-width="1.5"/><path d="M8 12.5h8M8 16h5"/></svg>Notes</button>' : "";
  return '<div class="kp-acc">' + nt + '</div><div class="kp-grid ap">' + k(1) + k(2) + k(3) + k(4) + k(5) + k(6) + k(7) + k(8) + k(9) + cn + k(0) + del + "</div>";
}
function paintKp() {
  const el = $("#kp"); if (!KP) { el.classList.remove("on"); return; }
  const c = kpCtx(), rirOn = setOn("rirTrack"), pk = kpKey(), rirCur = c.st ? c.st.rir : (PENDRIR[pk] !== undefined ? PENDRIR[pk] : c.r.rir), isKg = KP.f === "kg";
  let top = "";
  if (isKg) { const v = numIn(kpCur());
    top = '<div class="kp-info">' + (c.ex.eq === "bb" && v ? (v >= 20 ? fmtKg((v - 20) / 2) + " kg each side + 20 kg bar" : "Lighter than the 20 kg bar") : c.ex.eq === "db" && v ? fmtKg(v) + " kg in each hand" : "Weights move in 2.5 kg steps") + "</div>"; }
  else if (rirOn) top = '<div class="kp-rir r15">' + [0, 1, 2, 3, 4, 5, 6].map(v => '<button class="rir r' + v + ((rirCur === v || (v === 6 && rirCur > 6)) ? " sel" : "") + '" data-a="kpRir" data-v="' + v + '">' + (v === 0 ? "F" : v === 6 ? "6+" : v) + "</button>").join("") + "</div>";
  const p = KP.f === "p", corner = isKg ? '<button class="kk" data-a="kpKey" data-v=".">.</button>'
    : '<button class="kk fn fp15" data-a="kpFP" aria-label="Full or partial reps"><b><em class="' + (p ? "" : "on") + '">F</em>/<em class="' + (p ? "on" : "") + '">P</em></b></button>';
  el.innerHTML = '<div class="kp-top">' + top + "</div>" + padGrid("kpKey", "kpHide", "", corner, "", '<button data-a="kpNote"></button>');
  el.classList.add("on"); kpShow();
}
ACT.kpFP = () => { if (!KP) return; ACT.kpMode({ dataset: { v: KP.f === "p" ? "reps" : "p" } }); };
// tap anywhere outside the pad and the cell you were typing in, and the pad slides away
let IWRC = 0;
{ const _rp15 = renderPage; renderPage = function () { IWRC++; return _rp15.apply(this, arguments); }; }
document.addEventListener("pointerdown", e => {
  if (!KP || e.target.closest("#kp") || e.target.closest('[data-a="kpOpen"]') || e.target.closest("#sheet")) return;
  kpCommit(); KP = null; document.body.classList.remove("kpon"); $("#kp").classList.remove("on");
  const n = IWRC; setTimeout(() => { if (!KP && IWRC === n && PAGE) renderPage(true); }, 360);
}, true);

// =====================================================================================
// 15.16 (Nit, 19 Dec 07:33): ticks draw in and out with no stray dot, warm-up sets tick the same way,
// Info tabs stay put, History gets a month calendar and real D and W, sheets drop the back arrow,
// Plates says plainly what goes on each side, Records is rebuilt, PRs are green, an eye to show or
// hide Strength, averages that sit on the line, a smaller exercise card, pictures ready sooner.
// =====================================================================================
const IWGRN = "#30D158";

// ----- ticks: any tick or untick plays its own animation, forward or back -----
const iwCkOn = r => !!r && (r.classList.contains("iwd") || r.classList.contains("done"));
document.addEventListener("click", e => {
  const b = e.target.closest(".ck[data-a]"); if (!b) return;
  const was = iwCkOn(b.closest(".iw-row")), sel = '.ck[data-a="' + b.dataset.a + '"]' + ["i", "k", "d"].filter(x => b.dataset[x] != null).map(x => '[data-' + x + '="' + b.dataset[x] + '"]').join("");
  requestAnimationFrame(() => requestAnimationFrame(() => { const nb = document.querySelector(sel); if (!nb) return; const now = iwCkOn(nb.closest(".iw-row")); if (now === was) return;
    nb.classList.remove("pop", "unpop"); void nb.offsetWidth; nb.classList.add(now ? "pop" : "unpop"); }));
}, true);

// ----- sheets: no back arrow unless you came from another sheet; Info's tabs stay pinned -----
{ const _os16 = openSheet; openSheet = function () { const r = _os16.apply(this, arguments); $("#sheet").classList.toggle("stk", SHSTK.length > 0); return r; }; }

// ----- pictures: keep the preloaded ones alive and decoded, so every exercise opens ready -----
const IWPIMG = [];
function iwPreload(s) { if (!s || IWPRE === s.id) return; IWPRE = s.id; IWPIMG.length = 0;
  s.items.forEach(it => { const im = new Image(); im.decoding = "async"; try { im.fetchPriority = "high"; } catch (_) {} im.src = iwHero(it.ex); IWPIMG.push(im); if (im.decode) im.decode().catch(() => {}); }); }

// ----- Strength: an eye to show or hide, an average that sits on the line, a green Best -----
const IWEYE = '<svg class="eo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.2"/></svg>'
  + '<svg class="ec" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.2"/><path d="M4 3.5l16 17" stroke-width="2.2"/></svg>';
const iwCentre = V => V.map((v, k) => { const w = V.slice(Math.max(0, k - 1), k + 2); return w.reduce((a, b) => a + b) / w.length; });
{ const _st16 = iwStrength; iwStrength = function (s, it, ex) {
  let h = _st16.apply(this, arguments);
  h = h.replace(/(<button class="st-tg"[^>]*>)<svg[\s\S]*?<\/svg>(<\/button>)/, "$1" + IWEYE + "$2");
  if (IWSTR) { const AV = iwCentre(IWSTR.V), old = IWSTR.AV; IWSTR.AV = AV; const C = IWSTR.C;
    h = h.replace(/<div class="sch" id="sch">[\s\S]*?<\/svg>/, '<div class="sch" id="sch">' + iwChart(IWSTR.V, IWSTR.DT, AV, C)); void old; }
  return h; }; }

// ----- History: D is the last full workout, W is the last 7 days, M has a month calendar -----
{ const _nb16 = iwN4Build; iwN4Build = function (key) {
  _nb16.apply(this, arguments);
  const P = N4P[key]; if (!P || !P.i || !P.i.ranges) return;
  const m = key.match(/^n4h_(.+)__(\w+)$/), exId = m[1], ex = getEx(exId) || {}, bw = ex.eq === "bw", { H } = iwHistAll(exId), T = iwISO(new Date());
  const hist = H.map(x => ({ d: x.d, sets: x.sets.map(z => ({ kg: z.kg || 0, reps: z.reps || 0 })) })).filter(x => x.d <= T && x.sets.length);
  if (!hist.length) return;
  const ev = x => bw ? Math.max(...x.sets.map(z => z.reps)) : Math.max(...x.sets.map(iwE1v));
  const fv = v => bw ? String(Math.round(v)) : iwHalf(v), step = bw ? 1 : 2.5;
  const nice = (lo, hi) => { const pad = Math.max(step, (hi - lo) * .3); let a = Math.floor((lo - pad) / step) * step, b = Math.ceil((hi + pad) / step) * step; if (a < 0) a = 0; if (b - a < 2 * step) b = a + 2 * step; if (((b - a) / step) % 2) b += step; return [a, b]; };
  const fmtD = d => { const t = iwDT(d); return N4WD[t.getDay()].slice(0, 3) + " " + t.getDate() + " " + N4MON[t.getMonth()].slice(0, 3); };
  const R = P.i.ranges;
  // averages that sit on the line: each point with its neighbours
  Object.keys(R).forEach(r => { const g = R[r]; if (!g.line || !g.bars) return; const idx = [], vals = []; g.bars.forEach((v, i) => { if (v) { idx.push(i); vals.push(v); } });
    const c = iwCentre(vals), av = g.bars.map(() => 0); idx.forEach((i, j) => { av[i] = c[j]; }); g.av = av; });
  // D: the last workout with two or more sets (today once you have logged two)
  const full = hist.slice().reverse().find(x => x.sets.length >= 2) || hist[hist.length - 1], ls = full.sets, dv = ls.map(z => bw ? z.reps : Math.round(iwE1v(z) * 10) / 10);
  const [dlo, dhi] = nice(Math.min(...dv), Math.max(...dv));
  Object.assign(R.D, { bars: dv, av: iwCentre(dv), min: dlo, max: dhi, ticks: [dlo, (dlo + dhi) / 2, dhi], nodots: false, label: full.d === T ? "Today" : fmtD(full.d), value: fv(Math.max(...dv)),
    xl: ls.map((z, i) => ({ x: (i + .5) / ls.length, t: "Set " + (i + 1), c: 1 })) });
  // W: the last 7 days, today at the right
  const by = {}; hist.forEach(x => { by[x.d] = x; });
  const wd = [...Array(7)].map((_, i) => n4add(T, i - 6)), wv = wd.map(d => by[d] ? Math.round(ev(by[d]) * 10) / 10 : 0), got = wv.filter(v => v);
  if (got.length) { const [lo, hi] = nice(Math.min(...got), Math.max(...got)), idx = [], vals = []; wv.forEach((v, i) => { if (v) { idx.push(i); vals.push(v); } }); const c = iwCentre(vals), av = wv.map(() => 0); idx.forEach((i, j) => { av[i] = c[j]; });
    Object.assign(R.W, { bars: wv, av, min: lo, max: hi, ticks: [lo, (lo + hi) / 2, hi], nodots: false, value: fv(Math.max(...got)), empty: undefined, avg: got.length > 1 ? { v: 0, label: "Average", text: "" } : undefined,
      xl: wd.map((d, i) => ({ x: i / 7, t: N4WD[n4dt(d).getDay()].slice(0, 3), on: d === T })), vl: [...Array(8)].map((_, i) => i / 7) }); }
  else Object.assign(R.W, { bars: wv, av: wv, empty: "No workouts in the last 7 days" });
  // M: a real month calendar under the graph, workout days filled in
  const cal = iwHxCal(hist, T);
  P.i.below.M = cal + P.i.below.M;
}; }
function iwHxCal(hist, T) {
  const on = {}; hist.forEach(x => { on[x.d] = 1; });
  const t = iwDT(T), wl = n4wl().split(""), month = (y, mo) => {
    const first = new Date(y, mo, 1), days = new Date(y, mo + 1, 0).getDate(), lead = (first.getDay() + 7 - n4wsd()) % 7; let n = 0;
    let g = ""; for (let i = 0; i < lead; i++) g += "<i></i>";
    for (let d = 1; d <= days; d++) { const iso = n4iso(new Date(y, mo, d)), w = !!on[iso]; if (w) n++;
      g += '<i class="' + (w ? "w" : "") + (iso === T ? " t" : "") + (iso > T ? " f" : "") + '">' + d + "</i>"; }
    return '<div class="hx4-cal"><div class="hx4-ch"><b>' + N4MON[mo] + " " + y + "</b><span>" + n + (n === 1 ? " workout" : " workouts") + '</span></div><div class="hx4-wd">' + wl.map(c => "<span>" + c + "</span>").join("") + '</div><div class="hx4-g">' + g + "</div></div>"; };
  const pm = new Date(t.getFullYear(), t.getMonth() - 1, 1);
  return '<h2 class="n4-sh">Calendar</h2>' + month(t.getFullYear(), t.getMonth()) + month(pm.getFullYear(), pm.getMonth());
}

// ----- Plates: what goes on each side, and one plain line that adds it up -----
ACT.iwPlates = el => {
  const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i], ex = getEx(it.ex) || {}, bar = iwBarOf(it, ex);
  const tg = el.dataset.t != null ? Math.max(bar, +el.dataset.t) : Math.max(bar, iwPlateTarget(s, i)), { P, left } = iwPlatesFor(Math.max(0, (tg - bar) / 2));
  const per = P.reduce((a, p) => a + p, 0), got = bar + per * 2;
  let h = '<div class="pl2-top"><button class="gl8 sm" data-a="iwPlates" data-i="' + i + '" data-t="' + Math.max(bar, tg - 2.5) + '" aria-label="Less">−</button><div class="pl2-t"><b>' + fmtKg(tg) + "<small>kg</small></b></div>"
    + '<button class="gl8 sm" data-a="iwPlates" data-i="' + i + '" data-t="' + (tg + 2.5) + '" aria-label="More">+</button></div>';
  const sz = { 25: 64, 20: 64, 15: 58, 10: 52, 5: 44, 2.5: 38, 1.25: 34 };
  h += '<div class="pl3"><span class="pl3-l">Put on each side</span><div class="pl3-p">' + (P.length ? P.map(p => '<span class="pl3-i"><i class="pl2-p" style="--pc:' + IWPL3[p][0] + ";--ps:" + sz[p] + 'px"></i><b>' + fmtKg(p) + "</b></span>").join("")
      : '<em>' + (bar ? "Nothing, just the bar" : "No plates") + "</em>") + "</div>"
    + '<p class="pl3-s">' + (bar ? fmtKg(bar) + " kg bar" : "") + (P.length ? (bar ? " + " : "") + fmtKg(per) + " kg on each side" : "") + " = <b>" + fmtKg(got) + " kg</b></p></div>";
  if (left > 0) h += '<p class="pl2-cl">' + fmtKg(tg) + " kg can't be made with plates, so this is the closest</p>";
  h += iwPlateSvg(P);
  h += '<div class="pl2-bar"><span>Bar</span><div class="iw-seg">' + [[20, "20 kg"], [15, "15 kg"], [10, "10 kg"], [0, "None"]].map(([v, n]) => '<button class="' + (v === bar ? "on" : "") + '" data-a="iwPlBar" data-i="' + i + '" data-v="' + v + '" data-t="' + tg + '">' + n + "</button>").join("") + "</div></div>";
  const { L, demo } = iwLastOf(it.ex), lk = L ? Math.max(...L.sets.map(z => z.kg || 0)) : 0;
  if (lk) h += '<div class="pl2-last"><span>Last time</span><b>' + fmtKg(lk) + " kg</b>" + (demo ? IWSAMP : "") + (lk !== tg ? '<button data-a="iwPlates" data-i="' + i + '" data-t="' + lk + '">Load</button>' : "<em>Loaded</em>") + "</div>";
  h += '<button class="iw-sb pri" data-a="iwPlUse" data-i="' + i + '" data-kg="' + got + '">Use ' + fmtKg(got) + " kg</button>";
  openSheet("Plates", ex.n || "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + h + "</div>", { ios: true, tall: true, name: "iwplates", keep: true });
};

// ----- Records: rebuilt the way Apple Health shows highlights -----
function vIwRec() {
  const P = PAGE, ex = getEx(P.ex) || { n: P.ex }, bw = ex.eq === "bw", C = P.k ? IWC[P.k] : IWTEAL, { H, demo } = iwHistAll(P.ex), back = '<button class="gl8 sm" data-a="pageBack" aria-label="Back">' + IWI2.back + "</button>";
  let h = '<div class="hx rc rc3" style="--h1:' + C[0] + ";--h2:" + C[1] + ";--h3:" + C[2] + '"><div class="hx-nav">' + back + "<h1></h1><span></span></div>"
    + '<div class="rc3-hd"><h1>' + esc(ex.n) + '</h1><p>Personal records' + (demo ? IWSAMP : "") + "</p></div>";
  if (!H.length) return h + '<div class="hx-empty">No records yet. Your first workout sets them.</div></div>';
  const S = iwRecStats(H, bw), top = bw ? S.mr : S.hv;
  // the best set, with your best over time drawn under it
  let ch = "";
  if (S.tl.length >= 2) {
    const W = 330, Tp = 10, Bm = 96, Lx = 4, Rx = 326, t0 = iwDT(H[0].d).getTime(), t1 = Math.max(iwDT(iwISO(new Date())).getTime(), iwDT(H[H.length - 1].d).getTime());
    const lo = S.tl[0].v, hi = S.tl[S.tl.length - 1].v, pad = Math.max(bw ? 1 : 2.5, (hi - lo) * .12);
    const X = d => Lx + (iwDT(d).getTime() - t0) / Math.max(1, t1 - t0) * (Rx - Lx), Y = v => Tp + (1 - (v - lo + pad) / (hi - lo + 2 * pad)) * (Bm - Tp);
    const pts = S.tl.map(p => [X(p.d), Y(p.v)]); pts.push([Rx, Y(hi)]);
    const d = n4smooth(pts), id = "rc3f" + (++IWFIGN), last = S.tl[S.tl.length - 1];
    ch = '<svg viewBox="0 0 ' + W + " " + (Bm + 22) + '" class="rc3-ch"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + IWGRN + '" stop-opacity=".32"/><stop offset="1" stop-color="' + IWGRN + '" stop-opacity="0"/></linearGradient></defs>'
      + '<path d="' + d + " L" + Rx + " " + Bm + " L" + pts[0][0].toFixed(1) + " " + Bm + ' Z" fill="url(#' + id + ')"/><path d="' + d + '" fill="none" stroke="' + IWGRN + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<circle cx="' + X(last.d).toFixed(1) + '" cy="' + Y(last.v).toFixed(1) + '" r="4.5" fill="' + IWGRN + '" stroke="#1C1C1E" stroke-width="2.5"/>'
      + '<text x="' + Lx + '" y="' + (Bm + 18) + '" class="hx-xt">' + iwYD(H[0].d) + '</text><text x="' + Rx + '" y="' + (Bm + 18) + '" text-anchor="end" class="hx-xt">Today</text></svg>';
  }
  h += '<div class="rc3-card"><span class="rc3-l">' + IWI2.rec + "Best set</span>"
    + '<b class="rc3-big">' + (bw ? top.reps + "<small>reps</small>" : fmtKg(top.kg) + "<small>kg</small><i>× " + top.reps + "</i>") + '</b><span class="rc3-d">' + iwLong2(top.d) + "</span>" + ch + "</div>";
  const tile = (l, v, u, d) => '<div class="rc3-t"><span>' + l + "</span><b>" + v + (u ? "<small>" + u + "</small>" : "") + "</b><i>" + d + "</i></div>";
  h += '<div class="rc3-g">' + (bw ? tile("Most reps in a set", S.mr.reps, "reps", iwYD(S.mr.d)) + tile("Most reps in a workout", S.mrw.v, "reps", iwYD(S.mrw.d))
      : tile("Heaviest weight", fmtKg(S.hv.kg), "kg", iwYD(S.hv.d)) + tile("Estimated max", iwHalf(S.e1.v), "kg", iwYD(S.e1.d))
      + tile("Most reps", S.mr.reps, "reps", "at " + fmtKg(S.mr.kg) + " kg") + tile("Best workout", iwNum(S.vol.v), "kg", iwYD(S.vol.d))) + "</div>";
  h += '<p class="rc3-f">' + H.length + " workouts since " + iwYD(H[0].d) + (demo ? ". Sample numbers until you log this exercise twice." : "") + "</p>";
  return h + '<div style="height:calc(var(--sab) + 40px)"></div></div>';
}

// ===== 15.17 (Nit, 19 Dec 09:10): Records drawn again from nothing. No tiles and no line graph this time:
// one big green ring with your best set, rings for your best weight at each rep range, and a timeline of
// every new best, newest first.
function vIwRec() {
  const P = PAGE, ex = getEx(P.ex) || { n: P.ex }, bw = ex.eq === "bw", C = P.k ? IWC[P.k] : IWTEAL, { H, demo } = iwHistAll(P.ex), back = '<button class="gl8 sm" data-a="pageBack" aria-label="Back">' + IWI2.back + "</button>";
  let h = '<div class="hx rc rc4" style="--h1:' + C[0] + ";--h2:" + C[1] + ";--h3:" + C[2] + '"><div class="hx-nav">' + back + "<h1>" + esc(ex.n) + "</h1><span></span></div>";
  if (!H.length) return h + '<div class="hx-empty">No records yet. Your first workout sets them.</div></div>';
  const S = iwRecStats(H, bw), top = bw ? S.mr : S.hv, first = S.tl[0], last = S.tl[S.tl.length - 1], gain = last && first ? last.v - first.v : 0;
  const ring = (sz, sw, frac, cls) => { const r = (sz - sw) / 2, c = 2 * Math.PI * r;
    return '<svg class="' + cls + '" viewBox="0 0 ' + sz + " " + sz + '"><circle cx="' + sz / 2 + '" cy="' + sz / 2 + '" r="' + r.toFixed(2) + '" fill="none" stroke="rgba(48,209,88,.18)" stroke-width="' + sw + '"/>'
      + '<circle class="rc4-arc" cx="' + sz / 2 + '" cy="' + sz / 2 + '" r="' + r.toFixed(2) + '" fill="none" stroke="url(#rc4g)" stroke-width="' + sw + '" stroke-linecap="round" transform="rotate(-90 ' + sz / 2 + " " + sz / 2 + ')"'
      + ' style="--c:' + c.toFixed(1) + ";--o:" + (c * (1 - Math.max(.02, Math.min(1, frac)))).toFixed(1) + '"/></svg>'; };
  const defs = '<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="rc4g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6BFF8E"/><stop offset="1" stop-color="#30D158"/></linearGradient></defs></svg>';
  // 1. the big ring: your best set
  h += defs + '<div class="rc4-hero"><span class="rc4-k">Personal best' + (demo ? IWSAMP : "") + '</span><div class="rc4-rw">' + ring(220, 18, 1, "rc4-big")
    + '<div class="rc4-in"><b>' + (bw ? top.reps : fmtKg(top.kg)) + "</b><span>" + (bw ? "reps" : "kg × " + top.reps) + "</span></div></div>"
    + '<span class="rc4-d">' + iwLong2(top.d) + "</span>"
    + (gain > 0 ? '<span class="rc4-up">+' + (bw ? gain + " reps" : fmtKg(gain) + " kg") + " since " + iwYD(first.d) + "</span>" : "") + "</div>";
  // 2. best weight at each rep range, as small rings filled against your heaviest
  if (!bw) {
    let R = Object.keys(S.byR).map(Number).sort((x, y) => x - y);
    if (R.length > 5) R = [0, 1, 2, 3, 4].map(k => R[Math.round(k * (R.length - 1) / 4)]);
    const B = R.map(r => ({ l: r + (r === 1 ? " rep" : " reps"), best: S.byR[r].kg })).filter(x => x.best > 0);
    if (B.length >= 2) { const mx = Math.max(...B.map(x => x.best)), mn = Math.min(...B.map(x => x.best)), fr = v => mx === mn ? 1 : .35 + .65 * (v - mn) / (mx - mn);
      h += '<h2 class="rc4-h">Heaviest for each rep count</h2><div class="rc4-rr">' + B.map((x, i) => '<div class="rc4-r" style="--i:' + i + '"><div class="rc4-rw2">' + ring(64, 7, fr(x.best), "rc4-sm")
        + "<b>" + fmtKg(x.best) + '</b></div><span>' + x.l + "</span></div>").join("") + '</div>'; }
  }
  // 3. every new best, newest first
  const T = S.tl.slice().reverse().slice(0, 6);
  if (T.length) h += '<h2 class="rc4-h">New bests</h2><div class="rc4-tl">' + T.map((p, i) => '<div class="rc4-e' + (i === 0 ? " now" : "") + '"><i></i><b>' + (bw ? p.v + " reps" : fmtKg(p.v) + " kg") + "</b>"
      + (p.up ? "<em>+" + (bw ? p.up : fmtKg(p.up)) + "</em>" : "<em class=\"st\">First</em>") + "<span>" + iwYD(p.d) + "</span></div>").join("") + "</div>";
  h += '<p class="rc4-f">' + H.length + " workouts" + (demo ? " · sample numbers until you log this exercise twice" : "") + "</p>";
  return h + '<div style="height:calc(var(--sab) + 40px)"></div></div>';
}

// ===== 15.18 (Nit, 19 Dec 16:18): Daily-app date cards instead of the month grid, Last Time without the
// number boxes, Records without the repeat lines and a new New bests track, new icons on the + sheet.
// an Apple Calendar style date tile: red weekday, big day number
function iwDTile(d) { const t = iwDT(d); return '<span class="dt-t"><i>' + N4WD[t.getDay()].slice(0, 3).toUpperCase() + "</i><b>" + t.getDate() + "</b></span>"; }
function iwDName(d) { const t = iwDT(d); return N4WD[t.getDay()] + ", " + t.getDate() + " " + N4MON[t.getMonth()] + (t.getFullYear() !== new Date().getFullYear() ? " " + t.getFullYear() : ""); }
function iwAgoS(d) { const n = Math.round((iwDT(iwISO(new Date())) - iwDT(d)) / 864e5);
  return n <= 0 ? "Today" : n === 1 ? "Yesterday" : n < 7 ? n + "d ago" : n < 30 ? Math.floor(n / 7) + "w ago" : n < 365 ? Math.floor(n / 30) + "mo ago" : Math.floor(n / 365) + "y ago"; }
// no month grid on History any more
function iwHxCal() { return ""; }

// Last Time: the date as a tile, the set bars, and one line on how it compared with the workout before
{ const _lt = ACT.iwLast;
  ACT.iwLast = el => {
    _lt(el);
    const sh = $("#sheet .iw-sheet"); if (!sh) return;
    const st = sh.querySelector(".lt2-st"); if (st) st.remove();
    const s = activeSession(); if (!s) return; const it = s.items[+el.dataset.i], ex = getEx(it.ex) || {}, bw = ex.eq === "bw", { L, demo } = iwLastOf(it.ex); if (!L) return;
    const hd = sh.querySelector(".lt2-hd");
    if (hd) hd.outerHTML = '<div class="lt3-hd">' + iwDTile(L.d) + '<div class="dc-m"><b>' + iwDName(L.d) + "</b><span>" + iwAgo(L.d).replace(/^./, c => c.toUpperCase()) + "</span></div>" + (demo ? IWSAMP : "") + "</div>";
    const { H } = iwHistAll(it.ex), past = H.filter(x => !x.today && x.d < L.d), P = past[past.length - 1];
    const top = x => x.sets.reduce((b, z) => (bw ? z.reps > b.reps : ((z.kg || 0) > (b.kg || 0) || ((z.kg || 0) === (b.kg || 0) && z.reps > b.reps))) ? z : b);
    let line = "";
    if (P) { const a = top(L), b = top(P), dk = bw ? 0 : (a.kg || 0) - (b.kg || 0), dr = a.reps - b.reps, when = iwYD(P.d);
      const cls = dk > 0 || (!dk && dr > 0) ? "up" : dk < 0 || (!dk && dr < 0) ? "dn" : "eq";
      const txt = dk ? (dk > 0 ? "+" : "−") + fmtKg(Math.abs(dk)) + " kg on your top set vs " + when
        : dr ? (dr > 0 ? "+" : "−") + Math.abs(dr) + (Math.abs(dr) === 1 ? " rep" : " reps") + " on your top set vs " + when : "Same top set as " + when;
      line = '<p class="lt3-cmp ' + cls + '">' + txt + "</p>"; }
    const bars = sh.querySelector(".lt2-bars"); if (bars && line) bars.insertAdjacentHTML("beforebegin", line);
  }; }

// Records: no label, date or pill around the ring; New bests becomes a track of rings, newest on the right
{ const _rec = vIwRec;
  vIwRec = function () {
    let h = _rec();
    h = h.replace(/<span class="rc4-k">[\s\S]*?<\/span>(?=<div class="rc4-rw">)/, "")
      .replace(/<span class="rc4-d">[^<]*<\/span>/, "").replace(/<span class="rc4-up">[^<]*<\/span>/, "")
      .replace(/<h2 class="rc4-h">New bests<\/h2><div class="rc4-tl">[\s\S]*?<\/div><\/div>(?=<p class="rc4-f">)/, "")
      .replace(/<p class="rc4-f">[^<]*<\/p>/, "")
      .replace(/<h2 class="rc4-h">Heaviest for each rep count<\/h2>/, "");
    const P = PAGE, ex = getEx(P.ex) || {}, bw = ex.eq === "bw", { H, demo } = iwHistAll(P.ex); if (!H.length) return h;
    const S = iwRecStats(H, bw), T = S.tl;
    let tr = "";
    if (T.length >= 2) { let lastY = null;
      const node = (p, i) => { const t = iwDT(p.d), y = t.getFullYear(), showY = y !== lastY; lastY = y;
        return '<div class="nb-n' + (i === T.length - 1 ? " now" : "") + '" style="--i:' + i + '"><span class="nb-c"><b>' + (bw ? p.v : fmtKg(p.v)) + "</b></span><i>" + N4MON[t.getMonth()].slice(0, 3) + "</i><u>" + (showY ? y : "") + "</u></div>"; };
      tr = '<div class="nb-w"><div class="nb-t" style="--nbn:' + T.length + '">' + T.map(node).reverse().join("") + "</div></div>"
        + '<p class="nb-u">' + (bw ? "reps" : "kg") + ", each time you beat your best</p>"; }
    const tail = '<div style="height:calc(var(--sab) + 40px)">';
    const i = h.lastIndexOf(tail);
    return h.slice(0, i) + tr + (demo ? '<p class="rc4-f">Sample numbers until you log this exercise twice.</p>' : "") + h.slice(i);
  }; }

// + sheet: Apple style icons, each in its own coloured tile
Object.assign(W7SF, {
  dumbbell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 6.5v11M6.5 12h11"/></svg>',
  addc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="9.3" width="3" height="5.4" rx="1"/><rect x="17.5" y="9.3" width="3" height="5.4" rx="1"/><path d="M6.5 12h11"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9.5 7h9M9.5 12h9M9.5 17h9"/><circle cx="5.6" cy="7" r="1.3" fill="currentColor" stroke="none"/><circle cx="5.6" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="5.6" cy="17" r="1.3" fill="currentColor" stroke="none"/></svg>',
  cycle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5.5" width="16" height="14" rx="3"/><path d="M4 10h16M8.5 3.5v3.5M15.5 3.5v3.5"/><path d="M9.6 15.6l1.8 1.6 3.2-3.6"/></svg>',
});
{ const _plus = ACT.w7plus; ACT.w7plus = () => { _plus(); const g = $("#sheet .w7s-g"); if (!g) return; g.classList.add("w7s-tl");
  const C = { emptyWorkout: "#30D158", addExDay: "#0A84FF", w7exlist: "#FF9F0A", pickDay: "#BF5AF2" };
  g.querySelectorAll(".w7s-r").forEach(r => { const c = C[r.dataset.a]; if (c) r.querySelector(".w7s-i").style.background = c; }); }; }
